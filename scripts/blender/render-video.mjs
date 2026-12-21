// Optional offline renders. Run at the repository root with Playwright and
// FFmpeg. Capture the actual skinned performance at fixed time intervals.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
const { chromium } = createRequire(import.meta.url)("playwright");
const folder = "output/web-hero";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const portrait = "/images/about/seavik-portrait-datejust.webp";
const stills = process.argv.includes("--stills");
try {
  for (const name of ["portrait", "web-loop"]) {
    const page = await browser.newPage();
    page.on("pageerror", console.error);
    await page.route("**/*", (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname === "/")
        return route.fulfill({
          contentType: "text/html",
          body: `<script type="importmap">
      {"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/"}}
      </script><body></body>`,
        });
      if (pathname === portrait || pathname === "/models/character.glb")
        return route.fulfill({ path: resolve("public" + pathname) });
      if (pathname === "/studio.mjs")
        return route.fulfill({ path: resolve("scripts/blender/studio.mjs"), contentType: "text/javascript" });
      if (pathname.startsWith("/node_modules/three/") || pathname.startsWith("/lib/character/"))
        return route.fulfill({ path: resolve("." + pathname) });
      return route.abort();
    });
    await page.goto("http://localhost/");
    const fps = 60;
    const encoder = stills
      ? null
      : spawn(
          process.env.FFMPEG || "ffmpeg",
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            String(fps),
            "-vcodec",
            "mjpeg",
            "-i",
            "pipe:0",
            "-an",
            "-c:v",
            "libx264",
            "-crf",
            "15",
            "-preset",
            "fast",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            folder + "/" + name + ".mp4",
          ],
          { stdio: ["pipe", "inherit", "inherit"] },
        );
    const closed = encoder && once(encoder, "close");
    await page.exposeFunction("sendFrame", async (data, id) => {
      const buffer = Buffer.from(data.split(",")[1], "base64");
      if (id) await writeFile(folder + "/" + id + ".png", buffer);
      else if (!encoder.stdin.write(buffer)) await once(encoder.stdin, "drain");
    });
    try {
      await page.evaluate(
        async ({ portrait, fps, name, stills }) => {
          const T = await import("three");
          const { createStage } = await import("/lib/character/Stage.js");
          const { characterSize, studioWidth } = await import("/lib/character/Framing.js");
          const { loopPlacement } = await import("/studio.mjs");
          const loop = name === "web-loop",
            size = 1080;
          function canvas(w = size, h = size) {
            const c = document.createElement("canvas");
            c.width = w;
            c.height = h;
            return c;
          }
          const bg = canvas(),
            composite = canvas(),
            hero = canvas();
          const paint = bg.getContext("2d"),
            out = composite.getContext("2d");
          const light = (x, y, r, color, ctx = paint) => {
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, color);
            g.addColorStop(1, color.slice(0, 7) + "00");
            ctx.fillStyle = g;
            ctx.fillRect(x - r, y - r, r * 2, r * 2);
          };
          paint.fillStyle = "#090c15";
          paint.fillRect(0, 0, size, size);
          light(465, 395, 960, loop ? "#39344c" : "#243453");
          light(1060, 308, 552, loop ? "#6880aa" : "#4d3540");
          light(16, 312, 530, loop ? "#475d84" : "#182038");
          if (loop) {
            light(1088, 312, 235, "#cde7ffb0");
            light(-46, 297, 222, "#a8d2ff8a");
            light(548, 1120, 852, "#756482");
            light(530, 806, 450, "#a74f37");
            light(512, 925, 342, "#ec752d6a");
          } else {
            const image = new Image();
            image.src = portrait;
            await image.decode();
            paint.drawImage(image, 0, 0, size, size);
          }
          // Small arcs of warm light follow the hood, as in the supplied
          // image. Every position and brightness closes over one period.
          function sparks(phase) {
            out.save();
            out.globalCompositeOperation = "lighter";
            out.translate(size / 2, size / 2);
            out.scale(characterSize, characterSize);
            out.translate(24 * Math.sin(phase), 196 - 13 * Math.sin(2 * phase + 0.4));
            out.lineJoin = out.lineCap = "round";
            for (let i = 0; i < 9; i++) {
              const a = -0.16 + i * 0.437 + 0.045 * Math.sin(phase + 3 * i);
              const pulse = 0.5 + 0.5 * Math.cos(phase * 2 + i * 4.81);
              const length = 54 + 19 * Math.sin(i * 25.9) + 13 * pulse;
              out.save();
              out.rotate(a);
              out.translate(191 + 9 * pulse, 0);
              light(22, 0, 95, "#f9591439", out);
              out.beginPath();
              out.moveTo(-16, 3);
              out.lineTo(length * 0.42, -10);
              out.lineTo(length * 0.52, 4);
              out.lineTo(length, -2 - 9 * pulse);
              out.globalAlpha = 0.46 + pulse * 0.52;
              out.shadowColor = "#ff6d13";
              out.shadowBlur = 16;
              out.lineWidth = 9;
              out.strokeStyle = "#ff6d144a";
              out.stroke();
              out.lineWidth = 3.2;
              out.strokeStyle = "#ffac50d1";
              out.stroke();
              out.restore();
            }
            for (let i = 0; i < 56; i++) {
              const a = i * 2.4 + 0.03 * Math.cos(phase + i);
              const r = 193 + 140 * (1 + Math.cos(i * 9.2 + phase));
              const x = Math.cos(a) * r, y = Math.sin(a) * r;
              if (y < -172) continue;
              out.globalAlpha = 0.48 + 0.38 * Math.cos(phase * 2 + i);
              const s = 2.2 + 2 * Math.sin(i * 5);
              light(x, y, 7 * s, "#ff843f30", out);
              light(x, y, s, "#ffbb6fd2", out);
            }
            out.restore();
          }
          const frame = { x: 771, y: -55, width: 483, height: 883 };
          const stage = await createStage(loop ? canvas() : hero, frame, new AbortController().signal);
          const actor = stage.controller;
          actor.idleAt = Infinity;
          let scene, camera, renderer, action, rope, axis, up;
          if (loop) {
            // Play one complete WebHang clip with a periodic, depthwise sway.
            scene = new T.Scene();
            scene.add(actor.scene);
            const half = studioWidth / 2;
            camera = new T.OrthographicCamera(-half, half, half, -half, 0.1, 12);
            camera.position.z = 5;
            renderer = new T.WebGLRenderer({ canvas: hero, alpha: true, antialias: true });
            renderer.setSize(1350, 1350, false);
            renderer.toneMapping = T.ACESFilmicToneMapping;
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = T.PCFShadowMap;
            actor.scene.traverse((node) => {
              if (node.isSkinnedMesh) node.castShadow = node.receiveShadow = true;
            });
            function lamp(color, power, x, y, z) {
              const l = new T.DirectionalLight(color, power);
              l.position.set(x, y, z);
              scene.add(l);
              return l;
            }
            scene.add(new T.HemisphereLight(0xcbdfff, 0xffd5b9, 0.88));
            const key = lamp(0xffebde, 2.16, -5, 5, 6);
            key.castShadow = true;
            key.shadow.mapSize.set(1536, 1536);
            Object.assign(key.shadow.camera, {
              left: -1.2,
              right: 1.2,
              top: 1.2,
              bottom: -1.2,
              near: 7,
              far: 12,
            });
            key.shadow.camera.updateProjectionMatrix();
            key.shadow.normalBias = 0.003;
            key.shadow.radius = 4;
            lamp(0xbfdfff, 0.82, 5, 1, 5);
            lamp(0xafdfff, 4.5, 5, 3, -5);
            lamp(0xff8539, 4.9, -1, -5, -4);
            rope = new T.Mesh(
              new T.CylinderGeometry(0.005, 0.008, 1, 12).translate(0, 0.5, 0),
              new T.MeshStandardMaterial({ color: 0xebefff, roughness: 0.56 }),
            );
            scene.add(rope);
            axis = new T.Vector3();
            up = new T.Vector3(0, 1, 0);
            action = actor.actions.WebHang;
          } else stage.resize(724, 1324);
          const total = fps * (loop ? 4 : 11);
          const snapshots = loop
            ? { 30: "hanging" }
            : { 96: "portrait-hang", 328: "portrait-seated", 390: "portrait-wave" };
          for (let i = 0; i < total; i++) {
            if (stills && !snapshots[i] && loop) continue;
            out.drawImage(bg, 0, 0);
            if (loop) {
              const t = i / total,
                p = Math.PI * 2 * t;
              sparks(p);
              action.time = t * actor.hangTime;
              actor.mixer.update(0);
              const { rot, pos } = loopPlacement(t, actor.hip);
              actor.scene.quaternion.copy(rot);
              actor.scene.position.copy(pos);
              actor.scene.updateMatrixWorld(true);
              actor.rig.grip(rope.position);
              axis.set(0, 1.74, 0.34).sub(rope.position);
              rope.scale.y = axis.length();
              rope.quaternion.setFromUnitVectors(up, axis.normalize());
              renderer.render(scene, camera);
              out.drawImage(hero, 0, 0, size, size);
            } else {
              if (i === 345 || i === 494) actor.interact();
              if (stills && !snapshots[i]) {
                actor.update(i ? 1 / fps : 0);
                continue;
              }
              stage.draw(i ? 1 / fps : 0, false);
              const scale = size / 1254;
              out.drawImage(
                hero,
                frame.x * scale,
                frame.y * scale,
                frame.width * scale,
                frame.height * scale,
              );
            }
            if (snapshots[i]) await window.sendFrame(composite.toDataURL(), snapshots[i]);
            if (!stills) await window.sendFrame(composite.toDataURL("image/jpeg", 0.984), null);
          }
          renderer?.dispose();
          stage.dispose();
        },
        { portrait, fps, name, stills },
      );
    } finally {
      encoder?.stdin.end();
      await page.close();
    }
    if (encoder && (await closed)[0] !== 0) throw new Error("Video encoding failed");
    console.log(name, "rendered");
  }
} finally {
  await browser.close();
}
