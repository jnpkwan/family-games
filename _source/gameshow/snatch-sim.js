// The match of Snatch: who is where, who gets tagged, where the flags are. No page and no network in here, so it can be tested on its own (it runs in Node).
// The device that leads steps it. Phones only send their thumb and their button.
//
// The rules, all of them:
//   Dash into somebody from the other team on YOUR half, and they're tagged: back to base. On their half it's the other way around. On the line itself nobody can be tagged.
//   Walking into each other does nothing, except that you're in the way. That's how you block for whoever has the flag.
//   Grab their flag and get it back over the line. In a round about one flag: take it from the middle into their circle.
//   Whoever carries a flag runs a little slower, and throws the flag instead of dashing.
//   A tagged carrier drops the flag. Their own team picks it up by touching it, the team it belongs to has to stay with it for a moment, and then it's home again.
//   A dash is a short burst, and it bends toward somebody who's nearly in front of you. On their half it knocks a defender over for a moment. Two who dash into each other both bounce off.
import { W, H, HOME, GUARD, GOAL, mapOf } from './snatch-rules.js';
import { makeField } from './snatch-field.js';
import { makeWild } from './snatch-chaos.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
const CIRCLES = {}, CAGES = {};
export const DOOR = 3.2, PAD = 3.4, CAGE = 6.5;

// wild = what happens in the middle of the round (snatch-chaos.js).
// people = [{ id, team, bot }]. goal = 'two' flags or 'one'. tw = this round's surprise. T = the settings in content.js, with this level's on top. skill = how good the computer's players are.
export function makeSim({ people, map, goal = 'two', tw = '', wild = [], T, rnd = Math.random, skill = {} }) {
  const S = Object.assign({ speed: .92, brave: .7, slow: 1 }, skill), nature = makeField(mapOf(map)), { M, walls, pools, posts, arms } = nature, grass = nature.zones.filter((z) => z[0] === 'grass').map((z) => z.slice(1));
  const chaos = makeWild(wild, map), bodies = (n) => [...nature.bodies(n), ...chaos.herd(n)], BIG = 1.75;
  const P = [], score = [0, 0], far = [0, 0]; let events = [], t = 0, cueNo = null, giants = false;
  const R = people.length <= 8 ? 3.3 : people.length <= 14 ? 2.9 : 2.5;
  let clock = () => t, at = -1, here = null; const now = () => { const n = clock(); if (n !== at) { at = n; const mv = nature.movers(n); here = { movers: mv, hard: mv.filter((m) => m[4] > -2.2), bodies: bodies(n), traps: nature.trapsAt(n), belts: nature.beltsAt(n), wind: nature.wind(n), blows: nature.blowsAt(n), drops: nature.drops(n), lifts: nature.lifts(n), sweep: nature.sweep(n), arms: arms.map((a) => [a[0], a[1], a[2] / 2, a[3] / 2, nature.turn(a, n)]) }; } return here; };
  const fromBox = (x, y, cx, cy, l, w, a) => { const c = Math.cos(a), q = Math.sin(a), dx = x - cx, dy = y - cy, u = dx * c + dy * q, v = dy * c - dx * q, eu = u - clamp(u, -l, l), ev = v - clamp(v, -w, w), d = Math.hypot(eu, ev); if (d) return [(eu * c - ev * q) / d, (eu * q + ev * c) / d, d]; const side = w - Math.abs(v) < l - Math.abs(u), k = side ? Math.sign(v) || 1 : Math.sign(u) || 1; return side ? [-q * k, c * k, -(w - Math.abs(v))] : [c * k, q * k, -(l - Math.abs(u))]; };
  const fromBody = (x, y, b) => { if (!b.r) return fromBox(x, y, b.x, b.y, b.l, b.w, b.a); const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || .01; return [dx / d, dy / d, d - b.r]; };
  const touches = (L, x, y, r) => L.some(([a, b, w, h]) => { const dx = x - clamp(x, a, a + w), dy = y - clamp(y, b, b + h); return dx * dx + dy * dy < r * r; }), within = ([a, b, w, h], x, y) => x > a && x < a + w && y > b && y < b + h;
  const solid = (x, y, r) => touches(walls, x, y, r) || touches(pools, x, y, r) || posts.some((q) => Math.hypot(x - q[0], y - q[1]) < q[2] + r), pits = nature.deadly.map((z) => z.slice(1)), shut = (x, y, r) => solid(x, y, r) || touches(pits, x, y, r) || nature.holes.some((h) => h[5] && Math.hypot(x - h[1], y - h[2]) < h[5] + 2 + r) /* nothing and nobody should end up there */, zone = (k, x, y) => nature.zones.some((q) => q[0] === k && within(q.slice(1), x, y)), hidden = (p) => p.flag < 0 && !(p.dash_ > 0) && grass.some((g) => within(g, p.x, p.y));

  /* ---------- day and night ---------- */
  // Where the line is. It only moves in a round with that surprise: the day gets longer, then the night.
  const line = (n = clock()) => (tw !== 'line' || n < 6 ? W / 2 : W / 2 + Math.sin((n - 6) / 24 * TAU) * 30), side = (x) => (x < line() ? 0 : 1), deep = (p) => (p.team ? line() - p.x : p.x - line()); // deep = how far somebody is on the other team's half

  /* ---------- the flags ---------- */
  // team = whose it is (-1 = nobody's). at: home, held, air, loose. back = how far its own team has got with picking it up (0-1).
  const spots = goal === 'one' ? [[-1, W / 2, H / 2]] : [0, 1].flatMap((k) => (tw === 'many' ? [-13, 0, 13] : [0]).map((d) => [k, HOME[k][0], HOME[k][1] + d]));
  const flags = spots.map(([team, x, y], i) => ({ i, team, hx: x, hy: y, x, y, at: 'home', by: '', t: 0, back: 0, lock: 0 })), clear = (x, y, r) => !shut(x, y, r) && !nature.traps.some((g) => touches([g], x, y, r)) && !nature.gates.some((g) => touches([g], x, y, r - 1)) && !arms.some((a) => Math.hypot(x - a[0], y - a[1]) < a[2] / 2 + r);
  // The circles for a round about one flag: [k] = team k's own circle, where the other team has to bring it. As close to the middle as there's room, and the same for both.
  const circles = CIRCLES[map] || (CIRCLES[map] = (() => { for (let d = T.circleAt; d < 70; d += 3) for (const v of [0, 8, -8, 16, -16, 24, -24]) for (const w of [v, -v]) if (clear(W / 2 - d, H / 2 + v, 6) && clear(W / 2 + d, H / 2 + w, 6)) return [[W / 2 - d, H / 2 + v], [W / 2 + d, H / 2 + w]]; return HOME; })());
  // Where team k locks people up, on its own half: a free corner.
  const jails = CAGES[map] || (CAGES[map] = (() => { for (const x of [34, 30, 38, 26, 42, 22, 46]) for (const y of [71, 9, 64, 16]) if (clear(x, y, 5) && clear(W - x, H - y, 5) && !nature.zones.some((z) => touches([z.slice(1)], x, y, 3) && z[0] !== 'ice')) return [[x, y], [W - x, H - y]]; return [[34, 71], [W - 34, 9]]; })());
  const target = (team, y = H / 2) => (goal === 'one' ? circles[1 - team] : [line() + (team ? 4 : -4), y]);
  if (goal === 'one') { const f = flags[0]; f.hy = f.y = H / 2 + ([0, 9, -9, 16, -16, 22, -22].find((d) => clear(W / 2, H / 2 + d, 4)) || 0); }
  const mine = (f, team) => f.team !== team; // may this team pick it up and score with it?
  function home(f, how) { f.at = 'home'; f.x = f.hx; f.y = f.hy; f.by = ''; f.back = 0; f.lock = .5; if (how) events.push({ k: how, team: f.team, x: f.x, y: f.y }); }
  // From one place to another through the air. It never lands in a wall or in the water.
  function toss(f, x0, y0, x1, y1, v) {
    let k = 1; while (k > .05 && (shut(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 2.4))) k -= .06; x1 = clamp(x0 + (x1 - x0) * k, 4, W - 4); y1 = clamp(y0 + (y1 - y0) * k, 4, H - 4);
    // Nor on a trapdoor: it rolls off, or everybody would stand around it and nobody would dare.
    const g = nature.traps.find((q) => within([q[0] - 2.5, q[1] - 2.5, q[2] + 5, q[3] + 5], x1, y1)); if (g) { const e = [[g[0] - 3.5, y1], [g[0] + g[2] + 3.5, y1], [x1, g[1] - 3.5], [x1, g[1] + g[3] + 3.5]].filter(([a, b]) => a > 4 && a < W - 4 && b > 4 && b < H - 4 && !shut(a, b, 2.4)).sort((a, b) => Math.hypot(a[0] - x1, a[1] - y1) - Math.hypot(b[0] - x1, b[1] - y1))[0]; if (e) [x1, y1] = e; }
    Object.assign(f, { at: 'air', fx: x0, fy: y0, tx: x1, ty: y1, k: 0, s: Math.max(.35, Math.hypot(x1 - x0, y1 - y0) / v), x: x0, y: y0, back: 0 });
  }
  function drop(p, dx = 0, dy = 0) {  const f = flags[p.flag]; if (!f) return; p.flag = -1; f.by = ''; f.who = ''; toss(f, p.x, p.y, p.x + dx, p.y + dy, 24); f.lock = .45; events.push({ k: 'drop', id: p.id, team: p.team, x: p.x, y: p.y }); }
  function grab(p, f) {
    const again = f.from === p.id && f.at !== 'home', pass = f.at === 'air' && f.who && f.who !== p.id; f.at = 'held'; f.by = p.id; f.back = 0; p.flag = f.i; p.since = t; p.safe = Math.max(p.safe, T.graceSeconds); f.from = p.id; if (!again && !pass) p.grabs++; if (pass) p.catches++;
    events.push({ k: pass ? 'catch' : 'grab', id: p.id, team: p.team, x: p.x, y: p.y }); f.who = '';
  }
  function win(p, f) { const n = Math.min(chaos.on('gold', t) ? 2 : 1, Math.max(1, T.first - score[p.team])); p.flag = -1; p.wins += n; score[p.team] += n; if (n > 1) events.push({ k: 'gold', id: p.id, team: p.team, x: p.x, y: p.y }); events.push({ k: 'win', id: p.id, team: p.team, x: p.x, y: p.y, n: score[p.team] }); home(f); }
  // The button, for whoever has a flag: to the teammate you're looking at, or straight ahead.
  function mate(p) {
    let best = null, top = -1e9; P.forEach((q) => { if (q === p || q.team !== p.team || q.dead > 0 || q.held || q.flag >= 0) return; const d = Math.hypot(q.x - p.x, q.y - p.y), o = Math.abs(turnTo(p.dir, Math.atan2(q.y - p.y, q.x - p.x))); if (d > T.throwFar || d < 6 || o > 1.05) return; const s = -o * 22 - d * .12; if (s > top) { top = s; best = q; } }); return best;
  }
  function pass(p) {
    const f = flags[p.flag], q = mate(p), d = q ? Math.hypot(q.x - p.x, q.y - p.y) / T.throwSpeed : 0, x = q ? q.x + q.vx * d : p.x + Math.cos(p.dir) * T.throwFar * .6, y = q ? q.y + q.vy * d : p.y + Math.sin(p.dir) * T.throwFar * .6;
    p.flag = -1; f.by = ''; f.who = p.id; f.lock = .12; p.empty = .7; toss(f, p.x, p.y, x, y, T.throwSpeed); events.push({ k: 'throw', id: p.id, team: p.team, x: p.x, y: p.y });
  }
  function fly(dt) {
    flags.forEach((f) => {
      if (f.at === 'home') { const w = chaos.stroll(f, t, goal === 'one'); f.x = w ? clamp(f.hx + w[0], 5, W - 5) : f.hx; f.y = w ? clamp(f.hy + w[1], 5, H - 5) : f.hy; }
      f.lock = Math.max(0, f.lock - dt); if (f.at === 'held') { const p = get(f.by); if (!p || p.flag !== f.i) { f.at = 'loose'; f.t = 0; f.by = ''; } else { f.x = p.x; f.y = p.y; } return; }
      if (f.at === 'air') { f.k = Math.min(1, f.k + dt / f.s); f.x = f.fx + (f.tx - f.fx) * f.k; f.y = f.fy + (f.ty - f.fy) * f.k; if (f.k >= 1) { f.at = 'loose'; f.t = 0; f.who = f.who || ''; } }
      const low = f.at !== 'air' || f.k > .72 || (f.k < .2 && f.who); let help = 0;
      if (f.lock <= 0 && low) for (const p of P) { if (p.dead > 0 || p.held || p.big || p.stun > 0 || p.flag >= 0 || p.hop || p.empty > 0 || Math.hypot(p.x - f.x, p.y - f.y) > p.r + 2.4) continue; if (mine(f, p.team)) { grab(p, f); return; } if (f.at === 'loose') { help = 1; f.saver = p.id; } }
      if (f.at !== 'loose') return; if (now().traps.some((g) => g[4] > .55 && within(g, f.x, f.y))) return home(f, 'reset'); f.t += dt; f.back = clamp(f.back + (help ? dt / T.returnSeconds : -dt), 0, 1);
      if (f.back >= 1) { const p = get(f.saver); if (p) p.saves++; events.push({ k: 'save', id: f.saver, team: f.team, x: f.x, y: f.y }); home(f); } else if (f.t > T.looseSeconds) home(f, 'reset');
    });
  }

  /* ---------- the players ---------- */
  function start(p) {
    const L = P.filter((q) => q.team === p.team), n = Math.max(0, L.indexOf(p)), many = Math.max(L.length, 1), rows = Math.ceil(many / 2), col = many < 5 ? 0 : n % 2, row = many < 5 ? n - (many - 1) / 2 : (n >> 1) - (rows - 1) / 2 + (col ? .25 : -.25), gap = Math.min(15, (H - 12) / (many < 5 ? many : rows));
    p.x = p.team ? W - 6 - col * 22 : 6 + col * 22; p.y = clamp(H / 2 + row * gap, R + 1, H - R - 1); if (Math.hypot(p.x - HOME[p.team][0], p.y - HOME[p.team][1]) < GUARD) p.x = p.team ? W - 3.4 : 3.4; Object.assign(p, { vx: 0, vy: 0, dir: p.team ? Math.PI : 0, dash: 1, dash_: 0, dead: 0, safe: 1.6, stun: 0, kx: 0, ky: 0, hop: null, warp: 0, flag: -1, held: '', heldFor: 0, empty: 0, slow: 0 });
  }
  function add({ id, team, bot }) { const p = { id, team, bot: !!bot, r: R, tags: 0, grabs: 0, wins: 0, saves: 0, catches: 0, outs: 0, by: '', in: { a: 0, m: 0, n: 0 }, press: 0, ai: { t: 0, n: P.filter((q) => q.team === team).length } }; P.push(p); start(p); return p; }
  function remove(id) { const p = get(id), i = P.indexOf(p); if (i < 0) return; if (p.flag >= 0) drop(p); P.splice(i, 1); }
  const get = (id) => P.find((p) => p.id === id);
  people.forEach(add); P.forEach(start);
  const free = (p) => !(p.dead > 0) && !p.held && !p.hop;

  // Tagged, or caught by something: a jeepney, a trapdoor.
  function tag(p, by, how) {
    if (p.flag >= 0) drop(p, by ? clamp(p.vx * .3, -7, 7) : 0, by ? clamp(p.vy * .3, -7, 7) : 0); if (by) { by.tags++; by.slow = T.restSeconds; } p.outs++; p.by = by ? by.id : ''; p.dash_ = 0; p.stun = 0; p.kx = p.ky = 0; p.hop = null;
    events.push({ k: 'tag', id: p.id, by: p.by, team: 1 - p.team, x: p.x, y: p.y, how });
    if (by && tw === 'freeze') { p.held = 'ice'; p.heldFor = 0; p.vx = p.vy = 0; return; }
    if (by && tw === 'jail') { const [x, y] = jails[1 - p.team], n = P.filter((q) => q.team === p.team && q.held).length; p.held = 'jail'; p.heldFor = 0; p.x = x + ((n % 3) - 1) * 3.6; p.y = y + ((n / 3 | 0) % 2 ? 2 : -2); p.vx = p.vy = 0; return; }
    p.dead = T.backSeconds;
  }
  const loose = (p, by) => { const ice = p.held === 'ice'; p.held = ''; p.safe = ice ? 1.4 : 3; p.dash = 1; events.push({ k: 'free', id: p.id, by: by ? by.id : '', team: p.team, x: p.x, y: p.y }); };
  const down = (p, x, y, by) => { p.stun = T.stunSeconds; p.dash_ = 0; p.kx = x * 44; p.ky = y * 44; p.safe = 0; events.push({ k: 'bump', id: p.id, by: by ? by.id : '', team: p.team, x: p.x, y: p.y }); if (p.flag >= 0) drop(p, x * 6, y * 6); };
  // Could p tag q right now, with a dash?
  const can = (p, q) => p.team !== q.team && !(p.stun > 0) && !(p.slow > 0) && !(q.safe > 0) && !q.big && deep(q) > 1 && deep(p) < 1;
  function meet() {
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const p = P[i], q = P[j]; if (p.dead > 0 || q.dead > 0 || p.hop || q.hop || p.held === 'jail' || q.held === 'jail') continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, o = p.r + q.r + .3 - d; if (o <= 0) continue; const ux = dx / d, uy = dy / d;
      if (p.team === q.team) { if (p.held !== q.held) { if (p.held && !(q.stun > 0)) loose(p, q); else if (q.held && !(p.stun > 0)) loose(q, p); } if (!p.held && !q.held) { const k = .3 * o; p.x -= ux * k; p.y -= uy * k; q.x += ux * k; q.y += uy * k; } continue; }
      if (p.held || q.held) continue; if (!p.big !== !q.big) { const [z, k] = p.big ? [q, 1] : [p, -1]; if (!(z.safe > 0) && !(z.stun > 0)) { down(z, ux * k, uy * k, p.big ? p : q); z.safe = T.stunSeconds + .7; continue; } }
      const pd = p.dash_ > 0, qd = q.dash_ > 0;
      if (pd && qd) { [[p, -1], [q, 1]].forEach(([z, k]) => { z.dash_ = 0; z.kx = ux * k * 40; z.ky = uy * k * 40; z.safe = Math.max(z.safe, .3); }); events.push({ k: 'clash', x: p.x + dx / 2, y: p.y + dy / 2 }); continue; }
      if (pd || qd) { const [who, whom, s] = pd ? [p, q, 1] : [q, p, -1]; if (can(who, whom)) { tag(whom, who); continue; } if (!(whom.safe > 0) && !(whom.stun > 0)) { down(whom, ux * s, uy * s, who); continue; } }
      const k = .5 * o; p.x -= ux * k; p.y -= uy * k; q.x += ux * k; q.y += uy * k;
    }
  }

  // Only the running, the walls and the edge. A phone does this for its own player right away, without waiting for the leader (snatch-mirror.js).
  // Going in is quicker than guarding, and whoever has just tagged somebody has to catch their breath, so a defender can't stop three at once.
  const pace = (p) => T.speed * (p.flag >= 0 ? T.carry : deep(p) > 1 ? T.raid : 1) * (p.slow > 0 ? .45 : 1) * (p.big ? .82 : 1) * (chaos.on('rush', clock()) ? 1.45 : 1) * (p.bot || p.away ? S.speed : 1);
  function run(p, dt) {
    if (p.hop) { const h = p.hop, k = h.t = Math.min(1, h.t + dt / h.s); p.x = h.x + (h.tx - h.x) * k; p.y = h.y + (h.ty - h.y) * k; p.vx = (h.tx - h.x) / h.s; p.vy = (h.ty - h.y) / h.s; p.dir = Math.atan2(p.vy, p.vx); if (k >= 1) { p.hop = null; p.landed = true; } return; }
    const n = now(), air = p.dash_ > 0 /* a dash jumps */, ice = zone('ice', p.x, p.y), c = p.in, go = p.stun > 0 ? 0 : c.m, v = pace(p) * go * (zone('mud', p.x, p.y) ? .55 : 1), grip = 1 - Math.exp(-dt * (ice ? T.iceGrip : nature.light ? 6.5 : go > .05 ? T.grip : T.stop));
    p.vx += (Math.cos(c.a) * v - p.vx) * grip; p.vy += (Math.sin(c.a) * v - p.vy) * grip; if (go > .12 && !(p.dash_ > 0)) p.dir += turnTo(p.dir, c.a) * (1 - Math.exp(-dt * 30));
    if (p.dash_ > 0) { p.dash_ = Math.max(0, p.dash_ - dt); p.vx = Math.cos(p.da) * T.dashSpeed; p.vy = Math.sin(p.da) * T.dashSpeed; if (!p.dash_) { p.slow = Math.max(p.slow || 0, T.missSeconds); const k = go ? pace(p) / T.dashSpeed : .15; p.vx *= k; p.vy *= k; } }
    p.x += p.vx * dt; p.y += p.vy * dt; n.belts.forEach((b) => { if (within(b, p.x, p.y)) { p.x += b[4] * dt; p.y += b[5] * dt; } }); p.x += n.wind[0] * dt; p.y += n.wind[1] * dt;
    nature.discs.forEach(([x, y, r, w]) => { const dx = p.x - x, dy = p.y - y; if (dx * dx + dy * dy < r * r) { const a = w * dt, k = Math.cos(a), q = Math.sin(a); p.x = x + dx * k - dy * q; p.y = y + dx * q + dy * k; p.dir += a; } });
    const knock = (x, y, f) => { p.kx = x * f; p.ky = y * f; };
    n.blows.forEach((b) => { if (!b.on) return; const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < b.r) knock(dx / d, dy / d, 78); });
    // What pulls: a black hole, quicksand, a cyclone. In the middle of a cyclone, or under a UFO, you go up and come down somewhere else.
    const pull = (x, y, far, hard, turn) => { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || .01, k = hard * (1 - d / far) * dt; if (d < far) { p.x += (dx / d - dy / d * turn) * k; p.y += (dy / d + dx / d * turn) * k; } return d; };
    nature.holes.forEach(([k, x, y, far, hard]) => { if (!air) pull(x, y, far, hard, k === 'hole' ? .7 : 0); });
    if (!p.big) for (const l of n.lifts) { if (pull(l.x, l.y, l.pull || .1, 15, 1.3) > l.core || p.lift > 0) continue; const a = nature.aim(l.i, clock()); for (let i = 0; i < 24; i++) { const q = a + i * 2.4, far = 32 - (i % 3) * 5, x = p.x + Math.cos(q) * far, y = p.y + Math.sin(q) * far; if (x < 6 || x > W - 6 || y < 6 || y > H - 6 || !clear(x, y, R)) continue; p.hop = { x: p.x, y: p.y, tx: x, ty: y, t: 0, s: 1.15, k: l.k }; p.lift = 2.2; p.kx = p.ky = 0; p.dash_ = 0; return; } }
    if (n.sweep && nature.swept(n.sweep, p.x, p.y) && !sheltered(p, n.sweep)) p.y += n.sweep.d * 25 * dt;
    p.x += p.kx * dt; p.y += p.ky * dt; const worn = Math.exp(-dt * 5.5); p.kx *= worn; p.ky *= worn;
    const pr = Math.min(p.r, R); // a giant fits wherever everybody else does
    const push = (x, y, d) => { p.x += x * d; p.y += y * d; const into = Math.min(0, p.vx * x + p.vy * y); p.vx -= x * into; p.vy -= y * into; };
    posts.forEach(([x, y, r, still]) => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || .01, o = r + pr - d; if (o <= 0) return; push(dx / d, dy / d, o); if (!still) { knock(dx / d, dy / d, 74); p.dash_ = 0; p.boing = true; } });
    n.bodies.forEach((b) => { if (b.does !== 'push') return; const [x, y, d] = fromBody(p.x, p.y, b); if (d >= p.r) return; push(x, y, p.r - d); knock(x, y, ['buff', 'ele', 'moonlet'].includes(b.k) ? 26 : 58); });
    n.arms.forEach((a) => { const [x, y, d] = fromBox(p.x, p.y, ...a); if (d < p.r) push(x, y, p.r - d); });
    [walls, nature.light && air ? [] : pools, n.hard].forEach((L) => L.forEach(([a, b, w, h]) => {
      const qx = clamp(p.x, a, a + w), qy = clamp(p.y, b, b + h), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy); if (d >= pr) return; if (d) return push(dx / d, dy / d, pr - d);
      const e = [[p.x - a, -1, 0], [a + w - p.x, 1, 0], [p.y - b, 0, -1], [b + h - p.y, 0, 1]].sort((m, q) => m[0] - q[0])[0]; push(e[1], e[2], e[0] + pr);
    }));
    // Nobody may stand on their own flag, or in their own circle. That's what keeps it worth trying.
    (goal === 'one' ? circles : HOME).forEach(([x, y], k) => { const r = goal === 'one' ? GOAL : GUARD; if (k !== p.team) return; if (chaos.on('walk', clock()) || (goal === 'two' && !flags.some((f) => f.team === k && f.at === 'home'))) return; const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || .01; if (p.flag < 0 && d < r) { const o = Math.min(r - d, dt * 60); p.x += dx / d * o; p.y += dy / d * o; } });
    p.x = clamp(p.x, p.r, W - p.r); p.y = clamp(p.y, p.r, H - p.r);
    p.warp = Math.max(0, p.warp - dt); if (!p.warp) nature.doors.forEach(([a, b, c2, d]) => [[a, b, c2, d], [c2, d, a, b]].forEach(([x, y, tx, ty]) => { if (p.warp || Math.hypot(p.x - x, p.y - y) > DOOR) return; p.warp = 1.4; p.x = tx + (p.x - x) * .3; p.y = ty + (p.y - y) * .3; p.kx = Math.cos(p.dir) * 26; p.ky = Math.sin(p.dir) * 26; p.warped = true; }));
    nature.pads.forEach(([x, y, tx, ty]) => { if (!p.hop && Math.hypot(p.x - x, p.y - y) < PAD) { p.hop = { x: p.x, y: p.y, tx, ty, t: 0, s: Math.hypot(tx - x, ty - y) / 44 }; p.kx = p.ky = 0; p.dash_ = 0; } });
  }
  // Behind a wall or a tree the snow goes around you.
  const sheltered = (p, q) => { for (let k = 2; k < 15; k += 2) if (solid(p.x, p.y - q.d * k, 0)) return true; return false; };
  // Who a dash would go for: somebody close, and nearly in front. A thumb isn't precise, and most people never look at it.
  const reach = () => T.dashSpeed * T.dashSeconds + R * 2;
  function prey(p) { const a = p.in.m > .1 ? p.in.a : p.dir; let best = null, top = 1e9; P.forEach((q) => { if (q.team === p.team || !free(q) || q.stun > 0 || q.safe > .2 || (hidden(q) && Math.hypot(q.x - p.x, q.y - p.y) > 9)) return; const d = Math.hypot(q.x - p.x, q.y - p.y), o = Math.abs(turnTo(a, Math.atan2(q.y - p.y, q.x - p.x))); if (d > reach() + 1 || o > T.aimHelp + (d < 8 ? .5 : 0)) return; const s = d + o * 9 - (can(p, q) ? 6 : 0) - (q.flag >= 0 ? 8 : 0); if (s < top) { top = s; best = q; } }); return best; }
  const leap = (p) => { const q = prey(p), d = q ? Math.hypot(q.x - p.x, q.y - p.y) / T.dashSpeed : 0; p.dash = 0; p.dash_ = T.dashSeconds; p.da = q ? Math.atan2(q.y + q.vy * d * .8 - p.y, q.x + q.vx * d * .8 - p.x) : p.in.m > .1 ? p.in.a : p.dir; p.dir = p.da; };
  const fill = (p, dt) => { p.dash = Math.min(1, p.dash + dt / (T.dashEvery * (tw === 'turbo' || chaos.on('rush', clock()) ? .35 : 1))); };
  function move(p, dt) {
    ['safe', 'stun', 'empty', 'slow', 'lift'].forEach((k) => { p[k] = Math.max(0, (p[k] || 0) - dt); }); fill(p, dt); if (p.want > 0) p.want -= dt;
    if (p.press) { p.press = 0; p.want = .3; } // a press that's a little early still counts
    if (p.want > 0 && !(p.stun > 0) && !p.hop) { if (p.flag >= 0) { if (t - p.since > .35) { p.want = 0; pass(p); } } else if (p.dash >= 1) { p.want = 0; leap(p); events.push({ k: 'dash', id: p.id, team: p.team, x: p.x, y: p.y, a: p.da }); } }
    const was = !!p.hop; run(p, dt); if (!was && p.hop) events.push({ k: 'jump', id: p.id, team: p.team, x: p.x, y: p.y }); if (p.boing) { p.boing = false; events.push({ k: 'boing', id: p.id, team: p.team, x: p.x, y: p.y }); } if (p.landed) p.landed = false; if (p.warped) { p.warped = false; events.push({ k: 'warp', id: p.id, team: p.team, x: p.x, y: p.y }); } if (p.hop) return;
    if (p.safe <= 0 && !(p.stun > 0) && !p.big) for (const b of now().bodies) if (b.does === 'ram') { const [x, y, d] = fromBody(p.x, p.y, b); if (d < p.r) { down(p, x * .8, y * .8 + Math.sin(b.a) * .7); p.safe = T.stunSeconds + .5; return; } }
    const fell = !(p.dash_ > 0) && nature.fatal(p.x, p.y); if (fell) return tag(p, null, fell); if (nature.holes.some((h) => h[5] && Math.hypot(p.x - h[1], p.y - h[2]) < h[5])) return tag(p, null, 'hole');
    if (p.safe <= 0 && !(p.stun > 0) && !p.big) { const hit = (x, y) => { down(p, x, y); p.safe = T.stunSeconds + .6; }, q = now().sweep; for (const b of now().drops) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; if (b.on > 0 && b.on < .6 && d < b.r + p.r * .4) return hit(dx / d, dy / d); } if (q && nature.swept(q, p.x, p.y) && !sheltered(p, q)) return hit(0, q.d * .3); }
    if (p.safe <= 0) for (const b of now().bodies) if (b.does === 'splat' && fromBody(p.x, p.y, b)[2] < p.r * .7) return tag(p, null, b.k);
    for (const g of now().traps) if (g[4] > .55 && within(g, p.x, p.y)) return tag(p, null, 'trap');
    if (p.flag >= 0) { const [x, y] = target(p.team), d = goal === 'one' ? Math.hypot(p.x - x, p.y - y) : 0; if (goal === 'one') far[p.team] = Math.max(far[p.team], 1 - clamp((d - GOAL) / (Math.hypot(x - flags[0].hx, y - flags[0].hy) - GOAL), 0, 1)); if (goal === 'one' ? d < GOAL : deep(p) < 0) win(p, flags[p.flag]); }
  }

  /* ---------- the computer's players ---------- */
  // The field in squares of four steps. From wherever somebody wants to go, the way there is worked out over all of it, around walls, and around whoever could tag them.
  const G = 4, NX = W / G, NY = H / G, cell = (x, y) => clamp(Math.floor(y / G), 0, NY - 1) * NX + clamp(Math.floor(x / G), 0, NX - 1), base = new Uint8Array(NX * NY), cost = new Uint16Array(NX * NY), dist = new Float64Array(NX * NY) /* not 32: a rounded distance makes the same square come back again and again */;
  for (let i = 0; i < NX * NY; i++) { const x = (i % NX + .5) * G, y = ((i / NX | 0) + .5) * G; base[i] = shut(x, y, 1.5) ? 255 : shut(x, y, R) ? 5 : nature.holes.some((h) => Math.hypot(x - h[1], y - h[2]) < h[3] * .62) ? 9 : zone('mud', x, y) ? 2 : 1; }
  function way(p, x, y, shy) {
    const n = now(); for (let i = 0; i < cost.length; i++) cost[i] = base[i] === 255 ? 9999 : base[i];
    const heavy = (a, b, r, k) => { for (let j = Math.max(0, Math.floor((b - r) / G)); j <= Math.min(NY - 1, (b + r) / G); j++) for (let i = Math.max(0, Math.floor((a - r) / G)); i <= Math.min(NX - 1, (a + r) / G); i++) { const d = Math.hypot((i + .5) * G - a, (j + .5) * G - b); if (d < r && cost[j * NX + i] < 9999) cost[j * NX + i] += k * (1 - d / r); } };
    if (shy) P.forEach((q) => { if (q.team !== p.team && free(q) && !(q.stun > 0) && q.flag < 0 && !hidden(q)) heavy(q.x + q.vx * .25, q.y + q.vy * .25, 19, 14 * shy); });
    n.traps.forEach((g) => { if (g[4] > 0 || g[5] > .1) heavy(g[0] + g[2] / 2, g[1] + g[3] / 2, g[2] * .75, 60); }); n.hard.forEach((g) => { for (let j = Math.floor(g[1] / G); j < (g[1] + g[3]) / G; j++) for (let i = Math.floor(g[0] / G); i < (g[0] + g[2]) / G; i++) if (cost[j * NX + i] < 9999) cost[j * NX + i] += 12; });
    [0, .4, .8].forEach((s) => bodies(clock() + s).forEach((b) => { if (b.does === 'splat' || b.does === 'ram') heavy(b.x, b.y, 13, 70); else if (b.does && !s) heavy(b.x, b.y, 9, 6); })); n.blows.forEach((b) => { if (b.soon > .2 || b.on) heavy(b.x, b.y, b.r, 10); }); n.drops.forEach((b) => { if (b.on < .6) heavy(b.x, b.y, b.r + 4, 22); }); n.lifts.forEach((l) => heavy(l.x, l.y, l.core + 8, 14));
    dist.fill(1e9); let s = cell(x, y); if (cost[s] >= 9999) { let best = 1e9, k = s; for (let i = 0; i < cost.length; i++) if (cost[i] < 9999) { const d = Math.hypot((i % NX + .5) * G - x, ((i / NX | 0) + .5) * G - y); if (d < best) { best = d; k = i; } } s = k; }
    const heap = [[0, s]]; dist[s] = 0; const up = (e) => { let i = heap.push(e) - 1; while (i) { const h = (i - 1) >> 1; if (heap[h][0] <= heap[i][0]) break; [heap[h], heap[i]] = [heap[i], heap[h]]; i = h; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= heap[i][0]) break; [heap[k], heap[i]] = [heap[i], heap[k]]; i = k; } } return r; };
    const end = cell(p.x, p.y); while (heap.length) { const [d, i] = pop(); if (d > dist[i]) continue; if (i === end) break; const a = i % NX, b = (i / NX) | 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if (!u && !v) continue; const a2 = a + u, b2 = b + v; if (a2 < 0 || b2 < 0 || a2 >= NX || b2 >= NY) continue; const j = b2 * NX + a2; if (cost[j] >= 9999 || (u && v && (cost[b * NX + a2] >= 9999 || cost[b2 * NX + a] >= 9999))) continue; const e = d + cost[j] * (u && v ? 1.414 : 1); if (e < dist[j]) { dist[j] = e; up([e, j]); } } }
    let i = end, path = []; for (let k = 0; k < 7 && i !== s; k++) { const a = i % NX, b = (i / NX) | 0; let best = i; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a2 = a + u, b2 = b + v; if (a2 < 0 || b2 < 0 || a2 >= NX || b2 >= NY) continue; if (u && v && (cost[b * NX + a2] >= 9999 || cost[b2 * NX + a] >= 9999)) continue; const j = b2 * NX + a2; if (dist[j] < dist[best]) best = j; } if (best === i) break; i = best; path.push([(i % NX + .5) * G, ((i / NX | 0) + .5) * G]); }
    if (i === s && path.length < 7 && !shut(x, y, R * .9)) path.push([x, y]);
    // How far along it can go in a straight line without crossing something that hurts, and whether to wait for it to pass.
    const hot = (a, b) => cost[cell(a, b)] > 26, on = hot(p.x, p.y); path.lim = path.findIndex(([a, b]) => { const n2 = Math.ceil(Math.hypot(a - p.x, b - p.y) / 2); for (let k = 1; k <= n2; k++) if (hot(p.x + (a - p.x) * k / n2, p.y + (b - p.y) * k / n2)) return true; return false; }); if (path.lim < 0) path.lim = 99; path.wait = !on && path.lim === 0; return path;
  }
  const open = (x0, y0, x1, y1, r) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2); for (let i = 1; i <= n; i++) if (shut(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r)) return false; return true; };
  function think(p, dt) {
    const m = p.ai, c = p.in; m.t -= dt; const foes = P.filter((q) => q.team !== p.team && free(q)), dd = (q) => Math.hypot(q.x - p.x, q.y - p.y), near = (L) => L.reduce((a, q) => (!a || dd(q) < dd(a) ? q : a), null), home_ = (goal === 'one' ? circles : HOME)[p.team], out = p.team ? -1 : 1;
    if (m.t <= 0) {
      m.t = (.28 + rnd() * .3) * S.slow; const team = P.filter((q) => q.team === p.team), rank = team.indexOf(p), n = team.length, guard = rank % 5 === 1 || rank % 5 === 3, ours = flags.find((f) => f.at === 'held' && get(f.by) && get(f.by).team === p.team), theirs = flags.filter((f) => f.at === 'held' && get(f.by) && get(f.by).team !== p.team), caught = team.filter((q) => q.held);
      const guests = foes.filter((q) => deep(q) > 0 && !(q.safe > .5) && !(hidden(q) && dd(q) > 12)); let x, y, shy = .7; m.hunt = null;
      if (p.flag >= 0) { [x, y] = target(p.team, m.lane === undefined ? p.y : clamp(p.y + (m.lane - 40) * .5, 6, H - 6)); shy = 1; } else {
        const lost = flags.filter((f) => f.at === 'loose' || f.at === 'air').sort((a, b) => dd(a) - dd(b))[0], thief = near(theirs.map((f) => get(f.by))), help = caught.length && rank % 3 !== 1 ? near(caught) : null;
        if (thief && (guard || dd(thief) < 40 || rnd() < .3)) { m.hunt = thief; const s = Math.min(1.2, dd(thief) / 40); x = thief.x + thief.vx * s; y = thief.y + thief.vy * s; shy = .15; } else if (lost && (dd(lost) < 45 || !guard)) { x = lost.x; y = lost.y; shy = .25; } else if (help) { x = help.x; y = help.y; } else if (guard && guests.length) { const g = guests.sort((a, b) => Math.hypot(a.x - home_[0], a.y - home_[1]) + dd(a) - Math.hypot(b.x - home_[0], b.y - home_[1]) - dd(b))[0]; if (rnd() < S.brave + .2) { m.hunt = g; const s = Math.min(.8, dd(g) / 45); x = g.x + g.vx * s; y = g.y + g.vy * s; shy = 0; } } else if (ours && !guard) { const q = get(ours.by), f = near(foes.filter((e) => Math.hypot(e.x - q.x, e.y - q.y) < 34)); if (f) { x = (f.x + q.x) / 2; y = (f.y + q.y) / 2; m.hunt = f; } else { x = q.x + out * -14; y = q.y + (rank % 2 ? 9 : -9); } shy = .3; }
        if (x === undefined && guard) { const w = Math.sin(t * .4 + rank * 2.1); x = clamp(home_[0] + out * (24 + (rank * 13 % 26)), 6, W - 6); y = clamp(H / 2 + w * 27, 6, H - 6); shy = 0; }
        if (x === undefined) { const f = flags.filter((q) => mine(q, p.team)).sort((a, b) => dd(a) - dd(b))[0]; if (m.lane === undefined || rnd() < .03) m.lane = [12, 40, 68][Math.floor(rnd() * 3)]; x = f.x; y = f.y; const half = p.team ? p.x > W / 2 + 8 : p.x < W / 2 - 8; if (half && goal === 'two') { x = W / 2 + out * 6; y = m.lane; } if (!half && goal === 'two' && deep(p) < 12 && guests.length < 9 && rnd() > S.brave && near(foes) && dd(near(foes)) < 26) { x = p.x - out * 14; } }
      }
      // About to fall through the floor, or to be blown away: off it, whatever else there was to do.
      const bad = now().traps.find((g) => (g[5] > 0 || g[4] > 0) && within([g[0] - 2, g[1] - 2, g[2] + 4, g[3] + 4], p.x, p.y)); if (bad) { const e = [[p.x - bad[0], -1, 0], [bad[0] + bad[2] - p.x, 1, 0], [p.y - bad[1], 0, -1], [bad[1] + bad[3] - p.y, 0, 1]].sort((a, b) => a[0] - b[0]).find((q) => open(p.x, p.y, p.x + q[1] * (q[0] + 6), p.y + q[2] * (q[0] + 6), R)); if (e) { x = p.x + e[1] * (e[0] + 6); y = p.y + e[2] * (e[0] + 6); } }
      m.path = way(p, clamp(x, 3, W - 3), clamp(y, 3, H - 3), shy); if (m.px !== undefined && Math.hypot(p.x - m.px, p.y - m.py) < .7 && c.m > .3) { m.stuck = .5; m.sa = rnd() * TAU; } m.px = p.x; m.py = p.y;
    }
    // Along the way: as far ahead as there's a straight line.
    let goalTo = null; const L = m.path || []; m.wait = L.wait ? (m.wait || 0) + dt : Math.max(0, (m.wait || 0) - dt * 2); if (!L.wait || m.wait > 1.5) for (const q of L) { if (goalTo && L.indexOf(q) >= L.lim) break; if (!goalTo || open(p.x, p.y, q[0], q[1], R * .92)) goalTo = q; else break; } if (!goalTo || (L.length && Math.hypot(L[L.length - 1][0] - p.x, L[L.length - 1][1] - p.y) < 1.5)) { c.m = 0; } else { let a = Math.atan2(goalTo[1] - p.y, goalTo[0] - p.x); if (m.stuck > 0) { m.stuck -= dt; a = m.sa; } c.a += turnTo(c.a, a) * Math.min(1, dt * 12); c.m = 1; }
    const f = near(foes); if (!f || p.stun > 0) return; const d = dd(f), toF = Math.atan2(f.y - p.y, f.x - p.x), facing = Math.abs(turnTo(c.a, toF));
    if (p.flag >= 0) { if (d < 13 && t - p.since > .8 && rnd() < dt * 5 * S.brave) { const [x, y] = target(p.team, p.y), q = mate(p); if (q && Math.hypot(q.x - x, q.y - y) < Math.hypot(p.x - x, p.y - y) + 4) p.press = 1; } return; }
    if (p.dash < 1) return; const q = prey(p); if (q && can(p, q)) { if (dd(q) < reach() * .85 && rnd() < dt * 2.6 * S.brave) p.press = 1; } else if (q && deep(p) > 0 && dd(q) < 12 && rnd() < dt * 4 * S.brave) p.press = 1; else if (can(f, p) && d < 11 && rnd() < dt * 3.5 * S.brave) p.press = 1;
  }

  /* ---------- a step ---------- */
  // One giant on each team. They can't be tagged and knock over everybody they touch, but they're too clumsy for a flag. More often a player than the computer.
  function grow() {
    const on = chaos.on('giant', t); if (on === giants) return; giants = on; P.forEach((p) => { p.big = 0; p.r = R; }); if (!on) return;
    [0, 1].forEach((k) => { const L = P.filter((p) => p.team === k && free(p) && p.flag < 0), pot = L.flatMap((p) => (p.bot ? [p] : [p, p, p, p])), p = pot[Math.floor(rnd() * pot.length)]; if (p) { p.big = 1; p.r = R * BIG; p.stun = 0; events.push({ k: 'big', id: p.id, team: k, x: p.x, y: p.y }); } });
  }
  function step(dt) {
    t += dt; grow(); const q = nature.cue(t), id = q ? q.id : null; if (id !== cueNo) { cueNo = id; if (q) events.push({ k: 'cue', say: q.say }); }
    P.forEach((p) => {
      if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) { start(p); events.push({ k: 'back', id: p.id, team: p.team, x: p.x, y: p.y }); } p.press = 0; return; }
      if (p.held) { p.heldFor += dt; p.press = 0; if (p.heldFor > T.heldSeconds) { if (p.held === 'jail') { start(p); events.push({ k: 'back', id: p.id, team: p.team, x: p.x, y: p.y }); } else loose(p); } return; }
      if (p.bot || p.away) think(p, dt); move(p, dt);
    });
    if (tw === 'jail') P.forEach((p) => { if (p.held === 'jail' || !free(p) || p.stun > 0) return; const [x, y] = jails[1 - p.team]; if (Math.hypot(p.x - x, p.y - y) < CAGE + p.r) P.filter((q) => q.team === p.team && q.held === 'jail').forEach((q) => loose(q, p)); });
    meet(); fly(dt);
  }
  // Who's ahead: flags first. In a round about one flag it's then who got further with it.
  const ahead = () => (score[0] !== score[1] ? (score[0] > score[1] ? 0 : 1) : goal === 'one' && Math.abs(far[0] - far[1]) > .02 ? (far[0] > far[1] ? 0 : 1) : -1);
  // The whole match as plain text, for a page that's reloaded while the game is paused. Loading it into a new match of the same round carries on right there. Whatever moves by itself on the field goes by t.
  const save = () => JSON.parse(JSON.stringify({ t, score, far, cueNo, giants, flags, P: P.map((p) => Object.assign({}, p, { ai: null, in: null, press: 0 })) }));
  function load(v) {
    ({ t, cueNo, giants } = v); [0, 1].forEach((k) => { score[k] = v.score[k]; far[k] = v.far[k]; }); flags.forEach((f, i) => Object.assign(f, v.flags[i])); const n = [0, 0];
    P.length = 0; P.push(...v.P.map((p) => Object.assign(p, { ai: { t: 0, n: n[p.team]++ }, in: { a: p.dir, m: 0, n: 0 } }))); at = -1; events = [];
  }
  return { save, load, chaos, fill, big: (p, on) => { p.big = on ? 1 : 0; p.r = on ? R * BIG : R; }, P, flags, circles, jails, score, far, nature, walls, pools, posts, grass, map, goal, tw, R, now, line, side, deep, hidden, solid, can, prey, clock: () => clock(), setClock(f) { clock = f; }, get, add, remove, step, run, leap, mate, ahead, target, done: () => Math.max(...score) >= T.first, take: () => { const e = events; events = []; return e; }, get t() { return t; } };
}
