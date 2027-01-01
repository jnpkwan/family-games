// One round of Movers in one house: who is where, who's holding what, and what's in the truck already. No page and no network in here, so it runs in Node too.
// The device that hosts steps it 60 times a second. Phones only send their stick and button.
import { HOUSES, STUFF, VERBS, sizeFor, roomOf, INSIDE, needOf, stock, beltsOf, chutesOf, spots, trackOf, surprises, SURPRISES, WARN, LASTS } from './movers-rules.js';
import { straight } from './simmer-sim.js';
import { think, advise, plan, inward, wayTo } from './movers-crew.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, V = Object.fromEntries(VERBS.map((v, i) => [v, i]));
export const BOOST = 1.4; // how much faster a team is after merienda
export const R = .28, TH = .09; // how wide a mover is, and half of how thick a wall is, in tiles
export const LOOSE = 0, HELD = 1, AIR = 2, IN = 3, ATTIC = 4, FALL = 5, GIFT = 6; // where a thing can be. GIFT = a late delivery that isn't here yet
// The button forgives. A tap a little early still counts (EARLY), the second half of a double tap doesn't (TWICE), and only holding it (HOLD) throws. After AIM seconds it's thrown anyway.
const EARLY = .35, TWICE = .28, HOLD = .32, AIM = 1.2, HEFT = { 1: .9, 2: .52, 3: .44 }, FLY = 9, FAR = 6;

/* ---------- the house ---------- */
// Both the race and the drawing start from this: the walls with their windows, the doors, the truck, the street, the belts, the chute.
export function layout(h, size) {
  const K = HOUSES[h], M = K.maps[size], rows = M.rows, goo = spots(M.goo), w = rows[0].length, hh = rows.length, at = (x, y) => (rows[y] || '')[x] || '', holes = {}, walls = [], block = {};
  [['door', M.doors], ['win', M.windows], ['a', M.a], ['b', M.b], ['hedge', M.hedge], ['moat', M.moat], ['ledge', M.ledge]].forEach(([k, t]) => String(t || '').split(' ').filter(Boolean).forEach((q) => { holes[q] = k; }));
  const wall = (x, y, s, p, q) => {
    const kind = holes[`${x},${y}${s}`] || (INSIDE(p) || INSIDE(q) ? 'wall' : 'fence'), v = s === '>', o = { i: walls.length, x, y, v, kind, out: !INSIDE(p) || !INSIDE(q), x0: v ? x + .5 - TH : x - .5, x1: v ? x + .5 + TH : x + .5, y0: v ? y - .5 : y + .5 - TH, y1: v ? y + .5 : y + .5 + TH };
    walls.push(o); if (kind !== 'door') block[`${x},${y}${s}`] = o;
  };
  for (let y = -1; y < hh; y++) for (let x = -1; x < w; x++) { const p = at(x, y), r = at(x + 1, y), b = at(x, y + 1); if (y >= 0 && p !== r && (roomOf(p) || roomOf(r)) || holes[`${x},${y}>`]) wall(x, y, '>', p, r); if (x >= 0 && p !== b && (roomOf(p) || roomOf(b)) || holes[`${x},${y}v`]) wall(x, y, 'v', p, b); }
  const T = []; rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'T') T.push([x, y]); })); const xs = T.map((c) => c[0]), ys = T.map((c) => c[1]);
  const belts = beltsOf(M), out = {}; belts.forEach(([x, y, d]) => { out[`${x},${y}`] = d === 'v' ? 1 : -1; }); const road = rows.map((r, y) => [r, y]).filter(([r]) => /^=+$/.test(r)).map(([, y]) => y);
  return { h, size, K, rows, at, w, h1: hh, walls, block, truck: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs) + 1, h: Math.max(...ys) - Math.min(...ys) + 1 }, belts, beltAt: (x, y) => out[`${Math.round(x)},${Math.round(y)}`] || 0, chutes: chutesOf(M), ledges: !!M.ledge, tramps: spots(M.tramp), zap: spots(M.zap)[0] || null, mats: spots(M.mat), spin: spots(M.spin)[0] || null, dog: spots(M.dog)[0] || null, track: M.track ? trackOf(M) : null, bridge: spots(M.bridge)[0] || null, sleigh: spots(M.sleigh)[0] || null, brew: spots(M.brew)[0] || null, teach: spots(M.teach)[0] || null, carts: spots(M.carts), eleph: spots(M.eleph)[0] || null, wave: !!M.wave, lava: spots(M.lava), hand: !!M.hand, goo, vents: spots(M.vents), sticky: (x, y) => goo.some(([a, b, r]) => Math.hypot(x - a, y - b) < r), cars: size ? 4 : 3, out: (x, y) => !INSIDE(at(Math.round(x), Math.round(y))), road, wet: (x, y) => at(Math.round(x), Math.round(y)) === '~' };
}
// What's in the way right now: the walls, a door that's shut, and the truck, which can move. tx = how far the truck has moved, a and b = whether those doors are shut.
export function makeGround(M) {
  const grid = {}, base = M.walls.filter((q) => q.kind !== 'door' && q.kind !== 'a' && q.kind !== 'b' && q.kind !== 'ledge'), ledges = M.walls.filter((q) => q.kind === 'ledge'), gates = { a: M.walls.filter((q) => q.kind === 'a'), b: M.walls.filter((q) => q.kind === 'b') }, G = { M, tx: 0, a: false, b: false, truck: null, ledges, wind: 0, tilt: 0, spin: 0, rain: 0, quake: 0 };
  const about = (x, y) => { const k = `${x},${y}`; return grid[k] || (grid[k] = base.filter((q) => q.x1 > x - 1.6 && q.x0 < x + 1.6 && q.y1 > y - 1.6 && q.y0 < y + 1.6)); };
  G.set = (tx, a, b) => { if (G.truck && tx === G.tx && a === G.a && b === G.b) return; G.tx = tx; G.a = a; G.b = b; G.truck = { x0: M.truck.x + tx - .5, x1: M.truck.x + tx + M.truck.w - .5, y0: M.truck.y - .5, y1: M.truck.y + M.truck.h - .5 }; G.more = [G.truck].concat(a ? gates.a : [], b ? gates.b : []); };
  // The edge of a balcony: whoever goes over it is down, and from below it's a wall.
  const edge = (p, r) => { for (const q of ledges) if (p.x > q.x0 - r * .5 && p.x < q.x1 + r * .5 && p.y > q.y + .5 && p.y < q.y1 + r) { p.y = q.y1 + r; return true; } return false; };
  G.over = (x, y, u, v) => { for (const q of ledges) { const l = q.y + .5; if ((y > l) !== (v > l)) { const c = x + (u - x) * (l - y) / (v - y); if (c > q.x0 && c < q.x1) return y > l ? 1 : -1; } } return 0; };
  G.near = (x, y) => about(Math.round(x), Math.round(y)); G.gates = gates; G.set(0, false, false);
  const one = (p, r, q) => { const qx = clamp(p.x, q.x0, q.x1), qy = clamp(p.y, q.y0, q.y1), dx = p.x - qx, dy = p.y - qy, d = dx * dx + dy * dy; if (d >= r * r) return false; if (d > 1e-9) { const e = Math.sqrt(d); p.x = qx + dx / e * r; p.y = qy + dy / e * r; return true; } const L = [[p.x - q.x0, -1, 0], [q.x1 - p.x, 1, 0], [p.y - q.y0, 0, -1], [q.y1 - p.y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += L[1] * (L[0] + r); p.y += L[2] * (L[0] + r); return true; };
  // Out of everything solid. Tells whether something was in the way.
  G.shove = (p, r) => { let hit = false; for (const q of G.near(p.x, p.y)) if (one(p, r, q)) hit = true; for (const q of G.more) if (one(p, r, q)) hit = true; if (ledges.length && edge(p, r)) hit = true; const x = clamp(p.x, r - .5, M.w - .5 - r), y = clamp(p.y, r - .5, M.h1 - .5 - r); if (x !== p.x || y !== p.y) hit = true; p.x = x; p.y = y; return hit; };
  const over = (x, y, r, q) => { const dx = x - clamp(x, q.x0, q.x1), dy = y - clamp(y, q.y0, q.y1); return dx * dx + dy * dy < r * r; };
  G.hits = (x, y, r) => { if (x < r - .5 || y < r - .5 || x > M.w - .5 - r || y > M.h1 - .5 - r) return true; for (const q of G.near(x, y)) if (over(x, y, r, q)) return true; for (const q of G.more) if (over(x, y, r, q)) return true; return false; };
  // Heading for a doorway but a little beside it: slide over instead of catching on the wall.
  G.ease = (p, a, r, step) => {
    const ux = Math.cos(a), uy = Math.sin(a), q = r * .92; if (!G.hits(p.x + ux * .2, p.y + uy * .2, q)) return;
    for (let s = .1; s < .85; s += .125) for (const d of [1, -1]) { const x = p.x - uy * s * d, y = p.y + ux * s * d; if (!G.hits(x, y, q * .95) && !G.hits(x + ux * .3, y + uy * .3, q) && !G.hits(x + ux * .55, y + uy * .55, q)) { const m = Math.min(s, step); p.x -= uy * m * d; p.y += ux * m * d; return; } }
  };
  return G;
}
// What the weather and the house do at this moment. It only depends on the time, so the phones know it too. x = the round's surprises.
const swell = (s, from, to) => clamp(Math.min(s - from, to - s) * 1.6, 0, 1);
export function weather(G, t, x) {
  const { M } = G, K = M.K; if (M.h === 'wind') { const s = t % 17; G.wind = swell(s, 4, 9.5) - swell(s, 11.5, 17) * .85; } if (K.sway) { const s = Math.sin(t * .56); G.tilt = Math.sign(s) * clamp(Math.abs(s) * 1.9 - .8, 0, 1); }
  if (M.spin) G.spin = .85 * clamp(Math.sin(t * .2 + .5) * 5, -1, 1); G.rain = G.quake = 0; for (const [at, k] of x) { const s = at < 0 ? -1 : t - at; if (s >= 0 && s < (LASTS[k] || 0)) { if (k === 'rain') G.rain = 1; if (k === 'quake') G.quake = 1; } }
}
// Walking, the same sum on the host and on the phone that's steering, so a phone can move its own mover at once and be right.
export function walk(p, c, dt, { G, speed, push, belt, float }) {
  const way = straight(c.a), m = c.m > .12 ? c.m : 0, M = G.M, wet = M.wet(p.x, p.y), out = M.out(p.x, p.y), v = speed * m * (wet ? .72 : 1) * (!float && M.goo.length && M.sticky(p.x, p.y) ? .5 : 1) * (G.rain && out ? .66 : 1), some = belt === undefined ? 1 : belt, grip = m ? Math.min(1, dt * 45) : 1; // let go and it stops, there and then
  p.vx += (Math.cos(way) * v - p.vx) * grip; p.vy += (Math.sin(way) * v - p.vy) * grip; if (m) p.dir += turnTo(p.dir, way) * Math.min(1, dt * 26);
  p.x += (p.vx + (wet ? push : 0)) * dt; p.y += (p.vy + M.beltAt(p.x, p.y) * 1.7 * some + (G.wind && out ? G.wind * 1.3 * some : 0)) * dt; if (float) { p.x = clamp(p.x, R - .5, M.w - .5 - R); p.y = clamp(p.y, R - .5, M.truck.y - .5 - R); return; } if (G.spin) turn(G, p, dt * some); if (m) G.ease(p, way, R, Math.max(3.4, v * .83) * dt); G.shove(p, R);
}
// Walled in by big furniture: after most of a second of getting nowhere you squeeze through. How much a big thing pushes back at this moment: 1, or next to nothing.
export function squeeze(p, m, dt) { const d = Math.hypot(p.x - (p.qx === undefined ? p.x : p.qx), p.y - (p.qy === undefined ? p.y : p.qy)); p.qx = p.x; p.qy = p.y; p.wedge = m > .4 && d < dt * .7 ? (p.wedge || 0) + dt : Math.max(0, (p.wedge || 0) - dt * 2); if (p.wedge > .8) { p.wedge = 0; p.slim = 1.1; } p.slim = Math.max(0, (p.slim || 0) - dt); return p.slim > 0 ? .06 : 1; }
// On the turning floor everything goes around its middle.
const turn = (G, p, dt) => { const [a, b, d] = G.M.spin, dx = p.x - a, dy = p.y - b; if (dx * dx + dy * dy > d * d) return; const w = G.spin * dt; p.x -= dy * w; p.y += dx * w; };
// Which way the flood pushes, and how hard. It turns around every now and then.
export const current = (t) => Math.sin(t * .42) * 1.7;

// How high Santa's sleigh is on its way between the house and the truck. y = how far down the map it is.
export const soar = (M, y) => Math.sin(clamp((y - M.sleigh[1]) / (M.truck.y + .5 - M.sleigh[1]), 0, 1) * Math.PI) * 2.6;
// The wave on the island: f = how far up the beach it is. 0 calm, 1 you can see it coming, 2 it rolls in, 3 it goes back and takes everything with it.
const WAVE = 14; export const tide = (t) => { const s = t % WAVE; return s < 9.5 ? { st: 0, f: .06 } : s < 11.3 ? { st: 1, f: .06 - (s - 9.5) * .03 } : s < 12.5 ? { st: 2, f: Math.sin((s - 11.3) / 1.2 * Math.PI / 2) } : { st: 3, f: 1 - (s - 12.5) / 1.5 * .94 }; };
// Which part of the floor is lava. 0 nothing yet, 1 it glows, 2 it burns. z = the part: [x, y, wide, deep] in tiles.
export const lava = (M, t) => { const s = t % 8.5; return { st: s < 3.3 ? 0 : s < 5.5 ? 1 : 2, s, z: M.lava[Math.floor(t / 8.5) % M.lava.length] }; };
export const inZone = ([a, b, w, h], x, y) => x > a - .5 && x < a + w - .5 && y > b - .5 && y < b + h - .5;
const GIANT = 10, FLOAT = 6, SEATS = 4; // how long the witch's brew works, and how much fits on a stretcher

// crew = [{ id, bot }]. n = movers a side, for the size of the house and how much is in it. seed = what's in it and where: the same for both teams.
export function makeHouse({ team, crew, h, seed, T, n = 0, x: more = [], rnd = Math.random }) {
  const many = Math.max(n || crew.length, 1), size = sizeFor(many), M = layout(h, size), K = M.K, G = makeGround(M), P = [], I = [], glass = {}, ghosts = []; let events = [], t = 0, ride = null, nextRide = 5, lane = 0, packed = 0, planned = 0, atticAt = 3, slide = 0, slots = 0, gaps = [], due = 0, told = 0, tita = null, dog = M.dog ? { x: M.dog[0], y: M.dog[1], s: 1, st: 0, at: 6, rest: 0 } : null, held = 0; const X = surprises(more), cars = Array.from({ length: M.track ? M.cars : 0 }, () => -1);
  const kit = { team, M, G, P, I, T, ghosts, glass, h, size, many, horn: 0, push: 0, lift: 1, rnd, best: 0, boost: 0, plate: null, sleigh: M.sleigh && { x: M.sleigh[0], y: M.sleigh[1], s: 1, st: 0, at: 0, go: 0 }, brew: M.brew && { at: 3 }, teach: M.teach && { st: 0, at: 6, since: 0 }, eleph: M.eleph && { x: M.eleph[0], s: 1, at: 2 }, hand: M.hand && { x: 0, y: 0, st: 0, at: 2.5 }, X, get t() { return t; }, get packed() { return packed; }, get left() { return kit.total - packed; }, get total() { return I.length - M.carts.length - I.filter((it) => it.st === GIFT).length; }, get done() { return packed === kit.total; }, get dog() { return dog; }, get tita() { return tita; }, get ride() { return ride; } };
  const say = (k, x, y, more) => events.push(Object.assign({ k, x, y }, more));
  // A thing that weighs next to nothing: carried alone, thrown, and it has no ends that get stuck.
  const feather = (it) => { it.heavy = false; it.lite = 1; it.w = 1; it.long = 0; it.thin = 0; it.r = .26; it.c = [{ x: it.x, y: it.y, vx: 0, vy: 0 }]; };
  stock({ h, size, seed, n: many, T, x: more }).forEach((s, i) => {
    const S = STUFF[s.k], c = S.long ? [-1, 1].map((q) => ({ x: s.x + Math.cos(s.a) * S.long / 2 * q, y: s.y + Math.sin(s.a) * S.long / 2 * q, vx: 0, vy: 0 })) : [{ x: s.x, y: s.y, vx: 0, vy: 0 }];
    const it = { i, k: s.k, S, w: needOf(s.k, T, h), heavy: S.w > 1, heft: S.cart ? .92 : HEFT[S.w], r: S.r, long: S.long, x: s.x, y: s.y, a: s.a, c, by: [], st: s.gift ? GIFT : s.later ? ATTIC : LOOSE, z: 0, moved: 0 };
    if (S.run) { const Y = []; M.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'y') Y.push([x, y]); })); it.pen = [Math.min(...Y.map((q) => q[0])) - .1, Math.min(...Y.map((q) => q[1])) - .1, Math.max(...Y.map((q) => q[0])) + .1, Math.max(...Y.map((q) => q[1])) + .1]; it.ai = { a: rnd() * TAU, run: 0, rest: rnd() * 2, v: 0 }; } if (K.light) feather(it); I.push(it);
  });
  for (let i = 0; i < (K.ghosts || [])[size]; i++) ghosts.push({ x: i ? M.w - 2 : 1, y: 1, got: null, rest: 6 + i * 5, hold: 0, s: 1 });

  /* ---------- the movers ---------- */
  const inTruck = (x, y, far) => { const q = G.truck; return Math.hypot(x - clamp(x, q.x0, q.x1), y - clamp(y, q.y0, q.y1)) < far; };
  // In one row between the front door and the truck, where the big screen shows all of them.
  function start(p) { const w = Math.min(M.w - 1, Math.max(many, 1)), i = P.indexOf(p) % w; p.x = M.w / 2 - .5 + (i - (w - 1) / 2) * Math.min(1.1, (M.w - 1.4) / Math.max(1, w - 1)); p.y = M.truck.y - (M.bridge ? .9 : 1.95); G.shove(p, R); }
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
  const muscle = (it) => it.by.reduce((n, p) => n + (p.giant > 0 ? 3 : 1), 0), might = (it) => { const n = muscle(it), k = needs(it); return n >= k ? 1 : n === k - 1 ? T.drag : 0; };
  kit.needs = needs; kit.muscle = muscle; kit.gapTo = gapTo; kit.room = room; kit.might = might; kit.inside = inside; kit.inTruck = inTruck;
  const wallBetween = (p, x, y) => { if (G.ledges.length && G.over(p.x, p.y, x, y)) return true; for (let i = 1; i < 6; i++) { const u = p.x + (x - p.x) * i / 6, v = p.y + (y - p.y) * i / 6; for (const q of G.near(u, v)) if (u > q.x0 - .02 && u < q.x1 + .02 && v > q.y0 - .02 && v < q.y1 + .02) return true; } return false; };
  // Where a thing slides on when you let go of it.
  const slick = (x, y) => K.light || (h === 'wax' && inside(x, y));
  function look(p) {
    let best = null, top = 1e9; for (const it of I) {
      if (it.st !== LOOSE && !(it.st === HELD && it.heavy)) continue; if (it.by.length >= room(it) || it.on !== undefined) continue; if (Math.abs(it.x - p.x) > 2.2 || Math.abs(it.y - p.y) > 2.2) continue; const g = gapTo(it, p); if (g > .72) continue; const [x, y] = along(it, p); if (wallBetween(p, x, y)) continue;
      const v = Math.max(0, g) + Math.abs(turnTo(p.dir, Math.atan2(y - p.y, x - p.x))) * .16 - (it.by.length && muscle(it) < needs(it) ? .3 : it.by.length ? -.3 : 0) - (p.tip && p.tip.it === it ? .15 : 0) - (it === p.aim ? .08 : 0); if (v < top) { top = v; best = it; }
    } return best;
  }
  kit.look = look;
  function grab(p, it) { if (it.heavy && p.float > 0) { p.float = 0; G.shove(p, R); } if (it.car >= 0) { cars[it.car] = -1; it.car = -1; it.on = undefined; it.off = t + 2; it.z = 0; } if (p.held || (it.st !== LOOSE && it.st !== HELD) || it.by.length >= (it.heavy ? 9 : 1) || it.ghost) return; p.held = it; it.pen = null; it.off2 = 0; p.got = t; p.calm = 0; it.by.push(p); it.st = HELD; it.moved = t; p.vx = p.vy = 0; say(it.S.run ? 'squawk' : 'grab', it.x, it.y, { id: p.id }); if (it.heavy && it.by.length === needs(it) && it.by.length > 1) say('ready', it.x, it.y); }
  function let_go(p, quiet) { const it = p.held; if (!it) return; p.held = null; p.toss = 0; it.last = p; it.lastAt = t; it.by = it.by.filter((q) => q !== p); if (it.by.length) return; it.st = LOOSE; it.moved = t; if (!it.heavy) { const wax = slick(p.x, p.y), c = it.c[0]; c.x = p.x + Math.cos(p.dir) * .5; c.y = p.y + Math.sin(p.dir) * .5; if (wallBetween(p, c.x, c.y)) { c.x = p.x; c.y = p.y; } c.vx = p.vx * (K.light ? .5 : wax ? .9 : .2); c.vy = p.vy * (K.light ? .5 : wax ? .9 : .2); G.shove(c, it.r); it.x = c.x; it.y = c.y; } if (!quiet) say('put', it.x, it.y); }
  kit.grab = grab; kit.drop = let_go;
  // Into the truck. Everybody who carried it gets the credit.
  // Whatever got there by itself (on a belt, on the train, down a slope) counts for whoever let go of it.
  function load(it, who, far = 0) {
    if (it.st === IN) return; if (!who.length && it.last && t - it.lastAt < 25 && P.includes(it.last)) who = [it.last]; if (it.car >= 0) { cars[it.car] = -1; it.car = -1; it.on = undefined; } it.arc = null; it.z = 0; it.by.slice().forEach((p) => { p.held = null; p.toss = 0; p.vx = p.vy = 0; }); it.by = []; it.st = IN; it.slot = gaps.length ? gaps.pop() : slots++; packed++; it.at = t; it.pen = null; kit.packedW = (kit.packedW || 0) + it.S.w; who.forEach((p) => { p.did += it.S.w; if (it.heavy) p.n.big++; else p.n.small++; if (far > p.n.far) p.n.far = far; }); kit.best = Math.max(kit.best, far);
    say('load', it.x, it.y, { n: kit.left, id: who[0] ? who[0].id : '', t: it.i }); if (kit.done) say('done', it.x, it.y);
  }

  /* ---------- the button ---------- */
  const animal = (it) => !!it.S.run, SWIFT = K.light ? 6.5 : FLY, REACH = K.light ? 9.5 : FAR;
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
    let a = p.dir, top = 1e9, to = null, far = REACH; const aim = (x, y, most, wide, bonus, who) => { const d = Math.hypot(x - p.x, y - p.y), o = Math.abs(turnTo(p.dir, Math.atan2(y - p.y, x - p.x))); if (d < .7 || d > most || o > wide) return; const v = o - bonus; if (v < top) { top = v; a = Math.atan2(y - p.y, x - p.x); to = who || null; far = who ? d + .3 : REACH; } };
    const q = G.truck, tx = clamp(p.x + Math.cos(p.dir) * 3, q.x0 + .5, q.x1 - .5), ty = q.y0 + .4, clear = !blocked(p.x, p.y, tx, ty); if (clear) aim(tx, ty, REACH + .6, .75, .5);
    if (inside(p.x, p.y)) M.walls.forEach((o) => { if (o.kind === 'win') aim(o.x, o.y + .5, 4.4, .6, .2); }); P.forEach((o) => { if (o !== p && !o.held && !(o.down > 0) && !blocked(p.x, p.y, o.x, o.y)) aim(o.x, o.y, REACH, .34, 0, o); }); M.tramps.forEach(([u, v]) => { if (!blocked(p.x, p.y, u, v)) aim(u, v, FAR, .4, .35); }); return { a, to, far };
  }
  const over1 = (w) => w.kind === 'hedge' || w.kind === 'moat' || (M.bridge && w.kind === 'a'); // what a throw goes over
  const blocked = (x, y, u, v) => { const d = Math.hypot(u - x, v - y), n = Math.ceil(d / .15); for (let i = 1; i < n; i++) { const w = hitWall(x + (u - x) * i / n, y + (v - y) * i / n); if (w && w.kind !== 'win' && !over1(w)) return true; } return false; };
  const hitWall = (x, y) => { for (const q of G.near(x, y)) if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return q; for (const q of G.more) if (q !== G.truck && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return q; return null; };
  kit.blocked = blocked;
  function toss(p) { const it = p.held, { a, to, far } = target(p); p.held = null; p.toss = 0; p.rest = TWICE; p.dir = a; p.kick = t; it.by = []; it.st = AIR; it.moved = t; const c = it.c[0]; c.x = p.x + Math.cos(a) * .3; c.y = p.y + Math.sin(a) * .3; if (hitWall(c.x, c.y) || wallBetween(p, c.x, c.y)) { c.x = p.x; c.y = p.y; } c.vx = Math.cos(a) * SWIFT; c.vy = Math.sin(a) * SWIFT; it.last = p; it.lastAt = t; it.x = c.x; it.y = c.y; it.far = far; it.all = far; it.from = p; it.to = to; it.x0 = p.x; it.y0 = p.y; say(animal(it) ? 'squawk' : 'throw', p.x, p.y, { id: p.id }); }
  kit.toss = toss;
  function fly(it, dt) {
    const c = it.c[0]; if (it.arc) { const A = it.arc, f = (A.s += dt / A.d); c.x = it.x = A.x + (A.u - A.x) * f; c.y = it.y = A.y + (A.v - A.y) * f; it.z = Math.sin(Math.min(1, f) * Math.PI) * (A.h || 2.6); if (!A.h) it.a += dt * 5; if (f >= 1) { const w = (A.who || []).map((n) => P[n]).filter(Boolean); it.a = 0; if (A.who) load(it, w, 0); else { it.arc = null; c.vx = c.vy = 0; land(it); } } return; }
    c.x += c.vx * dt; c.y += (c.vy + (G.wind && M.out(c.x, c.y) ? G.wind * 1.4 : 0)) * dt; it.far -= SWIFT * dt; it.x = c.x; it.y = c.y; it.a += dt * (K.light ? 3 : 7); it.z = Math.sin(clamp(it.far / it.all, 0, 1) * Math.PI) * (K.light ? 1.7 : .9) + .45 * clamp(it.far / it.all, 0, 1);
    if (inTruck(c.x, c.y, .12)) { const far = Math.hypot(c.x - it.x0, c.y - it.y0); it.z = 0; it.a = 0; say('swish', c.x, c.y, { id: it.from.id }); return load(it, [it.from], far); }
    if (it.to && Math.hypot(it.to.x - c.x, it.to.y - c.y) < .6 && !it.to.held && !(it.to.down > 0)) { const q = it.to; it.z = 0; it.a = 0; it.st = LOOSE; grab(q, it); return say('catch', q.x, q.y); }
    if (M.tramps.some(([u, v]) => Math.hypot(u - c.x, v - c.y) < .6)) return bounce(it, [it.from]);
    const w = hitWall(c.x, c.y), q = w && over1(w) ? null : w, stop = c.x < -.3 || c.y < -.3 || c.x > M.w - .7 || c.y > M.h1 - .7;
    if (q && q.kind === 'win') { if (!glass[q.i]) { glass[q.i] = 1; it.from.n.glass++; it.far = Math.max(it.far, 2.2); say('smash', c.x, c.y, { id: it.from.id }); } } else if (q || stop) { c.x -= c.vx * dt * 2; c.y -= c.vy * dt * 2; c.vx *= -.22; c.vy *= -.22; say('bonk', c.x, c.y); return land(it); }
    if (it.far <= 0) { const g = K.light ? .4 : slick(c.x, c.y) ? .7 : .2; c.vx *= g; c.vy *= g; say('put', c.x, c.y); land(it); }
  }
  // Off the trampoline and into the truck, over everything that's in between.
  function bounce(it, who, how = 'boing') { const q = G.truck, u = clamp(it.x + (rnd() - .5), q.x0 + .9, q.x1 - .9), v = q.y0 + .5, by = who.map((p) => P.indexOf(p)).filter((n) => n >= 0); it.by.slice().forEach((p) => { p.held = null; p.toss = 0; p.vx = p.vy = 0; p.rest = TWICE; }); it.by = []; it.st = AIR; it.moved = t; it.arc = { x: it.x, y: it.y, u, v, s: 0, d: .95, who: by }; say(how, it.x, it.y); }
  // Something that fell in the moat hops out again on the nearest side.
  const moat = (x, y) => { if (!M.bridge) return 0; const [a, w, b, n] = M.bridge, y0 = b - .5, y1 = b + n - .5; return y > y0 && y < y1 && (G.a || x < a - .5 || x > a + w - .5) ? (y < (y0 + y1) / 2 ? y0 - .45 : y1 + .45) : 0; };
  function land(it) { const v = moat(it.c[0].x, it.c[0].y); if (v) { it.st = AIR; it.z = 0; it.arc = { x: it.x, y: it.y, u: it.x, v, s: 0, d: .55 }; return say('splash', it.x, it.y); } it.st = LOOSE; it.z = 0; it.a = 0; it.moved = t; G.shove(it.c[0], it.r); it.x = it.c[0].x; it.y = it.c[0].y; }

  /* ---------- everything that moves ---------- */
  // The computer's slowest movers would never get up a belt that runs against them, so it pulls less at them.
  const pulls = (p) => (auto(p) ? Math.min(1, T.crew * kit.lift / .65) : 1);
  const auto = (p) => p.bot || p.away, pace = (p) => (auto(p) ? T.robot * T.crew * kit.lift : T.speed) * (kit.boost > 0 ? BOOST : 1);
  const deep = (x, y) => G.hits(x, y, .06) && ![[.34, 0], [-.34, 0], [0, .34], [0, -.34]].some(([a, b]) => !G.hits(x + a, y + b, .02) && !G.hits(x + a / 2, y + b / 2, .02)), wallAcross = (a, b) => { for (let i = 1; i < 8; i++) if (hitWall(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8)) return true; return false; };
  // Whoever pulls at something always gets it to budge, however few they are. Standing there while nothing at all moves looks like a phone that's broken.
  const BUDGE = .4;
  // Something big: everybody who holds it pulls at their own end. Its ends are tied together, so it turns around a corner by itself when you lead it by the front.
  function haul(it, dt) {
    const goo = M.goo.length && M.sticky(it.x, it.y) ? .62 : 1, E = it.c, k = might(it) || (it.by.some((p) => !auto(p)) ? T.drag * BUDGE : 0), vx = [0, 0], vy = [0, 0], act = [0, 0], two = E.length > 1, wax = slick(it.x, it.y), idle = !it.by.length; let pull = 0;
    it.by.forEach((p) => { const m = p.in.m > .12 ? Math.min(1, p.in.m) : 0; p.strain = 0; if (!m) return; pull++; p.strain = k < 1 ? 1 : 0; const a = straight(p.in.a), v = pace(p) * it.heft * (p.giant > 0 ? 1.35 : 1) * goo * k * m, u = two ? along(it, p)[2] : 0; [1 - u, u].forEach((w, j) => { if (j && !two) return; vx[j] += Math.cos(a) * v * w; vy[j] += Math.sin(a) * v * w; act[j] += w; }); });
    // Only computers on it: they know the way, so both ends follow it.
    if (it.way && it.way.t === t && k) { const [f, a] = [it.way.front, it.way.a], v = T.robot * T.crew * kit.lift * it.heft * goo * k * (kit.boost > 0 ? BOOST : 1), b = two ? Math.atan2(E[f].y - E[1 - f].y, E[f].x - E[1 - f].x) : 0; vx[f] = Math.cos(a) * v; vy[f] = Math.sin(a) * v; act[f] = 1; if (two) { vx[1 - f] = Math.cos(b) * v * .5; vy[1 - f] = Math.sin(b) * v * .5; act[1 - f] = .5; } }
    it.pull = pull; it.stuck = k ? 0 : pull; const spare = 1 + Math.max(0, it.by.length - needs(it)) * .08;
    E.forEach((c, j) => {
      if (act[j] > .05) { const q = Math.min(1, dt * (wax ? 7 : 13)), s = Math.max(1, act[j]); c.vx += (vx[j] / s * spare - c.vx) * q; c.vy += (vy[j] / s * spare - c.vy) * q; } else { const f = Math.exp(-dt * (it.by.length ? (wax ? 4 : 12) : wax ? .85 : it.S.cart ? 1.5 : G.tilt ? 1.6 : M.wet(c.x, c.y) ? 3 : 8)); c.vx *= f; c.vy *= f; } if (idle && G.tilt) c.vx += G.tilt * 6 * dt; if (idle && G.wind && M.out(c.x, c.y)) c.vy += G.wind * 9 * dt; if (G.spin) turn(G, c, idle ? dt : dt * (k < 1 ? .15 : .4));
      const wet = M.wet(c.x, c.y), b = M.beltAt(c.x, c.y), x = c.x, y = c.y; c.x += (c.vx + (wet ? kit.push * (it.by.length ? .55 : .8) : 0)) * dt; c.y += (c.vy + b * (it.by.length ? Math.min(...it.by.map(pulls)) : 1.7)) * dt; const s = Math.hypot(c.vx, c.vy); if (act[j] > .05 && s > .3) G.ease(c, Math.atan2(c.vy, c.vx), it.r, Math.max(1.6, s * .8) * dt);
      if (G.shove(c, it.thin > 0 ? it.r * .55 : it.r) && !it.by.length) { const f = wax || it.S.cart ? -.45 : 0; if (Math.abs(c.x - x) < Math.abs(c.vx * dt) * .5) c.vx *= f; if (Math.abs(c.y - y) < Math.abs(c.vy * dt) * .5) c.vy *= f; }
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
    if (it.by.length && !it.S.cart && it.go > .4 && (it.beat = (it.beat || 0) + dt * (it.go + 1)) > 2.2) { it.beat = 0; say('scrape', x, y); }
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
  function drift(it, dt) { const c = it.c[0], wax = slick(c.x, c.y), wet = M.wet(c.x, c.y), blown = G.wind && M.out(c.x, c.y), f = Math.exp(-dt * (K.light ? 2 : wax ? .85 : G.tilt ? 1.4 : blown ? 2 : wet ? 3 : 7)), x = c.x, y = c.y; c.vx *= f; c.vy *= f; if (G.tilt) c.vx += G.tilt * 8 * dt; if (blown) c.vy += G.wind * 6 * dt; if (G.spin) turn(G, c, dt); c.x += (c.vx + (wet ? kit.push : 0)) * dt; c.y += (c.vy + M.beltAt(c.x, c.y) * 1.7) * dt; if (G.shove(c, it.r)) { if (Math.abs(c.x - x) < Math.abs(c.vx * dt) * .5) c.vx *= -.5; if (Math.abs(c.y - y) < Math.abs(c.vy * dt) * .5) c.vy *= -.5; } it.x = c.x; it.y = c.y; }
  function move(p, dt) {
    if (p.down > 0) { p.down -= dt; const f = 1 - 3 * dt; p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; G.shove(p, R); return; }
    if (p.held && p.held.heavy) return; p.strain = 0; const c = p.toss > 0 ? Object.assign({}, p.in, { m: 0 }) : p.in; if (p.toss > 0 && p.in.m > .12) p.dir += turnTo(p.dir, straight(p.in.a)) * Math.min(1, dt * 14);
    walk(p, c, dt, { G, speed: pace(p) * (p.held ? HEFT[1] : 1), push: kit.push, belt: pulls(p), float: p.float > 0 }); if (p.held) { const it = p.held, q = it.c[0]; q.x = it.x = p.x + Math.cos(p.dir) * .3; q.y = it.y = p.y + Math.sin(p.dir) * .3; it.a = 0; if (inTruck(p.x, p.y, R + .42)) load(it, [p]); }
  }
  // Movers slip past each other, so nobody can block a door. Loose things get pushed along by whoever walks into them, and people squeeze past the big ones.
  function shoves(dt) {
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if ((a.held && a.held.heavy) || (b.held && b.held.heavy)) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = .58 - d; if (o <= 0) continue; const k = o * dt * 5 / d, i1 = !auto(a) && auto(b) ? 0 : 1, i2 = !auto(b) && auto(a) ? 0 : 1; a.x -= dx * k * i1; a.y -= dy * k * i1; b.x += dx * k * i2; b.y += dy * k * i2; }
    const B = I.filter((it) => (it.st === LOOSE && !(it.car >= 0)) || (it.st === HELD && it.heavy)), wax = h === 'wax';
    P.forEach((p) => { p.give = p.held && p.held.heavy ? 1 : squeeze(p, p.in.m, dt); });
    for (const it of B) for (const p of P) {
      if (p.held === it || p.down > 0 || (it.heavy && p.held && p.held.heavy)) continue; if (Math.abs(p.x - it.x) > 1.6 || Math.abs(p.y - it.y) > 1.6) continue; const [x, y, u] = along(it, p), dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || .01, o = it.r * .9 + R - d; if (o <= 0) continue;
      if (it.heavy) { const k = o * Math.min(1, dt * (it.st === HELD ? 5 : 9)) / d * p.give; p.x -= dx * k; p.y -= dy * k; if (wax && it.st === LOOSE && inside(it.x, it.y)) [1 - u, u].forEach((w, j) => { const c = it.c[j]; if (c) { c.vx += dx / d * o * w * 26 * dt; c.vy += dy / d * o * w * 26 * dt; } }); } else if (it.st === LOOSE && !it.S.run) { const c = it.c[0], k = o * Math.min(1, dt * 16) / d; c.x += dx * k; c.y += dy * k; if (wax) { c.vx += dx / d * o * 40 * dt; c.vy += dy / d * o * 40 * dt; } }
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
    g.rest -= dt; g.hold -= dt; if (g.rest > 0) { g.y += (Math.sin(t * 2 + g.x) * .2) * dt; g.x += Math.cos(t * .7 + g.y) * .3 * dt; return; } let gx = g.x, gy = g.y, v = T.ghost;
    if (g.got) { [gx, gy] = g.home; v = T.ghost * 1.15; const it = g.got; it.c[0].x = it.x = g.x; it.c[0].y = it.y = g.y; const p = g.hold > 0 ? null : P.find((q) => !(q.down > 0) && Math.hypot(q.x - g.x, q.y - g.y) < .85), there = Math.hypot(gx - g.x, gy - g.y) < .2; if (p || there) { it.ghost = 0; it.st = LOOSE; g.got = null; g.rest = p ? 6 : 3.5; land(it); say(p ? 'boo' : 'put', g.x, g.y, p ? { id: p.id } : {}); return; } } else {
      const L = P.filter((p) => p.held && !p.held.heavy && !(p.down > 0) && t - p.got > .8 && p.y < M.truck.y - .8).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0], boo = P.find((p) => !p.held && Math.hypot(p.x - g.x, p.y - g.y) < .7);
      if (boo) { g.rest = 5; return say('boo', g.x, g.y, { id: boo.id }); } if (L) { gx = L.x; gy = L.y; if (Math.hypot(L.x - g.x, L.y - g.y) < .62) { const it = L.held; let_go(L, true); it.st = HELD; it.ghost = 1; g.got = it; g.hold = 1.1; const S = []; M.rows.forEach((r, y) => [...r].forEach((c, x) => { if (INSIDE(c) && y < 3) S.push([x, y]); })); g.home = S[Math.floor(rnd() * S.length)]; return say('steal', g.x, g.y, { id: L.id }); } } else { gx = M.w / 2 + Math.cos(t * .5 + ghosts.indexOf(g) * 3) * M.w * .35; gy = 3 + Math.sin(t * .8) * 2; }
    } const d = Math.hypot(gx - g.x, gy - g.y) || 1, m = Math.min(d, v * dt); if (Math.abs(gx - g.x) > .05) g.s = gx > g.x ? 1 : -1; g.x += (gx - g.x) / d * m; g.y += (gy - g.y) / d * m;
  }
  // Trampolines throw whatever touches them into the truck. People only get a hop out of it.
  function spring() {
    M.tramps.forEach(([a, b]) => {
      I.forEach((it) => { if ((it.st === LOOSE || (it.st === HELD && it.heavy)) && it.c.some((c) => Math.hypot(c.x - a, c.y - b) < .72)) bounce(it, it.by.length ? it.by.slice() : it.last ? [it.last] : []); });
      P.forEach((p) => { if (p.down > 0 || (p.held && p.held.heavy)) return; const near = Math.hypot(p.x - a, p.y - b) < .66; if (near && p.held) bounce(p.held, [p]); if (near && !(p.hop > 0)) { p.hop = .62; say('hop', p.x, p.y); } });
    });
  }
  // The machine in the corner: big things go in, small ones come out. Whoever pulled it in is holding it.
  function shrink() { const [a, b] = M.zap; I.forEach((it) => { if (!it.heavy || (it.st !== LOOSE && it.st !== HELD) || !it.c.some((c) => Math.hypot(c.x - a, c.y - b) < .8)) return; const who = it.by.slice(); who.forEach((p) => let_go(p, true)); it.st = LOOSE; it.x = a; it.y = b; feather(it); it.small = 1; it.moved = t; say('zap', a, b); const p = who.find((q) => !auto(q)) || who[0]; if (p) { p.vx = p.vy = 0; grab(p, it); p.rest = TWICE; } }); }
  // The door that has to be held: open while something's on a mat, and three seconds longer.
  const onMat = (m, x, y) => Math.hypot(m[0] - x, m[1] - y) < .62; kit.plug = () => M.mats.length > 0 && I.some((it) => it.st === LOOSE && it.c.some((c) => M.mats.some((m) => onMat(m, c.x, c.y)))); kit.plugs = (it) => it.st === LOOSE && M.mats.some((m) => it.c.some((c) => onMat(m, c.x, c.y)));
  function mats() { if (P.some((p) => !(p.down > 0) && M.mats.some((m) => onMat(m, p.x, p.y))) || I.some((it) => it.st === HELD && it.heavy && kit.plugs(Object.assign({}, it, { st: LOOSE }))) || kit.plug()) held = t + 3; const busy = G.gates.a.some((q) => P.some((p) => Math.abs(p.x - q.x) < .75 && Math.abs(p.y - q.y - .5) < .5) || I.some((it) => (it.st === LOOSE || it.st === HELD) && it.c.some((c) => Math.abs(c.x - q.x) < .85 && Math.abs(c.y - q.y - .5) < .55))), shut = t > held && !busy; if (shut !== G.a) { G.set(0, shut, false); say('gate', M.w / 2 - .5, G.gates.a[0].y + .5); } }
  // Bantay is on a chain. He naps, pricks up his ears, and is awake for a while. st: 0 asleep, 1 about to wake up, 2 awake.
  function guard(dt) {
    const [a, b, far] = M.dog, near = (p) => Math.hypot(p.x - a, p.y - b) < far; if (t > dog.at) { dog.st = (dog.st + 1) % 3; dog.at = t + [7.5, 1.2, T.bark][dog.st]; if (dog.st === 1) say('growl', dog.x, dog.y); if (dog.st === 2) say('bark', dog.x, dog.y); } let gx = a, gy = b;
    if (dog.st === 2 && (dog.rest -= dt) <= 0) {
      const p = P.filter((q) => !(q.down > 0) && near(q)).sort((q, w) => Math.hypot(q.x - dog.x, q.y - dog.y) - Math.hypot(w.x - dog.x, w.y - dog.y))[0]; if (p) { gx = p.x; gy = p.y; if (Math.hypot(p.x - dog.x, p.y - dog.y) < .7) { let_go(p); p.toss = 0; p.down = .8; const d = Math.hypot(p.x - a, p.y - b) || 1; p.vx = (p.x - a) / d * 5; p.vy = (p.y - b) / d * 5; dog.rest = 1.3; say('bark', p.x, p.y, { id: p.id }); } }
    } const d = Math.hypot(gx - dog.x, gy - dog.y), m = Math.min(d, 4.6 * dt); if (dog.st === 2 && d > .02) { dog.x += (gx - dog.x) / d * m; dog.y += (gy - dog.y) / d * m; if (Math.abs(gx - dog.x) > .05) dog.s = gx > dog.x ? 1 : -1; } else if (dog.st !== 2) { dog.x += (a - dog.x) * dt * 3; dog.y += (b - dog.y) * dt * 3; }
  }
  // The train takes whatever is on its track, one thing to a wagon, and drops it in the truck when it comes by.
  function railway() {
    const Q = cars.map((_, i) => M.track.at(t * TRAIN - .95 * (i + 1)));
    cars.forEach((n, i) => { const it = I[n], [x, y, a] = Q[i]; if (it) { if (it.st !== LOOSE || it.by.length) { cars[i] = -1; it.car = -1; it.z = 0; return; } it.x = x; it.y = y; it.a = it.long ? a : 0; it.z = .3; it.c.forEach((c, j) => { const e = it.long ? (j ? .5 : -.5) * it.long : 0; c.x = x + Math.cos(a) * e; c.y = y + Math.sin(a) * e; c.vx = c.vy = 0; }); if (inTruck(x, y, 1.3)) load(it, []); return; }
      const g = I.find((o) => o.st === LOOSE && !(o.car >= 0) && !o.by.length && !(o.off > t) && t - o.moved > .25 && o.c.some((c) => Math.hypot(c.x - x, c.y - y) < .55)); if (g) { cars[i] = g.i; g.car = i; say('hopon', x, y); } });
    const [ex, ey, ea] = M.track.at(t * TRAIN); P.forEach((p) => { if (p.held && p.held.heavy) return; [[ex, ey], ...Q].forEach(([x, y]) => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy); if (d > .6) return; const s = Math.sign(-dx * Math.sin(ea) + dy * Math.cos(ea)) || 1; p.x -= Math.sin(ea) * s * dt60; p.y += Math.cos(ea) * s * dt60; }); }); const bell = Math.floor(t / 9); if (bell !== kit.bell) { kit.bell = bell; say('toot', ex, ey); }
  }
  const dt60 = .05;
  /* Things that ride on something. it.on = on what (SLEIGH, or which stretcher), it.car = in which place. */
  const SLEIGH = 99, aboard = (on) => I.filter((it) => it.car >= 0 && it.on === on && it.st === LOOSE);
  function hopOn(it, on) { const L = aboard(on), who = it.by[0]; let n = 0; while (L.some((o) => o.car === n)) n++; it.by.slice().forEach((p) => { p.held = null; p.toss = 0; p.rest = TWICE; p.vx = p.vy = 0; }); it.by = []; if (who) { it.last = who; it.lastAt = t; } it.st = LOOSE; it.on = on; it.car = n; it.a = 0; it.pen = null; it.moved = t; say('hopon', it.x, it.y, who ? { id: who.id } : {}); }
  const sit = (it, x, y, z) => { const dx = x - it.x, dy = y - it.y; it.x = x; it.y = y; it.z = z; it.c.forEach((c) => { c.x += dx; c.y += dy; c.vx = c.vy = 0; }); };
  // Santa's sleigh: whatever comes close enough goes on it. Full, or six seconds after the first thing, it flies to the truck and comes back. st: 0 waiting, 1 flying there, 2 coming back.
  function santa(dt) {
    const S = kit.sleigh, [a, b] = M.sleigh, most = 3 + size; if (!S.st) {
      for (const it of I) { if (aboard(SLEIGH).length >= most) break; if (it.S.run || it.ghost || it.on !== undefined || (it.st !== LOOSE && it.st !== HELD) || !it.c.some((c) => Math.hypot(c.x - a, (c.y - b) * 1.15) < .98)) continue; if (!aboard(SLEIGH).length) S.at = t; hopOn(it, SLEIGH); }
      const n = aboard(SLEIGH).length; if (n && (n >= most || t - S.at > 6) && t - S.at > .5) { S.st = 1; S.go = 0; say('fly', a, b); }
    } else { S.go = Math.min(1, S.go + dt / (S.st === 1 ? 1.5 : 1.7)); const e = S.go * S.go * (3 - 2 * S.go), f = S.st === 1 ? e : 1 - e, u = M.truck.x + M.truck.w / 2 - .5, v = M.truck.y + .5; S.x = a + (u - a) * f; S.y = b + (v - b) * f; S.s = S.st === 1 ? 1 : -1; if (S.go >= 1) { if (S.st === 1) { aboard(SLEIGH).forEach((it) => load(it, [])); S.st = 2; S.go = 0; } else { S.st = 0; S.x = a; S.y = b; S.s = 1; } } }
    aboard(SLEIGH).forEach((it) => sit(it, S.x + (it.car - (most - 1) / 2) * .46, S.y - .08 + (it.car % 2) * .16, soar(M, S.y) + .42));
  }
  // The witch's pot: whoever gets to it first when it glows, with empty hands, is a giant for a while. A giant counts for three.
  function witch() { const B = kit.brew; if (t < B.at) return; const p = P.find((q) => !q.held && !(q.down > 0) && !(q.giant > 0) && Math.hypot(q.x - M.brew[0], q.y - M.brew[1]) < .95); if (!p) return; p.giant = GIANT; B.at = t + (size ? 6 : 9); say('gulp', p.x, p.y, { id: p.id }); }
  // The elephant walks up and down in front of the cart. Whatever is close to her trunk, she throws in.
  function elephant(dt) {
    const E = kit.eleph, [a, b, n] = M.eleph; if (t < E.at - .35) return; E.x += E.s * dt; if (E.x > a + n || E.x < a) { E.s = E.x < a ? 1 : -1; E.x = clamp(E.x, a, a + n); } if (t < E.at) return;
    const it = I.filter((q) => (q.st === LOOSE || q.st === HELD) && !q.ghost && q.on === undefined && q.c.some((c) => Math.hypot(c.x - E.x, c.y - b) < 1.15 + (q.heavy ? .2 : 0))).sort((p, q) => Math.hypot(p.x - E.x, p.y - b) - Math.hypot(q.x - E.x, q.y - b))[0]; if (!it) return; const who = it.by.length ? it.by.slice() : [it.last].filter((p) => p && P.includes(p)); it.x = E.x + E.s * .7; it.y = b; E.at = t + 1.1; bounce(it, who, 'trunk');
  }
  // The wave. When it turns around, everything that lies on the sand goes along.
  const sand = (it) => M.at(Math.round(it.x), Math.round(it.y)) === '.'; kit.sand = sand;
  function waves(dt) {
    const s = tide(t).st, was = tide(Math.max(0, t - dt)).st; if (s === was) return; if (s === 1) say('swell', M.w / 2, M.truck.y); if (s === 2) say('splash', M.w / 2 - .5, M.truck.y - .8); if (s !== 3) return; const q = G.truck;
    I.forEach((it) => { if (it.st !== LOOSE || it.on !== undefined || !sand(it)) return; const w = P.indexOf(it.last); it.st = AIR; it.moved = t; it.arc = { x: it.x, y: it.y, u: clamp(it.x, q.x0 + .9, q.x1 - .9), v: q.y0 + .5, s: 0, d: .75 + Math.abs(q.y0 - it.y) * .16, h: .3, who: w < 0 ? [] : [w] }; });
  }
  // The floor is lava.
  function burn(dt) { const L = lava(M, t), b = lava(M, Math.max(0, t - dt)); if (L.st === 1 && !b.st) say('glow', L.z[0] + L.z[2] / 2 - .5, L.z[1] + L.z[3] / 2 - .5); if (L.st !== 2 || L.s < 5.75) return; P.forEach((p) => { if (p.down > 0 || p.safe > t || !inZone(L.z, p.x, p.y)) return; if (p.held) let_go(p); p.toss = 0; p.hop = .6; p.down = .55; p.safe = t + 3.4; say('burn', p.x, p.y, { id: p.id }); }); }
  // The giant's hand. 0 nowhere, 1 its shadow, 2 it comes down, 3 it's on its way to the truck with up to three things.
  const HAND = 98;
  function reach(dt) {
    const H = kit.hand, tx = M.truck.x + M.truck.w / 2 - .5, ty = M.truck.y + .5, on = aboard(HAND); if (H.st === 3) { const f = clamp(1 - (H.at - t) / 1.5, 0, 1), e = f * f * (3 - 2 * f); H.x = H.x0 + (tx - H.x0) * e; H.y = H.y0 + (ty - H.y0) * e; on.forEach((it) => sit(it, H.x + it.ox, H.y + it.oy, Math.min(1, f * 4) * 1.9 * (1 - Math.max(0, f - .8) * 3))); } if (t < H.at) return;
    if (!H.st) { const L = I.filter((it) => it.st === LOOSE && !it.ghost && it.on === undefined && it.y < M.truck.y - 1.6), big = L.filter((it) => it.heavy), O = big.length ? big : L; if (!O.length) { H.at = t + 1; return; } const it = O[Math.floor(rnd() * O.length)]; H.x = clamp(it.x, .4, M.w - 1.4); H.y = Math.max(.5, it.y); H.st = 1; H.at = t + 4.2; return say('shade', H.x, H.y); }
    if (H.st === 1) { H.st = 2; H.at = t + .45; return; }
    if (H.st === 2) { I.filter((it) => (it.st === LOOSE || it.st === HELD) && !it.ghost && it.on === undefined && it.c.some((c) => Math.hypot(c.x - H.x, c.y - H.y) < 1.15)).sort((p, q) => Math.hypot(p.x - H.x, p.y - H.y) - Math.hypot(q.x - H.x, q.y - H.y)).slice(0, 3).forEach((it) => { const dx = it.x - H.x, dy = it.y - H.y; hopOn(it, HAND); it.ox = dx * .5; it.oy = dy * .5; }); say('scoop', H.x, H.y); H.st = aboard(HAND).length ? 3 : 0; H.x0 = H.x; H.y0 = H.y; H.at = t + (H.st ? 1.5 : 2); return; }
    on.forEach((it) => load(it, [])); H.st = 0; H.at = t + (size ? 2.4 : 3.4);
  }
  // Bubbles: you float over the walls for a while.
  function bubbles(dt) { P.forEach((p) => { if (p.float > 0) { p.float -= dt; if (p.float <= 0) { G.shove(p, R); G.shove(p, R); say('popped', p.x, p.y, { id: p.id }); } return; } if (p.down > 0 || (p.held && p.held.heavy) || p.dry > t || !M.vents.some(([a, b]) => Math.hypot(p.x - a, p.y - b) < .7)) return; p.float = FLOAT; p.dry = t + FLOAT + 1.5; say('bubble', p.x, p.y, { id: p.id }); }); }
  // The teacher: her back is turned, she's about to turn around, she's looking. Walking in the hallway while she looks gets you caught. Just holding on to something doesn't.
  kit.hall = (x, y) => !!M.teach && M.at(Math.round(x), Math.round(y)) === 'h';
  function watch() {
    const W = kit.teach; if (t > W.at) { W.st = (W.st + 1) % 3; W.at = t + [6.5, 1.3, 2.4][W.st]; if (W.st === 1) say('turn', ...M.teach); if (W.st === 2) { W.since = t; say('stare', ...M.teach); } } if (W.st !== 2 || t - W.since < .45) return;
    P.forEach((p) => { if (p.down > 0 || p.in.m < .12 || !kit.hall(p.x, p.y) || p.safe > t) return; if (p.held) let_go(p); p.toss = 0; p.vx = p.vy = 0; p.down = .9; p.safe = t + 2; say('caught', p.x, p.y, { id: p.id }); });
  }
  // The drawbridge. Before it's up, whatever is still on it slides off on the nearest side. Nothing stays in the water.
  function drawbridge(dt) {
    const [down, up] = K.span, s = t % (down + up), [bx, bw, by, bh] = M.bridge, y0 = by - .5, y1 = by + bh - .5, mid = (y0 + y1) / 2; kit.horn = s > down - 1.8 && s < down ? 1 : 0; if (kit.horn && s - dt <= down - 1.8) say('gong', bx + bw / 2 - .5, mid);
    if (s < down) { if (G.a) { G.set(0, false, false); say('gate', bx + bw / 2 - .5, mid); } return; } if (G.a) return; let free = true; const late = s > down + .9, on = (y, r) => y > y0 - r && y < y1 + r, off = (y, r, far) => (far < mid ? (late ? y0 - r - .02 : Math.max(y0 - r - .02, y - 7 * dt)) : late ? y1 + r + .02 : Math.min(y1 + r + .02, y + 7 * dt));
    P.forEach((p) => { if ((p.held && p.held.heavy) || !on(p.y, .38)) return; free = late; p.y = off(p.y, .4, p.y); }); I.forEach((it) => { if ((it.st !== LOOSE && it.st !== HELD) || (it.st === HELD && !it.heavy) || !it.c.some((c) => on(c.y, it.r + .1))) return; free = free && late; const edge = it.y < mid ? Math.max(...it.c.map((c) => c.y)) : Math.min(...it.c.map((c) => c.y)), d = off(edge, it.r + .12, it.y) - edge; it.c.forEach((c) => { c.y += d; c.vy = 0; }); it.y += d; it.by.forEach((p) => { p.y += d; if (late && on(p.y, .38)) p.y = off(p.y, .4, it.y); }); });
    if (free) { G.set(0, true, false); say('gate', bx + bw / 2 - .5, mid); }
  }
  // Stretchers. What you put down on one stays on it, and at the truck everything goes in at once. An empty one rolls back to where it came from.
  const gurneys = I.filter((it) => it.S.cart); kit.load4 = (c) => aboard(c.i).length; kit.seats = SEATS; kit.gurneys = gurneys;
  kit.full = (c) => { const n = aboard(c.i).length; return n >= 3 || (n > 0 && (t - (c.fed || 0) > 5 || !I.some((it) => it.st === LOOSE && !it.S.cart && it.on === undefined))); };
  function wards(dt) {
    gurneys.forEach((c, j) => {
      const [hx, hy] = M.carts[j]; for (const it of I) { if (aboard(c.i).length >= SEATS) break; if (it.st !== LOOSE || it.heavy || it.S.run || it.on !== undefined || !it.last || t - it.lastAt > 1.6) continue; const [x, y] = along(c, it.c[0]); if (Math.hypot(it.c[0].x - x, it.c[0].y - y) < .68) { c.fed = t; hopOn(it, c.i); } }
      const L = aboard(c.i), ca = Math.cos(c.a), sa = Math.sin(c.a); L.forEach((it) => { const u = (it.car - 1.5) * .36; sit(it, c.x + ca * u, c.y + sa * u + .01, .5); });
      if (L.length && c.c.some((q) => inTruck(q.x, q.y, c.r + .42))) { const by = c.by.slice(); L.forEach((it) => load(it, [...new Set([...by, it.last].filter((p) => p && P.includes(p)))])); by.forEach((p) => { let_go(p, true); p.rest = TWICE; }); c.off2 = 1; c.moved = t; say('swish', c.x, c.y); }
      if (c.by.length || L.length || c.st !== LOOSE || Math.hypot(c.x - hx, c.y - hy) < (c.roll ? .12 : .6)) { c.roll = 0; if (!c.by.length) c.off2 = 0; return; } if (t - c.moved < (c.off2 ? .35 : 6)) return; if (!c.roll && t - (c.told || -9) > 6) { c.told = t; say('roll', c.x, c.y); } c.roll = (c.roll || 0) + dt;
      const W = wayTo(kit, 'cart' + j, hx, hy), i = clamp(Math.round(c.y), 0, M.h1 - 1) * M.w + clamp(Math.round(c.x), 0, M.w - 1), n = W.next[i], u = n < 0 ? hx : n % M.w, v = n < 0 ? hy : Math.floor(n / M.w), d = Math.hypot(u - c.x, v - c.y) || 1, m = 3.2 * dt;
      if (c.roll > 9) { const dx = hx - c.x, dy = hy - c.y; c.c.forEach((q) => { q.x += dx; q.y += dy; }); c.x = hx; c.y = hy; c.roll = 0; return; } c.c.forEach((q) => { q.vx = q.vy = 0; q.x += (u - c.x) / d * Math.min(m, d); q.y += (v - c.y) / d * Math.min(m, d); G.shove(q, c.r * .6); });
    });
  }
  // Left outside too long, the furniture walks home.
  function homesick(it, dt) { if (it.by.length || !M.out(it.x, it.y) || t - it.moved < 3.4) { it.walk = 0; return; } const W = inward(kit), i = clamp(Math.round(it.y), 0, M.h1 - 1) * M.w + clamp(Math.round(it.x), 0, M.w - 1), j = W.next[i]; if (j < 0) return; if (!it.walk) { it.walk = 1; say('sneak', it.x, it.y); } const u = j % M.w, v = Math.floor(j / M.w), d = Math.hypot(u - it.x, v - it.y) || 1, m = (it.heavy ? .7 : 1) * dt; it.c.forEach((c) => { c.x += (u - it.x) / d * m; c.y += (v - it.y) / d * m; G.shove(c, it.r * .7); }); }

  /* ---------- surprises ---------- */
  // Without a time of its own (-1) a surprise waits for the race: it comes when either house has packed enough, for both at the same moment (hurry in movers.js). In a slow round it comes anyway.
  kit.next = () => { const i = X.findIndex((e) => e[0] < 0); if (i < 0) return -1; const before = i ? X[i - 1][0] : 0; return t < before + (i ? 11 : 9) ? -1 : t > 38 + i * 36 || packed / kit.total >= (i + .8) / (X.length + .9) ? i : -1; };
  kit.call = (i) => { if (X[i] && X[i][0] < 0) X[i][0] = t + WARN; };
  const nest = (() => { const L = []; M.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 's') L.push([x, y]); })); const a = L.reduce((q, c) => q + c[0], 0) / L.length, b = L.reduce((q, c) => q + c[1], 0) / L.length; return L.sort((p, q) => Math.hypot(p[0] - a, p[1] - b) - Math.hypot(q[0] - a, q[1] - b))[0]; })(); kit.nest = nest;
  function surprise(dt) {
    if (told < X.length && X[told][0] >= 0 && t >= X[told][0] - WARN) say('warn', M.w / 2 - .5, M.truck.y - 2, { n: Object.keys(SURPRISES).indexOf(X[told++][1]) + 1 });
    if (due < X.length && X[due][0] >= 0 && t >= X[due][0]) {
      const k = X[due++][1]; if (k === 'rain') say('rain', M.w / 2, M.truck.y - 2); else if (k === 'quake') say('quake', M.w / 2, M.truck.y - 2); else if (k === 'snack') { kit.plate = nest.slice(); kit.plateAt = t; say('snack', ...nest); } else if (k === 'tita') tita = { x: nest[0], y: nest[1], s: 1, st: 0, got: null, end: 0 };
      else if (k === 'gift') { const S = []; M.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '.' && !M.tramps.concat(M.mats).some((q) => Math.hypot(q[0] - x, q[1] - y) < 1.4)) S.push([x, y]); })); I.filter((it) => it.st === GIFT).forEach((it, j) => { const [x, y] = S.length ? S.splice((j * 7 + Math.floor(rnd() * 3)) % S.length, 1)[0] : nest; it.st = FALL; it.z = 5 + j * .8; it.x = it.c[0].x = x; it.y = it.c[0].y = y; }); say('gift', M.w / 2, M.truck.y - 2); }
    }
    if (G.quake && (kit.jolt = (kit.jolt || 0) - dt) <= 0) { kit.jolt = .3; I.forEach((it) => { if (it.st !== LOOSE || it.car >= 0) return; const a = rnd() * TAU, v = it.heavy ? 2.6 : 4.2; it.c.forEach((c) => { c.vx += Math.cos(a) * v; c.vy += Math.sin(a) * v; }); }); }
    kit.boost = Math.max(0, kit.boost - dt); if (kit.plate) { const p = P.find((q) => !(q.down > 0) && Math.hypot(q.x - kit.plate[0], q.y - kit.plate[1]) < .8); if (p) { kit.plate = null; kit.boost = LASTS.snack; say('yum', p.x, p.y, { id: p.id }); } } if (tita) visit(dt);
  }
  // Tita walks out to the truck, takes one small thing back out, and carries it home. She hands it over to whoever walks into her. st: 0 on her way, 1 carrying, 2 leaving.
  function visit(dt) {
    const T2 = tita, q = G.truck; let gx = clamp(M.w / 2 - .5, q.x0 + .5, q.x1 - .5), gy = q.y0 - .45, v = 2.5; if (T2.st === 1) { [gx, gy] = nest; v = 1.9; } if (T2.st === 2) { if ((T2.end -= dt) <= 0) { tita = null; } return; }
    const d = Math.hypot(gx - T2.x, gy - T2.y), m = Math.min(d, v * dt); if (d > .01) { T2.x += (gx - T2.x) / d * m; T2.y += (gy - T2.y) / d * m; if (Math.abs(gx - T2.x) > .1) T2.s = gx > T2.x ? 1 : -1; }
    if (!T2.st && d < .15) { const L = I.filter((it) => it.st === IN && !it.S.run && it.S.w === 1).sort((a, b) => (b.k === 'lamp') - (a.k === 'lamp') || (b.k === 'plant') - (a.k === 'plant') || b.at - a.at), it = L[0]; if (!it) { T2.st = 2; T2.end = 1.4; return say('tsk', T2.x, T2.y); } it.st = HELD; it.ghost = 1; it.by = []; gaps.push(it.slot); packed--; kit.packedW -= it.S.w; T2.got = it; T2.st = 1; T2.end = 1.1; it.x = it.c[0].x = T2.x; it.y = it.c[0].y = T2.y; return say('mine', T2.x, T2.y, { t: it.i }); }
    const it = T2.got; if (!it) return; it.x = it.c[0].x = T2.x; it.y = it.c[0].y = T2.y; T2.end -= dt; const p = T2.end > 0 ? null : P.filter((o) => !(o.down > 0)).find((o) => Math.hypot(o.x - T2.x, o.y - T2.y) < .85); if (!p && d > .15) return;
    it.ghost = 0; it.st = LOOSE; it.c[0].vx = it.c[0].vy = 0; it.moved = t; T2.got = null; T2.st = 2; T2.end = 1.6; say(p ? 'hand' : 'put', T2.x, T2.y, p ? { id: p.id } : {}); if (p && !p.held) { grab(p, it); p.rest = TWICE; } else land(it);
  }
  // There's more upstairs. It comes down when there's room for it.
  function attic(dt) {
    I.forEach((it) => { if (it.st !== FALL) return; it.z -= dt * 5.2; if (it.z <= 0) { it.z = 0; it.st = LOOSE; it.moved = t; it.c.forEach((c) => G.shove(c, it.r)); say('thud', it.x, it.y); } }); if ((atticAt -= dt) > 0) return; const up = I.find((it) => it.st === ATTIC); if (!up) return; const out = I.filter((it) => (it.st < IN || it.st === FALL) && !it.S.cart && it.on === undefined).length; if (out >= T.floor[size]) return; atticAt = .7;
    const S = []; M.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (INSIDE(ch) && !M.beltAt(x, y) && !M.chutes.some((c) => Math.hypot(c[0] - x, c[1] - y) < 1.5)) S.push([x, y, up.S.in.includes(ch.toLowerCase()) ? 0 : 1, ch]); }));
    const L = S.filter(([x, y, , ch]) => (!up.long || M.at(x + 1, y) === ch) && [0, up.long ? 1 : 0].every((d) => !P.some((p) => Math.hypot(p.x - x - d, p.y - y) < .8) && !I.some((q) => q.st !== IN && q.st !== ATTIC && q.st !== GIFT && q.c.some((c) => Math.hypot(c.x - x - d, c.y - y) < .8)))).sort((a, b) => a[2] - b[2]); if (!L.length) return; const own = L.filter((q) => q[2] === L[0][2]), [x, y] = own[Math.floor(rnd() * own.length)];
    up.st = FALL; up.z = 5; up.a = 0; up.x = x + (up.long ? .5 : 0); up.y = y; up.c.forEach((c, j) => { c.x = up.long ? up.x + (j ? 1 : -1) * up.long / 2 : x; c.y = y; c.vx = c.vy = 0; }); say('creak', up.x, up.y);
  }

  /* ---------- a step ---------- */
  kit.step = (dt) => {
    t += dt; kit.push = current(t); weather(G, t, X); surprise(dt); if (K.every && K.go) park(dt); else if (K.every) gates(dt); if (M.mats.length) mats(); if (dog) guard(dt); if (M.track) railway(); if (M.bridge) drawbridge(dt); if (M.teach) watch(); if (M.brew) witch(); if (M.lava.length) burn(dt); if (M.vents.length) bubbles(dt); if (M.wave) waves(dt); if (M.road.length > 1 && !K.go) traffic(dt); if ((planned -= dt) <= 0) { planned = .35; plan(kit); } P.forEach((p) => { if (auto(p)) think(kit, p, dt, rnd); }); P.forEach((p) => move(p, dt));
    I.forEach((it) => { if (it.st === AIR) return fly(it, dt); if (it.car >= 0) return; if (K.home && it.st === LOOSE) homesick(it, dt); if (it.st === LOOSE && it.ai && !it.by.length) roam(it, dt); else if ((it.st === LOOSE || it.st === HELD) && it.heavy) haul(it, dt); else if (it.st === LOOSE) drift(it, dt); if ((it.st === LOOSE && !(it.S.run && it.pen)) || (it.st === HELD && it.heavy)) { if (it.c.some((c) => inTruck(c.x, c.y, it.r + (it.by.length ? .4 : .24))) && !it.S.cart) load(it, it.by.slice()); } });
    shoves(dt); if (M.chutes.length) fall(dt); if (M.tramps.length) spring(); if (M.zap) shrink(); if (M.sleigh) santa(dt); if (M.eleph) elephant(dt); if (M.hand) reach(dt); if (gurneys.length) wards(dt); ghosts.forEach((g) => haunt(g, dt)); attic(dt);
    P.forEach((p) => { p.hop = Math.max(0, (p.hop || 0) - dt); if (p.giant > 0) p.giant -= dt; finger(p, dt); if (!p.bot) { verb(p); p.calm += dt; if (p.in.m > .12) p.calm = Math.max(0, p.calm - dt * 1.6); if ((p.ask = (p.ask || 0) - dt) <= 0 || (p.tip && p.tip.held !== p.held)) { p.ask = .25; p.tip = packed < T.coach || p.calm > 4 || kit.left <= 3 ? advise(kit, p) : null; } } });
  };
  // Everything there is to see, for the drawing and for the phones (movers-wire.js packs it).
  kit.snap = () => ({
    t, x: X.map((e) => e[0]), tx: G.tx, a: G.a ? 1 : 0, b: G.b ? 1 : 0, push: kit.push, horn: kit.horn, packed, total: kit.total, boost: kit.boost > 0 ? 1 : 0, plate: kit.plate, glass: Object.keys(glass).map(Number), ride: ride && [ride.x, ride.y, ride.s], ghosts: ghosts.map((g) => [g.x, g.y, g.s, g.got ? 2 : g.rest > 0 ? 0 : 1]).concat(dog ? [[dog.x, dog.y, dog.s, 3 + dog.st]] : [], tita ? [[tita.x, tita.y, tita.s, 6 + tita.st]] : [], M.teach ? [[...M.teach, 1, 9 + kit.teach.st]] : [], M.brew ? [[...M.brew, 1, t < kit.brew.at ? 12 : 13]] : [], kit.sleigh ? [[kit.sleigh.x, kit.sleigh.y, kit.sleigh.s, 14 + kit.sleigh.st]] : [], kit.eleph ? [[kit.eleph.x, M.eleph[1], kit.eleph.s, t < kit.eleph.at - .35 ? 18 : 17]] : [], kit.hand && kit.hand.st ? [[kit.hand.x, kit.hand.y, 1, 18 + kit.hand.st]] : []), // 0-2 a ghost, 3-5 the dog, 6-8 tita, 9-11 the teacher, 12 and 13 the witch's pot, 14-16 the sleigh, 17 and 18 the elephant, 19-21 the giant's hand
    P: P.map((p) => ({ id: p.id, x: p.x, y: p.y, dir: p.dir, held: p.held ? p.held.i : -1, big: p.held && p.held.heavy ? 1 : 0, down: p.down > 0 ? 1 : 0, strain: p.strain ? 1 : 0, toss: p.toss > .12 ? 1 : 0, verb: p.verb, aim: p.aim ? p.aim.i : -1, away: p.away ? 1 : 0, hop: p.hop > 0 ? 1 : 0, giant: p.giant > 0 ? (p.giant < 2.5 ? 2 : 1) : p.float > 0 ? 3 : 0, tip: !p.tip ? -1 : p.tip.mat !== undefined ? MAT_TIP + p.tip.mat : p.tip.it ? p.tip.it.i : TRUCK_TIP })),
    I: I.map((it) => ({ st: it.st, x: it.x, y: it.y, a: it.a, z: it.z, n: muscle(it), need: it.heavy ? needs(it) : 1, slot: it.slot || 0, small: it.small ? 1 : 0 }))
  });
  // The whole house as plain text, for a page that's reloaded while the game is paused. Loading it into a new house of the same round carries on right there. What the computer was planning isn't in it: it thinks again.
  const idx = (it) => (it ? it.i : -1), who = (p) => P.indexOf(p), KEPT = ['horn', 'push', 'best', 'packedW', 'boost', 'plate', 'plateAt', 'jolt', 'bell', 'sleigh', 'brew', 'teach', 'eleph', 'hand'];
  kit.save = () => JSON.parse(JSON.stringify({
    t, ride, nextRide, lane, packed, atticAt, slide, slots, gaps, due, told, held, dog, cars, x: X.map((e) => e[0]), tita: tita && Object.assign({}, tita, { got: idx(tita.got) }), ground: [G.tx, G.a, G.b], glass, kit: Object.fromEntries(KEPT.map((k) => [k, kit[k]])), ghosts: ghosts.map((g) => Object.assign({}, g, { got: idx(g.got) })),
    I: I.map((it) => Object.assign({}, it, { S: 0, by: it.by.map(who), from: who(it.from), to: who(it.to), last: who(it.last), way: null })), P: P.map((p) => Object.assign({}, p, { held: idx(p.held), aim: null, tip: null, ai: null, in: null }))
  }));
  kit.load = (v) => {
    ({ t, ride, nextRide, lane, packed, atticAt, slide, slots, gaps, due, told, held, dog } = v); tita = v.tita && Object.assign(v.tita, { got: I[v.tita.got] || null }); cars.splice(0, 9, ...v.cars); planned = 0; events = []; (v.x || []).forEach((at, i) => { if (X[i]) X[i][0] = at; }); G.set(...v.ground); Object.assign(glass, v.glass); KEPT.forEach((k) => { kit[k] = v.kit[k]; });
    P.length = 0; P.push(...v.P.map((p) => Object.assign(p, { held: I[p.held] || null, ai: { wait: 0 }, in: { a: 0, m: 0, on: false }, press: 0 })));
    v.I.forEach((s, i) => { const S = I[i].S; Object.assign(I[i], s, { S, by: s.by.map((n) => P[n]).filter(Boolean), from: P[s.from] || null, to: P[s.to] || null, last: P[s.last] || null }); }); weather(G, t, X); ghosts.length = 0; ghosts.push(...v.ghosts.map((g) => Object.assign(g, { got: I[g.got] || null }))); P.forEach((p) => { if (!p.bot) verb(p); });
  };
  kit.take = () => { const e = events; events = []; return e; }; P.forEach(verb); return kit;
}
export const TRUCK_TIP = 90, MAT_TIP = 91, TRAIN = 2.1; // TRAIN = how fast the little train goes, in tiles a second
