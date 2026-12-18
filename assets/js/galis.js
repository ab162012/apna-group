// Gali data: a small DEMO seed list + the user's own reports and galis (localStorage).
// No official schedule anywhere — status only comes from reports.
import { store } from './site.js';

// Demo seed. `ago` = minutes since the demo report, so the board looks alive. Always shown as "demo data".
const DEMO = [
  { city: 'Lahore', area: 'Johar Town', gali: 'Block G, Gali 4', status: 'gayi', ago: 40, reporters: 7 },
  { city: 'Lahore', area: 'Johar Town', gali: 'Block H, Gali 2', status: 'hai', ago: 12, reporters: 3 },
  { city: 'Lahore', area: 'Samanabad', gali: 'Gali Masjid wali', status: 'gayi', ago: 95, reporters: 11 },
  { city: 'Lahore', area: 'Samanabad', gali: 'Main Bazaar Gali', status: 'hai', ago: 25, reporters: 4 },
  { city: 'Karachi', area: 'Gulshan-e-Iqbal', gali: 'Block 13-D, Lane 5', status: 'gayi', ago: 18, reporters: 9 },
  { city: 'Karachi', area: 'Gulshan-e-Iqbal', gali: 'Block 6, Street 2', status: 'hai', ago: 50, reporters: 2 },
  { city: 'Karachi', area: 'Nazimabad', gali: 'No. 3, Gali 7', status: 'gayi', ago: 130, reporters: 14 },
  { city: 'Rawalpindi', area: 'Satellite Town', gali: 'D Block, Street 9', status: 'hai', ago: 8, reporters: 5 },
  { city: 'Rawalpindi', area: 'Satellite Town', gali: 'B Block, Street 1', status: 'gayi', ago: 62, reporters: 6 },
  { city: 'Faisalabad', area: 'Peoples Colony', gali: 'Gali 12', status: 'gayi', ago: 33, reporters: 8 },
  { city: 'Multan', area: 'Gulgasht', gali: 'Street 5', status: 'hai', ago: 70, reporters: 3 },
  { city: 'Quetta', area: 'Jinnah Town', gali: 'Block 4, Gali 2', status: 'gayi', ago: 55, reporters: 4 },
  { city: 'Peshawar', area: 'Hayatabad', gali: 'Phase 3, Street 8', status: 'gayi', ago: 22, reporters: 5 },
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// demo timestamps are fixed per page load so timers count up smoothly
const LOAD = Date.now();

export function allGalis() {
  const reports = store.get('reports', {});
  const mine = store.get('myGalis', []);
  const list = [
    ...DEMO.map((d) => ({
      id: slug(`${d.city}-${d.area}-${d.gali}`),
      city: d.city, area: d.area, gali: d.gali,
      status: d.status, since: LOAD - d.ago * 60000, reporters: d.reporters,
      demo: true, own: false,
    })),
    ...mine.map((m) => ({ ...m, demo: false, own: true })),
  ];
  for (const g of list) {
    const r = reports[g.id];
    if (r) { g.status = r.status; g.since = r.since; g.reporters = (g.own ? 0 : g.reporters) + 1; g.mine = true; }
  }
  return list;
}

export function report(id, status) {
  const reports = store.get('reports', {});
  reports[id] = { status, since: Date.now() };
  store.set('reports', reports);
}

export function addGali({ city, area, gali }) {
  // "lahore" joins Lahore instead of making a second city
  const same = (list, v) => list.find((x) => x.toLowerCase() === v.toLowerCase()) || v;
  city = same(cities(), city);
  area = same(areas(city), area);
  const mine = store.get('myGalis', []);
  const id = 'my-' + slug(`${city}-${area}-${gali}`);
  if (!mine.some((m) => m.id === id)) {
    mine.push({ id, city, area, gali, status: 'none', since: Date.now(), reporters: 0 });
    store.set('myGalis', mine);
  }
  return { city, area };
}

export function cities() { return [...new Set(allGalis().map((g) => g.city))]; }
export function areas(city) { return [...new Set(allGalis().filter((g) => !city || g.city === city).map((g) => g.area))]; }

export function statusLine(g, sinceText) {
  return g.status === 'gayi'
    ? `Hamari gali (${g.gali}, ${g.area}) mein bijli gayi, ${sinceText} hue.`
    : `Hamari gali (${g.gali}, ${g.area}) mein bijli aa gayi — ${sinceText} se hai.`;
}
