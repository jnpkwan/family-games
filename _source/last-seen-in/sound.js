// Everything you hear is made here in code: a sneaky little walking tune, and the effects.
const LOUD = 1.8;      // loud enough for a living room with everybody talking; the limiter keeps it from cracking
let ctx, out, muted = false, timer, step = 0, next = 0;
// Always on when somebody opens the game. Turned off, it stays off in this tab, so a refresh doesn't wake the room.
try { muted = sessionStorage.getItem('last-seen-in-muted') === '1'; } catch { /* no storage */ }

/** quiet = no music, only the effects: that's a phone. */
function start(quiet) {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }      // an iPhone says 'interrupted' after a call or a lock
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 8; lim.connect(ctx.destination);
  out = ctx.createGain(); out.gain.value = muted ? 0 : LOUD; out.connect(lim);
  ctx.onstatechange = () => document.dispatchEvent(new Event('soundstate'));
  next = ctx.currentTime + .1; if (!quiet) timer = setInterval(tune, 60);
}
function tone(f, t, len, { type = 'triangle', vol = .2, to } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function hiss(t, len, vol, f0, f1 = f0) {
  const n = Math.ceil(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t);
}
const hz = n => 440 * 2 ** ((n - 69) / 12);
// Each country has a scale, a pace and an instrument; the melody is made up from those on the spot, so no real tune is ever played.
const SCALES = {
  home: [[0, 2, 3, 5, 7, 8, 10], 50, 'square', 1], japan: [[0, 1, 5, 7, 8], 52, 'triangle', .8], penta: [[0, 2, 4, 7, 9], 50, 'triangle', .95], gong: [[0, 1, 3, 7, 8], 48, 'sine', .75],
  raga: [[0, 1, 4, 5, 7, 8, 11], 50, 'sawtooth', 1.1], desert: [[0, 1, 4, 5, 7, 8, 10], 50, 'sawtooth', 1], flamenco: [[0, 1, 4, 5, 7, 8, 10], 52, 'triangle', 1.3], fiesta: [[0, 2, 4, 5, 7, 9, 11], 48, 'triangle', 1.25],
  waltz: [[0, 2, 4, 5, 7, 9, 11], 48, 'sine', 1], taverna: [[0, 1, 4, 5, 7, 8, 10], 50, 'triangle', 1.15], march: [[0, 2, 4, 7, 9], 50, 'square', 1.05], jazz: [[0, 3, 5, 6, 7, 10], 48, 'square', .95],
  andes: [[0, 3, 5, 7, 10], 50, 'sine', .95], surf: [[0, 2, 4, 7, 9], 50, 'triangle', .9], drums: [[0, 3, 5, 7, 10], 45, 'triangle', 1.3],
};
let mood = SCALES.home, moodKey = 'home', phrase = [], risk = 0;
function compose(seed) {
  let x = 7; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296), n = mood[0].length;
  let at = n; phrase = Array.from({ length: 32 }, (_, i) => { if (rnd() < (i % 4 ? .52 : .12)) return null; at = Math.max(n - 2, Math.min(2 * n + 2, at + Math.floor(rnd() * 5) - 2)); return at; });
}
compose('home');
/** Change the music to suit a place, and speed it up as time runs out (danger 0, 1 or 2). */
export function setMood(key, seed, danger = 0) {
  risk = danger;
  if (moodKey === key + seed) return;
  moodKey = key + seed; mood = SCALES[key] || SCALES.home; step = 0; compose(seed);
}
const note = (i, up = 0) => { const s = mood[0]; return hz(mood[1] + 12 * up + s[((i % s.length) + s.length) % s.length] + 12 * Math.floor(i / s.length)); };
function tune() {
  if (!ctx || muted || document.hidden) { if (ctx) next = Math.max(next, ctx.currentTime + .1); return; }
  while (next < ctx.currentTime + .2) {
    const beat = .21 / mood[3] / [1, 1.12, 1.32][risk], three = mood === SCALES.waltz, i = step % 32, soft = { square: .016, sawtooth: .014, sine: .06, triangle: .05 }[mood[2]];
    if (three ? step % 6 === 0 : step % 4 === 0) tone(note([0, 4, 3, 4][Math.floor(step / 8) % 4]) / 2, next, .3, { vol: .15 });
    if (three ? step % 6 === 2 || step % 6 === 4 : step % 4 === 2) hiss(next, .05, .03, 6000);
    if (mood === SCALES.drums || mood === SCALES.fiesta) if (step % 8 === 3 || step % 8 === 6) tone(170, next, .12, { type: 'sine', vol: .14, to: 90 });
    if (phrase[i] != null && Math.floor(step / 32) % 4 !== 3) tone(note(phrase[i]), next, mood[2] === 'sine' ? .6 : .34, { type: mood[2], vol: soft });
    if (risk === 2 && step % 8 < 2) tone(step % 8 ? 48 : 58, next, .16, { type: 'sine', vol: .5, to: 36 });      // heartbeat
    next += beat; step++;
  }
}
let heard = -1e9;
const play = f => (...a) => { if (ctx && !muted && ctx.state !== 'interrupted') { heard = performance.now(); f(ctx.currentTime + .01, ...a); } };
const touch = play(t => { tone(520, t, .07, { type: 'sine', vol: .13, to: 380 }); hiss(t, .02, .04, 2200); });
export const sfx = {
  /** A plain tap, unless that same tap already made a sound of its own. */
  touch() { if (performance.now() - heard > 80) touch(); },
  key: play(t => tone(880 + Math.random() * 260, t, .045, { vol: .08, to: 700 })),
  step: play(t => { tone(523, t, .14, { vol: .18 }); tone(784, t + .09, .28, { vol: .18 }); }),
  oops: play(t => { tone(294, t, .13, { vol: .18 }); tone(233, t + .12, .24, { vol: .18 }); }),
  welcome: play(t => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .075, .4, { vol: .17 }))),
  arrive: play(t => { hiss(t, .5, .035, 900, 3200); tone(587, t + .12, .5, { type: 'sine', vol: .06 }); tone(880, t + .2, .7, { type: 'sine', vol: .05 }); }),
  // A voice made of little chirps: v is [pitch, wobble, sound, milliseconds per word], n is how many words.
  babble: play((t, v, n) => { for (let i = 0; i < Math.min(n, 60); i++) { const f = v[0] * (1 + (Math.random() - .5) * .35 * v[1]); tone(f, t + i * v[3] / 1000, Math.min(.16, v[3] / 1000 * .85), { type: v[2], vol: v[2] === 'sine' ? .2 : v[2] === 'triangle' ? .15 : .05, to: f * (i % 3 ? 1.12 : .8) }); } }),
  tick: play((t, hot) => tone(hot ? 1400 : 950, t, .05, { type: 'square', vol: hot ? .09 : .05 })),
  bang: play(t => { tone(150, t, .09, { type: 'square', vol: .13, to: 70 }); hiss(t, .05, .16, 1200); }),
  coo: play(t => { tone(330, t, .16, { type: 'sine', to: 420, vol: .16 }); tone(400, t + .18, .3, { type: 'sine', to: 300, vol: .16 }); }),
  jet: play(t => hiss(t, 2.4, .22, 300, 1800)),
  stamp: play(t => { tone(120, t, .16, { vol: .5, to: 50 }); hiss(t, .06, .2, 900); }),
  alarm: play(t => [0, .22, .44].forEach(d => tone(740, t + d, .17, { type: 'square', vol: .06, to: 520 }))),
  giggle: play(t => [0, .09, .18, .3].forEach((d, i) => tone(620 - i * 60, t + d, .1, { type: 'triangle', vol: .14, to: 860 - i * 70 }))),
  thunk: play(t => { tone(90, t, .25, { type: 'sine', vol: .7, to: 40 }); hiss(t, .09, .3, 700); }),
  chime: play(t => [76, 72, 67, 72].forEach((n, i) => tone(hz(n), t + i * .3, .9, { type: 'sine', vol: .2 }))),
  sting: play(t => [50, 56, 62, 68].forEach((n, i) => tone(hz(n), t + i * .09, .7, { type: 'sawtooth', vol: .07 }))),
  win: play(t => [62, 66, 69, 74, 69, 74, 78].forEach((n, i) => tone(hz(n), t + i * .11, .4, { vol: .2 }))),
  lose: play(t => [57, 56, 55, 50].forEach((n, i) => tone(hz(n), t + i * .24, .4, { vol: .2 }))),
};
export const music = { wake: start, asleep: () => !ctx || ctx.state !== 'running' };
export const isMuted = () => muted;
export function setMuted(v) { muted = v; if (out) out.gain.value = v ? 0 : LOUD; try { sessionStorage.setItem('last-seen-in-muted', v ? '1' : '0'); } catch { /* no storage */ } }
