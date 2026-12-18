// BIJLI GAYI! — shared header, footer and helpers (share card, storage, timers).

import { icon } from './icons.js';

export const SITE_NAME = 'BIJLI GAYI!';
export const SITE_URL = location.origin;

/** Inside of an Arrow Fill Button: label + circle with the arrow (two, so one slides out as the next slides in). */
export const btnInner = (label) => `<span class="btn-t">${label}</span><i class="btn-c" aria-hidden="true">${icon('arrow')}${icon('arrow')}</i>`;

const NAV = [['/', 'Home'], ['/mohalla/', 'Mohalla'], ['/slab/', 'Slab'], ['/ups/', 'UPS'], ['/tips/', 'Tips'], ['/about/', 'About']];

function currentPath() {
  const p = location.pathname.replace(/index\.html$/, '');
  return p.endsWith('/') ? p : p + '/';
}

function renderHeader() {
  const el = document.querySelector('[data-site-header]');
  if (!el) return;
  const here = currentPath();
  const cur = (href) => (here === href ? ' aria-current="page"' : '');
  el.innerHTML = `<div class="wrap bar">
    <a class="logo" href="/" aria-label="Bijli Gayi! home">${icon('zap', 24)}<span>Bijli <b>Gayi!</b></span></a>
    <nav class="nav" id="nav" aria-label="Main">${NAV.map(([h, l]) => `<a href="${h}"${cur(h)}>${l}</a>`).join('')}</nav>
    <a class="btn btn-primary" href="/quote/"${cur('/quote/')}>${btnInner('Quote')}</a>
    <button class="icon-btn" type="button" data-menu aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon('menu', 24)}${icon('x', 24)}</button>
  </div>`;
  const menu = el.querySelector('[data-menu]');
  const show = (open) => { el.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => show(!el.classList.contains('open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('open')) { show(false); menu.focus(); } });
  document.addEventListener('click', (e) => { if (!el.contains(e.target)) show(false); });
}

function renderFooter() {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  el.className = 'site-footer';
  el.innerHTML = `<div class="wrap">
    <div class="foot-top">
      <nav class="foot-links" aria-label="Footer">${NAV.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
      <a class="btn btn-primary" href="/quote/">${btnInner('Solar / UPS quote')}</a>
    </div>
    <p class="honest">Bijli ka status sirf mohallay walon ki reports se aata hai, yeh official loadshedding schedule nahi. Bill estimates base rate par hain, taxes/adjustments extra.</p>
    <p class="foot-base"><span>Made for Banao Express</span><span>©2026</span></p>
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
      ${opts.timer ? '<p class="timer" role="timer"></p>' : ''}
      <div class="sc-line"></div>
      <div class="sc-link"></div>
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

// ---------- tips (real only — from the build file) ----------
export const TIPS = [
  { id: 'ac26', title: 'AC 26°C pe chalao, 22 pe nahi', body: 'Har ek degree kam karne se taqreeban 6% zyada bijli lagti hai.' },
  { id: 'dcfan', title: 'DC inverter pankha', body: 'DC inverter fan 30–35W leta hai, purana pankha 75–100W.' },
  { id: 'led', title: '12W LED = 100W bulb', body: 'Ek 12W LED purane 100W bulb ki jagah le leti hai.' },
  { id: 'inverterac', title: 'Inverter AC', body: 'Inverter AC purane non-inverter AC se 30–50% kam bijli leta hai.' },
];
renderHeader();
renderFooter();
