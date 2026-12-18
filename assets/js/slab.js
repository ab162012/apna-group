// Slab Bachao. Only the build-file facts are used:
//   200 units protected ≈ Rs 2,355 base · 201 units unprotected ≈ Rs 5,811 base.
// For other unit counts we scale the average per-unit rate from those two figures
// and say so on the page (rough base estimate, taxes/adjustments extra).
import { store, rs, countTo, shareCard, toast, SITE_URL } from './site.js';
import { SLAB } from './calc.js';
import { icon } from './icons.js';

const PROT_200 = 2355;
const UNPROT_201 = 5811;
const PROT_RATE = PROT_200 / 200;     // average Rs/unit from the 200-unit figure
const UNPROT_RATE = UNPROT_201 / 201; // average Rs/unit from the 201-unit figure

export function estimate(units, protectedNow) {
  const stillProtected = protectedNow && units <= SLAB;
  return { bill: units * (stillProtected ? PROT_RATE : UNPROT_RATE), stillProtected };
}

const $ = (id) => document.getElementById(id);
const range = $('u-range'), num = $('u-num');

const saved = store.get('slab', { units: 185, prot: 'yes' });
range.value = Math.min(400, saved.units);
num.value = saved.units;
document.querySelector(`input[name="prot"][value="${saved.prot}"]`).checked = true;

function prot() { return document.querySelector('input[name="prot"]:checked').value; }

function paint() {
  const u = Math.max(0, Math.round(Number(num.value) || 0));
  const p = prot() === 'yes';
  store.set('slab', { units: u, prot: p ? 'yes' : 'no' });
  const { bill, stillProtected } = estimate(u, p);
  const left = SLAB - u;

  // bar: 0..250, mark at 200
  const fill = $('slab-fill');
  fill.style.width = `${Math.min(100, (u / 250) * 100)}%`;
  fill.className = 'slab-fill ' + (u > SLAB ? 'over' : left <= 20 ? 'near' : 'safe');

  const warn = $('slab-warn');
  if (u > SLAB) {
    warn.textContent = `Aap ${u - SLAB} units upar chale gaye — 201 ka trap lag gaya.`;
    warn.className = 'slab-warn over';
  } else if (left === 0) {
    warn.textContent = 'Bilkul 200 pe ho — ek aur unit aur trap lag jayega!';
    warn.className = 'slab-warn near';
  } else if (left <= 20) {
    warn.textContent = `Khabardar! Sirf ${left} units door hain mehngay slab se.`;
    warn.className = 'slab-warn near';
  } else {
    warn.textContent = `Aap ${left} units door hain mehngay slab se.`;
    warn.className = 'slab-warn safe';
  }

  countTo($('bill'), bill, (n) => '≈ ' + rs(n));
  const notes = [];
  if (u > SLAB && p) notes.push(`200 pe rukte to ≈ ${rs(PROT_200)}. Farq ≈ ${rs(bill - PROT_200)}. Aur agle 6 mahine protected status nahi milega.`);
  else if (!p && u <= SLAB) notes.push('Aap protected nahi, is liye saari units pe slab rate. 6 mahine lagataar 200 ya kam rakho to protected ban sakte ho.');
  else if (stillProtected) notes.push('Protected: slab-by-slab bill.');
  notes.push('Rough andaza: 200/201 wale figures ka average rate × aapki units. Base rate, taxes/adjustments extra.');
  $('bill-note').textContent = notes.join(' ');

  // share card (slab version)
  const out = $('slab-share');
  out.innerHTML = '';
  const safe = u <= SLAB;
  const line = safe
    ? `Main 201 wali trap se bach gaya! Is mahine ${u} units — mehngay slab se ${left} door.`
    : `Main 201 wali trap mein phans gaya: ${u} units. Aap apni units check karo!`;
  out.appendChild(shareCard({
    big: safe ? 'Trap se bach gaya' : '201 ka trap',
    line,
    tone: safe ? 'dark' : 'gayi',
    text: `${line}\n201st unit sab se mehngi unit hai. Apna check karo: ${SITE_URL}/slab/`,
  }));
}

range.addEventListener('input', () => { num.value = range.value; paint(); });
num.addEventListener('input', () => { range.value = Math.min(400, Number(num.value) || 0); paint(); });
document.querySelectorAll('input[name="prot"]').forEach((r) => r.addEventListener('change', paint));
paint();

// ---------- meter watchlist ----------
const TYPE = { ghar: 'Ghar', dukaan: 'Dukaan', kirayedaar: 'Kirayedaar' };
let meters = store.get('meters', []);
const save = () => store.set('meters', meters);

function projected(units, now = new Date()) {
  const day = now.getDate();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return day >= 3 ? Math.round((units / day) * days) : null; // too early in the month to project
}

function paintMeters() {
  const wrap = $('meters');
  wrap.innerHTML = '';
  $('meters-empty').hidden = meters.length > 0;
  meters.forEach((m) => {
    const u = m.units || 0;
    const proj = projected(u);
    const state = u > SLAB ? 'over' : (SLAB - u <= 20 || (proj && proj > SLAB)) ? 'near' : 'safe';
    const el = document.createElement('article');
    el.className = `meter card ${state}`;
    el.innerHTML = `
      <div class="meter-head">
        <span class="pill">${TYPE[m.type]}</span>
        <button class="meter-del" type="button" aria-label="Meter hatao">${icon('x')}</button>
      </div>
      <h3 class="meter-name"></h3>
      <label class="field"><span>Is mahine ab tak units</span>
        <input type="number" min="0" inputmode="numeric" value="${u}">
      </label>
      <div class="slab-bar small-bar"><div class="slab-fill ${state}" style="width:${Math.min(100, (u / 250) * 100)}%"></div><div class="slab-mark"></div></div>
      <p class="meter-msg"></p>`;
    el.querySelector('.meter-name').textContent = m.name;
    const msg = el.querySelector('.meter-msg');
    if (u > SLAB) msg.textContent = `200 se ${u - SLAB} upar — trap lag gaya.`;
    else if (proj && proj > SLAB) msg.textContent = `Khabardar: is raftaar se mahine ke aakhir tak ≈ ${proj} units. Sirf ${SLAB - u} units bachi.`;
    else if (SLAB - u <= 20) msg.textContent = `Khabardar: sirf ${SLAB - u} units bachi.`;
    else msg.textContent = `${SLAB - u} units bachi.${proj ? ` Is raftaar se ≈ ${proj} mahine ke aakhir tak.` : ''}`;
    el.querySelector('input').addEventListener('change', (e) => {
      m.units = Math.max(0, Math.round(Number(e.target.value) || 0));
      save(); paintMeters();
    });
    el.querySelector('.meter-del').addEventListener('click', () => {
      meters = meters.filter((x) => x !== m); save(); paintMeters(); toast('Meter hata diya');
    });
    wrap.appendChild(el);
  });
}

$('meter-add').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('m-name');
  const ok = !!name.value.trim();
  name.setAttribute('aria-invalid', String(!ok));
  $('m-error').hidden = ok;
  if (!ok) { name.focus(); return; }
  meters.push({ id: Date.now(), name: name.value.trim(), type: $('m-type').value, units: 0 });
  save();
  name.value = ''; name.removeAttribute('aria-invalid');
  paintMeters();
  toast('Meter add ho gaya');
});
paintMeters();
