"use client";

import { useEffect, useRef } from "react";

/* Animated Black + Claude AI architectural backdrop:
   - Slow-breathing obsidian + Claude terracotta (#D97757) ambient light field
   - Subtle, high-DPI monospace Binary Code (0/1) telemetry streams aligned to grid
   - Interactive cursor warmth & precision blueprint grid + signal traces */

export default function EngineeringBackdrop({ motionEnabled = true }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });

  // Pointer tracking for both CSS spotlight & subtle binary cursor illumination
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !motionEnabled) return;
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    let targetX = window.innerWidth * 0.65;
    let targetY = window.innerHeight * 0.32;
    let active = false;

    const flush = () => {
      rafId = 0;
      el.style.setProperty("--cursor-x", `${targetX}px`);
      el.style.setProperty("--cursor-y", `${targetY}px`);
      pointerRef.current.x = targetX;
      pointerRef.current.y = targetY;
      pointerRef.current.active = true;
      if (!active) {
        active = true;
        el.setAttribute("data-pointer", "active");
      }
    };

    const onMove = (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onLeave = () => {
      active = false;
      pointerRef.current.active = false;
      pointerRef.current.x = -9999;
      pointerRef.current.y = -9999;
      el.removeAttribute("data-pointer");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [motionEnabled]);

  // High-DPI, low-CPU animated Binary Code (0/1) telemetry canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animate = Boolean(motionEnabled) && !reducedMotion;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isDark = document.documentElement.classList.contains("dark");
    let columns = [];
    let rafId = 0;
    let lastTime = 0;
    let hidden = document.hidden;

    const rowHeight = 22;
    let binaryFont = '500 11.5px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    const resolveBinaryFont = () => {
      const monoVar = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-mono")
        .trim();
      binaryFont = monoVar
        ? `500 11.5px ${monoVar}, ui-monospace, SFMono-Regular, Menlo, monospace`
        : '500 11.5px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    };
    resolveBinaryFont();

    const createStream = (x, viewW, viewH, seedIndex) => {
      const len = 7 + ((seedIndex * 5) % 10);
      const bits = Array.from({ length: len }, (_, i) => ((seedIndex + i * 3) % 2 === 0 ? "0" : "1"));
      // Keep outer left/right margins gently clearer, soften center text lane for effortless readability
      const normX = viewW > 0 ? x / viewW : 0.5;
      const distFromCenter = Math.abs(normX - 0.5) * 2; // 0 center .. 1 edge
      const laneWeight = viewW < 1024
        ? 0.56 + distFromCenter * 0.54
        : 0.36 + Math.pow(distFromCenter, 1.3) * 0.88;

      const isAccent = seedIndex % 3 === 0;
      return {
        x,
        y: ((seedIndex * 173) % (viewH + len * rowHeight)) - len * rowHeight * 0.6,
        speed: 19 + ((seedIndex * 11) % 22), // calm, composed 19..40 px/s
        len,
        bits,
        laneWeight,
        isAccent,
        flipTimer: 0,
        flipRate: 0.24 + ((seedIndex * 7) % 10) * 0.045,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vv = window.visualViewport;
      width = Math.round(vv?.width || window.innerWidth || document.documentElement.clientWidth);
      height = Math.round(vv?.height || window.innerHeight || document.documentElement.clientHeight);
      if (width <= 0 || height <= 0) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Generous column spacing aligned to architectural rhythm (clean on iPad, phone, and desktop)
      const colStep = width < 640 ? 48 : width < 1024 ? 46 : 46;
      const count = Math.max(6, Math.floor(width / colStep));
      const offsetX = (width - (count - 1) * colStep) / 2;
      columns = Array.from({ length: count }, (_, idx) =>
        createStream(offsetX + idx * colStep, width, height, idx + 1)
      );
    };

    const drawFrame = (dt) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = binaryFont;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const ptr = pointerRef.current;
      const glowRadius = 215;

      for (let c = 0; c < columns.length; c++) {
        const col = columns[c];

        if (animate && dt > 0) {
          col.y += col.speed * dt;
          col.flipTimer += dt;
          if (col.flipTimer >= col.flipRate) {
            col.flipTimer = 0;
            const flipIdx = Math.floor(Math.random() * col.len);
            col.bits[flipIdx] = col.bits[flipIdx] === "0" ? "1" : "0";
          }
          if (col.y - col.len * rowHeight > height + 24) {
            col.y = -rowHeight * (1 + Math.random() * 5);
          }
        }

        for (let i = 0; i < col.len; i++) {
          const bitY = col.y - i * rowHeight;
          if (bitY < -20 || bitY > height + 20) continue;

          // Smooth top & bottom viewport fade
          const edgeFade = Math.min(1, Math.min(bitY / 110, (height - bitY) / 130));
          if (edgeFade <= 0.02) continue;

          // Head bit is brightest; tail decays cleanly
          const tailRatio = 1 - i / col.len;
          const isHead = i === 0;
          const isSubHead = i === 1;

          // Cursor proximity boost (subtle Claude terracotta warmth near pointer)
          let cursorBoost = 0;
          if (ptr.active) {
            const dx = col.x - ptr.x;
            const dy = bitY - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < glowRadius * glowRadius) {
              const norm = 1 - Math.sqrt(distSq) / glowRadius;
              cursorBoost = norm * norm;
            }
          }

          if (isDark) {
            const baseAlpha = (isHead ? 0.34 : isSubHead ? 0.2 : 0.145 * tailRatio) * col.laneWeight * edgeFade;
            const alpha = Math.min(0.62, baseAlpha + cursorBoost * 0.28 * edgeFade);
            if (alpha < 0.012) continue;

            if (isHead || cursorBoost > 0.28) {
              // Signature Claude AI Terracotta (#D97757) / Warm Sand (#F2C49B)
              const useSand = col.isAccent && isHead && cursorBoost < 0.2;
              ctx.fillStyle = useSand
                ? `rgba(242, 196, 155, ${Math.min(0.56, alpha * 1.15).toFixed(3)})`
                : `rgba(217, 119, 87, ${Math.min(0.68, alpha * 1.25).toFixed(3)})`;
            } else {
              // Clean warm charcoal-parchment ash over Obsidian Black
              ctx.fillStyle = `rgba(226, 214, 202, ${alpha.toFixed(3)})`;
            }
          } else {
            const baseAlpha = (isHead ? 0.26 : isSubHead ? 0.16 : 0.115 * tailRatio) * col.laneWeight * edgeFade;
            const alpha = Math.min(0.46, baseAlpha + cursorBoost * 0.24 * edgeFade);
            if (alpha < 0.012) continue;

            if (isHead || cursorBoost > 0.26) {
              // Claude AI Deep Terracotta (#C96442) on Warm Parchment
              ctx.fillStyle = `rgba(201, 100, 66, ${Math.min(0.52, alpha * 1.25).toFixed(3)})`;
            } else {
              // Warm obsidian ink on Claude Parchment
              ctx.fillStyle = `rgba(28, 25, 23, ${alpha.toFixed(3)})`;
            }
          }

          ctx.fillText(col.bits[i], col.x, bitY);
        }
      }
    };

    const tick = (now) => {
      if (hidden) {
        rafId = 0;
        return;
      }
      if (!lastTime) lastTime = now;
      const elapsed = now - lastTime;
      // Smooth ~30fps cadence keeps animations silky while keeping CPU minimal
      if (elapsed >= 32) {
        const dt = Math.min(elapsed / 1000, 0.08);
        lastTime = now;
        drawFrame(dt);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!animate) {
        drawFrame(0);
        return;
      }
      if (!rafId && !hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!hidden) {
        startLoop();
      }
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        isDark = nextDark;
        drawFrame(0);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    resize();
    drawFrame(0);
    startLoop();

    let disposed = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) {
          resolveBinaryFont();
          drawFrame(0);
        }
      });
    }

    const onOrientationChange = () => {
      setTimeout(() => {
        if (!disposed) {
          resize();
          drawFrame(0);
        }
      }, 120);
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", onOrientationChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [motionEnabled]);

  return (
    <div
      ref={rootRef}
      className="eng-backdrop"
      data-motion={motionEnabled ? "on" : "off"}
      aria-hidden="true"
    >
      {/* Layer 1: Animated Obsidian Black + Claude AI Terracotta / Amber atmosphere */}
      <div className="eng-bg-atmosphere" />
      <div className="eng-sunset" />

      {/* Layer 2: Clean monospace Binary Code (0/1) telemetry canvas */}
      <canvas ref={canvasRef} className="eng-bg-binary" />

      {/* Layer 3: Dual-scale architectural blueprint grid + terracotta coordinate dots */}
      <div className="eng-bg-grid" />

      {/* Layer 4: Cursor-illuminated precision Claude terracotta grid spotlight */}
      <div className="eng-bg-spotlight" />

      {/* Layer 5: Outer-gutter architectural frame rails & registration ticks */}
      <div className="eng-bg-rails">
        <span className="eng-rail-tick eng-rail-tick-tl" />
        <span className="eng-rail-tick eng-rail-tick-tr" />
        <span className="eng-rail-tick eng-rail-tick-bl" />
        <span className="eng-rail-tick eng-rail-tick-br" />
      </div>

      {/* Layer 6: Subtle orthogonal signal traces in outer desktop gutters */}
      <svg
        className="eng-bg-traces"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="eng-trace-fade-l" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="28%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="72%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="eng-trace-fade-r" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="24%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="76%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Left margin architectural circuit bus */}
        <path
          className="eng-trace-line"
          stroke="url(#eng-trace-fade-l)"
          d="M 54 60 V 248 L 92 286 V 544 L 54 582 V 820"
        />
        <path
          className="eng-trace-pulse"
          pathLength="100"
          d="M 54 60 V 248 L 92 286 V 544 L 54 582 V 820"
        />
        <circle className="eng-trace-node" cx="54" cy="248" r="2.75" />
        <circle className="eng-trace-node" cx="92" cy="286" r="2.75" />
        <circle className="eng-trace-node" cx="92" cy="544" r="2.75" />
        <circle className="eng-trace-node" cx="54" cy="582" r="2.75" />

        {/* Right margin architectural circuit bus */}
        <path
          className="eng-trace-line"
          stroke="url(#eng-trace-fade-r)"
          d="M 1386 90 V 310 L 1348 348 V 618 L 1386 656 V 840"
        />
        <path
          className="eng-trace-pulse eng-trace-pulse-delayed"
          pathLength="100"
          d="M 1386 90 V 310 L 1348 348 V 618 L 1386 656 V 840"
        />
        <circle className="eng-trace-node" cx="1386" cy="310" r="2.75" />
        <circle className="eng-trace-node" cx="1348" cy="348" r="2.75" />
        <circle className="eng-trace-node" cx="1348" cy="618" r="2.75" />
        <circle className="eng-trace-node" cx="1386" cy="656" r="2.75" />
      </svg>

      {/* Layer 7: Ultra-fine tactile studio grain */}
      <div className="eng-bg-grain" />
    </div>
  );
}
