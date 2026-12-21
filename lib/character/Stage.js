import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AnimationController } from "./AnimationController.js";
import { shoulder } from "./Framing.js";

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

// A single transparent contact shadow receiver, clipped precisely to Mao
// Seavik's measured shoulder seam and rounded outer navy sleeve, combining a
// tight ambient-occlusion contact core with a soft studio penumbra.
function shadows(scene, controller) {
  const uniforms = {
    seat: { value: new T.Vector2() },
    glove: { value: new T.Vector2() },
    boots: { value: new T.Vector2() },
    weight: { value: new T.Vector2() },
    knees: { value: new T.Vector2() },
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

        float seatedAlpha = 0.56*hipsCore + 0.44*hipsSoft
                          + (0.48*palmCore + 0.28*palmSoft)*glove.y
                          + 0.30*legs;
        float alpha = weight.x*seatedAlpha + weight.y*0.84*feet;
        gl_FragColor=vec4(.008,.014,.038,clip*min(.90,alpha));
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
    uniforms.boots.value.set(at("Foot_R"), at("Foot_L"));
    uniforms.knees.value.set(at("Shin_R"), at("Shin_L"));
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
    const up = new T.Vector3(0, 1, 0),
      axis = new T.Vector3();

    // Smooth pearl-sheen tensile silk web strand
    const rope = new T.Mesh(
      new T.CylinderGeometry(0.0058, 0.0074, 1, 14).translate(0, 0.5, 0),
      new T.MeshPhysicalMaterial({
        color: 0xf2f7ff,
        roughness: 0.2,
        metalness: 0.04,
        clearcoat: 0.82,
        clearcoatRoughness: 0.16,
        sheen: 0.85,
        sheenColor: new T.Color(0xffffff),
        envMapIntensity: 1.35,
      }),
    );
    scene.add(rope);

    return {
      controller,
      dispose,
      resize(w, h) {
        renderer.setSize(w, h, false);
      },
      draw(dt, reduced) {
        const state = controller.update(dt, reduced);
        const { cord, end, center } = controller.path;

        // Keep tight key shadow frustum locked onto the miniature across swing & sit
        keyLight.target.position.set(center.x, center.y + 0.38, center.z);
        keyLight.position.copy(keyLight.target.position).add(keyOffset);

        const pivot = controller.intro ? controller.path.anchor : controller.path.pivot;
        rope.visible = cord > 0.001;
        if (rope.visible) {
          axis.subVectors(pivot, end);
          rope.scale.y = axis.length() * cord;
          rope.position.copy(end);
          if (controller.time > 0) rope.position.lerp(pivot, 1 - cord);
          rope.quaternion.setFromUnitVectors(up, axis.normalize());
        }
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
