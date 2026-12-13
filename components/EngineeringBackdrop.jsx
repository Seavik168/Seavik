"use client";

import { useEffect, useRef } from "react";

export default function EngineeringBackdrop({ motionEnabled = true }) {
  const rootRef = useRef(null);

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

  return (
    <div
      ref={rootRef}
      className="eng-backdrop"
      data-motion={motionEnabled ? "on" : "off"}
      aria-hidden="true"
    >
      {/* Layer 1: Calibrated cobalt + slate atmospheric lighting */}
      <div className="eng-bg-atmosphere" />

      {/* Layer 2: Dual-scale architectural blueprint grid + dot coordinates */}
      <div className="eng-bg-grid" />

      {/* Layer 3: Cursor-illuminated precision blueprint grid (desktop fine pointer) */}
      <div className="eng-bg-spotlight" />

      {/* Layer 4: Outer-gutter architectural frame rails & registration ticks */}
      <div className="eng-bg-rails">
        <span className="eng-rail-tick eng-rail-tick-tl" />
        <span className="eng-rail-tick eng-rail-tick-tr" />
        <span className="eng-rail-tick eng-rail-tick-bl" />
        <span className="eng-rail-tick eng-rail-tick-br" />
      </div>

      {/* Layer 5: Subtle orthogonal signal traces in outer desktop gutters */}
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

      {/* Layer 6: Ultra-fine tactile studio grain */}
      <div className="eng-bg-grain" />
    </div>
  );
}
