import { store, since, clock, setDigits, fanSVG, shareCard, SITE_URL } from './site.js';
import { allGalis } from './galis.js';
import { SLAB, batteryAh } from './calc.js';
import { stickerFlood } from './sticker-flood.js';
import { pakistanGlobe } from './globe.js';
import { runIntro } from './intro.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---------- plane first, then the stickers pour ----------
const flood = stickerFlood($('flood'), { fill: innerWidth < 700 ? 0.24 : 0.22, size: 0.115 });
runIntro(() => flood?.play());

// ---------- my status ----------
// stored: { status: 'gayi'|'hai', since: ts, lastOutage: ms|null }
$('hero-fan').innerHTML = fanSVG();
const fan = $('hero-fan').querySelector('.fan');
let me = store.get('myStatus', null);
const nameInput = $('my-gali');
nameInput.value = store.get('myGaliName', '');
nameInput.addEventListener('input', () => { store.set('myGaliName', nameInput.value.trim()); paintCard(); });

function setStatus(status) {
  const now = Date.now();
  if (me?.status !== status) {
    me = { status, since: now, lastOutage: status === 'gayi' ? me?.lastOutage ?? null : me?.status === 'gayi' ? now - me.since : null };
    store.set('myStatus', me);
    paint();
    flood?.replay();
  }
}
$('btn-gayi').addEventListener('click', () => setStatus('gayi'));
$('btn-hai').addEventListener('click', () => setStatus('hai'));

function paint() {
  const gayi = me?.status === 'gayi';
  document.body.classList.toggle('is-gayi', gayi);
  fan.classList.toggle('stopped', gayi);
  $('btn-gayi').setAttribute('aria-pressed', String(gayi));
  $('btn-hai').setAttribute('aria-pressed', String(me?.status === 'hai'));
  $('hero-word').textContent = !me ? 'Gayi?' : gayi ? 'Gayi!' : 'Hai!';
  $('hero-lead').textContent = !me ? 'Apni gali ki bijli, mohallay ki zubaan se.' : gayi ? 'UPS pe chal raha hai.' : 'Bijli wapas hai.';
  $('timer').hidden = !me;
  if (me) {
    $('mine-title').textContent = gayi ? 'Itni der se gayi hai' : 'Itni der se chal rahi hai';
    $('timer-note').textContent = gayi ? 'Dekho aapka UPS kitni der nikalta hai.' : me.lastOutage ? `Pichli dafa ${since(Date.now() - me.lastOutage)} gayi rahi.` : 'Jaye to upar "Bijli gayi" dabao.';
  }
  tick();
  paintCard();
}
function tick() {
  if (!me) return;
  setDigits($('timer'), clock(Date.now() - me.since));
}
function paintCard() {
  const out = $('status-card');
  out.innerHTML = '';
  if (!me) return;
  const name = nameInput.value.trim(), where = name ? `Hamari gali (${name})` : 'Hamari gali';
  const t = since(me.since), gayi = me.status === 'gayi';
  const line = gayi
    ? `${where} mein bijli ${t === 'abhi abhi' ? 'abhi abhi gayi hai' : `gayi, ${t} hue`}.`
    : `${where} mein bijli aa gayi!${me.lastOutage ? ` ${since(Date.now() - me.lastOutage)} baad.` : ''}`;
  out.appendChild(shareCard({
    big: gayi ? 'Bijli gayi' : 'Aa gayi!', line, tone: gayi ? 'gayi' : 'dark',
    text: `${line}\nApni gali ka status yahan dalo: ${SITE_URL}/mohalla/`,
  }));
}
setInterval(tick, 1000);
setInterval(paintCard, 60000);
paint();

// ---------- globe ----------
pakistanGlobe($('pakistan'));

// ---------- tool tiles ----------
const galis = allGalis();
function find() {
  const q = $('t-q').value.trim().toLowerCase();
  const hits = galis.filter((g) => `${g.gali} ${g.area} ${g.city}`.toLowerCase().includes(q));
  const mark = (s) => {
    const i = q ? s.toLowerCase().indexOf(q) : -1;
    return i < 0 ? esc(s) : `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + q.length))}</mark>${esc(s.slice(i + q.length))}`;
  };
  $('t-list').innerHTML = hits.length
    ? hits.slice(0, 3).map((g) => `<p><span><b>${mark(g.gali)}</b><small>${mark(g.area)}, ${mark(g.city)}</small></span><i class="dot-${g.status}"></i>${{ gayi: 'gayi', hai: 'hai', none: '?' }[g.status]}</p>`).join('')
    : '<p>Koi gali nahi mili. Board pe apni add karo.</p>';
}
$('t-q').addEventListener('input', find);
find();

function slab() {
  const u = Number($('t-units').value), left = SLAB - u;
  $('t-dial').innerHTML = [-2, -1, 0, 1, 2].map((d) => `<span>${u + d}</span>`).join('');
  $('t-units').style.setProperty('--at', `${((u - 100) / 150) * 100}%`);
  $('t-slab').textContent = left < 0 ? `${-left} upar: 201 ka trap!` : left === 0 ? 'Bilkul 200 pe. Ek unit aur, aur trap!' : `${left} units door mehngay slab se`;
  $('t-slab').classList.toggle('bad', left <= 20);
}
$('t-units').addEventListener('input', slab);
slab();

function chips(host, list, onChange) {
  list.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = c.label;
    b.setAttribute('aria-pressed', String(!!c.on));
    b.addEventListener('click', () => { c.on = !c.on; b.setAttribute('aria-pressed', String(c.on)); onChange(); });
    host.appendChild(b);
  });
  onChange();
}
const load = [{ label: '2 pankhay', w: 150, on: true }, { label: '4 LED', w: 48, on: true }, { label: 'Router', w: 20, on: true }, { label: 'TV', w: 50 }, { label: 'Fridge', w: 150 }];
chips($('t-ups'), load, () => { $('t-ah').textContent = `≈ ${Math.round(batteryAh(load.reduce((s, c) => s + (c.on ? c.w : 0), 0), 3))}Ah`; });

const want = [{ label: 'Solar', on: true }, { label: 'UPS' }, { label: 'Battery' }];
chips($('t-quote'), want, () => {
  const on = want.filter((c) => c.on).map((c) => c.label);
  $('t-msg').textContent = on.length ? `Assalam o Alaikum! ${on.join(' aur ')} ka quote chahiye.` : 'Neeche se chuno';
  $('t-quote-go').href = on.length ? `/quote/?interest=${on.join(',').toLowerCase()}` : '/quote/';
});

const meters = store.get('meters', []);
$('t-meters').innerHTML = meters.length
  ? `<p class="mini-q">200 se pehle ruko</p>${meters.slice(0, 3).map((m) => `<div class="meter-line"><span>${esc(m.name)}</span><b>${Number(m.units) || 0}/200</b><i><u class="${m.units > 180 ? 'bad' : ''}" style="width:${Math.min(100, (m.units || 0) / 2)}%"></u></i></div>`).join('')}`
  : '<p class="mini-q">Ghar, dukaan, kirayedaar</p><p>Har meter ki reading daalo, 200 se pehle warning milegi. Abhi koi meter nahi.</p>';

function fanTile() {
  const dc = $('t-fan').checked;
  $('t-watts').textContent = dc ? '30–35W' : '75–100W';
  $('t-fan-note').textContent = dc ? 'DC inverter pankha itna leta hai.' : 'Purana pankha itna leta hai.';
}
$('t-fan').addEventListener('change', fanTile);
fanTile();
