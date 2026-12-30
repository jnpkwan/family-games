// One round of Movers in one house: who is where, who's holding what, and what's in the truck already. No page and no network in here, so it runs in Node too.
// The device that hosts steps it 60 times a second. Phones only send their stick and button.
import { HOUSES, STUFF, VERBS, sizeFor, roomOf, INSIDE, needOf, stock, beltsOf, chutesOf } from './movers-rules.js';
import { straight } from './simmer-sim.js';
import { think, advise, plan } from './movers-crew.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, V = Object.fromEntries(VERBS.map((v, i) => [v, i]));
export const R = .28, TH = .09; // how wide a mover is, and half of how thick a wall is, in tiles
export const LOOSE = 0, HELD = 1, AIR = 2, IN = 3, ATTIC = 4, FALL = 5; // where a thing can be
// The button forgives. A tap a little early still counts (EARLY), the second half of a double tap doesn't (TWICE), and only holding it (HOLD) throws. After AIM seconds it's thrown anyway.
const EARLY = .35, TWICE = .28, HOLD = .32, AIM = 1.2, HEFT = { 1: .9, 2: .52, 3: .44 }, FLY = 9, FAR = 6;

/* ---------- the house ---------- */
// Both the race and the drawing start from this: the walls with their windows, the doors, the truck, the street, the belts, the chute.
export function layout(h, size) {
  const K = HOUSES[h], M = K.maps[size], rows = M.rows, w = rows[0].length, hh = rows.length, at = (x, y) => (rows[y] || '')[x] || '', holes = {}, walls = [], block = {};
  [['door', M.doors], ['win', M.windows], ['a', M.a], ['b', M.b]].forEach(([k, t]) => String(t || '').split(' ').filter(Boolean).forEach((q) => { holes[q] = k; }));
  const wall = (x, y, s, p, q) => {
    const kind = holes[`${x},${y}${s}`] || (INSIDE(p) || INSIDE(q) ? 'wall' : 'fence'), v = s === '>', o = { i: walls.length, x, y, v, kind, out: !INSIDE(p) || !INSIDE(q), x0: v ? x + .5 - TH : x - .5, x1: v ? x + .5 + TH : x + .5, y0: v ? y - .5 : y + .5 - TH, y1: v ? y + .5 : y + .5 + TH };
    walls.push(o); if (kind !== 'door') block[`${x},${y}${s}`] = o;
  };
  for (let y = -1; y < hh; y++) for (let x = -1; x < w; x++) { const p = at(x, y), r = at(x + 1, y), b = at(x, y + 1); if (y >= 0 && p !== r && (roomOf(p) || roomOf(r))) wall(x, y, '>', p, r); if (x >= 0 && p !== b && (roomOf(p) || roomOf(b))) wall(x, y, 'v', p, b); }
  const T = []; rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'T') T.push([x, y]); })); const xs = T.map((c) => c[0]), ys = T.map((c) => c[1]);
  const belts = beltsOf(M), out = {}; belts.forEach(([x, y, d]) => { out[`${x},${y}`] = d === 'v' ? 1 : -1; }); const road = rows.map((r, y) => [r, y]).filter(([r]) => /^=+$/.test(r)).map(([, y]) => y);
  return { h, size, K, rows, at, w, h1: hh, walls, block, truck: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs) + 1, h: Math.max(...ys) - Math.min(...ys) + 1 }, belts, beltAt: (x, y) => out[`${Math.round(x)},${Math.round(y)}`] || 0, chutes: chutesOf(M), road, wet: (x, y) => at(Math.round(x), Math.round(y)) === '~' };
}
// What's in the way right now: the walls, a door that's shut, and the truck, which can move. tx = how far the truck has moved, a and b = whether those doors are shut.
export function makeGround(M) {
  const grid = {}, base = M.walls.filter((q) => q.kind !== 'door' && q.kind !== 'a' && q.kind !== 'b'), gates = { a: M.walls.filter((q) => q.kind === 'a'), b: M.walls.filter((q) => q.kind === 'b') }, G = { M, tx: 0, a: false, b: false, truck: null };
  const about = (x, y) => { const k = `${x},${y}`; return grid[k] || (grid[k] = base.filter((q) => q.x1 > x - 1.6 && q.x0 < x + 1.6 && q.y1 > y - 1.6 && q.y0 < y + 1.6)); };
  G.set = (tx, a, b) => { if (G.truck && tx === G.tx && a === G.a && b === G.b) return; G.tx = tx; G.a = a; G.b = b; G.truck = { x0: M.truck.x + tx - .5, x1: M.truck.x + tx + M.truck.w - .5, y0: M.truck.y - .5, y1: M.truck.y + M.truck.h - .5 }; G.more = [G.truck].concat(a ? gates.a : [], b ? gates.b : []); };
  G.near = (x, y) => about(Math.round(x), Math.round(y)); G.gates = gates; G.set(0, false, false);
  const one = (p, r, q) => { const qx = clamp(p.x, q.x0, q.x1), qy = clamp(p.y, q.y0, q.y1), dx = p.x - qx, dy = p.y - qy, d = dx * dx + dy * dy; if (d >= r * r) return false; if (d > 1e-9) { const e = Math.sqrt(d); p.x = qx + dx / e * r; p.y = qy + dy / e * r; return true; } const L = [[p.x - q.x0, -1, 0], [q.x1 - p.x, 1, 0], [p.y - q.y0, 0, -1], [q.y1 - p.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += L[1] * (L[0] + r); p.y += L[2] * (L[0] + r); return true; };
  // Out of everything solid. Tells whether something was in the way.
  G.shove = (p, r) => { let hit = false; for (const q of G.near(p.x, p.y)) if (one(p, r, q)) hit = true; for (const q of G.more) if (one(p, r, q)) hit = true; const x = clamp(p.x, r - .5, M.w - .5 - r), y = clamp(p.y, r - .5, M.h1 - .5 - r); if (x !== p.x || y !== p.y) hit = true; p.x = x; p.y = y; return hit; };
  const over = (x, y, r, q) => { const dx = x - clamp(x, q.x0, q.x1), dy = y - clamp(y, q.y0, q.y1); return dx * dx + dy * dy < r * r; };
  G.hits = (x, y, r) => { if (x < r - .5 || y < r - .5 || x > M.w - .5 - r || y > M.h1 - .5 - r) return true; for (const q of G.near(x, y)) if (over(x, y, r, q)) return true; for (const q of G.more) if (over(x, y, r, q)) return true; return false; };
  // Heading for a doorway but a little beside it: slide over instead of catching on the wall.
  G.ease = (p, a, r, step) => {
    const ux = Math.cos(a), uy = Math.sin(a), q = r * .92; if (!G.hits(p.x + ux * .2, p.y + uy * .2, q)) return;
    for (let s = .1; s < .85; s += .125) for (const d of [1, -1]) { const x = p.x - uy * s * d, y = p.y + ux * s * d; if (!G.hits(x, y, q * .95) && !G.hits(x + ux * .3, y + uy * .3, q) && !G.hits(x + ux * .55, y + uy * .55, q)) { const m = Math.min(s, step); p.x -= uy * m * d; p.y += ux * m * d; return; } }
  };
  return G;
}
// Walking, the same sum on the host and on the phone that's steering, so a phone can move its own mover at once and be right.
export function walk(p, c, dt, { G, speed, push, belt }) {
  const way = straight(c.a), m = c.m > .12 ? c.m : 0, M = G.M, wet = M.wet(p.x, p.y), v = speed * m * (wet ? .72 : 1), grip = m ? Math.min(1, dt * 45) : 1; // let go and it stops, there and then
  p.vx += (Math.cos(way) * v - p.vx) * grip; p.vy += (Math.sin(way) * v - p.vy) * grip; if (m) p.dir += turnTo(p.dir, way) * Math.min(1, dt * 26);
  p.x += (p.vx + (wet ? push : 0)) * dt; p.y += (p.vy + M.beltAt(p.x, p.y) * 1.7 * (belt === undefined ? 1 : belt)) * dt; if (m) G.ease(p, way, R, Math.max(3.4, v * .83) * dt); G.shove(p, R);
}
// Which way the flood pushes, and how hard. It turns around every now and then.
export const current = (t) => Math.sin(t * .42) * 1.7;

// crew = [{ id, bot }]. n = movers a side, for the size of the house and how much is in it. seed = what's in it and where: the same for both teams.
export function makeHouse({ team, crew, h, seed, T, n = 0, rnd = Math.random }) {
  const many = Math.max(n || crew.length, 1), size = sizeFor(many), M = layout(h, size), K = M.K, G = makeGround(M), P = [], I = [], glass = {}, ghosts = []; let events = [], t = 0, ride = null, nextRide = 5, lane = 0, packed = 0, planned = 0, atticAt = 3, slide = 0;
  const kit = { team, M, G, P, I, T, ghosts, glass, h, size, many, horn: 0, push: 0, rnd, best: 0, get t() { return t; }, get packed() { return packed; }, get left() { return I.length - packed; }, get total() { return I.length; }, get done() { return packed === I.length; }, get ride() { return ride; } };
  const say = (k, x, y, more) => events.push(Object.assign({ k, x, y }, more));
  stock({ h, size, seed, n: many, T }).forEach((s, i) => {
    const S = STUFF[s.k], c = S.long ? [-1, 1].map((q) => ({ x: s.x + Math.cos(s.a) * S.long / 2 * q, y: s.y + Math.sin(s.a) * S.long / 2 * q, vx: 0, vy: 0 })) : [{ x: s.x, y: s.y, vx: 0, vy: 0 }];
    const it = { i, k: s.k, S, w: needOf(s.k, T), heavy: S.w > 1, r: S.r, long: S.long, x: s.x, y: s.y, a: s.a, c, by: [], st: s.later ? ATTIC : LOOSE, z: 0, moved: 0 };
    if (S.run) { const Y = []; M.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'y') Y.push([x, y]); })); it.pen = [Math.min(...Y.map((q) => q[0])) - .1, Math.min(...Y.map((q) => q[1])) - .1, Math.max(...Y.map((q) => q[0])) + .1, Math.max(...Y.map((q) => q[1])) + .1]; it.ai = { a: rnd() * TAU, run: 0, rest: rnd() * 2, v: 0 }; } I.push(it);
  });
  for (let i = 0; i < (K.ghosts || [])[size]; i++) ghosts.push({ x: i ? M.w - 2 : 1, y: 1, got: null, rest: 6 + i * 5, s: 1 });

  /* ---------- the movers ---------- */
  const inTruck = (x, y, far) => { const q = G.truck; return Math.hypot(x - clamp(x, q.x0, q.x1), y - clamp(y, q.y0, q.y1)) < far; };
  function start(p) { const i = P.indexOf(p), w = Math.min(M.w - 2, 7), row = Math.floor(i / w), q = M.truck; p.x = M.w / 2 - .5 + ((i % w) - (Math.min(w, many - row * w) - 1) / 2) * 1.05; p.y = q.y - 1.1 - row * .8; if (K.go) p.x = M.w / 2 - .5 + ((i % w) - (Math.min(w, many - row * w) - 1) / 2) * 1.05; G.shove(p, R); }
  function add({ id, bot }) { const p = { id, bot: !!bot, x: 0, y: 0, vx: 0, vy: 0, dir: -Math.PI / 2, held: null, down: 0, in: { a: 0, m: 0, on: false }, press: 0, did: 0, n: { big: 0, small: 0, far: 0, glass: 0 }, verb: 0, aim: null, calm: 0, ai: { wait: rnd() } }; P.push(p); start(p); return p; }
  function remove(id) { const i = P.findIndex((p) => p.id === id); if (i < 0) return; const p = P[i]; if (p.held) let_go(p); P.splice(i, 1); }
  crew.forEach(add); kit.add = add; kit.remove = remove; kit.get = (id) => P.find((p) => p.id === id);

  /* ---------- holding things ---------- */
  // Where a thing is closest to somebody: how far, and how far along it (0 = one end, 1 = the other).
  const along = (it, p) => { if (!it.long) return [it.c[0].x, it.c[0].y, 0]; const [a, b] = it.c, dx = b.x - a.x, dy = b.y - a.y, u = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [a.x + dx * u, a.y + dy * u, u]; };
  const gapTo = (it, p) => { const [x, y] = along(it, p); return Math.hypot(p.x - x, p.y - y) - it.r - R; };
  const inside = (x, y) => INSIDE(M.at(Math.round(x), Math.round(y)));
  // In the flood big things float, and on a waxed floor they slide: one person less.
  const light = (it) => (M.wet(it.x, it.y) || (h === 'wax' && inside(it.x, it.y)) ? 1 : 0), needs = (it) => Math.max(1, it.w - (it.heavy ? light(it) : 0)), room = (it) => (it.heavy ? it.w + 2 : 1);
  const might = (it) => { const n = it.by.length, k = needs(it); return n >= k ? 1 : n === k - 1 ? T.drag : 0; };
  kit.needs = needs; kit.gapTo = gapTo; kit.room = room; kit.might = might; kit.inside = inside; kit.inTruck = inTruck;
  const wallBetween = (p, x, y) => { for (let i = 1; i < 6; i++) { const u = p.x + (x - p.x) * i / 6, v = p.y + (y - p.y) * i / 6; for (const q of G.near(u, v)) if (u > q.x0 - .02 && u < q.x1 + .02 && v > q.y0 - .02 && v < q.y1 + .02) return true; } return false; };
  function look(p) {
    let best = null, top = 1e9; for (const it of I) {
      if (it.st !== LOOSE && !(it.st === HELD && it.heavy)) continue; if (it.by.length >= room(it)) continue; if (Math.abs(it.x - p.x) > 2.2 || Math.abs(it.y - p.y) > 2.2) continue; const g = gapTo(it, p); if (g > .72) continue; const [x, y] = along(it, p); if (wallBetween(p, x, y)) continue;
      const v = Math.max(0, g) + Math.abs(turnTo(p.dir, Math.atan2(y - p.y, x - p.x))) * .16 - (it.by.length && it.by.length < needs(it) ? .3 : it.by.length ? -.3 : 0) - (p.tip && p.tip.it === it ? .15 : 0) - (it === p.aim ? .08 : 0); if (v < top) { top = v; best = it; }
    } return best;
  }
  kit.look = look;
  function grab(p, it) { if (p.held || (it.st !== LOOSE && it.st !== HELD) || it.by.length >= (it.heavy ? 9 : 1) || it.ghost) return; p.held = it; it.pen = null; p.got = t; p.calm = 0; it.by.push(p); it.st = HELD; it.moved = t; p.vx = p.vy = 0; say(it.S.run ? 'squawk' : 'grab', it.x, it.y, { id: p.id }); if (it.heavy && it.by.length === needs(it) && it.by.length > 1) say('ready', it.x, it.y); }
  function let_go(p, quiet) { const it = p.held; if (!it) return; p.held = null; p.toss = 0; it.by = it.by.filter((q) => q !== p); if (it.by.length) return; it.st = LOOSE; it.moved = t; if (!it.heavy) { const wax = h === 'wax' && inside(p.x, p.y), c = it.c[0]; c.x = p.x + Math.cos(p.dir) * .5; c.y = p.y + Math.sin(p.dir) * .5; if (wallBetween(p, c.x, c.y)) { c.x = p.x; c.y = p.y; } c.vx = p.vx * (wax ? .9 : .2); c.vy = p.vy * (wax ? .9 : .2); G.shove(c, it.r); it.x = c.x; it.y = c.y; } if (!quiet) say('put', it.x, it.y); }
  kit.grab = grab; kit.drop = let_go;
  // Into the truck. Everybody who carried it gets the credit.
  function load(it, who, far = 0) {
    if (it.st === IN) return; it.by.slice().forEach((p) => { p.held = null; p.toss = 0; p.vx = p.vy = 0; }); it.by = []; it.st = IN; it.slot = packed++; it.at = t; it.pen = null; kit.packedW = (kit.packedW || 0) + it.S.w; who.forEach((p) => { p.did += it.S.w; if (it.heavy) p.n.big++; else p.n.small++; if (far > p.n.far) p.n.far = far; }); kit.best = Math.max(kit.best, far);
    say('load', it.x, it.y, { n: I.length - packed, id: who[0] ? who[0].id : '', t: it.i }); if (packed === I.length) say('done', it.x, it.y);
  }

  /* ---------- the button ---------- */
  const animal = (it) => !!it.S.run;
  function verb(p) { p.aim = null; if (p.down > 0) return (p.verb = 0); if (p.held) return (p.verb = p.held.heavy ? V['Let go'] : V['Put down']); const it = look(p); if (!it) return (p.verb = 0); p.aim = it; return (p.verb = animal(it) ? V.Catch : V.Grab); }
  // A tap waits a moment for something to hold, so tapping just before you're there still works. With something small in your hands a tap puts it down and holding the button throws it.
  function finger(p, dt) {
    p.rest = Math.max(0, (p.rest || 0) - dt);
    if (p.press > 0) { p.press = 0; p.calm = 0; if (!p.rest && !(p.down > 0)) { if (!p.held) p.want = EARLY; else if (p.held.heavy) { let_go(p); p.rest = TWICE; } else p.toss = .001; } }
    if (p.want > 0) { if (p.held || p.down > 0) p.want = 0; else { const it = look(p); if (it) { grab(p, it); p.want = 0; p.rest = TWICE; } else p.want -= dt; } }
    if (p.toss > 0) { if (!p.held || p.held.heavy) p.toss = 0; else if (p.in.on) { p.toss += dt; if (p.toss > AIM) toss(p); } else if (p.toss > HOLD) toss(p); else { p.toss = 0; let_go(p); p.rest = TWICE; } }
  }
  // Where a throw goes: straight ahead, bent toward the truck, a window or a teammate with free hands when they're more or less in front.
  function target(p) {
    let a = p.dir, top = 1e9, to = null, far = FAR; const aim = (x, y, most, wide, bonus, who) => { const d = Math.hypot(x - p.x, y - p.y), o = Math.abs(turnTo(p.dir, Math.atan2(y - p.y, x - p.x))); if (d < .7 || d > most || o > wide) return; const v = o - bonus; if (v < top) { top = v; a = Math.atan2(y - p.y, x - p.x); to = who || null; far = who ? d + .3 : FAR; } };
    const q = G.truck, tx = clamp(p.x + Math.cos(p.dir) * 3, q.x0 + .5, q.x1 - .5), ty = q.y0 + .4, clear = !blocked(p.x, p.y, tx, ty); if (clear) aim(tx, ty, FAR + .6, .75, .5);
    if (inside(p.x, p.y)) M.walls.forEach((o) => { if (o.kind === 'win') aim(o.x, o.y + .5, 4.4, .6, .2); }); P.forEach((o) => { if (o !== p && !o.held && !(o.down > 0) && !blocked(p.x, p.y, o.x, o.y)) aim(o.x, o.y, FAR, .34, 0, o); }); return { a, to, far };
  }
  const blocked = (x, y, u, v) => { const d = Math.hypot(u - x, v - y), n = Math.ceil(d / .15); for (let i = 1; i < n; i++) { const w = hitWall(x + (u - x) * i / n, y + (v - y) * i / n); if (w && w.kind !== 'win') return true; } return false; };
  const hitWall = (x, y) => { for (const q of G.near(x, y)) if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return q; for (const q of G.more) if (q !== G.truck && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return q; return null; };
  kit.blocked = blocked;
  function toss(p) { const it = p.held, { a, to, far } = target(p); p.held = null; p.toss = 0; p.rest = TWICE; p.dir = a; p.kick = t; it.by = []; it.st = AIR; it.moved = t; const c = it.c[0]; c.x = p.x + Math.cos(a) * .3; c.y = p.y + Math.sin(a) * .3; if (hitWall(c.x, c.y) || wallBetween(p, c.x, c.y)) { c.x = p.x; c.y = p.y; } c.vx = Math.cos(a) * FLY; c.vy = Math.sin(a) * FLY; it.x = c.x; it.y = c.y; it.far = far; it.all = far; it.from = p; it.to = to; it.x0 = p.x; it.y0 = p.y; say(animal(it) ? 'squawk' : 'throw', p.x, p.y, { id: p.id }); }
  kit.toss = toss;
  function fly(it, dt) {
    const c = it.c[0]; c.x += c.vx * dt; c.y += c.vy * dt; it.far -= FLY * dt; it.x = c.x; it.y = c.y; it.a += dt * 7; it.z = Math.sin(clamp(it.far / it.all, 0, 1) * Math.PI) * .9 + .45 * clamp(it.far / it.all, 0, 1);
    if (inTruck(c.x, c.y, .12)) { const far = Math.hypot(c.x - it.x0, c.y - it.y0); it.z = 0; it.a = 0; say('swish', c.x, c.y, { id: it.from.id }); return load(it, [it.from], far); }
    if (it.to && Math.hypot(it.to.x - c.x, it.to.y - c.y) < .6 && !it.to.held && !(it.to.down > 0)) { const q = it.to; it.z = 0; it.a = 0; it.st = LOOSE; grab(q, it); return say('catch', q.x, q.y); }
    const q = hitWall(c.x, c.y), stop = c.x < -.3 || c.y < -.3 || c.x > M.w - .7 || c.y > M.h1 - .7;
    if (q && q.kind === 'win') { if (!glass[q.i]) { glass[q.i] = 1; it.from.n.glass++; it.far = Math.max(it.far, 2.2); say('smash', c.x, c.y, { id: it.from.id }); } } else if (q || stop) { c.x -= c.vx * dt * 2; c.y -= c.vy * dt * 2; c.vx *= -.22; c.vy *= -.22; say('bonk', c.x, c.y); return land(it); }
    if (it.far <= 0) { c.vx *= h === 'wax' && inside(c.x, c.y) ? .7 : .2; c.vy *= h === 'wax' && inside(c.x, c.y) ? .7 : .2; say('put', c.x, c.y); land(it); }
  }
  function land(it) { it.st = LOOSE; it.z = 0; it.a = 0; it.moved = t; G.shove(it.c[0], it.r); it.x = it.c[0].x; it.y = it.c[0].y; }

  /* ---------- everything that moves ---------- */
  // The computer's slowest movers would never get up a belt that runs against them, so it pulls less at them.
  const pulls = (p) => (auto(p) ? Math.min(1, T.crew / .65) : 1);
  const auto = (p) => p.bot || p.away, pace = (p) => (auto(p) ? T.robot * T.crew : T.speed);
  const deep = (x, y) => G.hits(x, y, .06) && ![[.34, 0], [-.34, 0], [0, .34], [0, -.34]].some(([a, b]) => !G.hits(x + a, y + b, .02) && !G.hits(x + a / 2, y + b / 2, .02)), wallAcross = (a, b) => { for (let i = 1; i < 8; i++) if (hitWall(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8)) return true; return false; };
  // Something big: everybody who holds it pulls at their own end. Its ends are tied together, so it turns around a corner by itself when you lead it by the front.
  function haul(it, dt) {
    const E = it.c, k = might(it), vx = [0, 0], vy = [0, 0], act = [0, 0], two = E.length > 1, wax = h === 'wax' && inside(it.x, it.y); let pull = 0;
    it.by.forEach((p) => { const m = p.in.m > .12 ? Math.min(1, p.in.m) : 0; p.strain = 0; if (!m) return; pull++; p.strain = k < 1 ? 1 : 0; const a = straight(p.in.a), v = pace(p) * HEFT[it.S.w] * k * m, u = two ? along(it, p)[2] : 0; [1 - u, u].forEach((w, j) => { if (j && !two) return; vx[j] += Math.cos(a) * v * w; vy[j] += Math.sin(a) * v * w; act[j] += w; }); });
    // Only computers on it: they know the way, so both ends follow it.
    if (it.way && it.way.t === t && k) { const [f, a] = [it.way.front, it.way.a], v = T.robot * T.crew * HEFT[it.S.w] * k, b = two ? Math.atan2(E[f].y - E[1 - f].y, E[f].x - E[1 - f].x) : 0; vx[f] = Math.cos(a) * v; vy[f] = Math.sin(a) * v; act[f] = 1; if (two) { vx[1 - f] = Math.cos(b) * v * .5; vy[1 - f] = Math.sin(b) * v * .5; act[1 - f] = .5; } }
    it.pull = pull; it.stuck = k ? 0 : pull; const spare = 1 + Math.max(0, it.by.length - needs(it)) * .08;
    E.forEach((c, j) => {
      if (act[j] > .05) { const q = Math.min(1, dt * (wax ? 7 : 13)), s = Math.max(1, act[j]); c.vx += (vx[j] / s * spare - c.vx) * q; c.vy += (vy[j] / s * spare - c.vy) * q; } else { const f = Math.exp(-dt * (it.by.length ? (wax ? 4 : 12) : wax ? .85 : M.wet(c.x, c.y) ? 3 : 8)); c.vx *= f; c.vy *= f; }
      const wet = M.wet(c.x, c.y), b = M.beltAt(c.x, c.y), x = c.x, y = c.y; c.x += (c.vx + (wet ? kit.push * (it.by.length ? .55 : .8) : 0)) * dt; c.y += (c.vy + b * (it.by.length ? Math.min(...it.by.map(pulls)) : 1.7)) * dt; const s = Math.hypot(c.vx, c.vy); if (act[j] > .05 && s > .3) G.ease(c, Math.atan2(c.vy, c.vx), it.r, Math.max(1.6, s * .8) * dt);
      if (G.shove(c, it.thin > 0 ? it.r * .55 : it.r) && !it.by.length) { const f = wax ? -.45 : 0; if (Math.abs(c.x - x) < Math.abs(c.vx * dt) * .5) c.vx *= f; if (Math.abs(c.y - y) < Math.abs(c.vy * dt) * .5) c.vy *= f; }
    });
    // Pushed from behind into a corner, the front end turns to where there's room, toward the truck if it can.
    if (two && k && (act[0] > .05) !== (act[1] > .05)) { const j = act[0] > .05 ? 1 : 0, c = E[j], o = E[1 - j], d = Math.hypot(c.x - o.x, c.y - o.y) || 1, ux = (c.x - o.x) / d, uy = (c.y - o.y) / d, v = o.vx * ux + o.vy * uy; if (v > .4 && G.hits(c.x + ux * .22, c.y + uy * .22, it.r * .9)) { const L = [[-uy, ux], [uy, -ux]].map(([a, b]) => (Math.abs(a) > Math.abs(b) ? [Math.sign(a), 0] : [0, Math.sign(b)])).filter(([a, b]) => !G.hits(c.x + a * .3, c.y + b * .3, it.r * .8) && !G.hits(c.x + a * .7, c.y + b * .7, it.r * .8)).sort((a, b) => b[1] - a[1] || (it.side === b[0]) - (it.side === a[0])); if (L.length) { it.side = L[0][0]; c.x += L[0][0] * v * dt; c.y += L[0][1] * v * dt; } } }
    // Its middle may cut a corner, but it can't hang over the end of a wall. When it won't budge for a second it gets a little thinner, and when it's hooked behind a wall the last end is pulled around: nothing ever stays stuck.
    it.len = two ? Math.min(it.long, (it.len === undefined ? it.long : it.len) + dt * 2.4) : 0; const thin = it.thin > 0 ? .55 : 1; it.thin = (it.thin || 0) - dt;
    if (two) for (let n = 0; n < 4; n++) {
      const [a, b] = E, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, o = (d - it.len) / d, A = act[1] + .2, B = act[0] + .2, s = A + B; a.x += dx * o * A / s; a.y += dy * o * A / s; b.x -= dx * o * B / s; b.y -= dy * o * B / s;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, mx = mid.x, my = mid.y; if (thin === 1 && deep(mx, my) && G.shove(mid, .06)) E.forEach((c) => { c.x += mid.x - mx; c.y += mid.y - my; }); E.forEach((c) => G.shove(c, it.r * thin));
    }
    const x = two ? (E[0].x + E[1].x) / 2 : E[0].x, y = two ? (E[0].y + E[1].y) / 2 : E[0].y; it.go = Math.hypot(x - it.x, y - it.y) / dt; it.x = x; it.y = y; if (two) it.a = Math.atan2(E[1].y - E[0].y, E[1].x - E[0].x);
    it.jam = pull && k && it.go < .18 ? (it.jam || 0) + dt : Math.max(0, (it.jam || 0) - dt * 3); if (it.jam > .9) { if (two && (it.jams || 0) % 2 || (two && wallAcross(E[0], E[1]))) { const f = act[0] >= act[1] ? 0 : 1, q = E[1 - f]; q.x = E[f].x + (q.x - E[f].x) * .06; q.y = E[f].y + (q.y - E[f].y) * .06; it.len = .06; } it.thin = .9; it.jam = 0; it.jams = (it.jams || 0) + 1; }
    if (it.by.length && it.go > .4 && (it.beat = (it.beat || 0) + dt * (it.go + 1)) > 2.2) { it.beat = 0; say('scrape', x, y); }
    // Everybody keeps hold of it: they stand at its edge, spread out, and slide along it when a wall comes by.
    it.by.forEach((p, n) => {
      const [qx, qy] = along(it, p); let dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy); if (d < .01) { dx = Math.cos(n * 2.4); dy = Math.sin(n * 2.4); d = 1; } let tx = qx + dx / d * (it.r + R * .86), ty = qy + dy / d * (it.r + R * .86); it.by.forEach((o) => { if (o === p) return; const ex = p.x - o.x, ey = p.y - o.y, e = Math.hypot(ex, ey) || .01; if (e < .56) { tx += ex / e * (.56 - e) * .8 + (n % 2 ? .02 : -.02); ty += ey / e * (.56 - e) * .8; } });
      const q = Math.min(1, dt * 16), far = Math.hypot(tx - p.x, ty - p.y); p.vx = p.vy = 0; p.x += (tx - p.x) * q; p.y += (ty - p.y) * q; if (far < .75) G.shove(p, R * .8); p.dir += turnTo(p.dir, Math.atan2(qy - p.y, qx - p.x)) * Math.min(1, dt * 14);
    });
  }
  const catching = (it) => (it.S.run ? it.S.run : 0);
  function roam(it, dt) {
    const c = it.c[0], A = it.ai; A.rest -= dt; const q = P.filter((p) => !p.held && Math.hypot(p.x - c.x, p.y - c.y) < 1.7).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
    if (A.run > 0) { A.run -= dt; if (A.run <= 0) { A.rest = T.tired + rnd(); A.v = 0; } } else if (q && A.rest <= 0) { A.run = .55; A.v = 5 * catching(it) + 1.4; A.a = Math.atan2(c.y - q.y, c.x - q.x) + (rnd() - .5) * 1.3; say('squawk', c.x, c.y); } else if (rnd() < dt * .5) { A.a = rnd() * TAU; A.v = .7; A.amble = .8; } else if (!(A.amble > 0)) A.v = 0; A.amble = (A.amble || 0) - dt;
    c.vx += (Math.cos(A.a) * A.v - c.vx) * Math.min(1, dt * 12); c.vy += (Math.sin(A.a) * A.v - c.vy) * Math.min(1, dt * 12); if (A.v > .1) it.a = Math.cos(A.a) < 0 ? Math.PI : 0;
    const x = c.x + c.vx * dt, y = c.y + c.vy * dt; c.x = x; c.y = y; if (it.pen) { c.x = clamp(c.x, it.pen[0], it.pen[2]); c.y = clamp(c.y, it.pen[1], it.pen[3]); } if (G.shove(c, it.r) || c.x !== x || c.y !== y) A.a += dt * 9 * (it.i % 2 ? 1 : -1); it.x = c.x; it.y = c.y;
  }
  function drift(it, dt) { const c = it.c[0], wax = h === 'wax' && inside(c.x, c.y), wet = M.wet(c.x, c.y), f = Math.exp(-dt * (wax ? .85 : wet ? 3 : 7)), x = c.x, y = c.y; c.vx *= f; c.vy *= f; c.x += (c.vx + (wet ? kit.push : 0)) * dt; c.y += (c.vy + M.beltAt(c.x, c.y) * 1.7) * dt; if (G.shove(c, it.r)) { if (Math.abs(c.x - x) < Math.abs(c.vx * dt) * .5) c.vx *= -.5; if (Math.abs(c.y - y) < Math.abs(c.vy * dt) * .5) c.vy *= -.5; } it.x = c.x; it.y = c.y; }
  function move(p, dt) {
    if (p.down > 0) { p.down -= dt; const f = 1 - 3 * dt; p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; G.shove(p, R); return; }
    if (p.held && p.held.heavy) return; p.strain = 0; const c = p.toss > 0 ? Object.assign({}, p.in, { m: 0 }) : p.in; if (p.toss > 0 && p.in.m > .12) p.dir += turnTo(p.dir, straight(p.in.a)) * Math.min(1, dt * 14);
    walk(p, c, dt, { G, speed: pace(p) * (p.held ? HEFT[1] : 1), push: kit.push, belt: pulls(p) }); if (p.held) { const it = p.held, q = it.c[0]; q.x = it.x = p.x + Math.cos(p.dir) * .3; q.y = it.y = p.y + Math.sin(p.dir) * .3; it.a = 0; if (inTruck(p.x, p.y, R + .42)) load(it, [p]); }
  }
  // Movers slip past each other, so nobody can block a door. Loose things get pushed along by whoever walks into them, and people squeeze past the big ones.
  function shoves(dt) {
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if ((a.held && a.held.heavy) || (b.held && b.held.heavy)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = .58 - d; if (o <= 0) continue; const k = o * dt * 5 / d, i1 = !auto(a) && auto(b) ? 0 : 1, i2 = !auto(b) && auto(a) ? 0 : 1; a.x -= dx * k * i1; a.y -= dy * k * i1; b.x += dx * k * i2; b.y += dy * k * i2; }
    const B = I.filter((it) => it.st === LOOSE || (it.st === HELD && it.heavy)), wax = h === 'wax';
    for (const it of B) for (const p of P) {
      if (p.held === it || p.down > 0 || (it.heavy && p.held && p.held.heavy)) continue; if (Math.abs(p.x - it.x) > 1.6 || Math.abs(p.y - it.y) > 1.6) continue; const [x, y, u] = along(it, p), dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || .01, o = it.r * .9 + R - d; if (o <= 0) continue;
      if (it.heavy) { const k = o * Math.min(1, dt * (it.st === HELD ? 5 : 9)) / d; p.x -= dx * k; p.y -= dy * k; if (wax && it.st === LOOSE && inside(it.x, it.y)) [1 - u, u].forEach((w, j) => { const c = it.c[j]; if (c) { c.vx += dx / d * o * w * 26 * dt; c.vy += dy / d * o * w * 26 * dt; } }); } else if (it.st === LOOSE && !it.S.run) { const c = it.c[0], k = o * Math.min(1, dt * 16) / d; c.x += dx * k; c.y += dy * k; if (wax) { c.vx += dx / d * o * 40 * dt; c.vy += dy / d * o * 40 * dt; } }
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (a.st === HELD && b.st === HELD) continue; if (Math.abs(a.x - b.x) > 2.4 || Math.abs(a.y - b.y) > 2.4) continue; const wa = a.st === HELD ? .12 : a.heavy ? .6 : 1, wb = b.st === HELD ? .12 : b.heavy ? .6 : 1; for (const p of a.c) for (const q of b.c) { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, o = (a.r + b.r) * .94 - d; if (o <= 0) continue; const k = o * Math.min(1, dt * 8) / d / (wa + wb); p.x -= dx * k * wa; p.y -= dy * k * wa; q.x += dx * k * wb; q.y += dy * k * wb; } }
    P.forEach((p) => { if (!(p.held && p.held.heavy)) G.shove(p, R); });
  }

  /* ---------- houses with something going on ---------- */
  function fall(dt) { for (const [ax, ay, bx, by] of M.chutes) { I.forEach((it) => { if (it.st === LOOSE || (it.st === HELD && it.heavy)) { const c = it.c.find((q) => Math.hypot(q.x - ax, q.y - ay) < .42); if (!c || it.S.run) return; const dx = bx - c.x, dy = by - c.y; say('chute', ax, ay); it.c.forEach((q) => { q.x += dx; q.y += dy; q.vx = q.vy = 0; G.shove(q, it.r); }); it.x += dx; it.y += dy; it.moved = t; it.by.forEach((p) => { p.x += dx; p.y += dy; }); say('land', bx, by); } }); P.forEach((p) => { if ((p.held && p.held.heavy) || p.down > 0 || Math.hypot(p.x - ax, p.y - ay) > .36) return; say('chute', ax, ay); p.x = bx + (rnd() - .5) * .3; p.y = by; p.vx = p.vy = 0; say('land', bx, by); G.shove(p, R); }); } }
  function traffic(dt) {
    nextRide -= dt; const long = 1.75; if (!ride && nextRide <= 1.7 && !kit.horn) { lane = (lane + 1) % M.road.length; kit.horn = lane + 1; say('horn', lane % 2 ? M.w - 1 : 0, M.road[lane]); }
    if (!ride && nextRide <= 0) { const s = lane % 2 ? -1 : 1; ride = { x: s > 0 ? -3 : M.w + 2, y: M.road[lane], s }; nextRide = T.traffic + rnd() * 3; kit.horn = 0; } if (!ride) return; ride.x += ride.s * 8 * dt;
    P.forEach((p) => { if (p.down > 0 || Math.abs(p.x - ride.x) > long || Math.abs(p.y - ride.y) > .72) return; const it = p.held; if (it) { let_go(p, true); if (it.st === LOOSE) it.c.forEach((c) => { c.vy = 5; c.vx = ride.s * 3; }); } p.down = 1.2; p.vx = ride.s * 5; p.vy = (p.y < ride.y ? -1 : 1) * 4; say('bump', p.x, p.y, { id: p.id }); });
    I.forEach((it) => { if (it.st === LOOSE && it.c.some((c) => Math.abs(c.x - ride.x) < long && Math.abs(c.y - ride.y) < .7)) { it.c.forEach((c) => { c.vy = 6; c.vx = ride.s * 3; }); if (!(it.hit > t)) { it.hit = t + 1; say('bonk', it.x, it.y); } } }); if (ride.x < -4 || ride.x > M.w + 3) ride = null;
  }
  function gates(dt) { const s = Math.floor(t / K.every) % 2, busy = (k) => G.gates[k].some((q) => P.some((p) => Math.abs(p.x - q.x) < .75 && Math.abs(p.y - q.y - .5) < .5) || I.some((it) => (it.st === LOOSE || it.st === HELD) && it.c.some((c) => Math.abs(c.x - q.x) < .85 && Math.abs(c.y - q.y - .5) < .55))), was = [G.a, G.b]; const a = s === 1 && (G.a || !busy('a')), b = s === 0 && (G.b || !busy('b')); G.set(0, a, b); if (was[0] !== a || was[1] !== b) say('gate', G.gates[a ? 'a' : 'b'][0].x + .5, G.gates.a[0].y + .5); const left = K.every - (t % K.every); if (left < 1.6 && left + dt >= 1.6) say('gong', G.gates[s ? 'b' : 'a'][0].x + .5, G.gates.a[0].y + .5); }
  function park(dt) { const s = t % K.every, k = Math.floor(t / K.every) % 2, a = clamp(s / 1.5, 0, 1), e = a * a * (3 - 2 * a), first = t < K.every; slide = first ? 0 : k ? e * K.go : (1 - e) * K.go; if (s > K.every - 2.4 && s - dt <= K.every - 2.4) { kit.horn = 1; say('honk', M.truck.x + slide + M.truck.w / 2, M.truck.y); } if (s < 1.5) kit.horn = 0; G.set(slide, false, false); }
  function haunt(g, dt) {
    g.rest -= dt; if (g.rest > 0) { g.y += (Math.sin(t * 2 + g.x) * .2) * dt; g.x += Math.cos(t * .7 + g.y) * .3 * dt; return; } let gx = g.x, gy = g.y, v = T.ghost;
    if (g.got) { [gx, gy] = g.home; v = T.ghost * 1.15; const it = g.got; it.c[0].x = it.x = g.x; it.c[0].y = it.y = g.y; const p = P.find((q) => !(q.down > 0) && Math.hypot(q.x - g.x, q.y - g.y) < .85), there = Math.hypot(gx - g.x, gy - g.y) < .2; if (p || there) { it.ghost = 0; it.st = LOOSE; g.got = null; g.rest = p ? 6 : 3.5; land(it); say(p ? 'boo' : 'put', g.x, g.y, p ? { id: p.id } : {}); return; } } else {
      const L = P.filter((p) => p.held && !p.held.heavy && !(p.down > 0) && t - p.got > .8 && p.y < M.truck.y - .8).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0], boo = P.find((p) => !p.held && Math.hypot(p.x - g.x, p.y - g.y) < .7);
      if (boo) { g.rest = 5; return say('boo', g.x, g.y, { id: boo.id }); } if (L) { gx = L.x; gy = L.y; if (Math.hypot(L.x - g.x, L.y - g.y) < .62) { const it = L.held; let_go(L, true); it.st = HELD; it.ghost = 1; g.got = it; const S = []; M.rows.forEach((r, y) => [...r].forEach((c, x) => { if (INSIDE(c) && y < 3) S.push([x, y]); })); g.home = S[Math.floor(rnd() * S.length)]; return say('steal', g.x, g.y, { id: L.id }); } } else { gx = M.w / 2 + Math.cos(t * .5 + ghosts.indexOf(g) * 3) * M.w * .35; gy = 3 + Math.sin(t * .8) * 2; }
    } const d = Math.hypot(gx - g.x, gy - g.y) || 1, m = Math.min(d, v * dt); if (Math.abs(gx - g.x) > .05) g.s = gx > g.x ? 1 : -1; g.x += (gx - g.x) / d * m; g.y += (gy - g.y) / d * m;
  }
  // There's more upstairs. It comes down when there's room for it.
  function attic(dt) {
    I.forEach((it) => { if (it.st !== FALL) return; it.z -= dt * 5.2; if (it.z <= 0) { it.z = 0; it.st = LOOSE; it.moved = t; it.c.forEach((c) => G.shove(c, it.r)); say('thud', it.x, it.y); } }); if ((atticAt -= dt) > 0) return; const up = I.find((it) => it.st === ATTIC); if (!up) return; const out = I.filter((it) => it.st < IN || it.st === FALL).length; if (out >= T.floor[size]) return; atticAt = .7;
    const S = []; M.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (INSIDE(ch) && !M.beltAt(x, y) && !M.chutes.some((c) => Math.hypot(c[0] - x, c[1] - y) < 1.5)) S.push([x, y, up.S.in.includes(ch.toLowerCase()) ? 0 : 1, ch]); }));
    const L = S.filter(([x, y, , ch]) => (!up.long || M.at(x + 1, y) === ch) && [0, up.long ? 1 : 0].every((d) => !P.some((p) => Math.hypot(p.x - x - d, p.y - y) < .8) && !I.some((q) => q.st !== IN && q.st !== ATTIC && q.c.some((c) => Math.hypot(c.x - x - d, c.y - y) < .8)))).sort((a, b) => a[2] - b[2]); if (!L.length) return; const own = L.filter((q) => q[2] === L[0][2]), [x, y] = own[Math.floor(rnd() * own.length)];
    up.st = FALL; up.z = 5; up.a = 0; up.x = x + (up.long ? .5 : 0); up.y = y; up.c.forEach((c, j) => { c.x = up.long ? up.x + (j ? 1 : -1) * up.long / 2 : x; c.y = y; c.vx = c.vy = 0; }); say('creak', up.x, up.y);
  }

  /* ---------- a step ---------- */
  kit.step = (dt) => {
    t += dt; kit.push = current(t); if (K.every && K.go) park(dt); else if (K.every) gates(dt); if (M.road.length > 1 && !K.go) traffic(dt); if ((planned -= dt) <= 0) { planned = .35; plan(kit); } P.forEach((p) => { if (auto(p)) think(kit, p, dt, rnd); }); P.forEach((p) => move(p, dt));
    I.forEach((it) => { if (it.st === AIR) fly(it, dt); else if (it.st === LOOSE && it.ai && !it.by.length) roam(it, dt); else if ((it.st === LOOSE || it.st === HELD) && it.heavy) haul(it, dt); else if (it.st === LOOSE) drift(it, dt); if ((it.st === LOOSE && !(it.S.run && it.pen)) || (it.st === HELD && it.heavy)) { if (it.c.some((c) => inTruck(c.x, c.y, it.r + (it.by.length ? .4 : .24)))) load(it, it.by.slice()); } });
    shoves(dt); if (M.chutes.length) fall(dt); ghosts.forEach((g) => haunt(g, dt)); attic(dt);
    P.forEach((p) => { finger(p, dt); if (!p.bot) { verb(p); p.calm += dt; if (p.in.m > .12) p.calm = Math.max(0, p.calm - dt * 1.6); if ((p.ask = (p.ask || 0) - dt) <= 0 || (p.tip && p.tip.held !== p.held)) { p.ask = .25; p.tip = packed < T.coach || p.calm > 4 || I.length - packed <= 3 ? advise(kit, p) : null; } } });
  };
  // Everything there is to see, for the drawing and for the phones (movers-wire.js packs it).
  kit.snap = () => ({
    t, tx: G.tx, a: G.a ? 1 : 0, b: G.b ? 1 : 0, push: kit.push, horn: kit.horn, packed, total: I.length, glass: Object.keys(glass).map(Number), ride: ride && [ride.x, ride.y, ride.s], ghosts: ghosts.map((g) => [g.x, g.y, g.s, g.got ? 2 : g.rest > 0 ? 0 : 1]),
    P: P.map((p) => ({ id: p.id, x: p.x, y: p.y, dir: p.dir, held: p.held ? p.held.i : -1, big: p.held && p.held.heavy ? 1 : 0, down: p.down > 0 ? 1 : 0, strain: p.strain ? 1 : 0, toss: p.toss > .12 ? 1 : 0, verb: p.verb, aim: p.aim ? p.aim.i : -1, away: p.away ? 1 : 0, tip: !p.tip ? -1 : p.tip.it ? p.tip.it.i : TRUCK_TIP })),
    I: I.map((it) => ({ st: it.st, x: it.x, y: it.y, a: it.a, z: it.z, n: it.by.length, need: it.heavy ? needs(it) : 1, slot: it.slot || 0 }))
  });
  // The whole house as plain text, for a page that's reloaded while the game is paused. Loading it into a new house of the same round carries on right there. What the computer was planning isn't in it: it thinks again.
  const idx = (it) => (it ? it.i : -1), who = (p) => P.indexOf(p), KEPT = ['horn', 'push', 'best', 'packedW'];
  kit.save = () => JSON.parse(JSON.stringify({
    t, ride, nextRide, lane, packed, atticAt, slide, ground: [G.tx, G.a, G.b], glass, kit: Object.fromEntries(KEPT.map((k) => [k, kit[k]])), ghosts: ghosts.map((g) => Object.assign({}, g, { got: idx(g.got) })),
    I: I.map((it) => Object.assign({}, it, { S: 0, by: it.by.map(who), from: who(it.from), to: who(it.to), way: null })), P: P.map((p) => Object.assign({}, p, { held: idx(p.held), aim: null, tip: null, ai: null, in: null }))
  }));
  kit.load = (v) => {
    ({ t, ride, nextRide, lane, packed, atticAt, slide } = v); planned = 0; events = []; G.set(...v.ground); Object.assign(glass, v.glass); KEPT.forEach((k) => { kit[k] = v.kit[k]; });
    P.length = 0; P.push(...v.P.map((p) => Object.assign(p, { held: I[p.held] || null, ai: { wait: 0 }, in: { a: 0, m: 0, on: false }, press: 0 })));
    v.I.forEach((s, i) => { const S = I[i].S; Object.assign(I[i], s, { S, by: s.by.map((n) => P[n]).filter(Boolean), from: P[s.from] || null, to: P[s.to] || null }); }); ghosts.length = 0; ghosts.push(...v.ghosts.map((g) => Object.assign(g, { got: I[g.got] || null }))); P.forEach((p) => { if (!p.bot) verb(p); });
  };
  kit.take = () => { const e = events; events = []; return e; }; P.forEach(verb); return kit;
}
export const TRUCK_TIP = 90;
