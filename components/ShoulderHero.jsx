"use client";

import { useEffect, useRef } from "react";
import { playSwingSound, playTickClick } from "../lib/sound";

const frame = { x: 771, y: -55, width: 483, height: 883 };
const style = {
  top: `${(100 * frame.y) / 1254}%`,
  width: `${(100 * frame.width) / 1254}%`,
  height: `${(100 * frame.height) / 1254}%`,
};

// Reuse this context when Three starts. Software rendering can make a
// non-interactive page load spend seconds compiling shaders and drawing frames.
function canAutoplay(canvas) {
  try {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return false;
    // Some browsers allow a software context even with the caveat flag.
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return !info || !/swiftshader|llvmpipe|softpipe|software rasterizer|basic render driver/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    );
  } catch {
    return false;
  }
}

export default function ShoulderHero({ paused }) {
  const canvas = useRef(null);
  const button = useRef(null);
  useEffect(() => {
    const node = canvas.current;
    const hit = button.current;
    const portrait = node.parentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const abort = new AbortController();
    const { signal } = abort;
    let autoplay;
    let stage,
      loading = false,
      visible = false,
      lost = false;
    let raf,
      last,
      width,
      height,
      backingScale = 1;
    let samples = 0,
      elapsed = 0;

    function fit() {
      const ratio = Math.min(3, (window.devicePixelRatio || 1) * 1.5) * backingScale;
      const w = Math.round(width * ratio),
        h = Math.round(height * ratio);
      if (!stage || !w || !h || lost) return;
      if (node.width !== w || node.height !== h) stage.resize(w, h);
    }

    function draw(dt) {
      const state = stage.draw(dt, reduced.matches);
      if (node.dataset.state !== state) node.dataset.state = state;
      const ready = String(!reduced.matches && stage.controller.canInteract);
      if (hit.dataset.ready !== ready) hit.dataset.ready = ready;
    }

    function tick(now) {
      // A visibility or media change may arrive after the browser has already
      // collected this frame's callbacks. Never let a stale callback restart it.
      if (signal.aborted || lost || document.hidden || !visible) return;
      if (reduced.matches || portrait.dataset.paused === "true") {
        draw(0);
        return;
      }
      const dt = last == null ? 0 : Math.max(0, (now - last) / 1000);
      last = now;
      if (dt > 0 && dt < 0.25) {
        elapsed += dt;
        if (++samples === 45) {
          const fps = samples / elapsed;
          const previous = backingScale;
          if (fps < 48) backingScale = Math.max(0.6, backingScale - 0.12);
          if (fps > 57) backingScale = Math.min(1, backingScale + 0.05);
          if (previous !== backingScale) fit();
          samples = elapsed = 0;
        }
      }
      draw(Math.min(dt, 0.1));
      raf = requestAnimationFrame(tick);
    }

    async function start() {
      loading = true;
      node.dataset.state = "LOADING";
      try {
        const { createStage } = await import("../lib/character/Stage");
        if (signal.aborted) return;
        stage = await createStage(node, frame, signal);
        if (signal.aborted) return stage.dispose();
        fit();
        sync();
      } catch {
        if (!signal.aborted) {
          node.dataset.state = "FALLBACK";
          hit.dataset.ready = "false";
        }
      }
    }

    function sync() {
      cancelAnimationFrame(raf);
      last = null;
      if (lost || signal.aborted || document.hidden || !visible) return;
      if (!stage) {
        if (loading) return;
        if (!reduced.matches && autoplay === undefined) autoplay = canAutoplay(node);
        if (reduced.matches || !autoplay) {
          node.dataset.state = "STATIC";
          return;
        }
        start();
        return;
      }
      if (reduced.matches || portrait.dataset.paused === "true") {
        draw(0);
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    const observer = new MutationObserver(sync);
    observer.observe(portrait, { attributes: true, attributeFilter: ["data-paused"] });
    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      fit();
      sync();
    });
    resize.observe(node);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    viewport.observe(portrait);

    function on(target, event, callback) {
      target.addEventListener(event, callback, { signal });
    }
    // Keep the poster on slower devices until the visitor interacts.
    function enableOnInput() {
      if (autoplay === true) return;
      autoplay = true;
      sync();
    }
    for (const type of ["pointermove", "pointerdown", "keydown"]) {
      window.addEventListener(type, enableOnInput, { once: true, passive: true, signal });
    }
    on(reduced, "change", sync);
    on(document, "visibilitychange", sync);
    on(node, "webglcontextlost", (e) => {
      e.preventDefault();
      lost = true;
      hit.dataset.ready = "false";
      node.dataset.state = "FALLBACK";
      sync();
    });
    on(node, "webglcontextrestored", () => {
      // Let Three rebuild its internal caches before re-uploading GLB assets.
      requestAnimationFrame(() => {
        if (signal.aborted) return;
        lost = false;
        fit();
        sync();
      });
    });
    on(window, "pointermove", (event) => {
      if (!stage || !visible || event.pointerType !== "mouse" || hit.disabled || reduced.matches) return;
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.77;
      const y = (event.clientY - rect.top) / rect.height - 0.36;
      if (Math.hypot(x, y) < 0.83) stage.controller.pointer(x / 0.83, y / 0.83);
      else stage.controller.gazeUntil = 0;
    });
    on(document, "pointerleave", () => {
      if (stage) stage.controller.gazeUntil = 0;
    });
    on(hit, "pointerenter", (e) => {
      if (stage && e.pointerType === "mouse") stage.controller.hovering = true;
    });
    on(hit, "pointerleave", () => {
      if (stage) stage.controller.hovering = false;
    });
    on(hit, "click", () => {
      if (!stage || reduced.matches || lost || hit.disabled) return;
      const step = stage.controller.interact();
      if (step === 2) playSwingSound();
      else if (step >= 0) playTickClick();
    });

    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      viewport.disconnect();
      stage?.dispose();
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvas}
        className="silk-hero"
        aria-hidden="true"
        width={frame.width}
        height={frame.height}
        style={style}
      />
      <span className="shoulder-poster" aria-hidden="true" style={style} />
      <button
        ref={button}
        type="button"
        className="shoulder-replay"
        disabled={paused}
        aria-label="Interact with Spider-Man on the shoulder. Wave, thwip salute, or web-shooter zip over and back."
        title="Click to wave, thwip, or web-shooter zip"
      />
    </>
  );
}
