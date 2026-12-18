// BIJLI GAYI! — shared header, footer and helpers (share card, storage, timers).

import { icon } from './icons.js';
import { art } from './stickers.js';

export const SITE_NAME = 'BIJLI GAYI!';
export const SITE_URL = location.origin;

/** Inside of an Arrow Fill Button: label + circle with the arrow (two, so one slides out as the next slides in). */
export const btnInner = (label) => `<span class="btn-t">${label}</span><i class="btn-c" aria-hidden="true">${icon('arrow')}${icon('arrow')}</i>`;

const NAV = [
  ['Main menu', [
    { href: '/', label: 'Home', ico: 'home' },
    { href: '/mohalla/', label: 'Mohalla', ico: 'map', sub: [['#board-top', 'Gali board'], ['#add', 'Gali add karo']] },
  ]],
  ['Hisaab', [
    { href: '/slab/', label: 'Slab', ico: 'gauge', sub: [['#calc', 'Calculator'], ['#compare', '200 vs 201'], ['#watchlist', 'Meter watchlist']] },
    { href: '/ups/', label: 'UPS', ico: 'battery' },
  ]],
  ['Aur', [
    { href: '/tips/', label: 'Tips', ico: 'bulb' },
    { href: '/about/', label: 'About', ico: 'info' },
  ]],
];

function currentPath() {
  const p = location.pathname.replace(/index\.html$/, '');
  return p.endsWith('/') ? p : p + '/';
}

function renderHeader() {
  const el = document.querySelector('[data-site-header]');
  if (!el) return;
  const here = currentPath(), html = document.documentElement;
  const cur = (href) => (here === href ? ' aria-current="page"' : '');
  const item = (n) => {
    const open = n.sub && here === n.href;
    return `<li class="side-item${open ? ' open' : ''}">
      <div class="side-row"><a href="${n.href}" data-tip="${n.label}"${cur(n.href)}>${icon(n.ico)}<span>${n.label}</span></a>
      ${n.sub ? `<button class="side-chev" type="button" aria-expanded="${!!open}" aria-label="${n.label} ke hissay">${icon('chev')}</button>` : ''}</div>
      ${n.sub ? `<ul class="side-sub">${n.sub.map(([h, l]) => `<li><a href="${n.href}${h}"><span>${l}</span></a></li>`).join('')}</ul>` : ''}
    </li>`;
  };
  const logo = `<a class="logo" href="/" aria-label="Bijli Gayi! home"><i class="logo-mark">${icon('zap', 24)}</i><span class="logo-text">Bijli <b>Gayi!</b></span></a>`;
  el.className = 'site-header';
  el.innerHTML = `
    <div class="topbar">${logo}
      <a class="btn btn-primary" href="/quote/"${cur('/quote/')}>${btnInner('Quote')}</a>
      <button class="icon-btn" type="button" data-menu aria-expanded="false" aria-controls="sidebar" aria-label="Menu">${icon('menu', 24)}</button>
    </div>
    <div class="scrim" data-close></div>
    <aside class="sidebar" id="sidebar">
      <div class="side-head">${logo}
        <button class="icon-btn side-fold" type="button" data-rail aria-label="Sidebar chhota ya bara karo">${icon('panel', 24)}</button>
        <button class="icon-btn side-x" type="button" data-close aria-label="Menu band karo">${icon('x', 24)}</button>
      </div>
      <nav aria-label="Main">${NAV.map(([t, l]) => `<p class="side-title">${t}</p><ul>${l.map(item).join('')}</ul>`).join('')}</nav>
      <a class="btn btn-primary side-quote" href="/quote/" data-tip="Quote"${cur('/quote/')}>${btnInner('Solar / UPS quote')}</a>
    </aside>`;

  const menu = el.querySelector('[data-menu]');
  const drawer = (open) => {
    html.classList.toggle('drawer', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) el.querySelector('.sidebar a').focus({ preventScroll: true });
  };
  menu.addEventListener('click', () => drawer(true));
  el.querySelectorAll('[data-close], .sidebar a').forEach((b) => b.addEventListener('click', () => drawer(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('drawer')) { drawer(false); menu.focus(); } });
  el.querySelector('[data-rail]').addEventListener('click', () => {
    try { localStorage.setItem('bijli:rail', html.classList.toggle('rail') ? '1' : '0'); } catch { /* storage blocked */ }
  });
  el.querySelectorAll('.side-chev').forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-expanded', String(b.closest('.side-item').classList.toggle('open')));
  }));
}

// Our own little backup unit, fanned out behind the footer panel.
const unit = (fill, screen) => `<svg viewBox="0 0 220 330" aria-hidden="true">
  <rect x="5" y="5" width="210" height="320" rx="30" fill="${fill}" stroke="#210100" stroke-width="6"/>
  <rect x="24" y="24" width="172" height="150" rx="16" fill="#210100"/>${screen}
  <circle cx="62" cy="222" r="24" fill="#210100"/><path d="M62 222v-15" stroke="#FECE79" stroke-width="6" stroke-linecap="round"/>
  <circle cx="134" cy="214" r="11" fill="#FECE79" stroke="#210100" stroke-width="5"/><circle cx="170" cy="230" r="11" fill="#FECE79" stroke="#210100" stroke-width="5"/>
  <path d="M40 274h140M40 290h140M40 306h140" stroke="#210100" stroke-width="5" stroke-linecap="round"/></svg>`;
const on = (name) => `<g transform="translate(55 44) scale(1.1)">${art[name]}</g>`;

function renderFooter() {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  el.className = 'site-footer';
  el.innerHTML = `
    <div class="foot-art" aria-hidden="true">
      ${unit('#B14A36', on('candle'))}${unit('#FECE79', on('bolt'))}${unit('#8C0902', '<text x="110" y="128" text-anchor="middle" font-size="84" font-weight="800" fill="#E6A341">201</text>')}${unit('#FECE79', on('pankha'))}${unit('#B14A36', on('surya'))}
    </div>
    <div class="foot-panel">
      <div class="foot-links">
        <ul><li><a href="/">Home</a></li><li><a href="/mohalla/">Mohalla board</a></li></ul>
        <ul><li><a href="/slab/">Slab Bachao</a></li><li><a href="/ups/">UPS calculator</a></li></ul>
        <ul><li><a href="/quote/">Solar / UPS quote</a></li><li><a href="/tips/">Bijli tips</a></li></ul>
        <ul><li><a href="/about/">About / FAQ</a></li></ul>
      </div>
      <p class="honest"><strong>Honest data:</strong> bijli ka status sirf mohallay walon ki reports se aata hai, yeh official loadshedding schedule nahi. "Demo data" sirf misaal hai. Bill estimates base rate par hain, taxes/adjustments extra.</p>
      <div class="foot-base"><span>Made for Banao Express</span><span class="foot-logo">Bijli <b>Gayi!</b></span><span>©2026</span></div>
      <div class="foot-stickers" aria-hidden="true">${Object.keys(art).slice(0, 12).map((n) => `<svg viewBox="0 0 100 100">${art[n]}</svg>`).join('')}</div>
    </div>`;
}

// ---------- storage ----------
export const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('bijli:' + key); return v == null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('bijli:' + key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
  },
};

// ---------- time ----------
export function since(ts, now = Date.now()) {
  const m = Math.max(0, Math.floor((now - ts) / 60000));
  if (m < 1) return 'abhi abhi';
  if (m < 60) return `${m} minute`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} ghanta ${r} minute` : `${h} ghanta`;
}
export function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(x)}` : `${pad(m)}:${pad(x)}`;
}
/** Timer text in equal slots, because Baloo's digits are not all the same width. */
export function setDigits(el, text) {
  el.innerHTML = [...text].map((c) => `<i${c === ':' ? ' class="co"' : ''}>${c}</i>`).join('');
  el.classList.toggle('long', text.length > 5);
  el.setAttribute('aria-label', text);
}
/** Number counts to its new value in 300 ms (straight there with reduced motion). */
export function countTo(el, to, format) {
  cancelAnimationFrame(el.raf);
  const from = el.value ?? to, t0 = performance.now();
  if (from === to || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.value = to; el.textContent = format(to); return; }
  (function step(now) {
    const t = Math.min(1, Math.max(0, (now - t0) / 300));
    el.value = t < 1 ? from + (to - from) * (1 - (1 - t) ** 3) : to;
    el.textContent = format(el.value);
    if (t < 1) el.raf = requestAnimationFrame(step);
  })(t0);
}
export const rs = (n) => 'Rs ' + Math.round(n).toLocaleString('en-PK');

// ---------- share ----------
export function whatsappUrl(text) {
  return 'https://wa.me/?text=' + encodeURIComponent(text);
}
export function shareWhatsApp(text) {
  window.open(whatsappUrl(text), '_blank', 'noopener');
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copy ho gaya'); }
  catch {
    const t = document.createElement('textarea');
    t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); toast('Copy ho gaya'); } catch { toast('Copy nahi hua'); }
    t.remove();
  }
}

// Share card component [3D: share card art — placeholder]
// opts: { big, line, tone: 'gayi' | 'hai' | 'dark', text }
export function shareCard(opts) {
  const wrap = document.createElement('div');
  const link = opts.link || SITE_URL;
  const text = opts.text || `${opts.line}\n${link}`;
  wrap.innerHTML = `
    <div class="share-card ${opts.tone === 'gayi' ? 'gayi' : ''}" data-slot="3d-share-card">
      <div class="sc-brand">Bijli <span>Gayi!</span></div>
      <div class="sc-big"></div>
      <div class="sc-line"></div>
      <div class="sc-foot"><div class="sc-link"></div><svg class="sc-art" viewBox="0 0 100 100" aria-hidden="true">${art[opts.tone === 'gayi' ? 'candle' : 'bulb']}</svg></div>
    </div>
    <div class="share-actions">
      <button class="btn btn-primary" type="button" data-wa>${btnInner('WhatsApp pe bhejo')}</button>
      <button class="btn" type="button" data-copy>${btnInner('Copy text')}</button>
    </div>`;
  wrap.querySelector('.sc-big').textContent = opts.big;
  wrap.querySelector('.sc-line').textContent = opts.line;
  wrap.querySelector('.sc-link').textContent = link.replace(/^https?:\/\//, '');
  wrap.querySelector('[data-wa]').addEventListener('click', () => shareWhatsApp(text));
  wrap.querySelector('[data-copy]').addEventListener('click', () => copyText(text));
  return wrap;
}

// ---------- toast ----------
let toastEl, toastTimer;
export function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

// ---------- fan SVG [3D: hero fan / mohalla — placeholder] ----------
export function fanSVG() {
  return `
  <svg class="fan" viewBox="0 0 200 200" role="img" aria-label="Pankha">
    <circle cx="100" cy="100" r="96" class="fan-ring" fill="none" stroke="#210100" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
    <g class="blades">
      ${[0, 120, 240].map((a) => `
        <path transform="rotate(${a} 100 100)" d="M100 100 C 92 70, 88 30, 100 10 C 116 30, 114 72, 100 100 Z"
              fill="#E6A341" stroke="#210100" stroke-width="4" stroke-linejoin="round"/>`).join('')}
    </g>
    <circle cx="100" cy="100" r="18" fill="#8C0902" stroke="#210100" stroke-width="4"/>
    <circle cx="100" cy="100" r="6" fill="#FECE79"/>
  </svg>`;
}

// ---------- tips (real only — from the build file) ----------
export const TIPS = [
  { id: 'ac26', title: 'AC 26°C pe chalao, 22 pe nahi', body: 'Har ek degree kam karne se taqreeban 6% zyada bijli lagti hai.' },
  { id: 'dcfan', title: 'DC inverter pankha', body: 'DC inverter fan 30–35W leta hai, purana pankha 75–100W.' },
  { id: 'led', title: '12W LED = 100W bulb', body: 'Ek 12W LED purane 100W bulb ki jagah le leti hai.' },
  { id: 'slab', title: '200 units se upar mat jao', body: 'Har mahine 200 units ya kam rakho to protected status bacha rehta hai. 201st unit sab se mehngi unit hai.' },
  { id: 'inverterac', title: 'Inverter AC', body: 'Inverter AC purane non-inverter AC se 30–50% kam bijli leta hai.' },
];
export function tipOfTheDay(d = new Date()) {
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  return TIPS[day % TIPS.length];
}

renderHeader();
renderFooter();
