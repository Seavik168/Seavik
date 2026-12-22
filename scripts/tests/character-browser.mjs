// Optional browser integration test. Run against a local Next server with
// Playwright available via npm or NODE_PATH. No Playwright client ships.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const folder = "output/web-hero/";
const url = process.env.PORTFOLIO_URL || "http://127.0.0.1:3000/";
await mkdir(folder, { recursive: true });
const errors = [];
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function verify(mobile) {
  const label = mobile ? "mobile" : "desktop";
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 960 };
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2, hasTouch: mobile, isMobile: mobile });
  const cdp = await page.context().newCDPSession(page);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const loaded = [];
  page.on("response", (r) => {
    if (r.url().endsWith(".glb")) loaded.push(new URL(r.url()).pathname);
  });
  await page.addInitScript(() => {
    // Count one indexed draw of the suit per frame, excluding the background,
    // the PMREM, contact plane, cord and the smaller lenses primitive.
    window.framesDrawn = 0;
    const proto = WebGL2RenderingContext.prototype;
    const draw = proto.drawElements;
    proto.drawElements = function (mode, count, ...args) {
      if (this.canvas.classList.contains("silk-hero") && count > 30000) window.framesDrawn++;
      return draw.call(this, mode, count, ...args);
    };
  });
  const canvas = page.locator(".silk-hero");
  const target = page.locator(".shoulder-replay");
  const state = async (name) =>
    page.waitForFunction((name) => document.querySelector(".silk-hero")?.dataset.state === name, name, {
      timeout: 20000,
    });
  const shot = async (name) => page.screenshot({ path: folder + label + "-" + name + ".png", scale: "css" });
  const frames = () => page.evaluate(() => window.framesDrawn);
  async function frozen() {
    await delay(250);
    const count = await frames();
    await delay(430);
    assert.equal(await frames(), count);
  }
  async function memory() {
    await cdp.send("HeapProfiler.collectGarbage");
    return Math.round((await cdp.send("Runtime.getHeapUsage")).usedSize / 1024);
  }
  await page.goto(url, { waitUntil: "domcontentloaded" });
  // Software WebGL may start on the poster. Exercise its interaction path.
  await page.locator(".silk-hero[data-state]").waitFor({ state: "attached" });
  if ((await canvas.getAttribute("data-state")) === "STATIC") {
    await page.locator(".shoulder-poster").waitFor({ state: "visible" });
    assert.deepEqual(loaded, []);
    if (mobile) await page.touchscreen.tap(8, 8);
    else await page.mouse.move(8, 8);
  }
  await state("WEB_HANG");
  await delay(550);
  await shot("hanging");
  await state("FLIP");
  await state("IDLE");
  assert.deepEqual(loaded, [mobile ? "/models/character-mobile.glb" : "/models/character.glb"]);
  assert.ok(await target.isVisible());
  assert.ok((await frames()) > 1);
  await shot("seated");
  const heap = await memory();
  const start = performance.now(),
    first = await frames();
  if (!mobile) {
    const bounds = await target.boundingBox();
    await page.mouse.move(bounds.x - 36, bounds.y - 20);
    await state("TRACK_CURSOR");
    await target.hover();
  }
  for (let i = 0; i < 3; i++) {
    if (mobile) await target.tap();
    else await target.click();
  }
  await state("WAVE");
  if (!mobile) await page.mouse.move(12, 12);
  await delay(820);
  await shot("wave");
  await state("GESTURE");
  await delay(905);
  await shot("gesture");
  const fps = (1000 * ((await frames()) - first)) / (performance.now() - start);
  await state("LAUNCH");
  await state("SWING");
  await state("LAND");
  await state("IDLE");
  const resting = await frames();
  const idleStart = performance.now();
  await delay(2300);
  const restingFps = (1000 * ((await frames()) - resting)) / (performance.now() - idleStart);
  const end = await memory();
  console.log(label, {
    restingFps: restingFps.toFixed(1),
    interactionFps: fps.toFixed(1),
    usedHeapKiB: [heap, end],
    frames: await frames(),
  });
  if (!mobile) {
    await page.getByRole("button", { name: /Pause Clawd/ }).click();
    assert.ok(await target.isDisabled());
    await frozen();
    await page.getByRole("button", { name: /Resume Clawd/ }).click();
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await frozen();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await delay(300);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { value: true, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await frozen();
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await canvas.evaluate((c) => {
      window.ext = c.getContext("webgl2").getExtension("WEBGL_lose_context");
      window.ext.loseContext();
    });
    await state("FALLBACK");
    assert.ok(!(await canvas.isVisible()));
    await page.locator(".shoulder-poster").waitFor({ state: "visible" });
    await delay(400);
    await shot("context-fallback");
    const n = await frames();
    await page.evaluate(() => window.ext.restoreContext());
    await page.waitForFunction((n) => window.framesDrawn > n + 3, n);
    await shot("restored");
    assert.ok(await canvas.isVisible());
    assert.ok(!(await page.locator(".shoulder-poster").isVisible()));
    await page.keyboard.press("d");
    await delay(1050);
    await shot("light");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector('.shoulder-replay[data-ready="false"]', { state: "attached" });
  await state("IDLE");
  await frozen();
  assert.ok(!(await target.isVisible()));
  for (const [width, height] of mobile
    ? [
        [844, 390],
        [320, 568],
        [768, 1024],
      ]
    : [
        [1280, 800],
        [1920, 1080],
      ]) {
    await page.setViewportSize({ width, height });
    await delay(260);
    await page.locator(".hero-portrait").scrollIntoViewIfNeeded();
    const bounds = await page.locator(".hero-portrait").boundingBox();
    const box = await canvas.boundingBox();
    assert.ok(Math.abs(bounds.width - bounds.height) < 1);
    assert.ok(Math.abs((box.x - bounds.x) / bounds.width - 771 / 1254) < 0.001);
    assert.ok(Math.abs(box.width / box.height - 483 / 883) < 0.002);
    await shot(width + "x" + height);
  }
  await page.close();
}

try {
  for (const mobile of [false, true]) await verify(mobile);
  const page = await browser.newPage({ reducedMotion: "reduce" });
  let requests = 0;
  await page.route("**/*.glb", (r) => {
    requests++;
    return r.abort();
  });
  await page.goto(url);
  await page.waitForSelector('.silk-hero[data-state="STATIC"]', { state: "attached" });
  assert.equal(requests, 0);
  await page.mouse.move(8, 8);
  assert.equal(requests, 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForSelector('.silk-hero[data-state="FALLBACK"]', { state: "attached" });
  assert.equal(requests, 1);
  assert.ok(!(await page.locator(".shoulder-replay").isVisible()));
  await page.screenshot({ path: folder + "missing-model.png" });
  assert.deepEqual(errors, []);
  console.log("Browser interaction and fallback checks passed");
} finally {
  await browser.close();
}
