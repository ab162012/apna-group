// Quote lead form — no backend. Opens WhatsApp with a prefilled message.
import { store } from './site.js';

// Set the WhatsApp number that should receive quote requests, in international
// format without + or spaces (e.g. '923001234567'). Empty = user picks the chat.
export const QUOTE_WHATSAPP = '';

const $ = (id) => document.getElementById(id);
const form = $('quote-form');

// prefill interest + context from the UPS / slab pages (?interest=ups&watts=..&ah=..)
const params = new URLSearchParams(location.search);
const want = (params.get('interest') || '').toLowerCase().split(',');
form.querySelectorAll('input[name="interest"]').forEach((c) => { if (want.includes(c.value.toLowerCase())) c.checked = true; });
if (params.get('watts') && Number(params.get('watts')) > 0) {
  $('q-msg').value = `UPS calculator: ${Number(params.get('watts'))}W load, ~${Number(params.get('ah'))}Ah lead-acid battery chahiye.`;
}
const prev = store.get('quoteContact', {});
if (prev.name) $('q-name').value = prev.name;
if (prev.city) $('q-city').value = prev.city;

let lastUrl = '';

function validPhone(v) {
  const d = v.replace(/[^\d+]/g, '');
  return /^(\+?92|0)3\d{9}$/.test(d);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (form.querySelector('[aria-busy]')) return;
  const name = $('q-name'), city = $('q-city'), phone = $('q-phone'), bill = $('q-bill');
  const interests = [...form.querySelectorAll('input[name="interest"]:checked')].map((c) => c.value);
  const problems = [];
  const mark = (el, bad, msg) => { el.setAttribute('aria-invalid', String(bad)); if (bad) problems.push([el, msg]); };
  mark(name, !name.value.trim(), 'naam');
  mark(city, !city.value.trim(), 'city');
  mark(phone, !validPhone(phone.value), 'sahi phone number (03xx xxxxxxx)');
  mark(bill, !bill.value, 'bill ki range');
  const interestBox = $('q-interest');
  if (!interests.length) { problems.push([interestBox.querySelector('input'), 'solar / UPS / battery mein se kuch']); }

  const err = $('q-error');
  if (problems.length) {
    err.textContent = 'Yeh bhi likhein: ' + problems.map((p) => p[1]).join(', ') + '.';
    err.hidden = false;
    problems[0][0].focus();
    return;
  }
  err.hidden = true;
  store.set('quoteContact', { name: name.value.trim(), city: city.value.trim() });

  const msg = [
    'Assalam o Alaikum! BIJLI GAYI! se quote request:',
    `Naam: ${name.value.trim()}`,
    `City: ${city.value.trim()}`,
    `Phone/WhatsApp: ${phone.value.trim()}`,
    `Mahine ka bill: ${bill.value}`,
    `Dilchaspi: ${interests.join(', ')}`,
    $('q-msg').value.trim() ? `Paigham: ${$('q-msg').value.trim()}` : '',
  ].filter(Boolean).join('\n');
  lastUrl = `https://wa.me/${QUOTE_WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const send = form.querySelector('[type=submit]');
  send.setAttribute('aria-busy', 'true'); // no second tab on a double tap
  setTimeout(() => send.removeAttribute('aria-busy'), 1200);
  window.open(lastUrl, '_blank', 'noopener');
  const done = $('done');
  done.hidden = false;
  done.focus();
  done.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

$('again').addEventListener('click', () => lastUrl && window.open(lastUrl, '_blank', 'noopener'));
