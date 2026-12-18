// Gali card — used by the home preview and the Mohalla board.
import { since, shareWhatsApp, btnInner, SITE_URL } from './site.js';
import { statusLine } from './galis.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function sinceLabel(g) {
  if (g.status === 'none') return 'Abhi tak koi report nahi';
  const t = since(g.since);
  if (t === 'abhi abhi') return g.status === 'gayi' ? 'abhi abhi gayi' : 'abhi abhi aayi';
  return g.status === 'gayi' ? `${t} se gayi hai` : `${t} se hai`;
}

export function renderGaliCard(g, { compact = false, onReport } = {}) {
  const el = document.createElement('article');
  el.className = `gali-card ${g.status}`;
  el.innerHTML = `
    <div class="gali-top">
      <span class="pill pill-${g.status}">${{ gayi: 'Bijli gayi', hai: 'Bijli hai', none: 'Koi report nahi' }[g.status]}</span>
      ${g.demo && !g.mine ? '<span class="demo-tag">Demo data</span>' : g.mine ? '<span class="demo-tag">Aapki report</span>' : ''}
    </div>
    <h3 class="gali-name">${esc(g.gali)}</h3>
    <p class="gali-where">${esc(g.area)}, ${esc(g.city)}</p>
    <p class="gali-since" data-since="${g.since}" data-status="${g.status}">${sinceLabel(g)}</p>
    <p class="gali-meta">${g.reporters} ${g.reporters === 1 ? 'report' : 'reports'}</p>
    ${compact ? '' : `
    <div class="gali-actions">
      ${g.status !== 'gayi' ? `<button class="btn btn-gayi" type="button" data-report="gayi">${btnInner('Meri gali mein bijli gayi')}</button>` : ''}
      ${g.status !== 'hai' ? `<button class="btn btn-hai" type="button" data-report="hai">${btnInner('Aa gayi')}</button>` : ''}
      ${g.status !== 'none' ? `<button class="btn" type="button" data-share>${btnInner('WhatsApp')}</button>` : ''}
    </div>`}`;
  el.querySelectorAll('[data-report]').forEach((b) =>
    b.addEventListener('click', () => onReport && onReport(g, b.dataset.report)));
  const share = el.querySelector('[data-share]');
  if (share) share.addEventListener('click', () => {
    const line = statusLine(g, since(g.since));
    shareWhatsApp(`BIJLI GAYI! — ${g.status === 'gayi' ? 'Bijli gayi' : 'Bijli hai'}\n${line}${g.demo && !g.mine ? ' (demo data)' : ''}\nApni gali ka status yahan dalo: ${SITE_URL}/mohalla/`);
  });
  return el;
}

// live "40 minute se gayi hai" counters on any page
setInterval(() => {
  document.querySelectorAll('.gali-since[data-since]').forEach((p) => {
    p.textContent = sinceLabel({ since: Number(p.dataset.since), status: p.dataset.status });
  });
}, 15000);
