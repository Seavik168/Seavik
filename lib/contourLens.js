// One continuous wave per row. The server-rendered SVG and interactive field
// share the same coordinates, including when motion is disabled at runtime.
const rows = 78;
const frequency = Math.PI / 1320;
function elevation(i, x) {
  return i * 13 - 95 + (280 - .85 * i) * Math.cos((x - 1160 + i * 10) * frequency);
}
export const contours = Array.from({ length: rows }, (_, i) => {
  const y = x => Math.round(elevation(i, x));
  const slope = x => (elevation(i, x+1) - elevation(i, x-1)) / 2;
  let path = "M0 " + y(0);
  for (let x = 0; x < 1500; x += 300) {
    path += ` C${x+100} ${Math.round(y(x)+100*slope(x))} ${x+200} ${Math.round(y(x+300)-100*slope(x+300))} ${x+300} ${y(x+300)}`;
  }
  return path;
});

// Inverse mapping for an optical bulge with a slight twist. Neutral pixels
// outside the lens leave the underlying text and chrome completely unchanged.
function makeLens() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(256, 256);
  for (let i = 0; i < 256*256; i++) {
    const x = (i % 256 - 127.5) / 128, y = (Math.floor(i / 256) - 127.5) / 128;
    const strength = Math.max(0, 1 - x*x - y*y) ** 2.25;
    const angle = strength * 1.01;
    const zoom = 1 - .56 * strength;
    const c = Math.cos(angle) * zoom, s = Math.sin(angle) * zoom;
    image.data[4*i] = 128 + 374 * (x*c + y*s - x);
    image.data[4*i+1] = 128 + 374 * (y*c - x*s - y);
    image.data[4*i+3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

// Blend in milliseconds rather than frames, including on high-refresh displays.
const follow = (from, to, dt, lag) => to + (from - to) * Math.exp(-dt / lag);

export function contourLens(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const section = canvas.closest("section");
  const inverted = section.id === "work";
  const icons = section.querySelector(".constellation");
  const word = section.querySelector(".cover-word");
  const lens = section.querySelector("#letter-lens feImage");
  const map = section.querySelector("#letter-lens feDisplacementMap");
  if (lens) lens.setAttribute("href", makeLens());

  let width, height, ink, accent, lines;
  let frame = 0, previous = 0, x = 0, y = 0, tx = 0, ty = 0;
  let size = 0, target = 0, focus = 0, lx = 0, ly = 0;
  let shiftX = 0, shiftY = 0;

  function palette() {
    const style = getComputedStyle(section);
    ink = style.getPropertyValue("--ink").trim();
    accent = style.getPropertyValue("--accent").trim();
    schedule();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    lines = Array.from({ length: rows }, (_, i) => {
      const points = new Float32Array(Math.ceil((width + 144) / 6) + 1);
      for (let j = 0; j < points.length; j++) {
        points[j] = elevation(i, (6*j - 72) * 1500 / width) * height / 900;
      }
      return points;
    });
    palette();
  }

  function warpWord(dt) {
    if (!word) return false;
    const rect = word.getBoundingClientRect();
    const localX = (tx - rect.left) * word.offsetWidth / rect.width;
    const localY = (ty - rect.top) * word.offsetHeight / rect.height;
    const diameter = Math.min(366, parseFloat(getComputedStyle(word).fontSize) * 1.32);
    const edge = Math.min(localX, word.offsetWidth-localX, localY, word.offsetHeight-localY);
    const intensity = target && Math.min(1, Math.max(0, .64 + edge / (diameter * .32)));
    if (intensity) {
      lx = focus > .01 ? follow(lx, localX, dt, 39) : localX;
      ly = focus > .01 ? follow(ly, localY, dt, 39) : localY;
    }
    focus = follow(focus, intensity, dt, intensity > focus ? 67 : 96);
    if (!intensity && focus < .005) {
      focus = 0;
      word.classList.remove("refracting");
      return false;
    }
    lens.setAttribute("width", diameter);
    lens.setAttribute("height", diameter);
    lens.setAttribute("x", lx - diameter / 2);
    lens.setAttribute("y", ly - diameter / 2);
    map.setAttribute("scale", diameter * .333 * focus);
    word.classList.add("refracting");
    return Math.abs(intensity - focus) > .001;
  }

  function draw(now) {
    frame = 0;
    if (!lines || !width || !height) return;
    const dt = previous ? Math.min(48, now - previous) : 16;
    previous = now;
    const rect = canvas.getBoundingClientRect();
    const settling = warpWord(dt);
    size = follow(size, target, dt, 88);
    x = follow(x, tx, dt, 59);
    y = follow(y, ty, dt, 59);
    const cx = x - rect.left, cy = inverted ? rect.bottom - y : y - rect.top;
    const reach = Math.min(1, size);
    const px = (cx / width - .5) * reach;
    const py = (cy / height - .5) * reach;
    shiftX = follow(shiftX, px * 108, dt, 190);
    shiftY = follow(shiftY, py * 42, dt, 190);
    if (icons) {
      icons.style.setProperty("--parallax-x", -shiftX * .43 + "px");
      icons.style.setProperty("--parallax-y", -shiftY * .68 + "px");
    }
    const radius = Math.min(220, width * .205) * size;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = ink + "16";
    if (radius > 1) {
      const glow = ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
      glow.addColorStop(0, accent + "20");
      glow.addColorStop(1, accent + "00");
      ctx.fillStyle = glow;
      ctx.fillRect(cx-radius, cy-radius, radius*2, radius*2);
      const gradient = ctx.createRadialGradient(cx,cy,0,cx,cy,radius*1.17);
      gradient.addColorStop(0, accent + "68");
      gradient.addColorStop(.8, accent + "52");
      gradient.addColorStop(1, ink + "16");
      ctx.strokeStyle = gradient;
    }
    ctx.lineWidth = .78;
    ctx.beginPath();
    for (const row of lines) {
      ctx.moveTo(-72 + shiftX, row[0] + shiftY);
      for (let j = 1; j < row.length; j++) {
        const ax = j*6 - 72 + shiftX, ay = row[j] + shiftY;
        const dx = ax-cx, dy = ay-cy, d2 = dx*dx + dy*dy;
        if (radius > 1 && d2 < radius*radius) {
          const d = Math.sqrt(d2) / radius;
          // Compress the outer curves into a rippling rim, leaving the
          // middle of the lens wide and clear.
          const warp = (1-d)*(1.63-.38*d) + .054*d**5*Math.sin((1-d)*33);
          ctx.lineTo(ax + warp*dx, ay + warp*dy);
        } else ctx.lineTo(ax, ay);
      }
    }
    ctx.stroke();
    canvas.classList.add("painted");
    const motion = Math.abs(x-tx) + Math.abs(y-ty) + Math.abs(size-target)*220
      + Math.abs(shiftX - px*108) + Math.abs(shiftY - py*42);
    if (motion > .12 || settling) schedule();
    else previous = 0;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function move(event) {
    if (!event.isPrimary) return;
    tx = event.clientX;
    ty = event.clientY;
    if (size < .01) {
      x = tx;
      y = ty;
    }
    target = event.buttons ? 1.36 : 1;
    schedule();
  }
  function leave() {
    if (!target) return;
    target = 0;
    schedule();
  }
  function release(event) {
    if (event.pointerType === "mouse") move(event);
    else leave();
  }
  const events = { pointermove: move, pointerdown: move, pointerup: release, pointerleave: leave, pointercancel: leave };
  const resizeObserver = new ResizeObserver(resize);
  const theme = new MutationObserver(palette);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  resizeObserver.observe(canvas);
  for (const [name, handler] of Object.entries(events)) section.addEventListener(name, handler);
  window.addEventListener("scroll", leave, { passive: true });
  window.addEventListener("blur", leave);
  return () => {
    resizeObserver.disconnect();
    theme.disconnect();
    window.removeEventListener("scroll", leave);
    window.removeEventListener("blur", leave);
    for (const [name, handler] of Object.entries(events)) section.removeEventListener(name, handler);
    cancelAnimationFrame(frame);
    canvas.classList.remove("painted");
    word?.classList.remove("refracting");
    icons?.style.removeProperty("--parallax-x");
    icons?.style.removeProperty("--parallax-y");
  };
}
