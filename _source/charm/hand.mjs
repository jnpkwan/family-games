// A made-up hand that draws a shape in the air, for the tests. bad = how badly: 0 a ruler, 1 somebody normal, 2 in a hurry, 3 a small child.
import { SPELLS, even } from './spells.js'; import { makeAim } from '../pointer/aim.js';
export const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TAU = Math.PI * 2;
/** What the phone keeps of it, in degrees: through the same smoothing as the real one. */
export function draw(k, r, bad = 1) {
  const R = SPELLS[k], span = (a, b) => a + (b - a) * r(), g = () => (r() + r() + r() - 1.5) / .5 * .58; let L = R.line.map((p) => p.slice()); if (r() < .4) L.reverse();
  if (R.closed) { const E = even(L, 121).slice(0, 120), n = R.id === 'pumpkin' ? Math.floor(r() * 120) : Math.round(Math.floor(r() * (({ hat: 3, star: 5 }[R.id] || 2))) * 120 / (({ hat: 3, star: 5 }[R.id] || 2))), much = 1 + g() * .07 * bad; L = Array.from({ length: Math.round(120 * much) + 1 }, (_, i) => E[(n + i) % 120]); }
  // Corners land somewhere near where they should, it leans, and it's too wide or too tall.
  const a = g() * .13 * bad, w = Math.exp(g() * .16 * bad), c = Math.cos(a), s = Math.sin(a), size = span(7, 15), secs = length(L) * span(.17, .3) * (bad > 2 ? 1.3 : 1), warp = [0, 1, 2, 3].map(() => [g() * .075 * bad, r() * TAU, g() * .075 * bad, r() * TAU, .5 + r() * 1.6]);
  const E = even(L, 400), A = makeAim(), out = []; let t = 0, x = 0, y = 0, first = true; A.feed(0, 5, 0, 0); A.center(); const from = [g() * 12, g() * 7];
  for (let i = 0; i < 10; i++) { t += 16.7; A.feed(0, 5, 0, t); }
  const n = Math.round(secs * 60), pos = (k2) => { const p = E[Math.max(0, Math.min(399, Math.round(k2 * 399)))]; let X = p[0], Y = p[1]; warp.forEach((v) => { X += v[0] * Math.sin(k2 * TAU * v[4] + v[1]); Y += v[2] * Math.sin(k2 * TAU * v[4] + v[3]); }); X *= w; return [(X * c - Y * s) * size + from[0], (X * s + Y * c) * size + from[1]]; };
  for (let i = -12; i <= n; i++) { t += 16.7; const q = pos(Math.max(0, i / n)); if (first) { [x, y] = q; first = false; } x += (q[0] - x) * (.62 - .09 * bad); y += (q[1] - y) * (.62 - .09 * bad); const shake = .12 + .16 * bad, d = (v) => Math.round(v * 10) / 10; A.feed(d(-x + Math.sin(t / 1000 * TAU * 8.3) * shake * .6 + g() * .1), d(5 - y + Math.cos(t / 1000 * TAU * 7.1) * shake * .6 + g() * .1), 0, t); if (i >= -1) out.push([A.across, A.down]); }
  return { line: out, secs };
}
const length = (L) => L.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0), 0);
