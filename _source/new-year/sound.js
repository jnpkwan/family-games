// Phone sound, made in code (no files, no recordings). Browsers keep it off until the first tap.
// Nothing here may ever stop a game: if sound isn't available, every call does nothing.
// It's always on when the page opens. The speaker turns it off for this visit.
import { playAlong } from '../small/band.js';
let muted = false, ctx = null, out = null, hiss = null; const last = {}, LOUD = 1.5;
let song = null, hold = 0;      // song = what the music asks (see band), hold = the music waits until then, for a tune of its own

function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = muted ? 0 : LOUD; out.connect(lim);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const m = ctx.createGain(); m.gain.value = .6; m.connect(out); playAlong(ctx, m, () => (song ? song().tune : 'party'), () => (muted || !song || ctx.currentTime < hold ? 0 : song().level));
    }
    if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch { ctx = null; }
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, unlock, true));
// Quiet when the phone is locked or the player looks at something else.
document.addEventListener('visibilitychange', () => { try { if (ctx && document.hidden) ctx.suspend(); else if (ctx) ctx.resume().catch(() => {}); } catch { /* fine */ } });

// One note: rises fast, fades out. to = where the pitch slides.
function note(f, at, len, g = .3, type = 'sine', to = 0, cut = 0) {
  const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  let end = o; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); end = l; }
  end.connect(a); a.connect(out); o.start(t); o.stop(t + len + .05);
}
// A puff of noise through a filter: whooshes, drums, bells, cymbals.
function puff(at, len, g, type, f, to = 0, q = 1, soft = 0) {
  const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(), t = ctx.currentTime + at;
  s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (soft || .005)); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(l); l.connect(a); a.connect(out); s.start(t, Math.random()); s.stop(t + len + .05);
}
const SCALE = [523, 587, 659, 784, 880, 988, 1047];
const jingle = (at, g = .12) => { [4100, 5300, 6700].forEach((f) => note(f * (1 + Math.random() * .02), at, .16, g * .3)); puff(at, .09, g, 'highpass', 6500); };
// Auld Lang Syne, an old tune anyone may use, played like a music box: [note, beats].
const tune = (notes, beat, at = 0) => { let t = at; notes.forEach(([f, n]) => { if (f) { note(f, t, Math.max(.3, n * beat * 1.6), .2, 'triangle'); note(f * 2, t, .35, .07); } t += n * beat; }); return t; };
const C = 523, D = 587, F = 698, G = 784, A = 880, C2 = 1047, D2 = 1175;
const kinds = {
  tap: () => note(520, 0, .09, .16, 'sine', 760),
  beep: () => note(660, 0, .18, .3, 'triangle'),
  go: () => { note(1320, 0, .45, .3, 'triangle'); note(990, 0, .45, .18, 'triangle'); jingle(.05); jingle(.18); },
  tick: () => note(1150, 0, .06, .16, 'square', 900, 3000),
  time: () => { note(784, 0, .4, .25, 'triangle'); note(523, .2, .6, .25, 'triangle'); jingle(0, .1); },
  bad: () => { note(233, 0, .22, .2, 'sawtooth', 150, 900); note(175, .06, .26, .22, 'triangle', 110); },
  stop: () => { note(180, 0, .16, .5, 'sine', 70); note(740, 0, .2, .2, 'triangle'); },
  next: (n = 0) => { const f = SCALE[n % 7] * (n > 13 ? 2 : n > 6 ? 1.5 : 1); note(f, 0, .2, .22, 'triangle'); note(f * 1.5, .06, .24, .16, 'triangle'); },
  right: () => { [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .08, .35, .2, 'triangle')); jingle(.26); jingle(.38); },
  sparkle: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => note(f, i * .06, .3, .11)),
  // A bottle opening: the pop, the cap landing, and the fizz.
  pop: (n = 0) => { note(420, 0, .07, .5, 'sine', 1500); puff(0, .05, .3, 'highpass', 2500); puff(.05, .75, .16, 'highpass', 5200, 8500, .7, .03); for (let i = 0; i < 6; i++) note(1500 + Math.random() * 1900, .12 + i * .07 + Math.random() * .04, .05, .05); note(SCALE[n % 7], .05, .3, .16, 'triangle'); note(SCALE[(n + 2) % 7], .14, .34, .14, 'triangle'); },
  best: () => { [[523, 0], [659, .1], [784, .2], [1047, .3]].forEach(([f, t]) => note(f, t, .4, .22, 'triangle')); [1047, 1319, 1568].forEach((f) => note(f, .48, .9, .13, 'triangle')); for (let i = 0; i < 8; i++) jingle(.45 + i * .11, .1); },
  // A rocket going up, and the paper horns every New Year has.
  launch: () => { note(520, 0, .85, .16, 'sine', 2600); puff(0, .85, .12, 'bandpass', 1200, 5200, 2, .1); note(120, .9, .4, .5, 'sine', 40); puff(.9, .5, .22, 'lowpass', 900, 200); for (let i = 0; i < 7; i++) puff(1.05 + Math.random() * .5, .06, .07, 'highpass', 5000); },
  horn: () => [[0, .16], [.22, .16], [.44, .5]].forEach(([t, n]) => { note(311, t, n, .16, 'sawtooth', 0, 1500); note(392, t, n, .1, 'sawtooth', 0, 1500); }),
  boom: () => { note(120, 0, .35, .5, 'sine', 40); puff(0, .5, .22, 'lowpass', 900, 200); for (let i = 0; i < 7; i++) puff(.18 + Math.random() * .5, .06, .07, 'highpass', 5000); },
  auld: () => { const end = tune([[C, 1], [F, 1.5], [F, .5], [F, 1], [A, 1], [G, 1.5], [F, .5], [G, 1], [A, 1], [F, 1.5], [F, .5], [A, 1], [C2, 1], [D2, 3], [D2, 1], [C2, 1.5], [A, .5], [A, 1], [F, 1], [G, 1.5], [F, .5], [G, 1], [A, 1], [F, 1.5], [D, .5], [D, 1], [C, 1], [F, 3]], .3); jingle(end); }
};
const HOLD = { auld: 12.5, best: 2 };
const run = (name, x) => { const t = ctx.currentTime; if (t - (last[name] === undefined ? -1 : last[name]) < .045) return; last[name] = t; if (HOLD[name]) hold = t + HOLD[name]; kinds[name](x); };
export const sfx = {
  /** Background music. ask() is called all the time and says { tune, level }. */
  band(ask) { song = ask; },
  play(name, x) {
    try {
      if (muted || !ctx || !kinds[name] || document.hidden) return;
      if (ctx.state === 'running') { run(name, x); return; }
      // The very first tap: sound is only just waking up, so give it a moment.
      const asked = Date.now(), p = ctx.resume(); if (p && p.then) p.then(() => { try { if (!muted && ctx.state === 'running' && Date.now() - asked < 600) run(name, x); } catch { /* fine */ } }, () => {});
    } catch { /* never stop the game */ }
  },
  buzz(ms) { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch { /* fine */ } },
  get muted() { return muted; },
  mute(m) { muted = m; try { if (out) out.gain.setTargetAtTime(m ? 0 : LOUD, ctx.currentTime, .02); } catch { /* fine */ } }
};
