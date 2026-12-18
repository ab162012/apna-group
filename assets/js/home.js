import { store, since, clock, fanSVG, shareCard, shareWhatsApp, tipOfTheDay, SITE_URL } from './site.js';
import { allGalis } from './galis.js';
import { renderGaliCard } from './board.js';

const $ = (id) => document.getElementById(id);

// ---------- hero fan ----------
$('hero-fan').innerHTML = fanSVG();
const fan = $('hero-fan').querySelector('.fan');

// ---------- my status ----------
// stored: { status: 'gayi'|'hai', since: ts, gayiAt: ts|null, lastOutage: ms|null }
let me = store.get('myStatus', null);
const nameInput = $('my-gali');
nameInput.value = store.get('myGaliName', '');
nameInput.addEventListener('input', () => { store.set('myGaliName', nameInput.value.trim()); paintCard(); });

function setStatus(status) {
  const now = Date.now();
  if (me && me.status === status) { paint(); return; }
  if (status === 'gayi') me = { status, since: now, lastOutage: me?.lastOutage ?? null };
  else me = { status, since: now, lastOutage: me && me.status === 'gayi' ? now - me.since : null };
  store.set('myStatus', me);
  paint();
  $('status-out').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
$('btn-gayi').addEventListener('click', () => setStatus('gayi'));
$('btn-hai').addEventListener('click', () => setStatus('hai'));

function paint() {
  const gayi = me?.status === 'gayi';
  document.body.classList.toggle('is-gayi', gayi);
  fan.classList.toggle('stopped', gayi);
  $('hero-kicker').textContent = gayi ? 'Abhi: bijli gayi' : 'Abhi: bijli hai';
  $('btn-gayi').setAttribute('aria-pressed', String(gayi));
  $('btn-hai').setAttribute('aria-pressed', String(me?.status === 'hai'));
  $('status-out').hidden = !me;
  if (!me) return;
  $('timer-label').textContent = gayi ? 'UPS pe chal raha hai' : 'Bijli wapas hai';
  $('timer-note').textContent = gayi
    ? 'Timer chal raha hai — UPS kitni der chalta hai, yahan dekho.'
    : me.lastOutage ? `Pichli dafa bijli ${since(Date.now() - me.lastOutage)} gayi rahi.` : '';
  tickTimer();
  paintCard();
}

function tickTimer() {
  if (me) $('timer').textContent = clock(Date.now() - me.since);
}
setInterval(tickTimer, 1000);

function paintCard() {
  const out = $('status-card');
  out.innerHTML = '';
  if (!me) return;
  const name = nameInput.value.trim();
  const where = name ? `Hamari gali (${name})` : 'Hamari gali';
  const t = since(me.since);
  const gayi = me.status === 'gayi';
  const line = gayi
    ? `${where} mein bijli gayi, ${t === 'abhi abhi' ? 'abhi abhi gayi hai' : t + ' hue'}.`
    : `${where} mein bijli aa gayi!${me.lastOutage ? ` ${since(Date.now() - me.lastOutage)} baad.` : ''}`;
  out.appendChild(shareCard({
    big: gayi ? 'Bijli gayi' : 'Aa gayi!',
    line,
    tone: gayi ? 'gayi' : 'dark',
    text: `${line}\nApni gali ka status yahan dalo: ${SITE_URL}/mohalla/`,
  }));
}
setInterval(paintCard, 60000);
paint();

// ---------- board preview ----------
function paintBoard() {
  const list = allGalis().sort((a, b) => b.since - a.since).slice(0, 4);
  const el = $('board-preview');
  el.innerHTML = '';
  list.forEach((g) => el.appendChild(renderGaliCard(g, { compact: true })));
}
paintBoard();

// ---------- tip of the day ----------
const tip = tipOfTheDay();
$('tip-title').textContent = tip.title;
$('tip-body').textContent = tip.body;
$('tip-share').addEventListener('click', () => shareWhatsApp(`Bijli tip: ${tip.title}. ${tip.body}\n${SITE_URL}/tips/`));
