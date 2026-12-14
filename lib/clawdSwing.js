// Silk Swing artwork and motion adapted from MaoSeavik-Runner.
import { bell, clamp, ease, fix, mix, nums, pi, rad, rot, tr, zoom, mountDiffSvg } from "./clawdRunner";
import { playSilkCatch } from "./sound";

const { sin, cos, exp, min, max, abs, sqrt } = Math;
const limit = (n, a, b) => min(b, max(a, n));
const between = (a, b, v) => ({ x: mix(a.x, b.x, v), y: mix(a.y, b.y, v) });
const point = (p) => nums(p.x, p.y);
const lengthAB = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
function hanging(anchor, t) {
  const { x, y, drop, size } = anchor;
  const angle = 3.5 * sin(t * 2.45) + 1.15 * sin(t * 3.78);
  const len = drop + 1.22 * sin(t * 3.3);
  return {
    x: x - len * sin(angle * rad),
    y: y + len * cos(angle * rad),
    angle,
    size,
    look: 0.63 * sin(2.45 * t + 0.3),
    kick: 0,
    grip: 0,
    reach: 0,
    dir: 1,
    progress: 1,
    load: 0,
    pin: anchor,
    old: anchor,
    cut: 1,
    flare: 1,
    taut: 0,
    t,
  };
}

// Retract along the strand. The harness never passes the pin, even on short headers.
function retract(frame, pull) {
  const { pin, size, angle } = frame;
  const lift = ease(pull);
  const fold = ease(pull / 0.72);
  const scale = 1 - 0.72 * ease((pull - 0.18) / 0.82);
  const harness = 11.4 * size;
  const silk = max(0, lengthAB(frame, pin) - harness);
  const length = harness * scale + silk * (1 - lift);
  const tilt = angle * (1 - lift);
  return {
    ...frame,
    x: pin.x - length * sin(tilt * rad),
    y: pin.y + length * cos(tilt * rad),
    angle: tilt,
    size: size * scale,
    opacity: 1 - ease((pull - 0.42) / 0.5),
    fold,
  };
}

function transfer(current, to, vx, vy) {
  const d = lengthAB(current, to),
    dx = to.x - current.x;
  const amount = clamp(abs(dx) / 570),
    bias = sqrt(amount);
  const dir = dx < 0 ? -1 : 1;
  const tap = lengthAB(current.pin, to) < 1.2 && d < to.drop + 12 && abs(dx) < 10;
  const fire = tap ? 0 : 0.115 + 0.165 * bias,
    travel = tap ? 0.01 : 0.29 + 0.39 * bias;
  return {
    start: current,
    old: current.pin,
    to,
    vx: limit(vx, -820, 820),
    vy: limit(vy, -420, 420),
    fire,
    travel,
    dir,
    amount,
    tap,
    age: 0,
    end: fire + travel + 0.79,
  };
}
function swinging(c, t) {
  const { start, old, to, dir, age, fire, travel, amount, tap } = c;
  const p = hanging(to, t);
  const unfold = ease(age / 0.18);
  p.size = mix(start.size, to.size, unfold);
  p.fold = (start.fold || 0) * (1 - unfold);
  p.opacity = mix(start.opacity ?? 1, 1, unfold);
  const h = tap ? 1 : clamp(age / fire),
    u = clamp((age - fire) / travel);
  const coast = max(0, age - fire - travel);
  const phase = ease(u),
    drift = 0.057 * (1 - exp(-age / 0.057));
  const lift = sin(pi * u),
    d = abs(to.x - start.x);
  const tail = (1 - ease((coast - 0.49) / 0.3)) * exp(-6.4 * coast);
  const v = min(d * 2.2, 129 + amount * 158);
  const wave = sin(coast * 13.6) * tail;
  const snap = tap ? sin(age * 15) * exp(-age * 5.6) * (1 - ease((age - 0.5) / 0.24)) : 0;
  if (tap) {
    const k = ease(age / 0.18);
    p.y = mix(start.y, p.y, k) + 14 * snap * to.size;
    p.x = mix(start.x, p.x, k);
    p.angle = mix(start.angle, p.angle, k) - 10 * snap;
    p.kick = abs(snap);
    p.flare = clamp(age / 0.34);
    return p;
  }
  // The first web remains attached until the second one catches. Preserve
  // momentum through a re-click, then progressively shorten the new thread.
  const recoil = (2 + 5.6 * amount) * ease(h) * dir;
  const ax = start.x + c.vx * drift - recoil;
  const ay = start.y + c.vy * drift + 2.2 * ease(h);
  const arc = (15 + sqrt(amount) * 65) * to.room;
  p.x = mix(ax, p.x, phase) - dir * v * travel * u * u * (1 - u) + ((dir * v) / 13.6) * wave;
  p.y = mix(ay, p.y, phase) + arc * lift * lift + 3.8 * tail * sin(coast * 26);
  const margin = 18 * to.size + 3;
  p.x = limit(p.x, margin, to.width - margin);
  p.y = limit(p.y, 18, pinFloor(to, start));
  const reach = sin(pi * ease(h) * 0.5) * (1 - ease(u / 0.68));
  p.angle = mix(start.angle, p.angle, phase) + dir * ((18 + amount * 35) * lift - 13 * wave + 8.5 * reach);
  p.look = mix(mix(start.look, dir * 1.45, ease(h)), p.look, ease((u - 0.55) / 0.45));
  p.kick = mix(start.kick, 0, ease(age / 0.15)) + lift + 0.39 * abs(wave);
  p.grip = mix(start.grip, dir * reach, ease(h * 1.8));
  p.dir = dir;
  p.reach = reach;
  p.progress = ease(h);
  p.cut = ease((age - fire) / 0.125);
  p.load = lift;
  p.old = old;
  p.pin = h < 1 ? old : to;
  p.target = to;
  p.taut = age < fire ? 0 : sin((age - fire) * 40) * exp(-(age - fire) * 14) * (1 - ease(u));
  p.flare = clamp((age - fire) / 0.35);
  return p;
}
function pinFloor(to, start) {
  return max(start.y, to.y + to.drop) + 97 * to.room;
}
function bodyPoint(p, x, y) {
  const a = p.angle * rad;
  return { x: p.x + p.size * (cos(a) * x - sin(a) * y), y: p.y + p.size * (sin(a) * x + cos(a) * y) };
}
function drawWeb(p, tag, end) {
  const group = (props) => tag("g", props),
    close = () => end("g");
  const el = (type, props) => {
    tag(type, props);
    end(type);
  };
  const box = (x, y, w, h, fill, opacity = 1) =>
    el("rect", { x: fix(x), y: fix(y), width: fix(w), height: fix(h), fill, opacity: fix(opacity) });
  const path = (d, fill, props = {}) => el("path", { d, fill, ...props });
  const { t, angle, size, kick, grip, dir, reach, progress, load, cut, old, flare, fold = 0 } = p;
  const anchor = p.target || p.pin;
  const harness = bodyPoint(p, 0, -11.4);
  const hand = bodyPoint(p, dir * (13.2 + 2.3 * reach), -0.7 - 3.2 * reach);
  const origin = between(harness, hand, reach);
  const tip = between(origin, anchor, progress);
  const arc = 4 * progress * (1 - progress);
  const stretch = lengthAB(origin, anchor);
  tip.y += min(38, 0.14 * stretch) * arc;
  const light = "#e1f3ff",
    ice = "#92d8ff";
  // A fine split web, with a tiny fan of silk at the contact point.
  function strand(a, b, slack, opacity) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      span = Math.hypot(dx, dy);
    const width = limit(span * 0.062, 1, 5),
      k = slack;
    const d =
      "M" +
      point(a) +
      " C" +
      nums(
        a.x + dx * 0.34 + dy * k * 0.06,
        a.y + dy * 0.34 + k * width * 1.38,
        a.x + dx * 0.68 - dy * k * 0.042,
        a.y + dy * 0.68 - k * width * 0.64,
        b.x,
        b.y,
      );
    group({ opacity: fix(opacity), "stroke-linecap": "round" });
    path(d, "none", { stroke: "#438bd5", "stroke-width": 3.9, opacity: 0.21 });
    path(d, "none", { stroke: light, "stroke-width": 1.35, "data-thread": "silk" });
    const l = max(0.1, span),
      sx = dx / l,
      sy = dy / l;
    const knot = min(span * 0.26, 9);
    path(
      "M" +
        nums(b.x - sy * knot * 0.53, b.y + sx * knot * 0.53) +
        " L" +
        nums(b.x - sx * knot, b.y - sy * knot) +
        " L" +
        nums(b.x + sy * knot * 0.53, b.y - sx * knot * 0.53),
      "none",
      { stroke: ice, "stroke-width": 1.02, opacity: 0.85 },
    );
    el("circle", { cx: fix(b.x), cy: fix(b.y), r: 2.05, fill: "#87c4ff" });
    close();
  }
  group({ opacity: fix(p.opacity ?? 1) });
  const former = between(old, harness, cut);
  strand(harness, former, cut * 4, 1 - cut);
  strand(origin, tip, (1 - progress) * 3 + 4.7 * arc + 2.63 * p.taut + 0.36 * load, ease(progress * 10));
  const spark = ease(12 * flare) * (1 - ease(1.08 * flare));
  group({ opacity: fix(spark), transform: tr(anchor.x, anchor.y) });
  el("circle", {
    cx: 0,
    cy: 0,
    r: fix(4 + 15 * ease(flare)),
    stroke: "#87beff",
    fill: "none",
    opacity: 0.66,
    "stroke-width": 1.45,
  });
  for (let i = 0; i < 5; i++) {
    const a = 0.29 + i * 0.642,
      r = 8 + (i % 2 ? 13 : 19) * ease(flare);
    box(r * cos(a) - 1.38, r * sin(a) - 1.38, 2.76, 2.76, i % 2 ? "#ffd581" : "#86d5ff");
  }
  close();
  // Clawd hangs by its feet. Keep the same rectangular coral face and a
  // separate lilac silk harness, articulated side legs and a small bright clasp.
  const sway = 0.31 * sin(t * 4.4),
    blink = 1 - 0.9 * max(bell(((t + 0.7) % 3.28) - 1.83, 0.045), bell((t % 6.56) - 4.64, 0.052));
  group({ "data-sprite": "silk-clawd", transform: tr(p.x, p.y) + " " + rot(angle) + " " + zoom(size, size) });
  for (const side of [-1, 1]) {
    const sideGrip = max(0, side * grip);
    const foot = -10.5 + 0.45 * sin(t * 4 + side) + 2.8 * kick;
    // Hind feet grip the web and the outer pair kick during the swing.
    path("M0 -11.4L" + nums(side * 4.4, -8.25) + "M0 -11.4L" + nums(side * 7, foot), "none", {
      stroke: light,
      "stroke-width": 0.76,
      opacity: 0.86,
      "data-thread": "silk",
    });
    box(side * 4 - 1.07, -9, 2.14, 4.7, "#de775d");
    box(side * 7.8 - 1.04, foot, 2.08, 6, "#f29472");
    group({ transform: zoom(side, 1) });
    // Pull both pairs tight against the body as the harness rises.
    const tuck = fold ? " " + zoom(1 - 0.48 * fold, 1 - 0.21 * fold) : "";
    group({ transform: tr(8 - fold, -2.9) + " " + rot(10 * sway - 17 * kick + 32 * fold) + tuck });
    path("M0 0H3V-2H5V-4H8V0H6V-1H5V1H3V2H0Z", "#8276ed");
    box(6, -4, 2, 1.55, "#adbcff");
    close();
    group({ transform: tr(8 - fold, 2) + " " + rot(-8 * sway - 16 * kick - 30 * fold) + tuck });
    path("M0 0H4V2H6V4H8V7H6V5H4V3H0Z", "#786fde");
    box(6, 6, 2, 1.56, "#a1c8ff");
    close();
    const handX = 13.2 + sideGrip * 2.3 - 2.8 * fold,
      handY = -0.7 - 3.2 * sideGrip - 2 * fold;
    path(
      "M8 -.7H" +
        fix(handX - 1.2) +
        "V" +
        fix(handY - 1.1) +
        "H" +
        fix(handX + 1.03) +
        "V" +
        fix(handY + 1.17) +
        "H" +
        fix(handX - 0.88) +
        "V1.55H8Z",
      "#e88466",
    );
    box(handX - 0.85, handY - 0.88, 2.04, 2.04, "#ffab86");
    close();
  }
  box(-10, -6, 20, 12, "#ea8c6e");
  box(-10, -6, 1, 12, "#d57056");
  box(-9, 5.04, 19, 0.96, "#f9a180");
  box(-10, -6, 20, 1.7, "#574ab1");
  box(-10, -5.94, 20, 0.59, "#a59bff");
  path("M-2 -6.05H2V-4H1V-3H-1V-4H-2Z", "#413574");
  box(-0.82, -5.83, 1.64, 1.72, "#bff5ff");
  for (const side of [-1, 1]) {
    box(side * 5.1 - 1.02 + p.look, 0.88 - 1.94 * blink, 2.04, 3.88 * blink, "#261b25");
    box(side * 7.48 - 1.04, -1.23, 2.08, 0.91, "#f77565", 0.85);
  }
  close();
  close();
}

// Anchor in the sticky header's coordinate space, independent of page scroll.
export function mountClawdSwing(header, svg) {
  const logo = header.querySelector(".brand");
  const nav = header.querySelector("nav");
  const menu = header.querySelector(".menu-toggle");
  let selected = logo;

  function mountPoint() {
    const bounds = header.getBoundingClientRect();
    const { width } = bounds;
    const height = window.innerHeight;
    const r = selected.getBoundingClientRect();
    const dotRadius = selected === logo ? parseFloat(getComputedStyle(logo, "::after").width) / 2 : 0;
    const inNav = nav.contains(selected);
    const mobile = menu.offsetWidth > 0;
    // Attach the silk just below the icon, inside the larger touch target.
    const menuInset = selected === menu ? r.height / 2 - 10 : 0;
    const compact = bounds.height < 65;
    let size = limit(width / 765, 1.48, 1.84);
    let drop = limit(height * 0.074, 39, inNav && width < 1060 ? 39 : 57);
    if (mobile) {
      size = compact ? 1.12 : 1.28;
      drop = selected === menu ? (compact ? 27 : 37) : compact ? 24 : 35;
    } else if (compact) {
      size = 1.12;
      drop = inNav ? 20 : 27;
    }
    return {
      x: (dotRadius ? r.right - dotRadius : r.left + r.width / 2) - bounds.left,
      y: r.bottom - bounds.top - dotRadius - menuInset + (inNav ? 5 : 0),
      size,
      drop: drop + menuInset,
      width,
      room: limit((height - 270) / 430, 0.29, 1),
    };
  }

  let anchor = mountPoint();
  let time = 0,
    previous = null,
    raf = null;
  let active = null,
    playing = false;
  let atHeading = true;
  let menuOpen = false;
  let pull = 0, pullSpeed = 0;
  let displayed = hanging(anchor, time);
  let vx = 0,
    vy = 0;
  const render = mountDiffSvg(svg, "", drawWeb, displayed);

  function paint(frame, dt = 0) {
    vx = dt ? (frame.x - displayed.x) / dt : 0;
    vy = dt ? (frame.y - displayed.y) / dt : 0;
    displayed = frame;
    render(frame);
  }

  function restingPose() {
    const frame = hanging(anchor, time);
    return pull ? retract(frame, pull) : frame;
  }

  function shouldHide() {
    return !atHeading && !active && !menuOpen;
  }

  function finish() {
    selected.classList.remove("clawd-catch");
    header.classList.remove("clawd-casting");
    active = null;
  }

  function cast(event) {
    const target = event.target.closest('a[href^="#"]');
    if (!target || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    // Mobile links disappear on selection. Only the logo and menu stay mounted on screen.
    if (menu.offsetWidth && (target !== logo || selected === menu)) return;
    swingTo(target);
  }

  function swingTo(target) {
    const samePin = target === selected;
    finish();
    selected = target;
    anchor = mountPoint();
    // A hidden character can descend directly from the new pin. If it is
    // still visible, hand the actual drawn pose to the swing without a jump.
    if (!playing || pull >= 0.92 || (pull && samePin)) {
      pullSpeed = 0;
      paint(restingPose());
      sync();
      return;
    }
    active = transfer(displayed, anchor, pull ? 0 : vx, pull ? 0 : vy);
    pull = pullSpeed = 0;
    header.classList.add("clawd-casting");
    sync();
  }

  function align() {
    // A breakpoint change can remove the current anchor from the layout.
    if ((menu.offsetWidth && selected !== menu && selected !== logo) || !selected.offsetWidth) {
      finish();
      selected = logo;
    }
    const next = mountPoint();
    if (
      lengthAB(next, anchor) < 0.03 &&
      next.size === anchor.size &&
      next.width === anchor.width &&
      next.drop === anchor.drop
    )
      return;
    anchor = next;
    finish();
    paint(restingPose());
    sync();
  }

  function tick(now) {
    const dt = previous === null ? 0 : limit((now - previous) / 1000, 0, 0.065);
    previous = now;
    time += dt;
    if (active) {
      const before = active.age;
      active.age += dt;
      if ((before < active.fire && active.age >= active.fire) || (active.tap && before === 0 && dt > 0)) {
        selected.classList.add("clawd-catch");
        playSilkCatch();
      }
      const landed = active.age >= active.fire + active.travel + 0.22;
      if (active.age >= active.end || (landed && !atHeading && !menuOpen)) finish();
    }
    const hiding = shouldHide();
    if (pull > 0 || hiding) {
      const speed = hiding ? 3.4 : -2.65;
      pullSpeed = mix(pullSpeed, speed, 1 - exp(-dt * 32));
      pull = clamp(pull + pullSpeed * dt);
      if (pull === 0 || pull === 1) pullSpeed = 0;
    }
    paint(active ? swinging(active, time) : restingPose(), dt);
    if (pull < 1 || !hiding) raf = requestAnimationFrame(tick);
    else sync();
  }

  function sync() {
    const hiding = shouldHide();
    if (!playing) {
      pullSpeed = 0;
      pull = hiding ? 1 : 0;
      paint(restingPose());
    }
    const tucked = hiding && pull === 1;
    svg.toggleAttribute("data-tucked", tucked);
    if (tucked && selected === menu) {
      selected = logo;
      anchor = mountPoint();
      paint(restingPose());
    }
    if (playing && !document.hidden && !tucked) {
      if (raf === null) raf = requestAnimationFrame(tick);
    } else {
      if (raf !== null) cancelAnimationFrame(raf);
      previous = null;
      raf = null;
    }
  }

  const observer = new ResizeObserver(align);
  observer.observe(header);
  observer.observe(menu);
  header.querySelectorAll("a").forEach((link) => observer.observe(link));
  header.addEventListener("click", cast);
  window.addEventListener("resize", align);
  document.addEventListener("visibilitychange", sync);

  return {
    setMenuOpen(open) {
      menuOpen = open && menu.offsetWidth > 0;
      if (menuOpen) swingTo(menu);
      else if (selected === menu) {
        // Dismissing the menu while reading should retract in place.
        if (!atHeading && !active) sync();
        else swingTo(logo);
      }
    },
    setAtHeading(value) {
      if (atHeading === value) return;
      atHeading = value;
      sync();
    },
    setPlaying(value) {
      playing = value;
      if (!playing) finish();
      sync();
    },
    destroy() {
      if (raf !== null) cancelAnimationFrame(raf);
      observer.disconnect();
      header.removeEventListener("click", cast);
      window.removeEventListener("resize", align);
      document.removeEventListener("visibilitychange", sync);
      finish();
    },
  };
}
