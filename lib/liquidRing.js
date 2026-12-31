// A closed torus mesh. The two angles wrap at each seam, so only the triangle
// indices need a buffer. The vertex shader animates the surface and its normal.
const vertex = `#version 300 es
uniform float time;
uniform vec2 pull;
uniform float hover;
out vec3 normal;
out vec3 point;

vec3 surface(float a, float b) {
  float t = time;
  vec2 radial = vec2(cos(a), sin(a));
  float near = max(0., dot(radial, pull));
  float radius = .679 + .021*hover + (1.-.63*hover) *
    (.063*cos(3.*a+t) + .034*cos(4.*a-.8*t) + .017*sin(5.*a+1.6*t));
  float tube = .292 - .024*hover + .043*sin(3.*a-1.3*t) + .019*cos(5.*a+t)
       + .012*sin(5.*a-3.*b+t)*cos(2.*b-t) + .006*sin(9.*a+3.*b-1.2*t);
  float z = .13*sin(2.*a+t) + .046*sin(4.*a-1.4*t);
  vec3 p = vec3(radial * (radius + tube*cos(b)), z + tube*sin(b));
  p.xy += .08*pull*near*near;
  p.z += .28*dot(p.xy, pull);
  return p;
}
void main() {
  float a = float(gl_VertexID / 64) * 6.2831853/144.;
  float b = float(gl_VertexID % 64) * 6.2831853/64.;
  point = surface(a,b);
  normal = normalize(cross(surface(a+.005,b)-point, surface(a,b+.005)-point));
  gl_Position = vec4(point.xy/1.17, -point.z, 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform float time;
in vec3 normal;
in vec3 point;
out vec4 color;
float band(float x) { return exp(-x*x); }
void main() {
  // Alternating soft boxes and dark strips reflected in polished silver.
  vec3 r = reflect(vec3(0.,0.,-1.),normalize(normal));
  float t = dot(r,vec3(.28,.85,-.22)) + .145*sin(5.*r.x+1.8*r.z) + .05*cos(10.*r.z);
  float silver = mix(.55+.35*r.y, .9, smoothstep(-.88,-.82,t))
    - .84*smoothstep(-.64,-.57,t) + .55*smoothstep(-.54,-.05,t) + .33*smoothstep(-.03,.05,t)
    - .54*smoothstep(.18,.23,t) - .32*smoothstep(.23,.5,t)
    + .27*smoothstep(.51,.54,t) + .73*smoothstep(.54,.94,t)
    + .65*band((t+.48)*39.) - .9*band((t+.1)*42.) + .64*band((t-.425)*63.);
  float q = 1.86*point.x + sin(4.2*point.y-3.*point.z+time*.7) + .24*r.x + .1*r.y;
  float paint = 1.-smoothstep(.56,.6,abs(q+.2));
  vec3 glacier = vec3(.44, .76, 1.) * (.72 + dot(vec3(-.13, .23, .16), r) + .12 * sin(6. * t));
  float light = pow(max(0.,dot(r,vec3(.22,.9,.38))),17.) + pow(max(0.,dot(r,vec3(-.72,.36,.59))),25.);
  float spec = 1.5*light + .88*band((t-.82)*7.) + .46*band((t+.74)*24.) + .38*pow(1.-normal.z,4.);
  color = vec4(mix(vec3(silver*1.11),glacier,paint)+spec,1.);
}`;

export function liquidRing(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: true, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  const indices = new Uint16Array(144 * 64 * 6);
  for (let i = 0; i < 144 * 64; i++) {
    const next = i % 64 === 63 ? i - 63 : i + 1;
    const right = (i + 64) % (144 * 64);
    indices.set([i, right, next, next, right, (next + 64) % (144 * 64)], i * 6);
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(program);
  const clock = gl.getUniformLocation(program, "time");
  const pull = gl.getUniformLocation(program, "pull");
  const hover = gl.getUniformLocation(program, "hover");
  let heat = 0, targetHeat = 0;
  let frame, previous = 0, elapsed = 0, x = 0, y = 0, tx = 0, ty = 0;

  function draw(now) {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(50, now - previous);
    elapsed += dt * (.00087 + heat * .00048);
    previous = now;
    const ease = 1 - Math.exp(-dt / 92);
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    heat += (targetHeat - heat) * ease;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(clock, elapsed);
    gl.uniform2f(pull, x, y);
    gl.uniform1f(hover, heat);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    if (!canvas.classList.contains("painted")) canvas.classList.add("painted");
  }
  function move(event) {
    const rect = canvas.getBoundingClientRect();
    const dx = (event.clientX - rect.left) / rect.width - .5;
    const dy = .5 - (event.clientY - rect.top) / rect.height;
    const distance = Math.hypot(dx, dy);
    const force = Math.max(0, 1 - distance / 1.55);
    targetHeat = Math.max(0, 1 - distance / .85);
    tx = dx * 2.4 * force;
    ty = dy * 2.4 * force;
  }
  function reset() { tx = ty = targetHeat = 0; }
  function release(event) { if (event.pointerType !== "mouse") reset(); }
  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    reset();
    canvas.classList.remove("painted");
  }
  const resize = new ResizeObserver(() => {
    const size = Math.min(512, Math.ceil(canvas.clientWidth * Math.max(1.5, devicePixelRatio)));
    canvas.width = canvas.height = size;
    gl.viewport(0, 0, size, size);
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
    else if (!frame && !gl.isContextLost()) frame = requestAnimationFrame(draw);
  });
  observer.observe(canvas);
  const container = canvas.closest(".cover");
  container.addEventListener("pointermove", move);
  container.addEventListener("pointerleave", reset);
  container.addEventListener("pointerup", release);
  container.addEventListener("pointercancel", reset);
  window.addEventListener("blur", reset);
  canvas.addEventListener("webglcontextlost", stop);
  return () => {
    stop();
    resize.disconnect();
    observer.disconnect();
    container.removeEventListener("pointermove", move);
    container.removeEventListener("pointerleave", reset);
    container.removeEventListener("pointerup", release);
    container.removeEventListener("pointercancel", reset);
    window.removeEventListener("blur", reset);
    canvas.removeEventListener("webglcontextlost", stop);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
