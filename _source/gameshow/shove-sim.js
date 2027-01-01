// The fight itself: who stands where, who gets shoved, who hangs on, who's out. No pictures and no network, so a test can play a thousand rounds.
// The device that leads runs it. A phone without a big screen runs the same rules for its own toy only (shove-mirror.js), so it moves the moment the thumb does.
import { R } from './shove-rules.js';
import { makePlace, isStill } from './shove-places.js';
import { makeGoal, timesOf } from './shove-goals.js';
import { makeExtras, active } from './shove-extras.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
const CARRY = ['pack', 'videoke', 'lechon', 'halo', 'feed', 'potluck', 'tower']; // the missions where somebody has something in their arms
const G = 92, OFF = 48; // how fast things fall, and how fast you slide off an edge when you can't grab it any more

export const WAIT = 4; // seconds: p.n of somebody who waits runs from 1 - left / WAIT to 1
// people = [{ id, team, bot }]. skill = the How hard? setting. trial = the practice battle: everybody comes back, nobody wins. goal = how this round is won (shove-goals.js). extra = what else is on the map (shove-extras.js).
export function makeSim({ people, map, seed = 1, n = people.length, T: T0, skill = {}, trial, goal = 'stand', extra = '' }) {
  // calm = the game as it is now: only whoever you shove goes flying, no double shoves, and whoever is out just waits. The game from before (&old) has no extra, and all of that.
  const calm = !!extra, T = timesOf(T0, goal, extra), rr = (p) => R * (p.big || 1);
  const S = Object.assign({ hang: 3.4, brave: .7, speed: .86, slow: 1, power: 1 }, skill), W = makePlace({ map, seed, n, T, still: isStill(extra), wide: !extra ? 1 : goal === 'stand' ? 1.1 : goal === 'brawl' ? 1.04 : 1.24 }), P = [], shoes = []; let t = 0, events = [], over = null, gone = [null, null], lean = [0, 0];
  const say = (k, o) => events.push(Object.assign({ k }, o)), get = (id) => P.find((p) => p.id === id), up = (p) => p.how === 'u', alive = (p) => p.how === 'u' || p.how === 'h';

  /* ---------- coming in ---------- */
  function add({ id, team, bot }, late) {
    const p = { id, team, bot: !!bot, away: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, kx: 0, ky: 0, dir: team ? Math.PI : 0, how: 'u', in: { a: 0, m: 0, fire: false, taps: 0 }, taps: 0, load: 0, held: false, dash: null, daze: 0, safe: 0, hang: null, hangs: 0, n: 0, sa: 0, cool: 0, hits: 0, kos: 0, saves: 0, lands: 0, goals: 0, big: 0, back: 1, by: '', byAt: -9, mind: { next: 0 }, outAt: 0, air: false, edge: 0 };
    P.push(p); place(p); if (late && t > 0) { if (t > 6 && !A.back) sit(p); else drop(p); } return p;
  }
  // Every team starts on its own half, in rows, looking at the other one.
  function place(p) {
    const L = P.filter((q) => q.team === p.team), i = L.indexOf(p), side = p.team ? 0 : Math.PI, row = Math.floor(i / 5), k = i % 5, a = side + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .36 * (p.team ? -1 : 1) + row * .18, d = W.R * (row ? .5 : .68); p.x = Math.cos(a) * d; p.y = Math.sin(a) * d * (W.map === 'piano' ? .8 : 1);
    for (let q = 0; q < 24 && !W.solid(p.x, p.y, 0); q++) { p.x *= .96; p.y *= .96; } p.dir = Math.atan2(-p.y, -p.x);
  }
  function drop(p, x, y) { const [a, b] = x === undefined ? W.landing(t) : [x, y]; Object.assign(p, { fly: 0, glide: 0, lv: 0, how: 'u', x: a + (Math.random() - .5) * 3, y: b + (Math.random() - .5) * 3, z: 46, vz: 0, kx: 0, ky: 0, vx: 0, vy: 0, air: true, safe: 1.6, dash: null, daze: 0, hang: null, n: 0, load: 0, held: false, by: '', byAt: -9 }); }
  // Out: onto a flying saucer that goes round the edge.
  function sit(p) { p.how = 'o'; p.sa = Math.atan2(p.y, p.x) || 0; if (calm) for (let i = 0; i < 12 && P.some((q) => q !== p && q.how === 'o' && Math.abs(turnTo(q.sa, p.sa)) < .2); i++) p.sa += (i % 2 ? -1 : 1) * (i + 1) * .21; /* next to somebody who's waiting already, not in their lap */ p.cool = 1.2; p.n = 0; p.outAt = t; p.kx = p.ky = p.vx = p.vy = 0; p.dash = null; p.held = false; p.load = 0; saucer(p); }
  function saucer(p) { p.x = Math.cos(p.sa) * (W.wideAt(t) + 11); p.y = Math.sin(p.sa) * (W.deepAt(t) + 11); p.z = 9; p.dir = p.sa + Math.PI; }

  /* ---------- a shove ---------- */
  // Who's nearly in line? The closer and the straighter, the better.
  function aim(p, a, more = 0) { let best = null, s = 9; P.forEach((q) => { if (q.team === p.team || !alive(q) || q.safe > 0 || q.just > .05 || Math.abs((q.lv || 0) - (p.lv || 0)) > 1) return; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > T.reach + R + more) return; const off = Math.abs(turnTo(a, Math.atan2(dy, dx))), easy = q.how === 'h' && !p.bot && !p.away /* a person at the edge means the one who hangs there */, wide = d < R * 3 || easy ? T.aimHelp * 1.5 : T.aimHelp; if (off > wide) return; const c = off + d / T.reach * .7 - (easy ? .6 : 0); if (c < s) { s = c; best = q; } }); const b = A.kick(p); if (b) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), off = Math.abs(turnTo(a, Math.atan2(dy, dx))), c = off + Math.max(0, d - A.RB) / T.reach * .7; if (d < T.reach + A.RB && off < T.aimHelp * 1.4 && c < s) { best = b; s = c; } } const e = E.kick(p); if (e) { const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy), off = Math.abs(turnTo(a, Math.atan2(dy, dx))), c = off + Math.max(0, d - e.rb) / T.reach * .7 + .15; if (d < T.reach + e.rb && off < T.aimHelp * 1.4 && c < s) best = e; } return best; }
  // How far it is to the edge that way, or 0 when they'd stop before it.
  const SLIDE = .42, brink = (q, ux, uy, far) => { for (let i = 1; i <= far; i++) if (!W.solid(q.x + ux * i, q.y + uy * i, t)) return i; return 0; };
  // Who a shove would land on right now, where they'd slide to, and if that's over the edge. The picture and the button show it, so a press is never a guess.
  function prey(p) {
    if (!up(p) || p.daze > .3 || (p.air && p.z > 4)) return null; if (A.holding(p)) return null; if (active(p.item)) return E.prey(p); const o = aim(p, p.in.m > .15 ? p.in.a : p.dir), q = p.held ? clamp((p.load - .18) / .82, 0, 1) : 0; if (!o) return null; const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || .01, ux = dx / d, uy = dy / d; if (!o.id) return { o, ball: true, ux, uy, far: 10, off: false }; if (o.how === 'h') return { o, hang: true, ux, uy, far: 0, off: true };
    const v = (T.hit + T.hitMore * q) * (p.big ? 1.2 : 1) * Math.pow(1 - T.brace, mates(o, ux, uy)) * W.bouncy * (o.big ? T.giantWeight : 1), far = v * SLIDE; return { o, ux, uy, far, off: brink(o, ux, uy, far) > 0 };
  }
  function lunge(p, q) { const a = p.in.m > .15 ? p.in.a : p.dir, o = aim(p, a, T.reachMore * q), d = o ? Math.atan2(o.y - p.y, o.x - p.x) : a; p.dir = d; const far = o ? Math.max(0, Math.hypot(o.x - p.x, o.y - p.y) - rr(p) - (o.id ? rr(o) : o.rb || A.RB)) : 0, v = o ? T.dash + T.dashMore * q : T.step; p.dash = { a: d, q, t: o ? far / v + .08 : T.stepTime, v, hit: [], to: o ? o.id || '' : '' }; p.load = 0; p.held = false; if (o && o.id) p.went = { id: o.id, at: t }; say('shove', { id: p.id, q, x: p.x, y: p.y });
    // A moment after your teammate, and they're already on their way: that counts as well.
    const L = P.find((k) => k.team !== p.team && k.how === 'u' && k.by && k.by !== p.id && t - k.byAt < T.duo.within && (get(k.by) || {}).team === p.team && rested(p, k) && Math.hypot(k.x - p.x, k.y - p.y) < T.reach + R * 2 && Math.abs(turnTo(a, Math.atan2(k.y - p.y, k.x - p.x))) < T.aimHelp); if (L) { const m = get(L.by), dx = L.x - (p.x + m.x) / 2, dy = L.y - (p.y + m.y) / 2, l = Math.hypot(dx, dy) || 1; p.lands++; duo(p, m, L, dx / l, dy / l); } }
  // Standing together: teammates who stand still next to each other hold on to each other, and the ones behind take something off a shove. The picture shows who does (chains in shove-view.js).
  const firm = (q) => up(q) && !q.air && q.daze <= 0 && !q.dash && Math.hypot(q.vx, q.vy) < T.speed * .35, chained = (q, m) => m !== q && m.team === q.team && firm(q) && firm(m) && Math.hypot(m.x - q.x, m.y - q.y) < R * 3 && Math.abs((m.lv || 0) - (q.lv || 0)) < .5;
  const mates = (q, dx, dy) => Math.min(3, P.filter((m) => chained(q, m) && (m.x - q.x) * dx + (m.y - q.y) * dy > -R * .5).length);
  // Two teammates on the same one at nearly the same moment: a double shove, and they go flying. who = the other one of the two.
  const duos = [-9, -9], rested = (p, q) => !calm && !(q.duo && t - q.duo < 3) && t - duos[p.team] > T.duo.rest * Math.max(0, n - 6) / 14; /* with a crowd not all the time, or it's nothing special */
  const partner = (p, q) => (!rested(p, q) ? null : P.find((m) => m !== p && m.team === p.team && up(m) && m.went && m.went.id === q.id && t - m.went.at < T.duo.within && Math.hypot(m.x - q.x, m.y - q.y) < T.reach + R * 2) || null);
  function duo(p, m, q, ux, uy) { const f = (T.hit + T.hitMore) * T.duo.force; q.duo = duos[p.team] = t; q.safe = 0; if (E.clang(p, q, ux, uy, f)) return; knock(q, ux, uy, f, p.id, 1, T.duo.daze); q.vz = Math.max(q.vz, 30); m.went = p.went = null; say('duo', { id: q.id, by: p.id, q: 0, x: q.x, y: q.y }); say('hit', { id: q.id, by: p.id, q: 1, x: q.x, y: q.y }); say('duo', { id: q.id, by: m.id, q: 1, x: q.x, y: q.y }); A.hit(p, q); }
  // force = how fast it goes. by = who did it, '' for the place itself.
  function knock(q, dx, dy, force, by, q01 = 0, daze = T.daze) {
    if (q.safe > 0) return false; q.just = T.rest; if (by) q.stuck = T.beat; const f = force * W.bouncy * (q.big ? T.giantWeight : 1); q.kx = dx * f; q.ky = dy * f; q.vx = q.vy = 0; q.vz = Math.max(q.vz, 13 + 9 * q01); q.air = true; q.z = Math.max(q.z, .01); q.daze = Math.max(q.daze, daze + .15 * q01); q.dash = null; q.load = 0; q.held = false; q.hits++; if (by) { q.by = by; q.byAt = q.hitAt = t; } A.knocked(q); return true;
  }
  function strike(p, dt) {
    const d = p.dash, b = A.kick(p), e0 = E.kick(p); if (e0 && !d.ball) { const x = e0.x - p.x, y = e0.y - p.y, v = Math.hypot(x, y) || .01; if (v < e0.rb + rr(p) + 1.2 && (x * Math.cos(d.a) + y * Math.sin(d.a)) / v > .1) { d.ball = 1; E.boot(p, d.a, d.q); stop(p, .06); return; } } if (b && !d.ball) { const x = b.x - p.x, y = b.y - p.y, v = Math.hypot(x, y) || .01; if (v < A.RB + rr(p) + 1 && (x * Math.cos(d.a) + y * Math.sin(d.a)) / v > .1) { d.ball = 1; A.boot(p, d.a, d.q, p.bot ? S.power : 1); stop(p, .06); return; } }
    for (const q of P) {
      if (q === p || d.hit.includes(q) || q.safe > 0 || q.just > 0 || !(alive(q)) || q.team === p.team) continue; const dx = q.x - p.x, dy = q.y - p.y, far = Math.hypot(dx, dy) || .01; /* the one you went for is easier to reach, above all when they hang over the edge and you can't go further */ if (far > rr(p) + rr(q) + (d.to !== q.id ? 1 : q.how === 'h' ? 6 : 2) || (dx * Math.cos(d.a) + dy * Math.sin(d.a)) / far < .15 || Math.abs(q.z - p.z) > R * 3 || Math.abs((q.lv || 0) - (p.lv || 0)) > 1) continue;
      d.hit.push(q); p.lands++; const nx = Math.cos(d.a) * .72 + dx / far * .28, ny = Math.sin(d.a) * .72 + dy / far * .28, l = Math.hypot(nx, ny), ux = nx / l, uy = ny / l, mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, power = (p.bot ? S.power : 1) * (p.big ? 1.2 : 1);
      if (q.how === 'h') { q.by = p.id; q.byAt = t; q.hits++; let_go(q, 20); say('hit', { id: q.id, by: p.id, q: d.q, x: mx, y: my }); stop(p, .1); return; }
      // Head on: the bigger shove wins a little, and both bounce off.
      if (q.dash && Math.cos(turnTo(d.a, q.dash.a)) < -.4) { const o = q.dash; knock(p, -ux, -uy, 24 + 16 * o.q - 8 * d.q, q.id, .2, .12); knock(q, ux, uy, 24 + 16 * d.q - 8 * o.q, p.id, .2, .12); say('clash', { id: p.id, by: q.id, x: mx, y: my }); if (A.holds(p)) A.hit(p, q); else A.hit(q, p); return; }
      const m2 = partner(p, q); if (m2) { const dx = q.x - (p.x + m2.x) / 2, dy = q.y - (p.y + m2.y) / 2, l = Math.hypot(dx, dy); m2.lands++; duo(p, m2, q, l > 2 ? dx / l : ux, l > 2 ? dy / l : uy); stop(p, .08); return; }
      const held = Math.pow(1 - T.brace, mates(q, ux, uy)); const f = (T.hit + T.hitMore * d.q) * power * held; if (E.clang(p, q, ux, uy, f)) return; const F = f * W.bouncy * (q.big ? T.giantWeight : 1), e = brink(q, ux, uy, F * SLIDE); /* Red arrows keep their word: close enough to the edge, and running back doesn't help. You go over it, and hang on. */ knock(q, ux, uy, e ? f * Math.max(1, (e + 5) / SLIDE / F) : f, p.id, d.q, e ? Math.max(T.daze, .85) : T.daze); say('hit', { id: q.id, by: p.id, q: d.q, x: mx, y: my }); if (held < 1) say('held', { id: q.id, by: p.id, x: q.x, y: q.y }); A.hit(p, q); stop(p, .08); return;
    }
  }
  function stop(p, daze) { p.stuck = T.beat; p.dash = null; p.vx = p.vy = 0; p.kx = p.ky = 0; p.daze = Math.max(p.daze, daze); }

  /* ---------- the edge ---------- */
  function grab(p, x, y, far = 5.5) {
    const L = W.ledge(x, y, t, far); if (!L || p.hangs > 4) return false; const [ex, ey, ox, oy] = L; p.offAt = t; p.how = 'h'; p.hang = { x: ex, y: ey, ox, oy, left: Math.max(1.1, S.hang * Math.pow(.8, p.hangs)), help: null, aid: 0 }; p.hangs++; p.n = 0; p.dash = null; p.held = false; p.load = 0; p.daze = 0; p.just = .2; p.safe = p.stuck = 0; /* a blink to see that they caught the edge, and then they can be shoved off */ p.kx = p.ky = p.vx = p.vy = p.vz = 0; p.air = false; p.fly = p.glide = 0; p.lv = 0; p.dir = Math.atan2(-oy, -ox); hold(p); A.knocked(p); say('hang', { id: p.id, x: ex, y: ey }); return true;
  }
  const hold = (p) => { p.x = p.hang.x + p.hang.ox * R * .8; p.y = p.hang.y + p.hang.oy * R * .8; p.z = -R * 1.5 * (1 - p.n * .7); };
  function let_go(p, out = 9) { if (E.float(p)) return; const h = p.hang; p.how = 'f'; p.hang = null; p.kx = h ? h.ox * out : p.kx; p.ky = h ? h.oy * out : p.ky; p.vz = 6; p.n = 0; say('fall', { id: p.id, x: p.x, y: p.y }); }
  function fall(p) { if (E.float(p)) return; p.offAt = t; p.how = 'f'; p.fly = 0; p.dash = null; p.held = false; p.load = 0; p.kx += p.vx * .7; p.ky += p.vy * .7; p.vx = p.vy = 0; p.air = true; A.knocked(p); say('fall', { id: p.id, x: p.x, y: p.y }); }
  function hanging(p, dt) {
    const h = p.hang; if (W.spinAt(t)) { const w = W.turnAt(t) * dt, c = Math.cos(w), s = Math.sin(w), turn = (x, y) => [x * c - y * s, x * s + y * c]; [h.x, h.y] = turn(h.x, h.y); [h.ox, h.oy] = turn(h.ox, h.oy); }
    if (!W.solid(h.x - h.ox * .3, h.y - h.oy * .3, t)) { const L = W.ledge(p.x, p.y, t, 4.5); if (!L) return let_go(p); [h.x, h.y, h.ox, h.oy] = L; }
    h.left -= dt; p.just = Math.max(0, p.just - dt); p.n += dt * .1; if (p.in.taps !== p.taps) { p.n += T.tug; p.taps = p.in.taps; say('tug', { id: p.id }); }
    h.help = null; P.forEach((m) => { if (m !== p && m.team === p.team && up(m) && !m.air && m.daze <= 0 && Math.hypot(m.x - h.x, m.y - h.y) < R * 2.7) h.help = m; }); if (h.help) { p.n += dt * 1.15; h.left = Math.max(h.left, .5); h.aid += dt; if (!h.who) h.who = h.help.id; }
    hold(p); if (p.n >= 1) { p.how = 'u'; p.x = h.x - h.ox * R * .9; p.y = h.y - h.oy * R * .9; for (let i = 0; i < 6 && !W.solid(p.x, p.y, t); i++) { p.x += h.ox * .5; p.y += h.oy * .5; } p.z = 0; p.vz = 12; p.air = true; p.safe = .7; p.hang = null; p.n = 0; p.vx = p.vy = p.kx = p.ky = 0; const m = h.aid > .22 && get(h.who); if (m) { m.saves++; say('save', { id: p.id, by: m.id, x: p.x, y: p.y }); } else say('climb', { id: p.id, x: p.x, y: p.y }); } else if (h.left <= 0) let_go(p);
  }

  /* ---------- moving ---------- */
  // What the place does to you, in floor units a second. It can take you over an edge.
  function drift(p) {
    let x = 0, y = 0; if (W.P.belt) x += W.beltAt(t); if (W.P.fan) { const w = W.windAt(p.x, p.y, t); if (w) { x += w[0]; y += w[1]; } }
    if (W.pull) { const w = W.pull(p.x, p.y, t); x += w[0]; y += w[1]; } if (W.P.tip || E.tips) { x += lean[0] * 11; y += lean[1] * 11; } if (W.drain && t > 0) { const d = Math.hypot(p.x, p.y) || 1, g = 2.5 + 5 * clamp(1 - d / W.R, 0, 1); x -= p.x / d * g; y -= p.y / d * g; } return [x, y];
  }
  // One toy on its feet. solo = a phone doing it for itself: it doesn't decide anything, it only moves.
  function walk(p, dt, solo) {
    const i = p.in, slip = p.z < 1.5 && (W.ice || W.slick(p.x, p.y, t)), G0 = G * W.grav; if (p.stuck > 0) { p.stuck -= dt; return; } p.daze = Math.max(0, p.daze - dt); p.safe = Math.max(0, p.safe - dt); p.spent = Math.max(0, (p.spent || 0) - dt); p.just = Math.max(0, (p.just || 0) - dt); p.edge = Math.max(0, p.edge - dt * 3);
    if (W.P.spin) { const w = W.turnAt(t) * dt, c = Math.cos(w), s = Math.sin(w); if (!p.air || p.z < 1) { [p.x, p.y] = [p.x * c - p.y * s, p.x * s + p.y * c]; p.dir += w; } }
    // The button: down = load, up = go. A tap that came and went between two messages still counts.
    if (active(p.item) || A.holding(p)) { p.held = false; if (t > 0 && i.taps !== p.taps && p.daze <= 0 && !(p.wait > 0)) { p.taps = i.taps; if (!solo) { if (A.holding(p)) A.toss(p); else E.use(p); } } } else if (t > 0 && p.daze <= 0 && !p.spent && !p.dash && !(p.air && p.z > 4)) { if (i.taps !== p.taps) { p.taps = i.taps; p.rest = 0; /* somebody right there? Then it goes off the moment you press, not when you let go. Nobody there yet? Then holding on makes it bigger. */ if (i.fire && !aim(p, i.m > .15 ? i.a : p.dir)) { p.held = true; p.load = 0; } else lunge(p, 0); } else if (p.held) { const own = !p.bot && !p.away; p.load = Math.min(own ? 1.2 : 1.7, p.load + dt / T.charge); /* Kept down, it goes off by itself as soon as somebody is close enough. */ if (!i.fire || p.load >= 1.7 || (own && aim(p, i.m > .15 ? i.a : p.dir))) lunge(p, clamp((p.load - .18) / .82, 0, 1)); } } else if (i.taps !== p.taps) { p.rest = (p.rest || 0) + dt; if (p.rest > .3) { p.taps = i.taps; p.rest = 0; } } // pressed a little too early: it waits a moment
    if (p.dash) { const d = p.dash, o = d.to && get(d.to); /* it stays on whoever you went for, also when they step aside */ if (o && alive(o)) { d.a += clamp(turnTo(d.a, Math.atan2(o.y - p.y, o.x - p.x)), -dt * 9, dt * 9); p.dir = d.a; } d.t -= dt; p.vx = Math.cos(d.a) * d.v; p.vy = Math.sin(d.a) * d.v; if (d.t <= 0) { p.dash = null; /* nobody there: you run on as you were, and only the next shove has to wait a moment */ const v = Math.min(1, T.speed * i.m / d.v); p.vx *= v; p.vy *= v; p.spent = T.miss + T.missMore * d.q; if (!solo) say('miss', { id: p.id, x: p.x, y: p.y }); } }
    else {
      const m = p.daze > 0 || (p.air && p.z > 3 && !p.fly) ? 0 : i.m, v = T.speed * (p.held ? .62 : 1) * (p.bot ? S.speed : 1) * A.speed(p) * m * (p.z < 1.5 ? 1 - W.sticky(p.x, p.y, t) : 1), ice = slip ? .32 : 1, g = Math.min(1, (m > 0 ? T.grip : T.stop * (slip ? .5 : 1)) * ice * dt), slow = p.fly ? .4 : p.air && p.z > 3 ? .1 : 1; p.vx += (Math.cos(i.a) * v - p.vx) * g * slow; p.vy += (Math.sin(i.a) * v - p.vy) * g * slow; if (m > .1) p.dir += turnTo(p.dir, i.a) * Math.min(1, dt * 16);
    }
    if (W.hopAt && t > 0 && !p.air && !p.dash && W.hopAt(t - dt, t)) { p.vz = 27; p.air = true; }
    if (p.air) { p.vz -= G0 * dt; if (p.glide) p.vz = Math.max(p.vz, -15); p.z += p.vz * dt; if (p.z <= 0 && p.fly) { const hard = -p.vz; p.z = p.vz = 0; p.air = false; p.fly = p.glide = 0; if (!solo && W.solid(p.x, p.y, t)) { say('land', { id: p.id, x: p.x, y: p.y }); if (W.P.saw && hard > 30) plank(p); } } else if (p.z <= 0) { const hard = p.vz; p.z = 0; if (hard < -13) { p.vz = -hard * (W.bouncy > 1 ? .5 : .28); if (hard < -40 && !solo) say('land', { id: p.id, x: p.x, y: p.y }); } else { p.vz = 0; p.air = false; } } }
    const w = Math.exp(-(p.z > .6 ? T.wear * .45 : T.wear * (slip ? .62 : 1)) * dt); p.kx *= w; p.ky *= w; const k = Math.hypot(p.kx, p.ky); if (k < 1.5) p.kx = p.ky = 0;
    const [ex, ey] = (p.air && p.z > 3) || p.safe > 0 ? [0, 0] : drift(p), mx = p.vx * dt, my = p.vy * dt, hx = (p.kx + ex) * dt, hy = (p.ky + ey) * dt, ground = p.z < 1.5 || p.fly, lv = p.lv || 0, wall = (x, y) => W.tiers.length > 0 && W.high(x, y, t) > lv + p.z + 1.5, safe = (x, y) => W.solid(x, y, t) && !wall(x, y);
    // Nobody walks off by accident: at the edge you teeter, and slide along it. Not even your own shove takes you over, only somebody else's or the place itself.
    let x = p.x + mx, y = p.y + my; if (ground && !safe(x, y) && safe(p.x, p.y)) { { p.edge = 1; if (p.dash) { p.dash.t = Math.min(p.dash.t, .03); p.vx = p.vy = 0; } let ok = false; const v = Math.hypot(mx, my), a = Math.atan2(my, mx); for (const o of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) { const c = Math.cos(o), q = [p.x + Math.cos(a + o) * v * c, p.y + Math.sin(a + o) * v * c]; if (safe(...q)) { [x, y] = q; ok = true; break; } } if (!ok) { x = p.x; y = p.y; p.vx *= .3; p.vy *= .3; } } }
    if (S.guard && k < 6 && ground && !safe(x + hx, y + hy) && safe(x, y)) { p.edge = 1; } else if (wall(x + hx, y + hy)) { p.kx *= -.35; p.ky *= -.35; } else { x += hx; y += hy; } p.x = x; p.y = y; if (W.tiers.length) level(p); if (solo) { A.keepOut(p); E.keepOut(p); }
    W.postsAt(t).forEach((o) => { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || .01, r = o.r + R * .86; if (d >= r || p.z > 9) return; const nx = dx / d, ny = dy / d, v = (p.kx + (p.dash ? p.vx : 0) - (o.vx || 0)) * nx + (p.ky + (p.dash ? p.vy : 0) - (o.vy || 0)) * ny, walks = p.vx * nx + p.vy * ny; const e = Math.min(1.6, r - d); /* whoever lands on one slides off, they don't jump */ p.x += nx * e; p.y += ny * e; if (o.kick && p.safe <= 0 && (v < -6 || walks < -9)) { p.dash = null; p.held = false; p.load = 0; p.vx = p.vy = 0; p.kx = nx * o.kick; p.ky = ny * o.kick; p.vz = 11; p.air = true; p.z = Math.max(p.z, .01); p.daze = Math.max(p.daze, .3); if (!solo) say('boing', { id: p.id, x: o.x, y: o.y }); } else if (v < -12) { p.kx -= 1.85 * v * nx; p.ky -= 1.85 * v * ny; if (p.dash) { p.dash = null; p.kx = nx * 26; p.ky = ny * 26; p.vx = p.vy = 0; p.daze = Math.max(p.daze, .3); } if (!solo) say('boing', { id: p.id, x: o.x, y: o.y }); } });
    if (!solo && p.z < 1 && !W.solid(p.x, p.y, t)) { const v = Math.hypot(p.kx, p.ky); if (v < OFF * (p.bot ? .85 : 1.12) && grab(p, p.x, p.y)) return; if (p.z <= 0 && p.air === false) p.vz = Math.max(p.vz, 3); fall(p); }
  }
  // Off the upper level you drop to the lower one, and somebody who jumped high enough lands on top.
  function level(p) { const h = W.high(p.x, p.y, t), d = (p.lv || 0) - h; if (!d) return; p.lv = h; p.z = Math.max(0, p.z + d); if (d > 0 && !p.air) { p.air = true; p.vz = Math.min(0, p.vz); } }
  // The seesaw: somebody lands hard on one end, and whoever stands on the other goes up.
  function plank(p) { const k = Math.sign(p.x), far = Math.abs(p.x) / W.R; if (far < .3) return; lean[0] = clamp(lean[0] + k * .9, -1, 1); let n = 0; P.forEach((q) => { if (q === p || !up(q) || q.z > 2 || q.x * k > -W.R * .22) return; n++; q.vz = 38 + 30 * Math.abs(q.x) / W.R; q.air = true; q.z = Math.max(q.z, .01); q.fly = 1; q.dash = null; q.held = false; if (q.team !== p.team) { q.by = p.id; q.byAt = t; } }); if (n) say('plank', { id: p.id, x: p.x, y: p.y }); }
  function bodies() {
    const L = P.filter((p) => up(p)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if (Math.abs((a.lv || 0) - (b.lv || 0)) > 1 || (a.thru === b.id && a.thruTill > t) || (b.thru === a.id && b.thruTill > t)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, r = (rr(a) + rr(b)) * .95; if (d >= r || Math.abs(a.z - b.z) > R * 2.2) continue; const nx = dx / d, ny = dy / d, foes = a.team !== b.team, v = (a.kx - b.kx) * nx + (a.ky - b.ky) * ny;
      // Somebody who comes flying takes their own friends along, like a bowling ball. The other side only feels a bump, so your own shove never throws your team about.
      // Now only the one who was shoved flies. Whoever they run into stops them, and steps aside.
      if (v > 9 && calm) { const k = a.kx * nx + a.ky * ny > -(b.kx * nx + b.ky * ny), src = k ? a : b, hit = k ? b : a, s = k ? 1 : -1, f = Math.min(5.5, v * .2); src.kx -= nx * s * v * .5; src.ky -= ny * s * v * .5; if (hit.safe <= 0) { hit.kx += nx * s * f; hit.ky += ny * s * f; } }
      else if (v > 17) { const f0 = v * (foes ? .2 : .42), src = a.kx * nx + a.ky * ny > -(b.kx * nx + b.ky * ny) ? a : b, hit = src === a ? b : a, s = src === a ? 1 : -1, f = f0 * (hit.big ? T.giantWeight : 1); src.kx -= nx * s * v * .55; src.ky -= ny * s * v * .55; if (hit.safe <= 0) { hit.kx += nx * s * f; hit.ky += ny * s * f; hit.vz = Math.max(hit.vz, 5); hit.air = true; hit.z = Math.max(hit.z, .01); hit.daze = Math.max(hit.daze, .15); const by = src.byAt > t - 2 ? src.by : ''; if (by && get(by) && get(by).team !== hit.team) { hit.by = by; hit.byAt = t; } else if (foes) { hit.by = src.id; hit.byAt = t; } say('bowl', { id: hit.id, by: src.id, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); } }
      // Running into somebody nudges them.
      else if (foes && !a.dash && !b.dash) { const w = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (w > 9) { const pa = Math.max(0, a.vx * nx + a.vy * ny), pb = Math.max(0, -(b.vx * nx + b.vy * ny)), s = pa + pb || 1; if (b.safe <= 0) { b.kx += nx * w * .5 * pa / s; b.ky += ny * w * .5 * pa / s; if (pa > pb && b.byAt < t - 1) { b.by = a.id; b.byAt = t - 2.5; } } if (a.safe <= 0) { a.kx -= nx * w * .5 * pb / s; a.ky -= ny * w * .5 * pb / s; if (pb > pa && a.byAt < t - 1) { a.by = b.id; a.byAt = t - 2.5; } } } }
      const push = (r - d) / 2 * .8, wa = a.edge > .5 ? .2 : 1, wb = b.edge > .5 ? .2 : 1; const step = (p, s, w) => { const x = p.x + nx * s * push * w, y = p.y + ny * s * push * w; if (p.z > 1 || W.solid(x, y, t) || !W.solid(p.x, p.y, t)) { if (W.tiers.length && Math.abs(W.high(x, y, t) - (p.lv || 0)) > .5) return; p.x = x; p.y = y; } }; step(a, -1, wa); step(b, 1, wb);
    }
  }

  /* ---------- what the place does ---------- */
  // Everything that happens at one moment, between two times. A phone works out the same.
  function world(t0, t1) {
    const L0 = [], hit = (x) => x > t0 && x <= t1; if (W.P.beat) W.beats.forEach((b) => { if (hit(b.t)) L0.push({ k: 'beat', x: b.x, y: b.y }); }); if (W.P.pops) W.pops.forEach((o) => { if (hit(o.t) && W.solid(o.x, o.y, t1)) L0.push({ k: 'pop', x: o.x, y: o.y, r: o.r, up: o.up, push: o.push }); }); if (W.news && t1 > 0) L0.push(...W.news(t0, t1));
    W.pieces.forEach((p) => { if (hit(p.at)) L0.push({ k: 'gone', i: p.i }); if (hit(p.at - T.warnSeconds)) L0.push({ k: 'crack', i: p.i }); }); if (W.P.hand && t1 > 0 && Math.floor(t0 / 2.4) !== Math.floor(t1 / 2.4) && t0 > 0) L0.push({ k: 'tick' }); if (W.P.keys && t1 > 0 && !W.news) W.pieces.forEach((p) => { const a = W.keyAt(p.i, t0), b = W.keyAt(p.i, t1); if (b && b.down && !(a && a.down) && !W.gone(p, t1)) L0.push({ k: 'key', i: p.i }); });
    if (W.P.balls) W.ballsAt(t1).forEach((b) => { if (hit(b.id - 1.1) && b.first !== false) L0.push({ k: 'roll', x: b.x, y: b.y }); }); W.tiers.forEach((o) => { if (hit(o.at)) L0.push({ k: 'tier', i: o.i, x: o.x, y: o.y }); if (hit(o.at - T.warnSeconds)) L0.push({ k: 'crack', i: -1 }); }); L0.push(...E.world(t0, t1)); return L0;
  }
  function dangers(dt) {
    world(t - dt, t).forEach((e) => { events.push(e); const near = (r, f) => P.forEach((p) => { if (!up(p) || p.z > 5) return; const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || .01; if (d < r) f(p, dx / d, dy / d, d); }); if (e.k === 'beat') near(99, (p, x, y, d) => knock(p, x, y, 30 * clamp(1.15 - d / (W.R * 1.5), .3, 1), '', .9, .2)); if (e.k === 'pop') near(e.r + R * .5, (p, x, y) => { if (knock(p, x, y, e.push || 37, '', 1, .3) && e.up) p.vz = e.up; }); });
    // Whatever sweeps across takes you along, and a needle that stands still stops you when the floor turns under it.
    if (W.armsAt) W.armsAt(t).forEach((h) => { const w = h.w - (h.still ? W.turnAt(t) : 0); if (Math.abs(w) < .12) return; P.forEach((p) => { if (!up(p) || p.z > 5 || p.swept > t - .4) return; const x = p.x - h.x, y = p.y - h.y, u = x * Math.cos(h.a) + y * Math.sin(h.a), v = -x * Math.sin(h.a) + y * Math.cos(h.a); if (u < 0 || u > h.long + 1 || Math.abs(v) > R * .9 + h.half) return; p.swept = t; const s = h.still ? (v < 0 ? -1 : 1) : Math.sign(w), q = h.still ? 25 : clamp(17 + u * Math.abs(w) * .55, 20, 43); if (knock(p, -Math.sin(h.a) * s, Math.cos(h.a) * s, q, '', .4)) say('bonk', { id: p.id, x: p.x, y: p.y }); }); });
    const h = W.handAt(t); if (h && h.w) P.forEach((p) => { if (!up(p) || p.z > 5) return; const u = p.x * Math.cos(h.a) + p.y * Math.sin(h.a), v = -p.x * Math.sin(h.a) + p.y * Math.cos(h.a); if (u < 1 || u > h.long + 1 || v < -R - h.half || v > R * .9 + h.half) return; if (p.swept > t - .35) return; p.swept = t; if (knock(p, -Math.sin(h.a), Math.cos(h.a), clamp(20 + u * 1.1, 26, 46), '', .5)) say('bonk', { id: p.id, x: p.x, y: p.y }); });
    if (W.P.balls) W.ballsAt(t).forEach((b) => { if (!b.soon) P.forEach((p) => { if (!up(p) || p.z > 6 || p.rolled === b.id) return; const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || .01; if (d > b.r + R * .9) return; p.rolled = b.id; const x = dx / d * .55 + Math.cos(b.a) * .45, y = dy / d * .55 + Math.sin(b.a) * .45, l = Math.hypot(x, y) || 1; if (knock(p, x / l, y / l, 44, '', .6)) say('bonk', { id: p.id, x: p.x, y: p.y }); }); });
    tip(dt);
  }
  // The tray tips to where the weight is. It follows from where everybody stands, so a phone works it out too.
  function tip(dt) { if (E.tips && !W.P.tip) { lean = E.leanAt(t); return; } if (!W.P.tip) return; if (W.P.saw) { let s = 0; P.forEach((p) => { if (up(p) && p.z < 3) s += p.x; }); const w = clamp(s / Math.max(2, P.filter(alive).length) / (W.R * .5), -1, 1); lean[0] += (w - lean[0]) * Math.min(1, dt * 1.3); lean[1] = 0; return; } if (W.leanAt) { lean = W.leanAt(t); return; } const L = P.filter(alive), s = L.reduce((q, p) => [q[0] + p.x, q[1] + p.y], [0, 0]).map((v) => clamp(v / Math.max(1, L.length) / (W.R * .42), -1, 1)); lean[0] += (s[0] - lean[0]) * Math.min(1, dt * 1.1); lean[1] += (s[1] - lean[1]) * Math.min(1, dt * 1.1); }

  /* ---------- out: slippers from a saucer ---------- */
  const load = () => T.throwEvery * (1 + Math.max(0, P.filter((p) => p.how === 'o').length - 2) * .16);
  // Who a slipper would land on: the nearest one on the other team.
  const mark = (p) => { let best = null, d = 1e9; P.forEach((q) => { if (q.team === p.team || !up(q)) return; const u = Math.hypot(q.x - p.x, q.y - p.y); if (u < d) { d = u; best = q; } }); return best; };
  // How long until somebody is back in. The time you hung on the edge counts too, so nobody waits much longer than somebody who fell right away.
  const wait = (p) => (trial ? 2 : Math.max(1.2, A.back - Math.max(0, p.outAt - (p.offAt ?? p.outAt) - .9))) - (t - p.outAt);
  function ride(p, dt) {
    if (calm) { /* a short countdown, and that's all. n says how long it still is, in parts of WAIT */ const left = wait(p); saucer(p); p.z = 2 + Math.sin(t * 2.6 + p.sa * 3) * .6; /* low, next to the floor and not over it */ p.taps = p.in.taps; p.n = clamp(1 - left / WAIT, 0, 1); if (left <= 0) { drop(p); p.hangs = 0; say('back', { id: p.id, x: p.x, y: p.y }); } return; }
    const i = p.in; E.steer(p, dt); if (i.m > .1) { const w = turnTo(p.sa, i.a); p.sa += clamp(w * 3, -1, 1) * i.m * 1.5 * dt; } saucer(p); p.z = 9 + Math.sin(t * 2.6 + p.sa * 3) * .8; p.cool = Math.max(0, p.cool - dt); p.n = 1 - Math.min(1, p.cool / load());
    if (i.taps !== p.taps) { if (p.cool <= 0) { p.taps = i.taps; const q = mark(p); if (q) { p.cool = load(); shoes.push({ x0: p.x, y0: p.y, x: q.x + q.vx * .3, y: q.y + q.vy * .3, t: 0, by: p.id, team: p.team }); say('throw', { id: p.id, x: shoes[shoes.length - 1].x, y: shoes[shoes.length - 1].y }); } } else if (p.cool > .35) p.taps = i.taps; }
    if ((trial || A.back) && wait(p) < 0) { drop(p); p.hangs = 0; say('back', { id: p.id, x: p.x, y: p.y }); }
  }
  function flying(dt) {
    for (let i = shoes.length - 1; i >= 0; i--) { const s = shoes[i]; s.t += dt / T.throwTime; if (s.t < 1) continue; shoes.splice(i, 1); const a = Math.atan2(s.y - s.y0, s.x - s.x0); let n = 0; P.forEach((q) => { if (q.team === s.team || !alive(q) || Math.hypot(q.x - s.x, q.y - s.y) > T.throwWide + R * .6) return; n++; const hard = s.hit || T.throwHit; if (q.how === 'h') { q.by = s.by; q.byAt = t; let_go(q); return; } const k = Math.hypot(q.kx, q.ky); if (k < hard) { knock(q, Math.cos(a), Math.sin(a), hard, s.by, .2, s.hit ? .4 : .18); if (s.hit) { const by = get(s.by); if (by) by.lands++; } } }); say('slap', { id: s.by, x: s.x, y: s.y, n }); }
  }
  // Somebody's gone for good. Whoever did it gets the credit, and a saucer rider who did it comes back in, once a round.
  function out(p) {
    const by = t - p.byAt < 5 ? get(p.by) : null; p.by = by ? by.id : ''; if (by) by.kos++; const wasUp = P.filter((q) => q.team === p.team && alive(q)).length; sit(p); say('out', { id: p.id, by: p.by, x: p.x, y: p.y, left: wasUp }); A.out(p, by);
    if (!A.back && by && by.how === 'o' && by.back && t < T.coreSeconds - 3) { by.back = 0; drop(by); by.hangs = Math.min(by.hangs, 1); say('back', { id: by.id, x: by.x, y: by.y }); }
  }

  /* ---------- the computer ---------- */
  // One more real person on the other side? Then this side's computer players try harder, so the sides stay even. drive = how much, for each level.
  const real = (k) => P.reduce((n, p) => n + (p.team === k && !p.bot && !p.away ? 1 : 0), 0);
  function wits(p) {
    const M = p.mind; if (M.S && M.till > t) return M.S; M.till = t + 1; const more = p.bot || p.away ? clamp(real(1 - p.team) - real(p.team), 0, 2) / 2 : 0, few = P.reduce((n, q) => n + (q.team === p.team && (q.bot || q.away) ? 1 : 0), 0), k = Math.sqrt(more) * (S.drive || 0) * clamp(5 / few, .8, 2.5) * (goal === 'crown' ? .5 : 1); /* chasing one crown together is strong enough */ return (M.S = Object.assign({}, S, { brave: Math.min(.95, S.brave * (1 + k)), slow: S.slow / (1 + k * .6), keen: k }));
  }
  function bot(p, dt) {
    const i = p.in, M = p.mind, S = wits(p); if (p.how === 'h') { M.tug = (M.tug || .5 * S.slow) - dt; if (M.tug <= 0) { M.tug = (.38 + Math.random() * .3) * S.slow; i.taps = (i.taps + 1) % 256; } return; } if (p.how === 'o') { if (calm) return; i.m = .5; i.a = p.sa + (M.way || (M.way = Math.random() < .5 ? 1 : -1)) * .5; if (p.cool <= 0 && Math.random() < dt * .8 / S.slow) i.taps = (i.taps + 1) % 256; return; } if (!up(p)) return;
    if (M.fire > 0) { M.fire -= dt; if (M.o && up(M.o)) i.a = Math.atan2(M.o.y - p.y, M.o.x - p.x); if (M.fire <= 0) i.fire = false; return; }
    M.next -= dt; if (M.next > 0) return; M.next = (.1 + Math.random() * .16) * S.slow; const d0 = Math.hypot(p.x, p.y), here = W.at(p.x, p.y, t), foes = P.filter((q) => q.team !== p.team && up(q) && q.safe <= 0);
    const pull = drift(p), bad = (x, y) => { if (!W.solid(x, y, t + .4)) return 9; if (!W.solid(x + pull[0] * .55, y + pull[1] * .55, t + .4)) return 6; const q = W.at(x, y, t); let b = q && W.soon(q, t) ? 4 : 0; if (q && W.P.keys) { const k = W.keyAt(q.i, t + .5); if (k) b += 4; } if (W.P.pops) W.pops.forEach((o) => { if (o.t > t && o.t < t + 1.1 && Math.hypot(x - o.x, y - o.y) < o.r + R) b += 3; }); if (W.P.balls) W.ballsAt(t + .45).forEach((o) => { if (Math.hypot(x - o.x, y - o.y) < o.r + R + 1.5) b += 3; }); const h = W.handAt(t); if (h && (h.soon || h.w)) { const u = turnTo(h.a, Math.atan2(y, x)); if (u > -.12 && u < .95 && Math.hypot(x, y) < h.long) b += 2.4; } if (E.on) b += E.bad(x, y); if (W.armsAt) W.armsAt(t + .3).forEach((h) => { const X0 = x - h.x, Y0 = y - h.y, u = X0 * Math.cos(h.a) + Y0 * Math.sin(h.a), v = -X0 * Math.sin(h.a) + Y0 * Math.cos(h.a); if (u > -1 && u < h.long + 3 && Math.abs(v) < R + 3) b += 2.2; }); return b; };
    // Go the way that's least bad: toward what I want, not over an edge, not onto something that's about to fall.
    const go = (tx, ty, m = 1) => { const a = Math.atan2(ty - p.y, tx - p.x); let best = a, s = 1e9; for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, Math.PI]) { const x = Math.cos(a + o), y = Math.sin(a + o), c = Math.abs(o) * .8 + bad(p.x + x * 4, p.y + y * 4) + bad(p.x + x * 8, p.y + y * 8) * .6; if (c < s) { s = c; best = a + o; } } i.a = best; i.m = m; };
    // Standing still means leaning into whatever pulls.
    const still = () => { const [x, y] = drift(p), v = Math.hypot(x, y) / T.speed / S.speed; i.m = v > .08 ? Math.min(1, v * 1.15) : 0; if (i.m) i.a = Math.atan2(-y, -x); };
    if (bad(p.x, p.y) === 6) { i.a = Math.atan2(-pull[1], -pull[0]); i.m = 1; return; }
    const danger = bad(p.x, p.y) >= 2.4 && bad(p.x, p.y) !== 6 || (here && here.at < t + 3.2); if (danger && !(here && here.keep)) { let best = null, s = 1e9; const a = W.spinAt(t), c = Math.cos(a), n = Math.sin(a); W.pieces.forEach((q) => { if (W.gone(q, t) || W.soon(q, t)) return; const x = q.x * c - q.y * n, y = q.x * n + q.y * c, v = Math.hypot(x - p.x, y - p.y) + Math.hypot(x, y) * .3 + bad(x, y) * 5; if (v < s) { s = v; best = [x, y]; } }); if (best) return go(...best); }
    // Pull a friend up, when one hangs close by.
    const friend = P.find((q) => q.team === p.team && q.how === 'h' && Math.hypot(q.x - p.x, q.y - p.y) < 24); if (friend && Math.random() < .8) { const h = friend.hang; if (Math.hypot(h.x - p.x, h.y - p.y) < R * 2.2) { still(); return; } return go(h.x - h.ox * R * 1.4, h.y - h.oy * R * 1.4); }
    /* the computer never piles on: everybody gets a moment to find their feet, and nobody shoves again right away */ const fire = (o, long) => { if (calm && !trial && o.id) { if (t < (M.rest || 0) || t - (o.hitAt ?? -9) < 2.2) return still(); M.rest = t + (2.1 + Math.random() * 1.2) * S.slow; } i.a = Math.atan2(o.y - p.y, o.x - p.x); i.m = .4; i.fire = true; i.taps = (i.taps + 1) % 256; M.o = o; M.fire = long; }; if (E.bot(p, { go, fire, foes, still, S })) return; if (A.bot(p, { go, fire, foes, still, S })) return;
    // In a mission nobody goes looking for a fight. Nothing to do? Then it's whoever carries something, if nobody is on them yet, or they stroll around their own side.
    if (calm && !trial && A.kind !== 'brawl') {
      const c = CARRY.includes(A.kind) ? foes.filter((q) => A.holds(q) && Math.hypot(q.x - p.x, q.y - p.y) < 34 && P.filter((m) => m !== p && m.team === p.team && up(m) && m.mind.o === q).length < 2).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] : null; M.o = c || null;
      if (c) { if (Math.hypot(c.x - p.x, c.y - p.y) < 12 && p.daze <= 0 && Math.random() < S.brave) return fire(c, .06); return Math.random() > .35 + S.brave * .65 ? still() : go(c.x + c.vx * .2, c.y + c.vy * .2); }
      if (!M.spot || t > M.spotTill) { M.spotTill = t + 2 + Math.random() * 3; const L = Array.from({ length: 7 }, () => [(p.team ? 1 : -1) * W.wideAt(t) * (.1 + Math.random() * .7), (Math.random() - .5) * W.deepAt(t) * 1.5]).filter(([x, y]) => W.solid(x * 1.1, y * 1.1, t + 2)).map((q) => [q, Math.min(40, ...P.filter((m) => m !== p && up(m)).map((m) => Math.min(Math.hypot(q[0] - m.x, q[1] - m.y), m.mind.spot ? Math.hypot(q[0] - m.mind.spot[0], q[1] - m.mind.spot[1]) : 99)))]).sort((a, b) => b[1] - a[1]); /* where there's the most room */ M.spot = L[0] ? L[0][0] : [0, 0]; } return Math.hypot(M.spot[0] - p.x, M.spot[1] - p.y) > 5 ? go(...M.spot, .7) : still();
    }
    let o = null, s = 1e9; foes.forEach((q) => { const v = Math.hypot(q.x - p.x, q.y - p.y) - Math.hypot(q.x, q.y) * .35 + (M.o === q ? -4 : 0) + (Math.abs((q.lv || 0) - (p.lv || 0)) > 1 ? 34 : 0) + (q.bot ? 2 + S.keen * 7 : 0) + P.filter((m) => m !== p && m.team === p.team && m.mind.o === q && up(m)).length * 13 + P.filter((m) => m !== p && m !== q && up(m) && Math.hypot(m.x - q.x, m.y - q.y) < 15).length * 14; /* not into the crowd: somebody in a heap can't be seen */ if (v < s) { s = v; o = q; } }); M.o = o; if (!o) return d0 > 14 ? go(0, 0, .6) : still();
    const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1, od = Math.hypot(o.x, o.y) || 1, outward = (dx * o.x + dy * o.y) / d / od, land = W.solid(o.x + dx / d * 13, o.y + dy / d * 13, t) ? 0 : 1, mineEdge = !W.solid(p.x + dx / d * (d + 6), p.y + dy / d * (d + 6), t);
    if (calm && !trial && (t < (M.rest || 0) || t - (o.hitAt ?? -9) < 1.6)) return d < 9 ? still() : go(o.x - o.x / od * 7.5, o.y - o.y / od * 7.5, .8); if (d < 12.5 && p.daze <= 0 && (land || outward > .1 || d0 < 9) && Math.random() < S.brave * (land ? .75 : .34)) { i.a = Math.atan2(dy, dx); i.m = .4; i.fire = true; i.taps = (i.taps + 1) % 256; M.fire = d < 7.5 ? .06 : Math.random() < .5 ? .1 : .2 + Math.random() * .5; M.rest = t + (1.4 + Math.random()) * S.slow; return; }
    if (Math.random() > .35 + S.brave * .65) { still(); return; } // it thinks about it
    // Get on the inside of them, so a shove sends them out.
    const k = d < 16 ? 7.5 : 4; let sx = 0, sy = 0; P.forEach((m) => { if (m === p || m.team !== p.team || !up(m)) return; const u = Math.hypot(m.x - p.x, m.y - p.y) || 1; if (u < 24) { sx += (p.x - m.x) / u * (24 - u); sy += (p.y - m.y) / u * (24 - u); } }); go(o.x - o.x / od * k + sx * 1.6, o.y - o.y / od * k + sy * 1.6);
  }

  /* ---------- one step ---------- */
  function step(dt) {
    t += dt; dangers(dt); P.forEach((p) => { if (p.bot || p.away) bot(p, dt); if (p.how === 'u') walk(p, dt); else if (p.how === 'h') hanging(p, dt); else if (p.how === 'f') { p.vz -= G * (.5 + W.grav / 2) * dt; p.z += p.vz * dt; p.x += p.kx * dt; p.y += p.ky * dt; p.taps = p.in.taps; if (p.z < -75) out(p); } else ride(p, dt); });
    /* whose shove counts first is a toss-up every time, or one team would win every close one */ const D = P.filter((p) => p.dash); if (D.length > 1 && Math.random() < .5) D.reverse(); D.forEach((p) => { if (p.dash) strike(p, dt); }); bodies(); flying(dt); E.step(dt); if (trial) return; A.step(dt); if (over) return; if (A.kind !== 'stand') { over = A.over; return; }
    // Who's still standing? When both go at once, the last one down wins it for the team, then the most knock-offs.
    const left = count(); [0, 1].forEach((k) => { if (left[k]) gone[k] = null; else if (gone[k] === null) { gone[k] = t; if (left[1 - k]) say('wipe', { team: 1 - k }); } }); if (left[0] && left[1]) return;
    if (!left[0] && !left[1]) { const d = gone[0] - gone[1], ko = [0, 1].map((k) => P.reduce((s, p) => s + (p.team === k ? p.kos : 0), 0)); over = { win: Math.abs(d) > .12 ? (d > 0 ? 0 : 1) : ko[0] === ko[1] ? -1 : ko[0] > ko[1] ? 0 : 1, at: t }; return; }
    const k = left[0] ? 1 : 0; if (t - gone[k] > .9) over = { win: 1 - k, at: t };
  }
  // Who takes it, as soon as nothing can change that any more. It's over a moment later, once everybody has seen it.
  function decided() { if (over || trial) return over; if (A.kind === 'giant') return A.falls(); if (A.kind !== 'stand') return null; const L = count(); return !L[0] === !L[1] ? null : { win: L[0] ? 0 : 1, at: t }; }
  const count = () => [0, 1].map((k) => P.reduce((s, p) => s + (p.team === k && alive(p) ? 1 : 0), 0));
  const A = makeGoal(trial ? 'stand' : goal, { calm, P, W, T, S, seed, n, say, knock, fall, drift, now: () => t });
  const E = makeExtras(extra, { P, W, T, S, seed, n, shoes, now: () => t, say, knock, let_go, drop, brink, knocked: (q) => A.knocked(q) });
  // The whole fight as plain text, for a page that's reloaded while the game is paused. Loading it into a new fight of the same round carries on right there. The computer thinks again.
  const no = (p) => P.indexOf(p), save = () => JSON.parse(JSON.stringify({ t, over, gone, lean, shoes, goal: A.save(no), ex: E.save(), P: P.map((p) => Object.assign({}, p, { in: null, mind: null, dash: p.dash && Object.assign({}, p.dash, { hit: p.dash.hit.map(no) }), hang: p.hang && Object.assign({}, p.hang, { help: null }) })) }));
  function restore(v) {
    ({ t, over, gone, lean } = v); shoes.length = 0; shoes.push(...v.shoes); P.length = 0; P.push(...v.P.map((p) => Object.assign(p, { in: { a: p.dir, m: 0, fire: false, taps: p.taps }, held: false, mind: { next: 0 } }))); P.forEach((p) => { if (p.dash) p.dash.hit = p.dash.hit.map((i) => P[i]); }); A.load(v.goal); E.load(v.ex); events = [];
  }
  people.forEach((q) => add(q)); if (goal === 'giant' && !trial) A.step(0);
  return { calm, save, restore, goal: A, ex: E, points: () => A.points(count()), hot: () => A.hot(count()), P, W, T, S, shoes, get, chained, add: (q) => add(q, true), remove(id) { const i = P.findIndex((p) => p.id === id); if (i >= 0) P.splice(i, 1); }, step, walk, tip, load, world, mark, count, place, take: () => { const e = events; events = []; return e; }, over: () => over, decided, get t() { return t; }, set t(v) { t = v; }, get lean() { return lean; }, aim, prey };
}
