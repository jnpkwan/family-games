// What the places of Brink are cut from: the shapes and the dice. shove-places.js and shove-more.js use them.
export const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// The same row of numbers for everybody who starts from the same seed.
export const dice = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// A piece is { poly, x, y (its middle), o (when it goes: 0 = first, 1 = last), keep (it's the last bit left) }. Everything fits in a circle of about 40.
export const piece = (poly, o, keep) => { const n = poly.length; return { poly, x: poly.reduce((s, p) => s + p[0], 0) / n, y: poly.reduce((s, p) => s + p[1], 0) / n, o, keep: !!keep }; };
export const arc = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [Math.cos(t) * r, Math.sin(t) * r]; });
export function ring(r0, r1, n, turn, o) { return Array.from({ length: n }, (_, i) => { const a = (i + turn) * TAU / n, b = a + TAU / n, k = Math.max(3, Math.round(60 / n)); return piece([...arc(r1, a, b, k), ...(r0 ? arc(r0, a, b, k).reverse() : [])], o(i)); }); }
export const disc = (r) => piece(arc(r, 0, TAU, 48).slice(0, -1), 1, true);
// cols by rows blocks. o(i, j, d) = when each goes, d = how far out it is (0 in the middle, 1 in the corner).
export function blocks(cols, rows, w, h, o, keep) { const L = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i - cols / 2) * w, y = (j - rows / 2) * h, u = cols > 1 ? Math.abs(i - (cols - 1) / 2) / ((cols - 1) / 2) : 0, v = rows > 1 ? Math.abs(j - (rows - 1) / 2) / ((rows - 1) / 2) : 0, d = Math.max(u, v); L.push(piece([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o(i, j, d), keep(i, j))); } return L; }
// Two rings round a middle, the outer one first. Most round things fall apart like this.
export const cake = (R, n0 = 10, n1 = 7, core = 14, mid = 27) => (r) => [...ring(mid, R, n0, .5, () => r() * .5), ...ring(core, mid, n1, 0, () => .56 + r() * .4), disc(core)];
// The outside goes first, and never quite in order.
export const outsideIn = (r) => (i, j, d) => clamp((1 - d) * .55 + r() * .42, 0, .98);
// The same pieces, bent into another shape. f takes a corner to where it should be.
export const bend = (L, f) => L.map((p) => piece(p.poly.map(([x, y]) => f(x, y)), p.o, p.keep));
// Further out in some directions than in others: k(angle) = how much.
export const swell = (L, k) => bend(L, (x, y) => { const q = k(Math.atan2(y, x)); return [x * q, y * q]; });
// Somebody stands inside something: a step out of it, never a leap. (x, y) = from its middle to them, d = how far that is, q = how far it should be.
export const apart = (p, x, y, d, q) => { const m = Math.min(1.5, q - d) / d; return [p.x + x * m, p.y + y * m]; };
