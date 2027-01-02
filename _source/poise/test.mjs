// node _source/poise/test.mjs : the mountain, the tongs, the yeti, and made-up hands that carry treasures out. No page needed. The aim itself is tested in ../pointer/test.mjs.
import { makeGame, dig, into, surface, ROUNDS, R, SIZES } from './rules.js'; import { makeAim } from '../pointer/aim.js';
let bad = 0; const ok = (what, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', what, x); };
const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const SEAT = { near: 27, middle: 20, far: 14 }, WIDE = 16 / 9;
/* ---------- the mountain ---------- */
{ let tight = 9, meet = 9, off = 0, few = 99, many = 0; for (let s = 0; s < 150; s++) for (const level of ROUNDS) for (const k of [20 / 27, 1, 20 / 14]) for (const wide of [4 / 3, 1.6, WIDE, 2.2]) {
  const T = dig({ wide, k, rnd: seeded(s), level }); few = Math.min(few, T.length); many = Math.max(many, T.length);
  for (const a of T) { for (const p of a.path) { if (p.s <= a.len) tight = Math.min(tight, (p.w - SIZES[2].r) / k); if (p.x - p.w < 0 || p.x + p.w > wide) off++; } const b = T[a.i + 1]; if (b) for (const p of a.path) if (p.y > surface(p.x, wide, .29) + .03) for (const q of b.path) meet = Math.min(meet, Math.hypot(p.x - q.x, p.y - q.y) - p.w - q.w); } }
  ok('the biggest ball fits everywhere', tight > .02, `${tight.toFixed(3)} on each side`); ok('no tunnel leaves the screen', !off, off); ok('there is ice between the tunnels', meet > .008, meet.toFixed(3)); ok('enough tunnels', few >= 2, `${few} to ${many}`); }
/* ---------- made-up hands ---------- */
// A hand that follows the tunnel the way people do: it sees where it is a little late, corrects, sways slowly and trembles. In degrees, like the real thing.
function person(seed, { sway = .35, shake = .1, late = .2, pace = 1, seat = 20, hz = 6 } = {}) {
  const r = seeded(seed), A = makeAim({ hz, lean: Infinity }), ph = [r() * 6, r() * 6, r() * 6, r() * 6], d = WIDE / 2 / seat; let t = 0, x = 0, y = 0, seen = [];
  A.feed(0, 0, 0, 0); A.center();
  return { d, where() { return { x: WIDE / 2 + A.across * d, y: .5 + A.down * d }; },
    // goal in screen heights, v = how fast it may go there
    go(goal, v, dt) { t += dt; seen.push({ t, ...this.where() }); while (seen.length > 2 && seen[1].t <= t - late) seen.shift(); const s = seen[0], ex = (goal.x - s.x) / d, ey = (goal.y - s.y) / d, e = Math.hypot(ex, ey), w = Math.min(e * 2.6, v * pace / d); if (e > .001) { x += ex / e * w * dt; y += ey / e * w * dt; }
      const wob = (k) => sway * .7 * (Math.sin(t * 2.1 + ph[k]) + Math.sin(t * 4.7 + ph[k + 1]) * .6) + shake * 1.4 * Math.sin(t * 56 + ph[k]) * (.6 + .4 * Math.sin(t * 3)); A.feed(((-(x + wob(0)) % 360) + 360) % 360, -(y + wob(2)), 0, t * 1000); return this.where(); } };
}
function play({ n = 1, level = 1, seed = 1, hand = {}, freeze = true, secs } = {}) {
  const ev = [], k = 20 / (hand.seat || 20), g = makeGame({ rnd: seeded(seed), emit: (e) => ev.push({ ...e, t }) }), H = Array.from({ length: n }, (_, i) => ({ pid: `p${i}`, h: person(seed * 50 + i, hand), r: seeded(seed + i * 7), goal: null })); let t = 0;
  H.forEach((p) => g.person(p.pid)); g.build(level, { wide: WIDE, left: 0, top: .29, bottom: .87, k }, 0); g.go(0); const end = secs || ROUNDS[level - 1].secs + 1, dt = 1 / 60;
  while (t < end && g.phase === 'play') { t += dt; g.step(t); for (const a of H) { const p = g.person(a.pid), o = p.hold, here = a.h.where(); let goal = here, v = 0, grip = false; const frozen = g.yeti !== 'sleep';
    if (o) { const T = g.tunnels[o.tun], q = into(T, o.x, o.y, o.r).near, next = T.path.find((z) => z.s > q.s + .055) || T.path[T.path.length - 1]; grip = true; if (frozen && freeze) { a.stay = a.stay || { ...here }; goal = a.stay; v = .1; } else { a.stay = null; goal = next; v = .13; } }
    else if (!frozen || !freeze) { a.stay = null; if (!a.goal || a.goal.by || !g.things.includes(a.goal)) { const F = g.things.filter((z) => !z.by && !z.back); a.goal = F[Math.floor(a.r() * F.length)] || null; } if (a.goal) { goal = a.goal; v = 1.2; grip = Math.hypot(here.x - goal.x, here.y - goal.y) < .03 && t > p.stun; } } else { a.stay = a.stay || { ...here }; goal = a.stay; v = .1; }
    const q = a.h.go(goal, v, dt); g.hand(a.pid, q.x, q.y, t, grip); } }
  return { g, ev, t, n: (ty) => ev.filter((e) => e.type === ty).length };
}
// How many of the treasures somebody takes hold of come out whole.
const rate = (level, hand) => { let out = 0, crack = 0, secs = 0; for (let s = 1; s <= 12; s++) { const o = play({ level, seed: s, hand }); out += o.n('out'); crack += o.n('crack'); secs += o.g.person('p0').secs; } return { made: out / Math.max(1, out + crack), out: out / 12, each: secs / Math.max(1, out + crack) }; };
const show = (r) => `${Math.round(r.made * 100)}% come out, ${r.out.toFixed(1)} a round, ${r.each.toFixed(1)} s each`;
const HANDS = { steady: { sway: .2, shake: .05 }, usual: { sway: .35, shake: .1 }, shaky: { sway: .55, shake: .22 }, old: { sway: .8, shake: .35, pace: .8 }, rushed: { sway: .4, shake: .12, pace: 2.4 } }, Q = {};
for (const h in HANDS) Q[h] = [1, 2, 3].map((l) => { const r = rate(l, HANDS[h]); console.log('    ', h.padEnd(7), 'round', l, show(r)); return r; });
ok('a usual hand manages round one', Q.usual[0].made > .85); ok('and about half or more of round three', Q.usual[2].made > .6); ok('a steady hand is better than a shaky one in round three', Q.steady[2].made > Q.shaky[2].made + .15); ok('a shaky hand still gets things out in round one', Q.old[0].made > .5); ok('rushing costs', Q.rushed[2].made < Q.usual[2].made);
{ const a = ['near', 'middle', 'far'].map((s) => rate(2, { ...HANDS.usual, seat: SEAT[s] })); ok('near or far, the same chance', Math.max(...a.map((x) => x.made)) - Math.min(...a.map((x) => x.made)) < .2, a.map((x) => `${Math.round(x.made * 100)}%`).join(' ')); }
{ const a = rate(2, { ...HANDS.usual, late: .3 }), b = rate(2, { ...HANDS.usual, hz: 2.6 }); console.log('     slow projector (100 ms more):', show(a)); console.log('     with the sword’s smoothing:', show(b)); }
/* ---------- the rules ---------- */
for (const n of [1, 3, 8, 20]) { const o = play({ n, level: 2, seed: n, hand: HANDS.usual }); const T = o.g.table(); ok(`${n} at once: ends by itself, and everybody gets some`, o.g.phase === 'rest' && T.filter((p) => p.grabs).length === n && T.every((p) => p.pts >= 0), `out ${o.n('out')}, cracks ${o.n('crack')}, he woke ${o.n('look')}×, points ${T[0].pts} to ${T[n - 1].pts}`); ok(`${n}: points add up`, T.every((p) => p.pts === Math.max(0, o.ev.filter((e) => e.pid === p.pid && e.pts).reduce((s, e) => s + e.pts, 0)))); ok(`${n}: every treasure once`, new Set(o.ev.filter((e) => e.type === 'out').map((e) => e.o.id)).size === o.n('out')); }
{ let s = 0, c = 0, held = 0; for (let i = 1; i < 15; i++) { const o = play({ n: 4, level: 2, seed: i, hand: HANDS.usual }); s += o.n('steady'); c += o.n('caught'); held += o.n('look'); } ok('who holds still when he looks is safe', s > 10 && c < s * .15, `he looked ${held}×, ${s} steady, ${c} caught`); const o = play({ n: 4, level: 1, seed: 3, hand: HANDS.usual, freeze: false }); ok('who goes on is caught', o.n('caught') >= 2, o.n('caught')); }
{ const g = makeGame({ rnd: seeded(2) }); g.person('a'); g.build(1, { wide: WIDE, left: 0, top: .29, bottom: .87 }, 0); g.go(0); const o = g.things[0]; let t = 0; const at = (x, y, grip, n = 1) => { for (let i = 0; i < n; i++) { t += 1 / 60; g.step(t); g.hand('a', x, y, t, grip); } };
  at(o.hx, o.hy, false, 5); at(o.hx, o.hy, true, 3); ok('closing the tongs takes hold', g.person('a').hold === o); at(o.hx, o.hy, false, 4); at(o.hx, o.hy, true, 3); ok('a thumb that slips for a moment keeps it', g.person('a').hold === o); at(o.hx, o.hy, false, 14); ok('letting go lets go', !g.person('a').hold && !g.person('a').cracks);
  at(o.hx, o.hy, true, 3); at(o.hx + .5, o.hy, true, 1); ok('straight through a wall cracks', g.person('a').cracks === 1); at(o.hx, o.hy, true, 120); ok('after a crack the thumb has to come up first', !g.person('a').hold); at(o.hx, o.hy, false, 3); at(o.hx, o.hy, true, 3); ok('and then it goes on', !!g.person('a').hold); for (let i = 0; i < 120; i++) { t += 1 / 60; g.step(t); } ok('a phone that went quiet lets go without a crack', !g.person('a').hold && g.person('a').cracks === 1); }
console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0);
