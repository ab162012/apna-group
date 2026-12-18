// BIJLI GAYI! — game core. Pure logic: no DOM, no 3D, no audio.
// The view (and any future 3D layer) only reads `state` and listens to events.

export const ROUND_SECONDS = 90;
export const LAUNCH_DAY = Date.UTC(2026, 11, 17); // Mohalla #1 = Thu 17 Dec 2026

// Appliances. load = battery % per second while powered.
export const APPLIANCES = {
  bulb:    { name: 'Bulb',          icon: '💡', load: 0.22, patience: 7.5, onTime: 5 },
  fan:     { name: 'Pankha',        icon: '🌀', load: 0.38, patience: 6.5, onTime: 5 },
  fridge:  { name: 'Fridge',        icon: '🧊', load: 0.60, patience: 8.0, onTime: 5 },
  wifi:    { name: 'Wi-Fi',         icon: '📶', load: 0.20, patience: 7.0, onTime: 5 },
  tv:      { name: 'TV',            icon: '📺', load: 0.45, patience: 5.5, onTime: 5 },
  dawai:   { name: 'Dawai fridge',  icon: '💊', load: 0.50, patience: 9.0, onTime: 5 },
  pc:      { name: 'PC',            icon: '🖥️', load: 0.65, patience: 6.0, onTime: 5 },
  makeup:  { name: 'Makeup light',  icon: '💄', load: 0.35, patience: 6.5, onTime: 5 },
  machine: { name: 'Machine',       icon: '🧵', load: 0.45, patience: 7.0, onTime: 5 },
};

// Residents. `unlock` = second their demands start (ramp, don't spike).
export const RESIDENTS = [
  { id: 'ammi',    name: 'Ammi',       icon: '👩',    appliance: 'fridge',  unlock: 30, line: 'Doodh kharab ho jayega!' },
  { id: 'baby',    name: 'Baby',       icon: '👶',    appliance: 'fan',     unlock: 0,  line: 'Bacha ro raha hai!' },
  { id: 'student', name: 'Student',    icon: '🧑‍🎓', appliance: 'wifi',    unlock: 30, line: 'Exam hai kal!' },
  { id: 'match',   name: 'Match wale', icon: '🏏',    appliance: 'tv',      unlock: 60, line: 'Last over hai!' },
  { id: 'dadi',    name: 'Dadi',       icon: '👵',    appliance: 'dawai',   unlock: 30, line: 'Dawai garam ho jayegi' },
  { id: 'gamer',   name: 'Gamer',      icon: '🎮',    appliance: 'pc',      unlock: 60, line: 'Ranked match hai!' },
  { id: 'dulhan',  name: 'Dulhan',     icon: '👰',    appliance: 'makeup',  unlock: 60, line: 'Baraat aanay wali hai!' },
  { id: 'tailor',  name: 'Tailor',     icon: '✂️',    appliance: 'machine', unlock: 60, line: 'Suit kal dena hai!' },
  { id: 'padosi1', name: 'Padosi',     icon: '🧔',    appliance: 'bulb',    unlock: 0,  line: 'Andhera hi andhera!' },
  { id: 'padosi2', name: 'Padosan',    icon: '🧕',    appliance: 'fan',     unlock: 0,  line: 'Garmi se jaan nikal gayi!' },
  { id: 'chacha',  name: 'Chacha',     icon: '👴',    appliance: 'bulb',    unlock: 0,  line: 'Akhbar kaise parhun?' },
  { id: 'bachay',  name: 'Bachay',     icon: '🧒',    appliance: 'fan',     unlock: 0,  line: 'Neend nahi aa rahi!' },
];

export const TIPS = [
  '201st unit sab se mehngi unit hai: 200 units protected ≈ Rs 2,355, lekin 201 unprotected ≈ Rs 5,811. (Base rate — taxes/adjustments extra.)',
];

// ---------- seeded RNG ----------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailyNumber(now = new Date()) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.floor((today - LAUNCH_DAY) / 86400000) + 1);
}

// Spawn gap shrinks every 15 seconds; last 15s is the final surge.
function spawnGap(t) {
  const gaps = [2.6, 2.3, 2.0, 1.7, 1.35, 0.85];
  return gaps[Math.min(gaps.length - 1, Math.floor(t / 15))];
}

// Same seed -> same house layout and same demand order for everyone.
export function buildSchedule(seed) {
  const rand = mulberry32(Math.imul(seed, 2654435761) ^ 0x9e3779b9);
  const order = RESIDENTS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const houses = order.map((r) => RESIDENTS[r]); // houses[h] = resident living in house h
  const events = [];
  const houseOf = (id) => houses.findIndex((r) => r.id === id);
  let t = 1.2;
  let last = -1;
  while (t < ROUND_SECONDS - 2) {
    const eligible = houses
      .map((r, h) => (r.unlock <= t && h !== last ? h : -1))
      .filter((h) => h >= 0);
    const h = eligible[Math.floor(rand() * eligible.length)];
    events.push({ t, house: h });
    last = h;
    t += spawnGap(t) * (0.8 + rand() * 0.4);
  }
  // Scripted clash at 60s: match TV + baby at the same moment.
  events.push({ t: 60, house: houseOf('match') }, { t: 60.05, house: houseOf('baby') });
  events.sort((a, b) => a.t - b.t);
  return { houses, events };
}

// ---------- game ----------
export function createGame({ seed, daily }) {
  const { houses, events } = buildSchedule(seed);
  const state = {
    seed, daily,
    time: 0,
    battery: 100,
    mood: 100,
    score: 0,
    over: false,
    houses: houses.map((r, i) => ({
      index: i,
      resident: r,
      appliance: APPLIANCES[r.appliance],
      demand: null,       // { patience, max }
      poweredLeft: 0,     // seconds of power left (0 = dark)
      served: 0,
      failed: 0,
    })),
    queue: events.map((e) => ({ ...e })),
  };
  const listeners = {};
  const emit = (type, data) => (listeners[type] || []).forEach((fn) => fn(data));

  function tick(dt) {
    if (state.over) return;
    state.time = Math.min(ROUND_SECONDS, state.time + dt);
    const t = state.time;
    const surge = t >= ROUND_SECONDS - 15 ? 0.85 : 1;

    // spawn demands from the fixed schedule
    while (state.queue.length && state.queue[0].t <= t) {
      const ev = state.queue.shift();
      const h = state.houses[ev.house];
      if (h.demand || h.poweredLeft > 0) {
        // house busy: retry shortly, keeps order deterministic for the seed
        if (ev.t + 1.5 < ROUND_SECONDS - 2) {
          ev.t += 1.5;
          const at = state.queue.findIndex((q) => q.t > ev.t);
          state.queue.splice(at < 0 ? state.queue.length : at, 0, ev);
        }
        continue;
      }
      const max = h.appliance.patience * surge;
      h.demand = { patience: max, max };
      emit('demand', h);
    }

    // drain battery by everything powered
    let load = 0;
    for (const h of state.houses) {
      if (h.poweredLeft > 0) {
        load += h.appliance.load;
        h.poweredLeft -= dt;
        if (h.poweredLeft <= 0) { h.poweredLeft = 0; emit('off', h); }
      }
    }
    if (load > 0) {
      state.battery = Math.max(0, state.battery - load * dt);
      if (state.battery === 0) {
        for (const h of state.houses) if (h.poweredLeft > 0) { h.poweredLeft = 0; emit('off', h); }
        emit('empty');
      }
    }

    // patience runs out -> failure (cheap and funny)
    for (const h of state.houses) {
      if (!h.demand) continue;
      h.demand.patience -= dt;
      if (h.demand.patience <= 0) {
        h.demand = null;
        h.failed++;
        state.mood = Math.max(0, state.mood - 5);
        emit('fail', h);
      }
    }

    if (t >= ROUND_SECONDS) {
      state.over = true;
      emit('end', result());
    }
  }

  // tap house -> power it (if it wants power), or switch it off to save battery
  function tap(index) {
    const h = state.houses[index];
    if (state.over) return 'none';
    if (h.poweredLeft > 0) {
      h.poweredLeft = 0;
      emit('off', h);
      return 'off';
    }
    if (!h.demand) return 'none';
    if (state.battery <= 0) return 'empty';
    const ratio = h.demand.patience / h.demand.max;
    h.demand = null;
    h.served++;
    h.poweredLeft = h.appliance.onTime;
    state.battery = Math.max(0, state.battery - 0.8); // visible dip on tap
    state.score += 100 + Math.round(ratio * 50);
    state.mood = Math.min(100, state.mood + 1);
    emit('power', h);
    return 'power';
  }

  function result() {
    const grid = state.houses.map((h) => {
      if (h.failed === 0) return 'saved';
      if (h.served >= h.failed) return 'struggled';
      return 'dark';
    });
    const batteryLeft = Math.round(state.battery);
    // leftover battery only counts if the mohalla is happy (no reward for doing nothing)
    const final = state.score + Math.round(batteryLeft * 5 * (state.mood / 100) ** 2) + Math.round(state.mood) * 3;
    return {
      score: final,
      batteryLeft,
      mood: Math.round(state.mood),
      saved: grid.filter((g) => g === 'saved').length,
      grid,
      seed: state.seed,
      daily: state.daily,
      tip: TIPS[state.seed % TIPS.length],
    };
  }

  return {
    state,
    tick,
    tap,
    result,
    on(type, fn) { (listeners[type] ||= []).push(fn); },
  };
}

export function shareText(res, link, now = new Date()) {
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const emoji = { saved: '🟩', struggled: '🟨', dark: '⬛' };
  const rows = [];
  for (let i = 0; i < res.grid.length; i += 3) rows.push(res.grid.slice(i, i + 3).map((g) => emoji[g]).join(''));
  return [
    `BIJLI GAYI! ⚡ ${date} — Mohalla #${res.seed}`,
    `Score: ${res.score} | Battery bachi: ${res.batteryLeft}% 🔋`,
    ...rows,
    `Tumhara mohalla bach sakta hai? ${link}`,
  ].join('\n');
}
