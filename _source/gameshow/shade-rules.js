// Shade's boards: a race to find GOAL odd tiles, a bit harder every time, but never so hard that nobody could see it.
// The one place that makes them. Shade's own page gets this from build-home.mjs, the shared room through quick-rules.js.
export const GOAL = 30;
export const LONGEST = 180; // seconds. Whoever isn't done by then is ranked by how far they got
export const STUCK = 10; // seconds on one board before the odd tile slowly gives itself away. The lost time is the penalty
export const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (t) => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
// Every ten boards hold the same ten kinds, in a new order each time. So every race is different, and equally hard.
const TEN = ['shade', 'shade', 'shade', 'shape', 'shape', 'size', 'size', 'tilt', 'move', 'fade'], CALM = { move: 'shape', fade: 'size' }; // CALM = for people who asked for less motion
export const KINDS = { shade: 'Different shade', shape: 'Different shape', size: 'Different size', tilt: 'One is crooked', move: 'One is moving', fade: 'One is fading' };
const oklab = (h, s, l) => {
  const a = s * Math.min(l, 100 - l) / 1e4, [r, g, b] = [0, 8, 4].map((n) => { const k = (n + h / 30) % 12, c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
  const x = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), y = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), z = Math.cbrt(.0883 * r + .2817 * g + .63 * b);
  return [.2105 * x + .7936 * y - .0041 * z, 1.978 * x - 2.4286 * y + .4506 * z, .0259 * x + .7828 * y - .8087 * z];
};
// The same step in hsl is easy to see in blue and next to nothing in yellow. So the step is measured the way eyes see it: equally big in every color.
// Gives the lightness of the odd tile, `far` away from l, lighter (up = 1) or darker (-1).
function oddLight(h, s, l, up, far) {
  const from = oklab(h, s, l); let lo = 0, hi = up > 0 ? 100 - l : l;
  for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2, to = oklab(h, s, l + up * m); if (100 * Math.hypot(...from.map((v, j) => v - to[j])) < far) lo = m; else hi = m; }
  return l + up * hi;
}
// The board after n tiles. A race has one seed: everybody gets the same boards, but the odd tile sits somewhere else on every phone.
// It differs in lightness, never in color alone, so color-blind players have the same chance.
export function board(seed, n, me, still) {
  const ease = (from, to, q) => to + (from - to) * Math.pow(q, n), ten = [...TEN], b = rng(seed + Math.floor(n / 10) * 7919); for (let i = 9; i > 0; i--) { const j = Math.floor(b() * (i + 1)); [ten[i], ten[j]] = [ten[j], ten[i]]; }
  const c = rng(seed ^ 0x5EED); let hue = c() * 360; for (let i = 0; i < n; i++) hue += 70 + c() * 190; hue = Math.round(hue % 360); // never close to the color before
  const r = rng(seed + n * 104729), kind = (still && CALM[ten[n % 10]]) || ten[n % 10], side = Math.min(7, 2 + Math.floor(Math.sqrt(n * .9))), l = 44 + r() * 12, sat = Math.round(55 + r() * 25), up = r() < .5 ? -1 : 1, k = r();
  const T = { side, kind, odd: Math.floor(rng((seed ^ hash(me)) + n * 15485863)() * side * side), hue, sat, l, round: 10 + k * 16 };
  if (kind === 'shade') T.other = oddLight(hue, sat, l, up, ease(21, 4.5, .88));
  if (kind === 'shape') { const d = ease(28, 15, .92); if (up < 0) T.round = d + k * 6; T.corner = T.round + up * d; } // rounder or sharper than the rest
  if (kind === 'size') T.scale = 1 - ease(.3, .13, .92);
  if (kind === 'tilt') { T.round = 8 + k * 8; T.turn = up * ease(18, 7, .92); }
  if (kind === 'move') T.way = ease(12, 5, .93);
  if (kind === 'fade') T.low = ease(.25, .55, .93);
  return T;
}
export const tiles = (T, tag = 'i') => Array.from({ length: T.side * T.side }, (_, i) => {
  const o = i === T.odd, k = o ? T.kind : '';
  return `<${tag} data-i="${i}" class="${k === 'move' ? 'mv' : k === 'fade' ? 'fd' : ''}" style="background:hsl(${T.hue},${T.sat}%,${(k === 'shade' ? T.other : T.l).toFixed(1)}%);border-radius:${(k === 'shape' ? T.corner : T.round).toFixed(1)}%;${k === 'size' ? `transform:scale(${T.scale.toFixed(3)});` : k === 'tilt' ? `transform:rotate(${T.turn.toFixed(1)}deg);` : k === 'move' ? `--a:${T.way.toFixed(1)}%;` : k === 'fade' ? `--low:${T.low.toFixed(2)};` : ''}"></${tag}>`;
}).join('');
// A time, the way a stopwatch shows it: 48.2, or 1:04.6.
export const clocked = (s) => { const t = Math.round(s * 10) / 10; return t < 60 ? t.toFixed(1) : `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`; };
export const timed = (s) => `${clocked(s)}${s < 59.95 ? ' s' : ''}`; // with its unit, for among other numbers
