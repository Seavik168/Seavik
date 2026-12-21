"use client";

import { useEffect, useRef } from "react";
import { createShoulderHero, frame } from "../lib/drawShoulderHero";
import { launchDuration } from "../lib/shoulderMotion";
import { playPreviewSound, playTickClick } from "../lib/sound";

const GESTURE_DURATIONS = {
  wave: 2.3,
  thwip: 2.4,
};

export default function ShoulderHero({ paused }) {
  const canvasRef = useRef(null);
  const interactRef = useRef(null);

  useEffect(() => {
    const node = canvasRef.current;
    if (!node) return;
    const portrait = node.parentElement;
    if (!portrait) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isSmallScreen = window.innerWidth <= 720;
    let hero = null;

    try {
      hero = createShoulderHero(node, isSmallScreen ? 32 : 42);
    } catch {
      // Graceful fallback if WebGL is unavailable on the device
      return;
    }

    let time = 0;
    let launch = -1;
    let action = null;
    let clickCount = 0;
    let last = null;
    let raf = 0;

    // Smooth spring-damped pointer gaze target [yaw, pitch]
    const gazeTarget = [0, 0];
    const gazeCurrent = [0, 0];

    function renderFrame() {
      hero.draw(time, launch, gazeCurrent, action);
    }

    // High-DPI supersampling keeps fine embossed webbing & silver lens edges 8K-clean
    const size = new ResizeObserver(([entry]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const scale = Math.min(3, dpr * 1.45);
      const cssW = entry.contentRect.width;
      const cssH = entry.contentRect.height;
      const width = Math.min(1440, Math.round(cssW * scale));
      const height = Math.min(2800, Math.round(cssH * scale));
      if (!width || !height || (node.width === width && node.height === height)) return;
      hero.resize(width, height);
      renderFrame();
    });
    size.observe(node);

    // Real-person pointer tracking: head & eyes gently follow the visitor's cursor
    function onPointerMove(event) {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      const rect = portrait.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      // Exact perched Spider-Man head center in portrait coordinates
      const headX = rect.left + rect.width * 0.772;
      const headY = rect.top + rect.height * 0.365;
      const nx = Math.max(-1, Math.min(1, (event.clientX - headX) / (window.innerWidth * 0.42)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - headY) / (window.innerHeight * 0.42)));
      gazeTarget[0] = nx * 0.28;
      gazeTarget[1] = ny * 0.16;
    }

    function onPointerLeave() {
      gazeTarget[0] = 0;
      gazeTarget[1] = 0;
    }

    function tick(now) {
      // Discard elapsed time while tab was hidden or suspended
      const dt = last === null ? 0 : Math.min(0.04, (now - last) / 1000);
      last = now;
      time += dt;

      if (launch >= 0) {
        launch += dt;
        if (launch >= launchDuration) {
          time = 0;
          launch = -1;
          action = null;
        }
      }

      if (action) {
        action.elapsed += dt;
        if (action.elapsed >= (GESTURE_DURATIONS[action.kind] || 2.3)) {
          action = null;
        }
      }

      // Exponential damping gives natural human neck inertia when tracking the cursor
      const follow = 1 - Math.exp(-dt * 6.5);
      gazeCurrent[0] += (gazeTarget[0] - gazeCurrent[0]) * follow;
      gazeCurrent[1] += (gazeTarget[1] - gazeCurrent[1]) * follow;

      renderFrame();
      raf = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(raf);
      last = null;
      if (reduced.matches) {
        time = 3;
        launch = -1;
        action = null;
        gazeCurrent[0] = 0;
        gazeCurrent[1] = 0;
        renderFrame();
      } else if (
        !document.hidden &&
        portrait.classList.contains("in-view") &&
        portrait.dataset.paused === "false"
      ) {
        raf = requestAnimationFrame(tick);
      }
    }

    // Interactive click cycles naturally: Wave -> Thwip! -> Full Web-Swing Replay
    interactRef.current = () => {
      if (time < 1.8 || launch >= 0) return;
      const step = clickCount % 3;
      clickCount += 1;
      if (step === 0) {
        playTickClick();
        action = { kind: "wave", elapsed: 0 };
      } else if (step === 1) {
        playTickClick();
        action = { kind: "thwip", elapsed: 0 };
      } else {
        playPreviewSound();
        action = null;
        launch = 0;
      }
    };

    const observer = new MutationObserver(sync);
    observer.observe(portrait, { attributes: true, attributeFilter: ["class", "data-paused"] });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      size.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      interactRef.current = null;
      hero.dispose();
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="silk-hero"
        aria-hidden="true"
        width={frame.width}
        height={frame.height}
        style={{
          top: `${(100 * frame.y) / 1254}%`,
          width: `${(100 * frame.width) / 1254}%`,
          height: `${(100 * frame.height) / 1254}%`,
        }}
      />
      <button
        type="button"
        className="shoulder-replay"
        aria-label="Interact with Spider-Man (wave, thwip gesture, or replay landing)"
        title="Click Spider-Man to wave, thwip, or replay web-swing"
        disabled={paused}
        onClick={() => interactRef.current?.()}
      />
    </>
  );
}
