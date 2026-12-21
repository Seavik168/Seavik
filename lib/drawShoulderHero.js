import * as THREE from "three";
import { add, ease, mix, shoulderPose, turn } from "./shoulderMotion";

// Ortho framing keeps the seat anchored to the portrait jacket at any DPR,
// with 320px of feathered sky headroom above the portrait so web-swings never clip.
export const frame = { x: 798, y: -320, width: 456, height: 1084 };
const { PI, sin, cos, asin, max, min, sqrt } = Math;
const up = new THREE.Vector3(0, 1, 0);
const point = ([x, y], z) => new THREE.Vector3(x, -y, z);

const group = (parent) => {
  const node = new THREE.Group();
  parent.add(node);
  return node;
};

function makeCanvasTexture(width, height, paint, { srgb = true, repeat = [1, 1], anisotropy = 8 } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  paint(c, width, height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);
  map.anisotropy = anisotropy;
  return map;
}

// Convert a grayscale heightfield canvas into a crisp tangent-space normal map
// so studio key & rim lights catch every micro-weave fiber and raised web strand.
function heightToNormalMap(heightCanvas, strength = 2.6, repeat = [1, 1], anisotropy = 8) {
  const { width, height } = heightCanvas;
  const srcCtx = heightCanvas.getContext("2d", { willReadFrequently: true });
  const src = srcCtx.getImageData(0, 0, width, height).data;

  const outCanvas = document.createElement("canvas");
  outCanvas.width = width;
  outCanvas.height = height;
  const outCtx = outCanvas.getContext("2d");
  const out = outCtx.createImageData(width, height);
  const dst = out.data;

  const sample = (x, y) => {
    const wx = (x + width) % width;
    const wy = (y + height) % height;
    return src[(wy * width + wx) * 4] / 255;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const u = sample(x, y - 1);
      const d = sample(x, y + 1);
      const dx = (l - r) * strength;
      const dy = (u - d) * strength;
      const dz = 1.0;
      const inv = 1 / sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * width + x) * 4;
      dst[idx] = Math.round((dx * inv * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(out, 0, 0);

  const map = new THREE.CanvasTexture(outCanvas);
  map.colorSpace = THREE.NoColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);
  map.anisotropy = anisotropy;
  return map;
}

// Crisp high-definition procedural hexagonal tactical fabric micro-weave normal map
function createFabricNormalMap(anisotropy) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  c.fillStyle = "#5c5c5c";
  c.fillRect(0, 0, size, size);

  const stepX = 8;
  const stepY = 7;
  for (let row = 0; row < size / stepY + 2; row++) {
    const offset = (row % 2) * (stepX * 0.5);
    for (let col = -1; col < size / stepX + 2; col++) {
      const cx = col * stepX + offset;
      const cy = row * stepY;
      const g = c.createRadialGradient(cx, cy, 0.4, cx, cy, 3.6);
      g.addColorStop(0, "#ededed");
      g.addColorStop(0.55, "#9c9c9c");
      g.addColorStop(1, "#383838");
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, 3.4, 0, PI * 2);
      c.fill();
    }
  }
  return heightToNormalMap(canvas, 2.2, [5, 5], anisotropy);
}

// High-resolution suit webbing albedo + matching embossed height/normal feel.
// UVs radiate cleanly from the bridge of the nose with the seam hidden behind.
function paintWebbing(c, width, height, mask = false) {
  // Rich cinematic crimson base with subtle tonal micro-variation
  const baseGrad = c.createLinearGradient(0, 0, 0, height);
  baseGrad.addColorStop(0, "#f01d2e");
  baseGrad.addColorStop(0.55, "#de1426");
  baseGrad.addColorStop(1, "#b80d1f");
  c.fillStyle = baseGrad;
  c.fillRect(0, 0, width, height);

  // Subtle micro-dot tactical texture baked into albedo
  c.fillStyle = "rgba(0, 0, 0, 0.055)";
  const dotStep = Math.max(4, Math.round(width / 220));
  for (let y = 0; y < height; y += dotStep) {
    const off = (Math.floor(y / dotStep) % 2) * (dotStep * 0.5);
    for (let x = off; x < width; x += dotStep) {
      c.fillRect(x, y, 1.3, 1.3);
    }
  }

  const columns = mask ? 12 : 9;
  const rows = mask ? 9 : 5;
  c.save();
  c.scale(width / columns, height / rows);
  c.lineCap = "round";
  c.lineJoin = "round";

  c.beginPath();
  for (let x = 0; x < columns; x++) {
    c.moveTo(x, 0);
    c.lineTo(x, rows);
    for (let y = 1; y <= rows; y++) {
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 0.5, y - 0.43, x + 1, y);
    }
  }

  // Soft recessed shadow halo beneath raised webbing
  c.lineWidth = 0.098;
  c.strokeStyle = "rgba(42, 6, 16, 0.36)";
  c.stroke();

  // Warm upper specular rim edge on each raised web strand
  c.save();
  c.translate(0, 0.026);
  c.lineWidth = 0.055;
  c.strokeStyle = "rgba(255, 168, 138, 0.72)";
  c.stroke();
  c.restore();

  // Deep satin-charcoal metallic web core
  c.lineWidth = 0.056;
  c.strokeStyle = "#1c0a14";
  c.stroke();
  c.restore();
}

function paintTorsoPrint(c, w, h) {
  c.save();
  c.scale(w / 400, h / 100);
  // Rich deep cinematic cobalt blue suit panels
  const blueGrad = c.createLinearGradient(0, 0, 0, 100);
  blueGrad.addColorStop(0, "#1558b8");
  blueGrad.addColorStop(0.55, "#0d4396");
  blueGrad.addColorStop(1, "#082e6e");
  c.fillStyle = blueGrad;
  c.fillRect(0, 0, 400, 100);

  // Subtle dark tactical seam pipings along the red/blue border
  const redPanel = new Path2D("M0 0H400V34H358L332 48L321 73H400V90H0V73H279L268 48L242 34H0Z");
  c.save();
  c.clip(redPanel);
  c.translate(165, 0);
  paintWebbing(c, 270, 105);
  c.restore();

  c.strokeStyle = "rgba(10, 12, 24, 0.72)";
  c.lineWidth = 1.9;
  c.stroke(redPanel);
  c.restore();
}

// Procedural studio softbox HDRI reflection environment matching Mao Seavik's portrait lighting:
// soft neutral overhead box, warm-white left key, cool-blue right edge rim, dark navy suit bounce.
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c1324);

  const panel = (w, h, color, pos, lookAt = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    card.position.set(...pos);
    card.lookAt(...lookAt);
    envScene.add(card);
  };

  // Large overhead diffused studio softbox
  panel(18, 14, new THREE.Color(2.2, 2.24, 2.32), [0, 11, 4]);
  // Warm studio key softbox (left-front, matching Seavik's cheek lighting)
  panel(14, 14, new THREE.Color(2.5, 2.38, 2.2), [-11, 6, 9]);
  // Crisp cool studio rim strip (upper-right)
  panel(10, 16, new THREE.Color(1.8, 2.2, 2.8), [12, 5, -5]);
  // Subtle front fill card for realistic glossy eye catchlights
  panel(9, 6, new THREE.Color(1.4, 1.5, 1.75), [3, 2, 13]);
  // Dark midnight-navy wool suit bounce panel below
  panel(24, 24, new THREE.Color(0.14, 0.2, 0.36), [0, -10, 0]);

  const rt = pmrem.fromScene(envScene, 0.038);
  envScene.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

// Sculpted curved patch for each rubber eye frame & reflective optical glass lens.
function lensPatch(parent, side, material, inset, segments) {
  const grid = new THREE.PlaneGeometry(1, 1, segments, segments);
  const { position, uv } = grid.attributes;
  const meshObj = new THREE.Mesh(grid, material);
  parent.add(meshObj);
  let previous;
  return (amount) => {
    if (previous !== undefined && Math.abs(previous - amount) < 0.001) return;
    previous = amount;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      const upper = 0.235 - 0.69 * u + 0.145 * u * u;
      const lower = 0.235 - 0.545 * u + 0.715 * Math.pow(max(0, sin(PI * u)), 0.52);
      const lon = side * mix(0.533, 0.071 + 1.015 * u, inset);
      const lat = mix(0.21, mix(lower, upper, v), inset * (1 - amount)) + (1 - inset) * 0.13;
      const bulge = max(0, sin(u * PI) * sin(v * PI));
      const radius = 1.012 + (inset < 1 ? 0.045 : 0) + 0.046 * sqrt(bulge);
      position.setXYZ(i, radius * sin(lon) * cos(lat), -radius * sin(lat), radius * cos(lon) * cos(lat));
    }
    position.needsUpdate = true;
    grid.computeVertexNormals();
  };
}

function makeHead(root, cloth, ink, detail, anisotropy) {
  const head = group(root);
  head.scale.set(80, 78, 76);

  // Ultra-sharp 4K-aspect mask webbing map
  const map = makeCanvasTexture(2048, 1024, (c, w, h) => paintWebbing(c, w, h, true), { anisotropy });
  const fabric = cloth({ map, sheenColor: 0xffb4a2, normalStrength: 0.55 }, false);

  // Ultra-smooth 96x68 high-subdivision head sphere so curved eye frames hug the mask seamlessly
  const maskGeo = new THREE.SphereGeometry(1, 96, 68);
  const mask = new THREE.Mesh(maskGeo, fabric);
  mask.rotation.x = PI / 2 + 0.192;
  head.add(mask);

  // Studio-grade optical shutter lens shader: crisp sky/softbox gradient,
  // realistic curved studio catchlight, subtle micro-shutter rings & fresnel rim.
  const glass = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vNormalView;
      varying vec2 vUv;
      void main() {
        vNormalView = normalize(normalMatrix * normal);
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 vNormalView;
      varying vec2 vUv;
      void main() {
        vec3 n = normalize(vNormalView);
        if (n.z < 0.0) n = -n;

        // Clean studio environment reflection on curved pearl-silver optical lens
        float horizon = smoothstep(-0.55, 0.35, n.y);
        vec3 base = mix(vec3(0.42, 0.58, 0.78), vec3(0.95, 0.98, 1.0), horizon);

        // Crisp overhead + upper-left studio softbox specular reflection
        vec3 keyDir = normalize(vec3(-0.32, 0.58, 0.75));
        float keySpec = pow(max(dot(n, keyDir), 0.0), 18.0);
        float softBand = smoothstep(0.18, 0.42, n.y - n.x * 0.25);

        // Subtle cool rim fresnel along outer lens edge
        float fresnel = pow(1.0 - max(n.z, 0.0), 2.8);
        vec3 rim = vec3(0.66, 0.84, 1.0) * fresnel * 0.26;

        // Ultra-subtle mechanical shutter micro-grid feel (visible at crisp close-up)
        float micro = 0.985 + 0.015 * sin((vUv.x + vUv.y) * 95.0);

        vec3 color = (base + softBand * 0.12 + keySpec * 0.36 + rim) * micro;
        gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
        #include <colorspace_fragment>
      }`,
  });

  const lensDetail = Math.max(24, Math.round(detail * 0.78));
  const eyes = [-1, 1].flatMap((side) => [
    lensPatch(head, side, ink, 1, lensDetail),
    lensPatch(head, side, glass, 0.74, lensDetail),
  ]);

  return (pose) => {
    head.position.copy(point(pose.head, 26));
    head.rotation.set(pose.pitch, pose.yaw, -pose.tilt, "ZYX");
    for (const eye of eyes) eye(pose.squint);
  };
}

function surface(rings, sides) {
  const pts = rings.map(([radius, height]) => new THREE.Vector2(radius, height));
  return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(rings.length * 4), sides);
}

function addMesh(parent, shape, material) {
  const object = new THREE.Mesh(shape, material);
  parent.add(object);
  return object;
}

function connect(node, from, to) {
  const delta = new THREE.Vector3().subVectors(to, from);
  const len = max(1e-4, delta.length());
  node.position.copy(from);
  node.scale.y = len;
  node.quaternion.setFromUnitVectors(up, delta.divideScalar(len));
}

function makeBody(root, cloth, ink, ball, detail, anisotropy) {
  const body = group(root);
  const chestMap = makeCanvasTexture(1024, 512, paintTorsoPrint, { anisotropy });
  const chest = addMesh(
    body,
    surface(
      [
        [0, -14],
        [22, -11],
        [32, -3],
        [30, 23],
        [37.5, 50],
        [41.5, 64],
        [31, 76],
        [0, 82],
      ],
      detail * 2
    ),
    cloth({ map: chestMap, sheenColor: 0x99c4ff, normalStrength: 0.42 })
  );
  // LatheGeometry's front starts at U = 0
  chest.rotation.y = PI / 2;
  chest.scale.set(0.69, 1, 1);

  // Raised sculpted 3D chest spider emblem with clean satin clearcoat
  const emblem = group(body);
  emblem.position.set(0, 45, 25.4);
  ball(emblem, ink, 4.1, 8.2, 2.2);
  ball(emblem, ink, 3.3, 3.6, 2.1).position.y = 7.2;
  for (const s of [-1, 1]) {
    for (const [y, a, b, d, e] of [
      [5, 10, 9, 14, 16],
      [3, 14, 5, 18, 12],
      [-1, 13, -3, 17, -11],
      [-4, 9, -8, 11, -15],
    ]) {
      const path = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1, y, 1),
        new THREE.Vector3(s * a, b, -0.35),
        new THREE.Vector3(s * d, e, e > 0 ? -0.45 : -4.8),
      ]);
      addMesh(emblem, new THREE.TubeGeometry(path, 12, 1.32, 8, false), ink);
    }
  }

  return (pose) => {
    body.rotation.z = -pose.lean;
    body.rotation.y = -0.07 + pose.yaw * 0.39;
    // Subtle organic chest breathing expansion alongside spine compression
    const breatheScale = 1 + 0.014 * (pose.breath || 0);
    body.scale.set(breatheScale, -pose.chest[1] / 66, breatheScale);
  };
}

// Fully articulated human hand supporting:
// - Relaxed lapel/knee grip
// - Open flowing human greeting wave (natural staggered finger cascade)
// - Iconic Spider-Man "Thwip!" gesture (index + pinky + thumb out, middle + ring curled)
function makeHand(root, ball, red, side) {
  const palm = group(root);
  const pad = ball(palm, red, 13.4, 13.4, 8.2);
  pad.position.y = -4;

  // Wrist connector cap so forearm -> hand transition stays seamless during waves
  const wristJoint = ball(palm, red, 8.8, 7.2, 7.6);
  wristJoint.position.y = 3;

  const fingers = [15.2, 18.2, 17.2, 13.4].map((length, i) => {
    const base = group(palm);
    base.position.set((i - 1.5) * 6.2, -11.4, 1.1);
    ball(base, red, 3.75, length * 0.48, 3.9).position.y = -length * 0.24;
    const tip = group(base);
    tip.position.y = -length * 0.53;
    ball(tip, red, 3.35, length * 0.44, 3.55).position.y = -length * 0.25;
    return { base, tip };
  });

  const thumb = group(palm);
  thumb.position.set(-10.2, -4.2, 3.2);
  ball(thumb, red, 4.6, 9.2, 4.4).position.y = -4.2;

  return (arm, wrist, t) => {
    const wave = arm.wave || 0;
    const thwip = arm.thwip || 0;

    palm.position.copy(wrist);
    // Turn palm subtly toward viewer during Wave and Thwip so human hand gestures read clearly
    const pitchTwist = -arm.grip * 0.15 + thwip * 0.34 - wave * 0.12;
    const yawTwist = side * (0.19 + 0.35 * arm.grip - 0.36 * wave - 0.44 * thwip);
    palm.rotation.set(pitchTwist, yawTwist, -arm.angle, "ZXY");
    palm.scale.x = side;

    fingers.forEach(({ base, tip }, i) => {
      // Natural human resting finger cascade (soft gentle curl, slightly deeper on ring/pinky)
      const baseCurl = min(1, 0.28 + arm.grip * 0.7 + 0.06 * i);
      const waveCurl = 0.07 + 0.07 * sin(7.4 * t - i * 0.55);
      const isMiddleOrRing = i === 1 || i === 2;
      const thwipCurl = isMiddleOrRing ? 0.98 : 0.04;

      let curl = mix(baseCurl, waveCurl, wave);
      curl = mix(curl, thwipCurl, thwip);

      // Natural outward splay for open Wave and iconic Thwip! index/pinky horns
      const restSpread = (i - 1.5) * (0.15 - 0.12 * curl) + 0.025 * sin(4.6 * t + i);
      const waveSpread = (i - 1.5) * 0.26 + 0.06 * sin(7.4 * t - i * 0.4);
      const thwipSpread = i === 0 ? -0.34 : i === 3 ? 0.38 : (i - 1.5) * 0.05;

      let splay = mix(restSpread, waveSpread, wave);
      splay = mix(splay, thwipSpread, thwip);

      base.rotation.set(-1.52 * curl, 0, splay);
      tip.rotation.x = -0.14 - curl * 1.28;
    });

    const thumbPitch = mix(-0.62 - arm.grip, -0.25, max(wave, thwip));
    const thumbSpread = mix(-0.78 + arm.grip * 1.62, -1.05, thwip) - 0.18 * wave;
    thumb.rotation.set(thumbPitch, 0, thumbSpread);
  };
}

function makeLimbs(root, ball, suit, detail) {
  const { red, blue, print, sleeve, sole } = suit;
  const arm = surface([[0, -0.27], [12.4, -0.12], [14.4, 0.15], [12.8, 0.58], [10.4, 0.93], [0, 1.15]], detail);
  const cuff = surface([[0, -0.24], [10.6, -0.12], [12.8, 0.25], [10.2, 0.74], [8.8, 0.99], [0, 1.13]], detail);
  const thigh = surface([[0, -0.3], [16.2, -0.12], [18.4, 0.23], [16.2, 0.88], [12.2, 1.21], [0, 1.32]], detail);
  const calf = surface([[0, -0.15], [14.2, 0.02], [15.5, 0.35], [13.2, 0.85], [12.1, 1.01], [0, 1.15]], detail);
  const boot = surface([[0, -0.07], [14.4, 0.02], [14.5, 0.22], [11.0, 0.74], [12.0, 1], [0, 1.24]], detail);

  return [-1, 1].map((side) => {
    const deltoid = ball(root, red, 13.8, 13.6, 13.2);
    const upper = addMesh(root, arm, sleeve);
    const elbowCap = ball(root, print, 11.5, 11.5, 11.5);
    const forearm = addMesh(root, cuff, print);
    const hand = makeHand(root, ball, red, side);

    const quad = addMesh(root, thigh, blue);
    const kneecap = ball(root, blue, 16.6, 16.6, 16.6);
    const lower = addMesh(root, calf, blue);
    const sock = addMesh(root, boot, print);

    const shoe = group(root);
    ball(shoe, print, 13.2, 12.2, 22.2).position.set(0, -5, 8);
    ball(shoe, red, 14.2, 10.2, 18.2).position.set(0, -7, 20);
    ball(shoe, sole, 14.2, 4.2, 24.4).position.set(0, -15, 13);

    return (p, time) => {
      const limb = side < 0 ? p.free : p.outer;
      const shoulder = point(limb.shoulder, side < 0 ? 1 : 6);
      const elbow = point(limb.elbow, side < 0 ? 21 : 10 + 10 * (limb.thwip || 0));
      const wristZ =
        side < 0
          ? 24 + 40 * ease(-90, -57, limb.wrist[0])
          : 29 + 10 * cos(limb.angle) + 22 * (limb.thwip || 0) + 12 * (limb.wave || 0);
      const wrist = point(limb.wrist, wristZ);

      deltoid.position.copy(shoulder);
      connect(upper, shoulder, elbow);
      elbowCap.position.copy(elbow);
      connect(forearm, elbow, wrist);
      hand(limb, wrist, time);

      const leg = side < 0 ? p.left : p.right;
      const k = point(leg.knee, (side < 0 ? 29 : 49) - Math.abs(leg.knee[0] - leg.hip[0]) * 0.31);
      const ankle = point(leg.ankle, k.z + 14);
      const seam = k.clone().lerp(ankle, 0.39);
      connect(quad, point(leg.hip, 4), k);
      kneecap.position.copy(k);
      connect(lower, k, seam);
      connect(sock, seam, ankle);
      shoe.position.copy(ankle);
      shoe.rotation.set(0.05, asin(max(-0.98, min(0.98, leg.yaw * 0.98))), Math.atan2(ankle.x - k.x, k.y - ankle.y), "ZXY");
    };
  });
}

// Soft multi-layer studio contact shadow contoured to Mao Seavik's dark navy lapel
function contactShadow(scene) {
  const alpha = makeCanvasTexture(
    512,
    512,
    (c, w) => {
      c.scale(w / 256, w / 256);
      c.clip(new Path2D("M0 0L194 66Q218 72 224 112L250 211H0Z"));
      for (const [x, y, radius, height, peak] of [
        [123, 61, 108, 34, 0.88],
        [63, 107, 56, 46, 0.72],
        [122, 127, 56, 48, 0.74],
        [193, 68, 28, 16, 0.65],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(0.29);
        c.scale(radius, height);
        const g = c.createRadialGradient(0, 0, 0.02, 0, 0, 1);
        g.addColorStop(0, `rgba(2, 5, 22, ${peak})`);
        g.addColorStop(0.55, `rgba(3, 8, 28, ${peak * 0.42})`);
        g.addColorStop(1, "rgba(2, 5, 22, 0)");
        c.fillStyle = g;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
    },
    { srgb: true, anisotropy: 4 }
  );
  const shadow = addMesh(
    scene,
    new THREE.PlaneGeometry(256, 256),
    new THREE.MeshBasicMaterial({ map: alpha, transparent: true, depthWrite: false })
  );
  shadow.position.set(0, -84, -140);
  return shadow;
}

export function createShoulderHero(canvas, detail = 38) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy?.() || 8);
  const scene = new THREE.Scene();
  const envTarget = createStudioEnvironment(renderer);
  scene.environment = envTarget.texture;

  const camera = new THREE.OrthographicCamera(-170, 286, 617 - frame.y, -147, 1, 1400);
  camera.position.z = 750;

  // Photographically matched 4-point studio lighting rig + midnight navy bounce
  scene.add(new THREE.HemisphereLight(0xeef4ff, 0x1e2b4d, 1.05));
  function light(x, y, z, tint, power) {
    const lamp = new THREE.DirectionalLight(tint, power);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  light(-5, 8, 6, 0xfff3e6, 2.25); // Soft warm upper-left studio key (matches portrait face)
  light(6, 4, -4, 0xc8e8ff, 3.15); // Crisp cool right studio rim highlight
  light(-6, 1, -3, 0xffd0ad, 1.75); // Subtle warm separation rim on left mask edge
  light(3, 1, 7, 0xdbe9ff, 0.72); // Clean frontal fill for suit detail clarity

  const root = group(scene);
  const shadow = contactShadow(scene);
  const weaveNormal = createFabricNormalMap(maxAniso);

  // Smooth procedural ambient occlusion under the chin/head without extra shadow-map passes
  const maskCenter = new THREE.Vector3();
  const cloth = ({ sheenColor = 0xffbaa8, normalStrength = 0.45, ...params }, shaded = true) => {
    const material = new THREE.MeshPhysicalMaterial({
      ...params,
      normalMap: weaveNormal,
      normalScale: new THREE.Vector2(normalStrength, normalStrength),
      roughness: 0.52,
      metalness: 0.04,
      sheen: 0.68,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(sheenColor),
      clearcoat: 0.08,
      clearcoatRoughness: 0.58,
      envMapIntensity: 0.9,
    });
    if (shaded) {
      material.onBeforeCompile = (shader) => {
        shader.uniforms.maskCenter = { value: maskCenter };
        shader.fragmentShader =
          "uniform vec3 maskCenter;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `float gap = distance(maskCenter, vViewPosition);
             outgoingLight *= 0.36 + 0.64 * smoothstep(68., 129., gap);
             #include <opaque_fragment>`
          );
      };
    }
    return material;
  };

  const ink = new THREE.MeshPhysicalMaterial({
    color: 0x0a0d18,
    roughness: 0.28,
    metalness: 0.14,
    clearcoat: 0.45,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  });

  const webPrintMap = makeCanvasTexture(1024, 512, (c, w, h) => paintWebbing(c, w, h, false), { anisotropy: maxAniso });
  const sleeveMap = makeCanvasTexture(
    1024,
    512,
    (c, w, h) => {
      paintWebbing(c, w, h, false);
      const blueGrad = c.createLinearGradient(0, 0, 0, h);
      blueGrad.addColorStop(0, "#1558b8");
      blueGrad.addColorStop(1, "#0a367c");
      c.fillStyle = blueGrad;
      c.fillRect(0, 0, 0.45 * w, h);
    },
    { anisotropy: maxAniso }
  );

  const suit = {
    red: cloth({ color: 0xe61b2c, sheenColor: 0xffb2a0 }),
    blue: cloth({ color: 0x0c4ba8, sheenColor: 0x8cc2ff }),
    sole: cloth({ color: 0x4d0d1d, sheenColor: 0xc26576, normalStrength: 0.2 }),
    print: cloth({ map: webPrintMap, sheenColor: 0xffb2a0 }),
    sleeve: cloth({ map: sleeveMap, sheenColor: 0xa6c8ff }),
  };

  const sphere = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.78));
  function ball(parent, material, ...radii) {
    const obj = addMesh(parent, sphere, material);
    obj.scale.set(...radii);
    return obj;
  }

  const head = makeHead(root, cloth, ink, detail, maxAniso);
  const torso = makeBody(root, cloth, ink, ball, detail, maxAniso);
  const limbs = makeLimbs(root, ball, suit, detail);

  // Translucent pearl-sheen silk web strand
  const cord = addMesh(
    root,
    new THREE.CylinderGeometry(1.45, 2.2, 1, 14).translate(0, 0.5, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f6ff,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
      sheen: 0.8,
      sheenColor: new THREE.Color(0xffffff),
      envMapIntensity: 1.35,
    })
  );

  return {
    resize(width, height) {
      renderer.setSize(width, height, false);
    },
    crop(x, y, width, height) {
      camera.setViewOffset(frame.width, frame.height, x, y, width, height);
    },
    draw(time, launch = -1, gaze = [0, 0], action = null) {
      const p = shoulderPose(time, launch, action);
      // Smoothly layer live human pointer gaze onto head yaw/pitch & subtle torso lean
      p.yaw += gaze[0];
      p.pitch += gaze[1];
      p.tilt += gaze[0] * 0.18;

      root.position.copy(point(p.seat, 0));
      maskCenter.copy(camera.position).sub(root.position).sub(point(p.head, 26));
      shadow.material.opacity = ease(-145, -4, p.seat[1]);

      head(p);
      torso(p);
      for (const move of limbs) move(p, time);

      cord.visible = p.web > 0.001;
      if (cord.visible) {
        const anchor = new THREE.Vector3(223 - p.seat[0], 1080 + p.seat[1], -20);
        const wristZ = 29 + 10 * cos(p.outer.angle) + 22 * (p.outer.thwip || 0) + 12 * (p.outer.wave || 0);
        const grip = point(add(p.outer.wrist, turn([0, 6], p.outer.angle)), wristZ);
        if (p.isLaunching) {
          // On departure, silk web shoots directly OUT of Spider-Man's wrist upward to the sky anchor
          connect(cord, grip, grip.clone().lerp(anchor, p.web));
        } else {
          // On arrival release, silk web detaches cleanly upward toward the anchor
          connect(cord, anchor, grip.lerp(anchor, 1 - p.web));
        }
      }
      renderer.render(scene, camera);
    },
    dispose() {
      const assets = new Set();
      scene.traverse((node) => {
        if (!node.isMesh) return;
        assets.add(node.geometry);
        assets.add(node.material);
        assets.add(node.material.map);
        assets.add(node.material.normalMap);
        assets.add(node.material.bumpMap);
      });
      for (const asset of assets) asset?.dispose?.();
      envTarget?.dispose?.();
      renderer.dispose();
    },
  };
}
