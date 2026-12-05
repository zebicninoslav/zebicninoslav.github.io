// Selected work, the expert layer: WebGL liquid images, a stacking deck on scroll,
// a cursor that turns into a call to action, and titles that decode into place.
// Each part switches itself off when the browser can't do it or motion is reduced.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const section = document.querySelector('#work');

/* ---------- 1. Liquid image: one WebGL canvas moved into the hovered card ---------- */
const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D tex;
uniform vec2 res, img, mouse, vel, align;
uniform float time, hover;
vec2 cover(vec2 px){ float s = max(res.x / img.x, res.y / img.y); vec2 size = img * s; return (px - (res - size) * align) / size; }
void main(){
  vec2 px = vec2(v.x, 1. - v.y) * res;
  vec2 d = px - mouse;
  float r = length(d);
  float f = exp(-r * r / (2. * 160. * 160.)) * hover;          // strength around the pointer
  float wave = sin(r * .045 - time * 5.) * 2.2 * f;            // ripple rings
  vec2 bulge = -d * .10 * f;                                   // lens towards the pointer
  vec2 q = px + bulge + normalize(d + .0001) * wave;
  vec2 shift = vel * (1.6 * f + .15 * hover);                  // colour split follows the movement
  vec2 uv = cover(q);
  float rC = texture2D(tex, cover(q + shift)).r;
  float gC = texture2D(tex, uv).g;
  float bC = texture2D(tex, cover(q - shift)).b;
  vec3 col = vec3(rC, gC, bC);
  col += f * .06;                                              // a little light under the pointer
  gl_FragColor = vec4(col, 1.);
}`;

function initLiquid() {
  if (reduce || !fine) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'work-liquid';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { res: u('res'), img: u('img'), mouse: u('mouse'), vel: u('vel'), align: u('align'), time: u('time'), hover: u('hover') };
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let host = null, image = null, raf = 0, hover = 0, target = 0, t0 = performance.now();
  const m = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };

  function frame(now) {
    hover += (target - hover) * 0.08;
    m.x += (m.tx - m.x) * 0.18; m.y += (m.ty - m.y) * 0.18;
    m.vx *= 0.9; m.vy *= 0.9;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.res, canvas.width / dpr, canvas.height / dpr);
    gl.uniform2f(U.mouse, m.x, m.y);
    gl.uniform2f(U.vel, Math.max(-24, Math.min(24, m.vx)), Math.max(-24, Math.min(24, m.vy)));
    gl.uniform1f(U.time, (now - t0) / 1000);
    gl.uniform1f(U.hover, hover);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.style.opacity = Math.min(1, hover * 1.6).toFixed(3);
    if (target === 0 && hover < 0.01) { canvas.remove(); host = null; raf = 0; return; }
    raf = requestAnimationFrame(frame);
  }

  section.querySelectorAll('.project-visual--shot').forEach((visual) => {
    const img = visual.querySelector('img');
    if (!img) return;
    visual.addEventListener('pointerenter', (e) => {
      if (!img.complete || !img.naturalWidth) return;
      const r = visual.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      if (host !== visual) {
        canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
        visual.prepend(canvas);
        host = visual;
      }
      if (image !== img) {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        image = img;
      }
      const featured = visual.closest('.project--featured');
      gl.uniform2f(U.img, img.naturalWidth, img.naturalHeight);
      gl.uniform2f(U.align, featured ? 0 : 0.5, 0);   // same as the CSS object-position
      m.x = m.tx = e.clientX - r.left; m.y = m.ty = e.clientY - r.top;
      target = 1;
      if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); }
    });
    visual.addEventListener('pointermove', (e) => {
      const r = visual.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      m.vx += (x - m.tx) * 0.35; m.vy += (y - m.ty) * 0.35;
      m.tx = x; m.ty = y;
    });
    visual.addEventListener('pointerleave', () => { target = 0; });
  });
}

/* ---------- 2. Deck: featured cards stick and sink back as the next one slides over ---------- */
function initDeck() {
  if (reduce) return;
  const featured = [...section.querySelectorAll('.project--featured')];
  if (featured.length < 2) return;
  const wide = matchMedia('(min-width: 861px) and (min-height: 700px)');
  section.classList.toggle('has-deck', wide.matches);
  wide.addEventListener('change', () => { section.classList.toggle('has-deck', wide.matches); update(); });

  let ticking = false;
  function update() {
    ticking = false;
    featured.forEach((card, i) => {
      const next = featured[i + 1] || card.nextElementSibling;
      if (!section.classList.contains('has-deck') || !next) { card.style.scale = ''; card.style.filter = ''; return; }
      const a = card.getBoundingClientRect();
      const b = next.getBoundingClientRect();
      // 0 when the next card is still below, 1 when it fully covers this one.
      const p = Math.max(0, Math.min(1, (a.bottom - b.top) / a.height));
      card.style.scale = (1 - p * 0.06).toFixed(4);
      card.style.filter = p > 0.001 ? `brightness(${(1 - p * 0.45).toFixed(3)}) blur(${(p * 2).toFixed(2)}px)` : '';
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------- 3. Cursor that becomes the call to action ---------- */
function initCursor() {
  if (reduce || !fine) return;
  const dot = document.createElement('div');
  dot.className = 'work-cursor';
  dot.setAttribute('aria-hidden', 'true');
  dot.innerHTML = '<span></span>';
  document.body.append(dot);
  const label = dot.firstChild;
  let x = 0, y = 0, cx = 0, cy = 0, raf = 0, inside = false;

  const loop = () => {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    dot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = inside || Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(loop) : 0;
  };
  section.addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!inside) { inside = true; cx = x; cy = y; dot.classList.add('is-on'); }
    const shot = e.target.closest('.project-visual--shot');
    const link = e.target.closest('a, button');
    dot.classList.toggle('is-view', !!shot);
    dot.classList.toggle('is-link', !shot && !!link);
    if (shot) label.textContent = (shot.querySelector('.shot-cta')?.textContent || 'Open').replace('↗', '').trim();
    if (!raf) raf = requestAnimationFrame(loop);
  });
  section.addEventListener('pointerleave', () => { inside = false; dot.classList.remove('is-on', 'is-view', 'is-link'); });

  // Magnetic links: they lean towards the pointer.
  section.querySelectorAll('.project-links .link-arrow').forEach((a) => {
    a.addEventListener('pointermove', (e) => {
      const r = a.getBoundingClientRect();
      a.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 8}px ${((e.clientY - r.top) / r.height - 0.5) * 6}px`;
    });
    a.addEventListener('pointerleave', () => { a.style.translate = ''; });
  });
}

/* ---------- 4. Titles decode into place when a card comes into view ---------- */
function initDecode() {
  if (reduce || !('IntersectionObserver' in window)) return;
  const glyphs = '01<>/{}[]=+*#%&ABCDEFGHJKLMNPQRSTUVWXYZ';
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      const title = entry.target;
      const nodes = [];
      const walk = (n) => n.nodeType === 3 ? nodes.push(n) : n.childNodes.forEach(walk);
      walk(title);
      const finals = nodes.map((n) => n.nodeValue);
      const total = finals.join('').length;
      const start = performance.now() + 250;
      const dur = 700;
      const step = (now) => {
        const t = Math.max(0, (now - start) / dur);
        let offset = 0;
        nodes.forEach((n, i) => {
          const f = finals[i];
          n.nodeValue = [...f].map((ch, j) => {
            const k = (offset + j) / total;
            return ch === ' ' || t >= 1 || k < t ? ch : glyphs[(Math.random() * glyphs.length) | 0];
          }).join('');
          offset += f.length;
        });
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  section.querySelectorAll('.project-title').forEach((h) => {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    io.observe(h);
  });
}

if (section) {
  initLiquid();
  initDeck();
  initCursor();
  initDecode();
}
