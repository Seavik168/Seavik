"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import ShoulderHero from "./ShoulderHero";
import { playCollapseSound, playExpandSound } from "../lib/sound";

const PHOTO_SRC = "/images/about/seavik-portrait-datejust.webp";
const DEADPOOL_SRC = "/images/about/seavik-deadpool-4k.webp";

function decodeImage(img) {
  if (!img) return Promise.resolve();
  if (img.complete && img.naturalWidth > 0) {
    return typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      if (typeof img.decode === "function") img.decode().catch(() => {}).finally(resolve);
      else resolve();
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", resolve, { once: true });
  });
}

export default function HeroPortrait({ paused }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const photoImgRef = useRef(null);
  const altImgRef = useRef(null);
  const controllerRef = useRef(null);
  const layerRef = useRef("photo");

  // Exact rinlayheang.me progression:
  // "intro" (Deadpool 4K fades in) -> "webgl" (1.3s molten crimson-gold FBM burn into real photo)
  // Falls back cleanly to "static" under prefers-reduced-motion or unavailable WebGL.
  const [mode, setMode] = useState("intro");
  const [layer, setLayer] = useState("photo");
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    layerRef.current = layer;
  }, [layer]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const photoImg = photoImgRef.current;
    const altImg = altImgRef.current;
    if (!container || !canvas || !photoImg || !altImg) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reduced?.matches) {
      setMode("static");
      return;
    }

    let cancelled = false;
    let idleHandle = null;
    let burnTimer = null;

    const scheduleIdle =
      typeof window.requestIdleCallback === "function"
        ? (cb) => window.requestIdleCallback(cb, { timeout: 600 })
        : (cb) => window.setTimeout(cb, 160);
    const cancelIdle =
      typeof window.cancelIdleCallback === "function"
        ? (id) => window.cancelIdleCallback(id)
        : (id) => window.clearTimeout(id);

    idleHandle = scheduleIdle(async () => {
      try {
        await Promise.all([decodeImage(altImg), decodeImage(photoImg)]);
        if (cancelled) return;
        if (!photoImg.naturalWidth || !altImg.naturalWidth) {
          setMode("static");
          return;
        }

        const { mountPortraitReveal } = await import("../lib/portraitReveal");
        if (cancelled) return;

        const controller = mountPortraitReveal({
          container,
          canvas,
          photoImg,
          altImg,
          initialLayer: "alt",
          glowHex: "#ffd43b",
          emberHex: "#ff4d2e",
          onContextLost: () => {
            if (!cancelled) setMode("static");
          },
          onContextRestored: () => {
            if (!cancelled) setMode("webgl");
          },
        });

        controllerRef.current = controller;
        controller.setPaused(pausedRef.current);
        setMode("webgl");

        // Hold Deadpool briefly so the visitor registers the intro frame,
        // then sweep the 1.3s golden-crimson FBM burn into Mao Seavik (or current target).
        burnTimer = window.setTimeout(() => {
          if (cancelled) return;
          controller.show(layerRef.current, { duration: 1.3 });
        }, 220);
      } catch {
        if (!cancelled) setMode("static");
      }
    });

    const handleReducedChange = (e) => {
      if (e.matches) {
        controllerRef.current?.dispose();
        controllerRef.current = null;
        setMode("static");
      }
    };
    if (reduced?.addEventListener) reduced.addEventListener("change", handleReducedChange);
    else reduced?.addListener?.(handleReducedChange);

    return () => {
      cancelled = true;
      if (idleHandle !== null) cancelIdle(idleHandle);
      if (burnTimer !== null) window.clearTimeout(burnTimer);
      if (reduced?.removeEventListener) reduced.removeEventListener("change", handleReducedChange);
      else reduced?.removeListener?.(handleReducedChange);
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  function handleTogglePortrait() {
    const nextLayer = layer === "photo" ? "alt" : "photo";
    if (nextLayer === "alt") playExpandSound();
    else playCollapseSound();

    setLayer(nextLayer);
    layerRef.current = nextLayer;
    controllerRef.current?.show(nextLayer, { duration: 1.3 });
  }

  const showingDeadpool = layer === "alt";
  const modeClass =
    mode === "webgl" ? "is-webgl" : mode === "static" ? "is-static" : "is-intro";

  return (
    <div
      ref={containerRef}
      className={`hero-portrait ${modeClass}`}
      data-paused={paused}
      data-layer={layer}
    >
      {/* Subtle borderless topographic contours behind portrait (inspired by rinlayheang.me) */}
      <svg
        className="hero-portrait-contours"
        viewBox="0 0 600 600"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <path d="M90 470C62 340 120 170 250 118C388 64 510 148 532 292C554 436 472 544 334 556C202 568 118 538 90 470Z" />
          <path d="M128 456C106 348 154 204 264 160C378 114 480 184 498 304C516 424 446 512 332 522C222 532 150 510 128 456Z" />
          <path d="M168 440C150 354 190 238 278 202C368 166 448 220 462 316C476 412 420 480 330 488C242 496 186 482 168 440Z" />
          <path d="M208 422C196 360 226 274 292 246C358 218 416 258 426 328C436 398 394 448 326 454C260 460 220 452 208 422Z" />
        </g>
      </svg>

      {/* Dual aligned portraits (Deadpool 4K alt + Mao Seavik primary) + WebGL shader canvas */}
      <img
        ref={altImgRef}
        className="hero-layer layer-alt"
        src={DEADPOOL_SRC}
        width="1600"
        height="1600"
        alt=""
        aria-hidden={!showingDeadpool}
        fetchPriority="high"
      />
      <img
        ref={photoImgRef}
        className="hero-layer layer-photo"
        src={PHOTO_SRC}
        width="1254"
        height="1254"
        alt={
          showingDeadpool
            ? "4K studio Deadpool portrait with a miniature Spider-Man sitting on his left shoulder"
            : "Mao Seavik in a navy suit with a miniature Spider-Man sitting on his left shoulder"
        }
        fetchPriority="high"
      />
      <canvas
        ref={canvasRef}
        className="hero-reveal-canvas"
        aria-hidden="true"
      />

      {/* Rolex watch bezel reflection (shown only when Mao Seavik photo is active) */}
      <svg
        className="hero-watch-svg"
        viewBox="0 0 1254 1254"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="watch-glow">
            <stop stopColor="#fffbe5" />
            <stop offset=".24" stopColor="#ffe2a0" stopOpacity=".56" />
            <stop offset="1" stopColor="#ffb957" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Anchor the reflection to the watch bezel in the portrait's pixel coordinates. */}
        <g transform="translate(514 1055) rotate(-35)">
          <g className="watch-glint" fill="url(#watch-glow)">
            <ellipse rx="44" ry="26" />
            <ellipse rx="52" ry="3" />
            <ellipse rx="3" ry="22" />
          </g>
        </g>
      </svg>

      {/* 3D Blender-rigged Spider-Man perched on the left shoulder */}
      <ShoulderHero paused={paused} />

      {/* Minimal icon-only dual portrait switch */}
      <button
        type="button"
        className="hero-switch"
        aria-pressed={showingDeadpool}
        aria-label={
          showingDeadpool
            ? "Switch portrait back to Mao Seavik"
            : "Switch portrait to 4K Deadpool"
        }
        title={showingDeadpool ? "Show Mao Seavik" : "Show Deadpool"}
        onClick={handleTogglePortrait}
      >
        <ArrowLeftRight size={17} strokeWidth={2.05} aria-hidden="true" />
      </button>
    </div>
  );
}
