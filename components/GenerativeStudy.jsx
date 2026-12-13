"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

const STUDIES = [
  { title: "Wave field" },
  { title: "Trefoil", turns: 2, folds: 3, lift: 0.77, tube: 0.31 },
  { title: "Cinquefoil", turns: 2, folds: 5, lift: 0.63, tube: 0.23 },
];
const TAU = 2 * Math.PI;

function makeRings({ turns, folds, lift, tube }) {
  return Array.from({ length: 240 }, (_, i) => {
    const t = (i / 240) * TAU;
    const a = turns * t;
    const wave = folds * t;
    const radius = 1 + 0.39 * Math.cos(wave);
    const dr = -0.39 * folds * Math.sin(wave);
    const center = [radius * Math.cos(a), radius * Math.sin(a), lift * Math.sin(wave)];
    // Orient each circular slice perpendicular to the knot's tangent.
    const dx = dr * Math.cos(a) - turns * radius * Math.sin(a);
    const dy = dr * Math.sin(a) + turns * radius * Math.cos(a);
    const dz = lift * folds * Math.cos(wave);
    const xy = Math.hypot(dx, dy);
    const length = Math.hypot(xy, dz);
    const nx = -dy / xy, ny = dx / xy;
    const bx = -dz * ny / length, by = dz * nx / length, bz = xy / length;
    const points = Array.from({ length: 32 }, (_, j) => {
      const u = tube * Math.cos(j * TAU / 32), v = tube * Math.sin(j * TAU / 32);
      return [center[0] + nx * u + bx * v, center[1] + ny * u + by * v, center[2] + bz * v];
    });
    return { center, points };
  });
}

function drawWaves(context, width, height, time, cursor) {
  const amplitude = Math.min(82, height * 0.19);
  const step = width < 600 ? 9 : 12;
  context.beginPath();
  for (let row = -amplitude * 1.8; row <= height + amplitude * 1.8; row += step) {
    for (let x = -16; x <= width + 16; x += 8) {
      const u = x / width, v = row / height;
      const fold = Math.sin(u * 8.3 - v * 2.4 + time * 0.7);
      const swell = Math.sin(v * 5.6 + u * 4.7 - time * 0.52 + fold * 1.65);
      const y = row + amplitude * (swell + 0.54 * fold);
      const dx = x - cursor.x * width, dy = y - cursor.y * height;
      const radius = Math.min(width * 0.35, 180);
      const pull = cursor.strength * Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      const px = x + dx * pull * 0.65;
      const py = y + (dy * 0.8 - 28) * pull;
      if (x === -16) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
  }
  context.stroke();
}

function drawStudy(canvas, context, rings, time, cursor) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  if (!width || !height) return;
  if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  const style = getComputedStyle(canvas);
  context.strokeStyle = style.color;
  context.lineWidth = width < 600 ? 1.05 : 1.35;
  if (!rings) {
    drawWaves(context, width, height, time, cursor);
    return;
  }
  const angle = 0.23 + time * 0.32 + (cursor.x - 0.5) * cursor.strength * 0.8;
  const tilt = 0.84 + (cursor.y - 0.5) * cursor.strength * 0.5;
  const scale = Math.min(width / 4.9, height / 2.75);
  context.translate(width / 2, height / 2);
  context.rotate(-0.12);
  const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(tilt), st = Math.sin(tilt);
  const depth = ([x, y, z]) => (x * sa + y * ca) * st + z * ct;
  context.fillStyle = style.backgroundColor;
  context.strokeStyle = style.color;
  context.lineWidth = Math.max(0.8, scale / 140);
  rings.sort((a, b) => depth(a.center) - depth(b.center));
  for (const { points } of rings) {
    context.beginPath();
    for (let j = 0; j < points.length; j++) {
      const [x, y, z] = points[j];
      const px = scale * 1.37 * (x * ca - y * sa);
      const py = scale * ((x * sa + y * ca) * ct - z * st) * 0.84;
      if (!j) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
    context.stroke();
  }
}

export default function GenerativeStudy() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef(null);
  const phase = useRef(0);
  const pointer = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const cursor = useRef({ ...pointer.current });

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    const rings = STUDIES[index].turns ? makeRings(STUDIES[index]) : null;
    let frame, last = 0, visible = true;
    const paint = () => drawStudy(canvas, context, rings, phase.current, cursor.current);
    const tick = (now) => {
      if (now - last >= 28) {
        if (last) phase.current += Math.min(now - last, 80) * 0.001;
        for (const key of ["x", "y", "strength"]) {
          cursor.current[key] += (pointer.current[key] - cursor.current[key]) * 0.2;
        }
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      paint();
      if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    const size = new ResizeObserver(paint);
    const theme = new MutationObserver(paint);
    observer.observe(canvas);
    size.observe(canvas);
    theme.observe(canvas.closest(".studio").querySelector(".contrast"), { attributes: true, attributeFilter: ["aria-pressed"] });
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      size.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [index, playing]);

  return (
    <figure className="study">
      <canvas ref={canvasRef} role="img" aria-label={STUDIES[index].title} onPointerLeave={() => { pointer.current.strength = 0; }}
        onPointerMove={(e) => {
          if (!playing) return;
          const box = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height, strength: 1 };
        }}
      />
      <figcaption className="study-caption">
        <span aria-live="polite"><b>FIG. 0{index + 1}</b> / {STUDIES[index].title}</span>
        <div className="study-controls">
          <button aria-label="Previous study" onClick={() => setIndex((index + STUDIES.length - 1) % STUDIES.length)}><ArrowLeft /></button>
          <button aria-label={playing ? "Pause motion" : "Play motion"} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</button>
          <button aria-label="Next study" onClick={() => setIndex((index + 1) % STUDIES.length)}><ArrowRight /></button>
        </div>
      </figcaption>
    </figure>
  );
}
