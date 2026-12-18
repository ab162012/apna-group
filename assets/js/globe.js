// Globe section — plain-JS port of the cobe globe component, with Pakistan lit up on top
// and city dots you can click. The overlay uses the same projection as cobe's shader.
import createGlobe from './vendor/cobe.js';
import { PK } from './pakistan.js';
import { allGalis } from './galis.js';
import { renderGaliCard } from './board.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const BUTTER = '#FECE79', BISTRE = '#210100', GOLD = '#E6A341', RED = '#B14A36', GARNET = '#8C0902';

// side = which edge of the globe the city's button sits on
const CITIES = [
  { name: 'Peshawar', at: [34.01, 71.52], side: 'l' },
  { name: 'Quetta', at: [30.18, 66.98], side: 'l' },
  { name: 'Karachi', at: [24.86, 67.0], side: 'l' },
  { name: 'Rawalpindi', at: [33.6, 73.05], side: 'r' },
  { name: 'Lahore', at: [31.55, 74.34], side: 'r' },
  { name: 'Faisalabad', at: [31.42, 73.08], side: 'r' },
  { name: 'Multan', at: [30.16, 71.52], side: 'r' },
];
// Pakistan sits above the middle of the disc, so the globe rises like a horizon under the heading
const HOME = { phi: 1.5 * Math.PI - (69.6 * Math.PI) / 180, theta: 0 };
const SCALE = 2.2, DROP = 0.5; // DROP: how far the disc sits below the middle, in radii

export function pakistanGlobe(root) {
  const stage = root.querySelector('.globe-stage'), canvas = root.querySelector('.globe-gl'), over = root.querySelector('.globe-over');
  const panel = root.querySelector('.globe-panel'), ctx = over.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, sideways = 0, dpr = 1, globe = null, visible = false, zoom = reduced ? 1 : 0, spin = reduced ? 0 : -1.5, drag = null, pull = 0, picked = 'Lahore';

  // ---- city buttons ----
  const byCity = (name) => allGalis().filter((g) => g.city === name).sort((a, b) => (b.status === 'gayi') - (a.status === 'gayi') || b.since - a.since);
  CITIES.forEach((c) => {
    const gayi = byCity(c.name).filter((g) => g.status === 'gayi').length;
    c.state = gayi ? 'gayi' : 'hai';
    c.btn = document.createElement('button');
    c.btn.type = 'button';
    c.btn.className = `city city-${c.state}`;
    c.btn.innerHTML = `<b>${c.name}</b><small>${gayi ? `${gayi} gali gayi` : 'bijli hai'}</small>`;
    c.btn.addEventListener('click', () => pick(c.name));
    root.querySelector(c.side === 'l' ? '.cities-l' : '.cities-r').appendChild(c.btn);
  });
  function pick(name) {
    picked = name;
    CITIES.forEach((c) => c.btn.setAttribute('aria-pressed', String(c.name === name)));
    const list = byCity(name), gayi = list.filter((g) => g.status === 'gayi').length;
    panel.querySelector('h3').textContent = name;
    panel.querySelector('.panel-count').textContent = `${list.length} ${list.length === 1 ? 'gali' : 'galiyan'}, ${gayi} mein bijli gayi`;
    const box = panel.querySelector('.panel-list');
    box.replaceChildren(...list.slice(0, 2).map((g) => renderGaliCard(g, { compact: true })));
    panel.querySelector('a').href = `/mohalla/?city=${encodeURIComponent(name)}`;
    panel.querySelector('.btn-t').textContent = `${name} ka board kholo`;
    if (!visible) draw();
  }

  // ---- projection (matches cobe's fragment shader) ----
  let view = { phi: HOME.phi, theta: HOME.theta, scale: 1 };
  function project(lat, lng) {
    const a = (lat * Math.PI) / 180, b = (lng * Math.PI) / 180 - Math.PI;
    const ix = -Math.cos(a) * Math.cos(b), iy = Math.sin(a), iz = Math.cos(a) * Math.sin(b);
    const c = Math.cos(view.theta), e = Math.sin(view.theta), d = Math.cos(view.phi), f = Math.sin(view.phi);
    const hx = d * ix + f * iz, hy = f * e * ix + c * iy - d * e * iz, hz = -f * c * ix + e * iy + d * c * iz;
    const r = 0.4 * H * view.scale;
    return { x: W / 2 - sideways + hx * r, y: H / 2 + DROP * r - hy * r, z: hz };
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // edge of the globe
    const R = 0.4 * H * view.scale * 0.999;
    ctx.beginPath(); ctx.arc(W / 2 - sideways, H / 2 + DROP * R, R, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = BISTRE; ctx.stroke();
    const r = Math.max(1.1, H * view.scale * 0.0017);
    ctx.fillStyle = GARNET;
    for (let i = 0; i < PK.length; i += 2) {
      const p = project(PK[i], PK[i + 1]);
      if (p.z > 0.1) { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); }
    }
    const box = stage.getBoundingClientRect(), beat = reduced ? 0.4 : (performance.now() / 1600) % 1;
    for (const c of CITIES) {
      const p = project(...c.at);
      c.p = p;
      if (p.z < 0.1 || zoom < 0.85) continue;
      const on = c.name === picked, b = c.btn.getBoundingClientRect();
      const ex = (c.side === 'l' ? b.right : b.left) - box.left, ey = b.top + b.height / 2 - box.top;
      ctx.strokeStyle = on ? GARNET : BISTRE;
      ctx.lineWidth = on ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (p.x - ex) * 0.35, ey); ctx.lineTo(p.x, p.y); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const c of CITIES) {
      const p = c.p;
      if (p.z < 0.1) continue;
      const on = c.name === picked, size = on ? 8.5 : 5.5;
      if (on) {
        ctx.globalAlpha = 1 - beat; ctx.strokeStyle = GARNET; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, size + beat * 20, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, size, 0, 7);
      ctx.fillStyle = c.state === 'gayi' ? RED : GOLD; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = BISTRE; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = BUTTER; ctx.stroke();
    }
  }

  function onRender(s) {
    if (!reduced) zoom += (1 - zoom) * 0.035; // flies in from the whole world to Pakistan
    if (zoom > 0.998) zoom = 1;
    if (!drag) pull *= 0.93; // let go: swings back to Pakistan
    const sway = reduced ? 0 : Math.sin(performance.now() / 2600) * 0.025;
    view = { phi: HOME.phi + spin * (1 - zoom) + pull + sway, theta: HOME.theta, scale: 1 + (SCALE - 1) * zoom };
    Object.assign(s, view, { offset: [(-2 * sideways * dpr) / view.scale, 2 * DROP * 0.4 * H * dpr], width: W * dpr, height: H * dpr });
    draw();
  }
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; sideways = getComputedStyle(panel).position === 'absolute' ? 180 : 0; dpr = Math.min(2, devicePixelRatio || 1);
    over.width = W * dpr; over.height = H * dpr;
  }
  function make() {
    size();
    canvas.width = W * dpr; canvas.height = H * dpr;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr, width: W * dpr, height: H * dpr, phi: HOME.phi, theta: HOME.theta, scale: 1.05,
        dark: 1, diffuse: 1, mapSamples: 16000, mapBrightness: 1, baseColor: rgb(BUTTER), markerColor: rgb(GOLD), glowColor: rgb(BUTTER),
        markers: [], offset: [0, 0], onRender,
      });
    } catch { zoom = 1; view = { ...HOME, scale: SCALE }; draw(); } // no WebGL: Pakistan and the dots still show
  }

  // ---- pointer: drag to turn, click a dot to check it ----
  const nearest = (e) => {
    const b = stage.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
    return CITIES.filter((c) => c.p && c.p.z > 0.1).map((c) => [Math.hypot(c.p.x - mx, c.p.y - my), c]).sort((a, b) => a[0] - b[0]).find(([d]) => d < 26)?.[1];
  };
  over.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, from: pull, moved: 0 }; over.setPointerCapture(e.pointerId); });
  over.addEventListener('pointermove', (e) => {
    if (drag) { drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x)); if (drag.moved > 5) pull = drag.from + (e.clientX - drag.x) / 320; }
    over.style.cursor = drag?.moved > 5 ? 'grabbing' : nearest(e) ? 'pointer' : 'grab';
  });
  over.addEventListener('pointerup', (e) => { const c = drag && drag.moved <= 5 && nearest(e); drag = null; if (c) pick(c.name); });
  over.addEventListener('pointercancel', () => { drag = null; });

  size();
  pick(picked);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !globe) make();
    else if (globe) globe.toggle(visible); // no GPU work while off screen
  }, { threshold: 0.05 }).observe(stage);
  new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) { size(); if (!visible) draw(); } }).observe(stage);
}
