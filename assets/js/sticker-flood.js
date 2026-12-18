// StickerFlood — plain-JS port of the sticker-flood React component.
// Same particle fluid (double density relaxation) drawn as instanced WebGL2 quads.
// Not interactive: the pointer is replaced by a scripted wave that rolls through the pool.
import { sticker, stickerNames } from './stickers.js';

const VERT = `#version 300 es
layout(location=0) in vec2 aCorner; layout(location=1) in vec4 aItem; layout(location=2) in float aScale;
uniform vec2 uView; uniform float uHalf; uniform vec2 uGrid; out vec2 vUv;
void main(){ float c=cos(aItem.z), s=sin(aItem.z); vec2 p=aCorner*uHalf*aScale; p=vec2(c*p.x-s*p.y, s*p.x+c*p.y);
vec2 at=aItem.xy+p; vUv=(vec2(mod(aItem.w,uGrid.x), floor(aItem.w/uGrid.x))+aCorner*.5+.5)/uGrid;
gl_Position=vec4(at.x/uView.x*2.-1., 1.-at.y/uView.y*2., 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uAtlas; out vec4 o; void main(){ o=texture(uAtlas,vUv); }`;

const STEP = 1 / 120, GRAV = 5200 * STEP * STEP, K = 0.04, KN = 0.12, PULL = 0.6, VISC = 0.12;
const POUR = 0.7, FRESH = 0.35 / STEP, GROW = 0.6 / STEP, VMAX = 4000 * STEP;
const WAVE_EVERY = 6500, WAVE_TIME = 1.15; // ms between waves, seconds a wave takes to cross

/** Fills `host` with the flood. Returns { replay } or null when WebGL2 is missing. */
export function stickerFlood(host, { fill = 0.3, size = 0.085 } = {}) {
  const el = document.createElement('canvas');
  el.setAttribute('aria-hidden', 'true');
  host.appendChild(el);
  const gl = el.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) { el.remove(); return null; }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('StickerFlood:', gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  const U = Object.fromEntries(['uView', 'uHalf', 'uGrid', 'uAtlas'].map((k) => [k, gl.getUniformLocation(prog, k)]));
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const items = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, items);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(2, 1);

  const atlas = gl.createTexture();
  const gc = Math.ceil(Math.sqrt(stickerNames.length)), gr = Math.ceil(stickerNames.length / gc);
  const images = stickerNames.map((n) => { const i = new Image(); i.src = sticker(n, 0.7); return i; });
  let ready = false;

  let W = 0, H = 0, dpr = 1, half, gap, lo, h, rest, n = 0, cols, rows, poured = 0, pouring = false;
  let x, y, vx, vy, xp, yp, ang, spin, kind, crowd, age, bx, by, draw, count, start, sorted, home;
  const nb = new Int32Array(256), nw = new Float32Array(256), nx = new Float32Array(256), ny = new Float32Array(256), nd = new Float32Array(256);

  function paintAtlas() {
    const px = Math.ceil(half * 2 * dpr);
    const c = document.createElement('canvas');
    c.width = px * gc; c.height = px * gr;
    const g = c.getContext('2d');
    images.forEach((img, i) => { if (img.naturalWidth) g.drawImage(img, (i % gc) * px, Math.floor(i / gc) * px, px, px); });
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  function layout() {
    W = host.clientWidth; H = host.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    el.width = Math.max(1, Math.round(W * dpr)); el.height = Math.max(1, Math.round(H * dpr));
    const sz = Math.max(44, Math.min(W, H) * size);
    half = sz * 0.62; gap = sz * 0.86; lo = sz * 0.5; h = gap * 2.4;
    rest = 0;
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
      const q = Math.hypot((a + (b % 2) * 0.5) * gap, b * gap * 0.866) / h;
      if (q > 0 && q < 1) rest += (1 - q) ** 2;
    }
    n = Math.max(1, Math.min(600, Math.floor((W * H * fill) / (gap * gap * 0.866))));
    cols = Math.ceil(W / h) + 1; rows = Math.ceil(H / h) + 1;
    count = new Int32Array(cols * rows); start = new Int32Array(cols * rows + 1);
    sorted = new Int32Array(n); home = new Int32Array(n);
    [x, y, vx, vy, xp, yp, ang, spin, kind, crowd, age, bx, by] = Array.from({ length: 13 }, () => new Float32Array(n));
    age.fill(1e6);
    draw = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) { ang[i] = Math.random() * Math.PI * 2; kind[i] = (i * 5) % stickerNames.length; }
    poured = 0;
    if (reduced) { // already pooled on the floor, no motion
      const per = Math.max(1, Math.floor((W - gap * 0.5) / gap));
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / per);
        x[i] = Math.min(W - lo, lo + (i % per) * gap + (row % 2) * gap * 0.5);
        y[i] = H - lo - row * gap * 0.866;
      }
      poured = n;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, items);
    gl.bufferData(gl.ARRAY_BUFFER, draw.byteLength, gl.DYNAMIC_DRAW);
    if (ready) paintAtlas();
  }

  // ---- the scripted wave: an unseen ball that rolls across the pool, one way then the other ----
  const ball = { on: false, t: 0, dir: 1, x: 0, y: 0, lx: 0, ly: 0 };
  function moveBall() {
    if (!ball.on) return;
    ball.lx = ball.x; ball.ly = ball.y;
    ball.t += STEP / WAVE_TIME;
    const f = ball.dir > 0 ? ball.t : 1 - ball.t;
    ball.x = W * (f * 1.3 - 0.15);
    ball.y = H * (0.9 - 0.12 * Math.sin(ball.t * Math.PI * 2));
    if (ball.t >= 1) ball.on = false;
  }
  function wave() {
    if (!visible || reduced || poured < n) return;
    ball.dir *= -1; ball.t = 0;
    ball.x = ball.lx = ball.dir > 0 ? -W * 0.15 : W * 1.15; ball.y = ball.ly = H * 0.9;
    ball.on = true;
    wake();
  }

  function eachNear(i, fn) {
    const cx = home[i] % cols, cy = (home[i] / cols) | 0;
    for (let yy = Math.max(0, cy - 1); yy <= Math.min(rows - 1, cy + 1); yy++)
      for (let xx = Math.max(0, cx - 1); xx <= Math.min(cols - 1, cx + 1); xx++) {
        const c = xx + yy * cols;
        for (let a = start[c]; a < start[c + 1]; a++) if (sorted[a] !== i) fn(sorted[a]);
      }
  }

  function step() {
    if (pouring && poured < n) {
      const each = Math.max(1, Math.round(n / (POUR / STEP)));
      for (let k = 0; k < each && poured < n; k++) {
        const i = poured++;
        x[i] = xp[i] = W / 2 + (Math.random() - 0.5) * gap * 0.3;
        y[i] = yp[i] = H * 0.7 + (Math.random() - 0.5) * gap * 0.3;
        vx[i] = vy[i] = 0; age[i] = 0;
      }
    }
    moveBall();
    const m0 = poured;
    for (let i = 0; i < m0; i++) {
      age[i]++;
      const keep = Math.abs(vx[i]) + Math.abs(vy[i]) < 0.6 && crowd[i] > rest * 0.85 ? 0.8 : 0.999;
      vx[i] *= keep; vy[i] = vy[i] * keep + GRAV;
      const v = Math.hypot(vx[i], vy[i]);
      if (v > VMAX) { vx[i] *= VMAX / v; vy[i] *= VMAX / v; }
      xp[i] = x[i]; yp[i] = y[i]; x[i] += vx[i]; y[i] += vy[i];
    }
    count.fill(0);
    for (let i = 0; i < m0; i++) {
      const c = Math.min(cols - 1, Math.max(0, (x[i] / h) | 0)) + Math.min(rows - 1, Math.max(0, (y[i] / h) | 0)) * cols;
      home[i] = c; count[c]++;
    }
    start[0] = 0;
    for (let c = 0; c < cols * rows; c++) start[c + 1] = start[c] + count[c];
    count.fill(0);
    for (let i = 0; i < m0; i++) sorted[start[home[i]] + count[home[i]]++] = i;

    const h2 = h * h, touch = gap * 0.8, scale = 0.5 * h * (13 / gap), cap = gap * 0.2;
    for (let i = 0; i < m0; i++) {
      let rho = 0, rhoN = 0, m = 0;
      eachNear(i, (j) => {
        const dx = x[j] - x[i], dy = y[j] - y[i], q2 = (dx * dx + dy * dy) / h2;
        if (q2 >= 1 || q2 < 1e-9) return;
        const q = Math.sqrt(q2), w = 1 - q, d = q * h;
        rho += w * w; rhoN += w * w * w;
        if (m < 256) { nb[m] = j; nw[m] = w; nx[m] = dx / d; ny[m] = dy / d; nd[m] = d; m++; }
      });
      crowd[i] = rho;
      const P = (rho > rest ? K : K * PULL) * (rho - rest), PN = KN * rhoN;
      let sx = 0, sy = 0;
      for (let k = 0; k < m; k++) {
        const w = nw[k], j = nb[k];
        let d = (P * w + PN * w * w) * scale;
        if (nd[k] < touch) d += (touch - nd[k]) * 0.25;
        const soft = Math.min(age[i], age[j]) / FRESH;
        if (soft < 1) d = Math.max(0, d * soft * soft);
        d = Math.max(-cap, Math.min(cap, d));
        const jy = ny[k] * d;
        x[j] += nx[k] * d;
        if (!(age[j] < FRESH && jy < 0)) y[j] += jy;
        sx -= nx[k] * d; sy -= jy;
      }
      if (age[i] < FRESH && sy < 0) sy = 0;
      const st = Math.hypot(sx, sy);
      if (st > gap * 0.5) { sx *= (gap * 0.5) / st; sy *= (gap * 0.5) / st; }
      x[i] += sx; y[i] += sy;
    }

    const pr = Math.min(W, H) * 0.09 + gap * 0.4;
    const bxv = ball.x - ball.lx, byv = ball.y - ball.ly, sl = bxv * bxv + byv * byv;
    for (let i = 0; i < m0; i++) {
      if (ball.on) {
        const t = sl > 0 ? Math.min(1, Math.max(0, ((x[i] - ball.lx) * bxv + (y[i] - ball.ly) * byv) / sl)) : 1;
        const px = ball.lx + bxv * t, py = ball.ly + byv * t, dx = x[i] - px, dy = y[i] - py, d = Math.hypot(dx, dy) || 1e-3;
        if (d < pr) { x[i] = px + (dx / d) * pr; y[i] = py + (dy / d) * pr; }
      }
      x[i] = Math.max(lo, Math.min(W - lo, x[i]));
      y[i] = Math.max(lo, Math.min(H - lo, y[i]));
      vx[i] = x[i] - xp[i]; vy[i] = y[i] - yp[i];
      const sp = Math.hypot(vx[i], vy[i]);
      if (sp > VMAX) { vx[i] *= VMAX / sp; vy[i] *= VMAX / sp; }
      spin[i] += (vx[i] * 0.02 - spin[i]) * 0.1; ang[i] += spin[i];
    }
    for (let i = 0; i < m0; i++) {
      let ax = 0, ay = 0, wt = 0;
      eachNear(i, (j) => {
        const w = 1 - Math.hypot(x[j] - x[i], y[j] - y[i]) / h;
        if (w > 0) { ax += vx[j] * w; ay += vy[j] * w; wt += w; }
      });
      const mix = wt > 0 && age[i] > FRESH ? VISC : 0;
      bx[i] = vx[i] + (mix ? (ax / wt - vx[i]) * mix : 0);
      by[i] = vy[i] + (mix ? (ay / wt - vy[i]) * mix : 0);
    }
    for (let i = 0; i < m0; i++) { vx[i] = bx[i]; vy[i] = by[i]; }
  }

  function show() {
    gl.viewport(0, 0, el.width, el.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (!ready || !poured) return;
    for (let i = 0; i < poured; i++) {
      const t = Math.min(1, age[i] / GROW);
      const swell = 1 + Math.min(0.5, Math.hypot(vx[i], vy[i]) / STEP / 3000);
      draw.set([x[i] * dpr, y[i] * dpr, ang[i], kind[i], (0.5 + 0.5 * t * t * (3 - 2 * t)) * swell], i * 5);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, items); gl.bufferSubData(gl.ARRAY_BUFFER, 0, draw, 0, poured * 5);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.uniform1i(U.uAtlas, 0); gl.uniform2f(U.uView, el.width, el.height);
    gl.uniform1f(U.uHalf, half * dpr); gl.uniform2f(U.uGrid, gc, gr);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, poured);
  }

  // ---- loop: runs while anything moves, sleeps between waves ----
  let running = false, visible = false, then = 0, carry = 0, calm = 0;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - then) / 1000));
    then = now; carry += dt;
    let steps = 0;
    while (carry >= STEP && steps < 4) { step(); carry -= STEP; steps++; }
    if (steps === 4) carry = 0;
    show();
    let fast = 0;
    for (let i = 0; i < poured; i += 3) fast = Math.max(fast, Math.abs(vx[i]) + Math.abs(vy[i]));
    calm = fast < 0.3 && poured === n && !ball.on ? calm + dt : 0;
    if (!visible || calm > 0.6) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() {
    if (running || !visible || !ready || reduced) return;
    running = true; calm = 0; then = performance.now();
    requestAnimationFrame(frame);
  }

  let started = false; // set by play(): the hero waits for the paper plane to finish
  function begin() {
    if (reduced) { show(); return; }
    if (started && visible && ready) { pouring = true; wake(); }
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; begin(); }, { threshold: 0.15 }).observe(host);
  let first = true, timer = 0, lastW = 0;
  new ResizeObserver(() => {
    if (first) { first = false; lastW = host.clientWidth; return; }
    clearTimeout(timer);
    timer = setTimeout(() => {
      // phone address bars change only the height a little; don't re-pour for that
      if (host.clientWidth === lastW && Math.abs(host.clientHeight - H) < 120) return;
      lastW = host.clientWidth; layout(); show(); wake();
    }, 150);
  }).observe(host);
  setInterval(wave, WAVE_EVERY);

  layout();
  Promise.all(images.map((i) => i.decode().catch(() => {}))).then(() => { ready = true; paintAtlas(); show(); begin(); });

  return {
    play() { started = true; begin(); },
    replay() { if (reduced) return; started = true; poured = 0; ball.on = false; begin(); },
  };
}
