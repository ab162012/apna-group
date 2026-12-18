// City first, then area. Used on Home and on the Mohalla board.
import { cities, areas } from './galis.js';

function group(host, name, legend, options, current, onPick) {
  const set = document.createElement('fieldset');
  set.className = 'field';
  set.innerHTML = `<legend>${legend}</legend><div class="choice"></div>`;
  options.forEach(([value, label]) => {
    const l = document.createElement('label'), input = document.createElement('input');
    Object.assign(input, { type: 'radio', name, value, checked: value === current });
    input.addEventListener('change', () => onPick(value));
    l.append(input, label);
    set.lastChild.append(l);
  });
  host.append(set);
}

/** pick = { city, area }, changed in place. allAreas adds a "Sab areas" choice. */
export function cityPicker(host, pick, { allAreas = false, onChange }) {
  const paint = (focus) => {
    host.replaceChildren();
    group(host, 'city', '1. City', cities().map((c) => [c, c]), pick.city, (c) => { pick.city = c; pick.area = ''; paint('city'); onChange(); });
    if (pick.city) {
      const list = areas(pick.city).map((a) => [a, a]);
      group(host, 'area', '2. Area', allAreas ? [['', 'Sab areas'], ...list] : list, pick.area, (a) => { pick.area = a; onChange(); });
    }
    if (focus) host.querySelector(`[name=${focus}]:checked`)?.focus({ preventScroll: true }); // keyboard users stay where they were
  };
  paint();
  return paint;
}
