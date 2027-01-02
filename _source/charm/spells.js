// The spells of Conjure: what each looks like, and how a phone tells which one somebody drew in the air. No page in here, so the tests can draw with made-up hands.
// A spell is a line of points, y goes down. It may be drawn from either end, a closed one from any point, leaning a little, wide or narrow.
const TAU = Math.PI * 2, N = 40, LEAN = 24 * Math.PI / 180;
export const FINE = .42; // from here on it's good enough, 0 to 1
const P = (...a) => a.reduce((L, v, i) => (i % 2 ? L[L.length - 1].push(v) : L.push([v]), L), []);
const arc = (from, to, r = () => 1, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = from + (to - from) * k, q = r(k); return [Math.cos(a) * q, Math.sin(a) * q]; });
const star = P(...[0, 1, 2, 3, 4, 5].flatMap((i) => { const a = -TAU / 4 + i * TAU * 2 / 5; return [Math.cos(a), Math.sin(a)]; }));
// A moon that's open to the right: round on the outside, and back along the inside.
const moon = [...arc(-TAU * .18, -TAU * .82, () => 1, 50), ...arc(TAU * .26, -TAU * .26, () => .72, 30).map(([x, y]) => [.17 - x * .62 + .0, y * 1.25]).map(([x, y]) => [x, y])];
const heart = Array.from({ length: 81 }, (_, i) => { const a = i / 80 * TAU; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
// A fish is one loop, and its two ends cross to make the tail.
const fish = Array.from({ length: 61 }, (_, i) => { const t = (i / 60 * 2 - 1) * 1.19; return [.34 + 1.3 * (t * t - 1), 1.5 * t * (t * t - 1)]; }).map(([x, y]) => [x, y]);
const snake = Array.from({ length: 61 }, (_, i) => { const k = i / 60; return [.62 * Math.sin((.13 + k * .74) * TAU * 1.0 + 0) * (1), -1 + 2 * k]; });
const waves = (n) => Array.from({ length: 73 }, (_, i) => { const k = i / 72; return [-1.25 + 2.5 * k, -.34 * Math.sin(k * TAU * n)]; }), wave = waves(2.5);
const eight = Array.from({ length: 81 }, (_, i) => { const a = i / 80 * TAU; return [Math.sin(a) * 1.15, Math.sin(2 * a) * .62]; });
const loops = (n) => Array.from({ length: 121 }, (_, i) => { const a = i / 120 * TAU * n + TAU / 4; return [-1.1 + 2.2 * i / 120 + .42 * Math.cos(a), .5 * Math.sin(a)]; }), curls = loops(3), steps = (n) => [[-1, .9], ...Array.from({ length: n }, (_, i) => { const y = .9 - (i + 1) * 1.8 / n; return [[-1 + i * 2 / n, y], [-1 + (i + 1) * 2 / n, y]]; }).flat()];
const drop = Array.from({ length: 61 }, (_, i) => { const a = i / 60 * TAU; return [.72 * Math.sin(a) * Math.sin(a / 2) ** 1.6, -Math.cos(a)]; });
// name = what people yell. how = what it looks like, for whoever has to shout it, and short enough to shout as well. closed = it may start anywhere. twin = it may be drawn mirrored too. also = other ways people draw it.
export const SPELLS = [
  { id: 'pumpkin', name: 'Pumpkin', how: 'One big circle', closed: true, line: arc(-TAU / 4, TAU * .75) },
  { id: 'hat', name: 'Hat', how: 'A triangle', closed: true, line: P(0, -.95, .98, .75, -.98, .75, 0, -.95) },
  { id: 'bolt', name: 'Lightning', how: 'Like a Z', twin: true, line: P(-.75, -.85, .75, -.85, -.75, .85, .75, .85) },
  { id: 'bat', name: 'Bat', how: 'Like an M', line: P(-1, .75, -.6, -.7, 0, .3, .6, -.7, 1, .75) },
  { id: 'snake', name: 'Snake', how: 'Like an S', twin: true, line: snake },
  { id: 'mountain', name: 'Mountain', how: 'Up to the top and down again', line: P(-.95, .75, 0, -.85, .95, .75) },
  { id: 'cauldron', name: 'Cauldron', how: 'Like a big U', line: [[-.85, -.9], ...arc(TAU * .5, 0, () => .85, 30).map(([x, y]) => [x, y * 1.05 + .02]), [.85, -.9]] },
  { id: 'fish', name: 'Fish', how: 'A loop, and cross the ends for the tail', twin: true, line: fish },
  { id: 'heart', name: 'Heart', how: 'Two bumps and a point', closed: true, line: heart },
  { id: 'star', name: 'Star', how: 'Five points, no lifting', closed: true, line: star },
  { id: 'snail', name: 'Snail', how: 'Round and round and round', twin: true, line: arc(0, TAU * 2.1, (k) => .12 + .88 * k, 110) },
  { id: 'moon', name: 'Moon', how: 'A banana', closed: true, twin: true, line: moon, also: [arc(-TAU * .13, -TAU * .87), arc(-TAU * .2, -TAU * .8)] },
  { id: 'butterfly', name: 'Butterfly', how: 'An 8 lying down', closed: true, line: eight },
  { id: 'hourglass', name: 'Hourglass', how: 'Two triangles, tip to tip', closed: true, line: P(-.7, -.95, .7, -.95, -.7, .95, .7, .95, -.7, -.95) },
  { id: 'wave', name: 'Wave', how: 'Up, down, up, down, all soft', twin: true, line: wave, also: [waves(1.5), waves(2), waves(3), waves(3.5)] },
  { id: 'book', name: 'Book', how: 'A square', closed: true, line: P(-.85, -.85, .85, -.85, .85, .85, -.85, .85, -.85, -.85) },
  { id: 'gem', name: 'Diamond', how: 'A square on its tip', closed: true, line: P(0, -1.1, .8, 0, 0, 1.1, -.8, 0, 0, -1.1) },
  { id: 'key', name: 'Key', how: 'A ring, and a long line down', twin: true, line: [...arc(TAU / 4, TAU * 1.25, () => .5, 50).map(([x, y]) => [x, y - .6]), [0, 1.15]] },
  { id: 'cane', name: 'Candy cane', how: 'A stick with a hook on top', twin: true, line: [[-.5, 1.15], [-.5, -.45], ...arc(TAU * .5, TAU * 1.0, () => .5, 26).map(([x, y]) => [x, y - .5]), [.5, -.2]] },
  { id: 'crown', name: 'Crown', how: 'Three points on top, flat below', closed: true, line: P(-.95, .7, -.95, -.7, -.45, .05, 0, -.85, .45, .05, .95, -.7, .95, .7, -.95, .7) },
  { id: 'house', name: 'House', how: 'A square with a pointy roof', closed: true, line: P(-.75, .95, -.75, -.2, 0, -1.05, .75, -.2, .75, .95, -.75, .95) },
  { id: 'stairs', name: 'Stairs', how: 'Three steps up', twin: true, line: steps(3), also: [steps(2), steps(4)] },
  { id: 'tornado', name: 'Tornado', how: 'Zigzag down, smaller and smaller', twin: true, line: P(-1, -1, 1, -.75, -.75, -.4, .6, -.05, -.4, .35, .25, .65, 0, 1.05) },
  { id: 'worm', name: 'Worm', how: 'Three loops in a row', twin: true, line: curls, also: [loops(2), loops(4)] },
  { id: 'mushroom', name: 'Mushroom', how: 'A dome, flat below, and a fat stem', closed: true, line: [...arc(TAU * .5, TAU, () => 1, 40).map(([x, y]) => [x, y * .95]), [.35, 0], [.35, .95], [-.35, .95], [-.35, 0], [-1, 0]] },
  { id: 'drop', name: 'Drop', how: 'Pointy on top, round below', closed: true, line: drop }
];
// A wobble shows more in some shapes than in others: how strictly each is judged.
const STRICT = { star: 1.28, snail: 1.7, tornado: 1.6, worm: 1.5, crown: 1.7, hourglass: 1.7, stairs: 1.9, bat: 1.9, bolt: 1.95, moon: 1.9, mushroom: 1.9, pumpkin: 2.5 }, NORMAL = 2.1;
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
const ways = SPELLS.map((r) => {
  const out = [], add = (L) => { const f = fit(even(L)), s = Math.hypot(f.sx, f.sy); out.push({ Q: f.Q.map((p) => [p[0] / s, p[1] / s]), wide: f.sx / f.sy }); };
  const kinds = r.id === 'snail' ? [1.5, 2, 2.6, 3.1].map((n) => arc(0, TAU * n, (k) => .1 + .9 * k, 120)).flatMap((L) => [0, .25, .5, .75].map((q) => L.map(([x, y]) => [x * Math.cos(q * TAU) - y * Math.sin(q * TAU), x * Math.sin(q * TAU) + y * Math.cos(q * TAU)]))) : [r.line, ...(r.also || [])];
  for (const L of kinds) for (const M of r.twin ? [L, L.map(([x, y]) => [-x, y])] : [L]) for (const D of [M, M.slice().reverse()]) {
    if (!r.closed || (r.also || []).includes(L)) { add(D); continue; } const E = even(D, 121).slice(0, 120);
    for (let s = 0; s < 120; s += 10) for (const much of [.9, 1, 1.12]) add(Array.from({ length: Math.round(120 * much) + 1 }, (_, i) => E[(s + i) % 120]));
  } return out;
});
// How far two lines are apart on average, at the best angle within LEAN.
function apart(A, W) {
  const B = W.Q; let c = 0, s = 0; for (let i = 0; i < N; i++) { c += A[i][0] * B[i][0] + A[i][1] * B[i][1]; s += A[i][0] * B[i][1] - A[i][1] * B[i][0]; }
  const a = Math.max(-LEAN, Math.min(LEAN, Math.atan2(s, c))), C = Math.cos(a), S = Math.sin(a); let d = 0; for (let i = 0; i < N; i++) d += Math.hypot(A[i][0] * C - A[i][1] * S - B[i][0], A[i][0] * S + A[i][1] * C - B[i][1]); return d / N;
}
export const SMALL = 5; // degrees across. Anything smaller is a thumb that slipped.
/** L = [[x, y], …]. Gives how good it is as each of the spells, 0 to 1, or null for next to nothing. */
export function read(L) {
  if (L.length < 6) return null; const xs = L.map((p) => p[0]), ys = L.map((p) => p[1]); if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < SMALL) return null;
  const E = even(L); if (!E) return null; const f = fit(E), wide = f.sx / Math.max(1e-6, f.sy);
  return ways.map((V, r) => { let best = 9; const seen = {}; for (const W of V) {
    // Wider or narrower than it should be is fine, up to a point.
    const k = Math.max(1 / 1.7, Math.min(1.7, wide / W.wide)), key = k.toFixed(2), A = seen[key] || (seen[key] = (() => { const x = f.sx / k, s = Math.hypot(x, f.sy); return f.Q.map((p) => [p[0] / k / s, p[1] / s]); })()); best = Math.min(best, apart(A, W)); } return Math.max(0, Math.min(1, 1.12 - best * (STRICT[SPELLS[r].id] || NORMAL))); });
}
/** The best few of them, best first: [[which, how good], …]. This is what a phone sends. */
export const best = (S, n = 5) => (S || []).map((v, k) => [k, v]).sort((a, b) => b[1] - a[1]).slice(0, n).filter(([, v]) => v > FINE * .6);
/** Which one it is, or -1. G = what best gave. want = the ones somebody is waiting for right now: they get the benefit of the doubt, because nobody draws well in a hurry. */
export function pick(G, want = []) { if (!G.length) return -1; const top = G[0], w = G.find(([k]) => want.includes(k)); if (w && w[1] >= FINE * .8 && w[1] >= top[1] - .18) return w[0]; return top[1] >= FINE ? top[0] : -1; }
/** Drawn in a hurry these look alike, so nobody on the same side gets them at the same time. */
const ALIKE = ['pumpkin fish house gem drop', 'hat house drop mountain', 'snake stairs bolt wave', 'book house gem', 'bolt hourglass', 'key mushroom cane', 'heart gem drop'].map((l) => l.split(' ').map((id) => SPELLS.findIndex((s) => s.id === id)));
export const alike = (a, b) => a === b || ALIKE.some((L) => L.includes(a) && L.includes(b));
