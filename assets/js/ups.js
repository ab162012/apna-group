// UPS calculator — watts and formula exactly as in the build file.
import { store, countTo } from './site.js';
import { icon } from './icons.js';
import { batteryAh, LEAD_DEPTH } from './calc.js';

export const APPLIANCES = [
  { id: 'fan', name: 'Ceiling fan', watts: 75 },
  { id: 'led', name: 'LED light', watts: 12 },
  { id: 'tv', name: 'LED TV', watts: 50, choices: [50, 120], hint: '50–120W, size ke hisaab se' },
  { id: 'fridge', name: 'Fridge (running)', watts: 150 },
  { id: 'router', name: 'Wi-Fi router', watts: 20 },
  { id: 'laptop', name: 'Laptop', watts: 50, editable: true, hint: 'charger pe likha W daalo' },
  { id: 'ac', name: '1-ton inverter AC', watts: 900 },
];

const LITH_DEPTH = [0.8, 0.9];
const VA_SIZES = [1000, 1500, 2000, 3000, 5000, 7500, 10000];
const BATTERY_SIZES = [100, 135, 150, 165, 180, 200, 210];

export function inverterVA(watts) {
  const need = (watts / 0.8) * 1.25;
  return VA_SIZES.find((s) => s >= need) || Math.ceil(need / 1000) * 1000;
}
function batteryText(ah) {
  if (ah <= 0) return '';
  const i = BATTERY_SIZES.findIndex((s) => s >= ah);
  if (i >= 0) {
    const lo = BATTERY_SIZES[i], hi = BATTERY_SIZES[Math.min(i + 1, BATTERY_SIZES.length - 1)];
    return lo === hi ? `Ek ${lo}Ah battery` : `Ek ${lo}–${hi}Ah battery`;
  }
  return `${Math.ceil(ah / 200)} × 200Ah batteries`;
}

const $ = (id) => document.getElementById(id);
const saved = store.get('ups', { counts: { fan: 2, led: 4, tv: 0, fridge: 0, router: 1, laptop: 0, ac: 0 }, tvW: 50, laptopW: 50, hours: 3 });

const list = $('appliances');
APPLIANCES.forEach((a) => {
  const row = document.createElement('div');
  row.className = 'appliance';
  row.innerHTML = `
    <div class="ap-name"><strong>${a.name}</strong><small>${a.choices ? `
      <select data-w="${a.id}" aria-label="${a.name} watts">${a.choices.map((c) => `<option value="${c}">${c}W</option>`).join('')}</select>`
      : a.editable ? `<input type="number" data-w="${a.id}" min="1" max="500" inputmode="numeric" aria-label="${a.name} watts"> W` : `${a.watts}W`}
      ${a.hint ? `<span class="ap-hint">${a.hint}</span>` : ''}</small></div>
    <div class="stepper">
      <button type="button" data-step="-1" aria-label="${a.name} kam">${icon('minus')}</button>
      <output data-count="${a.id}">0</output>
      <button type="button" data-step="1" aria-label="${a.name} zyada">${icon('plus')}</button>
    </div>`;
  row.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    saved.counts[a.id] = Math.max(0, Math.min(20, (saved.counts[a.id] || 0) + Number(b.dataset.step)));
    paint();
  }));
  const w = row.querySelector('[data-w]');
  if (w) {
    w.value = a.id === 'tv' ? saved.tvW : saved.laptopW;
    w.addEventListener('input', () => {
      const v = Math.max(1, Number(w.value) || 1);
      if (a.id === 'tv') saved.tvW = v; else saved.laptopW = v;
      paint();
    });
  }
  list.appendChild(row);
});

const hr = $('hours-range'), hn = $('hours');
hr.value = saved.hours; hn.value = saved.hours;
hr.addEventListener('input', () => { hn.value = hr.value; saved.hours = Number(hr.value); paint(); });
hn.addEventListener('input', () => { const v = Number(hn.value); if (v > 0) { saved.hours = v; hr.value = Math.min(10, v); paint(); } });

$('example').addEventListener('click', () => {
  saved.counts = { fan: 2, led: 4, tv: 1, fridge: 0, router: 0, laptop: 1, ac: 0 };
  saved.tvW = 50; saved.laptopW = 50; saved.hours = 3;
  list.querySelector('[data-w="tv"]').value = 50;
  list.querySelector('[data-w="laptop"]').value = 50;
  hr.value = 3; hn.value = 3;
  paint();
});

function watt(a) { return a.id === 'tv' ? saved.tvW : a.id === 'laptop' ? saved.laptopW : a.watts; }

function paint() {
  store.set('ups', saved);
  APPLIANCES.forEach((a) => { list.querySelector(`[data-count="${a.id}"]`).textContent = saved.counts[a.id] || 0; });
  const watts = APPLIANCES.reduce((s, a) => s + (saved.counts[a.id] || 0) * watt(a), 0);
  const h = saved.hours;
  const lead = batteryAh(watts, h, LEAD_DEPTH);
  const lith = LITH_DEPTH.map((d) => batteryAh(watts, h, d));
  const va = inverterVA(watts);

  countTo($('o-watts'), watts, (n) => `${Math.round(n)} W`);
  countTo($('o-lead'), lead, (n) => `${Math.round(n)} Ah`);
  $('o-lith').textContent = `${Math.round(lith[1])}–${Math.round(lith[0])} Ah`;
  $('o-va').textContent = watts ? `${va.toLocaleString('en-PK')} VA` : '—';
  countTo($('battery-label'), lead, (n) => `${Math.round(n)} Ah`);
  $('battery-fill').style.height = `${Math.min(100, (lead / 400) * 100)}%`;
  $('verdict').textContent = watts
    ? `${batteryText(lead)} + ${va.toLocaleString('en-PK')}VA inverter`
    : 'Upar se kuch add karo';
  $('ups-cta').href = `/quote/?interest=ups&watts=${watts}&ah=${Math.round(lead)}`;
}
paint();
