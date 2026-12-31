// What the three games share: walking around on a floor. No page in here, so it runs in Node too, for the tests.
// Everything is in tiles: x to the right, y toward you. The clock goes in steps of 1/60 of a second, always the same, so the same moves give the same game on every phone.
export const DT = 1 / 60, R = .27;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// How much floor everything takes: width and depth. The drawings are Haven's (gameshow/movers-art.js).
export const FOOT = { table: [1.6, .74], sofa: [1.7, .72], chair: [.5, .46], fridge: [.8, .7], stove: [.78, .7], washer: [.78, .7], plant: [.44, .4], rice: [.52, .48], water: [.5, .46], karaoke: [.78, .54], sack: [.56, .5], tree: [.42, .36], bush: [.9, .5], crate: [.66, .54], post: [.24, .2], box: [.66, .54], tv: [.9, .4], bed: [1.86, .84], closet: [1.42, .66], tub: [1.66, .82], tank: [1.24, .6], piano: [1.62, .8], pool: [1.9, .92], toilet: [.5, .56], palm: [.42, .36], rock: [.7, .5], mail: [.36, .3], lechon: [1.6, .6], lamp: [.4, .36], fan: [.44, .4], case: [.62, .32], pail: [.46, .4], bear: [.52, .42], globe: [.42, .38], guitar: [.42, .34], safe: [.8, .7] };

// things = [[kind, x, y] …], with x, y in the middle of each. A wall says its own width and depth: ['wall', x, y, width, depth]. y0 = how far up anybody can walk, y1 = how far down.
export function makeFloor({ w, y0, y1, things }) {
  const S = things.map(([k, x, y, w1, d1]) => { const [a, b] = w1 ? [w1, d1] : FOOT[k]; return [x - a / 2, y - b / 2, x + a / 2, y + b / 2]; });
  const free = (x, y, r = R) => x >= r && x <= w - r && y >= y0 && y <= y1 && !S.some(([a, b, c, d]) => Math.hypot(x - clamp(x, a, c), y - clamp(y, b, d)) < r - 1e-6);
  // Out of whatever they walked into, so they slide along it.
  function push(p, r = R) {
    for (let n = 0; n < 2; n++) S.forEach(([a, b, c, d]) => { const qx = clamp(p.x, a, c), qy = clamp(p.y, b, d), dx = p.x - qx, dy = p.y - qy, l = Math.hypot(dx, dy); if (l >= r) return; if (l > 1e-6) { p.x += dx / l * (r - l); p.y += dy / l * (r - l); return; } const e = [[p.x - a, -1, 0], [c - p.x, 1, 0], [p.y - b, 0, -1], [d - p.y, 0, 1]].sort((m, q) => m[0] - q[0])[0]; p.x += e[1] * (e[0] + r); p.y += e[2] * (e[0] + r); });
    p.x = clamp(p.x, r, w - r); p.y = clamp(p.y, y0, y1);
  }
  const see = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l / .12)); for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, R - .02)) return false; return true; };
  /* the way around the furniture: how far every half tile is from where they're going */
  const G = .5, NX = Math.round(w / G), NY = Math.ceil((y1 - y0) / G) + 1, X = (i) => (i % NX + .5) * G, Y = (i) => y0 + Math.floor(i / NX) * G, open = Array.from({ length: NX * NY }, (_, i) => free(X(i), Math.min(y1, Y(i)), R - .02)), near = (x, y) => { let best = -1, d0 = 1e9; for (let i = 0; i < NX * NY; i++) if (open[i]) { const d = (X(i) - x) ** 2 + (Y(i) - y) ** 2; if (d < d0) { d0 = d; best = i; } } return best; }, kept = new Map();
  function field(goal) {
    let D = kept.get(goal); if (D) return D; D = new Float32Array(NX * NY).fill(1e9); D[goal] = 0; const Q = new Set([goal]);
    while (Q.size) { let i = -1, d = 1e9; Q.forEach((k) => { if (D[k] < d) { d = D[k]; i = k; } }); Q.delete(i); const a = i % NX, b = Math.floor(i / NX); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if (!u && !v) continue; const m = a + u, n = b + v; if (m < 0 || n < 0 || m >= NX || n >= NY) continue; const k = n * NX + m; if (!open[k] || (u && v && (!open[b * NX + m] || !open[n * NX + a]))) continue; const e = d + (u && v ? 1.414 : 1); if (e < D[k] - 1e-4) { D[k] = e; Q.add(k); } } }
    kept.set(goal, D); if (kept.size > 60) kept.delete(kept.keys().next().value); return D;
  }
  // The nearest place anybody can stand to x, y.
  function reach(x, y) { x = clamp(x, R, w - R); y = clamp(y, y0, y1); if (free(x, y)) return [x, y]; const p = { x, y }; push(p, R + .01); if (free(p.x, p.y, R - .02)) return [p.x, p.y]; const i = near(x, y); return [X(i), Math.min(y1, Y(i))]; }
  // From p toward a place: the next point to walk straight to.
  function next(p, x, y) {
    if (see(p.x, p.y, x, y)) return [x, y]; const D = field(near(x, y)); let i = near(p.x, p.y), to = [X(i), Y(i)];
    for (let n = 0; n < 60; n++) { const a = i % NX, b = Math.floor(i / NX); let best = i; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const m = a + u, q = b + v; if (m < 0 || q < 0 || m >= NX || q >= NY) continue; const k = q * NX + m; if (D[k] < D[best]) best = k; } if (best === i) break; i = best; const z = [X(i), Math.min(y1, Y(i))]; if (n && !see(p.x, p.y, ...z)) break; to = z; } return to;
  }
  return { free, push, next, reach, see, w, y0, y1 };
}
// want = null, { go: [x, y] } to walk there, or { a, m } to walk that way (m from 0 to 1). v = tiles a second.
export function walk(p, F, want, v) {
  let ux = 0, uy = 0; if (want && want.go) { const [gx, gy] = want.go, l0 = Math.hypot(gx - p.x, gy - p.y); if (l0 > .04) { const [x, y] = F.next(p, gx, gy), l = Math.hypot(x - p.x, y - p.y) || 1, k = Math.min(1, l0 / (v * DT * 6)); ux = (x - p.x) / l * k; uy = (y - p.y) / l * k; } } else if (want && want.m > .12) { ux = Math.cos(want.a) * Math.min(1, want.m); uy = Math.sin(want.a) * Math.min(1, want.m); }
  const grip = .28; p.vx += (ux * v - p.vx) * grip; p.vy += (uy * v - p.vy) * grip; p.x += p.vx * DT; p.y += p.vy * DT; F.push(p); if (Math.hypot(p.vx, p.vy) > .4) p.dir = Math.atan2(p.vy, p.vx);
}
export const body = (x, y, o = {}) => ({ x, y, vx: 0, vy: 0, dir: Math.PI / 2, ...o });
// To and fro along a line of points, v tiles a second, from the clock alone.
export function stroll(L, v, t) {
  const seg = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), all = seg.reduce((a, b) => a + b, 0), u = (t * v) % (all * 2), back = u > all; let d = back ? all * 2 - u : u, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
  const [a, b] = [L[i], L[i + 1]], k = d / (seg[i] || 1), s = back ? -1 : 1; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, vx: (b[0] - a[0]) / (seg[i] || 1) * v * s, vy: (b[1] - a[1]) / (seg[i] || 1) * v * s };
}
