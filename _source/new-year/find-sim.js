// Where's My Coke?: the lights are out, and 10 Cokes are somewhere in the dark. Walk around with a flashlight and pick them up.
// No page in here (find.js has that). It's the same walking as in the other two games, in places that are bigger than the screen.
import { makeFloor, walk, body, stroll, R, DT } from './roam.js';
const SPEED = 4.3, PICK = .66, CALF = .28;
export const EVERY = 12, GLOW = 1.9; // a firework every so many seconds, and how long it lights everything up
const w = (x, y, a, b) => ['wall', x, y, a, b], row = (k, y, ...X) => X.map((x) => [k, x, y]);
// w, h in tiles. The last Coke is the golden one. fakes = things that only look like a Coke. every = seconds between two fireworks. light = how far the flashlight reaches. help = seconds without a find before an arrow shows the way. deep = how dark it is.
// A Coke with two more numbers goes to that other place once so many are found (move). has = the Coke that somebody walks around with: touch them to get it.
// roam = whoever walks around in the dark: bump into one and your flashlight goes out for a moment.
export const PLACES = {
  room: { w: 9, h: 9, start: [4.5, 7.6], things: [['sofa', 2.2, 2.6], ['table', 6.4, 4.4], ['plant', .6, .7], ['tv', 6.6, .6], ['sack', 1.0, 6.0]], roam: [], coke: [['can', 2.2, 1.9], ['bottle', 7.9, 2.4], ['goldbottle', 6.4, 3.6]], fakes: [['blue', 3.4, 5.4]] },
  house: { w: 13, h: 14, start: [6.5, 10.2], every: 15, light: .84, help: 15, deep: .97, things: [w(1.3, 7, 2.6, .3), w(6.5, 7, 4.6, .3), w(11.7, 7, 2.6, .3), w(6.5, 1.2, .3, 2.4), w(6.5, 5.7, .3, 2.4), w(6.5, 8.15, .3, 2.1), w(6.5, 12.6, .3, 2.8),
    ['tv', 3.2, .6], ['sofa', 3.2, 3.2], ['plant', .6, .6], ['lamp', 5.8, .6], ['piano', 1.3, 5.6], ['karaoke', 5.6, 5.9], ['fridge', 7.4, .6], ['stove', 8.4, .6], ['table', 10, 3.4], ['water', 12.5, .6], ['rice', 12.5, 1.5], ['crate', 12.3, 6.0], ['crate', 11.5, 6.0], ['sack', 7.3, 6.0],
    ['bed', 1.5, 8.8], ['closet', 5.2, 7.8], ['bear', .6, 10.6], ['bed', 1.5, 12.8], ['case', 4.8, 12.9], ['globe', 5.8, 11.8], ['tub', 8.0, 8.0], ['toilet', 12.4, 8.0], ['washer', 12.3, 10.8], ['washer', 12.3, 11.7], ['pail', 10.9, 13.0], ['plant', 7.2, 13.2], ['tank', 9.4, 11.4]],
    roam: [{ k: 'kid', n: 0, v: 1.7, L: [[1.4, 10.6], [5.4, 10.4], [10.6, 10.0]] }, { k: 'chicken', v: 1.5, L: [[7.4, 2.0], [11.6, 2.2]] }],
    coke: [['can', 5.0, 1.7], ['bottle', 3.2, 2.45], ['can', .6, 4.4], ['can', 10.0, 2.6], ['bottle', 12.4, 4.4], ['bottle', 9.0, 6.2], ['can', 3.2, 13.5], ['bottle', 3.0, 7.9], ['can', 11.0, 8.4], ['goldbottle', 8.6, 13.2]], fakes: [['blue', 1.6, 2.0], ['ketchup', 9.6, .7], ['green', 4.4, 11.8], ['orange', 9.4, 10.5], ['tomato', 11.0, .8], ['paint', 11.8, 12.9], ['hot', 2.4, 4.3]] },
  store: { w: 15, h: 16, start: [7.5, 14.6], every: 17, light: .78, help: 18, deep: .98, move: 5, things: [w(4, 3.4, 5, .6), w(11, 3.4, 5, .6), w(4, 6.4, 5, .6), w(11, 6.4, 5, .6), w(4, 9.4, 5, .6), w(11, 9.4, 5, .6), ...row('fridge', .6, 1, 1.9, 2.8, 3.7, 4.6), ...row('crate', .6, 9.6, 10.3), ['rice', 12.2, .6], ['rice', 12.8, .6], ['sack', 13.5, .6], ['sack', 14.2, .7],
    ['table', 3.0, 12.4], ['table', 7.5, 12.4], ['table', 12.0, 12.4], ['water', 14.5, 7.9], ['water', 14.5, 8.6], ['box', .6, 5.0], ['box', .6, 11.0], ['box', 1.3, 11.0], ['plant', .6, 15.0], ['plant', 14.4, 15.0], ['safe', 14.3, 11.2], ['crate', 7.5, 1.9], ['pail', .6, 7.9]],
    roam: [{ k: 'kid', n: 0, has: 3, v: 2.4, L: [[1.8, 4.9], [14.0, 4.9]] }, { k: 'kid', n: 1, v: 2.2, L: [[13.0, 10.6], [2.6, 10.6]] }, { k: 'pig', v: 1.5, L: [[7.5, 3.2], [7.5, 11.0]] }],
    coke: [['can', 6.6, 1.0, 2.0, 5.5], ['bottle', 4.2, 2.5, 14.4, 5.6], ['can', 13.9, 2.2, .5, 12.6], ['bottle', 10.2, 5.4], ['can', 1.6, 8.0, 10.6, 5.5], ['bottle', 5.4, 5.4, 12.0, 11.6], ['can', 12.4, 8.4, 2.8, 8.5], ['bottle', 3.0, 11.6, 9.6, 8.5], ['can', 13.6, 13.8, 5.4, 2.5], ['goldbottle', 9.4, 11.5, 12.8, 2.5]], fakes: [['tomato', 8.6, .8], ['blue', 8.0, 5.0], ['orange', 5.8, 8.3], ['green', 10.6, 11.7], ['paint', 1.4, 13.6], ['tomato', 2.4, 2.6], ['ketchup', 12.8, 5.5], ['hot', 3.6, 5.5], ['extinguisher', 14.3, 9.8], ['tomato', 11.2, 8.5], ['blue', 5.0, 11.4]] },
  street: { w: 18, h: 18, start: [9, 16.6], every: 18, light: .74, help: 20, deep: .985, move: 5, things: [['tree', 1.6, 1.6], ['palm', 5.2, 1.2], ['tree', 9.4, 1.4], ['palm', 13.0, 1.4], ['tree', 16.4, 1.8], ...row('bush', 3.4, 3.0, 7.2, 11.4, 15.0), w(2.4, 5.3, 3.8, .3), w(8.6, 5.3, 4.0, .3), w(14.8, 5.3, 4.2, .3),
    ['table', 3.0, 7.6], ['lechon', 7.2, 7.4], ['table', 11.4, 7.6], ['karaoke', 15.4, 7.2], ['pool', 5.2, 10.4], ['crate', 9.2, 10.0], ['crate', 9.9, 10.0], ['pool', 13.4, 10.6], ['rock', 1.2, 11.2], ['mail', 16.8, 10.0], w(3.4, 13.0, 4.4, .3), w(10.0, 13.0, 4.6, .3), w(15.8, 13.0, 3.4, .3), ['bush', 2.0, 15.0], ['tree', 5.6, 15.4], ['rock', 12.6, 15.6], ['tree', 15.8, 15.4], ['bush', 16.9, 17.0], ['sack', 1.0, 17.0]],
    roam: [{ k: 'goat', has: 7, v: 2.2, L: [[2.0, 4.2], [16.0, 4.2]] }, { k: 'kid', n: 0, has: 4, v: 2.7, L: [[1.4, 8.7], [16.0, 8.7]] }, { k: 'kid', n: 1, v: 2.1, L: [[15.8, 11.9], [2.4, 11.9]] }, { k: 'pig', v: 1.6, L: [[7.6, 14.4], [13.8, 14.4]] }],
    coke: [['can', 2.2, .9, 13.4, 9.6], ['bottle', 7.3, 2.6, 2.9, 6.8], ['can', 15.0, 2.6, 7.2, 16.4], ['bottle', 4.4, 6.6, 16.6, 14.9], ['can', 11.6, 6.6], ['bottle', 16.8, 8.2, 11.4, 12.3], ['can', 5.4, 9.5, 14.7, 4.5], ['bottle', 1.4, 14.2], ['can', 13.8, 16.6, 9.0, 4.5], ['goldbottle', 9.4, 9.1, 17.2, 1.6]], fakes: [['green', 11.2, 1.0], ['blue', 6.4, 4.4], ['ketchup', 8.9, 6.7], ['grape', 16.6, 11.8], ['orange', 4.0, 16.6], ['extinguisher', 3.0, 4.5], ['hot', 12.9, 6.7], ['tomato', 8.4, 12.3], ['paint', 14.4, 14.4], ['candle', 1.2, 8.0], ['thermos', 4.6, 14.4], ['ketchup', 11.0, 3.9]] }
};
// found = the numbers of the Cokes they have already (after a reload).
export function makeFind(K, found = []) {
  const every = K.every || EVERY, F = makeFloor({ w: K.w, y0: .42, y1: K.h - .4, things: K.things }), me = body(...K.start, { stun: 0, safe: 0, dir: -Math.PI / 2 }), I = K.coke.map(([k, x, y, x2, y2], i) => ({ i, k, x, y, to: x2 ? [x2, y2] : null, gold: k.startsWith('gold'), got: found.includes(i) })), fakes = K.fakes.map(([k, x, y], i) => ({ i, k, x, y, got: false }));
  let events = [], t = 0, since = 0, wrong = 0; const S = { get t() { return t; }, get wrong() { return wrong; }, me, I, F, K, fakes, every, out: 0, moved: false, hint: -1, roam: K.roam.map((r) => ({ ...r, ...stroll(r.L, r.v, 0) })) }, say = (k, o) => events.push({ k, x: me.x, y: me.y, ...o }), left = () => I.filter((c) => !c.got), near = (c, r) => Math.hypot(c.x - me.x, c.y - me.y) < r;
  // The rest of them go somewhere else. after = the page was closed in between, so they're there already.
  function shuffle(after) { if (!K.move || S.moved || I.length - left().length < K.move) return; S.moved = true; left().forEach((c) => { if (!c.to) return; if (!after) c.was = [c.x, c.y]; [c.x, c.y] = c.to; }); S.hint = -1; if (!after) say('moved', { L: left().filter((c) => c.was) }); }
  const carry = () => S.roam.forEach((r) => { const c = r.has === undefined ? null : I[r.has]; if (c && !c.got) { c.x = r.x; c.y = r.y; c.by = r; } });
  function step(want, help = K.help || 14) {
    t += DT; me.stun = Math.max(0, me.stun - DT); me.safe = Math.max(0, me.safe - DT); S.out = Math.max(0, S.out - DT); S.roam.forEach((r) => Object.assign(r, stroll(r.L, r.v, t))); carry(); walk(me, F, me.stun > 0 ? null : want, SPEED);
    if (me.safe <= 0) for (const r of S.roam) if (near(r, CALF + R) && !(r.has >= 0 && !I[r.has].got)) { const d = Math.hypot(r.x - me.x, r.y - me.y) || 1; me.stun = .3; me.safe = 2; S.out = 1.3; me.vx = (me.x - r.x) / d * 3; me.vy = (me.y - r.y) / d * 3; say('bump', { who: r }); break; }
    I.forEach((c) => { if (!c.got && near(c, PICK)) { c.got = true; since = t; S.hint = -1; if (c.by) me.safe = 1.5; say('got', { c, n: I.length - left().length }); } }); shuffle();
    fakes.forEach((c) => { if (!c.got && near(c, PICK - .14)) { c.got = true; c.when = t; wrong++; say('fake', { c }); } });
    if (S.hint < 0 && t - since > help) { const L = left().sort((a, b) => a.gold - b.gold || Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)); if (L.length) { S.hint = L[0].i; say('hint', { c: L[0] }); } }
  }
  carry(); shuffle(true); return Object.assign(S, { step, left, found: () => I.filter((c) => c.got).map((c) => c.i), done: () => !left().length, take: () => { const e = events; events = []; return e; } });
}
// How bright it is outside at t seconds: 0 is dark, 1 is right after a firework.
export const flash = (t, every = EVERY) => { const u = (t + every - 1.2) % every; return u < .12 ? u / .12 : u < GLOW ? (1 - (u - .12) / (GLOW - .12)) ** 1.4 : 0; };
// Somebody who plays it by themselves. They know where everything is, so they're faster than anybody can be. think = seconds they look around after each one.
export function helper(S, { think = 0 } = {}) {
  let was = -1, rest = 0; return () => { const { me } = S, L = S.left(); if (!L.length) return null; if (L.length !== was) { was = L.length; rest = S.t + think; } if (S.t < rest) return null; const c = L.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; return { go: S.F.reach(c.x, c.y) }; };
}
