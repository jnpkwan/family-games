// The four places that came with version 4 of Brink: three with an upper level, and a seesaw. How they look is in shove-paint3.js.
// Like the others (shove-more.js), and make can also give back tiers = the upper level, in pieces that go before the floor does ({ poly, h = how high, at = when }), and tramps = where the trampolines are, [x, y].
// next = only in version 4 (drawShove in shove-rules.js). saw = it tips from end to end, and a hard landing on one end throws whoever is on the other.
import { TAU, clamp, arc, blocks, cake, outsideIn } from './shove-shapes.js';
const up = (L, h, k) => L.map(([poly, at], i) => { const q = poly.map(([x, y]) => [x * k, y * k]); return { poly: q, h, at, i, x: q.reduce((s, p) => s + p[0], 0) / q.length, y: q.reduce((s, p) => s + p[1], 0) / q.length }; }), HIGH = 9;
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mixed = (r, L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const WHEN = [18, 23, 28, 32];
void clamp;

export const NEXT = {
  wedding: { name: 'Wedding cake', say: 'Two layers. Jump on a trampoline to get to the top one.', next: 1, levels: 1, not: ['ball', 'pack'], cut: cake(42, 11, 7, 14, 27), make: ({ r, k }) => { const a0 = r() * TAU, at = mixed(r, WHEN); return { tiers: up(at.map((t, i) => { const a = a0 + i * TAU / 4; return [[...arc(17.5, a, a + TAU / 4, 9), [0, 0]], t]; }), HIGH, k), tramps: [[29, 0], [-29, 0]] }; } },
  doubledeck: { name: 'Double deck', say: 'The top bunk is the best spot. Jump up, before it breaks.', next: 1, levels: 1, not: ['ball', 'pack'], cut: (r) => blocks(7, 5, 11.8, 11.2, outsideIn(r), (i, j) => i === 3 && j === 2), make: ({ r, k }) => { const at = mixed(r, WHEN); return { tiers: up(at.map((t, i) => [rect(-19 + i * 9.5, -11.5, -9.5 + i * 9.5, 11.5), t]), HIGH, k), tramps: [[29.5, 11], [-29.5, -11]] }; } },
  topload: { name: 'Jeepney roof', say: 'Everybody wants to ride on top. Jump up to the rack.', next: 1, levels: 1, not: ['ball', 'pack'], cut: (r) => blocks(8, 4, 11.4, 12, outsideIn(r), (i, j) => (i === 3 || i === 4) && (j === 1 || j === 2)), make: ({ r, k }) => { const at = mixed(r, WHEN); return { tiers: up(at.map((t, i) => [rect(-22 + i * 11, -9, -11 + i * 11, 9), t]), HIGH, k), tramps: [[33, 6], [-33, -6]] }; } },
  seesaw: { name: 'Seesaw', say: 'Land hard on one end, and the other end goes flying.', next: 1, tip: 1, saw: 1, not: ['ball', 'pack', 'giant'], cut: (r) => blocks(9, 3, 10, 11, (i, j, d) => clamp((1 - Math.abs(i - 4) / 4) * .72 + r() * .26 + (d > 2 ? 0 : 0), 0, .98), (i, j) => i === 4 && j === 1), make: () => ({ tramps: [[21, 0], [-21, 0]] }) }
};
