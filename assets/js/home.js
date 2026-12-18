import { store, since, clock, setDigits, shareCard, SITE_URL } from './site.js';
import { runIntro } from './intro.js';
import { cityPicker } from './picker.js';

runIntro(() => {});

// ---------- my status ----------
// stored: { status: 'gayi'|'hai', since: ts, lastOutage: ms|null }
const $ = (id) => document.getElementById(id);
let me = store.get('myStatus', null);
const nameInput = $('my-gali');
nameInput.value = store.get('myGaliName', '');
nameInput.addEventListener('input', () => { store.set('myGaliName', nameInput.value.trim()); paintCard(); });

function setStatus(status) {
  if (me?.status === status) return;
  const now = Date.now();
  me = { status, since: now, lastOutage: status === 'gayi' ? me?.lastOutage ?? null : me?.status === 'gayi' ? now - me.since : null };
  store.set('myStatus', me);
  paint();
}
$('btn-gayi').addEventListener('click', () => setStatus('gayi'));
$('btn-hai').addEventListener('click', () => setStatus('hai'));

function paint() {
  $('btn-gayi').setAttribute('aria-pressed', String(me?.status === 'gayi'));
  $('btn-hai').setAttribute('aria-pressed', String(me?.status === 'hai'));
  $('hero-word').textContent = !me ? 'Gayi?' : me.status === 'gayi' ? 'Gayi!' : 'Hai!';
  paintCard();
}
function tick() {
  const t = document.querySelector('#status-card .timer');
  if (me && t) setDigits(t, clock(Date.now() - me.since));
}
function paintCard() {
  if (!me) return;
  const name = nameInput.value.trim(), where = name ? `Hamari gali (${name})` : 'Hamari gali';
  const t = since(me.since), gayi = me.status === 'gayi';
  const line = gayi
    ? `${where} mein bijli ${t === 'abhi abhi' ? 'abhi abhi gayi hai' : `gayi, ${t} hue`}.`
    : `${where} mein bijli aa gayi!${me.lastOutage ? ` ${since(Date.now() - me.lastOutage)} baad.` : ''}`;
  $('status-card').replaceChildren(shareCard({
    big: gayi ? 'Bijli gayi' : 'Aa gayi!', line, timer: true, tone: gayi ? 'gayi' : 'hai',
    text: `${line}\nApni gali ka status yahan dalo: ${SITE_URL}/mohalla/`,
  }));
  tick();
}
setInterval(tick, 1000);
setInterval(paintCard, 60000);
paint();

// ---------- city, then area, then the gali board ----------
const pick = { city: '', area: '' }, go = $('to-board');
cityPicker($('pick'), pick, { onChange() {
  go.hidden = !pick.area;
  go.href = `/mohalla/?city=${encodeURIComponent(pick.city)}&area=${encodeURIComponent(pick.area)}`;
  go.querySelector('.btn-t').textContent = `${pick.area} ki galiyan dekho`;
} });
