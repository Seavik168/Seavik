import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AnimationController } from "./AnimationController.js";
import { shoulder } from "./Framing.js";
import { contact, duration, ease, launch } from "./SwingPhysics.js";

const { x, y, scale } = shoulder;
const keyOffset = new T.Vector3(-3.6, 6.2, 5.4);

// Smooth photographic studio cyclorama for equirectangular IBL reflections:
// feathered overhead beauty dish, warm upper-left portrait key softbox matching
// Mao Seavik's face lighting, crisp cool editorial rim strip, subtle lens
// catchlight card, and deep midnight-navy jacket bounce below.
// Using CanvasTexture + EquirectangularReflectionMapping lets Three.js cache
// and automatically regenerate PMREM after any WebGL context loss.
function createStudioEnvironment() {
  const w = 512,
    h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.0, "#1c2842");
  bg.addColorStop(0.42, "#151f36");
  bg.addColorStop(0.58, "#0e162b");
  bg.addColorStop(1.0, "#080e1d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const softbox = (cx, cy, rx, ry, inner, mid, outer) => {
    ctx.save();
    ctx.translate(cx * w, cy * h);
    ctx.scale(rx * w, ry * h);
    const g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
    g.addColorStop(0, inner);
    g.addColorStop(0.48, mid);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };

  // Large overhead diffused studio beauty box
  softbox(0.5, 0.14, 0.36, 0.16, "rgba(246,250,255,0.92)", "rgba(220,232,250,0.42)", "rgba(220,232,250,0)");
  // Warm upper-left studio key softbox (creates crisp catchlight on curved lenses)
  softbox(0.32, 0.28, 0.15, 0.14, "rgba(255,248,238,1.0)", "rgba(255,236,216,0.62)", "rgba(255,236,216,0)");
  // Secondary frontal soft fill card for subtle twin optical lens glint
  softbox(0.55, 0.36, 0.09, 0.08, "rgba(232,244,255,0.78)", "rgba(210,228,255,0.28)", "rgba(210,228,255,0)");
  // Crisp cool right architectural rim strip for clean dark-backdrop separation
  softbox(0.81, 0.38, 0.075, 0.28, "rgba(214,238,255,0.98)", "rgba(176,214,255,0.48)", "rgba(176,214,255,0)");
  // Subtle left-back separation accent
  softbox(0.14, 0.4, 0.08, 0.22, "rgba(255,226,204,0.72)", "rgba(255,214,186,0.24)", "rgba(255,214,186,0)");

  const env = new T.CanvasTexture(canvas);
  env.colorSpace = T.SRGBColorSpace;
  env.mapping = T.EquirectangularReflectionMapping;
  env.minFilter = T.LinearFilter;
  env.magFilter = T.LinearFilter;
  env.generateMipmaps = false;
  env.needsUpdate = true;
  return env;
}

// Studio-calibrated 4-point editorial lighting rig with tight real-time soft
// self-shadowing (chin-to-chest, arm-to-thigh, knee overlap).
function lighting(scene, compact) {
  scene.environment = createStudioEnvironment();
  scene.environmentIntensity = 0.86;

  // Tailored studio skylight + deep midnight-navy jacket bounce
  scene.add(new T.HemisphereLight(0xf6f9ff, 0x1a2748, 0.72));

  // Primary warm upper-left portrait key light casting crisp soft self-shadows
  const key = new T.DirectionalLight(0xfff1e3, 2.25);
  key.position.copy(keyOffset);
  key.castShadow = true;
  const shadowRes = compact ? 512 : 1024;
  key.shadow.mapSize.set(shadowRes, shadowRes);
  key.shadow.camera.near = 1.5;
  key.shadow.camera.far = 14;
  key.shadow.camera.left = -0.9;
  key.shadow.camera.right = 0.9;
  key.shadow.camera.top = 1.5;
  key.shadow.camera.bottom = -0.6;
  key.shadow.bias = -0.00045;
  key.shadow.normalBias = 0.016;
  key.shadow.radius = 2.6;
  scene.add(key);
  scene.add(key.target);

  function lamp(color, intensity, lx, ly, lz) {
    const light = new T.DirectionalLight(color, intensity);
    light.position.set(lx, ly, lz);
    scene.add(light);
  }
  // Soft cool frontal fill to keep suit embroidery and chest emblem legible
  lamp(0xdbeaff, 0.68, 3.8, 1.4, 6.2);
  // Crisp cool-blue right edge rim matching studio separation lighting
  lamp(0xcde6ff, 1.95, 5.2, 4.2, -4.4);
  // Gentle warm-neutral rear-left cheek & mask separation rim
  lamp(0xffe4ce, 1.45, -5.0, 3.2, -3.8);

  return key;
}

// Upgrade baked GLB materials to high-precision MeshPhysicalMaterial with
// anisotropic woven fabric filtering, subtle textile sheen, crisp glossy pearl
// optical lenses, and self-shadow support while preserving every GLB texture.
function upgradeMaterials(root, maxAniso) {
  const disposableOld = new Set();
  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const old = node.material;
    const isOptics = old.name === "Pearl optics";

    for (const key of ["map", "normalMap", "aoMap", "roughnessMap", "metalnessMap"]) {
      const tex = old[key];
      if (tex?.isTexture) {
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
      }
    }

    const upgraded = isOptics
      ? new T.MeshPhysicalMaterial({
          name: old.name,
          vertexColors: old.vertexColors,
          color: new T.Color(0xfafcff),
          roughness: 0.15,
          metalness: 0.05,
          ior: 1.52,
          reflectivity: 1.0,
          clearcoat: 0.96,
          clearcoatRoughness: 0.06,
          envMapIntensity: 1.42,
          side: old.side,
        })
      : new T.MeshPhysicalMaterial({
          name: old.name,
          vertexColors: old.vertexColors,
          color: new T.Color(0xf7f4f6),
          map: old.map,
          aoMap: old.aoMap,
          aoMapIntensity: 1.2,
          normalMap: old.normalMap,
          normalScale: new T.Vector2(1.3, 1.3),
          roughnessMap: old.roughnessMap,
          roughness: old.roughness,
          metalnessMap: old.metalnessMap,
          metalness: old.metalness,
          sheen: 0.45,
          sheenRoughness: 0.58,
          sheenColor: new T.Color(0xffe6e0),
          clearcoat: 0.06,
          clearcoatRoughness: 0.46,
          envMapIntensity: 0.85,
          side: old.side,
        });

    node.material = upgraded;
    node.castShadow = true;
    node.receiveShadow = true;
    if (node.isSkinnedMesh) node.frustumCulled = false;
    disposableOld.add(old);
  });
  // Dispose replaced base materials without touching textures transferred above.
  for (const mat of disposableOld) mat.dispose();
}

// Multi-layered transparent contact shadow + crisp touchdown impact ripple,
// clipped precisely to Mao Seavik's measured shoulder seam and navy blazer edge.
function shadows(scene, controller) {
  const uniforms = {
    seat: { value: new T.Vector2() },
    glove: { value: new T.Vector2() },
    boots: { value: new T.Vector2() },
    weight: { value: new T.Vector2() },
    knees: { value: new T.Vector2() },
    impact: { value: new T.Vector3() }, // x: progress 0..1, y: intensity, z: center X
  };
  const plane = new T.Mesh(
    new T.PlaneGeometry(1.35, 1.2),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 p;
      void main(){
        p = (modelMatrix*vec4(position,1.)).xy;
        gl_Position = projectionMatrix*viewMatrix*vec4(p,-5.,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      uniform vec2 seat, glove, boots, weight, knees;
      uniform vec3 impact;
      float shade(vec2 offset,vec2 radius){
        vec2 uv=offset/radius;
        return exp(-dot(uv,uv));
      }
      void main(){
        float d=-p.y-.343*p.x;
        float edge=.292+.18*sqrt(max(0.,d))+.067*d;
        float clip=smoothstep(.002,.015,d)*(1.-smoothstep(edge-.025,edge,p.x));

        // Tight contact occlusion core where suit/palm/boots touch the wool
        float hipsCore=shade(vec2(p.x-seat.x,d-.018),vec2(.135,.036));
        float hipsSoft=shade(vec2(p.x-seat.x,d-.034),vec2(.205,.074));
        float palmCore=shade(vec2(p.x-glove.x,d-.028),vec2(.048,.022));
        float palmSoft=shade(vec2(p.x-glove.x,d-.046),vec2(.084,.042));
        float feet=shade(vec2(p.x-boots.x,d-.032),vec2(.092,.038))
                  +shade(vec2(p.x-boots.y,d-.032),vec2(.092,.038));
        float legs=shade(p-vec2(knees.x+.036,-.21),vec2(.092,.24))
                  +shade(p-vec2(knees.y+.036,-.25),vec2(.088,.255));

        // Subtle tactile compression punch & expanding air-ring right on boot touchdown
        float impactPunch = 1.0 + 0.24 * impact.y * exp(-impact.x * 5.0);
        float seatedAlpha = 0.56*hipsCore + 0.44*hipsSoft
                          + (0.48*palmCore + 0.28*palmSoft)*glove.y
                          + 0.30*legs;
        float shadowAlpha = weight.x*seatedAlpha + weight.y*0.84*impactPunch*feet;

        // Subtle elliptical touchdown ripple confined strictly to the navy shoulder wool
        vec2 rUv = vec2((p.x - impact.z) / 0.28, (d - 0.036) / 0.072);
        float rDist = length(rUv);
        float ringR = 0.22 + 0.85 * impact.x;
        float ring = exp(-pow((rDist - ringR) / 0.095, 2.0)) * impact.y * (1.0 - impact.x);

        vec3 shadowCol = vec3(.008, .014, .038);
        vec3 rippleCol = vec3(.58, .74, .96);
        float outAlpha = clamp(shadowAlpha + ring * 0.16, 0.0, 0.92);
        vec3 outCol = mix(shadowCol, rippleCol, clamp((ring * 0.22) / max(outAlpha, 0.001), 0.0, 0.45));
        gl_FragColor = vec4(outCol, clip * outAlpha);
      }`,
    }),
  );
  plane.position.set(0, -0.35, -5);
  scene.add(plane);
  const tmp = new T.Vector3();
  const at = (name) => controller.rig.position(name, tmp).x;
  return () => {
    const { path, rig } = controller;
    uniforms.weight.value.set(path.pressure, path.feet);
    uniforms.seat.value.copy(path.center);
    rig.position("Hand_L", tmp);
    uniforms.glove.value.set(tmp.x, 1 - T.MathUtils.smoothstep(tmp.y, 0.005, 0.18));
    const footR = at("Foot_R");
    const footL = at("Foot_L");
    uniforms.boots.value.set(footR, footL);
    uniforms.knees.value.set(at("Shin_R"), at("Shin_L"));

    // Trigger subtle landing impact ripple right as boots touch down on replay swing
    const dtLand = controller.time - contact;
    if (!controller.intro && dtLand >= 0 && dtLand <= 0.46) {
      const p = dtLand / 0.46;
      const intensity = ease(dtLand / 0.045) * (1 - ease((dtLand - 0.12) / 0.34));
      uniforms.impact.value.set(p, intensity, (footR + footL) * 0.5);
    } else {
      uniforms.impact.value.set(0, 0, 0);
    }
  };
}

// Cinema-grade silk web strand + wrist "Thwip!" launch muzzle burst + subtle
// aerodynamic slipstream ribbon for the replay swing arc.
function createSwingEffects(scene) {
  const up = new T.Vector3(0, 1, 0);
  const axis = new T.Vector3();
  const side = new T.Vector3();
  const from = new T.Vector3();
  const to = new T.Vector3();
  const cur = new T.Vector3();

  // 1. Dynamic braided pearl-silk web strand (smooth whip on shoot, taut shimmer
  //    during swing, soft curl-retraction on release).
  const webSegs = 28;
  const webGeo = new T.CylinderGeometry(0.0046, 0.0068, 1, 12, webSegs, false).translate(0, 0.5, 0);
  const webUniforms = {
    uTime: { value: 0 },
    uWhip: { value: 0 },
    uWaveFreq: { value: 12.0 },
    uOpacity: { value: 1 },
    uShimmer: { value: 0 },
    uLightMode: { value: 0 },
  };
  const webMat = new T.ShaderMaterial({
    uniforms: webUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime, uWhip, uWaveFreq;
      varying vec2 vUv;
      varying vec3 vNormalView;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float envelope = sin(uv.y * 3.14159265);
        float wave = sin(uv.y * uWaveFreq - uTime * 26.0) * envelope * uWhip;
        float waveZ = cos(uv.y * (uWaveFreq * 0.72) - uTime * 21.0) * envelope * uWhip * 0.5;
        pos.x += wave;
        pos.z += waveZ;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime, uOpacity, uShimmer, uLightMode;
      varying vec2 vUv;
      varying vec3 vNormalView;
      void main() {
        vec3 n = normalize(vNormalView);
        float core = pow(max(0.0, n.z), 0.75);
        float rim = pow(1.0 - max(0.0, n.z), 2.2);
        // Fine diagonal braided micro-silk sheen + subtle traveling tension glint
        float braid = 0.92 + 0.08 * sin(vUv.y * 190.0 + vUv.x * 18.849);
        float pulse = exp(-pow((vUv.y - fract(uTime * 1.65)) / 0.14, 2.0)) * uShimmer;
        // Dark mode: luminous pearl silk; Light mode: crisp cool titanium-silver silk
        vec3 darkEdge = vec3(0.74, 0.85, 0.98);
        vec3 darkCore = vec3(0.98, 0.99, 1.0);
        vec3 lightEdge = vec3(0.28, 0.37, 0.52);
        vec3 lightCore = vec3(0.68, 0.76, 0.88);
        vec3 base = mix(mix(darkEdge, darkCore, core), mix(lightEdge, lightCore, core), uLightMode) * braid;
        vec3 sheenCol = mix(vec3(0.9, 0.96, 1.0), vec3(0.42, 0.54, 0.72), uLightMode);
        vec3 color = base + sheenCol * (rim * 0.35 + pulse * 0.28);
        // Clean feather taper at both wrist attachment & sky exit
        float ends = smoothstep(0.0, 0.035, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        gl_FragColor = vec4(clamp(color, 0.0, 1.0), uOpacity * ends);
      }`,
  });
  const rope = new T.Mesh(webGeo, webMat);
  rope.frustumCulled = false;
  scene.add(rope);

  // Subtle gossamer outer silk halo wrapping the core strand for clean light-catching depth
  const haloMat = new T.ShaderMaterial({
    uniforms: webUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: webMat.vertexShader,
    fragmentShader: `
      uniform float uOpacity, uLightMode;
      varying vec2 vUv;
      varying vec3 vNormalView;
      void main() {
        vec3 n = normalize(vNormalView);
        float soft = pow(max(0.0, n.z), 2.2);
        float ends = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
        gl_FragColor = vec4(vec3(0.76, 0.88, 1.0), soft * ends * uOpacity * 0.24 * (1.0 - uLightMode));
      }`,
  });
  const ropeHalo = new T.Mesh(
    new T.CylinderGeometry(0.014, 0.017, 1, 10, webSegs, true).translate(0, 0.5, 0),
    haloMat,
  );
  ropeHalo.frustumCulled = false;
  rope.add(ropeHalo);

  // 2. Crisp wrist web-shooter "Thwip!" burst (expanding editorial silk ring +
  //    directional launch mist streak anchored right at Hand_L).
  const burstGroup = new T.Group();
  burstGroup.visible = false;
  const ringUniforms = { uProgress: { value: 0 }, uAlpha: { value: 0 }, uLightMode: { value: 0 } };
  const burstRing = new T.Mesh(
    new T.PlaneGeometry(0.24, 0.24),
    new T.ShaderMaterial({
      uniforms: ringUniforms,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float uProgress, uAlpha, uLightMode;
        varying vec2 vUv;
        void main() {
          float r = length(vUv);
          float targetR = mix(0.14, 0.86, uProgress);
          float width = mix(0.12, 0.045, uProgress);
          float ring = exp(-pow((r - targetR) / width, 2.0));
          float core = exp(-r * r * 14.0) * (1.0 - uProgress);
          float a = (ring * 0.82 + core * 0.65) * uAlpha;
          vec3 darkCol = mix(vec3(0.78, 0.90, 1.0), vec3(1.0), core);
          vec3 lightCol = mix(vec3(0.32, 0.44, 0.64), vec3(0.56, 0.68, 0.85), core);
          gl_FragColor = vec4(mix(darkCol, lightCol, uLightMode), a);
        }`,
    }),
  );
  // Orient plane perpendicular to +Y launch axis
  burstRing.rotation.x = Math.PI / 2;
  burstGroup.add(burstRing);

  // Fine directional silk mist flare along the launch vector
  const flareUniforms = { uAlpha: { value: 0 }, uLightMode: { value: 0 } };
  const burstFlare = new T.Mesh(
    new T.ConeGeometry(0.038, 0.24, 12, 1, true).translate(0, 0.12, 0),
    new T.ShaderMaterial({
      uniforms: flareUniforms,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float uAlpha, uLightMode;
        varying vec2 vUv;
        void main() {
          float taper = smoothstep(0.0, 0.18, vUv.y) * pow(1.0 - vUv.y, 1.8);
          float streak = 0.72 + 0.28 * sin(vUv.x * 37.699);
          vec3 col = mix(vec3(0.92, 0.96, 1.0), vec3(0.36, 0.48, 0.68), uLightMode);
          gl_FragColor = vec4(col, taper * streak * uAlpha * 0.42);
        }`,
    }),
  );
  burstGroup.add(burstFlare);
  scene.add(burstGroup);

  // 3. Sleek aerodynamic swing slipstream ribbon (tapered translucent air-trail
  //    tracing Spider-Man's unobstructed trailing boot across the replay arc).
  const trailMax = 28;
  const trailPoints = Array.from({ length: trailMax }, () => new T.Vector3());
  let trailCount = 0;
  const trailPositions = new Float32Array(trailMax * 2 * 3);
  const trailUvs = new Float32Array(trailMax * 2 * 2);
  const trailIndices = [];
  for (let i = 0; i < trailMax; i++) {
    const u = i / (trailMax - 1);
    trailUvs[i * 4 + 0] = u;
    trailUvs[i * 4 + 1] = 0;
    trailUvs[i * 4 + 2] = u;
    trailUvs[i * 4 + 3] = 1;
    if (i < trailMax - 1) {
      const a = i * 2,
        b = a + 1,
        c = a + 2,
        d = a + 3;
      trailIndices.push(a, b, c, b, d, c);
    }
  }
  const trailGeo = new T.BufferGeometry();
  trailGeo.setAttribute("position", new T.BufferAttribute(trailPositions, 3));
  trailGeo.setAttribute("uv", new T.BufferAttribute(trailUvs, 2));
  trailGeo.setIndex(trailIndices);
  const trailUniforms = { uOpacity: { value: 0 }, uLightMode: { value: 0 } };
  const trailMesh = new T.Mesh(
    trailGeo,
    new T.ShaderMaterial({
      uniforms: trailUniforms,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float uOpacity, uLightMode;
        varying vec2 vUv;
        void main() {
          // Soft cross-ribbon profile + clean head-to-tail fade
          float crossEdge = sin(vUv.y * 3.14159265);
          float lengthFade = smoothstep(0.0, 0.16, vUv.x) * pow(1.0 - vUv.x, 1.45);
          float alpha = pow(crossEdge, 1.55) * lengthFade * uOpacity;
          vec3 darkCol = mix(vec3(0.72, 0.86, 1.0), vec3(0.96, 0.98, 1.0), crossEdge);
          vec3 lightCol = mix(vec3(0.32, 0.44, 0.66), vec3(0.56, 0.68, 0.86), crossEdge);
          gl_FragColor = vec4(mix(darkCol, lightCol, uLightMode), alpha);
        }`,
    }),
  );
  trailMesh.frustumCulled = false;
  trailMesh.visible = false;
  scene.add(trailMesh);

  let sampleAccum = 0;
  let lastTime = -999;

  return (controller, dt, reduced) => {
    const { cord, end } = controller.path;
    const t = controller.time;
    const isReplay = !controller.intro;
    const pivot = controller.intro ? controller.path.anchor : controller.path.pivot;
    const lightMode =
      typeof document !== "undefined" && !document.documentElement.classList.contains("dark") ? 1 : 0;

    webUniforms.uLightMode.value = lightMode;
    ringUniforms.uLightMode.value = lightMode;
    flareUniforms.uLightMode.value = lightMode;
    trailUniforms.uLightMode.value = lightMode;

    // Reset trail buffer cleanly between Zip-Over and Flip-Return so no line spans off-screen
    const inZip = !reduced && isReplay && t >= -launch + 0.14 && t <= -0.02;
    const inFlip = !reduced && isReplay && t >= duration - 0.04 && t <= contact + 0.24;
    if (!inZip && !inFlip || t < lastTime - 0.1) {
      trailCount = 0;
      sampleAccum = 0;
      trailMesh.visible = false;
    }
    lastTime = t;

    // --- 1. Update dynamic silk web strand ---
    rope.visible = cord > 0.001;
    if (rope.visible) {
      axis.subVectors(pivot, end);
      const fullLen = axis.length();
      const len = fullLen * cord;
      rope.scale.set(1, len, 1);
      rope.position.copy(end);
      // During initial shoot (t < 0) strand shoots OUT from wrist; on release (t >= duration) retracts UP to sky
      if (t >= duration) rope.position.lerp(pivot, 1 - cord);
      rope.quaternion.setFromUnitVectors(up, axis.normalize());

      webUniforms.uTime.value = controller.clock;
      // Crisp high-frequency silk whip on overhead shot + gentle wind curl on flip release
      const shootWhip =
        isReplay && t < -launch + 0.48
          ? ease((t + launch - 0.18) / 0.07) * (1 - ease((t + launch - 0.32) / 0.16))
          : 0;
      const releaseWhip = isReplay && t > duration ? ease((t - duration) / 0.18) : 0;
      webUniforms.uWhip.value = 0.024 * shootWhip + 0.026 * releaseWhip;
      webUniforms.uWaveFreq.value = releaseWhip > 0.05 ? 8.5 : 16.0;
      webUniforms.uShimmer.value = isReplay && (t < 0 || (t >= 0.24 && t <= duration)) ? 1.0 : 0.4;
      webUniforms.uOpacity.value = ease(cord / 0.16);
    }

    // --- 2. Update wrist "Thwip!" launch burst ---
    const shootElapsed = t + launch - 0.18;
    const showBurst = !reduced && isReplay && shootElapsed >= 0 && shootElapsed <= 0.3;
    burstGroup.visible = showBurst;
    if (showBurst) {
      const p = shootElapsed / 0.3;
      const pOut = 1 - (1 - p) * (1 - p);
      axis.subVectors(pivot, end).normalize();
      burstGroup.position.copy(end);
      burstGroup.quaternion.setFromUnitVectors(up, axis);
      ringUniforms.uProgress.value = pOut;
      ringUniforms.uAlpha.value = ease(p / 0.14) * (1 - ease((p - 0.34) / 0.66)) * 0.78;
      flareUniforms.uAlpha.value = ease(p / 0.12) * (1 - ease((p - 0.18) / 0.82));
    }

    // --- 3. Update sleek aerodynamic slipstream ribbon (Zip-Over + Return Flip) ---
    if (inZip || inFlip) {
      controller.rig.position("Foot_R", cur);
      cur.z -= 0.08;
      sampleAccum += dt;
      if (trailCount === 0) {
        for (let i = 0; i < trailMax; i++) trailPoints[i].copy(cur);
        trailCount = 1;
      } else if (sampleAccum >= 0.014 || dt === 0) {
        sampleAccum = 0;
        for (let i = trailMax - 1; i > 0; i--) trailPoints[i].copy(trailPoints[i - 1]);
        trailPoints[0].copy(cur);
        trailCount = Math.min(trailMax, trailCount + 1);
      } else {
        trailPoints[0].copy(cur);
      }

      const arcFade = inZip
        ? ease((t + launch - 0.26) / 0.14) * (1 - ease((t + 0.12) / 0.1))
        : ease((t - (duration - 0.02)) / 0.14) * (1 - ease((t - (contact - 0.12)) / 0.28));
      trailUniforms.uOpacity.value = (lightMode ? 0.24 : 0.3) * arcFade;
      trailMesh.visible = trailCount >= 3 && arcFade > 0.005;

      if (trailMesh.visible) {
        for (let i = 0; i < trailMax; i++) {
          const prev = trailPoints[Math.max(0, i - 1)];
          const next = trailPoints[Math.min(trailMax - 1, i + 1)];
          from.subVectors(prev, next);
          if (from.lengthSq() < 1e-8) from.set(0, 1, 0);
          else from.normalize();
          // Perpendicular in camera XY plane so orthographic ribbon stays crisp
          side.set(-from.y, from.x, 0);
          if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
          else side.normalize();
          const u = i / (trailMax - 1);
          const halfWidth = 0.068 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.5);
          const p = trailPoints[i];
          to.copy(p).addScaledVector(side, halfWidth);
          trailPositions[i * 6 + 0] = to.x;
          trailPositions[i * 6 + 1] = to.y;
          trailPositions[i * 6 + 2] = to.z;
          to.copy(p).addScaledVector(side, -halfWidth);
          trailPositions[i * 6 + 3] = to.x;
          trailPositions[i * 6 + 4] = to.y;
          trailPositions[i * 6 + 5] = to.z;
        }
        trailGeo.attributes.position.needsUpdate = true;
      }
    }
  };
}

function disposeResources(scene) {
  const resources = new Set([scene.environment]);
  scene.traverse((node) => {
    if (!node.isMesh) return;
    resources.add(node.geometry);
    if (node.skeleton) resources.add(node.skeleton);
    resources.add(node.material);
    for (const value of Object.values(node.material)) if (value?.isTexture) resources.add(value);
  });
  for (const resource of resources) {
    resource?.dispose();
    resource?.image?.close?.();
  }
}

export async function createStage(canvas, frame, signal) {
  // Select once per mount, retaining animation state across rotations.
  const compact = canvas.clientWidth > 0 && canvas.clientWidth <= 145;
  const response = await fetch(compact ? "/models/character-mobile.glb" : "/models/character.glb", {
    signal,
  });
  if (!response.ok) throw new Error("Unable to load shoulder model");
  const model = await new GLTFLoader().parseAsync(await response.arrayBuffer(), "");
  const scene = new T.Scene();
  scene.add(model.scene);
  let renderer, controller;
  function dispose() {
    controller?.dispose();
    disposeResources(scene);
    renderer?.dispose();
  }
  try {
    signal.throwIfAborted();
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy?.() || 8);
    upgradeMaterials(model.scene, maxAniso);

    const camera = new T.OrthographicCamera(
      (frame.x - x) / scale,
      (frame.x + frame.width - x) / scale,
      (y - frame.y) / scale,
      (y - frame.y - frame.height) / scale,
      0.1,
      24,
    );
    camera.position.z = 10;
    controller = new AnimationController(model);
    const keyLight = lighting(scene, compact);
    const shadow = shadows(scene, controller);
    const updateEffects = createSwingEffects(scene);

    return {
      controller,
      dispose,
      resize(w, h) {
        renderer.setSize(w, h, false);
      },
      draw(dt, reduced) {
        const state = controller.update(dt, reduced);
        const { center } = controller.path;

        // Keep tight key shadow frustum locked onto the miniature across swing & sit
        keyLight.target.position.set(center.x, center.y + 0.38, center.z);
        keyLight.position.copy(keyLight.target.position).add(keyOffset);

        updateEffects(controller, dt, reduced);
        shadow();
        renderer.render(scene, camera);
        return state;
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
