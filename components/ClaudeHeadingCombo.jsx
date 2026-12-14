"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { playTickClick } from "../lib/sound";
import {
  bell,
  clamp,
  curve,
  drawClawdSprite,
  ease,
  fix,
  mix,
  mountDiffSvg,
  pi,
  rad,
  spring,
} from "../lib/clawdRunner";

/* ==========================================================================
   Procedural Clawd Runner for All Section Headings (h2 / h3)
   Brings the exact MaoSeavik-Runner.html physics engine to any heading text:
   - Ballistic top leaps across real measured letter crowns
   - Damped harmonic spring recoil on every touched letter (including "i" dot)
   - Smooth 180deg wrap around the end letter / orange period
   - Upside-down sprint underneath along the baseline
   - 270deg vertical climb up the left edge of the first letter
   - 4 jointed pixel legs, pixel dust trail, 6-particle landing sparks,
     blinking/glancing square eyes, and section-themed engineering headgear.
   ========================================================================== */

const { sin, cos, min, max, abs, sqrt } = Math;

const TALL_LOWER = new Set(["b", "d", "f", "h", "k", "l", "t"]);
const CURVED_CHARS = new Set(["a", "c", "e", "g", "o", "s", "S", "C", "G", "O", "Q", "e"]);

function isTallGlyph(ch) {
  return (ch >= "A" && ch <= "Z") || TALL_LOWER.has(ch) || ch === "&";
}

function measureHeadingMetrics(el) {
  const cs = getComputedStyle(el);
  const fontSize = parseFloat(cs.fontSize) || 36;
  const fontWeight = cs.fontWeight || "700";
  const fontFamily = cs.fontFamily || "sans-serif";
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      const cap = ctx.measureText("M").actualBoundingBoxAscent;
      const xh = ctx.measureText("x").actualBoundingBoxAscent;
      const ih = ctx.measureText("i").actualBoundingBoxAscent;
      const dh = ctx.measureText(".").actualBoundingBoxAscent;
      if (cap > 6 && xh > 4) {
        return {
          capH: cap,
          xH: xh,
          iH: ih || cap * 0.98,
          dotH: dh || cap * 0.2,
        };
      }
    }
  } catch {
    // Fallback to geometric ratios
  }
  return {
    capH: fontSize * 0.72,
    xH: fontSize * 0.53,
    iH: fontSize * 0.71,
    dotH: fontSize * 0.16,
  };
}

function parseHeadingTokens(text) {
  const rawWords = text.split(" ");
  let globalIdx = 0;
  let pickedI = false;
  return rawWords.map((word, wIdx) => {
    const letters = [];
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const key = `l${globalIdx++}`;
      const isDot = ch === "." && wIdx === rawWords.length - 1 && i === word.length - 1;
      let isTrampolineI = false;
      if (ch === "i" && !pickedI) {
        isTrampolineI = true;
        pickedI = true;
      }
      letters.push({
        key,
        ch,
        isDot,
        isTrampolineI,
        isCurved: CURVED_CHARS.has(ch),
      });
    }
    return { word, wIdx, letters };
  });
}

/* Build a complete perimeter course (top leaps -> 180deg end wrap ->
   upside-down bottom sprint -> 270deg left wall climb -> corner roll) */
function buildPerimeterCourse(lineBoxes, metrics, spriteScale) {
  if (!lineBoxes || lineBoxes.length < 2) return null;

  const first = lineBoxes[0];
  const last = lineBoxes[lineBoxes.length - 1];
  const n = lineBoxes.length;

  // Pick rhythmic top landmarks (always keeping first, trampoline "i", and last)
  const topSet = new Set([0, n - 1]);
  lineBoxes.forEach((b, idx) => {
    if (b.isTrampolineI) topSet.add(idx);
  });
  const targetTopCount = Math.min(n, Math.max(4, Math.min(8, Math.round(n / 1.9))));
  const topStride = Math.max(1, (n - 1) / (targetTopCount - 1));
  for (let k = 1; k < targetTopCount - 1; k++) {
    const idx = Math.round(k * topStride);
    if (!topSet.has(idx - 1) && !topSet.has(idx + 1)) {
      topSet.add(idx);
    }
  }
  const topRoute = Array.from(topSet)
    .sort((a, b) => a - b)
    .map((idx) => lineBoxes[idx]);

  // Pick rhythmic bottom return landmarks (right -> left)
  const botSet = new Set([0, n - 1]);
  const targetBotCount = Math.min(n, Math.max(4, Math.min(7, Math.round(n / 2.2))));
  const botStride = Math.max(1, (n - 1) / (targetBotCount - 1));
  for (let k = 1; k < targetBotCount - 1; k++) {
    botSet.add(Math.round(k * botStride));
  }
  const botRoute = Array.from(botSet)
    .sort((a, b) => b - a)
    .map((idx) => lineBoxes[idx]);

  const cornerR = Math.max(4.2, Math.min(7.5, metrics.capH * 0.14));
  const firstLeftX = first.l;
  const firstCrownX = firstLeftX + cornerR;
  const wrapCx = last.isDot ? last.cx : last.r - cornerR;
  const wrapTopY = last.isDot ? last.topY : last.base - cornerR * 2;
  const wrapMidY = (wrapTopY + last.base) / 2;
  const wrapBaseR = Math.max(4.5, (last.base - wrapTopY) / 2);

  // Course node: { t, x, y, key, rise, contact, span, curved, isTrampoline, kind }
  const nodes = [];
  let t = 0;

  // 0: Start atop first letter crown
  nodes.push({
    t: 0,
    x: firstCrownX,
    y: first.topY,
    key: first.key,
    rise: Math.max(7, metrics.capH * 0.24),
    contact: 0.34,
    span: 0,
    curved: first.isCurved,
    kind: "top",
  });

  // Top pass (left -> right)
  for (let i = 1; i < topRoute.length; i++) {
    const prev = nodes[nodes.length - 1];
    const b = topRoute[i];
    const isLast = i === topRoute.length - 1;
    const tx = isLast ? wrapCx : b.cx;
    const ty = isLast ? wrapTopY : b.topY;
    const dx = Math.abs(tx - prev.x);
    const stepDur = Math.max(0.32, Math.min(0.68, 0.24 + dx / Math.max(135, metrics.capH * 3.8)));
    t += stepDur;
    const rise = b.isTrampolineI
      ? Math.max(11, metrics.capH * 0.36)
      : Math.max(5.5, Math.min(14, metrics.capH * 0.18 + dx * 0.04));
    nodes.push({
      t,
      x: tx,
      y: ty,
      key: b.key,
      rise: isLast ? 0 : rise,
      contact: isLast ? 0.16 : b.isTrampolineI ? 0.14 : 0.085,
      span: isLast || b.isTrampolineI ? 0 : Math.min(b.w * 0.44, 12 * spriteScale),
      curved: b.isCurved,
      isTrampoline: b.isTrampolineI,
      kind: "top",
    });
  }

  // Pause briefly then wrap 180deg around right end / orange period
  t += 0.16;
  const wrapIdx = nodes.length;
  nodes.push({
    t,
    x: wrapCx,
    y: wrapTopY,
    key: last.key,
    rise: 0,
    contact: 0,
    span: 0,
    curved: false,
    kind: "wrap",
  });

  t += 0.48;
  const botStartIdx = nodes.length;
  nodes.push({
    t,
    x: wrapCx,
    y: last.base,
    key: last.key,
    rise: Math.max(4, metrics.capH * 0.1),
    contact: 0,
    span: 0,
    curved: false,
    kind: "bottom",
  });

  // Upside-down bottom pass (right -> left)
  for (let i = 1; i < botRoute.length; i++) {
    const prev = nodes[nodes.length - 1];
    const b = botRoute[i];
    const isFirst = i === botRoute.length - 1;
    const tx = isFirst ? firstCrownX : b.cx;
    const ty = b.base;
    const dx = Math.abs(tx - prev.x);
    const stepDur = Math.max(0.24, Math.min(0.46, 0.16 + dx / Math.max(185, metrics.capH * 4.8)));
    t += stepDur;
    nodes.push({
      t,
      x: tx,
      y: ty,
      key: b.key,
      rise: isFirst ? 0 : Math.max(3.5, Math.min(8.5, metrics.capH * 0.13)),
      contact: isFirst ? 0 : 0.062,
      span: isFirst ? 0 : Math.min(b.w * 0.46, 12 * spriteScale),
      curved: b.isCurved,
      kind: "bottom",
    });
  }

  // Bottom-left corner roll (180 -> 270)
  const botCornerIdx = nodes.length - 1;
  t += 0.22;
  const climbIdx = nodes.length;
  nodes.push({
    t,
    x: firstLeftX,
    y: first.base - cornerR,
    key: first.key,
    rise: 0,
    contact: 0,
    span: 0,
    curved: false,
    kind: "climb",
  });

  // Vertical climb up the left wall of first letter (270deg)
  const climbDist = Math.max(8, first.base - first.topY - cornerR * 2);
  t += Math.max(0.32, Math.min(0.56, climbDist / Math.max(95, metrics.capH * 2.2)));
  const topCornerIdx = nodes.length;
  nodes.push({
    t,
    x: firstLeftX,
    y: first.topY + cornerR,
    key: first.key,
    rise: 0,
    contact: 0,
    span: 0,
    curved: false,
    kind: "topCorner",
  });

  // Roll smoothly over top-left corner (270 -> 360)
  t += 0.24;
  const restIdx = nodes.length;
  nodes.push({
    t,
    x: firstCrownX,
    y: first.topY,
    key: first.key,
    rise: 0,
    contact: 0,
    span: 0,
    curved: false,
    kind: "rest",
  });

  // Short calm idle beat before looping cleanly
  t += 0.46;
  nodes.push({
    t,
    x: firstCrownX,
    y: first.topY,
    key: first.key,
    rise: 0,
    contact: 0,
    span: 0,
    curved: false,
    kind: "end",
  });

  // Contact indices (all top & bottom landing impacts)
  const contacts = [];
  for (let i = 1; i < nodes.length - 1; i++) {
    if (i === wrapIdx || i === botStartIdx || i === climbIdx || i === topCornerIdx || i === restIdx) continue;
    contacts.push(i);
  }

  // Spark burst indices (key energetic jumps/landings)
  const bursts = [0];
  for (let i = 1; i < wrapIdx; i += 2) bursts.push(i);
  if (!bursts.includes(wrapIdx - 1)) bursts.push(wrapIdx - 1);
  for (let i = botStartIdx + 1; i <= botCornerIdx; i += 2) bursts.push(i);

  // Natural blink moments spaced along duration
  const duration = t;
  const blinkAt = [];
  for (let bt = 0.22; bt < duration - 0.3; bt += 1.95) {
    blinkAt.push(bt);
  }

  return {
    nodes,
    duration,
    contacts,
    bursts,
    blinkAt,
    wrapIdx,
    botStartIdx,
    botCornerIdx,
    climbIdx,
    topCornerIdx,
    restIdx,
    cornerR,
    firstLeftX,
    firstCrownX,
    firstTopY: first.topY,
    firstBase: first.base,
    wrapCx,
    wrapMidY,
    wrapBaseR,
    spriteScale,
  };
}

export default function ClaudeHeadingCombo({
  as = "h2",
  id,
  text,
  variant = "coder",
  className = "",
  enabled = true,
}) {
  const Tag = as;
  const words = useMemo(() => parseHeadingTokens(text), [text]);
  const flatLetters = useMemo(() => words.flatMap((w) => w.letters), [words]);

  const stageRef = useRef(null);
  const strutRef = useRef(null);
  const svgRef = useRef(null);
  const lettersRef = useRef({});
  const iDotRef = useRef(null);
  const timeRef = useRef(0);
  const [pausedByUser, setPausedByUser] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const strut = strutRef.current;
    const svg = svgRef.current;
    if (!stage || !strut || !svg) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldPlay = Boolean(enabled) && !pausedByUser && !reduced;

    let rafId = 0;
    let resizeTimer = 0;
    let prev = null;
    let inView = false;
    let disposed = false;
    let renderFrame = null;
    let activeCourse = null;
    let boxesByKey = {};
    let touchedKeys = new Set();

    const clearLetterTransforms = () => {
      touchedKeys.forEach((key) => {
        const el = lettersRef.current[key];
        if (el) el.style.transform = "";
      });
      if (iDotRef.current) iDotRef.current.style.transform = "";
      touchedKeys.clear();
    };

    const buildScene = () => {
      if (disposed) return;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearLetterTransforms();

      const stageRect = stage.getBoundingClientRect();
      const strutRect = strut.getBoundingClientRect();
      if (stageRect.width < 48 || stageRect.height < 14 || flatLetters.length < 2) return;

      const firstEl = lettersRef.current[flatLetters[0].key];
      if (!firstEl) return;

      const metrics = measureHeadingMetrics(stage);
      const baselineOffset = strutRect.bottom - firstEl.getBoundingClientRect().bottom;

      const measured = [];
      boxesByKey = {};
      for (const item of flatLetters) {
        const el = lettersRef.current[item.key];
        if (!el) return;
        const r = el.getBoundingClientRect();
        const lBase = r.bottom - stageRect.top + baselineOffset;
        let topY;
        if (item.isDot) topY = lBase - metrics.dotH;
        else if (item.isTrampolineI) topY = lBase - metrics.iH;
        else if (isTallGlyph(item.ch)) topY = lBase - metrics.capH;
        else topY = lBase - metrics.xH;

        const b = {
          ...item,
          l: r.left - stageRect.left,
          r: r.right - stageRect.left,
          cx: r.left - stageRect.left + r.width / 2,
          w: r.width,
          base: lBase,
          topY,
          height: Math.max(6, lBase - topY),
        };
        measured.push(b);
        boxesByKey[item.key] = b;
      }

      // Keep perimeter clean on Line 1 if a heading wraps onto 2 lines on narrow mobile screens
      const line0Base = measured[0].base;
      const lineBoxes = measured.filter((b) => Math.abs(b.base - line0Base) < metrics.capH * 0.6);
      if (lineBoxes.length < 2) return;

      const spriteScale = Math.max(0.46, Math.min(0.84, metrics.capH / 70));
      const courseData = buildPerimeterCourse(lineBoxes, metrics, spriteScale);
      if (!courseData) return;

      activeCourse = courseData;
      svg.setAttribute("viewBox", `0 0 ${stageRect.width.toFixed(1)} ${stageRect.height.toFixed(1)}`);

      const {
        nodes, duration, contacts, bursts, blinkAt,
        wrapIdx, botStartIdx, botCornerIdx, climbIdx, topCornerIdx, restIdx,
        cornerR, firstLeftX, firstCrownX, firstTopY, firstBase,
        wrapCx, wrapMidY, wrapBaseR,
      } = courseData;

      const riseOf = (i) => {
        const node = nodes[i];
        if (node.isTrampoline) return 3.6 * spriteScale;
        if (i === wrapIdx - 1) return 2.4 * spriteScale;
        if (i >= botStartIdx) return 0.72 * spriteScale;
        return 1.25 * spriteScale;
      };

      function impactAt(t) {
        const loads = {};
        let compression = 0;
        let hat = 0;
        for (const i of contacts) {
          const dt = t - nodes[i].t;
          if (dt < 0 || dt > 0.48) continue;
          const pulse = spring(dt);
          const key = nodes[i].key;
          const mult = riseOf(i);
          loads[key] = (loads[key] || 0) + pulse * mult * (i >= botStartIdx ? -1 : 1);
          compression += pulse * (nodes[i].isTrampoline ? 1.12 : i >= botStartIdx ? 0.55 : 0.85);
          hat += bell(dt - 0.093, 0.043) * min(1, (mult / spriteScale) * 0.68) * ease(dt / 0.052);
        }
        return { loads, compression, hat };
      }

      function poseAt(t) {
        t = ((t % duration) + duration) % duration;
        const hit = impactAt(t);
        let j = 0;
        while (j < nodes.length - 2 && t >= nodes[j + 1].t) j++;
        const n0 = nodes[j];
        const n1 = nodes[j + 1];
        const segDur = Math.max(1e-5, n1.t - n0.t);
        const u = (t - n0.t) / segDur;
        const dir = j >= botStartIdx ? -1 : 1;
        const stand = n0.contact ? clamp((t - n0.t) / n0.contact) : 1;
        const dt = segDur - n0.contact;
        const v = dt > 1e-6 ? clamp((t - n0.t - n0.contact) / dt) : 0;

        let angle = j >= botStartIdx ? 180 : 0;
        let x = n0.x;
        let y = n0.y;
        let run = 0;
        let flight = 0;
        let pitch = 0;
        let jump = 0;
        let stride = 0;
        let balance = 0;
        let ground = 1;
        let bend = 0;
        let offset = 0;

        const from = n0.x + (dir * n0.span) / 2;
        const to = n1.x - (dir * n1.span) / 2;
        const load = hit.loads[n0.key] || 0;

        if (j === wrapIdx) {
          // Smooth 180deg wrap around the end of the heading
          const q = curve(u, 0, 0.86);
          const a1 = pi * q;
          const radius = wrapBaseR + 1.4 * spriteScale * sin(2 * a1) ** 2;
          x = wrapCx + radius * sin(a1);
          y = wrapMidY - radius * cos(a1) + load;
          angle = q * 180;
          run = ease(u * 4) * (1 - ease((u - 0.82) / 0.18));
          stride = q * 4 * pi;
        } else if (j === botCornerIdx || j === topCornerIdx) {
          // Smooth roll around bottom-left and top-left corners of first letter
          const isBot = j === botCornerIdx;
          const q = isBot ? curve(u, 1.1, 1.09) : curve(u, 1.13, 0);
          const a1 = (isBot ? pi : 1.5 * pi) + q * pi * 0.5;
          const radius = cornerR + 1.5 * spriteScale * sin(2 * a1) ** 2;
          x = firstLeftX + cornerR + radius * sin(a1);
          y = (isBot ? firstBase - cornerR : firstTopY + cornerR) - radius * cos(a1);
          angle = a1 / rad;
          run = isBot ? ease(3 * u) : 1 - ease((u - 0.36) / 0.64);
          stride = (isBot ? q : 4 + q) * 2 * pi;
        } else if (j === climbIdx) {
          // Climb vertically up left edge of first letter
          x = firstLeftX;
          y = mix(firstBase - cornerR, firstTopY + cornerR, u);
          angle = 270;
          run = 1;
          stride = 2 * pi * (1 + u * 3);
        } else if (j === restIdx) {
          x = firstCrownX;
          y = firstTopY;
          angle = 360;
        } else if (t < n0.t + n0.contact || dt < 1e-6) {
          offset = n0.span * (stand - 0.5);
          x = n0.x + dir * offset;
          bend = n0.curved ? 1 / (58 / spriteScale) : 0;
          y = n0.y + dir * bend * offset ** 2 + load;
          run = clamp(n0.span / (9 * spriteScale)) * sin(pi * stand);
          stride = pi * (j + stand * 1.38);
          balance = bend * offset * 38;
        } else {
          // Ballistic leap clearing the higher of the two supports
          const travel = Math.max(1, abs(to - from)) / dt;
          const speed0 = n0.span && n0.contact ? n0.span / n0.contact : 0;
          const speed1 = n1.span && n1.contact ? n1.span / n1.contact : 0;
          const f = curve(v, min(1.5, speed0 / travel), min(1.5, speed1 / travel));
          x = mix(from, to, f);
          const h = Math.max(2, n0.rise);
          const g = (sqrt(h) + sqrt(h + abs(n1.y - n0.y))) ** 2;
          y = mix(n0.y, n1.y, v) - dir * g * v * (1 - v) + load * (1 - ease(v * 3));
          flight = sin(pi * v);
          ground = 1 - ease(min(v, 1 - v) * 4.8);
          jump = flight * clamp(h / (10 * spriteScale));
          pitch = flight * mix(6, -7, v);
          stride = pi * (j + 0.85 + v * 1.64);
          offset = mix(n0.span * 0.5, -n1.span * 0.5, v);
          balance = 0;
        }

        const prep = 0.82 * bell(t - 0.28, 0.06) + 0.5 * bell(t - (nodes[restIdx].t + 0.04), 0.06);
        const squash = prep + hit.compression;
        const stretch = bell(t - 0.42, 0.055);
        const scale = 1;
        const sy = 1 - 0.09 * squash + 0.05 * stretch + 0.018 * jump;
        const sx = 1 + 0.052 * squash - 0.039 * stretch - 0.018 * jump;
        const breath = sin((2 * pi * t * 5) / duration);
        const cy = -(12.55 - 2.35 * squash + 0.44 * stretch + 0.6 * run * sin(2 * stride) ** 2 + 0.72 * flight + 0.26 * breath);
        const cx = 0.7 * flight + 0.22 * run * sin(stride) - 0.87 * prep;
        const lean = balance + pitch + run * 2.8 + flight * 3.8 - 2.38 * squash;
        const look = 1 + 0.52 * flight - 1.2 * bell(t - nodes[wrapIdx].t, 0.07);
        const glance = 0.6 * bell(t - nodes[wrapIdx].t, 0.08);
        const blink = 1 - 0.88 * max(...blinkAt.map((at) => bell(t - at, 0.035)));

        return {
          t, j, x, y, angle, flight, run, stride, ground, jump, bend, offset,
          scale, hit, squash, sx, sy, cy, cx, lean, look, glance, blink, breath, hands: 0,
        };
      }

      const draw = (seconds, tag, end) => {
        const p = poseAt(seconds);
        const { t, flight, run, hit } = p;
        const group = (attrs) => tag("g", attrs);
        const close = () => end("g");
        const box = (bx, by, w, h, fill, opacity = 1) => {
          tag("rect", { x: fix(bx), y: fix(by), width: fix(w), height: fix(h), fill, opacity: fix(opacity) });
          end("rect");
        };

        // Sync damped harmonic spring deflection onto real DOM heading letters
        const nextTouched = new Set();
        for (const key in hit.loads) {
          const load = hit.loads[key];
          if (abs(load) < 0.03) continue;
          const b = boxesByKey[key];
          const el = lettersRef.current[key];
          if (!b || !el) continue;
          nextTouched.add(key);
          const pressure = b.isDot || b.isTrampolineI;
          const lsy = 1 - (abs(load) / b.height) * (pressure ? 0.32 : 0.78);
          const lsx = 1 + (1 - lsy) * 0.25;
          const lty = load > 0 || pressure ? load * 0.85 : load * 0.55;
          el.style.transform = `translate3d(0,${lty.toFixed(2)}px,0) scale(${lsx.toFixed(3)},${lsy.toFixed(3)})`;
          if (b.isTrampolineI && iDotRef.current) {
            iDotRef.current.style.transform = `translate3d(0,${(load * 1.4).toFixed(2)}px,0)`;
          }
        }
        touchedKeys.forEach((oldKey) => {
          if (!nextTouched.has(oldKey)) {
            const el = lettersRef.current[oldKey];
            if (el) el.style.transform = "";
            if (boxesByKey[oldKey]?.isTrampolineI && iDotRef.current) {
              iDotRef.current.style.transform = "";
            }
          }
        });
        touchedKeys = nextTouched;

        // Trailing 3-square pixel dust along velocity track
        const centre = (q) => [
          q.x + (q.cx * cos(q.angle * rad) - q.cy * sin(q.angle * rad)) * spriteScale,
          q.y + (q.cy * cos(q.angle * rad) + q.cx * sin(q.angle * rad)) * spriteScale,
        ];
        const [ax, ay] = centre(p);
        for (let i = 0; i < 3; i++) {
          const back = poseAt(t - 0.09 - 0.03 * i);
          const [bx, by] = centre(back);
          const speed = clamp((Math.hypot(bx - ax, by - ay) - 10 * spriteScale) / (7 * spriteScale));
          const a = back.angle * rad;
          const side = [3.6, -0.2, 2.5][i] * spriteScale;
          const w = (2.2 - i * 0.45) * spriteScale;
          const k = max(flight, run * 0.78) * speed * (0.84 - i * 0.15);
          box(bx - side * sin(a) - w * 0.5, by + side * cos(a) - w * 0.5, w, w, i === 1 ? "#ffce65" : "#ef9474", k);
        }

        // 6-particle landing impact sparks
        let spark = null;
        for (const n of bursts) {
          const at = n === 0 ? 0.34 : nodes[n].t;
          if (t >= at && t < at + 0.28) spark = [n, (t - at) / 0.28];
        }
        const [index, progress] = spark || [0, 1];
        const px = nodes[index].x;
        const py = nodes[index].y;
        const spin = index >= botStartIdx ? -1 : 1;
        const q = 1 - (1 - progress) ** 2;
        group({ opacity: fix((1 - ease((progress - 0.4) / 0.6)) * ease(progress / 0.068)) });
        for (let i = 0; i < 6; i++) {
          const side = i < 3 ? -1 : 1;
          const h = i % 3;
          const xx = px + side * (5 + q * [13, 9.5, 6][h]) * spriteScale;
          const yy = py - spin * (1 + q * [5, 10.5, 14.5][h] - progress ** 2 * 4.6) * spriteScale;
          const sz = (h === 2 ? 1.3 : h === 1 ? 2.1 : 1.55) * (1 - 0.38 * progress) * spriteScale;
          box(xx - sz * 0.5, yy - sz * 0.5, sz, sz, h === 1 ? "#ffc050" : "#f09875");
        }
        close();

        // Draw themed Clawd Runner sprite at exact heading scale
        drawClawdSprite(tag, end, p, variant, spriteScale);
      };

      renderFrame = mountDiffSvg(svg, "", draw);
      renderFrame(shouldPlay ? timeRef.current % duration : 0);
      syncLoop();
    };

    const tick = (now) => {
      if (!activeCourse || !renderFrame) return;
      if (prev !== null) {
        timeRef.current = (timeRef.current + Math.min((now - prev) / 1000, 0.1)) % activeCourse.duration;
      }
      prev = now;
      const t = timeRef.current;
      renderFrame(activeCourse.duration - t < 1e-8 || t < 1e-8 ? 0 : t);
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      prev = null;
      if (shouldPlay && inView && !document.hidden && activeCourse && renderFrame) {
        rafId = requestAnimationFrame(tick);
      } else if ((!enabled || reduced) && renderFrame) {
        timeRef.current = 0;
        renderFrame(0);
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) buildScene();
      });
    } else {
      buildScene();
    }

    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildScene, 140);
      });
      ro.observe(stage);
    }

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? false;
          syncLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(stage);
    }

    const onVisibility = () => syncLoop();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      clearTimeout(resizeTimer);
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      clearLetterTransforms();
    };
  }, [enabled, pausedByUser, flatLetters, variant]);

  function handleToggle() {
    playTickClick();
    setPausedByUser((v) => !v);
  }

  return (
    <Tag
      id={id}
      ref={stageRef}
      className={`claude-heading-stage claude-runner-heading ${className}`.trim()}
      aria-label={text}
      onClick={handleToggle}
      title={pausedByUser ? "Click to resume Clawd" : "Click to pause Clawd"}
    >
      {/* Zero-width inline baseline strut for exact sub-pixel baseline measurement */}
      <span ref={strutRef} className="hn-baseline-strut" aria-hidden="true">
        &#8203;
      </span>

      {/* Real portfolio typography split into spring-reactive letters */}
      <span className="hn-letters" aria-hidden="true">
        {words.map((wordObj, wIdx) => (
          <span key={wordObj.wIdx} className="hn-word-wrap">
            {wIdx > 0 && " "}
            <span className="hn-word">
              {wordObj.letters.map((item) =>
                item.isTrampolineI ? (
                  <span
                    key={item.key}
                    ref={(el) => {
                      lettersRef.current[item.key] = el;
                    }}
                    className="hn-letter hn-letter-i"
                  >
                    <span className="hn-i-stem">i</span>
                    <span ref={iDotRef} className="hn-i-dot">
                      i
                    </span>
                  </span>
                ) : (
                  <span
                    key={item.key}
                    ref={(el) => {
                      lettersRef.current[item.key] = el;
                    }}
                    className={`hn-letter${item.isDot ? " hn-letter-dot" : ""}`}
                  >
                    {item.ch}
                  </span>
                )
              )}
            </span>
          </span>
        ))}
      </span>

      {/* Crisp 60fps procedural Clawd Runner SVG overlay (pixel dust, impact sparks, 4 jointed legs & themed headgear) */}
      <svg ref={svgRef} className="ch-runner-svg" fill="none" aria-hidden="true" />
    </Tag>
  );
}
