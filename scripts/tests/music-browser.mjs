// Run against a local server with Playwright available via npm or NODE_PATH.
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const baseURL = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";

async function center(locator) {
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function drag(page, card, target, touch) {
  const start = await center(card);
  const end = await center(target);
  if (touch) {
    const session = await page.context().newCDPSession(page);
    const send = (type, ...touchPoints) => session.send("Input.dispatchTouchEvent", { type, touchPoints });
    await send("touchStart", start);
    await send("touchMove", { x: start.x, y: start.y - 28 });
    await send("touchMove", end);
    await send("touchEnd");
    await session.detach();
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 12 });
    await page.mouse.up();
  }
}

async function check(width, height, reduced = false) {
  const mobile = width < 600;
  const page = await browser.newPage({
    baseURL, viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  const loads = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", entry => { if (entry.type() === "error") errors.push(entry.text()); });
  page.on("request", request => { if (/\.(mp3|m4a)$/.test(request.url())) loads.push(request.url()); });
  await page.addInitScript(light => localStorage.setItem("theme", light ? "light" : "dark"), mobile);
  await page.goto("/music");
  await page.evaluate(() => document.fonts.ready);
  const cards = page.locator(".song-key");
  const button = name => page.getByRole("button", { name, exact: true });
  const player = page.locator("audio");
  const scanned = async (title) => {
    await page.waitForFunction(() => {
      const audio = document.querySelector("audio");
      return Boolean(audio.currentSrc) && audio.currentTime > 0.1 && !audio.paused;
    });
    await page.locator('.music-kit[data-scanning="false"]').waitFor();
    assert.equal(await page.locator(".deck-screen strong").innerText(), title);
    assert.equal(await page.locator(".song-key[aria-current] strong").innerText(), title);
  };

  assert.equal(await cards.count(), 6);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const screen = await page.locator(".deck-screen").boundingBox();
  const pad = page.locator(".reader-pad");
  assert.ok(screen.x + screen.width < (await pad.boundingBox()).x);
  await drag(page, cards.first(), page.locator("h1"), mobile);
  assert.equal(await player.evaluate(audio => audio.paused), true);
  assert.deepEqual(loads, []);

  await drag(page, cards.nth(1), pad, mobile);
  await scanned("Die With A Smile");
  await button("Pause").click();
  assert.ok(await player.evaluate(audio => audio.paused));
  await page.getByRole("slider", { name: "Seek" }).press("End");
  await page.getByRole("slider", { name: "Seek" }).press("Home");
  assert.equal(await player.evaluate(audio => audio.currentTime), 0);
  await button("Play").click();
  await scanned("Die With A Smile");
  await button("Mute").click();
  await button("Unmute").click();
  const volume = page.getByRole("slider", { name: "Volume" });
  await volume.press("ArrowDown");
  assert.equal(await volume.inputValue(), "64");
  await drag(page, cards.first(), page.locator("h1"), mobile);
  await scanned("Die With A Smile");

  if (mobile) await cards.last().tap();
  else await cards.last().press("Enter");
  await scanned("Yellow");
  await button("Next song").click();
  await scanned("Blinding Lights");
  await button("Previous song").click();
  await scanned("Yellow");

  // Switching before a scan completes must cancel the old flight and audio.
  await cards.nth(1).click();
  await cards.first().click();
  await scanned("Blinding Lights");
  await player.evaluate(audio => { audio.currentTime = audio.duration - 0.25; });
  await page.waitForFunction(() => document.querySelector("audio").ended);
  await button("Play").click();
  await scanned("Blinding Lights");
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`Passed music controls and ${mobile ? "touch" : "mouse"} scanning at ${width}×${height}`);
}

try {
  await check(1440, 900);
  await check(390, 844);
  await check(320, 568, true);
} finally {
  await browser.close();
}
