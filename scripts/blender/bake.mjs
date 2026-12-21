// Bake the authored FK and IK poses as ordinary glTF quaternion channels.
// Preserve Blender's binary geometry, embedded PBR images and inverse binds.
import fs from "node:fs";
import { Quaternion, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Rig, rotation } from "../../lib/character/Rig.js";
import { loopPlacement } from "./studio.mjs";
import { studioWidth } from "../../lib/character/Framing.js";

const [input, output, preview] = process.argv.slice(2);
const data = fs.readFileSync(input);
const jsonSize = data.readUInt32LE(12);
const gltf = JSON.parse(data.subarray(20, 20 + jsonSize).toString());
const bytes = [data.subarray(28 + jsonSize)];
const rigOnly = structuredClone(gltf);
delete rigOnly.materials;
for (const mesh of rigOnly.meshes) for (const part of mesh.primitives) delete part.material;
rigOnly.buffers[0].uri = "data:application/octet-stream;base64," + bytes[0].toString("base64");
globalThis.ProgressEvent ??= class {};
const model = await new GLTFLoader().parseAsync(JSON.stringify(rigOnly), "");
const rig = new Rig(model.scene);
const { sin, PI } = Math;
const V = (x, y, z) => new Vector3(x, y, z);
const ease = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t));
const hold = (t, rise = 0.24, fall = 0.72) => ease(t / rise) * ease((1 - t) / (1 - fall));
const sides = [
  ["_L", 1],
  ["_R", -1],
];
const { bones, local, names } = rig;

function fingers(side, s, curl, spread, point = false) {
  ["Index", "Middle", "Ring", "Pinky", "Thumb"].forEach((name, i) => {
    const bent = point && i === 0 ? 0.035 : curl;
    const thumb = i === 4;
    const amount = thumb ? bent * 0.62 : bent * (0.91 + i * 0.055);
    for (let j = 0; j < 3; j++) {
      const fan = thumb ? s * (0.21 - amount * 0.8) : s * (1.5 - i) * spread;
      rig.offset(
        name + "_0" + (j + 1) + side,
        [1.12, 1.38, 0.91][j] * amount,
        thumb ? s * 0.31 : 0,
        j === 0 ? fan : 0,
      );
    }
  });
}

function pose({
  lean = 0.105,
  yaw = -0.31,
  tilt = -0.052,
  turn = 0.112,
  roll = 0,
  head = 0,
  pitch = 0.03,
  breath = 0,
  adjust = 0,
  legs = "sit",
  arms = "sit",
  kick = 0,
  reach = 0,
  phase = 0,
  wave = 0,
  sign = 0,
  hand = 0,
  shift = 0,
  curl = 0,
} = {}) {
  for (const name of names) bones[name].quaternion.copy(local[name]);
  rig.offset("Pelvis", 0, yaw, roll);
  for (const [name, w] of [
    ["Spine_01", 0.16],
    ["Spine_02", 0.17],
    ["Spine_03", 0.19],
    ["Chest", 0.23],
    ["UpperChest", 0.25],
  ]) {
    rig.offset(name, (lean - breath * 0.032) * w, turn * w, (tilt + shift) * w);
  }
  rig.offset("Neck", -lean * 0.33 + pitch * 0.35, head * 0.31, -tilt * 0.3);
  rig.offset("Head", -lean * 0.46 + pitch * 0.65, head * 0.69, -tilt * 0.44 - shift * 0.6);
  const hip = rig.position("Pelvis");
  for (const [side, s] of sides) {
    const left = s === 1;
    const lift = arms === "web" ? -0.185 :
      (left ? (arms === "sit" ? -0.173 + wave * 0.333 + sign * 0.283 : reach * 0.29) : adjust * 0.13) +
      breath * 0.029;
    rig.offset("Clavicle" + side, 0, -s * 0.12, s * lift);
    let a, b, foot;
    const ang = yaw + s * 0.24;
    if (legs === "tuck") {
      // Pull the boots together, keeping the kneecaps outside the elbows.
      rig.solve(
        side,
        true,
        hip.clone().add(V(0.103 * s, -0.243 - s * (0.005 + 0.01 * sin(2 * PI * phase)), 0.213)),
        V(s * 1.43, 0.56, 0.82),
        1,
        rotation(0.68 + 0.046 * sin(2 * PI * phase + s), s * 0.02, -s * 0.25),
      );
      rig.offset("ThighTwist" + side, 0, s * 0.14, 0);
      continue;
    } else if (legs === "sit") {
      a = rotation(left ? -1.39 : -1.61, ang);
      b = rotation((left ? 0.24 : -0.025) + kick * (left ? -0.34 : 0.18), ang);
      foot = rotation((left ? 0.64 : 0.38) - kick * 0.14, ang + 0.09 * s, 0.04 * s);
    } else if (legs === "land" || legs === "deep") {
      const crouch = legs === "deep";
      const x = s * (crouch ? 0.192 : 0.17);
      rig.solve(
        side,
        true,
        hip.clone().add(V(x, -(crouch ? 0.291 : 0.581) - 0.34 * x, 0.085)),
        V(s * 0.44, 0, 1),
        1,
        rotation(0, s * 0.23, -0.24),
      );
      rig.offset("ThighTwist" + side, 0, s * 0.09, 0);
      continue;
    } else {
      const trailing = legs === "swing";
      const run = legs === "run";
      a = rotation(
        trailing ? (left ? -0.62 : 0.14) + phase * 0.24 : run ? -s * 0.93 : 0,
        yaw + s * 0.105,
        s * 0.035,
      );
      b = rotation(
        trailing ? (left ? 0.85 : 1.29) + phase * 0.22 : run ? 1.08 - s * 0.73 : 0,
        yaw + s * 0.12,
        s * 0.035,
      );
      foot = rotation(trailing ? 1.02 + phase * 0.14 : run ? 0.74 - s * 0.6 : 0, yaw + s * 0.16);
    }
    rig.orient("Thigh" + side, a);
    rig.orient("Shin" + side, b);
    rig.orient("Foot" + side, foot);
    rig.deform(side, true);
    rig.offset("ThighTwist" + side, 0, -s * 0.075, 0);
    rig.offset("Toe" + side, kick * 0.08, 0, 0);
  }

  for (const [side, s] of sides) {
    const left = s === 1;
    const pole = V(s * 0.72, -0.23, -1);
    let bend = 0.23 + curl,
      spread = 0.055;
    if (arms === "web") {
      // Target the palm rather than the wrist. Stack the second fist above
      // the first to keep both hands on the same strand.
      const wrist = rotation(-0.31, 0, -s * 1.43, "ZXY");
      const grip = hip.clone().add(V(0, left ? 0.09 : -0.04, left ? 0.366 : 0.351));
      rig.solve(
        side,
        false,
        grip.sub(V(0, -0.094, -0.026).applyQuaternion(wrist)),
        V(s * 0.68, 0.31, 0.15),
        1,
        wrist,
      );
      bend = 0.94;
      spread = 0.012;
    } else if (arms === "sit" && !left) {
      const knee = rig.position("Shin_R");
      rig.solve(side, false, knee.add(V(0.012, 0.098, -0.081)), pole, 1, rotation(-1.36, -0.34, -0.15));
      bend = 0.32;
    } else if (left && (wave || sign || arms === "hang" || arms === "raise")) {
      const greeting = wave > 0,
        salute = sign > 0;
      const swing = sin(phase * PI * 4);
      const z = greeting ? 1.13 + 0.08 * swing : salute ? 0.78 : 2.56 + 0.06 * phase;
      const fore = greeting ? 2.97 + 0.22 * sin(phase * PI * 4 - 0.57) : salute ? 2.48 : 2.95;
      rig.orient("UpperArm_L", rotation(-0.19, -0.21, z, "ZXY"));
      rig.orient("Forearm_L", rotation(-0.22, 0.13, fore, "ZXY"));
      rig.orient(
        "Hand_L",
        rotation(-0.07, 0.04, fore + (greeting ? 0.23 * sin(phase * PI * 4 - 1.2) : 0.015), "ZXY"),
      );
      bend = greeting ? 0.048 : salute ? 0.87 : 0.92;
      spread = greeting ? 0.146 : 0.023;
    } else if (arms === "sit") {
      rig.solve(side, false, hip.clone().add(V(0.234, -0.106, 0.079)), pole, 1, rotation(-1.12, 0.15, 0.015));
      bend = 0.16;
    } else if (arms === "raise" || arms === "run" || arms === "stand") {
      const z = s * (arms === "raise" ? 2.62 : 0.086);
      const x = arms === "run" ? 0.79 * s : 0;
      rig.orient("UpperArm" + side, rotation(x, 0, z));
      rig.orient(
        "Forearm" + side,
        rotation(x - (arms === "raise" ? 0.02 : arms === "run" ? 1.22 : 0.12), 0, z),
      );
      rig.orient("Hand" + side, rotation(x - (arms === "run" ? 1.27 : 0.09), 0, z));
    } else {
      const wide = arms === "balance" || arms === "hang";
      rig.solve(
        side,
        false,
        hip
          .clone()
          .add(
            V(
              s * (wide ? (left ? 0.645 : 0.485) : 0.485),
              wide ? (left ? 0.33 : 0.21) + phase * 0.086 : 0.092,
              wide ? (left ? 0.21 : 0.34) : 0.37,
            ),
          ),
        pole,
        1,
        rotation(-0.82, 0.04, s * (wide ? 0.75 : 0.38)),
      );
    }
    rig.deform(side, false);
    rig.offset("UpperArmTwist" + side, 0, s * (0.08 + hand * 0.12), 0);
    fingers(side, s, bend, spread, left && !!sign);
  }
  return names.map((n) => bones[n].quaternion.clone());
}

const sit = pose();
const upright = { lean: 0, turn: 0, tilt: 0, yaw: 0, arms: "stand", legs: "stand" };
const push = pose({ lean: 0.37, tilt: -0.11, pitch: 0.28, kick: -0.21 });
const hang = (phase) =>
  pose({
    legs: "swing",
    arms: "hang",
    lean: -0.13 + phase * 0.15,
    tilt: 0.22 - phase * 0.23,
    reach: 1,
    phase,
    head: -0.21,
    pitch: 0.32,
    yaw: -0.43,
  });
const float = pose({ legs: "land", arms: "balance", lean: 0.13, tilt: 0.14, phase: 0.4, pitch: 0.26 });
const ready = pose({ arms: "balance", legs: "land", lean: 0.24, tilt: 0.07, yaw: -0.17, pitch: 0.21 });
const impact = pose({ arms: "brace", legs: "deep", lean: 0.74, tilt: -0.064, yaw: -0.2, pitch: 0.39 });
const recover = pose({ arms: "brace", legs: "deep", lean: 0.34, tilt: 0.05, yaw: -0.21, pitch: 0.06 });
const sitDown = pose({ lean: 0.35, tilt: 0.06, yaw: -0.27, pitch: 0.2 });
const mix = (a, b, t) => a.map((q, i) => q.clone().slerp(b[i], t));
const between = (a, b) => (t) => mix(a, b, ease(t));
const seated = (fn) => (t) => pose(fn(hold(t), t));
function greet(salute) {
  return (t) => {
    const h = hold(t, 0.26, 0.69);
    const params = {
      wave: +!salute,
      sign: +salute,
      phase: t - 0.245,
      turn: salute ? -0.13 : 0.21,
      shift: salute ? 0.09 : 0.126,
      head: 0.14,
      pitch: 0.078 * sin(t * PI * 2),
      hand: h,
    };
    const start = pose({ shift: 0.08 * h, pitch: 0.03 + 0.15 * h, turn: 0.112 + (params.turn - 0.112) * h });
    const end = pose({ ...params, tilt: salute ? 0.015 : -0.15 });
    return names.map((n, i) => {
      const delay = n.startsWith("Hand") ? 0.06 : n.startsWith("Forearm") ? 0.031 : 0;
      const u = hold(t - delay, 0.275, 0.62);
      return start[i].slerp(end[i], u);
    });
  };
}

// Bake inversion into the pelvis so the GLB plays the pose independently.
// Curl the spine and turn in depth during the roll, opening the legs last.
const pelvis = names.indexOf("Pelvis");
const webPose = (t) =>
  pose({
    legs: "tuck",
    arms: "web",
    phase: t,
    yaw: 0,
    turn: 0.035 * sin(2 * PI * t),
    tilt: 0.043 * sin(2 * PI * t),
    lean: 0.172 + 0.036 * sin(PI * t) ** 2,
    head: -0.215 * sin(PI * t) ** 2,
    pitch: 0.04 + 0.078 * sin(2 * PI * t),
    breath: sin(2 * PI * t),
  });
function webHang(t) {
  const frame = webPose(t);
  frame[names.indexOf("Head")].premultiply(rotation(0, 0, 0.136 * sin(PI * t) ** 2));
  frame[pelvis].premultiply(rotation(0, 0, -PI));
  return frame;
}
const tuck = pose({ legs: "tuck", arms: "brace", lean: 0.62, yaw: -0.18, tilt: 0.03, pitch: 0.36 });
const release = webPose(1);
function flip(t) {
  const frame = mix(mix(release, tuck, ease(t / 0.5)), ready, ease((t - 0.37) / 0.63));
  const roll = ease(t);
  frame[pelvis].premultiply(rotation(-0.48 * sin(PI * roll), 0.52 * sin(PI * roll), -PI * (1 - roll), "ZXY"));
  return frame;
}

const webSmile = (t) => 0.54 * hold((t - 0.38) / 0.26, 0.42, 0.48);
const clips = {
  WebHang: [2.38, webHang],
  TuckedFlip: [0.68, flip],
  NeutralIdle: [2, (t) => pose({ ...upright, breath: sin(2 * PI * t) })],
  SeatedIdle: [3, () => sit],
  Breathing: [4.5, (t) => pose({ breath: sin(2 * PI * t), lean: 0.105 - 0.008 * sin(2 * PI * t) })],
  SeatedWeightShift: [3.4, seated((h) => ({ shift: -0.115 * h, turn: 0.11 - 0.15 * h, roll: 0.04 * h }))],
  LookLeft: [2.5, seated((h) => ({ head: -0.53 * h }))],
  LookRight: [2.6, seated((h) => ({ head: 0.67 * h }))],
  LookUp: [2, seated((h) => ({ pitch: 0.03 - 0.33 * h }))],
  LookDown: [2.2, seated((h) => ({ pitch: 0.03 + 0.37 * h }))],
  LookAtPortrait: [3.1, seated((h) => ({ head: -0.74 * h, pitch: 0.03 - 0.38 * h, turn: 0.112 - 0.12 * h }))],
  LookAtVisitor: [1.9, seated((h) => ({ head: 0.24 * h, lean: 0.105 - 0.056 * h }))],
  RelaxedLegSwing: [3.8, seated((h, t) => ({ kick: h * sin(3 * PI * t), shift: 0.026 * h }))],
  HandRestOnKnee: [2, seated((h) => ({ lean: 0.105 + 0.087 * h, hand: 0.84 * h, adjust: 0.36 * h }))],
  FriendlyWave: [2.25, greet(false)],
  ConfidentGesture: [2.08, greet(true)],
  HeadNod: [1.33, seated((h, t) => ({ pitch: 0.03 + 0.215 * h * sin(2 * PI * t) }))],
  ShoulderAdjustment: [2.3, seated((h) => ({ adjust: h, shift: -0.061 * h }))],
  PrepareJump: [0.36, between(sit, push)],
  JumpLaunch: [0.54, between(push, hang(0))],
  RopeSwing: [1.2, (t) => hang(ease(t))],
  MidAirBalance: [0.205, between(hang(1), float)],
  LandingPreparation: [0.115, between(float, ready)],
  SoftLanding: [0.24, between(ready, impact)],
  ImpactRecovery: [0.35, between(impact, recover)],
  TransitionToSit: [0.66, between(recover, sitDown)],
  ReturnToIdle: [0.86, between(sitDown, sit)],
  RunStride: [
    0.6,
    (t) => pose({ ...upright, arms: "run", legs: "run", lean: 0.23, turn: 0.23 * sin(t * 2 * PI) }),
  ],
  OverheadReach: [1.6, between(pose(upright), pose({ ...upright, arms: "raise" }))],
  CloseFists: [1.2, (t) => pose({ ...upright, curl: 0.73 * hold(t) })],
};

// Reuse constant channels (especially the finger chains) across actions.
const cache = new Map();
function accessor(values, type) {
  const a = new Float32Array(values);
  const id = type + Buffer.from(a.buffer).toString("base64");
  if (cache.has(id)) return cache.get(id);
  const offset = gltf.buffers[0].byteLength;
  const bufferView = gltf.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: a.byteLength }) - 1;
  bytes.push(Buffer.from(a.buffer));
  gltf.buffers[0].byteLength += a.byteLength;
  const acc = { bufferView, componentType: 5126, count: type === "SCALAR" ? a.length : a.length / 4, type };
  if (type === "SCALAR") {
    acc.min = [Math.min(...a)];
    acc.max = [Math.max(...a)];
  }
  const index = gltf.accessors.push(acc) - 1;
  cache.set(id, index);
  return index;
}

gltf.animations = Object.entries(clips).map(([name, [duration, sample]]) => {
  const steps = name === "SeatedIdle" ? 1 : Math.ceil((output.endsWith("-mobile.glb") ? 16 : 20) * duration);
  const times = Array.from({ length: steps + 1 }, (_, i) => (duration * i) / steps);
  const frames = times.map((_, i) => sample(i / steps));
  const channels = [],
    samplers = [];

  names.forEach((key, i) => {
    const track = frames.map((f) => f[i].normalize());
    for (let j = 1; j < track.length; j++) {
      if (track[j - 1].dot(track[j]) < 0) track[j].fromArray(track[j].toArray().map((x) => -x));
    }
    const fixed = track.every((q) => q.angleTo(track[0]) < 1e-5);
    const values = (fixed ? [track[0], track.at(-1)] : track).flatMap((q) => q.toArray());
    const sampler =
      samplers.push({
        input: accessor(fixed ? [0, duration] : times, "SCALAR"),
        output: accessor(values, "VEC4"),
        interpolation: "LINEAR",
      }) - 1;
    channels.push({
      sampler,
      target: { node: gltf.nodes.findIndex((n) => n.name === key), path: "rotation" },
    });
  });
  const expression = {
    WebHang: webSmile,
    FriendlyWave: (t) => 0.66 * hold(t, 0.34, 0.62),
    HeadNod: (t) => 0.56 * hold(t),
    SoftLanding: (t) => ease(t),
    ImpactRecovery: (t) => 1 - ease(t),
    LookAtVisitor: (t) => 0.42 * hold(t),
  }[name];
  // A single shape key controls the two lenses. Keep a zero channel on
  // other actions so crossfades and reduced motion restore the neutral face.
  const node = gltf.nodes.findIndex((n) => gltf.meshes[n.mesh]?.extras?.targetNames?.[0] === "Smile");
  if (node >= 0) {
    const sampler = samplers.push({
      input: accessor(expression ? times : [0, duration], "SCALAR"),
      output: accessor(expression ? times.map((t) => expression(t / duration)) : [0, 0], "SCALAR"),
      interpolation: "LINEAR",
    }) - 1;
    channels.push({ sampler, target: { node, path: "weights" } });
  }
  return { name, channels, samplers };
});

const json = Buffer.from(JSON.stringify(gltf));
const padded = Buffer.alloc((json.length + 3) & ~3, 32);
json.copy(padded);
const binary = Buffer.concat(bytes);
const header = (a) => Buffer.from(new Uint32Array(a).buffer);
fs.writeFileSync(
  output,
  Buffer.concat([
    header([0x46546c67, 2, 28 + padded.length + binary.length, padded.length, 0x4e4f534a]),
    padded,
    header([binary.length, 0x004e4942]),
    binary,
  ]),
);
console.log(gltf.animations.length, "clips baked to", output);

// Preserve the editable Blender armature. Transfer rest-relative world
// rotations so no glTF bone-roll convention is assumed by the authoring file.
if (preview) {
  const frames = Array.from({ length: 97 }, (_, i) => {
    const t = i / 96;
    const frame = webHang(t);
    names.forEach((name, j) => bones[name].quaternion.copy(frame[j]));
    const { rot, pos } = loopPlacement(t, rig.position("Pelvis"));
    const place = (v) => v.applyQuaternion(rot).add(pos).toArray();
    return {
      bones: Object.fromEntries(names.map((name) => [name, rig.world(name, new Quaternion()).toArray()])),
      position: pos.toArray(),
      rotation: rot.toArray(),
      hand: place(rig.grip(new Vector3())),
      head: place(rig.position("Head")),
      smile: webSmile(t),
    };
  });
  fs.writeFileSync(preview, JSON.stringify({ frames, studioWidth }));
}
