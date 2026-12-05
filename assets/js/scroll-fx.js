// Smooth scrolling with inertia and gentle parallax.
// Only for a mouse wheel on desktop; touch, keyboard, scrollbars and anchor links
// keep working natively. Off for reduced motion.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

function scrollable(el, dy) {
  // An element under the pointer that can still scroll in this direction keeps the wheel.
  for (let n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const s = getComputedStyle(n);
    if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) {
      if ((dy < 0 && n.scrollTop > 0) || (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1)) return true;
    }
  }
  return false;
}

function initSmooth() {
  if (reduce || !fine) return;
  let target = scrollY, current = scrollY, raf = 0, animating = false, last = 0;
  const max = () => document.documentElement.scrollHeight - innerHeight;

  const step = (now) => {
    // Time-based easing, so it feels the same at 60 Hz, 144 Hz or on a slow machine.
    const dt = last ? Math.min(64, now - last) : 16.7;
    last = now;
    current += (target - current) * (1 - Math.pow(0.9, dt / 16.7));
    if (Math.abs(target - current) < 0.5) current = target;
    animating = true;
    scrollTo({ top: current, behavior: 'instant' }); // the site's CSS asks for smooth scrolling, which would fight this loop
    if (current !== target) raf = requestAnimationFrame(step);
    else { raf = 0; last = 0; requestAnimationFrame(() => { animating = false; }); }
  };

  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || document.documentElement.classList.contains('case-open')) return;
    let dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    if (Math.abs(e.deltaX) > Math.abs(dy) || scrollable(e.target, dy)) return;
    // Touchpads send many small steps and already feel smooth: leave them alone.
    if (e.deltaMode === 0 && Math.abs(dy) < 40 && !Number.isInteger(e.deltaY)) return;
    e.preventDefault();
    if (!raf) { target = current = scrollY; }
    target = Math.max(0, Math.min(max(), target + dy));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: false });

  // Keyboard, scrollbar, anchor links: follow them instead of fighting them.
  addEventListener('scroll', () => { if (!animating) { target = current = scrollY; if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; } } }, { passive: true });
  // Anchor links use the browser's own smooth scrolling (CSS scroll-behavior + scroll-padding-top).
}

function initParallax() {
  if (reduce) return;
  const items = [
    ['.hero-copy', -0.12], ['.hero .editor', 0.08], ['.section-head', 0.06],
  ].flatMap(([sel, speed]) => [...document.querySelectorAll(sel)].map((el) => ({ el, speed })));
  if (!items.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const mid = innerHeight / 2;
    items.forEach(({ el, speed }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const off = (r.top + r.height / 2 - mid) * speed;
      el.style.setProperty('translate', `0 ${off.toFixed(1)}px`);
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

initSmooth();
initParallax();
