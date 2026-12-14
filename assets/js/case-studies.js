// Case studies: the project image grows out of its card into a full page about the project
// (View Transitions API, with a plain fade where it isn't supported). Deep links: #case/slotdesk.

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG = 'assets/img/case/';

const CASES = {
  nino: {
    title: 'Nino Studio',
    kicker: 'Live store · Own brand',
    tagline: 'A bilingual WooCommerce store for handmade wooden fishing lures, built without paid add-ons.',
    stack: ['WooCommerce', 'Custom theme', 'Custom plugins', 'i18n SR/EN', 'Multi-currency'],
    links: [['Visit live site', 'https://ninolures.com']],
    challenge: 'Selling handmade lures in Serbia and abroad means two languages, two currencies and local couriers with their own rates. The usual answer is a stack of paid plugins that slow the store down and fight each other.',
    built: [
      'A custom theme designed around the product photos, fast on a phone over mobile data.',
      'Colour swatches tied to product images, so picking a colour shows that exact lure.',
      'A courier and shipping-rate manager for Serbian couriers, with rules by weight and region.',
      'RSD / USD switching and a live "free shipping in Serbia over 6,000 RSD" message in the cart.',
    ],
    details: ['Everything in-house: no page builder and no paid add-ons to renew.', 'Full Serbian and English versions of every page and email.'],
    gallery: [],
  },
  slotdesk: {
    title: 'Slotdesk',
    kicker: 'Open source · Booking for WordPress',
    tagline: 'One plugin for every kind of booking: appointments with staff, events with seats and nightly rentals.',
    stack: ['PHP', 'React', 'REST API', 'WooCommerce', 'Google OAuth', 'Webhooks', 'ICS'],
    links: [['Admin demo', 'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/zebicninoslav/slotdesk/main/playground/blueprint-admin.json'], ['Customer demo', 'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/zebicninoslav/slotdesk/main/playground/blueprint.json'], ['GitHub', 'https://github.com/zebicninoslav/slotdesk']],
    challenge: 'Booking plugins usually do one thing well: a salon gets appointments, a tour company gets events, a cabin gets rentals. Businesses that do more than one end up with two plugins, two calendars and double bookings.',
    built: [
      'One engine for appointments, seated events and day or night rentals, with working hours, breaks and time off per staff member.',
      'An admin calendar (day, week, month) where bookings are created, moved and checked in.',
      'A customer area reached by magic link: reschedule and cancel within your rules, join a waiting list that offers freed slots automatically.',
      'Editable emails, reminders and follow-ups, plus WooCommerce payments and deposits.',
      'Two-way Google Calendar sync with each owner\'s own Google credentials, ICS feeds and HMAC-signed webhooks with retries.',
    ],
    details: ['Busy times from Google block slots in Slotdesk, so nothing gets booked twice.', 'Browser tests cover the booking flow on desktop and mobile, the admin and the integrations.'],
    gallery: ['slotdesk-1', 'slotdesk-2', 'slotdesk-3', 'slotdesk-4'],
  },
  shopdesk: {
    title: 'ShopDesk',
    kicker: 'Free plugin · WordPress.org',
    tagline: 'A calm admin for WooCommerce store owners: today\'s numbers, orders to ship, products and customers in one place.',
    stack: ['WooCommerce', 'React', 'REST API', 'HPOS', 'Plugin Check'],
    links: [['WordPress.org', 'https://wordpress.org/plugins/shopdesk/'], ['Live demo', 'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/zebicninoslav/shopdesk/main/playground/blueprint.json'], ['GitHub', 'https://github.com/zebicninoslav/shopdesk']],
    challenge: 'Store owners who aren\'t technical get lost in the WooCommerce admin. Clients call their agency to ask "how many orders do I have to ship?" or "where do I change a price?".',
    built: [
      'A dashboard with today\'s sales, orders waiting to ship, low stock and a simple sales chart.',
      'Orders: mark shipped with a tracking number, confirm payments, print packing slips.',
      'Products: quick edit of prices and stock, add a product in one short form.',
      'Reports with CSV export, a daily summary email, a simple mode and agency branding for client sites.',
    ],
    details: ['Every REST route checks the right WooCommerce capability, reviewed for the WordPress.org directory.', 'Works with High-Performance Order Storage and passes Plugin Check.'],
    gallery: ['shopdesk-1', 'shopdesk-2', 'shopdesk-3', 'shopdesk-4'],
  },
  'wp-inspector': {
    title: 'WP Inspector',
    kicker: 'Open source · Chrome & Firefox extension',
    tagline: 'Click once on any WordPress site and see what it runs on, what is exposed and what to fix first.',
    stack: ['JavaScript', 'Manifest V3', 'REST API', 'Playwright', 'GitHub Actions'],
    links: [['GitHub', 'https://github.com/zebicninoslav/wp-inspector']],
    challenge: 'The first minutes of every support ticket or audit go to the same questions: which theme, which plugins, which versions, is something leaking? Answering them means View Source, guessing URLs and checking plugin pages one by one.',
    built: [
      'Detection from file paths, version parameters, readme files, REST namespaces, generator tags and plugin HTML comments, across 5 pages of the site.',
      'Known vulnerabilities matched to the exact versions found, and versions compared with wordpress.org.',
      'Security checks: public debug.log, exposed user names, XML-RPC, directory listing, headers, old PHP. Each with a plain fix.',
      'Page speed from the real visit, a health score, and a branded PDF report for clients.',
    ],
    details: ['Runs only when clicked, without cookies, so it sees what a visitor sees.', 'An end-to-end test builds a real WordPress site on every push and checks the extension in Chromium.'],
    gallery: ['wpi-1', 'wpi-2', 'wpi-3'],
  },
  studioshot: {
    title: 'Studioshot',
    kicker: 'Open source · Python + WordPress',
    tagline: 'Phone photos in, clean catalogue images out, right from the WordPress Media Library.',
    stack: ['Python', 'OpenCV', 'Starlette', 'WooCommerce', 'Docker', 'Action Scheduler'],
    links: [['GitHub', 'https://github.com/zebicninoslav/studioshot']],
    challenge: 'Small shops take product photos on the kitchen table. Paid background-removal services cost money per image and send every photo to someone else\'s server.',
    built: [
      'A Python image service: background removal, straightening, colour and light fixes and a soft or contact shadow.',
      'A WooCommerce plugin: process from the Media Library, in bulk or automatically on upload, with a before/after slider.',
      'A background queue with retries, and a backup of every original so any image can be undone.',
    ],
    details: ['It refuses photos it can\'t cut out cleanly instead of making a bad catalogue image.', 'Runs on your own server with Docker. No photo leaves it.'],
    gallery: ['studioshot-1'],
  },
  headless: {
    title: 'Headless WooCommerce Storefront',
    kicker: 'Open source · Headless',
    tagline: 'A React 19 + TypeScript storefront on the WooCommerce Store API, from product grid to checkout.',
    stack: ['React 19', 'TypeScript', 'Store API', 'Vite', 'GitHub Actions'],
    links: [['Live storefront', 'https://zebicninoslav.github.io/headless-storefront/'], ['GitHub', 'https://github.com/zebicninoslav/headless-storefront']],
    challenge: 'Headless stores often lose what WooCommerce does well: real carts, coupons, shipping rules and checkout. The front end has to stay fast without rebuilding the shop logic.',
    built: [
      'Filters, search and a product grid on the official Store API.',
      'A cart drawer with optimistic updates and a free shipping progress bar.',
      'A full checkout, with token-based carts that work across domains.',
      'A small WordPress plugin that handles CORS safely for the storefront\'s domain.',
    ],
    details: ['Deployed to GitHub Pages from CI on every push.'],
    gallery: [],
    image: 'assets/img/headless-storefront.jpg',
  },
  clientdesk: {
    title: 'ClientDesk',
    kicker: 'Open source · Client portal',
    tagline: 'A private portal where agency clients see their projects, share files, ask questions and pay invoices.',
    stack: ['PHP', 'React', 'REST API', 'Roles & capabilities', 'Private files'],
    links: [['Live demo', 'https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/zebicninoslav/clientdesk/main/playground/blueprint.json'], ['GitHub', 'https://github.com/zebicninoslav/clientdesk']],
    challenge: 'Freelancers and small agencies run client work over email threads and shared drives. Files get lost, questions get buried and nobody knows where the project stands.',
    built: [
      'Projects with milestones and progress, visible to the client in a clean front end of its own.',
      'Protected file sharing: files are served only to people on that project.',
      'Requests with replies, so questions don\'t get lost in email.',
      'Invoices with status, and an admin side for the agency.',
    ],
    details: ['Built on WordPress roles and capabilities, so the agency keeps full control.'],
    gallery: ['clientdesk-1', 'clientdesk-2', 'clientdesk-3'],
  },
  ferry: {
    title: 'Ferry',
    kicker: 'Open source · Linux desktop app',
    tagline: 'Drop a file on a wheel to convert, compress, merge or move it. Everything happens on your computer.',
    stack: ['Python', 'GTK 4', 'libadwaita', 'Cairo', 'ffmpeg', 'LibreOffice', 'Wayland'],
    links: [['GitHub', 'https://github.com/zebicninoslav/ferry']],
    challenge: 'Converting a HEIC photo, a video or a document on Linux means a different app or a website every time, and online converters upload your files to strangers.',
    built: [
      'A radial wheel widget drawn with Cairo: files in the middle, Convert / Tools / Actions around them, drag and drop onto the option you want.',
      'Hundreds of conversions across images (RAW included), video, audio, documents, PDF, presentations, spreadsheets, subtitles and archives.',
      'Tools: compress, merge, resize, rotate, split, remove metadata and read text (OCR), plus file actions.',
      'An edge dock on Wayland desktops (gtk4-layer-shell) that opens the wheel when you drag a file to the side of the screen.',
    ],
    details: ['CI starts the real app on Ubuntu under a virtual display, runs conversions and saves screenshots.', 'Every conversion is tested on real sample files and the result type is checked.'],
    gallery: ['ferry-1', 'ferry-2'],
  },
};

const ORDER = Object.keys(CASES);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let overlay = null;
let lastCard = null;

function heroFor(id, card) {
  const c = CASES[id];
  if (c.gallery.length) return `<img src="${IMG}${c.gallery[0]}.jpg" alt="" decoding="async">`;
  if (c.image) return `<img src="${c.image}" alt="" decoding="async">`;
  const visual = card?.querySelector('.project-visual');
  return visual ? visual.innerHTML : '';
}

function render(id, card) {
  const c = CASES[id];
  const i = ORDER.indexOf(id);
  const next = ORDER[(i + 1) % ORDER.length];
  overlay = document.createElement('div');
  overlay.className = 'case';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'case-title');
  overlay.innerHTML = `
    <div class="case-scroll" tabindex="-1">
      <button class="case-close" type="button" aria-label="Close case study">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
      <div class="case-hero ${c.gallery.length || c.image ? '' : 'case-hero--mock'}">${heroFor(id, card)}</div>
      <article class="case-body">
        <p class="case-kicker mono">${String(i + 1).padStart(2, '0')} / ${String(ORDER.length).padStart(2, '0')} · ${esc(c.kicker)}</p>
        <h2 id="case-title" class="case-title">${esc(c.title)}</h2>
        <p class="case-tagline">${esc(c.tagline)}</p>
        <div class="case-meta">
          <div><span class="mono">Role</span>Design, development, testing</div>
          <div><span class="mono">Stack</span><ul class="tags mono">${c.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
          <div class="case-links">${c.links.map(([l, u], k) => `<a class="btn ${k ? 'btn-ghost' : 'btn-primary'} btn-sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join('')}</div>
        </div>
        <section class="case-section"><h3>The problem</h3><p>${esc(c.challenge)}</p></section>
        <section class="case-section"><h3>What I built</h3><ul class="case-list">${c.built.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>
        <section class="case-section"><h3>Details that matter</h3><ul class="case-list case-list--small">${c.details.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>
        ${c.gallery.length > 1 ? `<section class="case-gallery">${c.gallery.slice(1).map((g) => `<img src="${IMG}${g}.jpg" alt="${esc(c.title)} screenshot" loading="lazy" decoding="async">`).join('')}</section>` : ''}
        <a class="case-next" href="#case/${next}" data-case-next="${next}">
          <span class="mono">Next project</span>
          <strong>${esc(CASES[next].title)} <span aria-hidden="true">→</span></strong>
        </a>
      </article>
    </div>`;
  document.body.append(overlay);
  document.documentElement.classList.add('case-open');
  overlay.querySelector('.case-close').addEventListener('click', () => close());
  overlay.querySelector('[data-case-next]').addEventListener('click', (e) => {
    e.preventDefault();
    swap(next);
  });
  overlay.addEventListener('keydown', trapFocus);
  overlay.querySelector('.case-close').focus({ preventScroll: true });
}

function trapFocus(e) {
  if (e.key === 'Escape') { close(); return; }
  if (e.key !== 'Tab') return;
  const f = [...overlay.querySelectorAll('a[href], button')];
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function transition(update) {
  if (document.startViewTransition && !reduce) return document.startViewTransition(update).finished;
  update();
  return Promise.resolve();
}

function cardFor(id) {
  return document.querySelector(`#work .project[data-case="${id}"]`);
}

export function open(id, { push = true } = {}) {
  if (!CASES[id]) return;
  const card = cardFor(id);
  lastCard = card;
  const visual = card?.querySelector('.project-visual');
  if (visual) visual.style.viewTransitionName = 'case-hero';
  if (push) history.pushState({ case: id }, '', `#case/${id}`);
  transition(() => {
    if (visual) visual.style.viewTransitionName = '';
    if (overlay) overlay.remove();
    render(id, card);
  });
}

function swap(id) {
  history.replaceState({ case: id }, '', `#case/${id}`);
  transition(() => {
    overlay.remove();
    render(id, cardFor(id));
    lastCard = cardFor(id);
  });
}

export function close({ pop = false } = {}) {
  if (!overlay) return;
  const card = lastCard;
  const hero = overlay.querySelector('.case-hero');
  if (hero) hero.style.viewTransitionName = 'case-hero';
  const done = transition(() => {
    overlay.remove();
    overlay = null;
    document.documentElement.classList.remove('case-open');
    const visual = card?.querySelector('.project-visual');
    if (visual) visual.style.viewTransitionName = 'case-hero';
  });
  done.then(() => {
    const visual = card?.querySelector('.project-visual');
    if (visual) visual.style.viewTransitionName = '';
    card?.querySelector('.case-open-btn')?.focus({ preventScroll: true });
  });
  if (!pop && location.hash.startsWith('#case/')) history.pushState({}, '', '#work');
}

function initCards() {
  const titles = { 'Nino Studio': 'nino', Slotdesk: 'slotdesk', ShopDesk: 'shopdesk', 'WP Inspector': 'wp-inspector', Studioshot: 'studioshot', 'Headless WooCommerce': 'headless', ClientDesk: 'clientdesk', Ferry: 'ferry' };
  document.querySelectorAll('#work .project').forEach((card) => {
    const name = card.querySelector('.project-title')?.getAttribute('aria-label') || card.querySelector('.project-title')?.textContent || '';
    const id = Object.entries(titles).find(([t]) => name.trim().startsWith(t))?.[1];
    if (!id) return;
    card.dataset.case = id;
    // A "Case study" link first in the card's links.
    const links = card.querySelector('.project-links');
    const btn = document.createElement('a');
    btn.className = 'link-arrow case-open-btn';
    btn.href = `#case/${id}`;
    btn.innerHTML = 'Case study <span aria-hidden="true">→</span>';
    btn.addEventListener('click', (e) => { e.preventDefault(); open(id); });
    links?.prepend(btn);
    links?.querySelectorAll('.link-arrow:not(.case-open-btn)').forEach((a) => a.classList.add('link-arrow--muted'));
    // The image opens the case study too.
    const visual = card.querySelector('.project-visual');
    if (visual) {
      visual.style.cursor = 'pointer';
      const cta = visual.querySelector('.shot-cta');
      if (cta) cta.textContent = 'Case study →';
      if (visual.tagName !== 'A') { visual.setAttribute('role', 'link'); visual.tabIndex = 0; visual.setAttribute('aria-label', `Case study: ${name.trim()}`); }
      visual.addEventListener('click', (e) => { e.preventDefault(); open(id); });
      visual.addEventListener('keydown', (e) => { if (e.key === 'Enter' && visual.tagName !== 'A') open(id); });
    }
  });
}

initCards();
addEventListener('popstate', () => {
  const m = location.hash.match(/^#case\/([\w-]+)/);
  if (m && CASES[m[1]]) { if (!overlay) open(m[1], { push: false }); else swap(m[1]); }
  else close({ pop: true });
});
const first = location.hash.match(/^#case\/([\w-]+)/);
if (first && CASES[first[1]]) open(first[1], { push: false });
