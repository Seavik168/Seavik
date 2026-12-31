import { useEffect, useRef } from "react";

const CANVAS_PAD = 88;

// Pre-render a tiny anti-aliased circular halftone dot sprite for GPU-fast blitting.
function makeDotSprite(color) {
  const size = 16;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext("2d");
  if (!sctx) return null;
  sctx.fillStyle = color;
  sctx.beginPath();
  sctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
  sctx.fill();
  return sprite;
}

// Deterministic pseudo-random helper in [0, 1) so organic bottom dissolution stays stable.
function hash(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// Sample the actual local image or typeset text so wrapping, font loading,
// selection, accessible names and links stay under the browser's control.
function sample(source, portrait, width, height) {
  const raster = document.createElement("canvas");
  raster.width = width;
  raster.height = height;
  const ctx = raster.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { dots: [], isLarge: false };
  const style = getComputedStyle(source);
  const fontSize = parseFloat(style.fontSize) || 16;
  const isLarge = !portrait && fontSize >= 110;
  const dark = document.documentElement.classList.contains("dark");

  if (portrait) {
    // Match CSS `object-fit: cover; object-position: 50% 10%` 1:1 so color reveal
    // cross-fades with zero positional jump.
    const nw = source.naturalWidth || width;
    const nh = source.naturalHeight || height;
    const scale = Math.max(width / nw, height / nh);
    const dw = nw * scale;
    const dh = nh * scale;
    const dx = (width - dw) * 0.5;
    const dy = (height - dh) * 0.1;
    ctx.drawImage(source, dx, dy, dw, dh);

    const pixels = ctx.getImageData(0, 0, width, height).data;
    const total = width * height;
    const lum = new Float32Array(total);
    const alpha = new Float32Array(total);
    for (let p = 0; p < total; p++) {
      const idx = p * 4;
      alpha[p] = pixels[idx + 3] / 255;
      lum[p] = (pixels[idx] * 0.299 + pixels[idx + 1] * 0.587 + pixels[idx + 2] * 0.114) / 255;
    }

    const step = width > 420 ? 2.75 : width > 320 ? 2.4 : 2.1;
    const dots = [];
    const fadeStart = height * 0.76;
    const fadeSpan = Math.max(1, height - fadeStart);

    for (let y = step / 2; y < height; y += step) {
      const py = Math.min(height - 1, Math.floor(y));
      const py0 = Math.max(0, py - 1);
      const py1 = Math.min(height - 1, py + 1);
      const rowFade = y > fadeStart ? (y - fadeStart) / fadeSpan : 0;

      for (let x = step / 2; x < width; x += step) {
        const px = Math.min(width - 1, Math.floor(x));
        const p = py * width + px;
        const a = alpha[p];
        if (a < 0.48) continue;

        const seed = hash(px, py);
        const seed2 = hash(px + 17, py + 31);

        // Organic bottom-edge particle dissolution flowing smoothly into terrain below.
        if (rowFade > 0 && seed < rowFade * rowFade * 0.86) continue;

        // 3x3 unsharp mask on luminance for crisp eyes, eyebrows, lapels, and watch detail.
        const px0 = Math.max(0, px - 1);
        const px1 = Math.min(width - 1, px + 1);
        const blur =
          (lum[py0 * width + px0] +
            lum[py0 * width + px] +
            lum[py0 * width + px1] +
            lum[py * width + px0] +
            lum[p] +
            lum[py * width + px1] +
            lum[py1 * width + px0] +
            lum[py1 * width + px] +
            lum[py1 * width + px1]) /
          9;
        const sharp = Math.max(0, Math.min(1, lum[p] + (lum[p] - blur) * 0.65));

        // Editorial studio S-curve tone mapping: deep velvet suit shadows + sculpted facial depth.
        let tone;
        if (dark) {
          const lifted = Math.max(0, Math.min(1, (sharp - 0.05) / 0.92));
          const sCurve = lifted * lifted * (3 - 2 * lifted);
          tone = 0.09 + 0.91 * (0.35 * lifted + 0.65 * sCurve);
        } else {
          const inv = 1 - sharp;
          const lifted = Math.max(0, Math.min(1, (inv + 0.06) / 0.94));
          const sCurve = lifted * lifted * (3 - 2 * lifted);
          tone = 0.14 + 0.86 * (0.55 * lifted + 0.45 * sCurve);
        }

        const edgeSoft = a < 0.92 ? (a - 0.48) / 0.44 : 1;
        const size = step * (0.24 + 0.76 * Math.pow(tone, 0.88)) * (0.72 + 0.28 * edgeSoft);
        const dissolveAlpha = rowFade > 0 ? Math.max(0.08, 1 - rowFade * rowFade * 0.9) : 1;
        const baseAlpha = ((dark ? 0.36 : 0.45) + (dark ? 0.64 : 0.55) * tone) * edgeSoft * dissolveAlpha;
        const homeX = x + (rowFade > 0 ? rowFade * rowFade * (seed2 - 0.5) * 14 : 0);
        const homeY = y + (rowFade > 0 ? rowFade * rowFade * (seed - 0.15) * 18 : 0);

        dots.push({
          x: homeX,
          y: homeY,
          size,
          baseAlpha,
          seed,
          dx: 0,
          dy: 0,
          vx: 0,
          vy: 0,
        });
      }
    }

    return { dots, isLarge: false };
  }

  const text = style.textTransform === "uppercase" ? source.textContent.toUpperCase() : source.textContent;
  ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
  if ("letterSpacing" in ctx) ctx.letterSpacing = style.letterSpacing;
  const left = parseFloat(style.paddingLeft) || 0;
  const baseline = source.lastElementChild.offsetTop;
  const measured = ctx.measureText(text).width;
  const targetWidth = Math.max(1, width - 2 * left);
  if (measured > 0 && Math.abs(measured - targetWidth) / targetWidth > 0.01) {
    ctx.save();
    ctx.translate(left, 0);
    ctx.scale(targetWidth / measured, 1);
    ctx.fillText(text, 0, baseline);
    ctx.restore();
  } else {
    ctx.fillText(text, left, baseline);
  }

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const step = isLarge
    ? Math.max(2.75, Math.min(3.3, fontSize / 68))
    : fontSize < 42
      ? 1.65
      : fontSize < 64
        ? 1.9
        : 2.1;
  const dots = [];

  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const i = (Math.floor(y) * width + Math.floor(x)) * 4;
      if (pixels[i + 3] < 115) continue;
      const size = step * (isLarge ? .65 : .66);
      const seed = Math.random();
      dots.push({ x, y, size, baseAlpha: 1, seed, dx: 0, dy: 0, vx: 0, vy: 0 });
    }
  }

  return { dots, isLarge };
}

function mountParticles(canvas, portrait) {
  const surface = canvas.parentElement;
  const source = canvas.nextElementSibling;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let dots = [];
  let frame = 0;
  let visible = false;
  let radius = 100;
  let isLarge = false;
  let dark = true;
  let ink = "#fafafa";
  let accent = "#7cc4ff";
  let inkSprite = null;
  let accentSprite = null;
  let previous = 0;
  let pointer = null;

  function animate(now) {
    frame = 0;
    if (!visible) return;
    const dt = previous ? Math.min(2, (now - previous) / 16.67) : 1;
    previous = now;

    // Sub-step along fast pointer sweeps so curved elastic wakes stay continuous.
    const steps = Math.ceil(dt || 1);
    const step = dt / steps;
    let moving = false;

    if (portrait) {
      // Silky deterministic stardust dispersion + fluid cursor wake + critically damped reassembly
      // (zero nervous jitter buzz, zero empty hole in the middle of the portrait).
      const stiffness = pointer ? .11 : .052;
      const damping = (pointer ? .72 : .76) ** step;
      const r2 = radius * radius;

      for (let s = 0; s < steps; s++) {
        let vx = 0, vy = 0;
        if (pointer) {
          const ease = 1 - Math.exp(-step * .46);
          vx = (pointer.tx - pointer.x) * ease;
          vy = (pointer.ty - pointer.y) * ease;
          pointer.x += vx;
          pointer.y += vy;
          if (Math.abs(vx) + Math.abs(vy) > .04) moving = true;
        }
        for (const dot of dots) {
          let targetX = 0;
          let targetY = 0;
          if (pointer) {
            const hx = dot.x - pointer.x;
            const hy = dot.y - pointer.y;
            const hd2 = hx * hx + hy * hy;
            if (hd2 < r2) {
              const hd = Math.sqrt(hd2);
              const weight = Math.pow(1 - hd / radius, 1.45);
              const angle = dot.seed * 6.2831853 + (dot.x * .055 - dot.y * .045);
              const amp = weight * radius * .21 * (.3 + dot.seed * .95);
              targetX = Math.cos(angle) * amp + hx * .08 * weight;
              targetY = Math.sin(angle) * amp + hy * .08 * weight;
              dot.vx += vx * weight * .28;
              dot.vy += vy * weight * .28;
            }
          }
          dot.vx = (dot.vx + (targetX - dot.dx) * stiffness * step) * damping;
          dot.vy = (dot.vy + (targetY - dot.dy) * stiffness * step) * damping;
          dot.dx += dot.vx * step;
          dot.dy += dot.vy * step;
          if (
            Math.abs(dot.vx) + Math.abs(dot.vy) > .02 ||
            Math.abs(targetX - dot.dx) + Math.abs(targetY - dot.dy) > .04
          ) {
            moving = true;
          } else if (!pointer) {
            dot.dx = dot.dy = dot.vx = dot.vy = 0;
          }
        }
      }

      ctx.clearRect(-CANVAS_PAD, -CANVAS_PAD, canvas.width, canvas.height);
      const useSprite = !!(inkSprite && accentSprite);
      if (!useSprite) ctx.fillStyle = ink;

      for (const dot of dots) {
        const dist = Math.abs(dot.dx) + Math.abs(dot.dy);
        const active = dist > 1.8;
        const lit = active && dot.seed > .46;
        const boost = active ? Math.min(1, dist / (radius * .22)) : 0;
        const s = dot.size * (lit ? 1 + boost * .18 : 1 + boost * .08);
        const alpha = lit
          ? Math.min(1, dot.baseAlpha + (1 - dot.baseAlpha) * (.55 + .45 * boost))
          : active
            ? Math.min(1, dot.baseAlpha + (1 - dot.baseAlpha) * .5 * boost)
            : dot.baseAlpha;
        ctx.globalAlpha = alpha;
        const px = dot.x + dot.dx - s / 2;
        const py = dot.y + dot.dy - s / 2;
        if (useSprite && s > 1.15) {
          ctx.drawImage(lit ? accentSprite : inkSprite, px, py, s, s);
        } else {
          ctx.fillStyle = lit ? accent : ink;
          ctx.fillRect(px, py, s, s);
        }
      }
      ctx.globalAlpha = 1;
    } else {
      // Silky laminar elastic bend + coherent sweep wave folding + viscous damped return.
      // Calibrated so letters remain recognizable and full-bodied while bending organically.
      const maxPush = radius * (isLarge ? .25 : .34);
      const stiffness = pointer ? .105 : .036;
      const damping = (pointer ? .7 : .72) ** step;
      const r2 = radius * radius;

      for (let s = 0; s < steps; s++) {
        let vx = 0, vy = 0;
        if (pointer) {
          const ease = 1 - Math.exp(-step * .44);
          vx = (pointer.tx - pointer.x) * ease;
          vy = (pointer.ty - pointer.y) * ease;
          pointer.x += vx;
          pointer.y += vy;
          if (Math.abs(vx) + Math.abs(vy) > .04) moving = true;
        }
        for (const dot of dots) {
          let targetX = 0;
          let targetY = 0;
          if (pointer) {
            const hx = dot.x - pointer.x;
            const hy = dot.y - pointer.y;
            const hd2 = hx * hx + hy * hy;
            if (hd2 < r2) {
              const hd = Math.sqrt(hd2);
              const falloff = 1 - hd / radius;
              const push = Math.pow(falloff, 1.75) * maxPush;
              const inv = hd > .5 ? 1 / hd : 0;
              targetX = hx * inv * push;
              targetY = hy * inv * push;
              const wake = falloff * falloff;
              dot.vx += vx * wake * .54;
              dot.vy += vy * wake * .54;
            }
          }
          dot.vx = (dot.vx + (targetX - dot.dx) * stiffness * step) * damping;
          dot.vy = (dot.vy + (targetY - dot.dy) * stiffness * step) * damping;
          dot.dx += dot.vx * step;
          dot.dy += dot.vy * step;
          if (
            Math.abs(dot.vx) + Math.abs(dot.vy) > .02 ||
            Math.abs(targetX - dot.dx) + Math.abs(targetY - dot.dy) > .04
          ) {
            moving = true;
          } else if (!pointer) {
            dot.dx = dot.dy = dot.vx = dot.vy = 0;
          }
        }
      }

      ctx.clearRect(-CANVAS_PAD, -CANVAS_PAD, canvas.width, canvas.height);
      const baseAlpha = isLarge ? (dark ? .86 : .9) : (dark ? .58 : .68);
      const boostRange = radius * .24;
      ctx.fillStyle = dark ? "#ffffff" : "#11120f";
      ctx.globalAlpha = baseAlpha;

      for (const dot of dots) {
        const disp = Math.abs(dot.dx) + Math.abs(dot.dy);
        if (disp > 1.2) {
          const boost = Math.min(1, disp / boostRange);
          ctx.globalAlpha = baseAlpha + (1 - baseAlpha) * boost;
          const s = dot.size * (1 + boost * .16);
          ctx.fillRect(dot.x + dot.dx - s / 2, dot.y + dot.dy - s / 2, s, s);
          ctx.globalAlpha = baseAlpha;
        } else {
          ctx.fillRect(dot.x + dot.dx - dot.size / 2, dot.y + dot.dy - dot.size / 2, dot.size, dot.size);
        }
      }
      ctx.globalAlpha = 1;
    }

    canvas.classList.add("painted");
    if (moving) schedule();
    else previous = 0;
  }

  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(animate);
  }

  function trackPointer(event) {
    if (!visible || !event.isPrimary || surface.dataset.revealed === "true") return;
    const rect = surface.getBoundingClientRect();
    const margin = portrait ? 0 : Math.min(18, radius * .16);
    if (
      event.clientX < rect.left - margin ||
      event.clientX > rect.right + margin ||
      event.clientY < rect.top - margin ||
      event.clientY > rect.bottom + margin
    ) {
      leave();
      return;
    }
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!pointer) pointer = { x, y, tx: x, ty: y };
    else {
      pointer.tx = x;
      pointer.ty = y;
    }
    schedule();
  }

  function leave() {
    if (!pointer) return;
    pointer = null;
    schedule();
  }

  function release(event) {
    if (event.pointerType !== "mouse" || portrait) leave();
  }

  function recolor() {
    dark = document.documentElement.classList.contains("dark");
    const style = getComputedStyle(surface);
    ink = style.getPropertyValue("--ink").trim() || (dark ? "#fafafa" : "#11120f");
    accent = style.getPropertyValue("--accent").trim() || (dark ? "#7cc4ff" : "#1d5bd6");
    if (portrait) {
      inkSprite = makeDotSprite(dark ? "#ffffff" : "#11120f");
      accentSprite = makeDotSprite(accent);
    }
    schedule();
  }

  function paint() {
    if (!visible || (portrait && !source.naturalWidth)) return;
    const width = source.offsetWidth;
    const height = source.offsetHeight;
    if (!width || !height) return;
    const ratio = Math.min(2, window.devicePixelRatio || 2);
    canvas.width = (width + 2 * CANVAS_PAD) * ratio;
    canvas.height = (height + 2 * CANVAS_PAD) * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, CANVAS_PAD * ratio, CANVAS_PAD * ratio);

    const sampled = sample(source, portrait, width, height);
    dots = sampled.dots;
    isLarge = sampled.isLarge;
    if (!dots.length) return;

    radius = portrait
      ? width * .22
      : isLarge
        ? Math.min(148, Math.max(92, height * .78))
        : Math.min(72, Math.max(44, height * .74));

    if (portrait && !canvas.classList.contains("painted")) {
      for (const dot of dots) {
        dot.dx = 26 * (dot.seed - .5);
        dot.dy = 24 + dot.seed * 40;
      }
    }
    recolor();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) paint();
    else leave();
  });
  const resize = new ResizeObserver(paint);
  const theme = new MutationObserver(paint);
  observer.observe(surface);
  resize.observe(source);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  if (portrait) source.addEventListener("load", paint);
  else document.fonts.ready.then(paint);

  window.addEventListener("pointermove", trackPointer, { passive: true });
  window.addEventListener("pointerdown", trackPointer, { passive: true });
  window.addEventListener("pointerup", release, { passive: true });
  window.addEventListener("pointercancel", leave);
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  window.addEventListener("scroll", leave, { passive: true });

  return () => {
    visible = false;
    observer.disconnect();
    resize.disconnect();
    theme.disconnect();
    cancelAnimationFrame(frame);
    source.removeEventListener("load", paint);
    window.removeEventListener("pointermove", trackPointer);
    window.removeEventListener("pointerdown", trackPointer);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", leave);
    document.documentElement.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
    window.removeEventListener("scroll", leave);
    canvas.classList.remove("painted");
  };
}

export function ParticleCanvas({ motionEnabled, portrait = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (motionEnabled && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return mountParticles(ref.current, portrait);
    }
  }, [motionEnabled, portrait]);
  return <canvas className="particle-canvas" aria-hidden="true" ref={ref} />;
}

export function ParticleText({ motionEnabled, children }) {
  return (
    <span className="particle-text">
      <ParticleCanvas motionEnabled={motionEnabled} />
      <span className="particle-source">{children}<b aria-hidden="true" /></span>
    </span>
  );
}
