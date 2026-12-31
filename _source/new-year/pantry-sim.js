// Home Sweet Coke!: the groceries are by the door, and all the Coke has to go on the pantry shelves: cans with cans, bottles with bottles, cases with cases.
// No page in here (pantry.js has that). It's Haven, small and for one: three kitchens, each with something else in the way.
import { makeFloor, walk, body, stroll, R, DT } from './roam.js';
export const W = 9, H = 10.6, HOLDS = 3, KINDS = ['can', 'bottle', 'pack'];
const SPEED = 4.3, HEAVY = .055, PICK = .62, REACH = 1.05, CALF = .3;
// twist = what happens once so many are away: 'swap' = two shelves change places, 'more' = the last ones (late) arrive at the door, 'dark' = a brownout for a few seconds. shook = the ones somebody shook: they spray if they're held too long.
// It goes by how many are away and not by the clock, so it's the same for everybody.
// shelf = which kind goes on the left, in the middle and on the right. in the way: a pet or a cousin, along a line of points, tiles a second.
// chase = this one comes after you instead, backs off for a moment once it has got you, stops now and then, and never goes all the way to the shelves.
export const KITCHENS = [
  { shelf: ['can', 'bottle', 'pack'], things: [['table', 4.5, 4.6], ['plant', .5, 2.6], ['rice', 8.5, 5.6], ['sack', 2.2, 6.4]], roam: [{ k: 'chicken', v: 2.0, L: [[.8, 3.4], [8.2, 3.4]] }, { k: 'pig', v: 1.7, L: [[8.2, 6.9], [3.0, 6.9]] }], late: 4, shook: [1, 8], twist: [[4, 'swap', 0, 1], [8, 'more'], [11, 'swap', 1, 2]],
    coke: [['can', 1.3, 8.2], ['can', 2.2, 9.5], ['can', 3.4, 8.7], ['can', 4.3, 9.8], ['can', 5.4, 8.6], ['can', 7.6, 9.6], ['bottle', 1.0, 9.6], ['bottle', 2.8, 7.7], ['bottle', 4.6, 7.9], ['bottle', 6.4, 9.6], ['bottle', 7.9, 7.9], ['bottle', 6.6, 7.6], ['pack', 3.3, 9.9], ['pack', 5.5, 9.8], ['pack', 8.3, 8.8]] },
  { shelf: ['pack', 'can', 'bottle'], things: [['table', 2.6, 3.6], ['table', 6.4, 5.6], ['stove', .6, 6.2], ['water', 8.5, 3.0], ['sack', 4.6, 4.6]], roam: [{ k: 'chicken', v: 2.1, L: [[.8, 4.75], [8.2, 4.45]] }, { k: 'pig', v: 1.9, L: [[8.2, 7.1], [.8, 7.3]] }, { k: 'kid', n: 0, v: 2.6, L: [[.8, 2.4], [8.0, 2.2]] }, { k: 'goat', v: 1.6, chase: 1, L: [[4.5, 6.2]] }], late: 5, shook: [2, 4, 7, 9], twist: [[3, 'swap', 1, 2], [6, 'dark'], [8, 'more'], [11, 'swap', 0, 2]],
    coke: [['can', 1.0, 9.7], ['can', 2.4, 8.4], ['can', 3.6, 9.6], ['can', 5.2, 8.4], ['can', 6.6, 9.8], ['can', 8.1, 8.3], ['bottle', 1.4, 8.5], ['bottle', 2.3, 9.8], ['bottle', 4.4, 8.9], ['bottle', 5.6, 9.7], ['bottle', 7.2, 8.6], ['bottle', 8.3, 9.6], ['pack', 3.4, 8.3], ['pack', 4.6, 10.0], ['pack', 6.3, 8.2]] },
  { shelf: ['bottle', 'pack', 'can'], things: [['sofa', 2.4, 5.7], ['table', 6.6, 3.7], ['karaoke', 8.4, 6.6], ['plant', .5, 3.2], ['sack', 4.5, 3.4], ['water', 4.9, 6.9]], roam: [{ k: 'kid', n: 0, v: 2.7, L: [[.7, 4.4], [5.4, 4.7], [8.2, 5.0]] }, { k: 'kid', n: 1, v: 2.4, L: [[8.2, 7.7], [6.2, 7.6], [.8, 7.3]] }, { k: 'pig', v: 2.1, L: [[.8, 2.4], [8.2, 2.3]] }, { k: 'chicken', v: 2.1, L: [[7.4, 5.9], [4.6, 5.7]] }, { k: 'goat', v: 1.9, chase: 1, L: [[6.4, 5.0]] }], late: 5, shook: [1, 4, 6, 8, 11], twist: [[3, 'swap', 0, 2], [6, 'more'], [8, 'dark'], [10, 'swap', 0, 1], [13, 'swap', 1, 2]],
    coke: [['can', 1.2, 9.8], ['can', 2.0, 8.5], ['can', 3.7, 9.4], ['can', 5.1, 9.9], ['can', 6.6, 8.7], ['can', 8.2, 9.8], ['bottle', .9, 8.7], ['bottle', 2.9, 9.7], ['bottle', 4.4, 8.5], ['bottle', 5.8, 9.0], ['bottle', 7.3, 9.6], ['bottle', 8.3, 8.6], ['pack', 3.0, 8.5], ['pack', 4.4, 9.8], ['pack', 6.2, 9.9]] },
];
// The practice kitchen: five things, nobody in the way, and one of each surprise.
export const WARM = { shelf: ['can', 'bottle', 'pack'], things: [['table', 4.5, 4.8]], roam: [], shook: [3], twist: [[2, 'swap', 0, 1]], coke: [['can', 2.0, 8.8], ['can', 3.4, 9.6], ['bottle', 4.8, 8.6], ['bottle', 6.2, 9.5], ['pack', 7.4, 8.7]] };
export const SPOT = [1.55, 4.5, 7.45], SLIDE = .9, FUSE = 4.6, BLACK = 6; // the middle of each shelf, and seconds: for two shelves to change places, before a shaken one sprays, and without light

// put = the numbers of the Cokes that are away already (after a reload).
export function makePantry(K, put = []) {
  const F = makeFloor({ w: W, y0: .42, y1: H - .3, things: K.things }), me = body(W / 2, H - 1.5, { stun: 0, safe: 0 }), I = K.coke.map(([k, x, y], i) => ({ i, k, x, y, x0: x, y0: y, at: put.includes(i) ? 'in' : i >= K.coke.length - (K.late || 0) ? 'door' : 'floor', lock: 0, shook: (K.shook || []).includes(i), fuse: 0 })), shelf = [...K.shelf];
  const hold = []; let events = [], t = 0, bumps = 0; const S = { get t() { return t; }, get bumps() { return bumps; }, me, I, F, K, hold, shelf, slide: null, dark: -99, roam: K.roam.map((r) => (r.chase ? { ...r, ...body(...r.L[0]), rest: 0 } : { ...r, ...stroll(r.L, r.v, 0) })) };
  const say = (k, o) => events.push({ k, x: me.x, y: me.y, ...o }), left = () => I.filter((c) => c.at !== 'in').length, room = () => HOLDS - hold.length, shelfOf = (k) => SPOT[shelf.indexOf(k)], next = [...(K.twist || [])];
  // What happens at this many. after = the page was closed in between, so it's happened already.
  function twist(after) { while (next.length && I.length - left() >= next[0][0]) { const [, k, a, b] = next.shift(); if (k === 'swap') { [shelf[a], shelf[b]] = [shelf[b], shelf[a]]; if (!after) { S.slide = { a, b, t }; S.wait = t + SLIDE; hold.forEach((c) => { if (c.fuse) c.fuse += SLIDE; }); } } if (k === 'more') I.forEach((c) => { if (c.at === 'door') { c.at = 'floor'; if (!after) { c.came = t; c.lock = .7; } } }); if (k === 'dark' && !after) S.dark = t; if (!after) say(k, {}); } }
  // One of them falls, a bit away from whatever did it, somewhere it can be picked up again.
  function drop(from) {
    const c = hold.pop(); if (!c) return; const a0 = Math.atan2(me.y - from.y, me.x - from.x); let to = null;
    for (const d of [1.1, .8, 1.4]) for (const o of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 3.1]) { const x = me.x + Math.cos(a0 + o) * d, y = me.y + Math.sin(a0 + o) * d; if (!to && y > 1.6 && F.free(x, y, .34)) to = [x, y]; }
    [c.x, c.y] = to || [me.x, Math.max(1.7, me.y)]; c.at = 'floor'; c.fuse = 0; c.lock = .5; c.fell = t; say('drop', { c, fx: me.x, fy: me.y });
  }
  function step(want) {
    t += DT; me.stun = Math.max(0, me.stun - DT); me.safe = Math.max(0, me.safe - DT);
    S.roam.forEach((r) => { if (!r.chase) { Object.assign(r, stroll(r.L, r.v, t)); return; } r.rest = Math.max(0, r.rest - DT); r.run = r.rest > 0 ? 0 : (r.run || 0) + DT; if (r.run > 5) r.rest = 2.5; if (!r.told && t > 2) { r.told = true; say('chase', { by: r }); } const a = Math.atan2(Math.max(3, me.y) - r.y, me.x - r.x); walk(r, F, r.rest > 3.6 ? { a: a + Math.PI, m: 1 } : r.rest > 0 || t < 2 ? null : { a, m: 1 }, r.v); }); // (in a straight line, so furniture stops it)
    walk(me, F, me.stun > 0 ? null : want, SPEED * (1 - HEAVY * hold.length));
    if (me.safe <= 0) for (const r of S.roam) { const d = Math.hypot(r.x - me.x, r.y - me.y); if (d < CALF + R) { bumps++; me.stun = .45; me.safe = 2; me.vx = (me.x - r.x) / (d || 1) * 3; me.vy = (me.y - r.y) / (d || 1) * 3; say('bump', { who: r }); if (r.chase) r.rest = 5; drop(r); break; } }
    if (me.stun > 0) return;
    // Held too long: it sprays all over the place, and everything falls.
    const b = hold.find((c) => c.fuse && t > c.fuse); if (b) { b.shook = false; me.stun = .7; me.safe = 1.2; say('burst', { c: b }); const a = Math.random() * 6; while (hold.length) drop({ x: me.x + Math.cos(a + hold.length * 2.1), y: me.y + Math.sin(a + hold.length * 2.1) }); return; }
    I.forEach((c) => { if (c.lock) c.lock = Math.max(0, c.lock - DT); });
    if (room() > 0) { const c = I.filter((q) => q.at === 'floor' && !q.lock && Math.hypot(q.x - me.x, q.y - me.y) < PICK).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; if (c) { c.at = 'hand'; hold.push(c); say('pick', { c, n: hold.length }); if (c.shook) { c.fuse = t + FUSE; say('shook', { c }); } } }
    if (me.y < 1.35) { const j = hold.findIndex((c) => Math.abs(shelfOf(c.k) - me.x) < REACH); if (j >= 0 && !(S.wait > t)) { const c = hold.splice(j, 1)[0]; c.at = 'in'; c.when = t; S.wait = t + .07; say('put', { c, n: I.length - left() }); twist(); } }
  }
  twist(true); return Object.assign(S, { step, left, room, shelfOf, done: () => !left(), put: () => I.filter((c) => c.at === 'in').map((c) => c.i), take: () => { const e = events; events = []; return e; } });
}
// Somebody who plays it by themselves, for the moving cards, and to see how fast each kitchen can be done. care = how much they look out.
export function helper(S, { care = 1, think = 0 } = {}) {
  let rest = 0, was = 0; return () => {
    const { me, I, hold } = S, floor = I.filter((c) => c.at === 'floor'); if (hold.length !== was) { was = hold.length; rest = S.t + think; } if (S.t < rest) return null; let go;
    if (hold.some((c) => c.fuse)) { const c = hold.find((q) => q.fuse); go = [S.shelfOf(c.k), .9]; } else if (S.room() > 0 && floor.length && !(hold.length && me.y < 3)) { const last = hold.length ? S.shelfOf(hold[hold.length - 1].k) : 0; const c = floor.sort((a, b) => cost(a) - cost(b))[0]; function cost(q) { return Math.hypot(q.x - me.x, q.y - me.y) + (hold.length ? Math.abs(S.shelfOf(q.k) - last) * .35 : -q.y * .12); } go = [c.x, c.y]; } else if (hold.length) { const L = [...hold].sort((a, b) => Math.abs(S.shelfOf(a.k) - me.x) - Math.abs(S.shelfOf(b.k) - me.x)); go = [S.shelfOf(L[0].k), .9]; } else return null;
    if (care) for (const r of S.roam) { const ax = r.x + r.vx * .3, ay = r.y + r.vy * .3, d = Math.hypot(ax - me.x, ay - me.y), to = Math.atan2(go[1] - me.y, go[0] - me.x), at = Math.atan2(ay - me.y, ax - me.x), o = Math.abs(((to - at + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (r.chase) { if (d < 1.5 * care && o < 1.2 && !r.rest) { const side = Math.sin(to - at) >= 0 ? 1 : -1; return { a: at + side * 1.75, m: 1 }; } continue; } if (d < 1.15 * care && o < 1.1) return { a: at + Math.PI, m: d < .9 ? 1 : 0 }; }
    return { go: S.F.reach(...go) };
  };
}
