// Seconds and portrait-space pixels. A negative launch time means staying
// seated on the shoulder. Smooth Hermite curves and layered organic breathing
// give the miniature 3D Spider-Man fluid, human-like posture and gestures.
export const launchDuration = 1.25;
const radians = Math.PI / 180;
const { cos, sin, exp, max, min } = Math;

export const mix = (a, b, t) => a + (b - a) * t;
export const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
export const add = ([x, y], [u, v]) => [x + u, y + v];
export const turn = ([x, y], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];

export function ease(a, b, t) {
  const p = max(0, min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}

const pulse = (t, at, width) => exp(-(((t - at) / width) ** 2));

// Smooth bell window [a -> b] rising in `inDur` and falling out over `outDur`.
function windowBell(t, start, peakStart, peakEnd, end) {
  return ease(start, peakStart, t) * (1 - ease(peakEnd, end, t));
}

// Hermite tangents carry velocity cleanly through intermediate poses, avoiding
// robotic stops between consecutive keyframes.
function curve(...keys) {
  const slopes = keys.map(([t, y], i) => (i ? (y - keys[i - 1][1]) / (t - keys[i - 1][0]) : 0));
  const v = slopes.map((a, i) => {
    const b = slopes[i + 1] || 0;
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  });
  return (time) => {
    for (let i = 1; i < keys.length; i++) {
      const [end, y] = keys[i];
      if (time > end) continue;
      const [start, x] = keys[i - 1];
      const u = max(0, (time - start) / (end - start));
      return mix(x, y, u * u * (3 - 2 * u)) + (end - start) * u * (1 - u) * ((1 - u) * v[i - 1] - u * v[i]);
    }
    return keys[keys.length - 1][1];
  };
}

const swingX = curve([0, 3], [0.61, 98], [1.02, 23], [1.21, -5], [1.54, 0]);
const swingY = curve([0, -753], [0.49, -464], [0.8, -166], [1.08, -33], [1.2, 3], [1.36, -1.2], [1.65, 0]);
const bank = curve([0, -28], [0.66, -13], [0.98, 5], [1.27, -7], [1.54, 1], [1.9, 0]);
const headTilt = curve([0, -26], [0.58, -17], [1.07, 7], [1.32, -11], [1.61, -2], [2.1, -6], [2.95, 0]);
const reach = curve([0, -86], [0.54, -111], [0.97, -124], [1.25, -103], [1.75, -38], [2.06, -47], [2.43, -44]);
const forearm = curve([0, -121], [0.56, -135], [0.97, -143], [1.34, -128], [1.84, -5], [2.1, -19], [2.47, -14]);
const legSweep = curve([0, 9], [0.53, 20], [0.87, 0], [1.23, -23], [1.59, 10], [1.94, -4], [2.42, 1.4], [2.95, 0]);
const trailing = curve([0, -14], [0.7, 14], [1.14, -10], [1.47, 6], [1.85, -3], [2.35, 0]);

function legs(t, launch, kick, sway, weightShift) {
  const lift = ease(0.4, 0.94, launch);
  const tuck = ease(0.64, 1.19, t);
  const rest = ease(1.23, 2.3, t);

  const kneeL = between([-13, 42], [-56, -2], ease(0.48, 1.15, t));
  const kneeR = between([52, -23], [-4, 16], tuck);
  kneeL[0] += trailing(t) * 0.72 + rest * weightShift * 1.4;
  kneeR[1] += 15 * pulse(t, 0.98, 0.17) - 3 * pulse(t, 1.24, 0.12) + rest * weightShift * 1.1;

  // Natural asynchronous dangling boot motion when seated
  const shinL = mix(24, -10, ease(0.61, 1.12, t)) + trailing(t) + rest * (sway * 1.15 - kick * 4.5);
  const shinR = mix(75, 3, ease(0.63, 1.17, t)) + legSweep(t) + rest * (kick * 19 - sway * 0.9);

  function leg(hip, knee, angle, yaw) {
    return { hip, knee, ankle: add(knee, turn([0, 55], -angle * radians)), yaw };
  }

  return [
    leg([-17, -4], between(kneeL, [-46, 20], lift), mix(shinL, 25, lift), mix(1, -0.95, ease(0.65, 1, t))),
    leg([17, 0], between(kneeR, [38, 37], lift), mix(shinR, -18, lift), mix(1, -0.89, ease(0.78, 1.19, t)) + 0.42 * lift),
  ];
}

export function shoulderPose(t, launch = -1, action = null) {
  const lift = ease(0.42, 1.23, launch);
  const coil = pulse(launch, 0.36, 0.14);
  const leap = ease(0.07, 0.57, launch);
  const settle = ease(1.26, 2.28, t) * (1 - leap);

  // Layered organic human breathing & subtle torso weight shift
  const breath = sin(1.62 * t - 2) + 0.24 * sin(2.94 * t + 0.3) + 0.11 * sin(0.71 * t);
  const weightShift = sin(0.48 * t + 0.7) * 0.75 + sin(0.91 * t) * 0.25;

  // Ambient 22-second natural human gesture timeline after arrival:
  // - Initial warm greeting wave (3.1s -> 5.4s)
  // - Curious glance + approving nod toward Mao Seavik (~7.4s -> 10.6s in loop)
  // - Playful iconic "Thwip!" hand gesture (~12.4s -> 15.8s in loop)
  // - Relaxed secondary hello wave (~18.2s -> 20.6s in loop)
  const loopT = t > 6.2 ? ((t - 6.2) % 22.0) : -1;
  const arrivalWave = windowBell(t, 3.1, 3.72, 4.58, 5.38);
  const ambientWave = loopT >= 0 ? windowBell(loopT, 18.0, 18.65, 19.65, 20.5) : 0;
  const ambientThwip = loopT >= 0 ? windowBell(loopT, 11.8, 12.5, 14.3, 15.2) : 0;
  const glanceAtSeavik = loopT >= 0
    ? windowBell(loopT, 2.2, 3.05, 5.1, 6.2)
    : pulse(t, 2.45, 0.45);
  const curiousLookOut = loopT >= 0 ? windowBell(loopT, 8.2, 9.0, 10.1, 11.0) : 0;

  // Interactive click-triggered human gestures (instant friendly wave or thwip salute)
  let clickWave = 0;
  let clickThwip = 0;
  let clickNod = 0;
  if (action && action.elapsed >= 0) {
    if (action.kind === "wave") {
      clickWave = windowBell(action.elapsed, 0.0, 0.42, 1.55, 2.25);
      clickNod = pulse(action.elapsed, 0.38, 0.18) - 0.55 * pulse(action.elapsed, 0.74, 0.2);
    } else if (action.kind === "thwip") {
      clickThwip = windowBell(action.elapsed, 0.0, 0.38, 1.65, 2.35);
      clickNod = pulse(action.elapsed, 0.55, 0.16);
    }
  }

  // Explicit user clicks cleanly override any running ambient gesture so Wave & Thwip never collide
  const userActive = max(clickWave, clickThwip);
  const ambientWeight = 1 - ease(0, 0.16, userActive);
  const launchThwip = launch >= 0 ? windowBell(launch, 0.06, 0.18, 0.3, 0.44) : 0;

  const hello = min(1, max(clickWave, max(arrivalWave, ambientWave) * ambientWeight)) * (1 - leap);
  const thwip = min(
    1,
    max(clickThwip, launchThwip, ambientThwip * ambientWeight * (1 - hello))
  ) * (1 - ease(0.38, 0.56, launch));
  const activeGesture = max(hello, thwip);

  // Expressive human head nods (on arrival, when looking at Seavik, and on tap)
  const nod =
    pulse(t, 3.18, 0.19) -
    0.58 * pulse(t, 3.55, 0.22) +
    (loopT >= 0 ? 0.85 * pulse(loopT, 3.65, 0.2) - 0.48 * pulse(loopT, 4.15, 0.22) : 0) +
    clickNod;

  // Natural relaxed boot kicks & subtle foot rhythm
  const kickCycle = t % 10.4;
  const kick =
    pulse(kickCycle, 2.9, 0.42) -
    0.45 * pulse(kickCycle, 3.45, 0.34) +
    0.52 * pulse(kickCycle, 7.6, 0.55) +
    0.25 * thwip * sin(t * 5.2);

  const hit = pulse(t, 1.26, 0.12);
  const seat = [swingX(t) + 84 * lift, swingY(t) - 765 * lift];

  // Spine lean responds naturally to breathing, gestures, glancing at Seavik, and weight shift
  const lean =
    radians *
    (bank(t) -
      2 +
      settle * (1.35 * breath + 1.2 * weightShift - glanceAtSeavik * 3.8 - hello * 3.6 + thwip * 2.8) +
      16 * leap);

  const chest = add(turn([0, -66], lean), [
    settle * (1.8 * weightShift - 1.5 * glanceAtSeavik),
    9 * hit - 3 * pulse(t, 1.54, 0.15) + 10 * coil + settle * (2.6 * breath + 3.8 * nod - 1.8 * thwip),
  ]);
  const joint = (x) => add(chest, turn([x, 1], lean));
  const head = add(chest, [
    lean * 41 - 3 - 4.2 * glanceAtSeavik + 2.2 * curiousLookOut + 1.4 * thwip,
    -84 + 8 * pulse(t, 1.31, 0.13) + 3.2 * nod + 0.9 * breath - 1.2 * activeGesture,
  ]);

  const [left, right] = legs(t, launch, kick, 1.85 * sin(1.92 * t) + 1.4 * sin(3.07 * t), weightShift);

  // Left arm (inner hand): rests naturally on knee with subtle breathing & weight transfer
  const brace = ease(0.71, 1.24, t) * (1 - ease(0.22, 0.72, launch));
  const shoulderL = joint(-29);
  const freeHand = between(
    add(shoulderL, [-69, 15 + 18 * sin(t * 4)]),
    add(left.knee, [2 + 1.5 * weightShift, -13 - 1.2 * thwip]),
    brace
  );
  const dx = freeHand[0] - shoulderL[0];
  const dy = freeHand[1] - shoulderL[1];
  const distance = Math.hypot(dx, dy);
  const bend = (Math.sqrt(max(0, 38 ** 2 - (distance / 2) ** 2)) / max(1e-4, distance)) * ease(76, 64, distance);
  const freeElbow = add(between(shoulderL, freeHand, 0.55), [-dy * bend, dx * bend]);

  // Right arm (expressive gesture hand):
  // Smoothly blends between: seated lapel rest -> warm natural human wave -> iconic "Thwip!" pose -> web-swing reach
  const grasp = 1 - ease(1.09, 1.24, t) + ease(0.34, 0.51, launch);
  const waveClock = clickWave > 0.01 && action ? action.elapsed : t;
  const waveOsc = (delay) => sin((waveClock - 0.35 - delay) * 9.2);
  const thwipFlick = thwip * sin(t * 7.5) * 0.65;

  const baseUpper = reach(t);
  const baseLower = forearm(t);

  // Arm angles for Wave (elbow lifts, forearm flows with organic wrist lag)
  const waveUpper = -70 + 4.5 * waveOsc(0);
  const waveLower = -146 + 13 * waveOsc(0.07);
  const wavePalm = -152 + 24 * waveOsc(0.14);

  // Arm angles for Thwip (confident forearm raised outward, palm tilted forward showing iconic hand sign)
  const thwipUpper = -54 + 3 * thwipFlick;
  const thwipLower = -104 + 6 * thwipFlick;
  const thwipPalm = -72 + 11 * thwipFlick;

  let upperDeg = mix(baseUpper, waveUpper, hello);
  upperDeg = mix(upperDeg, thwipUpper, thwip);
  upperDeg = mix(upperDeg, -114, leap);

  let lowerDeg = mix(baseLower, waveLower, hello);
  lowerDeg = mix(lowerDeg, thwipLower, thwip);
  lowerDeg = mix(lowerDeg, -134, ease(0.11, 0.6, launch));

  const shoulderR = joint(29);
  const elbow = add(shoulderR, turn([0, 44], upperDeg * radians));
  const lifted = add(elbow, turn([0, 42], lowerDeg * radians));

  const plant =
    ease(1.72, 1.87, t) *
    (1 - ease(0, 0.22, activeGesture)) *
    (1 - ease(0, 0.24, leap));
  const wrist = between(lifted, [67 + 1.2 * weightShift, 6], plant);

  let palmDeg = -137 + 132 * ease(1.36, 1.94, t);
  palmDeg = mix(palmDeg, wavePalm, hello);
  palmDeg = mix(palmDeg, thwipPalm, thwip);
  palmDeg = mix(palmDeg, -145, ease(0.15, 0.62, launch));

  // Natural micro-saccades & expressive Spider-Man lens squints (feels genuinely alive!)
  const blinkT = t % 6.7;
  const microSquint =
    0.55 * pulse(t, 1.25, 0.083) +
    0.44 * pulse(blinkT, 2.4, 0.075) +
    0.34 * pulse(blinkT, 5.1, 0.085) +
    0.38 * hello * pulse(waveClock % 1.4, 0.55, 0.28) +
    0.52 * thwip +
    0.4 * glanceAtSeavik * pulse(loopT >= 0 ? loopT : 0, 3.9, 0.45) +
    0.24 * coil;

  return {
    seat,
    chest,
    lean,
    left,
    right,
    head,
    breath,
    tilt:
      radians *
      (headTilt(t) +
        settle *
          (-3.2 +
            2.4 * breath +
            11.5 * hello -
            7.5 * thwip -
            5.5 * glanceAtSeavik +
            4.2 * curiousLookOut +
            1.4 * sin(2.35 * t)) +
        17 * leap),
    yaw:
      0.06 +
      0.16 * (1 - ease(0.7, 1.26, t)) -
      0.48 * glanceAtSeavik +
      0.24 * curiousLookOut +
      0.14 * thwip +
      0.065 * settle * sin(1.28 * t) +
      0.29 * leap,
    pitch:
      0.19 * (1 - ease(1.28, 1.56, t)) -
      0.28 * glanceAtSeavik -
      0.08 * hello +
      0.06 * thwip +
      0.17 * nod -
      0.33 * leap +
      0.038 * breath,
    squint: min(0.86, microSquint),
    free: {
      shoulder: shoulderL,
      elbow: freeElbow,
      wrist: freeHand,
      angle: radians * mix(70, -12, brace),
      grip: 0.48 * brace,
      wave: 0,
      thwip: 0,
    },
    outer: {
      shoulder: shoulderR,
      elbow,
      wrist,
      angle: radians * palmDeg,
      grip: max(0, (grasp + 0.46 * plant) * (1 - activeGesture)),
      wave: hello,
      thwip,
    },
    web: launch >= 0 ? ease(0.24, 0.44, launch) : 1 - ease(1.13, 1.5, t),
    isLaunching: launch >= 0,
    slack: pulse(t, 1.26, 0.1),
  };
}
