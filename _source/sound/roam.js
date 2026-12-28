// Flight's music: one sneaky walk on a double bass that follows the thief around the world, while every country lends it a scale, an instrument and a drum.
// The melody is made up on the spot from the name of the place, so a city always sounds like itself and no real tune is ever played.
// loud = measured, so every country comes out equally loud. scale, key (as on a piano), bpm in eighths, lead and comp = instruments, drums = [name, one sign for each eighth, how loud], three = in three, drone = a note that never lets go.
const MOODS = {
  home: { loud: 1.1, scale: [0, 2, 3, 5, 7, 8, 10], key: 50, bpm: 280, lead: 'mute', comp: 'vibes', drums: [['brush', 'o.X.o.Xo', .1], ['snap', '..x...x.', .16]] },
  japan: { loud: 1.25, scale: [0, 1, 5, 7, 8], key: 52, bpm: 228, lead: 'koto', comp: 'panflute', drums: [['tock', 'x.....o.', .2], ['toml', 'x.......', .14]] },
  penta: { loud: 1.1, scale: [0, 2, 4, 7, 9], key: 50, bpm: 270, lead: 'flute', comp: 'koto', drums: [['block', 'x..x..o.', .16], ['tri', 'x...............', .05]] },
  gong: { loud: 1.45, scale: [0, 1, 3, 7, 8], key: 48, bpm: 214, lead: 'gong', comp: 'kalimba', drums: [['congal', 'x..o..x.', .16], ['shaker', 'o.o.o.o.', .07]] },
  raga: { loud: 1, scale: [0, 1, 4, 5, 7, 8, 11], key: 50, bpm: 314, lead: 'sitar', comp: 'harp', drone: true, drums: [['conga', 'x.ox.xo.', .15], ['congal', 'x...x..o', .18]] },
  desert: { loud: 1.1, scale: [0, 1, 4, 5, 7, 8, 10], key: 50, bpm: 286, lead: 'oud', comp: 'oud', drone: true, drums: [['congal', 'x...x...', .2], ['slap', '.xx..x.o', .13], ['tamb', 'o.o.o.o.', .06]] },
  flamenco: { loud: 1, scale: [0, 1, 4, 5, 7, 8, 10], key: 52, bpm: 372, lead: 'nylon', comp: 'nylon', drums: [['clap', '..x.x.xo', .1], ['cast', 'x..xx.x.', .14]] },
  fiesta: { loud: 1.1, scale: [0, 2, 4, 5, 7, 9, 11], key: 48, bpm: 357, lead: 'trumpet', comp: 'nylon', drums: [['shaker', 'xoxoxoxo', .1], ['conga', '...x..xx', .14], ['block', 'x..x..x.', .12]] },
  waltz: { loud: 1.75, scale: [0, 2, 4, 5, 7, 9, 11], key: 48, bpm: 286, lead: 'accordion', comp: 'harp', three: true, drums: [['brush', '..x.x.', .08], ['tri', 'x...........', .05]] },
  taverna: { loud: 1.07, scale: [0, 1, 4, 5, 7, 8, 10], key: 50, bpm: 328, lead: 'bouz', comp: 'bouz', drums: [['tamb', 'x..x..x.', .1], ['congal', 'x..x..x.', .15]] },
  march: { loud: 1, scale: [0, 2, 4, 7, 9], key: 50, bpm: 300, lead: 'clarinet', comp: 'banjo', drums: [['field', 'x.oox.xo', .1], ['boom', 'x...x...', .16]] },
  jazz: { loud: 1, scale: [0, 3, 5, 6, 7, 10], key: 48, bpm: 276, lead: 'clarinet', comp: 'ep', drums: [['ride', 'x.xox.xo', .07], ['snap', '..x...x.', .16]] },
  andes: { loud: 1.05, scale: [0, 3, 5, 7, 10], key: 50, bpm: 272, lead: 'panflute', comp: 'uke', drums: [['toml', 'x..x....', .2], ['shaker', 'x.ox.ox.', .08]] },
  surf: { loud: 1.4, scale: [0, 2, 4, 7, 9], key: 50, bpm: 257, lead: 'pan', comp: 'uke', drums: [['shaker', 'x.o.x.o.', .08], ['conga', '...x..x.', .14]] },
  drums: { loud: 0.95, scale: [0, 3, 5, 7, 10], key: 45, bpm: 372, lead: 'kalimba', comp: 'marimba', drums: [['conga', 'x.xx.xx.', .15], ['congal', 'x..x..x.', .18], ['shaker', 'xoxoxoxo', .08]] },
};
const FEEL = { accordion: .1, trumpet: .11, mute: .13, clarinet: .2, flute: .17, panflute: .19, gong: .2, sitar: .3, oud: .3, koto: .29, bouz: .26, nylon: .28, pan: .24, kalimba: .3 };
// A phrase of four bars: the family call, turned to this scale, then an answer, the call again, and a way home. The place decides the notes in between.
function phrase(M, seed) {
  let x = 7; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0; const roll = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296), N = M.scale.length, w = M.three ? 6 : 8, fifth = Math.max(1, M.scale.indexOf(7) < 0 ? 3 : M.scale.indexOf(7));
  const bar = (from, to) => { const L = Array(w).fill(null); let at = from; for (let i = 0; i < w; i++) if (!i || roll() < (i % 2 ? .3 : .72)) { L[i] = at; at = Math.max(N - 2, Math.min(2 * N + 1, at + (roll() < .5 ? -1 : 1) * (roll() < .75 ? 1 : 2))); } if (to !== undefined) { L[w - 2] = to; L[w - 1] = null; } return L; };
  const call = M.three ? [N, null, N + fifth, null, N + 2, null] : [N, null, N + fifth, null, N + 2, null, N + fifth + 1, null], top = Array(w).fill(null); top[0] = 2 * N; const ask = bar(2 * N - 1), way = bar(N + 3, N), mid = bar(N + fifth, N + 1);
  return [call, top, ask, mid, call, bar(2 * N, N + fifth), ask, way].flat();
}
let made = '', line = [];
const degree = (M, i) => { const n = M.scale.length; return M.key + M.scale[((i % n) + n) % n] + 12 * Math.floor(i / n); };
export const roamStep = (mood, risk) => 60 / ((MOODS[mood] || MOODS.home).bpm * [1, 1.12, 1.3][risk]);

/** One eighth, number n, at time t. mood = one of the names above, seed = the place, risk = 0, 1 or 2 as time runs out. */
export function playRoam(D, mood, seed, risk, n, t) {
  const M = MOODS[mood] || MOODS.home, w = M.three ? 6 : 8, s = n % w, bar = Math.floor(n / w), len = roamStep(mood, risk), late = t + (s % 2 && !M.three ? len * .16 : 0) + Math.random() * .006, soft = (.92 + Math.random() * .16) * M.loud; if (made !== mood + seed) { made = mood + seed; line = phrase(M, seed); }
  if (s === 0) D.room(1.6, .6); const root = [0, 0, 3, 4][bar % 4] % M.scale.length, fifth = Math.max(2, M.scale.indexOf(7)), sing = bar % 24 < 16;
  // The walk: heel, toe, heel, and a step that leads on.
  const step = M.three ? { 0: root } : { 0: root, 2: root + fifth, 4: root + 2, 6: root + 1 }; if (step[s] !== undefined) { let m = degree(M, step[s]) - 12; while (m > 50) m -= 12; while (m < 33) m += 12; D.hit(D.strip('rb', 1, 0, .06), 'bass', m, late, .17 * soft, { len: len * 1.7 }); }
  if (M.three ? s === 2 || s === 4 : s === 2 || s === 5) [root + 2, root + fifth].forEach((k, i) => { let m = degree(M, k) + 12; while (m > 71) m -= 12; D.hit(D.strip('rc', 1, -.4, .22), M.comp, m, late + i * .012, .1 * (FEEL[M.comp] || .28) / .28 * soft, { len: len * 1.4 }); });
  if (M.drone && s === 0 && bar % 2 === 0) D.hit(D.strip('rd', 1, .2, .4), 'strings', M.key, late, .04, { len: len * w * 2, fade: .3 });
  M.drums.forEach(([d, pat, v], i) => { const c = pat[n % pat.length]; if (c !== '.') D.hit(D.strip(`r${d}`, 1, i % 2 ? -.3 : .35, .16), d, 0, late, v * { X: 1, x: .75, o: .42 }[c] * soft); });
  const k = line[n % line.length]; if (sing && k !== null && k !== undefined) { let hold = 1; while (hold < 5 && line[(n + hold) % line.length] === null) hold++; D.hit(D.strip('rl', 1, .1, .3), M.lead, degree(M, k) + (M.key < 48 ? 12 : 0), late, .85 * (FEEL[M.lead] || .25) * soft, { len: len * hold * .92 }); }
  if (risk === 2 && s % 4 < 2 && n % 2 === 0) D.hit(D.strip('rh', 1, 0, 0), 'thud', 0, t, .3); if (risk && s % 2 === 0) D.hit(D.strip('rt', 1, .5, .1), s % 4 ? 'tock' : 'tick', 0, t, risk === 2 ? .16 : .09);
}
export const MOOD_NAMES = Object.keys(MOODS);
