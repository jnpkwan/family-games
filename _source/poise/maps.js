// Every mountain in Poise. No page in here, so the tests can dig all of them.
// A map says where its tunnels run, as a few points from the cave at the bottom to the way out on top. dig() makes them round, gives them their width and checks that there's ice left between them.
// Everything is measured in screen heights. A tunnel's points are [across, up]: across in units of how far it may swing (-1 to 1), up from 0 (the cave) to 1 (outside).
export const WIDE = 1; // every tunnel of every map at once: 1.1 makes them all a tenth roomier. Change this one first when the game is too hard or too easy for everybody

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
// The snow on top: higher in the middle, where he sleeps.
export const surface = (x, full, top) => top + .035 * (1 - Math.cos((x / full - .5) * TAU * .9)) / 2 + .006 * Math.sin(x * 23) + .004 * Math.sin(x * 41 + 1);
// A round wave from side to side, and then straight up. bends = 1.5, 2.5: it ends where it swings out the furthest.
const wave = (g, bends, d = 1) => [...Array.from({ length: 33 }, (_, i) => { const v = i / 32; return [d * Math.sin(bends * Math.PI * v) * smooth(v * 3.2 * bends / 2), v * g.hi]; }), [d * Math.sin(bends * Math.PI), 1]];
const P = (...L) => (d) => L.map(([x, v]) => [x * d, v]);
// Back and forth, k times across, and out at the top. from = the side where the cave is (-1 or 1), g.up(k) = how high each way across lies, tilt = a slope instead of a shelf. Where the tunnels are wide, there are fewer ways across.
const shelves = (g, k, from = -1, { in: at = from, out, tilt = 0, reach = 1 } = {}) => { const V = g.up(k), L = [[at, 0]]; let x = from; V.forEach((v, i) => { const n = i === V.length - 1, to = n && out !== undefined ? out : -x; if (i) L.push([x * reach, v]); L.push([to * reach, v + tilt * (n ? .5 : 1)]); x = -x; }); L.push([L[L.length - 1][0], 1]); return L; };
const ends = (n) => Array.from({ length: n }, (_, i) => (n > 1 ? i / (n - 1) * 2 - 1 : 0));

// one = the tunnels of one part of the mountain, which is repeated from left to right: each is a list of points, or [points, { w: how wide along the way, room: the cave }]. d = 1 or -1, every other one the other way round (flip), always 1 otherwise.
// all = a map that isn't made of repeated parts: it gets the whole mountain. join = its tunnels meet, so they may touch. n = how many parts on a wide screen. most = how far a tunnel may swing, least = how far it has to, or the map wouldn't be itself. open = its two ways have to come apart.
// hard = 1 to 3, and the higher, the longer the way out: about 0.8, 1.3 and 2 screen heights. test.mjs checks that.
// sky, rock and top = how it looks (art.js).
export const MAPS = {
  // Only in the lobby, where there's room for nothing longer.
  lobby: { name: 'Lobby', hard: 0, n: 8, one: () => [P([0, 0], [0, 1])(1)], sky: 'stars', rock: 'facets', top: [] },
  chimneys: { name: 'Chimneys', hard: 1, n: 3, one: () => [P([-1, 0], [-1, .34], [1, .62], [1, 1])(1)], sky: 'stars', rock: 'facets', top: ['pines', 'snowman'] },
  lean: { name: 'The big lean', hard: 1, n: 3, all: (n) => ends(n).map((q) => [[-.42 + q * .58, 0], [-.36 + q * .58, .1], [.36 + q * .58, .88], [.42 + q * .58, 1]]), sky: 'moon', rock: 'layers', top: ['igloo', 'pines'] },
  organ: { name: 'Pipe organ', hard: 1, n: 3, one: (d, i) => { const v = [.34, .56, .42, .5, .36][i % 5]; return [P([-1, 0], [-1, v - .06], [1, v + .06], [1, 1])(i % 2 ? 1 : -1)]; }, sky: 'lights', rock: 'bubbles', top: ['lamps', 'penguin'] },
  carrots: { name: 'Carrot patch', hard: 1, n: 3, flip: 1, one: (d) => [[P([-.7, 0], [-.5, .3], [1, .62], [.3, .84], [.2, 1])(d), { w: (v) => 1.45 - .45 * smooth(v * 1.25) }]], sky: 'snow', rock: 'facets', top: ['snowman', 'sled'] },
  hourglass: { name: 'Hourglass', hard: 1, n: 3, one: (d, i, n, g) => [[P([-.8, 0], [1, g.hi * .36], [.9, g.hi * .5], [-.8, g.hi * .9], [-.9, 1])(1), { w: (v) => 1 + .4 * Math.abs(Math.cos(v * Math.PI)) ** 2.4 }]], sky: 'dawn', rock: 'layers', top: ['flags', 'igloo'] },
  bow: { name: 'Bananas', hard: 1, n: 3, one: () => [P([-1, 0], [.5, .1], [1.1, .5], [.5, .86], [-1, 1])(1)], sky: 'stars', rock: 'bubbles', top: ['palms', 'penguin'] },
  vases: { name: 'Flower vases', hard: 1, n: 4, flip: 1, one: (d) => [P([-.7, 0], [1, .24], [1, .5], [-.9, .76], [-.9, 1])(d)], sky: 'moon', rock: 'facets', top: ['lamps', 'pines'] },
  fan: { name: 'Peacock', hard: 1, n: 2, all: () => [-1, 1].map((s) => [[s * .26, 0], [s * .5, .07], [s, .44], [s * .9, .7], [s * .62, 1]]), sky: 'lights', rock: 'layers', top: ['flags', 'flags'] },
  funnel: { name: 'Under his nose', hard: 1, n: 2, all: () => [-1, 1].map((s) => [[s, 0], [s, .26], [s * .2, .6], [s * .2, 1]]), sky: 'snow', rock: 'bubbles', top: ['igloo', 'igloo'] },
  waves: { name: 'Seaweed', hard: 1, n: 3, one: (d, i, n, g) => [wave(g, 1.5)], least: .1, sky: 'lights', rock: 'fish', top: ['penguin', 'penguin'] },

  tusks: { name: 'Mammoth tusks', hard: 2, n: 2, flip: 1, one: (d, i, n, g) => [P([1, 0], [-.6, 0], [-1, .16], [-1, g.hi - .1], [-.5, g.hi], [.6, g.hi], [.6, 1])(d)], sky: 'dawn', rock: 'bones', top: ['flags', 'penguin'] },
  herring: { name: 'Herringbone', hard: 2, n: 2, flip: 1, one: (d, i, n, g) => [shelves(g, 2, -d, { tilt: .12, out: 0 })], sky: 'snow', rock: 'fish', top: ['sled', 'pines'] },
  beads: { name: 'String of pearls', hard: 2, n: 2, flip: 1, one: (d) => [[P([-.88, 0], [-.88, .36], [.88, .5], [.88, 1])(d), { w: (v) => 1 + .28 * Math.sin(v * Math.PI * 5) ** 2 }]], sky: 'stars', rock: 'bubbles', top: ['lamps', 'snowman'] },
  steps: { name: 'Stairs', hard: 2, n: 2, one: (d, i, n, g) => [P([-1, 0], [-1, g.hi * .3], [-.34, g.hi * .3], [-.34, g.hi * .65], [.33, g.hi * .65], [.33, g.hi], [1, g.hi], [1, 1])(1)], sky: 'moon', rock: 'layers', top: ['igloo', 'lamps'] },
  elbows: { name: 'Elbow room', hard: 2, n: 3, one: () => [P([1, 0], [-1, .1], [-1, .4], [1, .54], [1, 1])(1)], sky: 'dawn', rock: 'facets', top: ['store', 'pines'] },
  merge: { name: 'Two lanes, one exit', hard: 2, n: 2, join: 1, one: (d, i, n, g) => [-1, 1].map((s) => P([s * .36, 0], [s, 0], [s, g.hi - .04], [0, g.hi], [0, 1])(1)), sky: 'stars', rock: 'layers', top: ['jeep', 'lamps'] },
  forks: { name: 'Left or right?', hard: 2, n: 2, join: 1, one: (d, i, n, g) => [-1, 1].map((s) => P([0, 0], [0, .3], [s, .32], [s, g.hi], [s * .5, g.hi], [s * .5, 1])(1)), open: 1.05, sky: 'lights', rock: 'facets', top: ['flags', 'snowman'] },
  diamonds: { name: 'Diamonds', hard: 2, n: 1, join: 1, one: () => [-1, 1].map((s) => P([0, 0], [s * .2, .04], [s * 1.1, .42], [s * .1, .8], [0, 1])(1)), most: .56, open: 1.5, sky: 'moon', rock: 'bubbles', top: ['pines', 'lamps'] },
  hearts: { name: 'Heartbreakers', hard: 2, n: 1, join: 1, one: (d, i, n, g) => [-1, 1].map((s) => P([0, 0], [s * .3, .06], [s * 1.05, .46], [s * 1.02, g.hi], [s * .4, g.hi], [s * .36, 1])(1)), most: .56, open: 1.1, sky: 'dawn', rock: 'bubbles', top: ['lamps', 'lamps'] },
  cross: { name: 'Crossroads', hard: 2, n: 1, join: 1, one: () => [-1, 1].map((s) => P([s, 0], [s, .12], [-s, .68], [-s, 1])(1)), most: .5, sky: 'snow', rock: 'facets', top: ['jeep', 'store'] },
  bridge: { name: 'Neighbors', hard: 2, n: 1, join: 1, one: () => [[[-.24, 0], [-1, 0], [-1, .48], [-.5, .48], [-.5, 1]], [[.24, 0], [1, 0], [1, .48], [.5, .48], [.5, 1]], [[[-.5, .48], [.5, .48]], { hall: 1 }]], most: .56, sky: 'stars', rock: 'layers', top: ['store', 'igloo'] },

  snakes: { name: 'Snakes', hard: 3, n: 2, flip: 1, one: (d, i, n, g) => { const V = g.up(3); return [P([-1, 0], [1, 0], [1, V[1]], [-.7, V[1]], ...(V[2] ? [[-.7, V[2]], [.3, V[2]], [.3, 1]] : [[-.7, 1]]))(d)]; }, sky: 'dawn', rock: 'bones', top: ['palms', 'sled'] },
  zigzag: { name: 'Zigzag', hard: 3, n: 2, one: (d, i, n, g) => [shelves(g, 3, -1, { tilt: .1 })], sky: 'stars', rock: 'facets', top: ['sled', 'flags'] },
  shelves: { name: 'Bookshelves', hard: 3, n: 2, flip: 1, one: (d, i, n, g) => [shelves(g, 3, -d)], sky: 'moon', rock: 'layers', top: ['lamps', 'store'] },
  lightning: { name: 'Lightning', hard: 3, n: 2, flip: 1, one: (d, i, n, g) => [P([-1, 0], [1, .34], [1, g.hi], [-.7, g.hi], [-.7, 1])(d)], sky: 'lights', rock: 'layers', top: ['pines', 'pines'] },
  hooks: { name: 'Fish hooks', hard: 3, n: 2, flip: 1, one: (d, i, n, g) => [P([.1, .37], [1, .37], [1, 0], [-1, 0], [-1, g.hi], [.5, g.hi], [.5, 1])(d)], sky: 'snow', rock: 'fish', top: ['penguin', 'sled'] },
  clips: { name: 'Paper clips', hard: 3, n: 2, one: (d, i, n, g) => [P([-1, 0], [-1, g.hi], [0, g.hi], [0, 0], [1, 0], [1, 1])(1)], sky: 'moon', rock: 'layers', top: ['lamps', 'flags'] },
  detour: { name: 'The long way home', hard: 3, n: 1, all: (n, g) => [[[-1, 0], [.12, 0], [.12, .36], [-1, .36], [-1, 1]], [[.5, 0], [1, 0], [1, g.hi], [-.35, g.hi], [-.35, 1]]], sky: 'snow', rock: 'bubbles', top: ['jeep', 'store'] },
  snails: { name: 'Snails', hard: 3, n: 2, one: () => [[P([.2, .36], [1, .36], [1, 0], [-1, 0], [-1, 1])(1), { room: .85 }]], sky: 'lights', rock: 'fish', top: ['palms', 'snowman'] },
  pipes: { name: 'Leaky pipes', hard: 3, n: 1, all: (n, g) => [-1, 1].map((s) => [[s * .2, 0], [s, 0], [s, g.hi], [s * .6, g.hi], [s * .6, .36], [s * .2, .36], [s * .2, 1]]), sky: 'dawn', rock: 'facets', top: ['store', 'jeep'] },
  hall: { name: 'One big room', hard: 3, n: 1, join: 1, all: (n, g) => [...[-1, 1].map((s) => [[s * .3, 0], [s, 0], [s, .36], [s * .2, .36], ...(g.up(3).length > 2 ? [[s * .2, g.hi], [s * .72, g.hi], [s * .72, 1]] : [[s * .2, 1]])]), [[[-.3, 0], [.3, 0]], { hall: 1, w: () => 1.1 }]], sky: 'moon', rock: 'bones', top: ['penguin', 'penguin'] }
};
export const LIST = Object.keys(MAPS).filter((k) => MAPS[k].hard);

// Rounds the corners off a list of points, and then puts a point on it every .006. near = how far from a corner the bend begins.
function round(L, near, times = 3) {
  const c = [L[0]]; for (let i = 1; i < L.length - 1; i++) { const p = L[i]; for (const q of [L[i - 1], L[i + 1]]) { const d = Math.hypot(q.x - p.x, q.y - p.y), k = Math.min(near, d * .5) / (d || 1); c.push({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, side: 1 }); if (q === L[i - 1]) c.push(p); } } c.push(L[L.length - 1]); L = c;
  for (let k = 0; k < times; k++) { const o = [L[0]]; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; o.push({ x: a.x * .75 + b.x * .25, y: a.y * .75 + b.y * .25 }, { x: a.x * .25 + b.x * .75, y: a.y * .25 + b.y * .75 }); } o.push(L[L.length - 1]); L = o; } return L;
}
function walk(L, step = .006) { const o = [{ x: L[0].x, y: L[0].y, s: 0 }]; let s = 0, left = step; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b.x - a.x, b.y - a.y); let q = left; while (q <= d) { o.push({ x: a.x + (b.x - a.x) * q / d, y: a.y + (b.y - a.y) * q / d, s: s + q }); q += step; } left = q - d; s += d; } const e = L[L.length - 1]; if (s - o[o.length - 1].s > .001) o.push({ x: e.x, y: e.y, s }); return o; }

function lay(M, { left, wide, full, top, bottom }, hw, n, R0) {
  const W = wide - left, each = W / n, a = clamp(each / 2 - hw - .03, 0, M.most || .36), T = [], room0 = Math.min(hw + .036, .122), y0 = bottom - room0 - .002, y1 = top - .07, span = y0 - y1;
  // How high k ways across may lie, as many as there's room for: the first has to clear the cave, the last has to stay under the snow.
  const hi = (y0 - (top + .065 + hw)) / span, g = { a, hw, hi, up(k) { const first = (room0 + hw + GAP + .006) / span, next = (hw * 2 + GAP + .006) / span, last = hi; while (k > 1 && first + next * (k - 2) > last) k--; if (k < 2) return [0]; const more = (last - first - next * (k - 2)) / (k - 1); return Array.from({ length: k }, (_, i) => (i ? first + next * (i - 1) + more * i : 0)); } };
  const add = (spec, X, group, mid, lim) => {
    const [pts, o] = Array.isArray(spec[0][0]) ? spec : [spec, {}], room = o.hall ? 0 : clamp(room0 * (o.room || 1), hw + .004, .14), L = pts.map(([x, v]) => ({ x: X(x), y: y0 - span * v })), _ = L[0].x = clamp(L[0].x, mid - Math.max(0, lim - room), mid + Math.max(0, lim - room)), path = walk(round(L, hw + .012)), len = path[path.length - 1].s, out = o.hall ? null : path.find((p) => p.y < surface(p.x, full, top)) || path[path.length - 1];
    path.forEach((p) => { const cave = p.s < room ? Math.sqrt(Math.max(0, room * room - p.s * p.s)) : 0, w = hw * (o.w ? o.w(p.s / len) : 1); p.w = o.hall ? w : Math.max(p.s < room * .3 ? room : cave, w + .014 * smooth(1 - Math.abs(out.s - p.s) / .07)); });
    const t = { i: T.length, path, len: out ? out.s : len, x: path[0].x, y: path[0].y, room: o.hall ? hw : room, hw, hall: !!o.hall, group, rest: [] };
    // Ledges: on a long way, a ball that cracks only slides back to the last one it passed.
    if (!o.hall) { const k = Math.round((t.len - .12) / .62); for (let i = 1; i < k; i++) t.rest.push(.06 + (t.len - .06) * i / k); } T.push(t);
  };
  if (M.all) { const c = (left + wide) / 2, half = Math.min(W / 2 - room0 - .012, 1); M.all(n, g).forEach((s) => add(s, (x) => c + x * half, M.join ? 0 : T.length, c, W / 2 - .012)); } else for (let i = 0; i < n; i++) { const c = left + each * (i + .5); M.one(M.flip && i % 2 ? -1 : 1, i, n, g).forEach((s) => add(s, (x) => c + x * a, M.join ? i : T.length, c, each / 2 - .012)); }
  return T;
}
// Is there ice between everything that should be apart, and is all of it on the screen?
const GAP = .02; export function sound(T, { left, wide, full, top }) {
  for (let i = 0; i < T.length; i++) { const A = T[i].path; for (const p of A) if (p.x - p.w < left + .004 || p.x + p.w > wide - .004 || (p.s < T[i].len - p.w * 2.5 && p.y - p.w < surface(p.x, full, top) + .012)) return false;
    for (let j = i; j < T.length; j++) { if (j !== i && T[j].group === T[i].group) continue; const B = T[j].path; for (let k = 0; k < A.length; k += 2) { const p = A[k]; if (p.y < surface(p.x, full, top) + .03) continue; for (let m = i === j ? k + 2 : 0; m < B.length; m += 2) { const q = B[m], far = p.w + q.w + GAP; if (i === j && q.s - p.s < far * 2.3) continue; if (Math.abs(p.x - q.x) < far && Math.abs(p.y - q.y) < far && Math.hypot(p.x - q.x, p.y - q.y) < far && q.y > surface(q.x, full, top) + .03) return false; } } } }
  return true;
}
/** The tunnels of a map. hw = half the width they should have, least = the smallest it may be. As many as fit, and when a crooked one doesn't fit at all, a little narrower. */
export function dig(id, { wide = 16 / 9, full = wide, left = 0, top = .28, bottom = .95 }, hw, least = .046) {
  const M = MAPS[id] || MAPS.lobby, S = { left, wide, full, top, bottom }, W = wide - left, most = Math.max(1, Math.round((M.n || 1) * Math.min(1.25, W / 1.78))), enough = M.all || M.hard ? Math.min(most, 2) : Math.min(most, 3); let spare = null;
  for (let q = hw; ; q *= .96) { const w = Math.max(least, q); for (let n = most; n >= 1; n--) { const a = W / n / 2 - w - .03; if (!M.all && n > 1 && a < Math.max(M.least || 0, M.open ? w * M.open + GAP / 2 : 0)) continue; const T = lay(M, S, w, n); if (!sound(T, S)) continue; if (n >= enough) return T; spare = spare || T; break; } if (w <= least) return spare || (id === 'lobby' ? null : dig('lobby', S, hw, least)); if (spare && q < hw * .86) return spare; }
}
/** How long the way out is, and how much of the width it should have fits on this screen (1 = all of it). */
export function measure(id, at, hw) { const C = dig(id, at, hw).filter((T) => !T.hall); return { len: C.reduce((s, T) => s + T.len, 0) / C.length, fit: C[0].hw / hw }; }
// How far a ball at this place is into the wall: below zero is free. near = the place on a tunnel's middle that's closest, tun = which tunnel. Tunnels that meet are one.
export function into(T, x, y, r) { let best = Infinity, near = null, tun = null; for (const t of Array.isArray(T) ? T : [T]) for (const p of t.path) { const dx = x - p.x, dy = y - p.y, far = best + p.w; if (far < 0 || dx > far || dx < -far || dy > far || dy < -far) continue; const d = Math.sqrt(dx * dx + dy * dy) - p.w; if (d < best) { best = d; near = p; tun = t; } } return { deep: best + r, near, tun }; }
