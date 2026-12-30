// Flight's music: one sneaky little walking tune that follows the thief around the world. Every country lends it a scale, a pace and a sound.
// The melody is made up on the spot from the name of the place, so a city always sounds like itself and no real tune is ever played.
// Picked over a fuller band on 30 December 2026: keep it plain, and without an echo.
// loud = measured, so every country comes out about equally loud. scale, key (as on a piano), wave, pace, three = in three, drum = a hand drum on the offbeat.
const MOODS = {
  home: { loud: 1.90, scale: [0, 2, 3, 5, 7, 8, 10], key: 50, wave: 'square', pace: 1 },
  japan: { loud: 1.93, scale: [0, 1, 5, 7, 8], key: 52, wave: 'triangle', pace: .8 },
  penta: { loud: 1.78, scale: [0, 2, 4, 7, 9], key: 50, wave: 'triangle', pace: .95 },
  gong: { loud: 1.49, scale: [0, 1, 3, 7, 8], key: 48, wave: 'sine', pace: .75 },
  raga: { loud: 1.68, scale: [0, 1, 4, 5, 7, 8, 11], key: 50, wave: 'sawtooth', pace: 1.1 },
  desert: { loud: 1.74, scale: [0, 1, 4, 5, 7, 8, 10], key: 50, wave: 'sawtooth', pace: 1 },
  flamenco: { loud: 1.66, scale: [0, 1, 4, 5, 7, 8, 10], key: 52, wave: 'triangle', pace: 1.3 },
  fiesta: { loud: 1.44, scale: [0, 2, 4, 5, 7, 9, 11], key: 48, wave: 'triangle', pace: 1.25, drum: true },
  waltz: { loud: 1.60, scale: [0, 2, 4, 5, 7, 9, 11], key: 48, wave: 'sine', pace: 1, three: true },
  taverna: { loud: 1.70, scale: [0, 1, 4, 5, 7, 8, 10], key: 50, wave: 'triangle', pace: 1.15 },
  march: { loud: 1.86, scale: [0, 2, 4, 7, 9], key: 50, wave: 'square', pace: 1.05 },
  jazz: { loud: 1.97, scale: [0, 3, 5, 6, 7, 10], key: 48, wave: 'square', pace: .95 },
  andes: { loud: 1.46, scale: [0, 3, 5, 7, 10], key: 50, wave: 'sine', pace: .95 },
  surf: { loud: 1.80, scale: [0, 2, 4, 7, 9], key: 50, wave: 'triangle', pace: .9 },
  drums: { loud: 1.46, scale: [0, 3, 5, 7, 10], key: 45, wave: 'triangle', pace: 1.3, drum: true },
};
const SOFT = { square: .016, sawtooth: .014, sine: .06, triangle: .05 };      // a bright wave sounds louder, so it plays softer
function phrase(M, seed) {
  let x = 7; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  const roll = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296), n = M.scale.length; let at = n;
  return Array.from({ length: 32 }, (_, i) => { if (roll() < (i % 4 ? .52 : .12)) return null; at = Math.max(n - 2, Math.min(2 * n + 2, at + Math.floor(roll() * 5) - 2)); return at; });
}
let made = '', line = [], from = 0, dust;
const degree = (M, i) => { const n = M.scale.length; return M.key + M.scale[((i % n) + n) % n] + 12 * Math.floor(i / n); };
export const tuneStep = (mood, risk) => .21 / (MOODS[mood] || MOODS.home).pace / [1, 1.12, 1.32][risk];

function tone(D, f, t, len, vol, wave = 'triangle', to) {
  const o = D.ctx.createOscillator(), g = D.ctx.createGain(); o.type = wave; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g); g.connect(D.strip('tune', 1, 0, 0)); o.onended = () => g.disconnect(); o.start(t); o.stop(t + len + .02);
}
function hiss(D, t, len, vol) {
  if (!dust || dust.sampleRate !== D.ctx.sampleRate) { dust = D.ctx.createBuffer(1, D.ctx.sampleRate, D.ctx.sampleRate); const d = dust.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = D.ctx.createBufferSource(), f = D.ctx.createBiquadFilter(), g = D.ctx.createGain(); s.buffer = dust; f.type = 'bandpass'; f.frequency.value = 6000;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f); f.connect(g); g.connect(D.strip('tune', 1, 0, 0)); s.onended = () => g.disconnect(); s.start(t, Math.random() * .9, len + .02);
}

/** One step, number n, at time t. mood = one of the names above, seed = the place, risk = 0, 1 or 2 as time runs out. */
export function playTune(D, mood, seed, risk, n, t) {
  const M = MOODS[mood] || MOODS.home; if (made !== mood + seed || n < from) { made = mood + seed; line = phrase(M, seed); from = n; }      // a new place starts its tune from the top
  const s = n - from, v = M.loud, bass = M.three ? s % 6 === 0 : s % 4 === 0, tap = M.three ? s % 6 === 2 || s % 6 === 4 : s % 4 === 2;
  if (bass) tone(D, D.HZ(degree(M, [0, 4, 3, 4][Math.floor(s / 8) % 4])) / 2, t, .3, .15 * v);
  if (tap) hiss(D, t, .05, .03 * v);
  if (M.drum && (s % 8 === 3 || s % 8 === 6)) tone(D, 170, t, .12, .14 * v, 'sine', 90);
  const k = line[s % 32]; if (k !== null && Math.floor(s / 32) % 4 !== 3) tone(D, D.HZ(degree(M, k)), t, M.wave === 'sine' ? .6 : .34, SOFT[M.wave] * v, M.wave);
  if (risk === 2 && s % 8 < 2) tone(D, s % 8 ? 48 : 58, t, .16, .5, 'sine', 36);      // a heartbeat
}
