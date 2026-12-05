// Portfolio · main.js: vanilla ES module, no dependencies.

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Reveal on view ---------- */
function initReveal() {
  const items = [...document.querySelectorAll('.reveal')];
  items.forEach((el, i) => el.style.setProperty('--i', i % 8));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
}

/* ---------- Hero spotlight follows pointer ---------- */
function initSpotlight() {
  const hero = document.querySelector('.hero');
  const glow = hero?.querySelector('.hero-glow');
  if (!glow || reduceMotion || !matchMedia('(pointer: fine)').matches) return;
  let frame = 0;
  hero.addEventListener('pointermove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const r = hero.getBoundingClientRect();
      glow.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
      glow.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });
}

/* ---------- Accessible tabs (editor) ---------- */
function initTabs() {
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (dir) { e.preventDefault(); select(tabs[(i + dir + tabs.length) % tabs.length]); }
      });
    });
  });
}

/* ---------- Toast ---------- */
const toastEl = document.querySelector('.toast');
let toastTimer;
function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
}

/* ---------- Command palette (⌘K / Ctrl+K) ---------- */
function initPalette() {
  const dlg = document.getElementById('palette');
  if (!dlg) return;
  const input = dlg.querySelector('input');
  const items = [...dlg.querySelectorAll('[role="option"]')];
  const empty = dlg.querySelector('.palette-empty');
  let active = 0;

  const visible = () => items.filter((li) => !li.hidden);
  const highlight = (idx) => {
    const v = visible();
    if (!v.length) return;
    active = (idx + v.length) % v.length;
    items.forEach((li) => li.setAttribute('aria-selected', 'false'));
    v[active].setAttribute('aria-selected', 'true');
    v[active].scrollIntoView({ block: 'nearest' });
  };

  const open = () => {
    if (dlg.open) return;
    input.value = '';
    filter();
    dlg.showModal();
    input.focus();
  };

  const run = (li) => {
    dlg.close();
    if ('mailAction' in li.dataset) {
      location.href = mailto('Project inquiry');
      toast('Opening your email app…');
    } else if (li.dataset.href) {
      if ('external' in li.dataset) window.open(li.dataset.href, '_blank', 'noopener');
      else location.hash = li.dataset.href;
    }
  };

  function filter() {
    const q = input.value.trim().toLowerCase();
    items.forEach((li) => { li.hidden = q && !li.textContent.toLowerCase().includes(q); });
    empty.hidden = visible().length > 0;
    highlight(0);
  }

  input.addEventListener('input', filter);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); highlight(active + 1); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); highlight(active - 1); }
    if (e.key === 'Enter')     { e.preventDefault(); const v = visible()[active]; if (v) run(v); }
  });
  items.forEach((li) => {
    li.addEventListener('click', () => run(li));
    li.addEventListener('pointermove', () => highlight(visible().indexOf(li)));
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // backdrop click

  document.querySelectorAll('[data-open-palette]').forEach((b) => b.addEventListener('click', open));
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : open(); }
  });

  // Show the right shortcut label per platform
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!isMac) document.querySelectorAll('.kbd-btn kbd').forEach((k) => (k.textContent = 'Ctrl K'));
}

/* ---------- Email: never printed in the HTML, assembled at runtime ---------- */
const MAIL = ['zebicninoslav', 'gmail.com'];
const mailto = (subject = '') =>
  `mailto:${MAIL.join('@')}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

function initMail() {
  document.querySelectorAll('[data-mail]').forEach((a) => {
    a.href = mailto(a.dataset.subject);
  });
}

/* ---------- Project cards: pointer-tracked border light ---------- */
function initCards() {
  if (!matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll('.project').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Selected work: tilt, pointer light, index numbers, tech strip ---------- */
function initWorkMotion() {
  const section = document.querySelector('#work');
  if (!section) return;
  const cards = [...section.querySelectorAll('.project')];
  const total = String(cards.length).padStart(2, '0');

  cards.forEach((card, i) => {
    const index = document.createElement('span');
    index.className = 'work-index';
    index.setAttribute('aria-hidden', 'true');
    index.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${total}`;
    (card.querySelector('.project-body') || card).append(index);
    const glow = document.createElement('span');
    glow.className = 'work-glow';
    glow.setAttribute('aria-hidden', 'true');
    card.append(glow);
    card.querySelectorAll('.tags li').forEach((li, t) => li.style.setProperty('--t', t));
  });

  // A moving strip with the tech used across the projects, under the heading.
  const head = section.querySelector('.section-head');
  const tech = [...new Set(cards.flatMap((c) => [...c.querySelectorAll('.tags li')].map((li) => li.textContent.trim())))];
  if (head && tech.length) {
    const strip = document.createElement('div');
    strip.className = 'work-marquee';
    strip.setAttribute('aria-hidden', 'true');
    const row = tech.map((t) => `<span>${t.replace(/[<>&]/g, '')}</span>`).join('');
    strip.innerHTML = `<div class="work-marquee-track">${row}${row}</div>`;
    head.after(strip);
  }

  if (reduceMotion || !matchMedia('(pointer: fine)').matches) return;
  const MAX = 5; // degrees
  cards.forEach((card) => {
    let frame = 0;
    card.addEventListener('pointerenter', () => card.classList.add('is-tilting'));
    card.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        // Wide featured cards tilt less sideways, so they don't swing.
        const k = r.width > 900 ? 0.45 : 1;
        card.style.setProperty('--ry', `${((x - 0.5) * MAX * 2 * k).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${((0.5 - y) * MAX * 2).toFixed(2)}deg`);
        card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
    });
    card.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

initMail();
initCards();
initReveal();
initSpotlight();
initTabs();
initPalette();
initWorkMotion();
