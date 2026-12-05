// Hero: a field of points that moves like the surface of a river.
// The pointer sends ripples across it; it calms down when the hero leaves the screen.
// WebGL 1, no libraries. Off for reduced motion and when WebGL is missing.

const hero = document.querySelector('.hero');
const bg = hero?.querySelector('.hero-bg');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const VERT = `
attribute vec2 a;                 // grid position, x in -1..1, z in 0..1 (0 = near)
uniform float t, aspect, dpr;
uniform vec2 m;                   // pointer on the surface (x, z)
uniform float mStrength;
uniform vec3 rip[4];              // recent taps: x, z, start time
varying float vFade, vH;

float wave(vec2 p){
  return sin(p.x * 3.1 + t * 0.9) * 0.06
       + sin(p.y * 7.0 - t * 1.3 + p.x * 1.7) * 0.045
       + sin((p.x + p.y) * 11.0 + t * 1.9) * 0.018;
}
void main(){
  vec2 p = a;
  float h = wave(p);
  float d = distance(p, m);
  h += exp(-d * d * 18.0) * 0.16 * mStrength;                         // swell under the pointer
  h += sin(d * 26.0 - t * 6.0) * exp(-d * 5.0) * 0.035 * mStrength;   // rings around it
  for (int i = 0; i < 4; i++) {
    float age = t - rip[i].z;
    if (age > 0.0 && age < 3.0) {
      float dr = distance(p, rip[i].xy);
      float front = age * 0.55;
      h += sin((dr - front) * 30.0) * exp(-abs(dr - front) * 14.0) * 0.07 * (1.0 - age / 3.0);
    }
  }
  // Simple perspective: the far edge (z = 1) is higher on screen and smaller.
  float z = 1.0 + p.y * 3.2;
  vec3 pos = vec3(p.x * 2.4, -0.55 + h, z);
  gl_Position = vec4(pos.x / pos.z / aspect * 1.25, (pos.y + p.y * 0.85) / pos.z * 1.6 + 0.05, 0.0, 1.0);
  gl_PointSize = (3.4 * dpr / pos.z) * (1.0 + max(h, 0.0) * 5.0);
  vFade = smoothstep(1.0, 0.55, p.y) * smoothstep(0.0, 0.12, p.y) * smoothstep(1.0, 0.75, abs(p.x));
  vH = h;
}`;
const FRAG = `
precision mediump float;
uniform vec3 c1, c2;
varying float vFade, vH;
void main(){
  vec2 q = gl_PointCoord - 0.5;
  float r = dot(q, q);
  if (r > 0.25) discard;
  float soft = smoothstep(0.25, 0.0, r);
  vec3 col = mix(c1, c2, clamp(vH * 4.0 + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(col, soft * vFade * clamp(0.5 + vH * 3.0, 0.18, 1.0));
}`;

function accentRGB() {
  // The site's accent colour, read through a probe element (it is defined in oklch).
  const probe = document.createElement('span');
  probe.style.color = 'var(--accent)';
  document.body.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  const nums = c.match(/[\d.]+/g)?.map(Number) || [110, 231, 183];
  if (c.startsWith('oklch') || c.startsWith('color(')) return [0.43, 0.9, 0.72];
  return nums.slice(0, 3).map((n) => n / 255);
}

function init() {
  if (!hero || !bg || reduce) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-river';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  bg.append(canvas);

  const small = innerWidth < 760;
  const NX = small ? 110 : 200, NZ = small ? 60 : 110;
  const pts = new Float32Array(NX * NZ * 2);
  let k = 0;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { pts[k++] = (i / (NX - 1)) * 2 - 1; pts[k++] = j / (NZ - 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

  const U = (n) => gl.getUniformLocation(prog, n);
  const u = { t: U('t'), aspect: U('aspect'), dpr: U('dpr'), m: U('m'), ms: U('mStrength'), rip: U('rip'), c1: U('c1'), c2: U('c2') };
  const acc = accentRGB();
  gl.uniform3f(u.c1, 0.25, 0.45, 0.95);
  gl.uniform3f(u.c2, acc[0], acc[1], acc[2]);

  const ripples = new Float32Array(12).fill(-10);
  let ri = 0;
  const mouse = { x: 0, z: 0.4, tx: 0, tz: 0.4, s: 0, ts: 0 };
  const start = performance.now();
  const now = () => (performance.now() - start) / 1000;

  function toSurface(e) {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    return { x: (nx * 2 - 1) * 1.1, z: Math.max(0, Math.min(1, (1 - ny) * 1.6 - 0.1)) };
  }
  hero.addEventListener('pointermove', (e) => { const s = toSurface(e); mouse.tx = s.x; mouse.tz = s.z; mouse.ts = 1; });
  hero.addEventListener('pointerleave', () => { mouse.ts = 0; });
  hero.addEventListener('pointerdown', (e) => {
    const s = toSurface(e);
    ripples.set([s.x, s.z, now()], ri * 3);
    ri = (ri + 1) % 4;
  });

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.aspect, r.width / Math.max(1, r.height) / 1.6);
    gl.uniform1f(u.dpr, dpr);
  }
  addEventListener('resize', size);
  size();

  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(hero);

  function frame() {
    raf = 0;
    if (!visible || document.hidden) return;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.z += (mouse.tz - mouse.z) * 0.06;
    mouse.s += (mouse.ts - mouse.s) * 0.04;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.t, now());
    gl.uniform2f(u.m, mouse.x, mouse.z);
    gl.uniform1f(u.ms, mouse.s);
    gl.uniform3fv(u.rip, ripples);
    gl.drawArrays(gl.POINTS, 0, NX * NZ);
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame); });
  raf = requestAnimationFrame(frame);
  hero.classList.add('has-river');
}

init();
