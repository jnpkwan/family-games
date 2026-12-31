// Hands Off My Coke!: the other generation has all the Coke on its table. Run over the line, take one, and get it back to your own half before somebody catches you.
// No page in here (steal.js has that). It's Eclipse, small and for one: on their half they catch you, on your half you catch them. The other five are the computer's.
import { makeFloor, walk, body, R, DT } from './roam.js';
import { STEAL } from './content.js';
export const W = 9, H = 11.6, LINE = H / 2, GOAL = STEAL.goal, SECONDS = STEAL.seconds;
const SPEED = 4.3, CARRY = .9, GRAB = .68, CATCH = R * 2 + .02, THEIRS = 1.15, OURS = H - 1;
// guard = how fast the ones who guard the Coke run, when nothing has been taken yet and when nine have. see = how far away they notice you, in tiles.
// puff = seconds one of them can run after you before they're out of breath. raid = seconds between two times that somebody comes for yours. crate and the rest are in the way, the same on both halves.
// The surprises: shoe = where a slipper turns up on your half. Whoever has it throws it at the first one who comes close, and that one sits down for a while. show = seconds between two fireworks: they all look up, and nobody guards anything.
// beast = who gets loose on their half once so many Cokes are home, and how fast. It only knocks you over, and it doesn't care whose side you're on.
export const FIELDS = [
  { guard: [1.5, 2.8], see: [1.9, 3.3], puff: 1.6, raid: 16, shoe: [[4.5, 6.7], [1.1, 6.6], [7.9, 6.6]], show: 17, beast: { k: 'goat', at: 4, v: 2.3 }, things: [['crate', 2.2, 4.0], ['crate', 6.8, 4.0], ['crate', 2.2, 7.6], ['crate', 6.8, 7.6]] },
  { guard: [1.55, 2.85], see: [1.9, 3.35], puff: 1.6, raid: 15, shoe: [[1.4, 6.6], [7.6, 6.6], [4.5, 6.5]], show: 19, beast: { k: 'pig', at: 3, v: 2.5 }, things: [['table', 4.5, 3.9], ['bush', .8, 2.9], ['bush', 8.2, 2.9], ['table', 4.5, 7.7], ['bush', .8, 8.7], ['bush', 8.2, 8.7]] },
  { guard: [1.6, 2.9], see: [1.9, 3.4], puff: 1.65, raid: 14, shoe: [[4.5, 6.6], [7.9, 6.5], [1.1, 6.5]], show: 21, beast: { k: 'goat', at: 2, v: 2.9 }, things: [['karaoke', 4.5, 3.5], ['plant', 1.6, 4.3], ['plant', 7.4, 4.3], ['karaoke', 4.5, 8.1], ['plant', 1.6, 7.3], ['plant', 7.4, 7.3]] },
];
export const WARM = { guard: [1.3, 1.3], see: [1.8, 1.8], puff: 1.2, raid: 0, goal: 3, shoe: [[4.5, 7.0]], show: 14, things: [['crate', 2.4, 3.9], ['crate', 6.6, 3.9]] };
const GUARDS = [[2.4, 3.0], [6.6, 3.0]], MATES = [[2.7, 9.1], [6.3, 9.1]], BASE = [W / 2, H - 1.75];
export const AWE = 2.8, FLY = .28, SAT = 3; // seconds: looking at the fireworks, a slipper in the air, and sitting down after one

// got = how many are home already (after a reload).
export function makeSteal(K, got = 0) {
  const goal = K.goal || GOAL, F = makeFloor({ w: W, y0: 1.1, y1: H - 1, things: [...K.things] }), me = body(...BASE, { who: 'me', team: 0, out: 0, safe: 0, has: -1, joy: 0 });
  const spot = (i, n = goal) => W / 2 + (i - (n - 1) / 2) * .56, I = Array.from({ length: goal }, (_, i) => ({ i, k: i % 2 ? 'bottle' : 'can', x: spot(i), at: i < got ? 'ours' : 'theirs' }));
  const guards = GUARDS.map(([x, y], n) => body(x, y, { who: 'foe', n, team: 1, hx: x, hy: y, rest: 0 })), mates = K.raid ? MATES.map(([x, y], n) => body(x, y, { who: 'mate', n, team: 0, hx: x, hy: y, rest: 0 })) : [], raider = K.raid ? body(W / 2, 1.9, { who: 'foe', n: 2, team: 1, has: -1, out: 0, next: K.raid * .6, on: false }) : null;
  const shoe = K.shoe ? { at: 'gone', n: 0, next: 3, x: 0, y: 0 } : null, beast = K.beast ? { ...K.beast, x: -1.2, y: LINE - .95, vx: K.beast.v, vy: 0, on: false } : null;
  let events = [], t = 0, caught = 0, grabbed = 0, stun = 0, calmed = 0, shows = 0; const S = { get t() { return t; }, get caught() { return caught; }, get awe() { return K.show ? t % K.show >= K.show - AWE : false; }, get stun() { return stun; }, shoe, beast, me, I, F, K, goal, guards, mates, raider, spot };
  const say = (k, o) => events.push({ k, x: me.x, y: me.y, ...o }), home = () => I.filter((c) => c.at === 'ours').length, theirs = () => I.filter((c) => c.at === 'theirs'), near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
  // Where to run to cut somebody off.
  const ahead = (g, p, v) => { const d = Math.hypot(p.x - g.x, p.y - g.y) / (v + 1.5); return [p.x + p.vx * d * .55, p.y + p.vy * d * .55]; };
  function step(want) {
    t += DT; const n = Math.min(1, home() / 9), v = K.guard[0] + (K.guard[1] - K.guard[0]) * n, far = K.see[0] + (K.see[1] - K.see[0]) * n; me.safe = Math.max(0, me.safe - DT); me.joy = Math.max(0, me.joy - DT); stun = Math.max(0, stun - DT); calmed = Math.max(0, calmed - DT); const awe = S.awe; if (awe && shows < Math.ceil(t / K.show)) { shows = Math.ceil(t / K.show); say('show'); }
    // Caught: a moment on the way back, and off you go again.
    if (me.out > 0) { me.out = Math.max(0, me.out - DT); if (!me.out) { [me.x, me.y] = BASE; me.vx = me.vy = 0; me.dir = -Math.PI / 2; me.safe = .6; say('back'); } } else {
      walk(me, F, stun > 0 ? null : want, SPEED * (me.has >= 0 ? CARRY : 1));
      if (me.has < 0 && me.y < THEIRS + .55) { const c = theirs().filter((q) => Math.abs(q.x - me.x) < GRAB).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0]; if (c) { c.at = 'me'; me.has = c.i; me.safe = .55; grabbed++; say('grab', { c }); } }
      if (me.has >= 0 && me.y > LINE + .12) { const c = I[me.has]; c.at = 'ours'; c.when = t; me.has = -1; me.joy = .7; say('home', { c, n: home() }); }
    }
    // The two who guard it. Whoever has just caught somebody has to catch their breath.
    const prey = !awe && me.out <= 0 && me.y < LINE - .1 ? me : null; if (shoe) slipper(prey); if (beast) loose();
    guards.forEach((g) => {
      g.rest = Math.max(0, g.rest - DT); if (g.run > K.puff) { g.run = 0; g.rest = 1.1; say('tired', { by: g }); } const post = [g.hx + Math.sin(t * .9 + g.n * 2.4) * 1.15, g.hy + Math.cos(t * .6 + g.n) * .3], hunts = prey && !g.rest && Math.hypot(prey.x - g.x, prey.y - g.y) < far + (prey.has >= 0 ? 1.2 : 0); g.hunts = !!hunts; g.run = hunts ? (g.run || 0) + DT : Math.max(0, (g.run || 0) - DT * .7);
      const to = hunts ? ahead(g, prey, v) : post; to[1] = Math.min(LINE - .35, to[1]); walk(g, F, g.rest > .3 || awe ? null : { go: F.reach(...to) }, hunts ? v : Math.min(v, 1.7)); g.y = Math.min(g.y, LINE - .3);
      if (prey && !g.rest && me.out <= 0 && me.safe <= 0 && near(g, me, CATCH)) { caught++; if (me.has >= 0) { I[me.has].at = 'theirs'; } const lost = me.has; me.has = -1; me.out = 1.25; g.rest = 1.7; say('caught', { by: g, lost }); }
    });
    if (raider && !awe) raid(v); }
  // The slipper: it lies there, somebody has it, or it's on its way.
  function slipper(prey) {
    if (shoe.at === 'gone' && t > shoe.next) { shoe.at = 'floor'; [shoe.x, shoe.y] = K.shoe[shoe.n++ % K.shoe.length]; say('slipper'); }
    if (shoe.at === 'floor' && me.out <= 0 && near(shoe, me, GRAB)) { shoe.at = 'me'; say('armed'); }
    if (shoe.at === 'me' && prey) { const g = guards.filter((q) => q.rest < .3 && near(q, me, 2.1)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; if (g) { shoe.at = 'air'; shoe.to = g; shoe.from = [me.x, me.y]; shoe.t = t; say('throw'); } }
    if (shoe.at === 'air' && t - shoe.t >= FLY) { const g = shoe.to; g.rest = SAT; g.run = 0; g.hit = t; g.vx = g.vy = 0; shoe.at = 'gone'; shoe.next = t + 10; say('hit', { by: g }); }
  }
  // The one that got loose: to and fro in front of the line, on their half.
  function loose() { const b = beast; if (!b.on) { if (home() < b.at) return; b.on = true; say('beast', { by: b }); } b.x += b.vx * DT; if (b.x > W - .5) b.vx = -b.v; if (b.x < .5) b.vx = b.v; if (me.out <= 0 && !calmed && near(b, me, .56)) { stun = .6; calmed = 1.8; const d = Math.hypot(me.x - b.x, me.y - b.y) || 1; me.vx = (me.x - b.x) / d * 4 + Math.sign(b.vx) * 2; me.vy = (me.y - b.y) / d * 4; say('butt', { by: b }); } }
  // One of them comes for yours now and then. Your two teammates go after them, and so can you: touch them on your half.
  function raid(v) {
    const p = raider; if (p.out > 0) { p.out -= DT; if (p.out <= 0) { p.x = W / 2; p.y = 1.9; p.vx = p.vy = 0; } } else {
      if (!p.on && t > p.next && home() > 0) { p.on = true; p.side = (p.side || 0) + 1; say('raid', { by: p }); }
      const pile = I.filter((c) => c.at === 'ours'), lane = p.side % 2 ? .9 : W - .9; let to;
      if (!p.on) to = [W / 2 + Math.sin(t * .8) * 2.2, LINE - .9]; else if (p.has >= 0) to = [lane, LINE - .6]; else if (!pile.length) { p.on = false; p.next = t + K.raid; to = [W / 2, LINE - .9]; } else to = p.y < LINE + 1.6 && Math.abs(p.x - lane) > .6 ? [lane, LINE + .4] : [pile[pile.length - 1].x, OURS + .2];
      walk(p, F, { go: F.reach(...to) }, p.on ? 3.1 : 1.6);
      if (p.on && p.has < 0 && p.y > OURS - .5) { const c = pile.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (c && Math.abs(c.x - p.x) < GRAB) { c.at = 'foe'; p.has = c.i; say('took', { c, by: p }); } }
      if (p.on && p.has >= 0 && p.y < LINE - .1) { I[p.has].at = 'theirs'; p.has = -1; p.on = false; p.next = t + K.raid; say('lost', { by: p, n: home() }); }
      if (p.on && p.y > LINE + .1) { const who = [me.out <= 0 ? me : null, ...mates].find((m) => m && near(m, p, CATCH + (m === me ? .12 : 0))); if (who) { if (p.has >= 0) { I[p.has].at = 'ours'; I[p.has].when = t; } const saved = p.has >= 0; p.has = -1; p.on = false; p.out = 1.6; p.next = t + K.raid; if (who === me) me.joy = .7; say('tagged', { by: who, saved, px: p.x, py: p.y }); } }
    }
    mates.forEach((m) => { const hunts = p.on && p.out <= 0 && p.y > LINE - .4, to = hunts ? (m.n === p.side % 2 ? ahead(m, p, 2.6) : [p.x * .4 + m.hx * .6, OURS - .9]) : [m.hx + Math.sin(t * .8 + m.n * 2) * .8, m.hy]; to[1] = Math.max(LINE + .4, to[1]); walk(m, F, { go: F.reach(...to) }, hunts ? 2.45 : 1.4); m.y = Math.max(m.y, LINE + .3); });
  }
  return Object.assign(S, { step, home, grabs: () => grabbed, done: () => home() >= goal || t >= SECONDS, take: () => { const e = events; events = []; return e; } });
}
// Somebody who plays it by themselves. care = how far away they start to step aside, nap = seconds they need to think.
export function helper(S, { care = 1.7, nap = 0 } = {}) {
  let side = 1, wait = 0, was = -2; return () => { const B = S.beast, H = S.shoe;
    const { me, I, guards, F } = S; if (me.out > 0) return null; if (me.has !== was) { was = me.has; wait = S.t + nap; } if (S.t < wait) return null;
    if (H && H.at === 'floor' && me.has < 0 && me.y > LINE) return { go: F.reach(H.x, H.y) }; if (B && B.on && me.y > LINE - 2 && me.y < LINE + .6 && Math.abs(B.x + B.vx * .3 - me.x) < .95) { const back = me.y > B.y ? Math.PI / 2 : -Math.PI / 2; return { a: back, m: Math.abs(me.y - B.y) < .9 ? 1 : 0 }; }
    const mid = me.has >= 0, L = I.filter((c) => c.at === 'theirs'); let goal; if (mid) goal = [me.x, LINE + .5]; else if (!L.length) return null; else { const open = (x) => Math.min(...guards.map((g) => Math.hypot(g.x - x, (g.y - 1.2) * .6))); goal = [L.sort((a, b) => open(b.x) - Math.abs(b.x - me.x) * .25 - open(a.x) + Math.abs(a.x - me.x) * .25)[0].x, THEIRS]; }
    let [gx, gy] = F.next(me, ...F.reach(...goal)), ux = gx - me.x, uy = gy - me.y; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
    if (me.y < LINE + .6) guards.forEach((g) => { if (g.rest > .3) return; const ax = me.x - (g.x + g.vx * .22), ay = me.y - (g.y + g.vy * .22), d = Math.hypot(ax, ay) || .01; if (d > care) return; const k = (care - d) / care * 2.6, turn = Math.sign(ax * uy - ay * ux) || side; ux += ax / d * k + -ay / d * k * .7 * -turn; uy += ay / d * k + ax / d * k * .7 * -turn; });
    return { a: Math.atan2(uy, ux), m: 1 };
  };
}
