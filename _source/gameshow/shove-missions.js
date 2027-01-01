// Brink: the missions. In a mission the round isn't won by shoving but by doing something together, and shoving is how you stop the others. One mission in a round, for the whole team.
// Every mission is one entry in MISSIONS (what it says, where it goes) and one in MAKE (the rules). shove-goals.js calls them the same way as the other ways to win, so the fight, the phones and the computer players know nothing about them. How they look is in shove-missions-view.js.
import { dice } from './shove-places.js';
import { apart } from './shove-shapes.js';
import { R } from './shove-rules.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const CALM = ['pizza', 'choco', 'flan', 'pancake', 'mooncake', 'halohalo', 'ice'], ROOMY = [...CALM, 'donut', 'sushi']; // ROOMY = the same, for a mission that doesn't need the middle
// And places that are lively by themselves, where a mission works as well. No guest comes there.
export const LIVELY = ['tray', 'banig', 'popcorn', 'checkout', 'sandbar', 'banca', 'billiard', 'jeepney', 'rice', 'kite', 'fridge', 'court', 'washer', 'drum', 'treadmill', 'lazy', 'vinyl', 'clock', 'mayon', 'trampoline'];

// name = on the card, line = what to do, with how many it takes, me = what it says on the phone of whoever has it, unit = what the number behind the best one means.
export const MISSIONS = {
  videoke: { name: 'Videoke', up: 'Sing on your own stage. Every second is a point.', shove: 'Shove whoever has the mic and it’s yours. There’s only one.', label: (n) => `Sing for ${n} seconds`, close: 5, many: (f, n) => (n > 15 ? f - 6 : f), faces: { v: ['mic', 'Sing…'], V: ['mic', 'Birit!'] }, me: ['You’ve got the mic!', 'Take it to your stage and sing. Up there your button is the high note.'], most: 'Longest on the mic', unit: ' s', ticks: 1, did: (n) => `sang for ${n} s`, only: CALM },
  lechon: { name: 'Guard the lechon', up: 'Carry their lechon to your table.', shove: 'Shove whoever runs off with yours.', label: (n) => `Steal ${n} lechon`, me: ['You’ve got their lechon!', 'Carry it to your table. A friend beside you makes it lighter.'], most: 'Best lechon thief', did: (n) => `got away with ${n} lechon`, faces: { L: ['lechon', 'Throw'] }, only: ROOMY },
  halo: { name: 'Halo-halo', up: 'Put what your glass shows in your glass.', shove: 'Shove whoever carries what they need.', label: (n) => `Put ${n} things in your glass`, me: ['Got it!', 'Does your glass show this one? Bring it, or throw it in.'], most: 'Best halo-halo maker', did: (n) => `put in ${n}`, many: (f, n) => f + (n > 8 ? 1 : 0), faces: { I: ['glass', 'Throw'] }, only: ROOMY },
  captain: { name: 'Catch the stars', up: 'Grab a star. Your captain’s count double.', shove: 'Shove them away from the stars, their captain first.', label: (n) => `Grab ${n} stars`, me: ['You’re the captain!', 'Every star you grab counts double.'], most: 'Most stars', did: (n) => `grabbed ${n} stars`, many: (f, n) => f + clamp(Math.round((n - 8) / 3), -2, 4), only: ROOMY },
  feed: { name: 'Feed the panda', up: 'Feed the panda a bamboo.', shove: 'Shove whoever carries one. A fed panda rolls over the other team.', label: (n) => `Feed the panda ${n} times`, me: ['You’ve got bamboo!', 'Bring it to the panda, or throw it.'], most: 'The panda’s best friend', did: (n) => `fed the panda ${n} times`, many: (f, n) => f + (n > 4 ? 3 : 0), faces: { A: ['bamboo', 'Throw'] }, only: CALM },
  potluck: { name: 'Potluck', up: 'Bring the dish Tita calls to your table.', shove: 'Shove whoever has it. Both teams want the same one.', label: (n) => `Serve ${n} dishes`, me: ['Got a dish!', 'Is it the one Tita wants? Bring it to your table.'], most: 'Best waiter', did: (n) => `served ${n}`, many: (f, n) => f + (n > 4 ? 2 : 0), faces: { D: ['dish0', 'Throw'] }, only: ROOMY },
  candles: { name: 'Birthday candles', up: 'Stand at one of their candles until it’s out.', shove: 'Shove them away from yours.', label: (n) => `Blow out ${n} candles`, most: 'Best at blowing', did: (n) => `blew out ${n}`, many: (f, n) => f + clamp(Math.round((n - 8) / 2), -3, 6), only: ROOMY },
  lola: { name: 'Walk Lola across', up: 'Walk beside your Lola until she’s on her mat.', shove: 'Shove whoever stands in her way.', label: (n) => `Walk Lola across ${n} times`, ticks: 1, most: 'Best grandchild', unit: ' s', did: (n) => `walked her for ${n} s`, only: ROOMY },
  chairs: { name: 'Trip to Jerusalem', up: 'Sit down when the music stops. Every seat is a point.', shove: 'Shove them off theirs, and take it.', label: (n) => `Get ${n} seats`, most: 'Fastest to a chair', did: (n) => `got ${n} seats`, many: (f, n) => clamp(Math.round(n * 1.6), 3, 16), faces: { S: ['chair', 'Sitting'] }, only: CALM },
  tower: { name: 'Stack the tower', up: 'Put a box on your tower.', shove: 'Shove their tower and a box falls off.', label: (n) => `Stack it ${n} high`, me: ['You’ve got a box!', 'Bring it to your tower.'], most: 'Best builder', did: (n) => `stacked ${n}`, many: (f, n) => (n < 6 ? f - 2 : f), faces: { T: ['crate', 'Throw'] }, only: ROOMY },
  photo: { name: 'Family picture', up: 'Be in the frame at the flash. Every face is a point.', shove: 'Shove them out of the picture.', label: (n) => `Get ${n} faces in the pictures`, most: 'In every picture', did: (n) => `in ${n} pictures`, many: (f, n) => clamp(Math.round(n * 2.2), 4, 24), only: ROOMY },
  jaws: { name: 'Shark attack', up: 'Shove their panda off the edge. The shark is waiting.', shove: 'Shove yours back to the middle.', label: (n) => `Feed their panda to the shark ${n} times`, most: 'Best shark feeder', did: (n) => `fed the shark ${n}`, floor: 1, only: ROOMY, also: ['tray', 'banig', 'court', 'washer', 'lazy', 'sandbar', 'fridge', 'kite'] },
  // The one round that's only shoving. Everybody of theirs who goes down is a point, whoever did it.
  brawl: { name: 'Shove-off', just: 1, up: 'Shove one of them off the edge.', shove: 'Still hanging on? Shove again, or they climb back up.', label: (n) => `Knock ${n} of them off`, many: (f, n) => clamp(n, 4, 20) }
};
// faces = what's on the button of whoever has something, by what role() says about them. floor = half of it falls away, like with the crown.
export const ROLES = Object.assign({}, ...Object.values(MISSIONS).map((o) => o.faces || {}));
Object.values(MISSIONS).forEach((o) => { o.next = 1; o.mission = 1; o.also = o.also || LIVELY.filter((m) => m !== 'trampoline' || o.name !== 'Videoke'); });

// How many it takes. With more people it can be more, or less when there are more of them to stop you.
export const firstOf = (T, kind, n) => { const f = ((T.goals || {})[kind] || {}).first, o = MISSIONS[kind]; return o && o.many ? o.many(f, n) : f; };

// ctx = the same few things of the fight that shove-goals.js gets.
export function makeMission(kind, { P, W, T, S, seed, n, say, knock, fall, drift, now }) {
  const info = MISSIONS[kind], C = Object.assign({ seconds: 75, extra: 15 }, (T.goals || {})[kind], { first: firstOf(T, kind, n) }), r = dice(seed * 17 + 11), things = [], score = [0, 0], up = (p) => p.how === 'u'; let over = null;
  const thing = (o) => { const q = Object.assign({ p: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, n: 0, wait: 0, how: 'u' }, o); things.push(q); return q; }, mates = (k) => P.filter((p) => p.team === k), holds = (p) => things.find((o) => o.p === p) || null, first = r() < .5 ? 1 : 0;
  const done = (k) => { if (over || k < 0) return; over = { win: k, at: now() }; say('wipe', { team: k }); }, point = (k, o, p, m = 1) => { score[k] += m; say('point', { id: p && p.team === k ? p.id : '', team: k, x: o.x, y: o.y, m }); if (score[k] >= C.first || now() > C.seconds) done(k); };
  // Several at the same moment: everybody gets their own, and only then it's decided. As many on both sides goes on.
  const award = (L) => { L.forEach((p) => { score[p.team]++; p.goals++; say('point', { id: p.id, team: p.team, x: p.x, y: p.y, m: 1 }); }); const d = score[0] - score[1]; if (d && (Math.max(...score) >= C.first || now() > C.seconds)) done(d > 0 ? 0 : 1); };
  // What the computer players ask: am I one of the nearest of my team to that?
 const rank = (p, o) => mates(p.team).filter(up).sort((a, b) => far(a, o) - far(b, o)).indexOf(p);
  // Round things that nobody walks through. at = {x, y, r}
  const solid = [], round = (p) => solid.forEach((b) => { const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01, q = b.r + R * .8; if (d >= q || p.z > 9) return; const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, now())) { p.x = px; p.y = py; } });
  // Where a team has its things: on its own side, and never over the edge. r = how big it is.
  const homes = (r1, y = 0) => { let x = 27 * W.k; for (let i = 0; i < 9 && !W.solid(x + r1, y, 0); i++) x--; return [-1, 1].map((q, team) => ({ x: q * x, y, r: r1, team })); };
  // Something that lies around, flies or falls. Says true when it's gone over the edge.
  function flies(o, dt) { if (o.z > 0 || o.vz) { o.vz -= 80 * dt; o.z += o.vz * dt; if (o.z <= 0) { o.z = 0; o.vz = o.vz < -12 ? -o.vz * .35 : 0; } } const low = o.z < 1, w = Math.exp(-(low ? 3.6 : .15) * dt), [dx, dy] = low ? drift(o) : [0, 0]; o.vx *= w; o.vy *= w; o.x += (o.vx + dx * .8) * dt; o.y += (o.vy + dy * .8) * dt; return low && !W.solid(o.x, o.y, now()); }
  // Whoever is closest picks it up, if may(q) says so.
  function picks(o, may = () => true, d0 = R * 1.8) { if (now() <= 0 || o.cool > 0 || o.z > 8) return null; let b = null, d = d0; P.forEach((q) => { if (!up(q) || q.daze > .1 || q.safe > .5 || q.z > 4 || holds(q) || (q === o.last && o.free > now()) || !may(q)) return; const v = far(q, o); if (v < d) { d = v; b = q; } }); return b; }
  function spill(o) { const p = o.p; if (!p) return; o.p = null; o.last = p; o.free = now() + .8; o.cool = .25; const v = Math.hypot(p.kx, p.ky), a = v > 3 ? Math.atan2(p.ky, p.kx) + (r() - .5) * 1.4 : r() * TAU; let f = 11; if (!W.solid(p.x + Math.cos(a) * 11, p.y + Math.sin(a) * 11, now())) f = -f; o.x = p.x; o.y = p.y; o.z = Math.max(7, p.z + 7); o.vx = Math.cos(a) * f; o.vy = Math.sin(a) * f; o.vz = 18; say('lose', { id: p.id, x: p.x, y: p.y }); }
  // The button: throw it. Toward its place b it lands in it, as long as that's not too far.
  function lob(p, b, l0) { const o = holds(p); if (!o) return; const a0 = p.in.m > .15 ? p.in.a : p.dir, d = far(b, p), to = Math.atan2(b.y - p.y, b.x - p.x), off = Math.abs(((to - a0 + Math.PI * 3) % TAU + TAU) % TAU - Math.PI), aim = d < l0 + b.r && off < .8, a = aim ? to : a0, l = aim ? d : l0 * .8, T0 = .55; o.p = null; o.last = p; o.by = p; o.free = now() + .7; o.cool = .1; o.x = p.x; o.y = p.y; o.z = p.z + 7; o.vx = Math.cos(a) * l / T0; o.vy = Math.sin(a) * l / T0; o.vz = 80 * T0 / 2 - 7 / T0; p.dir = a; say('lob', { id: p.id, x: p.x, y: p.y }); }
  // What every computer player does with somebody of the other team: get close and shove.
  // Three on one is plenty, whatever the size of the teams. The others stay away, or it's a heap where nobody can find themselves.
  const crowded = (p, f) => P.filter((m) => m !== p && m.team === p.team && up(m) && far(m, f) < far(p, f)).length >= 3;
  const hunts = (p, f, { go, fire, still, S }, hurry) => { if (crowded(p, f)) return false; if (far(f, p) < 12 && p.daze <= 0 && Math.random() < S.brave * .8) { fire(f, Math.random() < .7 ? .06 : .2); return true; } if (!hurry) { still(); return true; } go(f.x + f.vx * .2, f.y + f.vy * .2); return true; };
  const M = MAKE[kind]({ homes, flies, picks, spill, lob, hunts, mark: W.postsAt, T0: T, P, W, T, S, C, R, r, n, k: W.k, say, knock, fall, drift, now, up, things, thing, score, done, point, award, holds, mates, rank, solid, first, isOver: () => !!over });
  // Time's up: whoever is ahead. If it's a tie, the next one decides, and in the end whoever has it, or a coin.
  function clock() { if (over || !C.seconds || now() <= C.seconds) return; const d = score[0] - score[1]; if (Math.abs(d) > .5) return done(d > 0 ? 0 : 1); if (now() > C.seconds + C.extra) done(M.tie ? M.tie() : d ? (d > 0 ? 0 : 1) : first); }
  function step(dt) { M.step(dt); P.forEach((p) => { if (up(p)) { round(p); if (M.stay) M.stay(p); } }); clock(); }
  const time = () => (C.seconds ? C.seconds - now() : 99), save = (no) => ({ score, over, things: things.map((o) => Object.assign({}, o, { p: no(o.p), by: no(o.by), last: no(o.last) })), more: M.save ? M.save() : null });
  function load(v) { score.splice(0, 2, ...v.score); over = v.over; things.splice(0, 99, ...v.things.map((o) => Object.assign(o, { p: P[o.p] || null, by: P[o.by] || null, last: P[o.last] || null }))); if (M.load) M.load(v.more); }
  return {
    mission: info, M, save, load, kind, C, boxes: [], RB: M.RB || 0, side: () => 0, things, score, step, holds, back: C.back || 0, get over() { return over; }, falls: () => null, kick: (p) => (M.kick ? M.kick(p) : null), boot: (...a) => M.boot && M.boot(...a),
    // holding = the button does something else for whoever has it, and toss is what it does.
    holding: (p) => !!(M.button && M.button(p)), toss: (p) => M.button && M.button(p) && M.press(p), hit: (p, q) => M.hit && M.hit(p, q), knocked: (q) => M.knocked && M.knocked(q), out: (p, by) => M.out && M.out(p, by), speed: (p) => (M.speed ? M.speed(p) : 1), role: (p) => (M.role ? M.role(p) : ''),
    keepOut(p) { round(p); if (M.stay) M.stay(p); if (M.aside) M.aside(p); }, bot: (p, o) => M.bot(p, o), points: () => score.map((v) => Math.floor(v + 1e-6)),
    label: () => { const L = time(); return L > 15 ? info.label(C.first) : L > 0 ? `${Math.ceil(L)} seconds left` : info.late || 'Next point wins'; }, hot: () => Math.max(...score) >= C.first - (info.close || 1) || time() < 12,
    // On a phone that only watches: what the leader said.
    show(s, list) { score[0] = s.score[0]; score[1] = s.score[1]; s.L.forEach((o, i) => { const e = things[i] || thing({}), p = o.who < 255 && list[o.who] ? P.find((q) => q.id === list[o.who][0]) : null; Object.assign(e, { p: p || null, x: o.x, y: o.y, z: o.z, vx: o.vx, vy: o.vy, n: o.n, wait: o.away ? 1 : 0 }); }); }
  };
}

const MAKE = {
  /* ---------- videoke ---------- */
  // One mic, and each team has a stage of its own. Get the mic, carry it to your stage, and sing there. Shove whoever has it and it's yours. Only the team with the mic can sing, so everybody always wants the same thing. After every song it goes back to the middle, so nobody can sit on it. A song that was cut short goes on where it stopped.
  // The mic also is a weapon: once in a while a high note blows everybody of the other team off the stage.
  videoke({ P, W, C, R, r, k, say, knock, now, up, thing, score, done, holds, mates, solid, flies, picks, isOver }) {
    const r0 = 9.5 * Math.min(1.2, k); let out = 25 * k; for (let i = 0; i < 9 && !W.solid(out + r0, 1.5, 0); i++) out--; /* not over the edge */ const Q = [-1, 1].map((q, team) => ({ x: q * out, y: 1.5, r: r0, team })), tv = Q.map((q) => ({ x: q.x, y: q.y - r0 - 4, r: 4 })), LOUD = 17; tv.forEach((b) => W.solid(b.x, b.y, 0) && solid.push(b));
    // It starts in the middle, as far from the one stage as from the other, or as near to that as there is a floor.
    const mid = () => { for (let i = 0; i < 40; i++) { const y = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.5; if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([a, b]) => W.solid(a, y + b, Math.max(0, now())))) return y; } return 0; };
    const o = thing({ k: 'mic', x: 0, y: mid() }), home = (p) => far(p, Q[p.team]) < Q[p.team].r + 1, sings = (p) => o.p === p && home(p);
    const fresh = () => { Object.assign(o, { p: null, last: null, x: 0, y: mid(), z: 45, vx: 0, vy: 0, vz: 0, n: 0, wait: 0, cool: 0 }); say('fresh', { x: o.x, y: o.y }); }, have = (p, q) => { o.p = p; o.n = 0; o.z = 0; o.vx = o.vy = o.vz = 0; say('take', { id: p.id, x: p.x, y: p.y, q }); };
    // It falls out of the hand, and not over the edge.
    const drop = () => { const p = o.p; if (!p) return; o.p = null; o.last = p; o.at = now(); o.free = now() + C.again; o.cool = .2; o.n = 0; const l = Math.hypot(p.x, p.y) || 1, v = W.solid(p.x, p.y, now()) ? 7 : 24; o.x = p.x; o.y = p.y; o.z = Math.max(6, p.z + 6); o.vx = -p.x / l * v + (r() - .5) * 8; o.vy = -p.y / l * v + (r() - .5) * 8; o.vz = 20; say('lose', { id: p.id, x: p.x, y: p.y }); };
    return {
      Q, tv, LOUD, sings, tie: () => (o.p ? o.p.team : score[0] > score[1] ? 0 : 1),
      step(dt) {
        const t = now(); if (t <= 0 || isOver()) return; o.cool = Math.max(0, (o.cool || 0) - dt); const p = o.p;
        if (p) { if (!up(p)) return drop(); o.x = p.x; o.y = p.y; if (!sings(p)) { o.n = 0; return; } const team = p.team, end = (Math.floor(score[team] / C.song + 1e-6) + 1) * C.song, sec = Math.floor(score[team] + 1e-6); o.n = Math.min(1, o.n + dt / C.charge); p.goals += dt; score[team] = Math.min(end, score[team] + dt); if (Math.floor(score[team] + 1e-6) !== sec) say('second', { id: p.id, team, x: p.x, y: p.y });
          // The song is over: the mic is for whoever gets it again.
          if (score[team] >= end - 1e-6) { score[team] = end; if (end >= C.first || t > C.seconds) done(team); else { say('next', { team, x: p.x, y: p.y }); fresh(); } } return; }
        if (flies(o, dt)) return fresh(); const b = picks(o, () => true, R * 1.9); if (b) have(b, 0);
      },
      // The high note: everybody of the other team who stands close flies off.
      button: (p) => sings(p), press(p) { if (o.n < 1) return; o.n = 0; say('birit', { id: p.id, x: p.x, y: p.y, q: 1 }); P.forEach((q) => { if (q.team === p.team || !up(q) || q.safe > 0) return; const d = far(p, q) || .01; if (d > LOUD) return; if (knock(q, (q.x - p.x) / d, (q.y - p.y) / d, 54 / W.bouncy, p.id, .4, .5)) { p.lands++; say('hit', { id: q.id, by: p.id, q: .2, x: q.x, y: q.y }); } }); },
      // Whoever shoves the singer has the mic. With anything else it falls down.
      knocked(q) { if (o.p === q) drop(); }, hit(p, q) { if (!o.p && o.last === q && o.at === now() && p.team !== q.team && up(p)) have(p, 1); },
      speed: (p) => (o.p !== p ? 1 : home(p) ? C.slow : C.carry), role: (p) => (o.p !== p ? '' : !home(p) ? 'm' : o.n >= 1 ? 'V' : 'v'),
      // A singer doesn't walk off the stage by accident.
      stay(p) { if (!sings(p) || Math.hypot(p.kx, p.ky) > 6 || p.air) return; const q = Q[p.team], d = far(p, q), m = q.r - .6; if (d > m && d < q.r) { p.x = q.x + (p.x - q.x) / d * m; p.y = q.y + (p.y - q.y) / d * m; } },
      bot(p, { go, fire, foes, still, S }) {
        const q = Q[p.team], e = Q[1 - p.team], c = o.p, hurry = Math.random() < S.brave + .3, close = (a, L) => L.filter(up).sort((b, d) => far(b, a) - far(d, a)), hunt = (f) => { if (far(f, p) < 12 && p.daze <= 0 && Math.random() < S.brave * .75) { fire(f, Math.random() < .7 ? .06 : .2); return true; } if (!hurry) { still(); return true; } go(f.x + f.vx * .2, f.y + f.vy * .2); return true; };
        if (c === p) { if (o.n >= 1 && foes.some((f) => far(f, p) < LOUD * .72) && Math.random() < S.brave * .7) { p.in.taps = (p.in.taps + 1) % 256; return true; } if (far(p, q) > 3) go(q.x, q.y, home(p) ? .7 : 1); else still(); return true; }
        const L = mates(p.team), i = close(o, L.filter((m) => m !== c)).indexOf(p);
        // It lies there: the nearest three run for it, the others stand between it and the other team's stage.
        if (!c) { if (i < 3) { if (!hurry) { still(); return true; } go(o.x + o.vx * .3, o.y + o.vy * .3); return true; } const x = (o.x + e.x) / 2, y = (o.y + e.y) / 2 + (i % 2 ? 7 : -7); if (Math.hypot(x - p.x, y - p.y) > 5) { go(x, y); return true; } return false; }
        // One of us has it: shove whoever comes near. One of them has it: get it, and the rest wait on the way.
        if (c.team === p.team) { const f = foes.filter((a) => far(a, c) < 20).sort((a, b) => far(a, p) - far(b, p))[0]; if (i > 2) return false; if (f) return hunt(f); const x = c.x - Math.sign(q.x) * 8, y = c.y + (i % 2 ? 7 : -5); if (Math.hypot(x - p.x, y - p.y) > 5) { go(x, y); return true; } still(); return true; }
        return i < Math.min(3, Math.max(2, Math.ceil(L.length * .6))) ? hunt(c) : false;
      }
    };
  },

  /* ---------- guard the lechon ---------- */
  // Each team has one on its own table. Carry theirs to yours. It's heavy, and lighter with a friend beside you. Your own goes home as soon as one of you touches it.
  lechon({ P, C, R, now, up, thing, say, point, holds, mates, homes, flies, picks, spill, lob, hunts, isOver }) {
    const Q = homes(6.5), L = Q.map((q, i) => thing({ k: i, x: q.x, y: q.y, n: 1 })), theirs = (p) => L[1 - p.team], home = (o) => { const q = Q[L.indexOf(o)]; Object.assign(o, { p: null, x: q.x, y: q.y, z: 0, vx: 0, vy: 0, vz: 0, n: 1, wait: 0, cool: .6, lost: 0 }); };
    const table = (o, k, p) => { if (p && p.team === k) p.goals++; home(o); o.z = -90; o.wait = 1.6; point(k, Q[k], p); };
    return {
      Q, home: (o) => o.n > .5,
      step(dt) {
        L.forEach((o, k) => {
          o.cool = Math.max(0, (o.cool || 0) - dt); if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { home(o); o.z = 40; say('fresh', { x: o.x, y: o.y }); } return; } const p = o.p, own = Q[1 - k];
          if (p) { if (!up(p)) return spill(o); o.x = p.x; o.y = p.y; o.z = p.z; o.n = 0; if (!isOver() && now() > 0 && far(p, own) < own.r + 1.5 && p.z < 6) table(o, 1 - k, p); return; }
          if (flies(o, dt)) { home(o); o.z = 40; say('fresh', { x: o.x, y: o.y }); return; } if (o.n < .5) { o.lost += dt; if (!isOver() && o.z < 9 && far(o, own) < own.r + .6) return table(o, 1 - k, o.by); if (o.lost > 9) { home(o); return; } }
          const b = picks(o, (q) => q.team !== k || o.n < .5, R * 2); if (!b) return; if (b.team === k) { home(o); say('save', { id: b.id, by: b.id, x: b.x, y: b.y }); b.saves++; return; } o.p = b; o.by = b; o.n = 0; o.lost = 0; say('take', { id: b.id, x: b.x, y: b.y });
        });
      },
      knocked(q) { const o = holds(q); if (o) spill(o); }, button: (p) => !!holds(p), press: (p) => lob(p, Q[p.team], C.toss), role: (p) => (holds(p) ? 'L' : ''),
      speed(p) { if (!holds(p)) return 1; const n = mates(p.team).filter((q) => q !== p && up(q) && far(q, p) < 11).length; return Math.min(.95, C.slow + n * .17); },
      bot(p, k) {
        const { go, foes, still, S } = k, o = theirs(p), mine = L[p.team], q = Q[p.team], e = Q[1 - p.team], hurry = Math.random() < S.brave + .3;
        if (o.p === p) { const d = far(p, q); if (d < C.toss && foes.some((f) => far(f, p) < 11) && Math.random() < S.brave) { p.in.a = Math.atan2(q.y - p.y, q.x - p.x); p.in.m = 1; p.in.taps = (p.in.taps + 1) % 256; return true; } go(q.x, q.y); return true; }
        const all = mates(p.team).filter((m) => up(m) && m !== o.p), at = (z) => [...all].sort((a, b) => far(a, z) - far(b, z)).indexOf(p), some = (f) => Math.min(4, Math.max(1, Math.round(all.length * f)));
        // Ours is gone: get whoever has it, or touch it when it's lying there.
        if (mine.p && at(mine) < some(.6)) return hunts(p, mine.p, k, hurry); if (!mine.p && mine.n < .5 && mine.wait <= 0 && at(mine) < 2) { go(mine.x, mine.y); return true; }
        // One of us has theirs: walk beside, and shove whoever comes.
        if (o.p && at(o) < some(.5)) { const f = foes.filter((a) => far(a, o.p) < 15).sort((a, b) => far(a, p) - far(b, p))[0]; if (f && far(f, p) < 13) return hunts(p, f, k, hurry); const s = P.indexOf(p) % 2 ? 6 : -6; go(o.p.x + (q.x > 0 ? 2 : -2), o.p.y + s); return true; }
        const guards = Math.min(2, Math.floor(all.length * .34)), i = at(q); if (i < guards) { const f = foes.filter((a) => far(a, q) < 24).sort((a, b) => far(a, q) - far(b, q))[0]; if (f) return hunts(p, f, k, hurry); if (far(p, q) > 12) go(q.x + (q.x > 0 ? -8 : 8), q.y); else still(); return true; }
        if (!o.p && o.wait <= 0) { const f = foes.filter((a) => far(a, p) < 10)[0]; if (f && Math.random() < .5) return hunts(p, f, k, hurry); if (!hurry) { still(); return true; } if (at(o) < 3) { go(o.x, o.y); return true; } const g = foes.filter((a) => far(a, e) < 22)[0]; return g ? hunts(p, g, k, hurry) : false; } return false;
      }
    };
  },

  /* ---------- halo-halo ---------- */
  // Both glasses want the same things in the same order. Only the next one goes in, anything else bounces off. Take what the others need, and they wait.
  halo({ C, now, r, n, up, things, thing, W, say, point, holds, mates, homes, flies, picks, spill, lob, hunts, score, solid, first, isOver }) {
    const KINDS = 6, Q = homes(5), order = []; while (order.length < C.first + 2) { const L = [0, 1, 2, 3, 4, 5].sort(() => r() - .5); if (order.length && order[order.length - 1] === L[0]) L.reverse(); order.push(...L); } Q.forEach((q) => solid.push(q)); for (let i = 0; i < clamp(Math.round(n / 3) + 1, 3, 5); i++) thing({ wait: .3 + i * .6, z: -90 });
    const kindOf = (o) => Math.round(o.n * 10), next = (k) => (score[k] < C.first ? order[Math.round(score[k])] : -1); void KINDS; void first;
    // What comes down next: something one of the glasses needs and that isn't there yet, and otherwise anything.
    const fresh = (o) => { const there = things.filter((q) => q !== o && q.wait <= 0).map(kindOf), need = [0, 1].map(next).filter((k) => k >= 0 && !there.includes(k)), k = need.length ? need[Math.floor(r() * need.length)] : Math.floor(r() * 6); for (let i = 0; i < 20; i++) { o.x = (r() - .5) * 18 * W.k; o.y = (r() - .5) * 48 * W.k; if (W.solid(o.x, o.y, now()) && !W.postsAt(now()).some((q) => far(q, o) < q.r + 3) && !things.some((q) => q !== o && !q.p && q.wait <= 0 && far(q, o) < 8)) break; } if (!W.solid(o.x, o.y, now())) [o.x, o.y] = W.landing(now(), r); Object.assign(o, { z: 44, vx: 0, vy: 0, vz: 0, wait: 0, n: k / 10, by: null, old: 0 }); say('fresh', { x: o.x, y: o.y }); };
    const into = (o, k, p) => { if (kindOf(o) === next(k)) { if (p && p.team === k) p.goals++; Object.assign(o, { p: null, x: Q[k].x, y: Q[k].y, z: -90, vx: 0, vy: 0, vz: 0, wait: .9 }); point(k, Q[k], p); return; } const b = Q[k], y = r() - .5; Object.assign(o, { p: null, last: p || null, free: now() + 1.2, cool: .3, x: b.x + (b.x < 0 ? 1 : -1) * (b.r + 1), y: b.y, z: 9, vx: (b.x < 0 ? 1 : -1) * 20, vy: y * 26, vz: 22, by: null }); say('nope', { id: p ? p.id : '', x: b.x, y: b.y, q: next(k) / 10 }); };
    return {
      Q, order, next, kindOf,
      step(dt) {
        things.forEach((o) => {
          o.cool = Math.max(0, (o.cool || 0) - dt); const p = o.p; if (p) { if (!up(p)) return spill(o); o.x = p.x; o.y = p.y; o.z = p.z; if (!isOver() && now() > 0 && far(p, Q[p.team]) < Q[p.team].r + 5.4 && p.z < 6) into(o, p.team, p); return; }
          if (o.wait > 0) { o.wait -= dt; if (o.z > -80) { o.vz -= 92 * dt; o.z += o.vz * dt; } if (o.wait <= 0) fresh(o); return; }
          if (flies(o, dt)) { o.wait = 1; o.vz = 4; return; } if (!isOver() && now() > 0 && o.vz <= 0 && o.z < 9) { const b = Q.find((q) => far(q, o) < q.r + .6); if (b) return into(o, b.team, o.by); }
          // Nobody needs it anymore, or it's been lying there: it makes room for something else.
          o.old = (o.old || 0) + dt; if (o.old > 7 && ![next(0), next(1)].includes(kindOf(o))) { o.wait = .4; o.z = -90; return; } const b = picks(o); if (b) { o.p = b; o.by = b; o.old = 0; say('take', { id: b.id, x: b.x, y: b.y }); }
        });
      },
      knocked(q) { const o = holds(q); if (o) spill(o); }, button: (p) => !!holds(p), press: (p) => lob(p, Q[p.team], C.toss), role: (p) => (holds(p) ? 'I' : ''), speed: (p) => (holds(p) ? C.slow : 1),
      bot(p, k) {
        const { go, foes, still, S } = k, o = holds(p), q = Q[p.team], want = next(p.team), theirs = next(1 - p.team), hurry = Math.random() < S.brave + .3, i = (z) => mates(p.team).filter((m) => up(m) && !holds(m)).sort((a, b) => far(a, z) - far(b, z)).indexOf(p);
        if (o) { if (kindOf(o) === want) { const d = far(p, q); if (d < C.toss + 2 && (d < 14 || foes.some((f) => far(f, p) < 11)) && Math.random() < S.brave + .1) { p.in.a = Math.atan2(q.y - p.y, q.x - p.x); p.in.m = 1; p.in.taps = (p.in.taps + 1) % 256; return true; } go(q.x, q.y); return true; }
          // Not ours. If they need it, keep it away from them, and otherwise get rid of it.
          if (kindOf(o) === theirs && Math.random() < .9) { const e = Q[1 - p.team]; go(p.x + (p.x - e.x) * .4, p.y * .6); return true; } if (Math.random() < .3) p.in.taps = (p.in.taps + 1) % 256; else still(); return true; }
        const good = things.filter((z) => !z.p && z.wait <= 0 && z.z < 20 && kindOf(z) === want).sort((a, b) => far(a, p) - far(b, p))[0]; if (good && i(good) < 2) { if (!hurry) { still(); return true; } go(good.x, good.y); return true; }
        const thief = foes.filter((f) => holds(f)).sort((a, b) => far(a, p) - far(b, p))[0]; if (thief && i(thief) < 3) return hunts(p, thief, k, hurry); const other = things.filter((z) => !z.p && z.wait <= 0 && z.z < 20 && kindOf(z) === theirs)[0]; if (other && i(other) < 1 && far(other, p) < 26) { go(other.x, other.y); return true; } return false;
      }
    };
  },

  /* ---------- the captain ---------- */
  // Stars drop down and whoever gets there first has it. Each team has a captain with a hat, whose stars count double. Off the edge, and the hat goes to whoever of the team is closest.
  captain({ P, W, C, R, n, r, now, up, thing, say, point, mates, hunts, drift, isOver }) {
    const hats = [0, 1].map((k) => thing({ k, x: k ? 20 : -20, y: 0 })), stars = Array.from({ length: n < 5 ? 1 : n < 11 ? 2 : 3 }, (_, i) => thing({ k: 2 + i, x: 0, y: 0, z: 40, wait: .01 + i * .9 })), cap = (k) => hats[k].p, is = (p) => cap(p.team) === p;
    // Somewhere that's about as far from the one captain as from the other, and never where it just was.
    const place = (o) => { const t = Math.max(0, now()), A = [0, 1].map((k) => cap(k) || { x: k ? 20 : -20, y: 0 }); let b = [0, 0], s = 1e9; for (let i = 0; i < 40; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .8, x = Math.cos(a) * d * W.wideAt(t + 2), y = Math.sin(a) * d * W.deepAt(t + 2); if (![[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([u, v]) => W.solid(x + u, y + v, t + 3)) || W.postsAt(t).some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 6)) continue; const u = A.map((q) => Math.hypot(q.x - x, q.y - y)), c = Math.abs(u[0] - u[1]) + Math.max(0, 16 - Math.min(...u)) * 2 + Math.max(0, 14 - Math.hypot(o.x - x, o.y - y)) + (stars.some((q) => q !== o && Math.hypot(q.x - x, q.y - y) < 14) ? 20 : 0); if (c < s) { s = c; b = [x, y]; } } Object.assign(o, { x: b[0], y: b[1], z: 40, vx: 0, vy: 0, vz: 0, wait: 0 }); say('fresh', { x: o.x, y: o.y }); };
    const choose = (k) => { const h = hats[k], L = mates(k).filter(up), real = L.filter((p) => !p.bot && !p.away), b = (real.length && !h.last ? real : L).filter((p) => p !== h.last || L.length < 2).sort((a, c) => far(a, h) - far(c, h))[0]; if (!b) return; h.p = b; h.last = b; h.by = null; say('take', { id: b.id, x: b.x, y: b.y }); };
    return {
      hats, stars, is,
      step(dt) {
        const t = now(); hats.forEach((h, k) => { if (h.p && h.p.how !== 'u' && h.p.how !== 'h') { say('lose', { id: h.p.id, x: h.x, y: h.y }); h.p = null; } if (!h.p) { if (h.x || h.y) choose(k); } if (h.p) { h.x = h.p.x; h.y = h.p.y; } });
        if (t <= 0 || isOver()) return; stars.forEach((o) => {
          if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) place(o); return; } if (o.z > 0) { o.vz -= 80 * dt; o.z = Math.max(0, o.z + o.vz * dt); if (!o.z) o.vz = 0; } else { const [dx, dy] = drift(o); o.x += dx * dt * .8; o.y += dy * dt * .8; if (!W.solid(o.x, o.y, t)) { o.wait = .4; return; } }
          if (o.z > 7) return; const L = P.filter((p) => up(p) && p.daze <= .1 && p.z < 6 && !(p.safe > .5) && far(p, o) < R * 1.9).sort((a, b) => far(a, o) - far(b, o)), p = L[0]; if (!p) return; const m = is(p) ? 2 : 1; p.goals += m; o.wait = 1.5; point(p.team, { x: o.x, y: o.y }, p, m);
        });
      },
      role: (p) => (is(p) ? 'k' : ''), save: () => ({}),
      bot(p, k) {
        const { go, foes, still, S } = k, me = cap(p.team), their = cap(1 - p.team), hurry = Math.random() < S.brave + .3, L = stars.filter((o) => o.wait <= 0 && o.z < 30).sort((a, b) => far(a, p) - far(b, p)), o = L[0];
        if (me === p) { if (!o) return false; const f = foes.find((q) => far(q, p) < 11); if (f && far(o, p) > 12 && Math.random() < S.brave * .25) return hunts(p, f, k, hurry); if (!hurry) { still(); return true; } go(o.x, o.y); return true; }
        const T = mates(p.team).filter((m) => up(m) && m !== me), s = L.find((q) => T.filter((m) => far(m, q) < far(p, q)).length < 1); if (s) { if (!hurry) { still(); return true; } go(s.x, s.y); return true; } const i = [...T].sort((a, b) => (their ? far(a, their) - far(b, their) : 0)).indexOf(p);
        // The closest ones go and get their captain, the others clear the way for their own.
        if (their && up(their) && i < Math.min(2, Math.max(1, Math.round(T.length * .4)))) return hunts(p, their, k, hurry); if (!me) return false; const g = o || me, f = foes.filter((q) => far(q, g) < 20 || far(q, me) < 14).sort((a, b) => far(a, p) - far(b, p))[0]; if (f) return hunts(p, f, k, hurry); const x = (g.x + me.x) / 2, y = (g.y + me.y) / 2 + (i % 2 ? 7 : -7); if (Math.hypot(x - p.x, y - p.y) > 6) { go(x, y); return true; } still(); return true;
      }
    };
  },

  /* ---------- feed the panda ---------- */
  // One panda in the middle, and bamboo that comes down. Whoever feeds it is its friend, and it rolls over somebody of the other team. It never rolls off.
  feed({ P, W, C, R, n, r, now, up, thing, things, say, knock, point, holds, mates, flies, picks, spill, lob, hunts, isOver }) {
    const RB = 6.4, B = thing({ k: 0, x: 0, y: 0, n: .5 }), L = []; for (let i = 0; i < clamp(Math.round(n / 4) + 1, 2, 4); i++) L.push(thing({ k: 1, wait: .3 + i * .7, z: -90 })); let till = 0;
    const safe = (x, y) => [[RB + 1, 0], [-RB - 1, 0], [0, RB + 1], [0, -RB - 1]].every(([a, b]) => W.solid(x + a, y + b, now())), mouth = Object.defineProperties({ r: RB }, { x: { get: () => B.x, enumerable: true }, y: { get: () => B.y, enumerable: true } });
    const fresh = (o) => { for (let i = 0; i < 30; i++) { o.x = (r() - .5) * 60 * W.k; o.y = (r() - .5) * 46 * W.k; if (W.solid(o.x, o.y, now()) && W.solid(o.x + 3, o.y, now()) && W.solid(o.x - 3, o.y, now()) && far(o, B) > 17 && !W.postsAt(now()).some((q) => far(q, o) < q.r + 4) && !L.some((q) => q !== o && !q.p && q.wait <= 0 && far(q, o) < 10)) break; } Object.assign(o, { z: 44, vx: 0, vy: 0, vz: 0, wait: 0, by: null, last: null }); say('fresh', { x: o.x, y: o.y }); };
    const eat = (o, p) => { const k = p.team; p.goals++; Object.assign(o, { p: null, z: -90, vx: 0, vy: 0, vz: 0, wait: 1.1 }); B.n = k ? .8 : .2; B.by = p; till = now() + 1.5; const q = P.filter((m) => up(m) && m.team !== k).sort((a, b) => far(a, B) - far(b, B))[0]; if (q) { const d = far(q, B) || 1; B.vx = (q.x - B.x) / d * 36; B.vy = (q.y - B.y) / d * 36; } point(k, { x: B.x, y: B.y }, p); };
    return {
      B, RB, rolling: () => Math.hypot(B.vx, B.vy) > 9,
      aside(p) { if (p.z > 9) return; const x = p.x - B.x, y = p.y - B.y, d = Math.hypot(x, y) || .01, q = RB + R * .85; if (d >= q) return; const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, now())) { p.x = px; p.y = py; } },
      step(dt) {
        const t = now(), v0 = Math.hypot(B.vx, B.vy), k = B.n > .6 ? 1 : B.n < .4 ? 0 : -1;
        if (v0 > .5) { const w = Math.exp(-(t < till ? .5 : 3) * dt); B.vx *= w; B.vy *= w; const x = B.x + B.vx * dt, y = B.y + B.vy * dt; if (safe(x, y)) { B.x = x; B.y = y; } else { const l = Math.hypot(B.x, B.y) || 1; B.vx = -B.x / l * v0 * .55; B.vy = -B.y / l * v0 * .55; till = Math.min(till, t + .3); if (!safe(B.x, B.y)) { B.x -= B.x / l * 12 * dt; B.y -= B.y / l * 12 * dt; } } } else B.vx = B.vy = 0;
        W.postsAt(t).forEach((o) => { const x = B.x - o.x, y = B.y - o.y, d = Math.hypot(x, y) || .01, q = o.r + RB; if (d < q) { B.x = o.x + x / d * q; B.y = o.y + y / d * q; } });
        P.forEach((p) => { if (!up(p) || p.z > 9) return; const x = p.x - B.x, y = p.y - B.y, d = Math.hypot(x, y) || .01, q = RB + R * .85; if (d >= q) return; const nx = x / d, ny = y / d; if (v0 > 11 && p.team !== k && !(p.pan > t)) { p.pan = t + .9; if (knock(p, nx * .6 + B.vx / v0 * .4, ny * .6 + B.vy / v0 * .4, clamp(v0 * 1.5, 34, 58) / W.bouncy, B.by ? B.by.id : '', .5, .5)) say('bonk', { id: p.id, x: p.x, y: p.y }); return; } const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, t)) { p.x = px; p.y = py; } });
        L.forEach((o) => {
          o.cool = Math.max(0, (o.cool || 0) - dt); const p = o.p; if (p) { if (!up(p)) return spill(o); o.x = p.x; o.y = p.y; o.z = p.z; if (!isOver() && t > 0 && far(p, B) < RB + R + 2.6 && p.z < 6) eat(o, p); return; }
          if (o.wait > 0) { o.wait -= dt; if (o.z > -80) { o.vz -= 92 * dt; o.z += o.vz * dt; } if (o.wait <= 0) fresh(o); return; }
          if (flies(o, dt)) { o.wait = 1; o.vz = 4; return; } if (!isOver() && t > 0 && o.by && o.vz <= 0 && o.z < 9 && far(o, B) < RB + 1.5) return eat(o, o.by); if (o.z <= 0) o.by = null; const b = picks(o); if (b) { o.p = b; o.by = b; say('take', { id: b.id, x: b.x, y: b.y }); }
        }); void things;
      },
      knocked(q) { const o = holds(q); if (o) spill(o); }, button: (p) => !!holds(p), press: (p) => lob(p, mouth, C.toss), role: (p) => (holds(p) ? 'A' : ''), speed: (p) => (holds(p) ? C.slow : 1), save: () => ({ till }), load(v) { till = v.till; },
      bot(p, k) {
        const { go, foes, still, S } = k, o = holds(p), hurry = Math.random() < S.brave + .3, i = (z) => mates(p.team).filter((m) => up(m) && !holds(m)).sort((a, b) => far(a, z) - far(b, z)).indexOf(p);
        if (o) { const d = far(p, B); if (d < C.toss && foes.some((f) => far(f, p) < 11) && Math.random() < S.brave * .6) { p.in.a = Math.atan2(B.y - p.y, B.x - p.x); p.in.m = 1; p.in.taps = (p.in.taps + 1) % 256; return true; } go(B.x, B.y); return true; }
        const good = L.filter((z) => !z.p && z.wait <= 0 && z.z < 20).sort((a, b) => far(a, p) - far(b, p)), g = good.find((z) => i(z) < 1); if (g) { if (!hurry) { still(); return true; } go(g.x, g.y); return true; }
        const thief = foes.filter((f) => holds(f)).sort((a, b) => far(a, p) - far(b, p))[0]; if (thief && i(thief) < 3) return hunts(p, thief, k, hurry); if (good[0] && i(good[0]) < 2) { go(good[0].x, good[0].y); return true; } return false;
      }
    };
  },

  /* ---------- potluck ---------- */
  // A few dishes on the floor, a table for each team, and Tita calls one: that one has to get to your table before it gets to theirs. Which one is next follows from the round's number, so every phone knows.
  potluck({ C, W, now, r, up, things, thing, say, point, holds, mates, homes, flies, picks, spill, lob, hunts, score, solid, isOver }) {
    const KINDS = 5, Q = homes(5.4), order = []; for (let i = 0; i < 24; i++) { let k = Math.floor(r() * KINDS); if (k === order[i - 1]) k = (k + 1 + Math.floor(r() * (KINDS - 1))) % KINDS; order.push(k); } Q.forEach((q) => solid.push(q));
    const called = () => order[Math.round(score[0] + score[1]) % order.length], spots = [[0, -.52], [0, .52], [-.24, 0], [.24, 0], [0, 0]], clear = (x, y) => W.solid(x, y, now()) && W.solid(x + 3, y, now()) && W.solid(x - 3, y, now()) && !W.postsAt(now()).some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 4);
    const put = (o, z = 40) => { const [a, b] = spots[o.k]; let x = 0, y = 0; for (let i = 0; i < 20; i++) { const u = 1 - i * .06; x = a * W.wideAt(0) * u + (i ? (r() - .5) * 6 : 0); y = b * W.deepAt(0) * u + (i ? (r() - .5) * 6 : 0); if (clear(x, y) && !things.some((q) => q !== o && !q.p && q.wait <= 0 && far(q, { x, y }) < 7)) break; } if (!W.solid(x, y, now())) [x, y] = W.landing(now(), r); Object.assign(o, { p: null, x, y, z, vx: 0, vy: 0, vz: 0, wait: 0, by: null }); }; for (let i = 0; i < KINDS; i++) put(thing({ k: i, wait: 1 }), 0);
    const serve = (o, k, p) => { if (o.k === called()) { if (p && p.team === k) p.goals++; Object.assign(o, { p: null, x: Q[k].x, y: Q[k].y, z: -90, vx: 0, vy: 0, vz: 0, wait: 1.3 }); point(k, Q[k], p); return; } const b = Q[k], s = b.x < 0 ? 1 : -1; Object.assign(o, { p: null, last: p || null, free: now() + 1.2, cool: .3, x: b.x + s * (b.r + 1), y: b.y, z: 9, vx: s * 26, vy: (r() - .5) * 26, vz: 22, by: null }); say('nope', { id: p ? p.id : '', x: b.x, y: b.y, q: called() / 10 }); };
    return {
      Q, called,
      step(dt) {
        things.forEach((o) => {
          o.cool = Math.max(0, (o.cool || 0) - dt); const p = o.p; if (p) { if (!up(p)) return spill(o); o.x = p.x; o.y = p.y; o.z = p.z; if (!isOver() && now() > 0 && far(p, Q[p.team]) < Q[p.team].r + 5.4 && p.z < 6) serve(o, p.team, p); return; }
          if (o.wait > 0) { o.wait -= dt; if (o.z > -80) { o.vz -= 92 * dt; o.z += o.vz * dt; } if (o.wait <= 0) { put(o); say('fresh', { x: o.x, y: o.y }); } return; }
          if (flies(o, dt)) { o.wait = .8; o.vz = 4; return; } if (!isOver() && now() > 0 && o.by && o.vz <= 0 && o.z < 9) { const b = Q.find((q) => far(q, o) < q.r + .6); if (b) return serve(o, b.team, o.by); } const b = picks(o); if (b) { o.p = b; o.by = b; say('take', { id: b.id, x: b.x, y: b.y, q: o.k === called() ? 1 : 0 }); }
        });
      },
      knocked(q) { const o = holds(q); if (o) spill(o); }, button: (p) => !!holds(p), press: (p) => lob(p, Q[p.team], C.toss), role: (p) => (holds(p) ? 'D' : ''), speed: (p) => (holds(p) ? C.slow : 1),
      bot(p, k) {
        const { go, foes, still, S } = k, o = holds(p), q = Q[p.team], hurry = Math.random() < S.brave + .3, tap = () => { p.in.taps = (p.in.taps + 1) % 256; return true; };
        if (o) { if (o.k !== called()) return Math.random() < .5 ? tap() : (still(), true); const d = far(p, q); if (d < C.toss + 2 && (d < 13 || foes.some((f) => far(f, p) < 11)) && Math.random() < S.brave + .1) { p.in.a = Math.atan2(q.y - p.y, q.x - p.x); p.in.m = 1; return tap(); } go(q.x, q.y); return true; }
        const c = things.find((z) => z.k === called()), L = mates(p.team).filter(up), i = [...L].sort((a, b) => far(a, c) - far(b, c)).indexOf(p); if (!c || c.wait > 0) return false;
        if (!c.p) { if (i < 3) { if (!hurry) { still(); return true; } go(c.x, c.y); return true; } return false; } if (c.p.team !== p.team) return i < Math.max(2, Math.ceil(L.length * .6)) ? hunts(p, c.p, k, hurry) : false; const f = foes.filter((a) => far(a, c) < 20).sort((a, b) => far(a, p) - far(b, p))[0]; return f && i < 5 ? hunts(p, f, k, hurry) : false;
      }
    };
  },

  /* ---------- birthday candles ---------- */
  // Each team has a few candles on its own half. Stand at one of theirs until it's out, and that's a point. It lights itself again after a while. If somebody of theirs stands there too nothing happens, so one of them has to go.
  // Which ones are lit goes to the phones as one number for each team.
  candles({ P, W, C, R, n, r, now, up, thing, score, point, mates, hunts, isOver }) {
    const N = n > 12 ? 5 : 4, SETS = { 4: [[.3, -.5], [.3, .5], [.66, -.22], [.66, .24]], 5: [[.24, -.56], [.24, .56], [.5, 0], [.72, -.3], [.72, .3]] }, spots = [0, 1].map((k) => SETS[N].map(([a, b]) => { const s = k ? 1 : -1; let u = 1, x = 0, y = 0; for (let i = 0; i < 14; i++, u -= .05) { x = s * a * W.wideAt(0) * u; y = b * W.deepAt(0) * u; if ([[4, 0], [-4, 0], [0, 4], [0, -4]].every(([p, q]) => W.solid(x + p, y + q, 0)) && !W.postsAt(0).some((q) => Math.hypot(q.x - x, q.y - y) < q.r + 5)) break; } return { x, y, team: k, lit: 1, go: 0, dark: 0 }; })), all = spots.flat(), NEAR = R * 2.1, slow = n <= 8 ? 1.5 : n <= 14 ? 1.2 : 1; void r;
    const takes = () => C.blow * slow;
    const book = [0, 1].map((k) => thing({ k, x: k ? 20 : -20, y: 0 })), write = () => { book.forEach((o, k) => { o.n = spots[k].reduce((s, q, i) => s | (q.lit ? 1 << i : 0), 0) / 127; }); }; write();
    const isLit = (k, i) => !!(Math.round(book[k].n * 127) >> i & 1), at = (q) => P.filter((p) => up(p) && p.z < 4 && p.daze <= .1 && !(p.safe > .5) && far(p, q) < NEAR);
    return {
      spots, isLit, NEAR, takes,
      // What's going on at one of them: 0 to 1, and which team is at it. Every phone works it out by itself.
      busy(q, lit) { const L = at(q), a = L.some((p) => p.team === q.team), b = L.some((p) => p.team !== q.team); return lit && b && !a ? 'blow' : ''; },
      step(dt) {
        if (now() <= 0 || isOver()) return; all.forEach((q) => {
          if (!q.lit) { q.dark -= dt; if (q.dark <= 0) { q.lit = 1; q.go = 0; write(); } return; } const L = at(q), b = L.filter((p) => p.team !== q.team); if (!b.length || b.length < L.length) { q.go = Math.max(0, q.go - dt * 1.5); return; } q.go += dt / takes(); if (q.go < 1 || isOver()) return; q.go = 0; q.lit = 0; q.dark = C.dark; write(); const p = b.sort((x, y) => far(x, q) - far(y, q))[0]; p.goals++; point(1 - q.team, q, p);
        });
      },
      save: () => all.map((q) => [q.lit, q.go, q.dark]), load(v) { v.forEach((a, i) => { all[i].lit = a[0]; all[i].go = a[1]; all[i].dark = a[2] || 0; }); write(); },
      bot(p, k) {
        const { go, foes, still, S } = k, L = mates(p.team).filter(up), hurry = Math.random() < S.brave + .3, me = L.indexOf(p), home = me % 3 === 0 && L.length > 1, near = foes.filter((f) => far(f, p) < 11).sort((a, b) => far(a, p) - far(b, p))[0], mine = all.filter((q) => q.team === p.team), M = p.mind;
        const there = all.find((q) => far(q, p) < NEAR * .9), work = there && there.team !== p.team && there.lit; if (work) { if (near && Math.random() < S.brave * .7) return hunts(p, near, k, hurry); still(); return true; }
        // One in three looks after their own: whoever stands at one has to go.
        if (home || score[1 - p.team] >= C.first - 2) { const thief = foes.filter((f) => mine.some((q) => q.lit && far(q, f) < NEAR + 3)).sort((a, b) => far(a, p) - far(b, p))[0]; if (thief) return hunts(p, thief, k, hurry); const q = mine.filter((z) => z.lit)[me % Math.max(1, mine.filter((z) => z.lit).length)]; if (home && q && far(q, p) > NEAR + 5) { go(q.x, q.y); return true; } if (home && S.brave < .6) { still(); return true; } }
        if (!M.cake || !M.cake.lit || M.cake.team === p.team || Math.random() < .02) M.cake = all.filter((q) => q.team !== p.team && q.lit).sort((a, b) => far(a, p) + L.filter((m) => m !== p && far(m, a) < 9).length * 16 - far(b, p) - L.filter((m) => m !== p && far(m, b) < 9).length * 16)[0] || null; if (!M.cake) return false; if (!hurry) { still(); return true; } go(M.cake.x, M.cake.y); return true;
      }
    };
  },

  /* ---------- walk Lola across ---------- */
  // Each team has a Lola, who wants to get to the other side. She walks when one of her own is beside her, and faster with two. Somebody of the other team in front of her, and she stops for a chat. She never falls off.
  lola({ P, W, C, R, n, now, up, thing, say, score, done, mates, hunts, isOver }) {
    let end = 30 * W.k, side = Math.min(14 * W.k, W.deepAt(0) * .5); const free = (x, y) => [[4, 0], [0, 6], [0, -6]].every(([a, b]) => W.solid(x + a, y + b, 0) && W.solid(-x - a, y + b, 0)); while (side > 7 && !(free(12, side) && free(12, -side))) side--; while (end > 14 && !(free(end, side) && free(end, -side))) end--; const lane = [-side, side], RL = 3.4, L = [0, 1].map((k) => thing({ k, x: (k ? 1 : -1) * end, y: lane[k], n: 0 })), way = (k) => (k ? -1 : 1), goal = (k) => way(k) * end, BESIDE = 9.5;
    const near = (o, k) => P.filter((p) => up(p) && p.z < 6 && p.daze <= .1 && p.team === k && far(p, o) < BESIDE), stops = (o) => near(o, 1 - o.k).some((p) => (p.x - o.x) * way(o.k) > -R * .6), state = (o) => (o.wait > 0 ? 'home' : stops(o) ? 'chat' : near(o, o.k).length ? 'walk' : 'wait');
    return {
      L, end, state, goal, way,
      aside(p) { if (p.z > 8) return; L.forEach((o) => { if (o.wait > 0) return; const x = p.x - o.x, y = p.y - o.y, d = Math.hypot(x, y) || .01, q = RL + R * .8; if (d >= q) return; const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, now())) { p.x = px; p.y = py; } }); },
      step(dt) {
        if (now() <= 0 || isOver()) return; L.forEach((o) => {
          const k = o.k; if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { o.x = -goal(k); o.y = lane[k]; o.vx = 0; o.wait = 0; say('fresh', { x: o.x, y: o.y }); } return; }
          const A = near(o, k), go = state(o) === 'walk'; o.vx = go ? way(k) * (A.length > 1 ? C.fast : C.walk) * (n > 14 ? 1.4 : n > 8 ? 1.2 : 1) : 0; o.x += o.vx * dt; if (go) A.forEach((p) => { p.goals += dt; }); const u = clamp((o.x * way(k) + end) / (2 * end), 0, 1), was = Math.floor(score[k] + 1e-6); score[k] = was + Math.min(.95, u * .95);
          if (o.x * way(k) >= end) { score[k] = was + 1; o.vx = 0; o.wait = 1.4; say('point', { id: A[0] ? A[0].id : '', team: k, x: o.x, y: o.y, m: 1 }); if (was + 1 >= C.first || now() > C.seconds) done(k); }
        });
      },
      role: () => '',
      bot(p, k) {
        const { go, foes, still, S } = k, o = L[p.team], e = L[1 - p.team], T = mates(p.team).filter(up), i = [...T].sort((a, b) => far(a, o) - far(b, o)).indexOf(p), w = Math.max(1, Math.round(T.length * .4)), hurry = Math.random() < S.brave + .3, block = foes.filter((f) => far(f, o) < BESIDE + 3).sort((a, b) => far(a, p) - far(b, p))[0];
        if (i < w && o.wait <= 0) { if (block && Math.random() < .85) return hunts(p, block, k, hurry); const x = o.x - way(p.team) * 3, y = o.y + (i % 2 ? -6 : 6); if (Math.hypot(x - p.x, y - p.y) > 2.5) go(x, y); else still(); return true; }
        // The others stand in front of theirs, and shove whoever walks her.
        // Two or three are enough for that: with a crowd in her way she'd never get anywhere.
        if (e.wait > 0 || [...T].filter((m) => m !== p && far(m, e) < far(p, e)).length >= Math.max(1, Math.round(T.length * .25))) return false; const f = foes.filter((q) => far(q, e) < BESIDE + 2).sort((a, b) => far(a, p) - far(b, p))[0]; if (f && far(f, p) < 13) return hunts(p, f, k, hurry); const x = e.x + way(1 - p.team) * 7, y = e.y + ((i - w) % 2 ? 5 : 0); if (!hurry) { still(); return true; } if (Math.hypot(x - p.x, y - p.y) > 3) go(x, y); else still(); return true;
      }
    };
  },

  /* ---------- trip to Jerusalem ---------- */
  // While the music plays a rope keeps everybody away from the chairs. Then it stops. One chair less than there are people, and always an odd number, so one team has more. Whoever sits stays there until somebody shoves them off.
  // n of every chair says how far it is: under .3 the music plays, under .7 it's time to sit, and over that they're counted.
  chairs({ P, W, C, R, n, r, now, up, thing, say, award, holds, mates, rank, hunts, isOver }) {
    let N = Math.min(9, n - 1); if (N % 2 === 0) N--; N = Math.max(1, N); const RR = N === 1 ? 0 : clamp(5 + N * 1.2, 8, 15.5), ROPE = RR + 6, L = Array.from({ length: N }, (_, k) => thing({ k })), S = { ph: 0, at: 0, len: 3, full: 0, beat: 0, song: 0 };
    const set = () => { const a0 = r() * TAU; L.forEach((o, k) => { const a = a0 + k / N * TAU; let x = 0, y = 0; for (let i = 0; i < 12; i++) { const q = RR + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.6; x = Math.cos(a) * q; y = Math.sin(a) * q; if (W.solid(x, y, Math.max(0, now()) + 4)) break; } Object.assign(o, { p: null, x, y, n: 0, cool: 0, last: null }); }); }; set();
    const music = () => { S.ph = 0; S.at = now(); S.len = 2.4 + r() * 3.4; S.full = 0; S.song++; set(); };
    return {
      L, ROPE, playing: () => L[0].n < .3, open: () => L[0].n > .3 && L[0].n < .7,
      stay(p) { if (now() <= 0 || L[0].n > .3 || p.z > 9 || isOver()) return; const d = Math.hypot(p.x, p.y) || .01; if (d >= ROPE) return; const x = p.x / d * ROPE, y = p.y / d * ROPE; if (W.solid(x, y, now())) { const k = Math.min(1, .25 + d / ROPE * .4, .9 / (ROPE - d)); p.x += (x - p.x) * k; p.y += (y - p.y) * k; } },
      step(dt) {
        const t = now(); if (t <= 0 || isOver()) return; const u = t - S.at;
        if (S.ph === 0) { S.beat -= dt; if (S.beat <= 0) { S.beat = .96; say('second', { team: S.song % 2, x: 0, y: 0 }); } if (u >= S.len) { S.ph = 1; S.at = t; L.forEach((o) => { o.n = .5; }); say('stop', { x: 0, y: 0 }); } return; }
        if (S.ph === 2) { if (u > 1.4) music(); return; }
        L.forEach((o) => { o.cool = Math.max(0, o.cool - dt); const p = o.p; if (p) { if (!up(p) || p.daze > .1) { o.p = null; o.last = p; o.free = t + .9; o.cool = .3; return; } const d = far(p, o), k = Math.min(1, 42 * dt / (d || 1)); /* slides onto it */ p.x += (o.x - p.x) * k; p.y += (o.y - p.y) * k; p.vx = p.vy = 0; p.dash = null; return; } if (o.cool > 0) return; const q = P.filter((m) => up(m) && m.daze <= .1 && m.z < 4 && !(m.safe > .5) && !holds(m) && !(m === o.last && o.free > t) && far(m, o) < R * 1.75).sort((a, b) => far(a, o) - far(b, o))[0]; if (q) { o.p = q; say('take', { id: q.id, x: o.x, y: o.y, q: 1 }); } });
        S.full = L.every((o) => o.p) ? S.full + dt : 0; if (S.full < (n > 8 ? 1.3 : 1.9) && u < (n > 8 ? 7 : 9)) return;
        L.forEach((o) => { o.n = 1; }); S.ph = 2; S.at = t; award(L.map((o) => o.p).filter(Boolean));
      },
      knocked(q) { const o = holds(q); if (!o) return; o.p = null; o.last = q; o.free = now() + 1.2; o.cool = .25; }, button: (p) => !!holds(p), press: () => {}, role: (p) => (holds(p) ? 'S' : ''), speed: (p) => (holds(p) ? .01 : 1),
      save: () => ({ ...S }), load(v) { Object.assign(S, v); },
      bot(p, k) {
        const { go, foes, still, S: Z } = k, hurry = Math.random() < Z.brave + .35; if (holds(p)) { still(); return true; }
        if (S.ph !== 1) { const f = foes.filter((q) => far(q, p) < 12)[0]; if (f && Math.random() < Z.brave * .25) return hunts(p, f, k, hurry); if (!hurry) { still(); return true; } const a = Math.atan2(p.y, p.x) + .5; let q = ROPE + 4; while (q > ROPE && !W.solid(Math.cos(a) * (q + 3), Math.sin(a) * (q + 3), now())) q--; go(Math.cos(a) * q, Math.sin(a) * q); return true; }
        const c = L.filter((o) => !o.p).sort((a, b) => far(a, p) - far(b, p)).find((o) => rank(p, o) < 2); if (c) { if (!hurry) { still(); return true; } go(c.x, c.y); return true; } const f = foes.filter((q) => holds(q)).sort((a, b) => far(a, p) - far(b, p))[0]; return f ? hunts(p, f, k, hurry) : false;
      }
    };
  },

  /* ---------- stack the tower ---------- */
  // The score is how high it is. Shove into theirs, and the top one falls off and lies there for whoever gets it.
  tower({ P, W, C, R, n, r, now, up, things, thing, say, point, holds, mates, homes, flies, picks, spill, lob, hunts, score, solid, knock, isOver }) {
    const Q = homes(4.6), cool = [0, 0]; Q.forEach((q) => solid.push(q)); for (let i = 0; i < clamp(Math.round(n / 5) + 1, 2, 5); i++) thing({ wait: .3 + i * .6, z: -90 });
    const fresh = (o) => { for (let i = 0; i < 20; i++) { o.x = (r() - .5) * 16 * W.k; o.y = (r() - .5) * 46 * W.k; if (W.solid(o.x, o.y, now()) && !W.postsAt(now()).some((q) => far(q, o) < q.r + 3) && !things.some((q) => q !== o && !q.p && q.wait <= 0 && far(q, o) < 8)) break; } if (!W.solid(o.x, o.y, now())) [o.x, o.y] = W.landing(now(), r); Object.assign(o, { z: 44, vx: 0, vy: 0, vz: 0, wait: 0, by: null, last: null }); say('fresh', { x: o.x, y: o.y }); };
    const add = (o, k, p) => { if (p && p.team === k) p.goals++; Object.assign(o, { p: null, x: Q[k].x, y: Q[k].y, z: -90, vx: 0, vy: 0, vz: 0, wait: 1.3 }); point(k, Q[k], p); };
    // Somebody ran into it.
    const topple = (k, p) => { cool[k] = 5; const q = Q[k], a = Math.atan2(p.y - q.y, p.x - q.x); say('crash', { id: p.id, team: k, x: q.x, y: q.y }); knock(p, Math.cos(a), Math.sin(a), 20 / W.bouncy, '', .15, .2); /* not again right away, or nobody ever gets there */ for (let i = 0; i < 1 && score[k] >= 1; i++) { score[k]--; const o = things.find((z) => !z.p && z.wait > 0); if (!o) continue; const b = Math.atan2(-q.y, -q.x) + (r() - .5) * 1.8; Object.assign(o, { x: q.x + Math.cos(b) * (q.r + 3), y: q.y + Math.sin(b) * (q.r + 3), z: 16, vx: Math.cos(b) * 20, vy: Math.sin(b) * 20, vz: 16, wait: 0, cool: .5, by: null, last: null }); } };
    return {
      Q,
      step(dt) {
        [0, 1].forEach((k) => { cool[k] = Math.max(0, cool[k] - dt); if (cool[k] || isOver() || now() <= 0) return; const p = P.find((m) => up(m) && m.team !== k && m.dash && m.z < 6 && far(m, Q[k]) < Q[k].r + R + 1.2 && (Q[k].x - m.x) * m.vx + (Q[k].y - m.y) * m.vy > 0); if (p) topple(k, p); });
        things.forEach((o) => {
          o.cool = Math.max(0, (o.cool || 0) - dt); const p = o.p; if (p) { if (!up(p)) return spill(o); o.x = p.x; o.y = p.y; o.z = p.z; if (!isOver() && now() > 0 && far(p, Q[p.team]) < Q[p.team].r + 5 && p.z < 6) add(o, p.team, p); return; }
          if (o.wait > 0) { o.wait -= dt; if (o.z > -80) { o.vz -= 92 * dt; o.z += o.vz * dt; } if (o.wait <= 0) fresh(o); return; }
          if (flies(o, dt)) { o.wait = 1; o.vz = 4; return; } if (!isOver() && now() > 0 && o.by && o.vz <= 0 && o.z < 9) { const b = Q.find((q) => far(q, o) < q.r + .8); if (b && b.team === o.by.team) return add(o, b.team, o.by); } if (o.z <= 0) o.by = null; const b = picks(o); if (b) { o.p = b; o.by = b; say('take', { id: b.id, x: b.x, y: b.y }); }
        });
      },
      knocked(q) { const o = holds(q); if (o) spill(o); }, button: (p) => !!holds(p), press: (p) => lob(p, Q[p.team], C.toss), role: (p) => (holds(p) ? 'T' : ''), speed: (p) => (holds(p) ? C.slow : 1), save: () => [...cool], load(v) { cool.splice(0, 2, ...v); },
      bot(p, k) {
        const { go, foes, still, S } = k, o = holds(p), q = Q[p.team], e = Q[1 - p.team], T = mates(p.team).filter(up), me = T.indexOf(p), hurry = Math.random() < S.brave + .3;
        if (o) { const d = far(p, q); if (d < C.toss + 2 && (d < 13 || foes.some((f) => far(f, p) < 11)) && Math.random() < S.brave + .1) { p.in.a = Math.atan2(q.y - p.y, q.x - p.x); p.in.m = 1; p.in.taps = (p.in.taps + 1) % 256; return true; } go(q.x, q.y); return true; }
        // One in three guards the tower when somebody comes near it, one in four goes for theirs, and the rest build.
        const near = foes.filter((f) => far(f, q) < 15 && !holds(f)).sort((a, b) => far(a, p) - far(b, p))[0]; if (near && me % 3 === 0 && T.length > 1) return hunts(p, near, k, hurry);
        if (score[1 - p.team] >= 1 && (me % 3 === 1 || score[1 - p.team] >= C.first - 2 && me % 2)) { const d = far(p, e); if (d < e.r + 11 && p.daze <= 0) { if (Math.random() < S.brave * .6) { p.in.a = Math.atan2(e.y - p.y, e.x - p.x); p.in.m = 1; p.in.taps = (p.in.taps + 1) % 256; } else still(); return true; } if (!hurry) { still(); return true; } go(e.x, e.y); return true; }
        const i = (z) => T.filter((m) => !holds(m)).sort((a, b) => far(a, z) - far(b, z)).indexOf(p), good = things.filter((z) => !z.p && z.wait <= 0 && z.z < 20).sort((a, b) => far(a, p) - far(b, p)).find((z) => i(z) < 2); if (good) { if (!hurry) { still(); return true; } go(good.x, good.y); return true; }
        const thief = foes.filter((f) => holds(f)).sort((a, b) => far(a, p) - far(b, p))[0]; return thief ? hunts(p, thief, k, hurry) : false;
      }
    };
  },

  /* ---------- family picture ---------- */
  // One frame on the floor and a countdown. n = how far that is, 1 = the flash. As many from both teams? Then she takes another one right away.
  photo({ P, W, C, R, n, r, now, up, thing, say, award, rank, hunts, isOver }) {
    const RF = clamp(5.5 + Math.sqrt(n) * 1.65, 8, 13), F = thing({ x: 0, y: 0, wait: .6 }), S = { len: C.pose + 1, first: 1 }, inside = (k) => P.filter((p) => p.team === k && up(p) && p.z < 8 && far(p, F) < RF);
    const place = () => { const x0 = F.x, y0 = F.y, t = Math.max(0, now()); for (let i = 0; i < 60; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .75, x = Math.cos(a) * d * W.wideAt(t + 4), y = Math.sin(a) * d * W.deepAt(t + 4), q = i < 40 ? RF * .8 : 4; if (!S.first && i < 40 && Math.hypot(x - x0, y - y0) < 18) continue; if (![[0, 0], [q, 0], [-q, 0], [0, q], [0, -q]].every(([u, v]) => W.solid(x + u, y + v, t + 4)) || W.postsAt(t).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 4)) continue; F.x = x; F.y = y; break; } }; if (n) { F.x = 0; F.y = 0; if (![[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([u, v]) => W.solid(u, v, 3))) place(); }
    return {
      F, RF, inside, count: () => [inside(0).length, inside(1).length],
      step(dt) {
        const t = now(); if (t <= 0 || isOver()) return; if (F.wait > 0) { F.wait -= dt; if (F.wait <= 0) { if (!S.first) place(); S.first = 0; F.wait = 0; F.n = 0; say('fresh', { x: F.x, y: F.y }); } return; }
        if (!W.solid(F.x, F.y, t)) { place(); F.n = Math.min(F.n, .3); } const was = Math.floor(F.n * S.len); F.n = Math.min(1, F.n + dt / S.len); if (Math.floor(F.n * S.len) !== was && F.n < 1) say('fuse', { x: F.x, y: F.y, q: F.n }); if (F.n < 1) return;
        say('snap', { team: 0, x: F.x, y: F.y, q: 0 }); S.len = C.pose; F.wait = 1; award([...inside(0), ...inside(1)]);
      },
      save: () => ({ ...S }), load(v) { Object.assign(S, v); },
      bot(p, k) {
        const { go, foes, still, S: Z } = k, hurry = Math.random() < Z.brave + .35; if (F.wait > 0) return false; const d = far(p, F), f = foes.filter((q) => far(q, F) < RF + 3).sort((a, b) => far(a, p) - far(b, p))[0]; if (f && far(f, p) < 13 && Math.random() < .75) return hunts(p, f, k, hurry);
        if (!hurry) { still(); return true; } const a = rank(p, F) * 2.4 + p.team, q = RF * .55; if (d > RF * .8) go(F.x + Math.cos(a) * q, F.y + Math.sin(a) * q); else still(); return true;
      }
    };
  },

  /* ---------- shark attack ---------- */
  // Each team has a panda on its own side. Shove theirs off, anywhere, and it's a point: the shark swims to whichever is closest to the edge, and it's there when one comes down.
  jaws({ P, W, C, R, now, r, up, thing, say, knock, fall, drift, point, mates, hunts, isOver }) {
    const RB = 5.4, B = [0, 1].map((k) => thing({ k, x: (k ? 1 : -1) * 13, y: 0 })), fish = thing({ k: 2, x: 0, y: 40 }); let a = Math.PI / 2, way = 1;
    const rim = (g) => { let d = 14; while (d < 78 && W.solid(Math.cos(g) * d, Math.sin(g) * d, now())) d += 1.5; return d; }, turn = (x) => ((x + Math.PI) % TAU + TAU) % TAU - Math.PI, live = (b) => b.wait <= 0;
    const kick = (p) => { const L = B.filter((b) => live(b) && b.z < 8).sort((x, y) => far(x, p) - far(y, p)); return L[0] && far(L[0], p) < 40 ? L[0] : null; };
    return {
      RB, kick, B, fish,
      boot(p, g, q, power) { const b = kick(p); if (!b) return; const x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || .01, ux = Math.cos(g) * .6 + x / d * .4, uy = Math.sin(g) * .6 + y / d * .4, l = Math.hypot(ux, uy) || 1, v = (C.kick + C.kickMore * q) * power; b.vx = ux / l * v; b.vy = uy / l * v; if (q > .4) b.vz = 7; b.by = p; b.hot = now() + 1.2; say('boot', { id: p.id, x: b.x - x / d * RB, y: b.y - y / d * RB, q }); },
      aside(p) { B.forEach((b) => { if (!live(b) || p.z > 8) return; const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01, q = RB + R * .85; if (d >= q) return; const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, now())) { p.x = px; p.y = py; } }); },
      step(dt) {
        const t = now(), T = B.filter(live).sort((x, y) => Math.hypot(y.x + y.vx * .4, y.y + y.vy * .4) - Math.hypot(x.x + x.vx * .4, x.y + x.vy * .4))[0]; if (T && t > 0) { const d = turn(Math.atan2(T.y + T.vy * .3, T.x + T.vx * .3) - a), m = Math.min(Math.abs(d), C.swim * dt); if (Math.abs(d) > .05) way = Math.sign(d); a += Math.sign(d) * m; } const D = rim(a) + 5; fish.x = Math.cos(a) * D; fish.y = Math.sin(a) * D; fish.z = 0; fish.vx = -Math.sin(a) * way * 8; fish.vy = Math.cos(a) * way * 8; fish.n = T && Math.hypot(T.x, T.y) > rim(a) - 16 && far(T, fish) < 26 ? 1 : 0;
        // It also bites whoever hangs there.
        if (t > 2) P.forEach((p) => { if (p.how === 'h' && (p.hang.age || 0) > .7 && far(p, fish) < 7) { say('chomp', { id: p.id, x: p.x, y: p.y }); fall(p); p.hang = null; p.z = -9; p.vz = -20; } });
        B.forEach((b, k) => {
          if (b.wait > 0) { b.wait -= dt; if (b.z > -80) { b.vz -= 92 * dt; b.z += b.vz * dt; b.x += b.vx * dt; b.y += b.vy * dt; } if (b.wait <= 0) { let x = (k ? 1 : -1) * 10, y = (r() - .5) * 16; if (!W.solid(x, y, t)) [x, y] = W.landing(t, r); Object.assign(b, { x, y, z: 46, vx: 0, vy: 0, vz: 0, wait: 0, by: null }); say('fresh', { x, y }); } return; }
          if (b.z > 0 || b.vz) { b.vz -= 80 * dt; b.z += b.vz * dt; if (b.z <= 0) { b.z = 0; b.vz = b.vz < -14 ? -b.vz * .4 : 0; } } const low = b.z < 1.5, [dx, dy] = low ? drift(b) : [0, 0], w = Math.exp(-(low ? (W.ice ? .5 : 1.35) : .3) * dt); b.vx = (b.vx + dx * dt * .6) * w; b.vy = (b.vy + dy * dt * .6) * w; b.x += b.vx * dt; b.y += b.vy * dt; const v = Math.hypot(b.vx, b.vy);
          W.postsAt(t).forEach((o) => { const x = b.x - o.x, y = b.y - o.y, d = Math.hypot(x, y) || .01, q = o.r + RB; if (d >= q) return; const nx = x / d, ny = y / d, u = b.vx * nx + b.vy * ny; b.x = o.x + nx * q; b.y = o.y + ny * q; if (u < 0) { b.vx -= 1.6 * u * nx; b.vy -= 1.6 * u * ny; } });
          P.forEach((p) => {
            if (!up(p) || p.z > b.z + 5 || b.z > 9) return; const x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || .01, q = RB + R * .85; if (d >= q) return; const nx = x / d, ny = y / d, vp = (p.vx + p.kx) * nx + (p.vy + p.ky) * ny, vb = b.vx * nx + b.vy * ny;
            if (-vb > 24 && b.by !== p && !p.dash) { if (knock(p, -nx, -ny, Math.min(36, -vb * .75), b.by && b.by.team !== p.team ? b.by.id : '', .35)) say('bonk', { id: p.id, x: p.x, y: p.y }); b.vx *= .7; b.vy *= .7; return; }
            const push = vp * (p.dash ? .8 : .35); if (vp > 0 && push > vb) { b.vx += nx * (push - vb); b.vy += ny * (push - vb); if (vp > 6) b.by = p; } const o = q - d, e = Math.min(1.5, o * .6), px = p.x - nx * e, py = p.y - ny * e; b.x += nx * o * .5; b.y += ny * o * .5; if (W.solid(px, py, t)) { p.x = px; p.y = py; }
          });
          if (low && !W.solid(b.x, b.y, t)) { b.vz = Math.max(b.vz, 5); b.wait = 1.8; if (isOver() || t <= 0) return; a = Math.atan2(b.y, b.x); const p = b.by && b.by.team !== k ? b.by : null; if (p) p.goals++; say('chomp', { id: '', x: b.x, y: b.y }); point(1 - k, { x: b.x, y: b.y }, p); }
        }); const [b, c] = B; if (live(b) && live(c)) { const x = c.x - b.x, y = c.y - b.y, d = Math.hypot(x, y) || .01; if (d < RB * 2) { const nx = x / d, ny = y / d, u = (b.vx - c.vx) * nx + (b.vy - c.vy) * ny, o = (RB * 2 - d) / 2; b.x -= nx * o; b.y -= ny * o; c.x += nx * o; c.y += ny * o; if (u > 0) { b.vx -= u * nx * .9; b.vy -= u * ny * .9; c.vx += u * nx * .9; c.vy += u * ny * .9; } } }
      },
      save: () => ({ a, way }), load(v) { a = v.a; way = v.way; },
      bot(p, k) {
        const { go, fire, foes, still, S } = k, mine = B[p.team], their = B[1 - p.team], L = mates(p.team).filter(up), i = [...L].sort((x, y) => far(x, mine) - far(y, mine)).indexOf(p), many = Math.max(1, Math.ceil(L.length * .5)), hurry = Math.random() < S.brave + .3;
        // Behind it, in line with where it has to go, and then shove.
        const roll = (b, tx, ty, j) => { const l = Math.hypot(tx - b.x, ty - b.y) || 1, ux = (tx - b.x) / l, uy = (ty - b.y) / l, x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || 1, line = (x * ux + y * uy) / d; if (d < RB + 8 && line > .6 && p.daze <= 0) { if (Math.random() < S.brave * .8) { fire(b, Math.random() < .6 ? .08 : .2 + Math.random() * .3); return true; } go(b.x, b.y); return true; } if (!hurry) { still(); return true; } const side = (x * uy - y * ux) > 0 ? -1 : 1, off = line < .2 && d < RB + 9 ? 11 * side : (j % 2 ? 2.5 : -2.5) * Math.min(j, 2); go(b.x - ux * (RB + 5) - uy * off, b.y - uy * (RB + 5) + ux * off); return true; };
        const out = (b) => { const d = Math.hypot(b.x, b.y) || 1, s = p.team ? -1 : 1; return d < 9 ? [s * 60, b.y * 2] : [b.x / d * 70, b.y / d * 70]; }; /* ours is close to the edge: the two nearest bring it back. The others go for theirs */ if (live(mine) && i < Math.min(2, Math.max(1, Math.round(L.length * .35))) && (Math.hypot(mine.x, mine.y) > 15 || foes.some((f) => far(f, mine) < 14))) { const f = foes.filter((q) => far(q, mine) < 15).sort((x, y) => far(x, p) - far(y, p))[0]; if (f && far(f, p) < 13 && Math.random() < .6) return hunts(p, f, k, hurry); return roll(mine, 0, 0, i); } const j = [...L].sort((x, y) => far(x, their) - far(y, their)).indexOf(p); if (live(their) && j < Math.min(3, many)) return roll(their, ...out(their), j); const f = foes.filter((q) => far(q, mine) < 18).sort((x, y) => far(x, p) - far(y, p))[0]; return f ? hunts(p, f, k, hurry) : false;
      }
    };
  },

  /* ---------- the shove-off ---------- */
  // No mission here: whoever goes off the edge is a point for the other team, and it counts the moment they fall. Hanging on doesn't count yet.
  brawl({ P, W, R, up, point, isOver, now }) {
    return {
      step() { P.forEach((p) => { if (p.how !== 'f') { if (p.how !== 'o') p.fell = 0; return; } if (p.fell || isOver() || now() <= 0) return; p.fell = 1; const d = Math.hypot(p.x, p.y) || 1, by = P.find((q) => q.id === p.by && q.team !== p.team); point(1 - p.team, W.solid(p.x, p.y, now()) ? p : { x: p.x - p.x / d * 4, y: p.y - p.y / d * 4 }, by); }); },
      // Somebody of theirs hangs on close by, and nobody is on it yet? Finish it. The rest is the plain fight (shove-sim.js).
      bot(p, { go, fire, still, S }) {
        const L = P.filter((q) => q.team !== p.team && q.how === 'h' && q.hang && now() - q.offAt > 1.3 && far(q.hang, p) < 20 && P.filter((m) => m !== p && m.team === p.team && up(m) && far(m, q.hang) < far(p, q.hang)).length < 1), q = L[0]; if (!q) return false; const h = q.hang, d = far(h, p);
        if (d < R * 2.6 && p.daze <= 0) { if (Math.random() < S.brave * .6) fire({ x: h.x + h.ox * 4, y: h.y + h.oy * 4 }, .06); else still(); return true; } go(h.x - h.ox * R * 1.4, h.y - h.oy * R * 1.4); return true;
      }
    };
  }
};
