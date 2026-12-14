"use client";

import { useEffect, useId, useRef, useState } from "react";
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
  nums,
  pi,
  rad,
  spring,
  tr,
  windowed,
  zoom,
} from "../lib/clawdRunner";

/* ==========================================================================
   Clawd Runner · "Mao Seavik." Hero Wordmark
   Faithful integration of MaoSeavik-Runner.html: exact vector glyphs,
   11.60s perimeter physics score, 4 jointed pixel legs, pixel hammer &
   delayed hard hat lift, "o" dive occlusion, "i"-dot spring, 180° period
   wrap, upside-down bottom sprint, 270° vertical "M" climb, clipped
   contact shadows, pixel dust trail, and landing impact sparks.
   ========================================================================== */

const { sin, cos, min, max, abs, sqrt } = Math;

const A_PATH =
  "M126.7 99.1C116.2 99.1 109.45 93.05 109.45 83.9C109.45 74.8 115.4 69.1 127.6 67.1L143.2 64.45V63.1C143.2 58.55 139.2 55.35 133.2 55.35C127.7 55.35 123.5 58.3 121.6 63.35L111.35 58.4C114.6 50.1 123.15 44.65 133.8 44.65C147 44.65 155.7 52.3 155.7 63.1V98H143.85V92.3C140 96.8 134.25 99.1 126.7 99.1ZM122.6 83.4C122.6 87.2 125.6 89.4 130.3 89.4C137.65 89.4 143.2 83.85 143.2 76.95V74.9L130.1 77.05Q122.6 78.4 122.6 83.4Z";

const GLYPHS = [
  ["M", 67.7, 26.4, 98, "M31.6 98V26.4H44.1L67.85 58.6L91.4 26.4H103.6V98H90.5V49.4L68.4 78.7H67.1L44.7 48.8V98Z"],
  ["a1", 133.7, 44.6, 99.1, A_PATH],
  ["o", 188.3, 44.65, 99.1, "M188.3 44.65C203.88 44.65 215.98 56.1 215.98 71.9C215.98 87.45 204.05 99.12 188.3 99.12C172.65 99.12 160.56 87.5 160.56 71.9C160.56 56.2 172.65 44.65 188.3 44.65ZM188.3 56.2C179.85 56.2 173.7 62.92 173.7 71.9C173.7 80.88 179.85 87.6 188.3 87.6C196.75 87.6 202.85 80.88 202.85 71.9C202.85 62.92 196.75 56.2 188.3 56.2Z"],
  ["S", 257.5, 25.25, 99.1, "M258.8 99.1C245.95 99.1 235.15 91.6 230.95 80.1L241.95 75.22C245.2 83.05 251.65 87.5 259.45 87.5C266.78 87.5 271.53 84.06 271.53 78.82C271.53 74.1 268.7 71.5 262.65 69.56L249.05 65.24C238.82 61.93 233.48 55.34 233.48 45.92C233.48 33.86 243.69 25.25 257.55 25.25C269.56 25.25 279.4 31.74 284 42.18L273.24 47.02C270.72 40.67 264.86 36.82 257.55 36.82C250.93 36.82 246.47 40.26 246.47 45.56C246.47 49.8 249.15 52.93 255.31 54.84L268.25 58.92C279.1 62.29 284.64 68.23 284.64 77.84C284.64 90.26 274.03 99.1 258.8 99.1Z"],
  ["e", 314.6, 44.65, 99.1, "M315.33 99.1C299.05 99.1 288.3 87.2 288.3 71.7C288.3 56.24 299.64 44.65 314.15 44.65C329.65 44.65 339.64 56.02 339.64 70.25Q339.64 73.03 339.08 75.56H301.48C302.62 83.22 307.93 88.07 315.46 88.07C321.07 88.07 325.03 85.63 327.34 81.79L337.56 86.69C334.33 94.06 325.68 99.1 315.33 99.1ZM301.73 66.04H326.21C325.72 59.57 320.69 55.03 314.15 55.03C307.9 55.03 303.25 59.04 301.73 66.04Z"],
  ["a2", 366.5, 44.65, 99.1, A_PATH, 232.8],
  ["v", 415.8, 45.76, 98, "M389.74 45.76H403.5L415.93 79.97L428.34 45.76H441.98L421.32 98H410.28Z"],
  ["i", 450.63, 45.76, 98, "M444.26 45.76H456.98V98H444.26Z"],
  ["dot", 450.63, 26.35, 40.05, "M444.26 26.35H456.98V40.05H444.26Z"],
  ["k", 486.13, 25.38, 98, "M464.03 25.38H476.73V66.2L496.1 45.76H511.92L492.8 66.85L512.5 98H497.74L483.16 74.88L476.73 81.74V98H464.03Z"],
  ["period", 527.05, 84.68, 98, "M520.7 84.68H533.4V98H520.7Z"],
];

//  time   x       y       support    rise    contact  span
const COURSE = [
  [0,     38.1,   26.4,   "M",       24,     0.400,   0],
  [0.920, 97.1,   26.4,   "M",       6,      0.074,   5],
  [1.340, 134,    44.65,  "a1",      13,     0.112,   14],
  [1.780, 188.3,  44.65,  "o",       0,      0.160,   0],
  [2.250, 188.3,  87.55,  "o",       26,     0.520,   0],
  [3.500, 257.4,  25.25,  "S",       8,      0.107,   12],
  [4.000, 314.2,  44.65,  "e",       13,     0.108,   13],
  [4.430, 366.3,  44.65,  "a2",      5,      0.096,   11],
  [4.770, 396.55, 45.76,  "v",       12,     0.065,   6],
  [5.220, 450.62, 26.35,  "dot",     9,      0.158,   0],
  [5.680, 470.4,  25.38,  "k",       4,      0.074,   5],
  [6.030, 503.2,  45.76,  "k",       3.5,    0.066,   5],
  [6.470, 527.05, 84.68,  "period",  0,      0.230,   0],
  [6.700, 527.05, 84.68,  "period",  0,      0,       0],
  [7.260, 527.05, 98,     "period",  4,      0,       0],
  [7.480, 505.2,  98,     "k",       7,      0.066,   7],
  [7.790, 450.62, 98,     "i",       3,      0.045,   6],
  [7.990, 415.8,  98,     "v",       6,      0.048,   6],
  [8.260, 362,    99.1,   "a2",      4,      0.080,   14],
  [8.540, 315.3,  99.1,   "e",       6.5,    0.080,   14],
  [8.860, 259.4,  99.1,   "S",       10,     0.077,   12],
  [9.230, 188.3,  99.1,   "o",       5,      0.087,   16],
  [9.560, 128.5,  99.1,   "a1",      2.2,    0.061,   10],
  [9.750, 97.1,   98,     "M",       8,      0.052,   6],
  [10.12, 38.2,   98,     "M",       0,      0,       0],
  [10.36, 31.6,   91.4,   "M",       0,      0,       0],
  [10.84, 31.6,   33,     "M",       0,      0,       0],
  [11.10, 38.1,   26.4,   "M",       0,      0,       0],
  [11.60, 38.1,   26.4,   "M",       0,      0,       0],
];

const DURATION = COURSE[COURSE.length - 1][0];
const CONTACTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
const CURVED = new Set(["a1", "a2", "o", "S", "e"]);
const BURSTS = [0, 1, 3, 4, 5, 9, 12, 18, 21, 24];
const BLINK_AT = [0.18, 2.482, 3.556, 5.281, 6.545, 8.58, 10.765, 11.235];

const riseOf = (i) =>
  i === 9 ? 4.55 : i === 12 ? 3.15 : i === 4 ? 0.54 : i === 24 ? 0.36 : i >= 15 ? 0.8 : i === 5 ? 1.97 : 1.3;

function impact(t) {
  const loads = {};
  let compression = 0;
  let hat = 0;
  for (const i of CONTACTS) {
    const [at, , , letter] = COURSE[i];
    const dt = t - at;
    if (dt < 0 || dt > 0.48) continue;
    const pulse = spring(dt);
    loads[letter] = (loads[letter] || 0) + pulse * riseOf(i) * (i >= 15 ? -1 : 1);
    compression += pulse * (i === 9 || i === 12 ? 1.12 : i >= 15 ? 0.55 : 0.87);
    hat += bell(dt - 0.093, 0.043) * min(1, riseOf(i) * 0.68) * ease(dt / 0.052);
  }
  return { loads, compression, hat };
}

function pose(t) {
  t = ((t % DURATION) + DURATION) % DURATION;
  const hit = impact(t);
  let j = 0;
  while (j < COURSE.length - 2 && t >= COURSE[j + 1][0]) j++;
  const [a, X, Y, id, height, contact, span] = COURSE[j];
  const [b, X1, Y1, id1, , , span1] = COURSE[j + 1];
  const u = (t - a) / (b - a);
  const dir = j >= 14 ? -1 : 1;
  const stand = contact ? clamp((t - a) / contact) : 1;
  const dt = b - a - contact;
  const v = dt > 1e-6 ? clamp((t - a - contact) / dt) : 0;

  let angle = j >= 14 ? 180 : 0;
  let x = X;
  let y = Y;
  let run = 0;
  let flight = 0;
  let pitch = 0;
  let jump = 0;
  let stride = 0;
  let balance = 0;
  let ground = 1;
  let bend = 0;
  let offset = 0;

  const R = CURVED.has(id) && j !== 4;
  const R1 = CURVED.has(id1) && j !== 3;
  const from = X + (dir * span) / 2;
  const to = X1 - (dir * span1) / 2;
  const dep = Y + (R ? (dir * span * span) / 214 : 0);
  const arr = Y1 + (R1 ? (dir * span1 * span1) / 214 : 0);
  const load = hit.loads[id] || 0;

  if (j === 13) {
    // Wrap 180deg around the orange period
    const q = curve(u, 0, 0.86);
    const a1 = pi * q;
    const radius = 6.66 + 2.49 * sin(2 * a1) ** 2 + 0.37 * sin(a1);
    x = 527.05 + radius * sin(a1);
    y = 91.34 - radius * cos(a1) + load;
    angle = q * 180;
    run = ease(u * 4) * (1 - ease((u - 0.82) / 0.18));
    stride = q * 4 * pi;
  } else if (j === 24 || j === 26) {
    // Roll smoothly over the outer corners of M
    const q = j === 24 ? curve(u, 1.1, 1.09) : curve(u, 1.13, 0);
    const a1 = (j === 24 ? pi : 1.5 * pi) + q * pi * 0.5;
    const radius = 6.6 + 2.59 * sin(2 * a1) ** 2;
    x = 38.2 + radius * sin(a1) - (j === 26 ? 0.1 * q : 0);
    y = (j === 24 ? 91.4 : 33) - radius * cos(a1);
    angle = a1 / rad;
    run = j === 24 ? ease(3 * u) : 1 - ease((u - 0.36) / 0.64);
    stride = (j === 24 ? q : 4 + q) * 2 * pi;
  } else if (j === 25) {
    // Climb vertically up the left edge of M
    x = 31.6;
    y = mix(91.4, 33, u);
    angle = 270;
    run = 1;
    stride = 2 * pi * (1 + u * 3);
  } else if (j === 27) {
    angle = 360;
  } else if (t < a + contact || dt < 1e-6) {
    offset = span * (stand - 0.5);
    x = X + dir * offset;
    bend = R ? 1 / 53.5 : j === 4 ? -1 / 35 : 0;
    y = Y + dir * bend * offset ** 2 + load;
    run = clamp(span / 10) * sin(pi * stand);
    stride = pi * (j + stand * 1.38);
    balance = bend * offset * 48;
  } else if (j === 3) {
    // Dive inside the hole of "o"
    y = mix(Y, Y1, v * v) + load * (1 - ease(v * 4));
    bend = mix(1 / 53.5, -1 / 35, ease(v));
    flight = sin(pi * v);
    pitch = 2 * flight;
    stride = pi * v;
    ground = 1 - flight;
  } else {
    const travel = abs(to - from) / dt;
    const speed0 = span ? span / contact : 0;
    const speed1 = span1 ? span1 / COURSE[j + 1][5] : 0;
    let f = curve(v, min(1.6, speed0 / travel), min(1.6, speed1 / travel));
    if (j === 4) f = curve(clamp((v - 0.145) / 0.855), 0, 1.03);
    if (j === 14) f = curve(v, 0.92, 0.99);
    if (j === 23) f = curve(v, 0.68, 0.83);
    if (j === 11) f = curve(v, 1.04, 0);
    x = mix(from, to, f);
    const g = (sqrt(height) + sqrt(height + abs(arr - dep))) ** 2;
    y = mix(dep, arr, v) - dir * g * v * (1 - v) + load * (1 - ease(v * 3));
    flight = sin(pi * v);
    ground = 1 - ease(min(v, 1 - v) * 4.8);
    jump = flight * clamp(height / 10);
    pitch = flight * mix(6, -7, v);
    stride = pi * (j + 0.85 + v * 1.64);
    bend = mix(R ? 1 / 53.5 : j === 4 ? -1 / 35 : 0, R1 ? 1 / 53.5 : 0, v) * ground;
    offset = mix(span * 0.5, -span1 * 0.5, v);
    balance = offset * bend * 48;
  }

  const tucked = windowed(t, 1.926, 3.02, 0.139);
  const prep =
    0.97 * bell(t - 0.318, 0.062) +
    0.64 * bell(t - 1.9, 0.053) +
    0.84 * bell(t - 2.687, 0.061) +
    0.55 * bell(t - 11.122, 0.061);
  const squash = prep + hit.compression;
  const stretch = bell(t - 0.477, 0.057) + bell(t - 2.834, 0.055) + bell(t - 5.427, 0.04);
  const scale = 1 - 0.19 * tucked;
  const sy = (1 - 0.09 * squash + 0.05 * stretch + 0.018 * jump) * scale;
  const sx = (1 + 0.052 * squash - 0.039 * stretch - 0.018 * jump) * scale;
  const breath = sin((2 * pi * t * 5) / DURATION);
  const cy = -(12.55 - 2.35 * squash + 0.44 * stretch + 0.6 * run * sin(2 * stride) ** 2 + 0.72 * flight + 0.26 * breath) * scale;
  const cx = (0.7 * flight + 0.22 * run * sin(stride) - 0.87 * prep) * scale;
  const lean =
    balance +
    pitch +
    run * 2.8 +
    flight * 3.8 -
    2.38 * squash +
    3.4 * bell(t - 0.35, 0.08) -
    4.5 * bell(t - 2.386, 0.093) -
    6 * bell(t - 6.63, 0.08) +
    2.2 * bell(t - 11.38, 0.11);
  const look =
    1 +
    0.52 * flight -
    1.1 * tucked -
    1.31 * bell(t - 2.37, 0.07) +
    1.38 * bell(t - 2.595, 0.063) -
    1.72 * bell(t - 6.625, 0.055) -
    1.2 * bell(t - 11.31, 0.12);
  const glance = 0.88 * bell(t - 1.88, 0.07) - 1.04 * bell(t - 2.66, 0.073) + 0.7 * bell(t - 6.402, 0.09);
  const blink = 1 - 0.88 * max(...BLINK_AT.map((at) => bell(t - at, 0.035)));
  const hands = windowed(t, 1.885, 3.035, 0.13);

  return {
    t, j, x, y, angle, flight, run, stride, ground, jump, bend, offset,
    scale, hit, squash, sx, sy, cy, cx, lean, look, glance, blink, tucked, breath, hands,
  };
}

export default function HeroNameMascot({ enabled = true, suspended = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svgRef = useRef(null);
  const timeRef = useRef(0);
  const [pausedByUser, setPausedByUser] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const pointId = `ms-point-${uid}`;
    const shadeId = `ms-shade-${uid}`;
    const clipPrefix = `ms-clip-${uid}-`;

    const paint = `
      <linearGradient id="${pointId}" x1="0" y1="0" x2=".3" y2="1">
        <stop stop-color="#f69a77"/><stop offset="1" stop-color="#ee7f60"/>
      </linearGradient>
      <radialGradient id="${shadeId}">
        <stop stop-color="#763315" stop-opacity=".3"/><stop offset="1" stop-color="#a94f29" stop-opacity="0"/>
      </radialGradient>
      ${GLYPHS.map(
        ([id, , , , d, dx = 0]) =>
          `<clipPath id="${clipPrefix}${id}"><path d="${d}" transform="translate(${dx} 0)" clip-rule="evenodd"/></clipPath>`
      ).join("")}
    `;

    function draw(seconds, tag, end) {
      const p = pose(seconds);
      const { t, j, x, y, angle, flight, run, ground, hit, tucked } = p;
      const group = (attrs) => tag("g", attrs);
      const close = () => end("g");
      const shape = (type, props) => {
        tag(type, props);
        end(type);
      };
      const box = (bx, by, w, h, fill, opacity = 1) =>
        shape("rect", { x: fix(bx), y: fix(by), width: fix(w), height: fix(h), fill, opacity: fix(opacity) });
      const path = (d, fill, attrs = {}) => shape("path", { d, fill, ...attrs });

      function letter([id, mid, top, bottom, d, dx = 0]) {
        const pressure = id === "dot" || id === "period";
        const load = hit.loads[id] || 0;
        const sy = 1 - (abs(load) / (bottom - top)) * (pressure ? 0.36 : 1);
        const sx = 1 + (1 - sy) * 0.25;
        const tx = mid * (1 - sx);
        const ty = (1 - sy) * top + (load > 0 || pressure ? load : 0);
        group({ transform: tr(tx, ty) + " " + zoom(sx, sy) });
        path(d, id === "period" ? `url(#${pointId})` : "currentColor", {
          transform: tr(dx, 0),
          "fill-rule": "evenodd",
        });
        const here = id === COURSE[j][3];
        const ahead = id === COURSE[j + 1][3];
        const alpha = here || ahead ? ground * (1 - tucked) : 0;
        const xx = alpha ? (x - tx) / sx : 0;
        const yy = alpha ? (y - ty) / sy : 0;
        group({ "clip-path": `url(#${clipPrefix}${id})`, opacity: fix(alpha * 0.8) });
        shape("ellipse", {
          cx: fix(xx),
          cy: fix(yy),
          rx: 12,
          ry: 3.2,
          transform: "rotate(" + nums(angle, xx, yy) + ")",
          fill: `url(#${shadeId})`,
        });
        close();
        close();
      }

      GLYPHS.forEach(letter);

      // Trailing pixel dust along Clawd's velocity track
      const centre = (q) => [
        q.x + q.cx * cos(q.angle * rad) - q.cy * sin(q.angle * rad),
        q.y + q.cy * cos(q.angle * rad) + q.cx * sin(q.angle * rad),
      ];
      const [ax, ay] = centre(p);
      for (let i = 0; i < 3; i++) {
        const back = pose(t - 0.097 - 0.033 * i);
        const [bx, by] = centre(back);
        const speed = clamp((Math.hypot(bx - ax, by - ay) - 14) / 8);
        const a = back.angle * rad;
        const side = [4, -0.2, 2.8][i];
        const w = 2.24 - i * 0.49;
        const k = max(flight, run * 0.78) * (1 - tucked) * speed * (0.84 - i * 0.15);
        box(bx - side * sin(a) - w * 0.5, by + side * cos(a) - w * 0.5, w, w, i === 1 ? "#ffce65" : "#ef9474", k);
      }

      // 6-particle landing impact sparks
      let spark = null;
      for (const n of BURSTS) {
        const at = n === 0 ? 0.395 : n === 4 ? 2.883 : COURSE[n][0];
        if (t >= at && t < at + 0.29) spark = [n, (t - at) / 0.29];
      }
      const [index, progress] = spark || [0, 1];
      const [, px, py] = COURSE[index === 4 ? 3 : index];
      const spin = index >= 15 ? -1 : 1;
      const q = 1 - (1 - progress) ** 2;
      group({ opacity: fix((1 - ease((progress - 0.4) / 0.6)) * ease(progress / 0.068)) });
      for (let i = 0; i < 6; i++) {
        const side = i < 3 ? -1 : 1;
        const h = i % 3;
        const xx = px + side * (7 + q * [15, 11, 7][h]);
        const yy = py - spin * (1 + q * [5.6, 12, 16.5][h] - progress ** 2 * 5.2);
        const n = (h === 2 ? 1.32 : h === 1 ? 2.17 : 1.59) * (1 - 0.39 * progress);
        box(xx - n * 0.5, yy - n * 0.5, n, n, h === 1 ? "#ffc050" : "#f09875");
      }
      close();

      // Authentic 20x12 Clawd Builder with 4 jointed legs, hammer, & delayed hard hat
      drawClawdSprite(tag, end, p, "builder", 1);

      // Occlude Clawd with real "o" outline during entry & exit
      group({ opacity: t > 1.922 && t < 3.011 ? 1 : 0 });
      letter(GLYPHS[2]);
      close();
    }

    const render = mountDiffSvg(svg, paint, draw);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldPlay = Boolean(enabled) && !suspended && !pausedByUser && !reduced;

    let rafId = 0;
    let prev = null;
    let inView = true;

    const tick = (now) => {
      if (prev !== null) {
        timeRef.current = (timeRef.current + Math.min((now - prev) / 1000, 0.1)) % DURATION;
      }
      prev = now;
      const t = timeRef.current;
      render(DURATION - t < 1e-8 || t < 1e-8 ? 0 : t);
      rafId = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      prev = null;
      if (shouldPlay && inView && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else if (!enabled || reduced) {
        timeRef.current = 0;
        render(0);
      } else {
        render(timeRef.current);
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          sync();
        },
        { threshold: 0.05 }
      );
      io.observe(svg);
    }

    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [enabled, suspended, pausedByUser, uid]);

  function togglePlayback() {
    playTickClick();
    setPausedByUser((v) => !v);
  }

  return (
    <h1 id="name" className="hero-name-stage hero-runner-stage" aria-label="Mao Seavik.">
      <button
        type="button"
        className="hero-runner-btn"
        onClick={togglePlayback}
        aria-label={pausedByUser ? "Resume Clawd runner animation on Mao Seavik" : "Pause Clawd runner animation on Mao Seavik"}
        title={pausedByUser ? "Click to resume Clawd" : "Click to pause Clawd"}
      >
        <svg
          ref={svgRef}
          className="hero-runner-svg"
          viewBox="30 22 505 79"
          fill="none"
          aria-hidden="true"
        />
      </button>
    </h1>
  );
}
