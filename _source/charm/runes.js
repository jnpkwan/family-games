// The six shapes of Charm, and how a phone tells which one somebody drew in the air. No page in here, so the tests can draw with made-up hands.
// A shape is a line of points, y goes down. It may be drawn from either end, a closed one from any point, leaning a little, wide or narrow.
// How well it was drawn is the steady hand of this game: score 0 to 1, where FINE is enough for a spell and GREAT throws one back.
const TAU = Math.PI * 2, N = 40, LEAN = 24 * Math.PI / 180;
export const FINE = .42, GREAT = .84, MAY = 4;
const P = (...a) => a.reduce((L, v, i) => (i % 2 ? L[L.length - 1].push(v) : L.push([v]), L), []);
const arc = (from, to, r = () => 1, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = from + (to - from) * k, q = r(k); return [Math.cos(a) * q, Math.sin(a) * q]; });
const star = P(...[0, 1, 2, 3, 4, 5].flatMap((i) => { const a = -TAU / 4 + i * TAU * 2 / 5; return [Math.cos(a), Math.sin(a)]; }));
// The name says what it does to whoever gets hit. A duel uses the first four (MAY), the others are there for later. how = what the phone says when it keeps going wrong.
export const RUNES = [
  { id: 'bubble', name: 'Bubble', how: 'One round circle, and close it', power: 1, closed: true, line: arc(-TAU / 4, TAU * .75) },
  { id: 'flip', name: 'Flip', how: 'Like a Z: across, down the slope, across', power: 1, line: P(-.8, -.8, .8, -.8, -.8, .8, .8, .8) },
  { id: 'panda', name: 'Panda', how: 'Like a V: down and up, with a sharp corner', power: 1, line: P(-.8, -.85, 0, .85, .8, -.85) },
  { id: 'tiny', name: 'Shrink', how: 'A triangle: three straight sides, and close it', power: 2, closed: true, line: P(0, -.95, .98, .75, -.98, .75, 0, -.95) },
  { id: 'spin', name: 'Spin', power: 2, line: arc(0, TAU * 2.1, (k) => .12 + .88 * k, 110) },
  { id: 'shrink', name: 'Star', power: 3, closed: true, line: star }
];
// A wobble shows more in some shapes than in others: how strictly each is judged.
const STRICT = [2.9, 1.95, 2.15, 2.2, 1.7, 1.28];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), length = (L) => L.reduce((s, p, i) => (i ? s + dist(p, L[i - 1]) : 0), 0);
/** n points at equal distances along a line. */
export function even(L, n = N) {
  const all = length(L); if (!(all > 0)) return null; const step = all / (n - 1), out = [L[0].slice()]; let left = step, a = L[0];
  for (let i = 1; i < L.length; i++) { let d = dist(a, L[i]); while (d >= left && out.length < n) { const k = left / d; a = [a[0] + (L[i][0] - a[0]) * k, a[1] + (L[i][1] - a[1]) * k]; out.push(a); d = dist(a, L[i]); left = step; } left -= d; a = L[i]; }
  while (out.length < n) out.push(L[L.length - 1].slice()); return out;
}
// The middle at 0,0 and the average distance from it 1. sx and sy say how wide and how tall it is then.
function fit(L) { const mx = L.reduce((s, p) => s + p[0], 0) / L.length, my = L.reduce((s, p) => s + p[1], 0) / L.length, Q = L.map((p) => [p[0] - mx, p[1] - my]), sx = Math.sqrt(Q.reduce((s, p) => s + p[0] * p[0], 0) / L.length), sy = Math.sqrt(Q.reduce((s, p) => s + p[1] * p[1], 0) / L.length); return { Q, sx, sy }; }
// Every way somebody may draw it: both directions, mirrored where it isn't the same then, and for a closed one other places to start and stopping a bit early or late.
const ways = RUNES.map((r) => {
  const out = [], add = (L) => { const f = fit(even(L)), s = Math.hypot(f.sx, f.sy); out.push({ Q: f.Q.map((p) => [p[0] / s, p[1] / s]), wide: f.sx / f.sy }); };
  const kinds = r.id === 'spin' ? [1.5, 2, 2.6, 3.1].map((n) => arc(0, TAU * n, (k) => .1 + .9 * k, 120)).flatMap((L) => [0, .25, .5, .75].map((q) => L.map(([x, y]) => [x * Math.cos(q * TAU) - y * Math.sin(q * TAU), x * Math.sin(q * TAU) + y * Math.cos(q * TAU)]))) : [r.line];
  for (const L of kinds) for (const M of ['flip', 'spin'].includes(r.id) ? [L, L.map(([x, y]) => [-x, y])] : [L]) for (const D of [M, M.slice().reverse()]) {
    if (!r.closed) { add(D); continue; } const E = even(D, 121).slice(0, 120);
    for (let s = 0; s < 120; s += 10) for (const much of [.9, 1, 1.12]) add(Array.from({ length: Math.round(120 * much) + 1 }, (_, i) => E[(s + i) % 120]));
  } return out;
});
// How far two lines are apart on average, at the best angle within LEAN.
function apart(A, W) {
  const B = W.Q; let c = 0, s = 0; for (let i = 0; i < N; i++) { c += A[i][0] * B[i][0] + A[i][1] * B[i][1]; s += A[i][0] * B[i][1] - A[i][1] * B[i][0]; }
  const a = Math.max(-LEAN, Math.min(LEAN, Math.atan2(s, c))), C = Math.cos(a), S = Math.sin(a); let d = 0; for (let i = 0; i < N; i++) d += Math.hypot(A[i][0] * C - A[i][1] * S - B[i][0], A[i][0] * S + A[i][1] * C - B[i][1]); return d / N;
}
export const SMALL = 5; // degrees across. Anything smaller is a thumb that slipped.
/** L = [[x, y], …]. Gives how good it is as each of the six, 0 to 1, or null for next to nothing. */
export function read(L) {
  if (L.length < 6) return null; const xs = L.map((p) => p[0]), ys = L.map((p) => p[1]); if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < SMALL) return null;
  const E = even(L); if (!E) return null; const f = fit(E), wide = f.sx / Math.max(1e-6, f.sy);
  return ways.map((V, r) => { let best = 9; const seen = {}; for (const W of V) {
    // Wider or narrower than it should be is fine, up to a point.
    const k = Math.max(1 / 1.7, Math.min(1.7, wide / W.wide)), key = k.toFixed(2), A = seen[key] || (seen[key] = (() => { const x = f.sx / k, s = Math.hypot(x, f.sy); return f.Q.map((p) => [p[0] / k / s, p[1] / s]); })()); best = Math.min(best, apart(A, W)); } return Math.max(0, Math.min(1, 1.12 - best * STRICT[r])); });
}
/** Which one it is. want = the one somebody has to draw now: it gets the benefit of the doubt. -1 = none. */
export function which(S, want = -1, may = RUNES.length) {
  if (!S) return -1; let b = -1; for (let i = 0; i < may; i++) if (b < 0 || S[i] > S[b]) b = i; if (want >= 0 && S[want] >= FINE * .85 && S[want] >= S[b] - .16) return want; return S[b] >= FINE ? b : -1;
}
