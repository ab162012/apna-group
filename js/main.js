// BIJLI GAYI! — view + round flow. Reads core state; the 3D layer can replace
// any [data-slot] container later without touching core.js.
import { createGame, dailyNumber, shareText, ROUND_SECONDS } from './core.js';
import { sfx, setMuted, isMuted } from './sound.js';

// Set this to a real Solar/UPS partner quote link when you have one; hidden while empty.
const QUOTE_URL = '';

const $ = (id) => document.getElementById(id);
const screens = { start: $('screen-start'), game: $('screen-game'), end: $('screen-end') };
const show = (name) => Object.entries(screens).forEach(([k, el]) => {
  el.classList.toggle('active', k === name);
  el.inert = k !== name;
});
show('start');

let game = null;
let raf = 0;
let houseEls = [];
let lastResult = null;

$('daily-num').textContent = `#${dailyNumber()}`;

// ---------- houses (placeholder for [3D: mohalla scene]) ----------
function buildHouses(state) {
  const wrap = $('houses');
  wrap.innerHTML = '';
  houseEls = state.houses.map((h) => {
    const el = document.createElement('button');
    el.className = 'house';
    el.setAttribute('aria-label', `${h.resident.name}: ${h.appliance.name}`);
    el.innerHTML = `
      <div class="bubble" data-slot="3d-character-popin">
        <svg viewBox="0 0 58 58"><circle class="ring-bg" cx="29" cy="29" r="25"/><circle class="ring" cx="29" cy="29" r="25"/></svg>
        <div class="bubble-face"></div>
      </div>
      <div class="roof"></div>
      <div class="body"><div class="window"></div><div class="door"></div><div class="power-ring"><i></i></div></div>
      <div class="name">${h.resident.name}</div>`;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); onTap(h.index); });
    wrap.appendChild(el);
    return {
      el,
      ring: el.querySelector('.ring'),
      bubble: el.querySelector('.bubble'),
      face: el.querySelector('.bubble-face'),
      power: el.querySelector('.power-ring i'),
    };
  });
}

function onTap(i) {
  if (!game) return;
  const r = game.tap(i);
  const h = game.state.houses[i];
  const v = houseEls[i];
  if (r === 'power') {
    // same frame: window lights, tick, battery dips
    v.el.classList.add('lit');
    v.el.classList.remove('wants');
    sfx.tick();
    popText(v.el, '+' + (100));
    const b = $('battery-fill').parentElement.parentElement;
    b.classList.remove('dip'); void b.offsetWidth; b.classList.add('dip');
    setTimeout(() => b.classList.remove('dip'), 220);
    renderHud();
  } else if (r === 'off') {
    v.el.classList.remove('lit');
    sfx.off();
  } else if (r === 'empty') {
    shout('Battery khatam! 🔋');
    nope(v.el);
  } else {
    nope(v.el);
  }
  void h;
}

function nope(el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); }

function popText(el, text) {
  const p = document.createElement('div');
  p.className = 'pop';
  p.textContent = text;
  const r = el.getBoundingClientRect();
  const s = screens.game.getBoundingClientRect();
  p.style.left = `${r.left - s.left + r.width / 2 - 14}px`;
  p.style.top = `${r.top - s.top + r.height * .4}px`;
  screens.game.appendChild(p);
  setTimeout(() => p.remove(), 800);
}

let shoutTimer = 0;
function shout(text) {
  const el = $('shout');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(shoutTimer);
  shoutTimer = setTimeout(() => el.classList.remove('show'), 1600);
}

// ---------- HUD ----------
function levelClass(el, v) {
  el.classList.toggle('mid', v <= 50 && v > 20);
  el.classList.toggle('low', v <= 20);
}
function renderHud() {
  const s = game.state;
  const bf = $('battery-fill');
  bf.style.width = `${s.battery}%`;
  levelClass(bf, s.battery);
  $('battery-val').textContent = `${Math.ceil(s.battery)}%`;
  const mf = $('mood-fill');
  mf.style.width = `${s.mood}%`;
  levelClass(mf, s.mood);
  const left = Math.ceil(ROUND_SECONDS - s.time);
  $('timer-val').textContent = left;
  $('timer-val').parentElement.classList.toggle('urgent', left <= 15);
  $('score-val').textContent = s.score;
}

function renderHouses() {
  for (const h of game.state.houses) {
    const v = houseEls[h.index];
    if (h.demand) {
      const ratio = Math.max(0, h.demand.patience / h.demand.max);
      v.ring.style.strokeDashoffset = `${157.08 * (1 - ratio)}`;
      v.bubble.classList.toggle('warn', ratio < .5 && ratio >= .25);
      v.bubble.classList.toggle('crit', ratio < .25);
    }
    if (h.poweredLeft > 0) v.power.style.width = `${(h.poweredLeft / h.appliance.onTime) * 100}%`;
  }
}

// ---------- round flow ----------
function startRound({ daily }) {
  cancelAnimationFrame(raf);
  const seed = daily ? dailyNumber() : 1000 + Math.floor(Math.random() * 9000);
  game = createGame({ seed, daily });
  buildHouses(game.state);

  game.on('demand', (h) => {
    const v = houseEls[h.index];
    v.face.textContent = h.appliance.icon;
    v.bubble.classList.remove('warn', 'crit');
    v.el.classList.add('wants');
    sfx.pop();
  });
  game.on('off', (h) => houseEls[h.index].el.classList.remove('lit'));
  game.on('fail', (h) => {
    const v = houseEls[h.index];
    v.el.classList.remove('wants');
    v.el.classList.add('angry');
    setTimeout(() => v.el.classList.remove('angry'), 700);
    shout(`${h.resident.icon} ${h.resident.name}: "${h.resident.line}"`);
    sfx.fail();
  });
  let emptied = false;
  game.on('empty', () => { if (!emptied) { emptied = true; shout('Battery khatam! Ab sirf dua 🤲'); sfx.fail(); } });
  game.on('end', (res) => { lastResult = res; bijliAaGayi(); });

  show('game');
  // BIJLI GAYI moment: everything lit, then cut
  houseEls.forEach((v) => v.el.classList.add('lit'));
  $('battery-fill').style.width = '100%';
  document.querySelector('.topbar').classList.remove('show');
  renderHudStatic(seed);
  const cut = $('overlay-cut');
  cut.classList.remove('play'); void cut.offsetWidth; cut.classList.add('play');
  sfx.powerDown();
  setTimeout(() => houseEls.forEach((v) => v.el.classList.remove('lit')), 200);
  setTimeout(() => {
    document.querySelector('.topbar').classList.add('show');
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      game.tick(dt);
      renderHud();
      renderHouses();
      if (!game.state.over) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }, 1700);
}

function renderHudStatic() {
  $('battery-val').textContent = '100%';
  $('mood-fill').style.width = '100%';
  $('timer-val').textContent = ROUND_SECONDS;
  $('score-val').textContent = '0';
}

// [3D: bijli return moment] placeholder: lights-on flash
function bijliAaGayi() {
  houseEls.forEach((v) => { v.el.classList.remove('wants'); v.el.classList.add('lit'); });
  const ov = $('overlay-return');
  ov.classList.remove('play'); void ov.offsetWidth; ov.classList.add('play');
  sfx.powerUp();
  setTimeout(showEnd, 2100);
}

function showEnd() {
  const r = lastResult;
  $('end-score').textContent = r.score;
  $('end-saved').textContent = `${r.saved}/12`;
  $('end-battery').textContent = `${r.batteryLeft}%`;
  $('end-mood').textContent = r.mood;
  $('end-tip').textContent = r.tip;
  $('end-grid').innerHTML = r.grid.map((g) => `<i class="${g}"></i>`).join('');
  const q = $('btn-quote');
  if (QUOTE_URL) { q.href = QUOTE_URL; q.hidden = false; }
  show('end');
}

function share() {
  if (!lastResult) return;
  const link = location.origin + location.pathname;
  const text = shareText(lastResult, link);
  if (navigator.share) {
    navigator.share({ text }).catch(() => {});
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
}

$('btn-play').addEventListener('click', () => { sfx.unlock(); startRound({ daily: false }); });
$('btn-daily').addEventListener('click', () => { sfx.unlock(); startRound({ daily: true }); });
$('btn-again').addEventListener('click', () => startRound({ daily: false }));
$('btn-daily2').addEventListener('click', () => startRound({ daily: true }));
$('btn-share').addEventListener('click', share);

// debug handle for testing in the console: __bijli.game.tick(5)
window.__bijli = {
  get game() { return game; },
  step(sec) { for (let t = 0; t < sec && !game.state.over; t += 0.05) game.tick(0.05); renderHud(); renderHouses(); },
};

// mute toggle
const mute = document.createElement('button');
mute.className = 'mute';
const paintMute = () => { mute.textContent = isMuted() ? '🔇' : '🔊'; mute.setAttribute('aria-label', isMuted() ? 'Sound on' : 'Sound off'); };
mute.addEventListener('click', () => { setMuted(!isMuted()); paintMute(); });
paintMute();
$('app').appendChild(mute);
