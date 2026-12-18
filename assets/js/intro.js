// First screen: a paper plane flies in, drawing a dashed trail behind it, then the home page loads.
// <html class="intro"> is set by a tiny inline script in index.html, so nothing else flashes first.
const root = document.documentElement;
const FLY = 1900, HOLD = 260, EXIT = 620;

export function runIntro(onDone) {
  const el = document.getElementById('intro');
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    root.classList.remove('intro', 'intro-out');
    el?.remove();
  };
  if (!el || !root.classList.contains('intro')) { finish(); onDone(); return; }

  history.scrollRestoration = 'manual'; // after a reload, land on the hero, not halfway down
  scrollTo(0, 0);

  const path = el.querySelector('#intro-path'), mask = el.querySelector('#intro-reveal'), plane = el.querySelector('#intro-plane');
  const len = path.getTotalLength();
  mask.style.strokeDasharray = len;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  let left = false;

  const place = (d) => {
    const on = Math.min(d, len), p = path.getPointAtLength(on), q = path.getPointAtLength(Math.max(0, on - 1.5));
    const a = Math.atan2(p.y - q.y, p.x - q.x), over = Math.max(0, d - len);
    const heading = d < 2 ? -70 : (a * 180) / Math.PI;
    plane.setAttribute('transform', `translate(${p.x + Math.cos(a) * over} ${p.y + Math.sin(a) * over}) rotate(${heading})`);
    mask.style.strokeDashoffset = Math.max(0, len - Math.max(0, on - 10));
  };

  const leave = () => { // plane shoots off, the sheet lifts, home is underneath
    if (left) return;
    left = true;
    root.classList.add('intro-out');
    onDone();
    setTimeout(finish, EXIT);
  };
  const t0 = performance.now();
  (function frame(now) {
    if (finished) return;
    const t = Math.max(0, now - t0);
    place(t < FLY ? ease(t / FLY) * len : len + Math.max(0, t - FLY - HOLD) ** 2 / 260);
    plane.style.opacity = Math.min(1, t / 200);
    if (t > FLY + HOLD + 160) leave();
    requestAnimationFrame(frame);
  })(t0);
  setTimeout(leave, FLY + HOLD + 900); // safety: a background tab doesn't run frames
  el.addEventListener('click', leave);
  addEventListener('keydown', leave, { once: true });
}
