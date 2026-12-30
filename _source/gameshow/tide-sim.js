// The battle of Tide: who is where, what's painted, who gets splatted. No page and no network in here, so it can be tested on its own (and is: it runs in Node).
// The big screen steps it once for every picture, so nothing judders. Phones only send their stick and buttons.
import { W, H, CELL, BASE, BASE_R, RING } from './tide-rules.js';
import { makeNature } from './tide-nature.js';
export const CW = W / CELL, CH = H / CELL, N = CW * CH;
export const DOOR = 3, PAD = 3;
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;

// people = [{ id, team, bot, kit }]. kit = which weapon (T.kits in content.js), by number. T = the settings in content.js. tw = this round's surprise. skill = how good the computer's players are.
// goal = 'hold' when the round is about the ring.
export function makeSim({ people, map, goal = '', tw = '', T, rnd = Math.random, skill = { speed: .92, brave: .75 } }) {
  const nature = makeNature(map), { M, walls, pools, posts, arms } = nature, tex = new Uint8Array(N * 4), solid = new Uint8Array(N), home = new Int8Array(N).fill(-1); // tex: how much of either color, how fresh, and walls
  const count = [0, 0], P = [], shots = [], waves = [], drops = []; let events = [], t = 0, open = 0, scan = 0, fade = 0, nextDrop = 0, wash = 0, holder = -1, cueNo = null, dryAt = 0; const burstNo = {}; const ring = [], held = [0, 0];
  const R = people.length <= 8 ? 3.2 : people.length <= 14 ? 2.8 : 2.45, giant = tw === 'giant', KITS = T.kits.map((k) => Object.assign({ trail: 1.15, run: 1, shotEvery: T.shotEvery, shotSpeed: T.shotSpeed, range: T.range, shotInk: T.shotInk, shotHurt: T.shotHurt, aimHelp: T.aimHelp, fan: 1, spread: 0, loose: .1, boom: 0, near: 0, line: 0, load: 1 }, k)).map((k) => Object.assign(k, { range: k.range * (M.far || 1) })), kit = (p) => KITS[p.kit] || KITS[0];
  // Where everything is right now that moves by itself (tide-nature.js). In a phone's mirror the time comes from the leader.
  let clock = () => t, at = -1, here = null; const now = () => { const n = clock(); if (n !== at) { at = n; const mv = nature.movers(n); here = { movers: mv, hard: mv.filter((m) => m[4] > -2.2), bodies: nature.bodies(n), traps: nature.trapsAt(n), belts: nature.beltsAt(n), wind: nature.wind(n), blows: nature.blowsAt(n), arms: arms.map((a) => { const k = nature.turn(a, n); return [a[0], a[1], a[2] / 2, a[3] / 2, k]; }) }; } return here; };
  const movers = () => now().movers;
  // From the nearest spot of a turned box to (x, y): [away x, away y, how far].
  const fromBox = (x, y, cx, cy, l, w, a) => { const c = Math.cos(a), q = Math.sin(a), dx = x - cx, dy = y - cy, u = dx * c + dy * q, v = dy * c - dx * q, eu = u - clamp(u, -l, l), ev = v - clamp(v, -w, w), d = Math.hypot(eu, ev); if (d) return [(eu * c - ev * q) / d, (eu * q + ev * c) / d, d]; const side = w - Math.abs(v) < l - Math.abs(u), k = side ? Math.sign(v) || 1 : Math.sign(u) || 1; return side ? [-q * k, c * k, -(w - Math.abs(v))] : [c * k, q * k, -(l - Math.abs(u))]; };
  const fromBody = (x, y, b) => { if (!b.r) return fromBox(x, y, b.x, b.y, b.l, b.w, b.a); const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || .01; return [dx / d, dy / d, d - b.r]; };
  const touches = (L, x, y, r) => L.some(([a, b, w, h]) => { const dx = x - clamp(x, a, a + w), dy = y - clamp(y, b, b + h); return dx * dx + dy * dy < r * r; });
  const inWall = (x, y, r) => { if (touches(walls, x, y, r) || posts.some((q) => Math.hypot(x - q[0], y - q[1]) < q[2] + r)) return true; const n = now(); return touches(n.hard, x, y, r) || n.arms.some((a) => fromBox(x, y, ...a)[2] < r) || n.bodies.some((b) => b.does && fromBody(x, y, b)[2] < r); };
  // For the computer's players: also what's about to open, and what's about to come by.
  let soonAt = -1, soon = []; const coming = () => { const n = Math.floor(clock() * 6); if (n !== soonAt) { soonAt = n; soon = [.35, .8].flatMap((d) => nature.bodies(clock() + d).filter((b) => b.does)); } return soon; };
  const noGo = (x, y, r) => inWall(x, y, r) || touches(pools, x, y, r), wary = (x, y, r) => noGo(x, y, r) || now().traps.some((g) => (g[4] > 0 || g[5] > .1) && touches([g], x, y, r)) || (nature.jeepX.length + (M.lanes || M.balls || M.karts ? 1 : 0) > 0 && coming().some((b) => fromBody(x, y, b)[2] < r)), within = ([a, b, w, h], x, y) => x > a && x < a + w && y > b && y < b + h;
  const wet = (x, y) => { const f = nature.flood(clock()); return f > 0 && (nature.how === 'middle' ? Math.abs(x - W / 2) : Math.min(y, H - y)) < f; };
  const zone = (k, x, y) => nature.zones.some((q) => q[0] === k && within(q.slice(1), x, y));
  for (let y = 0, i = 0; y < CH; y++) for (let x = 0; x < CW; x++, i++) {
    const px = (x + .5) * CELL, py = (y + .5) * CELL; const wall = walls.some((r) => within(r, px, py)) || posts.some((q) => Math.hypot(px - q[0], py - q[1]) < q[2]), pool = !wall && pools.some((r) => within(r, px, py)); if (wall || pool) { solid[i] = wall ? 1 : 2; tex[i * 4 + 3] = wall ? 255 : 128; continue; } open++; if (goal === 'hold' && Math.hypot(px - RING[0], py - RING[1]) < RING[2]) ring.push(i);
    BASE.forEach(([bx, by], k) => { if (Math.hypot(px - bx, py - by) < BASE_R) { home[i] = k; tex[i * 4 + k] = 255; count[k]++; } });
  }
  const owner = (i) => (tex[i * 4] > 127 ? 0 : tex[i * 4 + 1] > 127 ? 1 : -1);
  const under = (x, y) => owner(clamp(Math.floor(y / CELL), 0, CH - 1) * CW + clamp(Math.floor(x / CELL), 0, CW - 1));

  // One round dab of paint. Its edge is soft, so the drawing can be smoother than the cells. Returns how many cells changed hands.
  // by = whose paint it is. Every spot counts once for them, however often it changes hands, so nobody paints more than the whole floor.
  function paint(k, x, y, r, by) {
    const x0 = Math.max(0, Math.floor((x - r - 1) / CELL)), x1 = Math.min(CW - 1, Math.ceil((x + r + 1) / CELL)), y0 = Math.max(0, Math.floor((y - r - 1) / CELL)), y1 = Math.min(CH - 1, Math.ceil((y + r + 1) / CELL)); let won = 0;
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const i = cy * CW + cx; if (solid[i] || home[i] === 1 - k) continue;
      const v = clamp(r - Math.hypot((cx + .5) * CELL - x, (cy + .5) * CELL - y) + .5, 0, 1) * 255; if (v <= 0) continue;
      const j = i * 4, was = owner(i); if (v > tex[j + k]) tex[j + k] = v; if (255 - v < tex[j + 1 - k]) tex[j + 1 - k] = 255 - v; if (v > tex[j + 2]) tex[j + 2] = v;
      const now = owner(i); if (now !== was) { if (was >= 0) count[was]--; if (now >= 0) count[now]++; if (now === k) { won++; if (by && !by.mine[i]) { by.mine[i] = 1; by.area++; } } }
    }
    return won;
  }
  function splash(k, x, y, r, n = 6, by) { let won = paint(k, x, y, r, by); for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = r * (.75 + rnd() * .75); won += paint(k, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.16 + rnd() * .24), by); } return won; }
  // Painting pays into the wave.
  function credit(p, won) { if (!p || !won) return; const full = p.wave >= 100; p.wave = Math.min(100, p.wave + won * CELL * CELL * T.waveCharge * kit(p).load * (tw === 'surge' ? 3 : 1)); if (!full && p.wave >= 100) events.push({ k: 'ready', id: p.id }); }

  /* ---------- the players ---------- */
  // Everybody has their own place at home, in two columns, so they can find themselves.
  function start(p) { const L = P.filter((q) => q.team === p.team), n = Math.max(0, L.indexOf(p)), many = Math.max(L.length, 1), rows = Math.ceil(many / 2), gap = Math.min(13, (H - 14) / rows), one = many < 4, col = one ? 0 : n % 2, row = one ? n - (many - 1) / 2 : (n >> 1) - (rows - 1) / 2 + (col ? .5 : 0) - .25; p.x = p.team ? W - (one ? 10 : 6 + col * 9.5) : one ? 10 : 6 + col * 9.5; p.y = clamp(H / 2 + row * gap, R, H - R); p.vx = p.vy = 0; p.dir = p.team ? Math.PI : 0; p.hp = 100; p.ink = 100; p.dead = 0; p.safe = T.safeSeconds; p.big = 0; p.kx = p.ky = p.warp = 0; p.hop = null; p.kit = p.pick; }
  function add({ id, team, bot, kit: k = bot ? Math.floor(rnd() * KITS.length) : 0 }) { const p = { id, team, bot: !!bot, kit: k, pick: k, r: R, wave: 0, area: 0, mine: new Uint8Array(N), kills: 0, deaths: 0, hits: 0, cool: 0, rest: 9, in: { a: 0, m: 0, fire: false }, want: false, ai: { t: 0 } }; P.push(p); start(p); return p; }
  function remove(id) { const i = P.findIndex((p) => p.id === id); if (i >= 0) P.splice(i, 1); }
  people.forEach(add); P.forEach(start);
  const get = (id) => P.find((p) => p.id === id);
  // how = what got somebody when it wasn't the other team: a jeepney, a trapdoor.
  function splat(p, by, how) {
    p.hop = null; p.dead = T.backSeconds; p.deaths++; p.by = by ? by.id : ''; const k = by ? by.team : 1 - p.team; if (by) by.kills++;
    const won = splash(k, p.x, p.y, T.splatSize, 14, by); credit(by, won); events.push({ k: 'splat', id: p.id, by: p.by, team: k, x: p.x, y: p.y, how });
    if (P.filter((q) => q.team === p.team).length > 1 && P.every((q) => q.team !== p.team || q.dead > 0)) events.push({ k: 'wipe', team: k });
  }
  function hurt(p, n, by) { if (p.dead > 0 || p.safe > 0 || p.hop) return; p.hp -= (p.big > 0 ? n * .4 : n) * (tw === 'glass' ? 9 : 1); p.rest = 0; p.hits++; if (p.hp <= 0) splat(p, by); else events.push({ k: 'hit', id: p.id, by: by.id, team: by.team, x: p.x, y: p.y }); }
  function clear(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 1.5); for (let i = 1; i < n; i++) if (inWall(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .5)) return false; return true; }
  // A thumb isn't precise, so a shot bends toward somebody who's nearly in line.
  function aim(p) {
    const K = kit(p); let best = p.dir, off = K.aimHelp; P.forEach((q) => {
      if (q.team === p.team || q.dead > 0 || q.hop) return; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > K.range * 1.1) return;
      const lead = d / K.shotSpeed, a = Math.atan2(q.y + q.vy * lead - p.y, q.x + q.vx * lead - p.x), o = Math.abs(turnTo(p.dir, a)); if (o < off && clear(p.x, p.y, q.x, q.y)) { off = o; best = a; }
    }); return best;
  }
  // Only the running, the walls and the edge. A phone does this for its own player right away, without waiting for the referee (tide-mirror.js).
  function run(p, dt, on, firing) {
    // In the air: nothing on the floor matters until you land.
    if (p.hop) { const h = p.hop, k = h.t = Math.min(1, h.t + dt / h.s); p.x = h.x + (h.tx - h.x) * k; p.y = h.y + (h.ty - h.y) * k; p.vx = (h.tx - h.x) / h.s; p.vy = (h.ty - h.y) / h.s; p.dir = Math.atan2(p.vy, p.vx); if (k >= 1) { p.hop = null; p.landed = true; } return; }
    const n = now(), ice = tw === 'ice' || zone('ice', p.x, p.y), c = p.in, mine = on === p.team, theirs = on === 1 - p.team;
    const v = T.speed * kit(p).run * c.m * (wet(p.x, p.y) ? .6 : 1) * (zone('mud', p.x, p.y) ? .5 : 1) * (mine ? T.fast : theirs && !p.big ? T.slow : 1) * (firing ? .8 : 1), grip = 1 - Math.exp(-dt * (ice ? T.iceGrip : M.float ? M.float : c.m > .05 ? T.grip : T.stop));
    p.vx += (Math.cos(c.a) * v - p.vx) * grip; p.vy += (Math.sin(c.a) * v - p.vy) * grip;
    if (c.m > .12) p.dir += turnTo(p.dir, c.a) * (1 - Math.exp(-dt * 30));
    p.x += p.vx * dt; p.y += p.vy * dt; n.belts.forEach((b) => { if (within(b, p.x, p.y)) { p.x += b[4] * dt; p.y += b[5] * dt; } });
    // What the place does to you: wind, a spinning floor, a pull, and a knock that wears off.
    p.x += n.wind[0] * dt; p.y += n.wind[1] * dt; const heavy = p.big > 0 ? .4 : 1;
    nature.discs.forEach(([x, y, r, w]) => { const dx = p.x - x, dy = p.y - y; if (dx * dx + dy * dy < r * r) { const a = w * dt, c = Math.cos(a), q = Math.sin(a); p.x = x + dx * c - dy * q; p.y = y + dx * q + dy * c; p.dir += a; } });
    nature.pulls.forEach(([x, y, r, inward, around]) => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d > r) return; const f = Math.min(1, (r - d) / r * 1.6) * dt * heavy; p.x += (-dx * inward - dy * around) / d * f; p.y += (-dy * inward + dx * around) / d * f; });
    const knock = (x, y, v, by) => { p.kx = x * v * heavy; p.ky = y * v * heavy; p.knocked = by; }; // by = what it was, for the ears (tide-ears.js)
    n.blows.forEach((b) => { if (!b.on) return; const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < b.r) knock(dx / d, dy / d, 80, 'blow'); });
    p.x += (p.kx || 0) * dt; p.y += (p.ky || 0) * dt; const worn = Math.exp(-dt * 5); p.kx = (p.kx || 0) * worn; p.ky = (p.ky || 0) * worn;
    posts.forEach(([x, y, r, still]) => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || .01, o = r + p.r - d; if (o <= 0) return; p.x += dx / d * o; p.y += dy / d * o; const into = Math.min(0, (p.vx * dx + p.vy * dy) / d); p.vx -= dx / d * into; p.vy -= dy / d * into; if (!still) knock(dx / d, dy / d, 62, 'post'); });
    n.bodies.forEach((b) => { if (b.does !== 'push') return; const [x, y, d] = fromBody(p.x, p.y, b); if (d >= p.r) return; p.x += x * (p.r - d); p.y += y * (p.r - d); knock(x, y, b.k === 'puck' ? 48 : 60, b.k); });
    n.arms.forEach((a) => { const [x, y, d] = fromBox(p.x, p.y, ...a); if (d >= p.r) return; p.x += x * (p.r - d); p.y += y * (p.r - d); const into = Math.min(0, p.vx * x + p.vy * y); p.vx -= x * into; p.vy -= y * into; });
    [walls, pools, n.hard].forEach((L) => L.forEach(([a, b, w, h]) => {
      const qx = clamp(p.x, a, a + w), qy = clamp(p.y, b, b + h); let dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy); if (d >= p.r) return;
      if (!d) { const L = [[p.x - a, -1, 0], [a + w - p.x, 1, 0], [p.y - b, 0, -1], [b + h - p.y, 0, 1]].sort((m, n) => m[0] - n[0])[0]; dx = L[1]; dy = L[2]; d = 1; p.x += dx * L[0]; p.y += dy * L[0]; p.x += dx * p.r; p.y += dy * p.r; } else { dx /= d; dy /= d; p.x = qx + dx * p.r; p.y = qy + dy * p.r; }
      const into = p.vx * dx + p.vy * dy; if (into < 0) { const bounce = ice ? 1.6 : 1; p.vx -= dx * into * bounce; p.vy -= dy * into * bounce; }
    }));
    p.x = clamp(p.x, p.r, W - p.r); p.y = clamp(p.y, p.r, H - p.r);
    // Through a door, or off a jump pad.
    p.warp = Math.max(0, (p.warp || 0) - dt); if (!p.warp) nature.doors.forEach(([a, b, c, d]) => [[a, b, c, d], [c, d, a, b]].forEach(([x, y, tx, ty]) => { if (p.warp || Math.hypot(p.x - x, p.y - y) > DOOR) return; p.warp = 1.2; p.x = tx + (p.x - x) * .3; p.y = ty + (p.y - y) * .3; p.kx = Math.cos(p.dir) * 26; p.ky = Math.sin(p.dir) * 26; }));
    nature.pads.forEach(([x, y, tx, ty]) => { if (!p.hop && Math.hypot(p.x - x, p.y - y) < PAD) { p.hop = { x: p.x, y: p.y, tx, ty, t: 0, s: Math.hypot(tx - x, ty - y) / 40 }; p.kx = p.ky = 0; } });
  }
  // What one shot throws. A phone uses it too, for the shots it only shows.
  function launch(p, a) {
    const K = kit(p), L = []; p.cool = K.shotEvery;
    for (let i = 0; i < K.fan; i++) { const b = a + (K.fan > 1 ? (i / (K.fan - 1) - .5) * K.spread : 0) + (rnd() - .5) * K.loose, c = Math.cos(b), s = Math.sin(b), far = K.range * (K.line ? 1 : .88 + rnd() * .24); L.push({ x: p.x + c * p.r * 1.3, y: p.y + s * p.r * 1.3, vx: c * K.shotSpeed, vy: s * K.shotSpeed, v: K.shotSpeed, far, all: far, drip: 1 + rnd() * 3, line: K.line, hurt: K.shotHurt, boom: K.boom, near: K.near, kit: p.kit, team: p.team, by: p }); }
    return L;
  }
  function move(p, dt) {
    p.safe = Math.max(0, p.safe - dt); p.big = Math.max(0, p.big - dt); p.cool -= dt; p.rest += dt; p.aim = null;
    const c = p.in, on = under(p.x, p.y), mine = on === p.team, theirs = on === 1 - p.team, K = kit(p), firing = c.fire && p.ink >= K.shotInk; run(p, dt, on, firing); if (p.hop) return; if (p.landed) { p.landed = false; credit(p, splash(p.team, p.x, p.y, 4.5, 7, p)); events.push({ k: 'plop', team: p.team, x: p.x, y: p.y, big: 4 }); }
    if (zone('zap', p.x, p.y)) { const full = p.wave >= 100; p.wave = Math.min(100, p.wave + dt * 24); if (!full && p.wave >= 100) events.push({ k: 'ready', id: p.id }); }
    if (p.safe <= 0) for (const b of now().bodies) if (b.does === 'splat' && fromBody(p.x, p.y, b)[2] < p.r * .7) { splat(p, null, b.k); return; }
    for (const g of now().traps) if (g[4] > .55 && within(g, p.x, p.y)) { splat(p, null, 'trap'); return; }
    // What's under the brush.
    if (Math.hypot(p.vx, p.vy) > 2) credit(p, paint(p.team, p.x, p.y, p.r * wide(p), p));
    p.ink = Math.min(100, p.ink + dt * (firing ? 0 : mine ? T.refillHome : T.refill)); if (p.rest > 1.6 && !theirs) p.hp = Math.min(100, p.hp + dt * 45);
    if (firing) p.aim = aim(p);
    if (firing && p.cool <= 0) { p.ink -= K.shotInk; p.shot = t; p.safe = Math.min(p.safe, 1); shots.push(...launch(p, p.aim)); events.push({ k: 'shot', id: p.id, team: p.team }); }
    if (p.want) { p.want = false; if (p.wave >= 100) { p.wave = 0; const a = aim(p); waves.push({ x: p.x, y: p.y, a, gone: 0, team: p.team, by: p, hit: new Set() }); p.safe = Math.max(p.safe, .5); events.push({ k: 'wave', id: p.id, team: p.team, x: p.x, y: p.y, a }); } }
  }
  const wide = (p) => (p.big > 0 ? 2.3 : Math.min(2.6, kit(p).trail * (giant ? 2 : 1)));
  function shove() {
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const p = P[i], q = P[j]; if (p.dead > 0 || q.dead > 0 || p.hop || q.hop) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, o = p.r + q.r - d; if (o <= 0) continue;
      // The giant brush rolls right over people.
      if (p.team !== q.team && (p.big > 0) !== (q.big > 0)) { const [a, b] = p.big > 0 ? [p, q] : [q, p]; if (!b.safe) splat(b, a); continue; }
      const k = (p.team === q.team ? .12 : .5) * o / d; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k;
    }
  }
  // One step of a shot. The wind takes it along, doors take it through, and in some places it bounces. True when it has hit something. A phone uses it too.
  function glide(s, dt) {
    const g = now().wind; s.x += (s.vx + g[0] * 1.6) * dt; s.y += (s.vy + g[1] * 1.6) * dt; s.far -= s.v * dt;
    if (!s.warp) nature.doors.forEach(([a, b, c, d]) => [[a, b, c, d], [c, d, a, b]].forEach(([x, y, tx, ty]) => { if (!s.warp && Math.hypot(s.x - x, s.y - y) < DOOR) { s.warp = true; s.x += tx - x; s.y += ty - y; } }));
    const hit = (x, y) => x < 0 || y < 0 || x > W || y > H || inWall(x, y, .4); if (!hit(s.x, s.y)) return false; if ((s.hops = (s.hops || 0) + 1) > (M.bounce || 0)) return true;
    const x = s.x - s.vx * dt, y = s.y - s.vy * dt, a = hit(s.x, y), b = hit(x, s.y); if (a || !b) s.vx = -s.vx; if (b || !a) s.vy = -s.vy; s.x = x; s.y = y; return false;
  }
  function fly(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; let end = glide(s, dt) || s.far <= 0; s.drip -= s.v * dt;
      if (s.drip <= 0) { s.drip = s.line || 2.6 + rnd() * 2; credit(s.by, paint(s.team, s.x, s.y, s.line ? 1.15 : .9 + rnd() * .5, s.by)); }
      const q = P.find((x) => x.team !== s.team && !(x.dead > 0) && !x.hop && Math.hypot(x.x - s.x, x.y - s.y) < x.r + .8); if (q) { end = true; hurt(q, s.hurt, s.by); }
      if (end) { if (s.boom) events.push({ k: 'plop', team: s.team, x: s.x, y: s.y, big: s.boom }); if (s.near) P.forEach((o) => { if (o !== q && o.team !== s.team && Math.hypot(o.x - s.x, o.y - s.y) < s.boom + o.r) hurt(o, s.near, s.by); }); credit(s.by, splash(s.team, s.x, s.y, s.boom || 1.9, s.boom ? 8 : 3, s.by)); shots.splice(i, 1); }
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i], d = T.waveSpeed * dt, c = Math.cos(w.a), s = Math.sin(w.a); w.gone += d; w.x += c * d; w.y += s * d;
      for (let o = -T.waveWide; o <= T.waveWide; o += 2) { const b = -Math.abs(o) * .35; paint(w.team, w.x + c * b - s * o, w.y + s * b + c * o, 2.2, w.by); }
      P.forEach((q) => { if (q.team === w.team || q.dead > 0 || q.safe > 0 || q.hop || w.hit.has(q)) return; const dx = q.x - w.x, dy = q.y - w.y, along = dx * c + dy * s, side = Math.abs(dy * c - dx * s); if (along < q.r + 1.5 && along > -6 && side < T.waveWide + q.r * .7) { w.hit.add(q); splat(q, w.by); } });
      if (w.gone > T.waveFar || w.x < -9 || w.x > W + 9 || w.y < -9 || w.y > H + 9) waves.splice(i, 1);
    }
  }

  /* ---------- closing somebody in ---------- */
  // A patch with one color all around it goes over to that color. Bare floor right away; the other team's paint after a moment, and not while one of them is in it.
  const seen = new Int32Array(N), age = [new Uint8Array(N), new Uint8Array(N)], stack = new Int32Array(N); let mark = 0;
  function enclosed(k) {
    mark++; const old = age[k];
    for (let s = 0; s < N; s++) {
      if (seen[s] === mark || solid[s] || owner(s) === k) { if (owner(s) === k) old[s] = 0; continue; }
      let n = 0, top = 0, edge = false, theirs = 0, ripe = 255; stack[top++] = s; seen[s] = mark; const cells = [];
      while (top) {
        const i = stack[--top], x = i % CW, y = (i / CW) | 0; n++; if (!edge) cells.push(i); if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1 || home[i] === 1 - k) edge = true; if (owner(i) === 1 - k) { theirs++; ripe = Math.min(ripe, old[i]); }
        if (x > 0) near(i - 1); if (x < CW - 1) near(i + 1); if (y > 0) near(i - CW); if (y < CH - 1) near(i + CW);
      }
      function near(j) { if (seen[j] !== mark && !solid[j] && owner(j) !== k) { seen[j] = mark; stack[top++] = j; } }
      if (edge || n > open * T.mostClosedIn) { cells.forEach((i) => { old[i] = 0; }); continue; }
      const inside = new Set(cells); if (P.some((p) => p.team !== k && !(p.dead > 0) && inside.has(clamp(Math.floor(p.y / CELL), 0, CH - 1) * CW + clamp(Math.floor(p.x / CELL), 0, CW - 1)))) { cells.forEach((i) => { old[i] = 0; }); continue; }
      if (theirs > n * .4 && ripe < 5) { cells.forEach((i) => { old[i]++; }); continue; }
      let sx = 0, sy = 0; cells.forEach((i) => { const j = i * 4, was = owner(i); tex[j + k] = 255; tex[j + 1 - k] = 0; tex[j + 2] = 255; if (was >= 0) count[was]--; count[k]++; old[i] = 0; sx += i % CW; sy += (i / CW) | 0; });
      if (n > 160) events.push({ k: 'flip', team: k, n: n / open, x: (sx / n + .5) * CELL, y: (sy / n + .5) * CELL });
    }
  }

  /* ---------- the giant brush, up for grabs ---------- */
  const free = (x, y) => !touches(walls, x, y, 4.5) && !touches(pools, x, y, 4.5) && !posts.some((q) => Math.hypot(x - q[0], y - q[1]) < q[2] + 4.5) && !nature.traps.some((g) => touches([g], x, y, 3)), falls = M.gifts || T.dropAt;
  function drops_(dt, left) {
    if (nextDrop < falls.length && left <= falls[nextDrop]) { nextDrop++; const L = [.5, .25, .75, .12, .88, .37, .63].map((k) => [W / 2, H * k]).filter(([x, y]) => free(x, y)); const [x, y] = L[Math.floor(rnd() * L.length)] || [W / 2, H / 2]; if (!drops.length) { drops.push({ x, y, wait: 3 }); events.push({ k: 'drop', x, y }); } }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.wait > 0) { d.wait -= dt; continue; } const p = P.find((q) => !(q.dead > 0) && !q.hop && Math.hypot(q.x - d.x, q.y - d.y) < q.r + 2.6); if (p) { p.big = T.bigSeconds; p.hp = 100; drops.splice(i, 1); events.push({ k: 'big', id: p.id, team: p.team }); } }
  }

  /* ---------- the computer's players ---------- */
  function think(p, dt) {
    const m = p.ai, c = p.in; m.t -= dt; const foe = P.filter((q) => q.team !== p.team && !(q.dead > 0) && !q.safe).map((q) => [Math.hypot(q.x - p.x, q.y - p.y), q]).sort((a, b) => a[0] - b[0])[0];
    if (m.t <= 0) {
      m.t = (.5 + rnd() * .6) * (skill.slow || 1); m.brave = rnd() < skill.brave; let best = -1e9; const crate = drops[0];
      for (let i = 0; i < 16; i++) {
        const near = ring.length && i % 2, a = rnd() * TAU, o = rnd() * RING[2], x = near ? RING[0] + Math.cos(a) * o : 4 + rnd() * (W - 8), y = near ? RING[1] + Math.sin(a) * o : 4 + rnd() * (H - 8); if (wary(x, y, R) || wet(x, y)) continue; const d = Math.hypot(x - p.x, y - p.y); let s = -d * .055 + rnd() * .8 + (near ? (holder === p.team ? .8 : 2.6) : 0);
        for (let j = 0; j < 9; j++) { const o = under(x + (j % 3 - 1) * 4, y + ((j / 3 | 0) - 1) * 4); s += o === p.team ? 0 : o < 0 ? .55 : .62; }
        P.forEach((q) => { if (q !== p && q.team === p.team && q.ai.x && Math.hypot(q.ai.x - x, q.ai.y - y) < 14) s -= 1.1; }); if (s > best) { best = s; m.x = x; m.y = y; }
      }
      if (crate && Math.hypot(crate.x - p.x, crate.y - p.y) < 60 && rnd() < .5) { m.x = crate.x; m.y = crate.y; }
      if (m.px !== undefined && Math.hypot(p.x - m.px, p.y - m.py) < 1.2) { m.x = clamp(p.x + (rnd() - .5) * 50, 4, W - 4); m.y = clamp(p.y + (rnd() - .5) * 50, 4, H - 4); } m.px = p.x; m.py = p.y;
    }
    if (m.x === undefined) return; let a = Math.atan2(m.y - p.y, m.x - p.x); c.fire = false; const reach = Math.max(kit(p).range, 18) * .95;
    if (foe && foe[0] < reach && m.brave && p.ink > kit(p).shotInk && clear(p.x, p.y, foe[1].x, foe[1].y)) { a = Math.atan2(foe[1].y - p.y, foe[1].x - p.x) + (foe[0] < 9 ? 1.1 : .3) * (m.side = m.side || (rnd() < .5 ? 1 : -1)); c.fire = Math.abs(turnTo(p.dir, Math.atan2(foe[1].y - p.y, foe[1].x - p.x))) < .6; if (rnd() < dt) m.side = -m.side; } else if (p.ink > 70 && skill.brave > .5 && under(p.x + Math.cos(p.dir) * 12, p.y + Math.sin(p.dir) * 12) !== p.team && rnd() < .7) c.fire = true;
    for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4]) { const x = p.x + Math.cos(a + o) * 6, y = p.y + Math.sin(a + o) * 6; if (!wary(x, y, R * .9) && x > 1 && y > 1 && x < W - 1 && y < H - 1) { a += o; break; } }
    c.a += turnTo(c.a, a) * Math.min(1, dt * 8); c.m = skill.speed; if (p.wave >= 100 && foe && (foe[0] < 30 || rnd() < dt * .3)) { if (Math.abs(turnTo(p.dir, Math.atan2(foe[1].y - p.y, foe[1].x - p.x))) < .5) p.want = true; }
  }

  /* ---------- the sea, and the ring ---------- */
  // The same on the leader's device and on every phone, so nobody has to send it.
  // lead = this is the real battle, so what bursts out of a fountain is paint.
  function place(lead) {
    const n = clock(), q = nature.cue(n), id = q ? q.id : null; if (id !== cueNo) { cueNo = id; if (q) events.push({ k: 'tide', say: q.say }); }
    nature.founts.forEach((f, i) => { const b = nature.burst(f, n); if (b < 0 || burstNo[i] === b) return; burstNo[i] = b; const c = [0, 0]; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const o = under(f[0] + x, f[1] + y); if (o >= 0) c[o]++; } const k = c[0] > c[1] ? 0 : c[1] > c[0] ? 1 : -1; events.push({ k: 'spout', x: f[0], y: f[1], r: f[2], team: k }); if (lead && k >= 0) splash(k, f[0], f[1], f[2], 16); });
    if (!ring.length) return; const c = [0, 0]; for (const i of ring) { const o = owner(i); if (o >= 0) c[o]++; } const k = c[0] > ring.length * .55 ? 0 : c[1] > ring.length * .55 ? 1 : -1; if (k !== holder) { holder = k; events.push({ k: 'hold', team: k }); }
  }
  // Under water nothing stays painted, and neither does it under a rain cloud or a snowball.
  function bare(i) { if (solid[i] || home[i] >= 0) return; const o = owner(i); if (o >= 0) count[o]--; const j = i * 4; tex[j] = tex[j + 1] = 0; }
  function rinse() {
    const f = nature.flood(t); if (f > 0) { if (nature.how === 'middle') { const n = Math.floor(f / CELL); for (let x = CW / 2 - n; x < CW / 2 + n; x++) for (let y = 0; y < CH; y++) bare(y * CW + x); } else { const rows = Math.min(CH / 2, Math.floor(f / CELL)); for (let y = 0; y < rows; y++) for (const r of [y, CH - 1 - y]) for (let x = 0; x < CW; x++) bare(r * CW + x); } }
    now().bodies.forEach((b) => { if (!b.wash) return; const r = b.r * .92; for (let y = Math.max(0, Math.floor((b.y - r) / CELL)); y <= Math.min(CH - 1, (b.y + r) / CELL); y++) for (let x = Math.max(0, Math.floor((b.x - r) / CELL)); x <= Math.min(CW - 1, (b.x + r) / CELL); x++) if (Math.hypot((x + .5) * CELL - b.x, (y + .5) * CELL - b.y) < r) bare(y * CW + x); });
  }
  // Paint that dries up from its edges, or grows out of them.
  function creep() {
    for (let k = 0; k < N * .16; k++) {
      const i = Math.floor(rnd() * N), x = i % CW, y = (i / CW) | 0; if (solid[i] || home[i] >= 0 || x < 1 || y < 1 || x > CW - 2 || y > CH - 2) continue; const o = owner(i), L = [i - 1, i + 1, i - CW, i + CW];
      if (M.dry > 0) { if (o >= 0 && tex[i * 4 + 2] < 60 && (rnd() < .004 || L.some((j) => !solid[j] && owner(j) < 0))) bare(i); } else if (o < 0) { const j = L[Math.floor(rnd() * 4)], c = solid[j] ? -1 : owner(j); if (c >= 0) { tex[i * 4 + c] = 255; tex[i * 4 + 1 - c] = 0; count[c]++; } }
    }
  }

  /* ---------- a step ---------- */
  // left = seconds to go in the round.
  function step(dt, left = 99) {
    t += dt; drops_(dt, left);
    P.forEach((p) => { if (p.dead > 0) { p.dead -= dt; p.want = false; if (p.dead <= 0) { start(p); events.push({ k: 'back', id: p.id, team: p.team }); } return; } if (p.bot || p.away) think(p, dt); move(p, dt); });
    shove(); fly(dt); wash += dt; if (wash > .1) { wash = 0; rinse(); place(true); } if (M.dry && (dryAt += dt) > .3) { dryAt = 0; creep(); } if (holder >= 0) held[holder] = Math.min(T.holdSeconds, held[holder] + dt); scan += dt; if (scan > .25) { scan -= .25; enclosed(mark % 2); }
    fade += dt; if (fade > 1 / 15) { fade -= 1 / 15; for (let i = 2; i < tex.length; i += 4) if (tex[i]) tex[i] = tex[i] > 9 ? tex[i] - 9 : 0; } // paint dries
  }
  // The whole battle as plain text, for a page that's reloaded while the game is paused. Loading it into a new battle of the same round carries on right there. Runs = the same thing so many times in a row.
  const runs = (n, f) => { const L = []; let was = null, c = 0; for (let i = 0; i < n; i++) { const v = f(i); if (v === was) c++; else { if (c) L.push(was, c); was = v; c = 1; } } L.push(was, c); return L; }, unrun = (L, f) => { let i = 0; for (let j = 0; j < L.length; j += 2) for (let c = 0; c < L[j + 1]; c++) f(i++, L[j]); };
  const no = (p) => P.indexOf(p), save = () => JSON.parse(JSON.stringify({ t, fade, wash, scan, dryAt, holder, nextDrop, cueNo, burstNo, held, drops, tex: runs(N, owner), P: P.map((p) => Object.assign({}, p, { mine: runs(N, (i) => p.mine[i]), ai: null, in: null })), shots: shots.map((s) => Object.assign({}, s, { by: no(s.by) })), waves: waves.map((w) => Object.assign({}, w, { by: no(w.by), hit: [...w.hit].map(no) })) }));
  function load(v) {
    ({ t, fade, wash, scan, dryAt, holder, nextDrop, cueNo } = v); Object.assign(burstNo, v.burstNo); held[0] = v.held[0]; held[1] = v.held[1]; const fill = (L, M1) => { L.length = 0; L.push(...M1); }; fill(drops, v.drops); count[0] = count[1] = 0;
    unrun(v.tex, (i, o) => { if (solid[i]) return; const j = i * 4; tex[j] = o === 0 ? 255 : 0; tex[j + 1] = o === 1 ? 255 : 0; tex[j + 2] = 0; if (o >= 0) count[o]++; });
    fill(P, v.P.map((p) => { const mine = new Uint8Array(N); unrun(p.mine, (i, o) => { mine[i] = o; }); return Object.assign(p, { mine, ai: { t: 0 }, in: { a: 0, m: 0, fire: false }, want: false }); }));
    fill(shots, v.shots.map((s) => Object.assign(s, { by: P[s.by] }))); fill(waves, v.waves.map((w) => Object.assign(w, { by: P[w.by], hit: new Set(w.hit.map((i) => P[i])) }))); events = [];
  }
  const zapped = (p) => zone('zap', p.x, p.y);
  const share = () => (ring.length ? held.map((s) => s / T.holdSeconds) : [count[0] / open, count[1] / open]);
  return { tex, solid, walls, pools, nature, now, clock: () => clock(), movers, noGo, glide, place, goal, flood: () => nature.flood(clock()), setClock(f) { clock = f; }, get holder() { return holder; }, done: () => ring.length > 0 && held.some((s) => s >= T.holdSeconds), news: () => { const e = events; events = []; return e; }, run, aim, launch, kit, wide, under, inWall, owner, P, shots, waves, drops, R, get, add, remove, step, save, load, share, zapped, map, tw, take: () => { const e = events; events = []; return e; }, paint, get t() { return t; }, open, count };
}
