// Capture the actual Three stage with an alpha channel. Everything resolves
// from the workspace, using a Playwright route instead of a running server.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { writeFile } from "node:fs/promises";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.route("**/*", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/")
      return route.fulfill({
        contentType: "text/html",
        body: `<script type="importmap">
    {"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/"}}
    </script><body></body>`,
      });
    if (pathname === "/models/character.glb")
      return route.fulfill({ path: resolve("public/models/character.glb") });
    if (pathname.startsWith("/node_modules/three/") || pathname.startsWith("/lib/character/"))
      return route.fulfill({ path: resolve("." + pathname) });
    return route.abort();
  });
  await page.goto("http://localhost/");
  const poster = await page.evaluate(async () => {
    const { createStage } = await import("/lib/character/Stage.js");
    const canvas = document.createElement("canvas");
    document.body.append(canvas);
    const stage = await createStage(
      canvas,
      { x: 771, y: -55, width: 483, height: 883 },
      new AbortController().signal,
    );
    stage.resize(724, 1324);
    stage.draw(0, true);
    const result = canvas.toDataURL("image/webp", 0.96);
    stage.dispose();
    return result;
  });
  if (!poster.startsWith("data:image/webp;base64,")) throw new Error("WebP encoding failed");
  await writeFile("public/models/character.webp", Buffer.from(poster.split(",")[1], "base64"));
} finally {
  await browser.close();
}
