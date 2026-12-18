import { store, toast } from './site.js';
import { allGalis, report, addGali, cities, areas } from './galis.js';
import { renderGaliCard } from './board.js';
import { cityPicker } from './picker.js';

const $ = (id) => document.getElementById(id);
const fQ = $('f-q');

// chosen city and area: from the link (?city=&area=), else the last visit
const pick = store.get('boardFilter', { city: '', area: '' });
const asked = new URLSearchParams(location.search);
if (asked.get('city')) { pick.city = asked.get('city'); pick.area = asked.get('area') || ''; }
if (!cities().includes(pick.city)) pick.city = pick.area = '';
if (!areas(pick.city).includes(pick.area)) pick.area = '';

function paint() {
  const q = fQ.value.trim().toLowerCase();
  const list = !pick.city ? [] : allGalis()
    .filter((g) => g.city === pick.city && (!pick.area || g.area === pick.area))
    .filter((g) => !q || `${g.gali} ${g.area}`.toLowerCase().includes(q))
    // own galis first, then gayi before hai, then most recent
    .sort((a, b) => (b.own - a.own) || ((b.status === 'gayi') - (a.status === 'gayi')) || (b.since - a.since));
  $('board').replaceChildren(...list.map((g) => renderGaliCard(g, { onReport })));
  const gayi = list.filter((g) => g.status === 'gayi').length;
  $('find').hidden = !pick.city;
  $('demo').hidden = !list.some((g) => g.demo);
  $('board-count').textContent = pick.city
    ? `${pick.area ? `${pick.area}, ` : ''}${pick.city}: ${list.length} ${list.length === 1 ? 'gali' : 'galiyan'}, ${gayi} mein bijli gayi`
    : 'City chuno to galiyan yahan dikhengi.';
  $('empty').hidden = !pick.city || list.length > 0;
}

function onReport(g, status) {
  report(g.id, status);
  toast(status === 'gayi' ? 'Report ho gayi, timer shuru' : 'Shukar hai! Bijli aa gayi');
  paint();
}

const repaintPicker = cityPicker($('pick'), pick, { allAreas: true, onChange: () => { store.set('boardFilter', pick); paint(); } });
fQ.addEventListener('input', paint);

$('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = ['a-city', 'a-area', 'a-gali'].map((id) => $(id));
  let ok = true;
  fields.forEach((f) => { const bad = !f.value.trim(); f.setAttribute('aria-invalid', String(bad)); if (bad) ok = false; });
  $('a-error').hidden = ok;
  if (!ok) { fields.find((f) => !f.value.trim()).focus(); return; }
  const [city, area, gali] = fields.map((f) => f.value.trim());
  Object.assign(pick, addGali({ city, area, gali }));
  fields.forEach((f) => { f.value = ''; f.removeAttribute('aria-invalid'); });
  store.set('boardFilter', pick);
  fQ.value = '';
  repaintPicker();
  paint();
  toast('Gali add ho gayi');
  $('find').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

paint();
