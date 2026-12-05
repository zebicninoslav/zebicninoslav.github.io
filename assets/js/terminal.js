// A small terminal for curious visitors: press ` (backtick) or click ">_ terminal" in the footer.

const PROJECTS = [
  ['nino', 'Nino Studio', 'Live WooCommerce store for handmade lures'],
  ['slotwise', 'Slotwise', 'Booking plugin: appointments, events, rentals'],
  ['shopdesk', 'ShopDesk', 'Simple WooCommerce admin, WordPress.org plugin'],
  ['wp-inspector', 'WP Inspector', 'Browser extension that audits WordPress sites'],
  ['studioshot', 'Studioshot', 'Python + WooCommerce product photo cleanup'],
  ['headless', 'Headless Storefront', 'React 19 + TypeScript on the Store API'],
  ['clientdesk', 'ClientDesk', 'Client portal for agencies'],
  ['ferry', 'Ferry', 'Linux app: convert files on a wheel'],
];

const mail = () => document.querySelector('[data-mail]')?.href || '#contact';
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

const COMMANDS = {
  help: () => [
    'Commands:',
    '  <b>about</b>        who I am',
    '  <b>projects</b>     what I have built',
    '  <b>open</b> &lt;name&gt;  read a case study, e.g. <i>open slotwise</i>',
    '  <b>skills</b>       what I work with',
    '  <b>contact</b>      how to reach me',
    '  <b>hire</b>         start a project',
    '  <b>clear</b>        clear the screen',
    '  <b>exit</b>         close the terminal',
  ],
  about: () => [
    'Ninoslav Zebic, WordPress developer from Loznica, Serbia.',
    'Custom plugins, WooCommerce stores and block themes since 2016,',
    'first in my own web studio, then on product teams.',
    'When I am not coding, I am fishing on the Drina. 🎣',
  ],
  whoami: () => COMMANDS.about(),
  projects: () => ['', ...PROJECTS.map(([id, name, d]) => `  <b>${id.padEnd(13)}</b>${esc(d)}`), '', 'Type <b>open &lt;name&gt;</b> to read one.'],
  ls: () => COMMANDS.projects(),
  skills: () => [
    'WordPress   plugins · WooCommerce · REST API · Gutenberg · Interactivity API · FSE',
    'Code        PHP 8 · JavaScript · TypeScript · React · Python · SQL',
    'Tooling     Git · GitHub Actions · Docker · WP-CLI · Composer · PHPCS · Playwright',
  ],
  contact: () => [
    `Email     <a href="${mail()}">write to me</a>`,
    'LinkedIn  <a href="https://www.linkedin.com/in/zebicninoslav/" target="_blank" rel="noopener">linkedin.com/in/zebicninoslav</a>',
    'GitHub    <a href="https://github.com/zebicninoslav" target="_blank" rel="noopener">github.com/zebicninoslav</a>',
  ],
  hire: () => { setTimeout(() => { location.href = mail(); }, 600); return ['Opening your email app… let\'s build something. 🚀']; },
  'sudo': (args) => args.join(' ') === 'hire-me' || args.join(' ') === 'hire me' ? COMMANDS.hire() : ['Nice try. 🙂 Try <b>sudo hire-me</b>.'],
  date: () => [new Date().toString()],
  echo: (args) => [esc(args.join(' '))],
  pwd: () => ['/home/visitor/portfolio'],
  coffee: () => ['☕ Brewing… done. Now back to work.'],
  fish: () => ['        ><(((º>   the Drina says hi'],
};

let term = null, input = null, out = null, history = [], hi = 0, lastFocus = null;

function print(lines, cls = '') {
  const block = document.createElement('div');
  block.className = `term-out ${cls}`;
  block.innerHTML = lines.join('\n');
  out.append(block);
  out.scrollTop = out.scrollHeight;
}

function run(raw) {
  const line = raw.trim();
  print([`<span class="term-prompt">visitor@zebic:~$</span> ${esc(line)}`], 'term-echo');
  if (!line) return;
  history.push(line); hi = history.length;
  const [cmd, ...args] = line.split(/\s+/);
  const name = cmd.toLowerCase();
  if (name === 'clear') { out.innerHTML = ''; return; }
  if (name === 'exit' || name === 'quit') { toggle(false); return; }
  if (name === 'open' || name === 'cd') {
    const want = (args[0] || '').toLowerCase().replace(/\/$/, '');
    const p = PROJECTS.find(([id, n]) => id === want || n.toLowerCase().startsWith(want) && want);
    if (!p) { print([`No project "${esc(want)}". Type <b>projects</b>.`], 'term-err'); return; }
    print([`Opening ${esc(p[1])}…`]);
    setTimeout(() => {
      toggle(false);
      import('./case-studies.js?v=1').then((m) => m.open(p[0]));
    }, 350);
    return;
  }
  const fn = COMMANDS[name];
  if (fn) print(fn(args));
  else print([`command not found: ${esc(cmd)}. Type <b>help</b>.`], 'term-err');
}

function build() {
  term = document.createElement('div');
  term.className = 'term';
  term.setAttribute('role', 'dialog');
  term.setAttribute('aria-label', 'Terminal');
  term.innerHTML = `
    <div class="term-bar"><span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="mono">visitor@zebic: ~</span><button type="button" class="term-x" aria-label="Close terminal">×</button></div>
    <div class="term-body mono" aria-live="polite"></div>
    <form class="term-line mono"><label class="term-prompt" for="term-in">visitor@zebic:~$</label><input id="term-in" autocomplete="off" spellcheck="false" autocapitalize="off"></form>`;
  document.body.append(term);
  out = term.querySelector('.term-body');
  input = term.querySelector('input');
  term.querySelector('.term-x').addEventListener('click', () => toggle(false));
  term.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hi > 0) { hi--; input.value = history[hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; e.preventDefault(); }
    else if (e.key === 'Escape') toggle(false);
    else if (e.key === 'Tab') {
      e.preventDefault();
      const words = [...Object.keys(COMMANDS), 'open', 'clear', 'exit', ...PROJECTS.map(([id]) => 'open ' + id)];
      const match = words.find((w) => w.startsWith(input.value) && w !== input.value);
      if (match) input.value = match;
    }
  });
  term.addEventListener('click', (e) => { if (!e.target.closest('a, button')) input.focus(); });
  print([
    '<b>zebic.dev</b> terminal, v1.0',
    'Type <b>help</b> to see what you can do. <b>Esc</b> closes.',
    '',
  ]);
}

export function toggle(force) {
  const show = force ?? !term?.classList.contains('is-open');
  if (show && !term) build();
  if (!term) return;
  term.classList.toggle('is-open', show);
  if (show) { lastFocus = document.activeElement; setTimeout(() => input.focus(), 60); }
  else lastFocus?.focus?.({ preventScroll: true });
}

addEventListener('keydown', (e) => {
  if (e.key !== '`' && e.code !== 'Backquote') return;
  const t = e.target;
  if (t.closest?.('input, textarea, [contenteditable]') && !t.closest('.term')) return;
  e.preventDefault();
  toggle();
});

// A way in for people who don't know the shortcut.
const footer = document.querySelector('.site-footer .footer-bottom') || document.querySelector('.site-footer .container');
if (footer) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'term-launch mono';
  btn.innerHTML = '&gt;_ terminal <kbd>`</kbd>';
  btn.addEventListener('click', () => toggle(true));
  footer.append(btn);
}
