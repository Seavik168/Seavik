// Run with a local Next server and Playwright available via npm or NODE_PATH.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const baseURL = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000";

async function check(width, height) {
  const mobile = width < 600;
  const page = await browser.newPage({
    baseURL, viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
    reducedMotion: mobile ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.status() + " " + response.url());
  });
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", entry => { if (entry.type() === "error") errors.push(entry.text()); });
  // Keep the system clipboard and real contact endpoint untouched.
  await page.addInitScript(() => {
    window.startedAnimations = [];
    document.addEventListener("animationstart", event => window.startedAnimations.push(event.animationName));
    Object.defineProperty(navigator, "clipboard", { value: {
      writeText: async text => { window.copied = text; },
    } });
  });
  await page.route("https://script.google.com/**", route => route.fulfill({ status: 200, body: "" }));
  const button = name => page.getByRole("button", { name, exact: true });
  const locate = selector => page.locator(selector);
  const click = selector => locate(selector).click();
  async function drag(selector) {
    const box = await locate(selector).boundingBox();
    const x = box.x + box.width * .58;
    const y = box.y + box.height * .45;
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      const send = (type, ...touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
      await send("touchStart", { x, y });
      await send("touchMove", { x: x - 84, y });
      await send("touchEnd");
      await cdp.detach();
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 100, y, { steps: 6 });
      await page.mouse.up();
    }
  }

  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.querySelector(".measure")?.textContent);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  assert.ok(await locate(".chrome-ring").evaluate(el => el.naturalWidth > 0));
  assert.equal(await locate("#top").getAttribute("data-motion"), mobile ? "off" : "on");
  if (mobile) {
    assert.equal(await locate(".cover canvas.painted").count(), 0);
    assert.equal(await page.evaluate(() => window.startedAnimations.includes("write-name")), false);
  } else {
    await page.waitForFunction(() => window.startedAnimations.includes("write-name"));
    await page.waitForFunction(() => window.startedAnimations.includes("ink-in"));
    await page.mouse.move(width * .29, height * .44);
    await locate(".cover canvas.contours.painted").waitFor();
    await locate(".cover-word.refracting").waitFor();
    await page.mouse.move(width * .59, height * .44, { steps: 10 });
    await page.waitForFunction(() => {
      const lens = document.querySelector("#letter-lens feImage");
      return Number(lens.getAttribute("x")) > document.querySelector(".cover-word").offsetWidth * .4;
    });
    const canRender = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
    if (canRender) await locate(".ring-stage canvas.painted").waitFor();
    else await locate(".chrome-ring").waitFor();
  }
  await drag(".title-frame");
  await page.waitForFunction(() => !document.querySelector(".title-frame").style.getPropertyValue("--x"));
  const size = () => locate(".title-frame").evaluate(el => parseFloat(el.style.getPropertyValue("--scale")));
  const resize = button("Resize portfolio title");
  await drag(".drag-note");
  assert.ok(await size() < 1);
  await resize.press("End");
  assert.equal(await size(), 1.1);
  await resize.press("Enter");
  assert.equal(await size(), 1);
  if (mobile) {
    await button("Open menu").click();
    await page.keyboard.press("Escape");
    await button("Open menu").click();
    await click("nav a[href='#work']");
  } else {
    await button("Replay Mao Seavik’s signature").click();
    await locate(".signature svg[data-replay=true]").waitFor();
    await click(".cover-actions .primary");
  }
  await page.waitForFunction(() => Math.abs(document.querySelector("#work").getBoundingClientRect().top - 72) < 2);
  const title = () => locate('.showcase-card[data-offset="0"] h3').textContent();
  const first = await title();
  await drag(".showcase-track");
  assert.notEqual(await title(), first);
  assert.equal(await locate("dialog[open]").count(), 0);
  await button("Previous project").click();
  assert.equal(await title(), first);
  await page.keyboard.press("ArrowRight");
  assert.notEqual(await title(), first);
  await button("Previous project").click();
  await button("Preview " + first).click();
  await locate(".work-viewer[open]").waitFor();
  await page.keyboard.press("ArrowRight");
  assert.notEqual(await locate("#work-viewer-title").textContent(), first);
  await click(".viewer-image");
  await locate(".media-modal-overlay[open]").waitFor();
  await page.keyboard.press("Escape");
  await button("Close project").click();
  await click(".work-toggle");
  const all = await locate("#projects-grid article").count();
  await button("Awards").click();
  const awards = await locate(".award-label").count();
  assert.ok(awards > 0 && awards < all);
  await click(".work-toggle");
  await locate(".portrait-frame").scrollIntoViewIfNeeded();
  if (!mobile) await locate(".portrait-frame canvas.painted").waitFor();
  await click(".portrait-frame");
  assert.equal(await locate(".portrait-frame").getAttribute("aria-pressed"), "true");
  await click(".portrait-frame");
  await click(".site-nav-cta");
  await page.waitForFunction(() => document.querySelector("#contact").getBoundingClientRect().top <= 74);
  if (!mobile) {
    await locate("#contact-title canvas.painted").waitFor();
    await locate(".contact-address canvas.painted").waitFor();
    const pixels = () => locate("#contact-title canvas").evaluate(canvas => canvas.toDataURL());
    const original = await pixels();
    for (const fraction of [.5, .68]) {
      const box = await locate("#contact-title").boundingBox();
      await locate("#contact-title").hover({ position: { x: box.width * fraction, y: box.height/2 } });
      await page.waitForFunction(data => document.querySelector("#contact-title canvas").toDataURL() !== data, original);
      await page.mouse.move(20, height - 50);
      await page.waitForFunction(data => document.querySelector("#contact-title canvas").toDataURL() === data, original,
        { polling: 120 });
    }
  } else {
    assert.equal(await locate(".particle-canvas.painted").count(), 0);
  }
  await button("Copy email address").click();
  assert.equal(await page.evaluate(() => window.copied), "MaoSeavik@gmail.com");
  await click(".write-message");
  await locate('input[name="name"]').fill("Local preview");
  await locate('input[name="email"]').fill("test@example.com");
  await locate('textarea[name="message"]').fill("Mocked form submission");
  await click(".message-form button");
  await locate('.message-form[data-status="submitted"]').waitFor();
  await page.keyboard.press("Escape");
  await click(".return-top");
  await page.waitForFunction(() => scrollY === 0);
  await click(".theme-control");
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await click(".site-nav-service");
  await page.waitForURL("**/services");
  await click(".site-nav-cta");
  await locate(".order-dialog[open]").waitFor();
  await button("Close order dialog").click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`✓ Portfolio and Services at ${width}×${height}`);
}

try {
  await check(1440, 900);
  await check(390, 844);
} finally {
  await browser.close();
}
