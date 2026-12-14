/* ==========================================================================
   Shared Procedural Clawd Runner Engine (adapted from MaoSeavik-Runner.html)
   Zero-dependency 60fps physics, 4 jointed pixel legs, pixel dust & sparks,
   damped harmonic spring impacts, and themed engineering headgear/tools.
   ========================================================================== */

const { sin, cos, exp, min, max, abs, sqrt, PI } = Math;
export const pi = PI;
export const rad = PI / 180;

export const clamp = (x) => max(0, min(1, x));
export const mix = (a, b, u) => a + (b - a) * u;
export function ease(x) {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
}
export function bell(d, w) {
  return exp(-((d / w) ** 2));
}
export function windowed(t, a, b, w) {
  return ease((t - a) / w) * ease((b - t) / w);
}
export function curve(u, m0, m1) {
  return u * u * (3 - 2 * u) + u * (1 - u) * ((1 - u) * m0 - u * m1);
}
export const spring = (dt) =>
  dt < 0 || dt > 0.34 ? 0 : 1.61 * sin(dt * 25) * exp(-dt * 9.2) * (1 - ease((dt - 0.22) / 0.12));

export const fix = (n) => Math.round(n * 1000) / 1000;
export const nums = (...x) => x.map(fix).join(" ");
export const tr = (x, y) => "translate(" + nums(x, y) + ")";
export const rot = (a) => "rotate(" + fix(a) + ")";
export const zoom = (x, y) => "scale(" + nums(x, y) + ")";

/* Draw the authentic 20x12 coral pixel Clawd sprite with 4 jointed pixel legs,
   articulated arms, blinking/glancing square eyes, and themed engineering headgear/tools. */
export function drawClawdSprite(tag, end, p, variant = "builder", spriteScale = 1) {
  const {
    t, x, y, angle, flight, run, stride, jump, bend, offset,
    scale, hit, sx, sy, cy, cx, lean, look, glance, blink, breath,
  } = p;

  const group = (attrs) => tag("g", attrs);
  const close = () => end("g");
  const shape = (type, props) => {
    tag(type, props);
    end(type);
  };
  const box = (bx, by, w, h, fill, opacity = 1) =>
    shape("rect", { x: fix(bx), y: fix(by), width: fix(w), height: fix(h), fill, opacity: fix(opacity) });
  const path = (d, fill, attrs = {}) => shape("path", { d, fill, ...attrs });

  const outerTransform =
    spriteScale === 1
      ? tr(x, y) + " " + rot(angle)
      : tr(x, y) + " " + rot(angle) + " " + zoom(spriteScale, spriteScale);

  group({ transform: outerTransform, "data-sprite": "clawd" });

  // Four short jointed pixel legs — staggered diagonal pairs plant before advancing
  const coral = "#e48c6e";
  const shadow = "#c36850";
  const soft = "#db805f";
  const running = run + 0.53 * flight;

  for (let i = 0; i < 4; i++) {
    const sign = i < 2 ? -1 : 1;
    const far = i === 1 || i === 3;
    const loc = [-8.9, -4.04, 4.04, 8.9][i];
    const phase = stride + (far ? pi : 0) + (i > 1 ? pi + 0.34 : 0);
    const step = sin(phase);
    const curl = max(0, cos(phase));
    const hip = cx + sx * loc * cos(lean * rad) - 5.9 * sy * sin(lean * rad);
    const top = cy + sx * loc * sin(lean * rad) + 4.42 * sy * cos(lean * rad);
    const foot = scale * (loc + step * running * 1.85 + flight * sign * 2.4);
    const floor = bend * ((offset + foot) ** 2 - offset ** 2);
    const bottom = floor - scale * (2.78 * running * curl + (1.17 + 0.79 * step) * flight);
    const w = (far ? 1.17 : 1.31) * scale;
    const kink = mix(hip, foot, 0.57) + 0.91 * jump;
    const y1 = mix(top, bottom, 0.41);
    const y2 = mix(top, bottom, 0.7);
    const pathD =
      "M" + nums(hip - w, top) +
      " h" + fix(2 * w) +
      " V" + fix(y1) +
      " H" + fix(kink + w) +
      " V" + fix(y2) +
      " H" + fix(foot + w) +
      " V" + fix(bottom) +
      " H" + fix(foot - w) +
      " V" + fix(y2) +
      " H" + fix(kink - w) +
      " V" + fix(y1) +
      " H" + fix(hip - w) + "Z";
    path(pathD, far ? shadow : coral);
  }

  group({ transform: tr(cx, cy) + " " + rot(lean) + " " + zoom(sx * 1.25, sy * 1.25) });

  const swing = running * sin(stride);
  const armY = 1 - 0.7 * flight;
  const hands = p.hands ?? 0;

  // Left pixel claw (+ bolt/nut for builder, or clean claw for other variants)
  group({ transform: tr(-9.5, armY) + " " + rot(12 * jump + 18 * swing + 6 * hands) });
  box(-3.7, -1.1, 4.4, 3.3, soft);
  box(-3.7, -1.1, 3.7, 2.36, coral);
  if (variant === "builder") {
    box(-3, -3, 2.3, 1.98, "#adabb2");
    box(-2.85, -3, 0.94, 0.95, "#d6d5d8");
  }
  close();

  // Right pixel claw + themed tool with secondary physics swing
  group({ transform: tr(9.4, armY) + " " + rot(-9 * jump - 15 * swing + 8 * hands) });
  box(-0.5, -1.12, 4.5, 3.35, coral);
  group({ transform: tr(3, 0) + " " + rot(3 + 14 * jump + 10 * swing + 5 * breath - 13 * hit.hat) });
  if (variant === "builder") {
    // Signature pixel hammer from MaoSeavik-Runner.html
    box(-0.82, -9, 1.65, 11.6, "#855034");
    box(-0.82, -7.6, 0.72, 9.72, "#be8050");
    box(-2.11, -10.12, 4.35, 2.82, "#96959f");
    box(0.62, -10.65, 1.76, 3.66, "#babac0");
    box(-1.89, -10.21, 4.28, 0.94, "#d2ced0");
  } else if (variant === "courier") {
    // Crisp white/blue pixel mail envelope
    box(-2.6, -5.8, 6.2, 4.4, "#eff6ff");
    box(-2.6, -5.8, 6.2, 1.1, "#93c5fd");
    box(-0.8, -4.4, 2.6, 1.2, "#3b82f6");
    box(0.1, -3.5, 1, 1, "#f59e0b");
  } else if (variant === "rocket") {
    // Glowing cyan/emerald deploy baton / beacon
    box(-0.8, -7.8, 1.6, 8.6, "#64748b");
    box(-1.8, -9.6, 3.6, 2.6, "#60a5fa");
    box(-1, -8.9, 2, 1.2, "#dcfce7");
  } else if (variant === "spark") {
    // Tiny steaming pixel coffee mug
    box(-2.2, -5.6, 4.8, 4.8, "#f4f4f5");
    box(-1.4, -4.9, 3.2, 1.1, "#78350f");
    box(2.5, -4.4, 1.2, 2.4, "#d4d4d8");
  } else if (variant === "trophy") {
    // Gleaming golden star baton
    box(-0.7, -7.5, 1.4, 8.2, "#ca8a04");
    box(-2.1, -9.8, 4.2, 1.6, "#facc15");
    box(-0.8, -11.1, 1.6, 4.2, "#fde047");
  } else if (variant === "grad") {
    // Diploma scroll tied with coral ribbon
    box(-1.4, -7.4, 2.8, 7.6, "#f8fafc");
    box(-1.4, -4.2, 2.8, 1.3, "#e48c6e");
  } else {
    // Sleek steel coding wrench (coder / org)
    box(-0.8, -8, 1.6, 9, "#94a3b8");
    box(-2.1, -9.8, 4.2, 2.4, "#cbd5e1");
    box(-0.8, -9.8, 1.6, 1.2, "#18181b");
  }
  close();
  box(2.41, -0.12, 1.94, 2.34, soft);
  close();

  // Iconic 20x12 coral pixel torso
  box(-10, -6, 20, 12, coral);
  box(-10, -6, 1.09, 12, soft);
  box(-10, 5.28, 20, 0.72, "#da7a5a");

  // Crisp square eyes (or sleek dark coding visor + cyan/emerald pixel eyes for rocket)
  if (variant === "rocket") {
    box(-8.2, -3.2, 16.4, 5.4, "#141824");
    box(-6.2 + look, -1.6 + glance - 1.1 * blink, 2.8, 2.2 * blink, "#60a5fa");
    box(2.6 + look, -1.6 + glance - 1.1 * blink, 3.6, 2.2 * blink, "#4ade80");
  } else {
    for (const eye of [-5.1, 5.1]) {
      box(eye - 1 + look, -0.65 + glance - 1.99 * blink, 2, 3.98 * blink, "#2b1b1a");
    }
    if (variant === "org") {
      // Sleek pixel engineer glasses framing the square eyes
      box(-8.2, -3.2, 6.4, 5.2, "#18181b", 0.34);
      box(1.8, -3.2, 6.4, 5.2, "#18181b", 0.34);
      box(-1.8, -1.2, 3.6, 1.1, "#18181b");
      box(-7.4, -2.5, 2.1, 1.1, "#60a5fa", 0.85);
      box(2.6, -2.5, 2.1, 1.1, "#60a5fa", 0.85);
    }
  }

  // Secondary delayed lift & tilt headgear physics
  const lift = hit.hat * 1.23 + 0.24 * jump + 0.22 * run * (1 - cos(2 * stride));
  const tip = -0.37 * lean + 1.4 * hit.hat + 1.23 * jump * sin(stride);

  if (variant === "builder") {
    // Exact iconic yellow pixel hard hat from MaoSeavik-Runner.html
    box(-10, -6, 20, 1.14, "#b55e3e", 0.51 - 0.19 * lift);
    group({ transform: tr(-0.2, -5.77 - lift) + " " + rot(tip) });
    path("M-12.55 0V-2H-11V-4H-9V-6H-7V-7H-6V-9H-3V-7H3V-9H6V-7H7V-6H9V-4H11V-2H12.55V0Z", "#ffbd29");
    path("M-12.55 0V-2H-11V-4H-9V-6H-7V-7H-6V-5H-7.8V-3H-9V-1H-10V0Z", "#ed9b25");
    path("M-6-9H-3V-8H-5V-6H-6ZM3-9H6V-8H3ZM-3-7H3V-6H-3Z", "#ffdb69");
    path("M-3-8H-2V-4H-3ZM2-7H3V-4H2ZM9-4H11V-2H9Z", "#f3a71f");
    box(-12.55, -1.96, 25.1, 2.02, "#f5a125");
    box(-8.9, -1.96, 19.23, 0.73, "#ffb629");
    box(6, -5.94, 1, 2.08, "#ffd659");
    close();
  } else if (variant === "courier") {
    // Jaunty tilted blue pixel postal cap with gold star badge
    box(-10, -6, 20, 1.0, "#b55e3e", 0.44 - 0.16 * lift);
    group({ transform: tr(-0.5, -5.6 - lift) + " " + rot(-12 + tip) });
    box(-11.5, -2.1, 21.5, 2.2, "#2563eb");
    box(-8.2, -6.5, 16.4, 4.6, "#4f8ef7");
    box(-6.6, -7.8, 13.2, 1.6, "#7cb0ff");
    box(-1.5, -5.8, 3, 2.6, "#fbbf24");
    close();
  } else if (variant === "grad") {
    // Pixel mortarboard + swaying golden tassel
    box(-10, -6, 20, 1.0, "#b55e3e", 0.42 - 0.16 * lift);
    group({ transform: tr(0, -5.7 - lift) + " " + rot(tip) });
    box(-6.5, -3.2, 13, 3.2, "#334155");
    box(-13, -5.4, 26, 2.4, "#1e293b");
    box(-11, -5.4, 22, 0.9, "#475569");
    box(-1.2, -6.1, 2.4, 1.2, "#fbbf24");
    group({ transform: tr(11, -3.2) + " " + rot(-14 * lean * 0.25 + 16 * sin(stride)) });
    box(-0.7, 0, 1.5, 6.4, "#fbbf24");
    box(-1.3, 5.4, 2.6, 2.1, "#f59e0b");
    close();
    close();
  } else if (variant === "trophy") {
    // Golden pixel crown
    group({ transform: tr(0, -5.8 - lift) + " " + rot(tip) });
    path("M-8.5 0V-6H-5.5V-3.5H-2V-8H2V-3.5H5.5V-6H8.5V0Z", "#facc15");
    box(-8.5, -1.8, 17, 1.8, "#eab308");
    box(-1.2, -6.8, 2.4, 1.6, "#fef08a");
    box(-1, -3.8, 2, 1.6, "#e48c6e");
    close();
  } else if (variant === "coder") {
    // Pixel studio headphones hugging the body
    group({ transform: tr(0, -lift * 0.45) + " " + rot(tip * 0.4) });
    box(-9.5, -9.2, 19, 2, "#94a3b8");
    box(-11.4, -7.6, 2.2, 7.6, "#64748b");
    box(9.2, -7.6, 2.2, 7.6, "#64748b");
    box(-12.6, -3.2, 3.2, 6.8, "#3b82f6");
    box(-11.8, -2, 1.2, 4.4, "#93c5fd");
    box(9.4, -3.2, 3.2, 6.8, "#3b82f6");
    box(10.6, -2, 1.2, 4.4, "#93c5fd");
    close();
  } else if (variant === "spark" || variant === "org") {
    // Levitating pulsing pixel Claude coral/gold starburst
    const bob = sin(t * 5.2) * 1.1;
    group({ transform: tr(0, -10.4 - lift * 0.9 + bob) + " " + rot(tip * 0.6) });
    box(-1.2, -4.4, 2.4, 8.8, "#e48c6e");
    box(-4.4, -1.2, 8.8, 2.4, "#e48c6e");
    box(-2.8, -2.8, 1.8, 1.8, "#fbbf24");
    box(1, -2.8, 1.8, 1.8, "#fbbf24");
    box(-2.8, 1, 1.8, 1.8, "#fbbf24");
    box(1, 1, 1.8, 1.8, "#fbbf24");
    box(-1.2, -1.2, 2.4, 2.4, "#fff7ed");
    close();
  } else if (variant === "rocket") {
    // Mini pixel jet-fin antenna crest
    group({ transform: tr(0, -5.8 - lift * 0.8) + " " + rot(tip) });
    box(-3.2, -2.8, 6.4, 2.8, "#334155");
    box(-1.4, -6.2, 2.8, 3.6, "#60a5fa");
    box(-0.8, -7.6, 1.6, 1.6, "#fbbf24");
    close();
  }

  close();
  close();
}

/* Zero-GC SVG node diffing mount (identical pattern to MaoSeavik-Runner.html) */
export function mountDiffSvg(svgEl, defsHtml, drawAt, initialFrame = 0) {
  const ns = "http://www.w3.org/2000/svg";
  svgEl.innerHTML = defsHtml ? "<defs>" + defsHtml + "</defs>" : "";
  const elements = [];
  const cache = [];
  let parent = svgEl;

  drawAt(
    initialFrame,
    (name, attributes) => {
      const el = document.createElementNS(ns, name);
      for (const key in attributes) el.setAttribute(key, attributes[key]);
      parent.appendChild(el);
      elements.push(el);
      cache.push({ ...attributes });
      parent = el;
    },
    () => {
      parent = parent.parentNode;
    }
  );

  return function render(frame) {
    let index = 0;
    drawAt(
      frame,
      (_name, attributes) => {
        const el = elements[index];
        const previous = cache[index++];
        if (!el || !previous) return;
        for (const key in attributes) {
          if (previous[key] !== attributes[key]) {
            el.setAttribute(key, attributes[key]);
            previous[key] = attributes[key];
          }
        }
      },
      () => {}
    );
  };
}
