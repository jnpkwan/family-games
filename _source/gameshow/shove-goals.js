// Shove: how a round is won. Every round of a game has another goal, with the same two thumbs. The fight itself (shove-sim.js) asks this file what the goal wants:
// what lies around or gets carried (things), who has it, the score, and when it's over. No pictures and no network, like the fight.
// stand = the last team on it. ball = shove a beach ball off their side. bomb = pass it on before it goes off. crown = wear it, as a team. giant = each team has one, and theirs has to go.
// pack = carry presents to your team's box (only in version 4, drawShove in shove-rules.js).
import { dice } from './shove-places.js';
import { apart } from './shove-shapes.js';
import { R } from './shove-rules.js';
import { MISSIONS, LIVELY, firstOf, makeMission } from './shove-missions.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// up = the one thing that scores and shove = what a shove is good for, both on the card before the round (just = the round is only shoving), label is what the two numbers at the top count and how many it takes, ticks = the score goes up by itself while you do it, me = what it says on the phone of whoever has it. not = places where it makes no sense.
export const GOALS = {
  stand: { name: 'Last team standing', say: 'Shove them all off. Whoever still has somebody on it wins.', label: () => 'Still on it' },
  ball: { name: 'Beach ball', up: 'Shove the ball off their side.', shove: 'Shove whoever is in the way.', label: (n) => `Score ${n} goals`, not: ['donut', 'sink', 'cake', 'piano', 'clock'], most: 'Most goals', did: (n) => `scored ${n}` },
  bomb: { name: 'Hot bomb', up: 'The bomb goes off on one of them.', shove: 'Got it? Shove one of them, and it’s theirs.', label: (n) => `Let it go off on them ${n} times`, me: ['You’ve got the bomb!', 'Shove one of them to pass it on.'], most: 'Best bomb pass', did: (n) => `got ${n} of them with the bomb` },
  crown: { not: ['carousel'], name: 'Keep the crown', up: 'Wear the crown. Every second is a point.', shove: 'Shove whoever has it, and grab it.', ticks: 1, label: (n) => `Wear it for ${n} seconds`, me: ['You’ve got the crown!', 'Run! Every second counts.'], most: 'Longest with the crown', did: (n) => `wore the crown for ${n} s` },
  giant: { name: 'Giants', say: 'Each team has a giant. Knock theirs off first.', label: () => 'Still on it', me: ['You’re the giant!', 'Stay on. If you fall, they win.'], most: 'Giant slayer', did: () => 'knocked the giant off' },
  pack: { name: 'Pack the box', up: 'Put a present in your team’s box.', shove: 'Shove whoever carries one. They drop it.', label: (n) => `Pack ${n} presents`, me: ['You’ve got a present!', 'Run to your box, or throw it in.'], most: 'Most presents packed', did: (n) => `packed ${n}`, next: 1, only: ['pizza', 'choco', 'flan', 'pancake', 'mooncake', 'sushi', 'halohalo', 'donut', 'ice'], also: LIVELY },
  ...MISSIONS
};
export const goalOf = (g) => GOALS[g] || GOALS.stand;
// The line on the card, with how many it takes.
export const packFirst = (first, n) => first + clamp(Math.round((n - 8) / 3), 0, 4); // more people, more presents
export const needs = (T, g, n = 6) => (g === 'pack' ? packFirst(T.goals.pack.first, n) : MISSIONS[g] ? firstOf(T, g, n) : ((T.goals || {})[g] || {}).first || 0);
export const sayGoal = (T, g) => goalOf(g).up || goalOf(g).say;
// The floor falls apart as usual when that's what the round is about. With a ball it stays whole, and otherwise only about half of it goes.
// In the final showdown the floor goes fast, whatever it's about. The middle stays.
export const isFinal = (x) => String(x || '').split(',').includes('final');
export const timesOf = (T, g, x) => (isFinal(x) ? Object.assign({}, T, T.final) : g === 'ball' || g === 'pack' || (MISSIONS[g] && !MISSIONS[g].floor) ? Object.assign({}, T, { calmSeconds: 1e4, coreSeconds: 2e4, lastSeconds: 3e4 }) : g === 'bomb' || g === 'crown' || MISSIONS[g] ? Object.assign({}, T, { calmSeconds: 13, coreSeconds: 135, lastSeconds: 1e4 }) : T);
export const longest = (T, g) => { const c = (T.goals || {})[g]; return c && c.seconds ? c.seconds + c.extra : T.lastSeconds; };

// sim = the few things of the fight this needs. It says what happened with sim.say, like the fight does.
export function makeGoal(kind, ctx) { const calm = !!ctx.calm;
  if (MISSIONS[kind]) return makeMission(kind, ctx); const { P, W, T, S, seed, n, say, knock, fall, drift, now } = ctx;
  const C = Object.assign({}, (T.goals || {})[kind], kind === 'pack' ? { first: packFirst(T.goals.pack.first, n) } : {}), r = dice(seed * 13 + 5), things = [], score = [0, 0], lost = [null, null], up = (p) => p.how === 'u', on = (p) => p.how === 'u' || p.how === 'h'; let over = null, set = false;
  const thing = (o) => Object.assign({ p: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, n: 0, wait: 0, how: 'u' }, o), RB = 6.4, mates = (k) => P.filter((p) => p.team === k), pick = (L) => L[Math.floor(r() * L.length)];
  if (kind === 'ball' || kind === 'crown') things.push(thing({ z: kind === 'ball' ? RB : 0 })); if (kind === 'crown' && !W.solid(0, 0, 0)) [things[0].x, things[0].y] = W.landing(0, r); if (kind === 'bomb') for (let i = 0; i < (n > 9 ? 2 : 1); i++) things.push(thing({ wait: 1.2, k: i ? 1 : 0 })); if (kind === 'giant') things.push(thing(), thing());
  if (kind === 'pack') for (let i = 0; i < clamp(Math.round(n / 3), 2, 5); i++) things.push(thing({ wait: .4 + i * .7, z: -90, n: 0 }));
  const first = r() < .5 ? 1 : 0, holds = (p) => (kind === 'bomb' || kind === 'crown' || kind === 'pack' ? things.find((o) => o.p === p) : null), done = (k) => { if (over || k < 0) return; over = { win: k, at: now() }; say('wipe', { team: k }); };
  function point(k, o, p) { score[k]++; say('point', { id: p && p.team === k ? p.id : '', team: k, x: o.x, y: o.y, m: 1 }); if (score[k] >= C.first || now() > C.seconds) done(k); }

  /* ---------- the ball ---------- */
  // The two ends are the goals. Over the front or the back it's only out, and comes down in the middle again.
  const side = () => W.R * .44;
  function rolls(b, dt) {
    const t = now(); if (b.wait > 0) { b.wait -= dt; if (b.z > -80) { b.vz -= 92 * dt; b.z += b.vz * dt; b.x += b.vx * dt; b.y += b.vy * dt; } if (b.wait <= 0) { Object.assign(b, { x: 0, y: (r() - .5) * 8, z: 46, vx: 0, vy: 0, vz: 0, wait: 0, by: null, n: 0, old: 0 }); say('fresh', { x: b.x, y: b.y }); } return; }
    b.old = (b.old || 0) + dt; if (b.z > RB || b.vz) { b.vz -= 80 * dt; b.z += b.vz * dt; if (b.z <= RB) { b.z = RB; b.vz = b.vz < -14 ? -b.vz * .45 : 0; } } const low = b.z < RB + 1.5;
    if (low && W.P.spin) { const w = W.turnAt(t) * dt, c = Math.cos(w), s = Math.sin(w); [b.x, b.y] = [b.x * c - b.y * s, b.x * s + b.y * c]; } const [dx, dy] = low ? drift(b) : [0, 0], w = Math.exp(-(W.ice ? .3 : low ? C.drag * (1 - .75 * clamp(((b.old || 0) - 8) / 14, 0, 1)) : .3) * dt); b.vx = (b.vx + dx * dt * .8) * w; b.vy = (b.vy + dy * dt * .8) * w; const v = Math.hypot(b.vx, b.vy); if (v > 72) { b.vx *= 72 / v; b.vy *= 72 / v; } b.x += b.vx * dt; b.y += b.vy * dt;
    P.forEach((p) => {
      if (!up(p) || p.z > b.z + 4 || b.z - RB > 9) return; const r0 = RB + R * (p.big || 1) * .85, x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || .01; if (d >= r0) return; const nx = x / d, ny = y / d, vp = (p.vx + p.kx) * nx + (p.vy + p.ky) * ny, vb = b.vx * nx + b.vy * ny;
      // A fast one bowls people over. Whoever kicked it is safe from it.
      if (-vb > 27 && b.by !== p && !p.dash) { if (knock(p, -nx, -ny, Math.min(38, -vb * .78), b.by && b.by.team !== p.team ? b.by.id : '', .35)) { say('bonk', { id: p.id, x: p.x, y: p.y }); b.vx *= .6; b.vy *= .6; } return; }
      const push = vp * (p.dash ? .8 : C.push); /* it's heavy: walking into it only gets it going slowly */ if (vp > 0 && push > vb) { b.vx += nx * (push - vb); b.vy += ny * (push - vb); if (vp > 6) b.by = p; } const o = r0 - d; b.x += nx * o * .75; b.y += ny * o * .75; const e = Math.min(1.5, o * .4), px = p.x - nx * e, py = p.y - ny * e; if (W.solid(px, py, t)) { p.x = px; p.y = py; }
    });
    if (W.P.balls) W.ballsAt(t).forEach((q) => { const d = far(q, b); if (!q.soon && d < q.r + RB) { b.vx += Math.cos(q.a) * 130 * dt; b.vy += Math.sin(q.a) * 130 * dt; } });
    if (low && !W.solid(b.x, b.y, t)) { b.n = 1; b.vz = Math.max(b.vz, 5); if (Math.abs(b.x) < side()) { /* there's a rail along the edges that aren't a goal: it comes back */ const e = W.ledge(b.x, b.y, t, 8); if (calm && e) { const [ex, ey, ox, oy] = e, v = b.vx * ox + b.vy * oy; b.n = 0; b.vz = 0; b.x = ex - ox * .6; b.y = ey - oy * .6; if (v > 0) { b.vx -= 1.75 * v * ox; b.vy -= 1.75 * v * oy; } b.vx -= ox * 5; b.vy -= oy * 5; if (v > 9) say('boing', { id: '', x: b.x, y: b.y }); return; } b.wait = 1.5; say('wide', { x: b.x, y: b.y }); return; } const k = b.x > 0 ? 0 : 1; b.wait = 2; if (b.by && b.by.team === k) b.by.goals++; if (!over) point(k, b, b.by); }
  }
  // Somebody shoves it. q = how hard, 0 to 1.
  function boot(p, a, q, power) { const b = things[0], x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || .01, ux = Math.cos(a) * .55 + x / d * .45, uy = Math.sin(a) * .55 + y / d * .45, l = Math.hypot(ux, uy) || 1, v = (T.goals.ball.kick + T.goals.ball.kickMore * q) * power * (p.big ? 1.2 : 1) * (1 + clamp(((b.old || 0) - 8) / 14, 0, 1)) /* nobody scores? Then it flies further and further, until somebody does */, along = Math.max(0, (b.vx * ux + b.vy * uy) / l); b.vx = ux / l * (v + along * .3); b.vy = uy / l * (v + along * .3); if (q > .4) b.vz = 6 + 12 * q; b.by = p; say('boot', { id: p.id, x: b.x - x / d * RB, y: b.y - y / d * RB, q }); }
  const kick = (p) => { const b = kind === 'ball' && things[0]; if (!b || b.wait > 0 || b.z - RB > 7) return null; return b; };

  /* ---------- the bomb ---------- */
  function give(b, p, by) { b.p = p; b.by = by || null; b.cool = .45; say('pass', { id: p.id, by: by ? by.id : '', x: p.x, y: p.y }); }
  function burns(b, dt) {
    b.cool = Math.max(0, (b.cool || 0) - dt); if (!b.p) { b.wait -= dt; if (b.wait > 0 || over) return; const L = mates(b.k ^ first).filter((p) => up(p) && !holds(p) && p.safe <= 0); if (!L.length) return; b.fuse = b.long = C.fuse[0] + r() * (C.fuse[1] - C.fuse[0]); b.beep = 0; give(b, pick(L)); return; }
    b.fuse -= dt; b.beep -= dt; b.x = b.p.x; b.y = b.p.y; b.z = b.p.z; b.n = clamp(b.fuse / 20, 0, 1); if (b.beep <= 0) { b.beep = b.fuse > 5 ? 1 : b.fuse > 2 ? .5 : .25; say('fuse', { id: b.p.id, q: clamp(1 - b.fuse / 8, 0, 1) }); } if (b.fuse <= 0) boom(b);
  }
  // It goes off: whoever has it flies, and so does anybody close by. The other team gets the point. The next one starts with them, so nobody runs away with it.
  function boom(b) {
    const p = b.p, k = 1 - p.team, a = Math.atan2(p.y, p.x) || r() * TAU; b.p = null; b.wait = 1.8; b.k = k ^ first; b.n = 0; say('boom', { id: p.id, by: b.by ? b.by.id : '', x: p.x, y: p.y }); if (b.by && b.by.team === k) b.by.goals++;
    P.forEach((q) => { if (q === p || !up(q)) return; const d = far(p, q); if (d < 11) knock(q, (q.x - p.x) / (d || 1), (q.y - p.y) / (d || 1), 31, '', .6, .3); }); if (on(p)) { p.hang = null; p.kx = Math.cos(a) * 26; p.ky = Math.sin(a) * 26; p.by = ''; fall(p); p.z = Math.max(1, p.z); p.vz = 62; } if (!over) point(k, p, b.by);
  }

  /* ---------- the crown ---------- */
  function lies(c, dt) {
    const t = now(), p = c.p; c.cool = Math.max(0, (c.cool || 0) - dt); if (p) { if (!up(p)) return drop(c); c.x = p.x; c.y = p.y; c.z = p.z; if (over) return; const k = p.team, was = score[k]; p.goals += dt; score[k] += dt; if (Math.floor(score[k]) !== Math.floor(was)) say('second', { id: p.id, team: k, x: p.x, y: p.y }); if (score[k] >= C.first) { score[k] = C.first; done(k); } else if (t > C.seconds && score[k] > score[1 - k]) done(k); return; }
    if (c.wait > 0) { c.wait -= dt; if (c.wait > 0) { c.vz -= 92 * dt; c.z += c.vz * dt; return; } const [x, y] = set || !W.solid(0, 0, 0) ? W.landing(t, r) : [0, 0]; Object.assign(c, { x, y, z: 40, vx: 0, vy: 0, vz: 0, wait: 0 }); say('fresh', { x, y }); }
    if (c.z > 0 || c.vz) { c.vz -= 80 * dt; c.z += c.vz * dt; if (c.z <= 0) { c.z = 0; c.vz = c.vz < -12 ? -c.vz * .4 : 0; } } const w = Math.exp(-(c.z > 1 ? .5 : W.ice ? 1.2 : 3.4) * dt); c.vx *= w; c.vy *= w; if (c.z < 1 && W.P.spin) { const g = W.turnAt(t) * dt, a = Math.cos(g), s = Math.sin(g); [c.x, c.y] = [c.x * a - c.y * s, c.x * s + c.y * a]; } const [dx, dy] = c.z < 1 ? drift(c) : [0, 0]; c.x += (c.vx + dx * .8) * dt; c.y += (c.vy + dy * .8) * dt;
    if (c.z < 1 && !W.solid(c.x, c.y, t)) { c.wait = 1.1; c.vz = 4; return; } if (t <= 0 || c.cool > 0 || c.z > 10) return; let best = null, d = R * 1.75; P.forEach((q) => { if (!up(q) || q.daze > .1 || q.safe > .5 || (q === c.last && c.free > t)) return; const v = far(q, c); if (v < d) { d = v; best = q; } }); if (best) { c.p = best; set = true; say('take', { id: best.id, x: best.x, y: best.y }); }
  }
  function drop(c) { const p = c.p; if (!p) return; c.p = null; c.last = p; c.free = now() + 1; c.cool = .3; const v = Math.hypot(p.kx, p.ky), a = v > 3 ? Math.atan2(p.ky, p.kx) + (r() - .5) * 1.6 : r() * TAU; let f = v > 3 ? 13 : 8; if (!W.solid(p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10, now())) f = -f; c.x = p.x; c.y = p.y; c.z = Math.max(8, p.z + 8); c.vx = Math.cos(a) * f; c.vy = Math.sin(a) * f; c.vz = 20; say('lose', { id: p.id, x: p.x, y: p.y }); }

  /* ---------- the boxes ---------- */
  // Each team has a big box on its own side. Presents drop in along the middle, and whoever has one can also throw it in from close by.
  const BOX = 5.6, boxes = kind === 'pack' ? [{ x: -27 * W.k, y: 0, r: BOX, team: 0 }, { x: 27 * W.k, y: 0, r: BOX, team: 1 }] : [];
  function packs(o, dt) {
    const t = now(), p = o.p; o.cool = Math.max(0, (o.cool || 0) - dt); if (p) { if (!up(p)) return spill(o); o.x = p.x; o.y = p.y; o.z = p.z; if (!over && t > 0 && far(p, boxes[p.team]) < BOX + R + 2.2 && p.z < 6) inside(o, p.team, p); return; }
    if (o.wait > 0) { o.wait -= dt; if (o.z > -80) { o.vz -= 92 * dt; o.z += o.vz * dt; } if (o.wait > 0) return; for (let i = 0; i < 20; i++) { o.x = (r() - .5) * 15 * W.k; o.y = (r() - .5) * 46 * W.k; if (W.solid(o.x, o.y, t) && !W.postsAt(t).some((q) => far(q, o) < q.r + 3) && !things.some((q) => q !== o && !q.p && q.wait <= 0 && far(q, o) < 8)) break; } if (!W.solid(o.x, o.y, t)) [o.x, o.y] = W.landing(t, r); Object.assign(o, { z: 44, vx: 0, vy: 0, vz: 0, wait: 0, n: Math.floor(r() * 6) / 10, by: null }); say('fresh', { x: o.x, y: o.y }); }
    if (o.z > 0 || o.vz) { o.vz -= 80 * dt; o.z += o.vz * dt; if (o.z <= 0) { o.z = 0; o.vz = o.vz < -12 ? -o.vz * .35 : 0; } } const low = o.z < 1, w = Math.exp(-(low ? 3.6 : .15) * dt); o.vx *= w; o.vy *= w; const [dx, dy] = low ? drift(o) : [0, 0]; o.x += (o.vx + dx * .8) * dt; o.y += (o.vy + dy * .8) * dt;
    if (!over && t > 0 && o.vz <= 0 && o.z < 9) { const b = boxes.find((q) => far(q, o) < BOX + .6); if (b) return inside(o, b.team, o.by); } if (low && !W.solid(o.x, o.y, t)) { o.wait = 1.3; o.vz = 4; return; } if (t <= 0 || o.cool > 0 || o.z > 8) return;
    let best = null, d = R * 1.8; P.forEach((q) => { if (!up(q) || q.daze > .1 || q.safe > .5 || q.z > 4 || holds(q) || (q === o.last && o.free > t)) return; const v = far(q, o); if (v < d) { d = v; best = q; } }); if (best) { o.p = best; o.by = best; say('take', { id: best.id, x: best.x, y: best.y }); }
  }
  function inside(o, k, p) { if (p && p.team === k) p.goals++; o.p = null; o.x = boxes[k].x; o.y = boxes[k].y; o.z = -90; o.vx = o.vy = o.vz = 0; o.wait = 1.1; point(k, boxes[k], p); }
  function spill(o) { const p = o.p; if (!p) return; o.p = null; o.last = p; o.free = now() + .8; o.cool = .25; const v = Math.hypot(p.kx, p.ky), a = v > 3 ? Math.atan2(p.ky, p.kx) + (r() - .5) * 1.4 : r() * TAU; let f = 11; if (!W.solid(p.x + Math.cos(a) * 11, p.y + Math.sin(a) * 11, now())) f = -f; o.x = p.x; o.y = p.y; o.z = Math.max(7, p.z + 7); o.vx = Math.cos(a) * f; o.vy = Math.sin(a) * f; o.vz = 18; say('lose', { id: p.id, x: p.x, y: p.y }); }
  // The button, with a present in your arms: throw it. Toward the box it lands in it, as long as that's not too far.
  function toss(p) {
    const o = holds(p); if (!o || kind !== 'pack') return; const a0 = p.in.m > .15 ? p.in.a : p.dir, b = boxes[p.team], d = far(b, p), to = Math.atan2(b.y - p.y, b.x - p.x), off = Math.abs(((to - a0 + Math.PI * 3) % TAU + TAU) % TAU - Math.PI), aim = d < C.toss + BOX && off < .8, a = aim ? to : a0, l = aim ? d : C.toss * .8, T0 = .55; o.p = null; o.last = p; o.by = p; o.free = now() + .7; o.cool = .1; o.x = p.x; o.y = p.y; o.z = p.z + 7; o.vx = Math.cos(a) * l / T0; o.vy = Math.sin(a) * l / T0; o.vz = 80 * T0 / 2 - 7 / T0; p.dir = a; say('lob', { id: p.id, x: p.x, y: p.y });
  }

  /* ---------- the giants ---------- */
  // A real person if there is one, and somebody else in the next game.
  function grow() { [0, 1].forEach((k) => { const L = mates(k), H = L.filter((p) => !p.bot), p = pick(H.length ? H : L); if (p) { p.big = 1.5; things[k].p = p; } }); }

  /* ---------- what the fight asks ---------- */
  const time = () => (C.seconds ? C.seconds - now() : 99);
  function step(dt) {
    if (kind === 'giant' && !set) { set = true; grow(); } if (kind === 'ball') rolls(things[0], dt); if (kind === 'bomb') things.forEach((b) => burns(b, dt)); if (kind === 'crown') lies(things[0], dt); if (kind === 'pack') { things.forEach((o) => packs(o, dt)); P.forEach((p) => { if (up(p)) around(p); }); } if (over) return;
    if (kind === 'giant') { const t = now(), [a, b] = lost; if (a === null && b === null) return; if (a !== null && b !== null) done(a > b ? 0 : 1); else if (t - (a === null ? b : a) > .7) done(a === null ? 0 : 1); return; }
    // Time's up: whoever is ahead. If it's a tie, the next one decides, and in the end where the thing is.
    if (C.seconds && now() > C.seconds) { const d = score[0] - score[1]; if (Math.abs(d) > .5) return done(d > 0 ? 0 : 1); if (now() > C.seconds + C.extra) { const o = things[0]; done(kind === 'pack' ? (d ? (d > 0 ? 0 : 1) : first) : kind === 'ball' ? (o.x > 0 ? 0 : 1) : kind === 'bomb' ? (o.p ? 1 - o.p.team : o.k ^ first) : o.p ? o.p.team : d ? (d > 0 ? 0 : 1) : first); } }
  }
  // One of them lands a shove on another.
  function hit(p, q) { if (kind !== 'bomb') return; const b = holds(p); if (b && b.cool <= 0 && q.team !== p.team && !holds(q)) give(b, q, p); }
  function knocked(q) { if (kind === 'pack') { const o = holds(q); if (o) spill(o); } if (kind === 'crown' && things[0].p === q) drop(things[0]); }
  function out(p, by) { if (kind === 'bomb') { const b = holds(p); if (b && !over) boom(b); } if (kind === 'giant' && p.big && lost[p.team] === null) { lost[p.team] = now(); if (by) by.goals++; } }
  const speed = (p) => (p.big ? .9 : kind === 'bomb' && holds(p) ? 1.14 : kind === 'crown' && holds(p) ? .95 : kind === 'pack' && holds(p) ? C.slow : 1);
  // Nobody walks through a box.
  function around(p) { boxes.forEach((b) => { const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01, q = BOX + R * .8; if (d >= q || p.z > 9) return; const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, now())) { p.x = px; p.y = py; } else { p.x = b.x + (b.x < 0 ? q : -q) * .7; p.y = b.y + (y < 0 ? -q : q) * .75; } }); }
  // On a phone, my own toy doesn't walk through the ball either.
  function keepOut(p) { if (boxes.length) around(p); const b = kick(p); if (!b) return; const r0 = RB + R * .8, x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01; if (d >= r0) return; const px = p.x + x / d * (r0 - d) * .5, py = p.y + y / d * (r0 - d) * .5; if (W.solid(px, py, now())) { p.x = px; p.y = py; } }

  /* ---------- the computer ---------- */
  // go(x, y) walks there without falling off, fire(target, how long) shoves. Says true when it has decided.
  function bot(p, { go, fire, foes, still, S }) {
    const near = (o, k) => mates(k).filter(up).sort((a, b) => far(a, o) - far(b, o)).indexOf(p), hurry = Math.random() < S.brave + .25;
    if (kind === 'ball') {
      const b = things[0]; if (b.wait > 0) return false; const i = near(b, p.team), many = Math.min(3, Math.max(2, Math.ceil(mates(p.team).length * .5))); /* five a side on one ball and it never goes anywhere */ if (i >= many) return false; const way = p.team ? -1 : 1, tx = way * W.R, ty = clamp(b.y * 1.25, -W.R * .7, W.R * .7), l = Math.hypot(tx - b.x, ty - b.y) || 1, ux = (tx - b.x) / l, uy = (ty - b.y) / l, x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || 1, line = (x * ux + y * uy) / d;
      if (d < RB + 8 && line > .55 && p.daze <= 0) { if (Math.random() < S.brave * .8) { fire(b, Math.random() < .5 ? .08 : .2 + Math.random() * .4); return true; } go(b.x, b.y); return true; }
      if (!hurry) { still(); return true; } const side = (x * uy - y * ux) > 0 ? -1 : 1, off = line < .2 && d < RB + 9 ? 11 * side : (i % 2 ? 2.5 : -2.5) * Math.min(i, 2); go(b.x - ux * (RB + 5) + uy * off * -1, b.y - uy * (RB + 5) + ux * off); return true;
    }
    if (kind === 'bomb') {
      const b = holds(p); if (b) { const L = foes.filter((q) => !holds(q) && q.safe <= 0).sort((a, c) => far(a, p) - far(c, p)), o = L[0]; if (!o) return false; if (far(o, p) < 12 && p.daze <= 0 && b.cool <= 0 && Math.random() < S.brave + .1) { fire(o, .06); return true; } go(o.x, o.y); return true; }
      const c = things.map((o) => o.p).filter((q) => q && q.team !== p.team && up(q)).sort((a, d) => far(a, p) - far(d, p))[0]; if (!c || far(c, p) > 19) return false; if (far(c, p) < 11 && p.daze <= 0 && Math.random() < S.brave * .35) { fire(c, .1); return true; } if (!hurry) { still(); return true; } const d = far(c, p) || 1; go(p.x + (p.x - c.x) / d * 12 - p.x * .35, p.y + (p.y - c.y) / d * 12 - p.y * .35); return true;
    }
    if (kind === 'crown') {
      const c = things[0]; if (c.p === p) { let x = -p.x * .05, y = -p.y * .05; foes.forEach((q) => { const d = far(q, p) || 1; if (d < 26) { x += (p.x - q.x) / d * (26 - d) / 13; y += (p.y - q.y) / d * (26 - d) / 13; } }); const l = Math.hypot(x, y); const o = foes.find((q) => far(q, p) < 9); if (o && p.daze <= 0 && Math.random() < S.brave * .3) { fire(o, .06); return true; } if (l < .15) { still(); return true; } go(p.x + x / l * 12, p.y + y / l * 12); return true; }
      if (c.wait > 0) return false; const i = near(c, p.team), many = Math.max(2, Math.ceil(mates(p.team).length * .55)); if (c.p ? c.p.team === p.team : false) return false; if (i >= many) return false; if (!hurry) { still(); return true; } if (c.p && far(c.p, p) < 12 && p.daze <= 0 && Math.random() < S.brave * .8) { fire(c.p, Math.random() < .6 ? .06 : .25); return true; } go(c.x + (c.p ? c.p.vx * .25 : 0), c.y + (c.p ? c.p.vy * .25 : 0)); return true;
    }
    if (kind === 'pack') {
      const o = holds(p), b = boxes[p.team]; if (o) { const d = far(p, b); if (d < C.toss + 2 && (d < 14 || foes.some((q) => far(q, p) < 11)) && Math.random() < S.brave + .1) { p.in.a = Math.atan2(b.y - p.y, b.x - p.x); p.in.m = 1; p.in.taps = (p.in.taps + 1) % 256; return true; } go(b.x, b.y); return true; }
      const thief = foes.filter((q) => holds(q)).sort((a, c) => far(a, p) - far(c, p))[0]; if (thief && far(thief, p) < 13 && p.daze <= 0 && Math.random() < S.brave * .9) { fire(thief, .06); return true; }
      const free = things.filter((q) => !q.p && q.wait <= 0 && q.z < 20).sort((a, c) => far(a, p) - far(c, p)), i = free.findIndex((q) => near(q, p.team) < 1), g = i >= 0 ? free[i] : free.length && near(free[0], p.team) < 2 && Math.random() < .5 ? free[0] : null; if (g) { if (!hurry) { still(); return true; } go(g.x, g.y); return true; }
      if (thief && near(thief, p.team) < 2) { if (!hurry) { still(); return true; } const e = boxes[thief.team], l = far(thief, e) || 1; go(thief.x + (e.x - thief.x) / l * 6, thief.y + (e.y - thief.y) / l * 6); return true; } return false;
    }
    // A giant that isn't after anybody stays where the floor lasts.
    if (kind === 'giant' && p.big && Math.hypot(p.x, p.y) > 15 && W.solid(0, 0, now()) && Math.random() < .6) { go(0, 0); return true; }
    if (kind === 'giant') { const g = things[1 - p.team].p; if (!g || p.big || !up(g) || g.safe > 0 || near(g, p.team) >= Math.max(2, Math.ceil(mates(p.team).length * .5))) return false; const gx = -g.x, gy = -g.y, l = Math.hypot(gx, gy) || 1, d = far(g, p) || 1, line = ((g.x - p.x) * -gx + (g.y - p.y) * -gy) / d / l; if (d < 13.5 && p.daze <= 0 && (line > .1 || l < 9) && Math.random() < S.brave * .7) { fire(g, .15 + Math.random() * .5); return true; } if (!hurry) { still(); return true; } go(g.x + gx / l * 9, g.y + gy / l * 9); return true; }
    return false;
  }
  // For a round that's paused while the page reloads (save in shove-sim.js). no = a player as a number.
  const save = (no) => ({ score, lost, set, over, things: things.map((o) => Object.assign({}, o, { p: no(o.p), by: no(o.by), last: no(o.last) })) });
  function load(v) { score.splice(0, 2, ...v.score); lost.splice(0, 2, ...v.lost); set = v.set; over = v.over; things.length = 0; things.push(...v.things.map((o) => Object.assign(o, { p: P[o.p] || null, by: P[o.by] || null, last: P[o.last] || null }))); }
  return {
    save, load, kind, C, boxes, toss, holding: (p) => kind === 'pack' && !!holds(p), RB, side, things, score, step, hit, knocked, out, speed, keepOut, kick, boot, bot, holds, back: C.back || 0, get over() { return over; }, falls: () => (lost[0] === null) !== (lost[1] === null) ? { win: lost[0] === null ? 0 : 1, at: now() } : null,
    // The two numbers at the top. n = who's still on it, on both sides.
    points: (n) => (kind === 'stand' || kind === 'giant' ? n : score.map((v) => Math.floor(v + 1e-6))),
    label: () => { const L = time(); return !C.seconds || L > 15 ? goalOf(kind).label(C.first) : L > 0 ? `${Math.ceil(L)} seconds left` : kind === 'crown' ? 'Take the lead to win' : 'Next point wins'; },
    // It's getting close: the band plays faster.
    hot: (n) => (kind === 'stand' ? Math.min(...n) <= 1 : kind === 'giant' ? false : Math.max(...score) >= C.first - (kind === 'crown' ? 6 : 1) || time() < 12),
    role: (p) => (p.big ? 'g' : holds(p) ? (kind === 'bomb' ? 'b' : kind === 'pack' ? 'p' : 'c') : ''),
    // On a phone that only watches: what the leader said, between two of its messages.
    show(s, list) { score[0] = s.score[0]; score[1] = s.score[1]; s.L.forEach((o, i) => { const e = things[i] || (things[i] = thing()); const p = o.who < 255 && list[o.who] ? P.find((q) => q.id === list[o.who][0]) : null; if (kind === 'giant') { P.forEach((q) => { if (q !== p && q.team === i) q.big = 0; }); if (p) p.big = 1.5; } Object.assign(e, { p: p || null, x: o.x, y: o.y, z: o.z, vx: o.vx, vy: o.vy, n: o.n, wait: o.away ? 1 : 0 }); }); }
  };
}
