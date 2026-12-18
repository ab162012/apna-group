// Tiny WebAudio blips — no files to load.
let ctx = null;
let muted = localStorage.getItem('bijli-muted') === '1';

export const isMuted = () => muted;
export function setMuted(m) { muted = m; localStorage.setItem('bijli-muted', m ? '1' : '0'); }

function tone(freq, dur, { type = 'square', vol = 0.08, to = null, delay = 0 } = {}) {
  if (muted || !ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  unlock() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  },
  tick() { tone(1200, 0.06, { vol: 0.07 }); },
  off() { tone(500, 0.08, { type: 'triangle', vol: 0.06 }); },
  pop() { tone(660, 0.07, { type: 'triangle', vol: 0.05 }); },
  fail() { tone(180, 0.25, { type: 'sawtooth', vol: 0.06, to: 90 }); },
  powerDown() { tone(440, 0.9, { type: 'sawtooth', vol: 0.07, to: 40 }); },
  powerUp() {
    tone(220, 0.5, { type: 'triangle', vol: 0.08, to: 880 });
    tone(880, 0.25, { type: 'square', vol: 0.05, delay: 0.5 });
    tone(1320, 0.35, { type: 'square', vol: 0.05, delay: 0.65 });
  },
};
