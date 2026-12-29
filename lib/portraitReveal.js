import * as THREE from "three";

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Dual-portrait WebGL molten reveal shader inspired by rinlayheang.me:
// - 4-octave FBM noise burn front with multi-tone crimson-gold (#ff4d2e -> #ffd43b -> #fff4b8) embers
// - Bi-directional cursor brush-trail reveal that cleanly swaps the full silhouette
//   (no leftover hair/ears sticking around the mask when brushing across portraits)
const FRAGMENT_SHADER = `
uniform sampler2D uPhoto;
uniform sampler2D uAlt;
uniform sampler2D uTrail;
uniform float uProgress;
uniform vec3 uGlow;
uniform vec3 uEmber;
uniform vec2 uPhotoOffset;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 photoUv = clamp(vUv + uPhotoOffset, 0.0, 1.0);
  vec4 photo = texture2D(uPhoto, photoUv);
  vec4 alt = texture2D(uAlt, vUv);

  // Full-portrait FBM noise burn front sweeping uProgress 0 (alt) <-> 1 (photo)
  float n = fbm(vUv * vec2(4.2, 4.0) + 1.7);
  float edge = 0.072;
  float threshold = uProgress * (1.0 + edge * 2.0) - edge;
  float revealed = 1.0 - smoothstep(threshold - edge * 0.35, threshold + edge * 0.35, n);
  float burnGlow = 1.0 - smoothstep(0.0, edge, abs(n - threshold));

  // Cursor brush trail perturbed by FBM noise with intense molten rim
  float trail = texture2D(uTrail, vUv).a + (n - 0.5) * 0.34;
  float trailMask = smoothstep(0.28, 0.54, trail);
  float trailGlow = pow(4.0 * trailMask * (1.0 - trailMask), 3.6) * 0.88;

  // Clean full-silhouette flip under cursor (no leftover hair/ear artifacts around mask)
  float showPhoto = mix(revealed, 1.0 - revealed, trailMask);
  vec4 color = mix(
    vec4(alt.rgb * alt.a, alt.a),
    vec4(photo.rgb * photo.a, photo.a),
    showPhoto
  );

  // Multi-tone plasma ember: outer crimson-amber -> golden core -> white-hot peak
  float silhouette = max(photo.a, alt.a);
  float glow = clamp(burnGlow + trailGlow, 0.0, 1.0) * silhouette;
  vec3 emberColor = mix(uEmber, uGlow, smoothstep(0.15, 0.72, glow));
  emberColor = mix(emberColor, vec3(1.0, 0.96, 0.78), smoothstep(0.78, 1.0, glow) * 0.55);

  color.rgb += emberColor * glow;
  color.a = max(color.a, glow);
  gl_FragColor = color;
}
`;

export function mountPortraitReveal({
  container,
  canvas,
  photoImg,
  altImg,
  initialLayer = "alt",
  glowHex = "#ffd43b",
  emberHex = "#ff4d2e",
  photoOffset = [0, 0],
  onContextLost,
  onContextRestored,
}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const photoTex = new THREE.Texture(photoImg);
  photoTex.minFilter = THREE.LinearFilter;
  photoTex.magFilter = THREE.LinearFilter;
  photoTex.generateMipmaps = false;
  photoTex.needsUpdate = true;

  const altTex = new THREE.Texture(altImg);
  altTex.minFilter = THREE.LinearFilter;
  altTex.magFilter = THREE.LinearFilter;
  altTex.generateMipmaps = false;
  altTex.needsUpdate = true;

  // Offscreen 2D trail canvas (192px wide, aspect-matched to portrait)
  const aspect =
    (photoImg.naturalHeight || 1254) / Math.max(1, photoImg.naturalWidth || 1254);
  const trailCanvas = document.createElement("canvas");
  trailCanvas.width = 192;
  trailCanvas.height = Math.max(1, Math.round(192 * aspect));
  const trailCtx = trailCanvas.getContext("2d");

  const trailTex = new THREE.CanvasTexture(trailCanvas);
  trailTex.minFilter = THREE.LinearFilter;
  trailTex.magFilter = THREE.LinearFilter;
  trailTex.generateMipmaps = false;

  const startProgress = initialLayer === "photo" ? 1 : 0;
  let progress = startProgress;
  let target = startProgress;
  let duration = 1.3;
  let paused = false;
  let inView = true;
  let contextLost = false;
  let disposed = false;
  let rafId = 0;
  let lastTime = 0;
  let idleTime = 0;
  let hasTrail = false;
  let prevPoint = null;

  const uniforms = {
    uPhoto: { value: photoTex },
    uAlt: { value: altTex },
    uTrail: { value: trailTex },
    uProgress: { value: startProgress },
    uGlow: { value: new THREE.Color(glowHex) },
    uEmber: { value: new THREE.Color(emberHex) },
    uPhotoOffset: { value: new THREE.Vector2(photoOffset[0], photoOffset[1]) },
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });

  const quad = new THREE.Mesh(geometry, material);
  scene.add(quad);

  function resize() {
    if (disposed || contextLost) return;
    const rect = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderOnce();
  }

  function renderOnce() {
    if (disposed || contextLost) return;
    renderer.render(scene, camera);
  }

  function stampAt(nx, ny, rectWidth) {
    if (!trailCtx) return;
    const tx = nx * trailCanvas.width;
    const ty = ny * trailCanvas.height;
    const r = (90 / Math.max(1, rectWidth)) * trailCanvas.width;

    trailCtx.globalCompositeOperation = "lighter";

    const drawDab = (x, y) => {
      const grad = trailCtx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.35)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      trailCtx.fillStyle = grad;
      trailCtx.beginPath();
      trailCtx.arc(x, y, r, 0, Math.PI * 2);
      trailCtx.fill();
    };

    if (prevPoint) {
      const dx = tx - prevPoint.x;
      const dy = ty - prevPoint.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / Math.max(1, r * 0.35)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        drawDab(prevPoint.x + dx * t, prevPoint.y + dy * t);
      }
    } else {
      drawDab(tx, ty);
    }

    prevPoint = { x: tx, y: ty };
    trailTex.needsUpdate = true;
    hasTrail = true;
    idleTime = 0;
    wake();
  }

  function decayTrail(dt) {
    if (!trailCtx || !hasTrail) return;
    // Frame-rate-independent equivalent of rinlayheang.me's 0.045/frame at 60Hz
    const decay = 1 - Math.pow(1 - 0.045, dt * 60);
    trailCtx.globalCompositeOperation = "destination-out";
    trailCtx.fillStyle = `rgba(0, 0, 0, ${decay.toFixed(4)})`;
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
    trailTex.needsUpdate = true;
  }

  function clearTrail() {
    if (!trailCtx) return;
    trailCtx.globalCompositeOperation = "source-over";
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    trailTex.needsUpdate = true;
    hasTrail = false;
  }

  function tick(now) {
    rafId = 0;
    if (disposed || contextLost || paused || !inView || document.hidden) return;

    const dt = lastTime ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000)) : 1 / 60;
    lastTime = now;

    // Advance burn sweep linearly over duration (1.3s default)
    let animatingProgress = false;
    if (progress !== target) {
      const step = dt / Math.max(0.05, duration);
      if (progress < target) {
        progress = Math.min(target, progress + step);
      } else {
        progress = Math.max(target, progress - step);
      }
      uniforms.uProgress.value = progress;
      animatingProgress = true;
      idleTime = 0;
    }

    if (hasTrail) {
      decayTrail(dt);
    }

    renderOnce();

    if (!animatingProgress) {
      idleTime += dt;
      if (idleTime >= 2.5) {
        if (hasTrail) {
          clearTrail();
          renderOnce();
        }
        lastTime = 0;
        return; // Sleep at 0% idle GPU/CPU
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function wake() {
    if (disposed || contextLost || paused || !inView || document.hidden) return;
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTime = 0;
  }

  function handlePointerMove(event) {
    if (disposed || contextLost || paused || !inView || document.hidden) return;
    // Skip painting when hovering the portrait toggle button itself
    if (event.target instanceof Element && event.target.closest(".hero-switch")) {
      prevPoint = null;
      return;
    }
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;

    // Match rinlayheang.me's 10% bleed buffer around portrait bounds
    if (nx < -0.1 || nx > 1.1 || ny < -0.1 || ny > 1.1) {
      prevPoint = null;
      return;
    }

    stampAt(nx, ny, rect.width);
  }

  function resetPointer() {
    prevPoint = null;
  }

  function handleVisibility() {
    if (document.hidden) {
      stopLoop();
    } else if (progress !== target || hasTrail) {
      wake();
    }
  }

  function handleContextLost(e) {
    e.preventDefault();
    contextLost = true;
    stopLoop();
    onContextLost?.();
  }

  function handleContextRestored() {
    contextLost = false;
    photoTex.needsUpdate = true;
    altTex.needsUpdate = true;
    trailTex.needsUpdate = true;
    resize();
    onContextRestored?.();
    if (progress !== target || hasTrail) wake();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) {
      stopLoop();
      prevPoint = null;
    } else if (progress !== target || hasTrail) {
      wake();
    }
  });
  intersectionObserver.observe(container);

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("pointerup", resetPointer, { passive: true });
  window.addEventListener("pointercancel", resetPointer, { passive: true });
  document.addEventListener("pointerleave", resetPointer, { passive: true });
  document.addEventListener("visibilitychange", handleVisibility);
  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);

  resize();

  return {
    show(layer, options = {}) {
      if (disposed) return;
      target = layer === "photo" ? 1 : 0;
      duration = options.duration ?? 1.3;
      idleTime = 0;
      if (options.immediate) {
        progress = target;
        uniforms.uProgress.value = progress;
        clearTrail();
        renderOnce();
        return;
      }
      wake();
    },
    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      if (paused) {
        stopLoop();
      } else if (progress !== target || hasTrail) {
        wake();
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", resetPointer);
      window.removeEventListener("pointercancel", resetPointer);
      document.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      geometry.dispose();
      material.dispose();
      photoTex.dispose();
      altTex.dispose();
      trailTex.dispose();
      renderer.dispose();
    },
  };
}
