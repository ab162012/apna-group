// BIJLI GAYI! — shared header, footer and helpers (share card, storage, timers).

export const SITE_NAME = 'BIJLI GAYI!';
export const SITE_URL = location.origin;

const NAV = [
  { href: '/mohalla/', label: 'Mohalla' },
  { href: '/slab/', label: 'Slab' },
  { href: '/ups/', label: 'UPS' },
  { href: '/tips/', label: 'Tips' },
];

function currentPath() {
  const p = location.pathname.replace(/index\.html$/, '');
  return p.endsWith('/') ? p : p + '/';
}

function renderHeader() {
  const el = document.querySelector('[data-site-header]');
  if (!el) return;
  const here = currentPath();
  el.className = 'site-header';
  el.innerHTML = `
    <div class="wrap">
      <a class="logo" href="/">Bijli <span>Gayi!</span></a>
      <nav class="nav" aria-label="Main">
        ${NAV.map((n) => `<a href="${n.href}"${here === n.href ? ' aria-current="page"' : ''}>${n.label}</a>`).join('')}
      </nav>
      <a class="btn btn-primary header-quote" href="/quote/"${here === '/quote/' ? ' aria-current="page"' : ''}>Quote</a>
    </div>`;
}

function renderFooter() {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  el.className = 'site-footer';
  el.innerHTML = `
    <div class="wrap">
      <div class="footer-top">
        <div>
          <div class="footer-logo">Bijli<br><span>Gayi!</span></div>
          <p class="small" style="margin-top:10px">Apni gali ki bijli, mohallay ki zubaan se.</p>
        </div>
        <ul class="footer-links">
          <li><a href="/">Home</a></li>
          <li><a href="/mohalla/">Mohalla Board</a></li>
          <li><a href="/slab/">Slab Bachao</a></li>
          <li><a href="/ups/">UPS Calculator</a></li>
          <li><a href="/quote/">Solar / UPS Quote</a></li>
          <li><a href="/tips/">Bijli Tips</a></li>
          <li><a href="/about/">About / FAQ</a></li>
        </ul>
      </div>
      <div class="honest">
        <strong>Honest data:</strong> bijli ka status sirf mohallay walon ki reports se aata hai — yeh official
        loadshedding schedule nahi hai. "Demo data" likha ho to woh sirf misaal hai. Bill estimates base rate par hain,
        taxes/adjustments extra.
      </div>
      <div class="footer-bottom">Made for Banao Express · No login · Aapka data sirf aapke phone mein (localStorage).</div>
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
      <div class="sc-link"></div>
    </div>
    <div class="share-actions">
      <button class="btn btn-primary" type="button" data-wa>WhatsApp pe bhejo</button>
      <button class="btn" type="button" data-copy>Copy text</button>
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
    <circle cx="100" cy="100" r="96" fill="none" stroke="#210100" stroke-width="4" stroke-dasharray="6 10"/>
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
