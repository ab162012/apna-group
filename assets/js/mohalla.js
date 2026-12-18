import { store, toast } from './site.js';
import { allGalis, report, addGali, cities, areas } from './galis.js';
import { renderGaliCard } from './board.js';

const $ = (id) => document.getElementById(id);
const fCity = $('f-city'), fArea = $('f-area'), fQ = $('f-q');

const filt = store.get('boardFilter', { city: '', area: '' });

const asked = new URLSearchParams(location.search).get('city');
if (asked) { filt.city = asked; filt.area = ''; }

function options(sel, values, all, current) {
  sel.innerHTML = `<option value="">${all}</option>` +
    values.map((v) => `<option${v === current ? ' selected' : ''}></option>`).join('');
  [...sel.options].slice(1).forEach((o, i) => { o.value = values[i]; o.textContent = values[i]; });
  sel.value = values.includes(current) ? current : '';
}

function paintFilters() {
  options(fCity, cities(), 'Sab cities', filt.city);
  options(fArea, areas(fCity.value), 'Sab areas', filt.area);
}

function paint() {
  const q = fQ.value.trim().toLowerCase();
  const list = allGalis()
    .filter((g) => !fCity.value || g.city === fCity.value)
    .filter((g) => !fArea.value || g.area === fArea.value)
    .filter((g) => !q || `${g.gali} ${g.area} ${g.city}`.toLowerCase().includes(q))
    // own galis first, then gayi before hai, then most recent
    .sort((a, b) => (b.own - a.own) || ((b.status === 'gayi') - (a.status === 'gayi')) || (b.since - a.since));
  const board = $('board');
  board.innerHTML = '';
  list.forEach((g) => board.appendChild(renderGaliCard(g, { onReport })));
  const gayi = list.filter((g) => g.status === 'gayi').length;
  $('board-count').textContent = `${list.length} galiyan · ${gayi} mein bijli gayi`;
  $('empty').hidden = list.length > 0;
}

function onReport(g, status) {
  report(g.id, status);
  toast(status === 'gayi' ? 'Report ho gayi — timer shuru' : 'Shukar hai! Bijli aa gayi');
  paint();
}

fCity.addEventListener('change', () => {
  filt.city = fCity.value; filt.area = '';
  store.set('boardFilter', filt);
  options(fArea, areas(fCity.value), 'Sab areas', '');
  paint();
});
fArea.addEventListener('change', () => { filt.area = fArea.value; store.set('boardFilter', filt); paint(); });
fQ.addEventListener('input', paint);

$('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = ['a-city', 'a-area', 'a-gali'].map((id) => $(id));
  let ok = true;
  fields.forEach((f) => { const bad = !f.value.trim(); f.setAttribute('aria-invalid', String(bad)); if (bad) ok = false; });
  $('a-error').hidden = ok;
  if (!ok) { fields.find((f) => !f.value.trim()).focus(); return; }
  const [city, area, gali] = fields.map((f) => f.value.trim());
  addGali({ city, area, gali });
  fields.forEach((f) => { f.value = ''; f.removeAttribute('aria-invalid'); });
  filt.city = city; filt.area = area; store.set('boardFilter', filt);
  fQ.value = '';
  paintFilters();
  paint();
  toast('Gali add ho gayi');
  $('board').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

paintFilters();
paint();
