// A heist, without a picture: who stands where, who has what, what the torches fall on. It runs on the leader's device, in steps of a sixtieth of a second, and in Node for the tests.
import { W, H, RUN, GUARD, BODY, TOUCH, LOAD, DASH, BEAM, SAFE, CELL, DROP, STAR, NEAR, LEVELS, LOOT, KINDS, CUT, LOCK, FAST, SUGAR, HUG, torch, calmer, TERM, pieces, rng } from './heist-rules.js';
import { mapOf } from './heist-maps.js';
import { think } from './heist-bots.js';
const STEP = 1 / 60, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
const GATE = { u: [0, -1], n: [0, 1], '[': [-1, 0], ']': [1, 0] };
const WAY = { '<': [-1, 0], '>': [1, 0], '^': [0, -1], v: [0, 1] };

/* ---------- the building ---------- */
// tw = the chaos in here, if there is any (CHAOS in heist-rules.js).
export function plan(id, tw = '') {
  const m = mapOf(id), g = m.rows, spots = [], stars = [], exits = [], start = [], cell = [], vents = {}, doors = [], beams = [], belts = [], bush = [], plates = [], racks = [], floor = [], donuts = [], lanterns = [];
  g.forEach((r, y) => [...r].forEach((c, x) => {
    const p = [x + .5, y + .5];
    if (c === '$') spots.push(p); else if (c === '*') stars.push(p); else if (c === 'P') start.push(p); else if (c === 'C') cell.push(p); else if (c === 'p' || c === 'q' || c === 'r') (vents[c] = vents[c] || []).push(p); else if (c === 'A' || c === 'a') doors.push([x, y, c === 'A' ? 0 : 1]); else if (c === 'l' || c === 'm') beams.push([x, y, c === 'l' ? 0 : 1]); else if (WAY[c]) belts.push([x, y, ...WAY[c]]); else if (c === 'h') bush.push(p); else if (c === 'K') plates.push(p); else if (c === 'k') racks.push(p); else if (c === 'e') donuts.push(p); else if (c === 'U') lanterns.push(p); else if (c >= '1' && c <= '4') floor.push([x, y, c]);
    else if (c === 'X') { const e = exits.find((q) => q.some(([a, b]) => Math.abs(a - p[0]) + Math.abs(b - p[1]) < 1.1)); if (e) e.push(p); else exits.push([p]); }
  }));
  // Treasure on sand stands on sand: what's special about a floor goes on under it.
  const kin = g.map((r, y) => [...r].map((c, x) => { if (c !== '$' && c !== '*') return c; const N = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (g[y + b] || '')[x + a]); return N.find((k) => k && 'wWo1234'.includes(k) && N.filter((q) => q === k).length > 1) || c; }));
  // Treasure that rides: where it stands is worked out from the clock (rideAt).
  (m.loops || []).forEach((L) => { for (let i = 0; i < L[4]; i++) { const s = [0, 0, { L, k: i / L[4] }]; [s[0], s[1]] = rideAt(s[2], 0); spots.push(s); } });
  (m.spins || []).forEach((S) => { for (let i = 0; i < S[4]; i++) { const s = [0, 0, { S, k: i / S[4] }]; [s[0], s[1]] = rideAt(s[2], 0); spots.push(s); } });
  const beds = (m.beds || []).flatMap((L) => Array.from({ length: L[4] }, (_, i) => ({ L, k: i / L[4] })));
  // A way out is where its tiles meet, a step inside the wall.
  const mid = (L) => [L.reduce((n, p) => n + p[0], 0) / L.length, L.reduce((n, p) => n + p[1], 0) / L.length];
  const ways = exits.map((e) => { const [x, y] = mid(e), dx = x < 1 ? 1 : x > W - 1 ? -1 : 0, dy = dx ? 0 : y < 1 ? 1 : -1; return { x, y, dx, dy, tiles: e }; });
  const [cx, cy] = mid(cell), xs = cell.map((p) => p[0]), ys = cell.map((p) => p[1]);
  return { id, m, g, spots, stars, ways, start, cell: { x: cx, y: cy, w: Math.max(...xs) - Math.min(...xs) + 1, h: Math.max(...ys) - Math.min(...ys) + 1 }, vents, doors, beams, belts, bush, lamps: m.lamps || [], dogs: m.dogs || [], kin, plates, racks, floor, fog: m.fog || [], ghosts: m.ghosts || [], sweep: m.sweep || null, tags: m.tags || 0, donuts, lanterns, beds, spins: m.spins || [], sale: m.sale || [], flames: m.fire || [], pandas: !!m.pandas, wrapped: !!m.wrapped, fire: g.some((r) => r.includes('o')), statues: g.some((r) => r.includes('S')), sea: g.some((r) => /w/i.test(r)), open: 0, chaos: tw, fast: tw === 'rush' ? FAST : 1 };
}
export const DOOR = { train: 6.5, castle: 13 }, LASER = 2.6;
// Which doors are shut now, and how far they are on their way: 0 open, 1 shut.
export const turnOf = (id, t) => Math.floor(t / (DOOR[id] || 9)) % 2;
export const doorAt = (id, t, k) => { const T = DOOR[id] || 9, u = (t / T) % 1 * T, now = turnOf(id, t) === k ? 0 : 1, was = 1 - now, f = clamp(u / .5, 0, 1); return t < T ? now : was + (now - was) * f; };
export const doorSoon = (id, t) => { const T = DOOR[id] || 9; return T - (t % T) < 1.3; };
export const laserOn = (t, k) => Math.floor(t / LASER) % 2 === k;
export const lampAt = (l, t, i = 0) => [l[0] + l[2] * Math.sin(t * l[5] + l[6]), l[1] + l[3] * Math.sin(t * (l[7] || l[5]) + l[6] * (l[7] ? 1.7 : 1)), l[4]];
// Everything below goes by the clock alone, so every device sees the same.
export const rideAt = ({ L, S, k }, t) => { if (S) { const a = k * TAU + S[3] * t; return [S[0] + Math.cos(a) * S[2] * .6, S[1] + Math.sin(a) * S[2] * .6]; } const [a, b, c, d, , v] = L, w = c - a, h = d - b, all = 2 * (w + h); let s = ((k * all + t * v) % all + all) % all; if (s < w) return [a + s, b]; s -= w; if (s < h) return [c, b + s]; s -= h; if (s < w) return [c - s, d]; return [a, d - s + w]; };
export const tideAt = (t) => 1 - Math.cos(t * TAU / 24), wetAt = (B, x, y, t) => { if (!B.sea) return 0; const c = (B.kin[Math.floor(y)] || [])[Math.floor(x)]; return c === 'w' ? clamp((tideAt(t) - .5) * 3, 0, 1) : c === 'W' ? clamp((tideAt(t) - 1.35) * 3, 0, 1) : 0; };
export const FIRE = 11, fireAt = (t) => { const u = (t + 3) % FIRE; return t > 4 && u < 1.2 ? 1 - u / 1.6 : 0; }, fireSoon = (t) => { const u = (t + 3) % FIRE; return t > 4 && u > FIRE - 1.9 ? (u - FIRE + 1.9) / 1.9 : 0; };
// The dragon growls, looks down a hall, and breathes. soon = 0 to 1 while it gets ready, hot = 0 to 1 while it burns.
export const FLAME = { every: 9, soon: 2.4, hot: 1.9 }, flameAt = (B, t) => { if (!B.flames.length) return null; const i = Math.floor(t / FLAME.every), u = t % FLAME.every, a = FLAME.every - FLAME.hot, n = B.flames.length; return u < a - FLAME.soon ? null : { lane: B.flames[(i * 2 + Math.floor(i / n)) % n], soon: u < a ? (u - a + FLAME.soon) / FLAME.soon : 0, hot: u < a ? 0 : (u - a) / FLAME.hot + .001 }; };
export const inLane = ([a, b, w, h], x, y) => x > a && x < a + w && y > b && y < b + h, burns = (B, x, y, t) => { const f = flameAt(B, t); return !!f && f.hot > .1 && f.hot < .92 && inLane(f.lane, x, y); };
// Which shop pays double now.
export const SALE = 14, saleAt = (B, t) => (B.sale.length ? B.sale[Math.floor(t / SALE) % B.sale.length] : null), onSale = (B, x, y, t) => { const z = saleAt(B, t); return !!z && inLane(z, x, y); };
// The bed you're on, if there is one: where it is, and how fast it goes.
export const bedAt = (B, x, y, t) => { for (const b of B.beds) { const [u, v] = rideAt(b, t); if (Math.hypot(u - x, v - y) < .8) { const q = rideAt(b, t + .05); return [u, v, (q[0] - u) / .05, (q[1] - v) / .05]; } } return null; };
export const BEAT = 1.6, glowing = (c, t) => Math.floor(t / BEAT) % 4 === c - 1, next = (c, t) => Math.floor(t / BEAT + 1) % 4 === c - 1;
export const cutAt = (B, t) => B.chaos === 'cut' && t >= CUT.from && (t - CUT.from) % CUT.every < CUT.len;
export const sweepAt = (B, t) => t * B.sweep[3] + 1, swept = (B, x, y, t, more = 0) => { const [a, b, half, , far] = B.sweep, d = Math.hypot(x - a, y - b); return d > .9 && d < far && Math.abs(turnTo(sweepAt(B, t) % TAU, Math.atan2(y - b, x - a))) < half + more + .2 / d && clear(B, a, b, x, y, t); };
export const foggy = (B, x, y, t) => B.fog.some((f) => { const [a, b, r] = lampAt(f, t); return Math.hypot(x - a, y - b) < r - .15; }), covered = (B, x, y) => (B.kin[Math.floor(y)] || [])[Math.floor(x)] === 'o';
// One step from this tile: does a gate let you?
export const passes = (B, x, y, a, b) => { const p = GATE[(B.g[y] || '')[x]], q = GATE[(B.g[y + b] || '')[x + a]]; return !((p || q) && a && b) && !(p && p[0] * a + p[1] * b < 0) && !(q && q[0] * a + q[1] * b < 0); };
export const tileAt = (B, x, y) => (B.g[Math.floor(y)] || '')[Math.floor(x)] || '#';
// What stops you, and what stops light.
export const stops = (B, x, y, t, foe) => { const c = (B.g[y] || '')[x]; return c === undefined || c === '#' || c === 'T' || c === 'B' || c === 'G' || c === 'C' || c === 'S' || c === 'Z' || c === 'O' || c === 'Y' || c === 'U' || (c === 'D' && !(B.open > 0)) || (c === 'X' && foe) || ((c === 'A' || c === 'a') && turnOf(B.id, t) !== (c === 'A' ? 0 : 1)); };
export const blocks = (B, x, y, t) => { const c = (B.g[y] || '')[x]; return c === undefined || c === '#' || c === 'B' || c === 'c' || (c === 'D' && !(B.open > 0)) || ((c === 'A' || c === 'a') && turnOf(B.id, t) !== (c === 'A' ? 0 : 1)); };
// How far light gets from x,y in the direction dx,dy (a unit), at most far.
export function ray(B, x, y, dx, dy, far, t) {
  let i = Math.floor(x), j = Math.floor(y); const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1, di = dx ? Math.abs(1 / dx) : 1e9, dj = dy ? Math.abs(1 / dy) : 1e9; let a = dx ? (dx > 0 ? i + 1 - x : x - i) * di : 1e9, b = dy ? (dy > 0 ? j + 1 - y : y - j) * dj : 1e9;
  for (;;) { const d = Math.min(a, b); if (d >= far) return far; if (a < b) { i += si; a += di; } else { j += sj; b += dj; } if (blocks(B, i, j, t)) return d; }
}
export const clear = (B, x, y, u, v, t) => { const d = Math.hypot(u - x, v - y); return d < .01 || ray(B, x, y, (u - x) / d, (v - y) / d, d, t) >= d - .001; };

/* ---------- walking: the phones use the same rules, so their own figure moves the moment the thumb does ---------- */
// p: {x, y, dir}. pad: {x, y, m}. It stops when the thumb stops. o: speed, foe (a guard), t.
export function walk(p, pad, dt, B, o) {
  const m = pad.m > .12 ? Math.min(1, .35 + pad.m * .75) : 0, go = m ? o.speed * m * (B.fast || 1) * (B.sea ? 1 - .45 * wetAt(B, p.x, p.y, o.t) : 1) : 0; let vx = pad.x * go, vy = pad.y * go;
  if (m) p.dir += turnTo(p.dir, Math.atan2(pad.y, pad.x)) * Math.min(1, dt * (o.turn || 16));
  const belt = WAY[tileAt(B, p.x, p.y)]; if (belt) { vx += belt[0] * 1.7; vy += belt[1] * 1.7; }
  // A floor that turns takes you along, and a bed takes whoever stands still on it.
  for (const [a, b, r, w] of B.spins) if (Math.hypot(p.x - a, p.y - b) < r) { vx -= (p.y - b) * w; vy += (p.x - a) * w; if (!m) p.dir += w * dt; }
  if (B.beds.length && !o.foe && !m) { const b = bedAt(B, p.x, p.y, o.t); if (b) { vx += b[2] + (b[0] - p.x) * 5; vy += b[3] + (b[1] - p.y) * 5; } }
  // A gate only lets you through one way.
  const gx = vx && GATE[tileAt(B, p.x + Math.sign(vx) * BODY + vx * dt, p.y)], gy = vy && GATE[tileAt(B, p.x, p.y + Math.sign(vy) * BODY + vy * dt)]; if (gx && gx[0] * vx < 0) vx = 0; if (gy && gy[1] * vy < 0) vy = 0;
  p.x += vx * dt; p.y += vy * dt; push(p, B, o.t, o.foe, !!m, pad);
  if (o.foe) { B.ways.forEach((w) => keep(p, w.x, w.y, SAFE)); const c = B.cell, qx = clamp(p.x, c.x - c.w / 2, c.x + c.w / 2), qy = clamp(p.y, c.y - c.h / 2, c.y + c.h / 2); keep(p, qx, qy, CELL); }
  p.go = m;
}
function keep(p, x, y, r) { const d = Math.hypot(p.x - x, p.y - y); if (d < r && d > .001) { p.x = x + (p.x - x) / d * r; p.y = y + (p.y - y) / d * r; } }
// Out of the walls. Round a corner you slide by: nobody gets stuck on an edge.
function push(p, B, t, foe) {
  for (let n = 0; n < 2; n++) for (let j = Math.floor(p.y - BODY); j <= Math.floor(p.y + BODY); j++) for (let i = Math.floor(p.x - BODY); i <= Math.floor(p.x + BODY); i++) {
    if (!stops(B, i, j, t, foe)) continue; const qx = clamp(p.x, i, i + 1), qy = clamp(p.y, j, j + 1), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy);
    if (d >= BODY) continue; if (d > .0001) { p.x = qx + dx / d * BODY; p.y = qy + dy / d * BODY; continue; }
    const L = [[p.x - i, -1, 0], [i + 1 - p.x, 1, 0], [p.y - j, 0, -1], [j + 1 - p.y, 0, 1]].filter((o) => !stops(B, i + o[1], j + o[2], t, foe)).sort((a, b) => a[0] - b[0])[0]; if (L) { p.x += L[1] * (L[0] + BODY); p.y += L[2] * (L[0] + BODY); } else { let b = 9; const q = [p.x, p.y]; for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++) if (!stops(B, x, y, t, foe)) { const e = Math.hypot(x + .5 - q[0], y + .5 - q[1]); if (e < b) { b = e; p.x = x + .5; p.y = y + .5; } } }
  }
  p.x = clamp(p.x, .4, W - .4); p.y = clamp(p.y, .4, H - .4);
}
export const speedOf = (p, t, mates) => {
  if (p.hug > 0) return 0; const zip = p.sugar > 0 ? SUGAR.by : 1;
  if (p.role === 'g') return zip * GUARD * (p.beam ? BEAM.walk : 1) * p.pace;
  let v = RUN * (p.size ? (p.size === 4 && mates ? .95 : LOAD[p.size]) : 1) * p.pace; if (p.dash > 0) v *= DASH.by; else if (p.glare > 0) v *= BEAM.slow; return v * (p.dash > 0 ? 1 : zip);
};

// The shortest way on foot from here to the nearest of these places, tile by tile: the dots on a thief's phone.
export function route(B, t, x, y, goals, foe = false) {
  const from = new Int16Array(W * H).fill(-2), q = [], s = Math.floor(y) * W + Math.floor(x); goals.forEach(([a, b]) => { const i = Math.floor(b) * W + Math.floor(a); if (from[i] === -2) { from[i] = -1; q.push(i); } });
  for (let k = 0; k < q.length && from[s] === -2; k++) { const i = q[k], a = i % W, b = (i - a) / W; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = a + u, d = b + v, j = d * W + c; if (c < 0 || d < 0 || c >= W || d >= H || from[j] !== -2 || !passes(B, c, d, -u, -v) || (j !== s && stops(B, c, d, t, foe))) continue; from[j] = i; q.push(j); } }
  const L = []; if (from[s] === -2) return L; for (let i = from[s]; i >= 0 && L.length < 60; i = from[i]) L.push([i % W + .5, Math.floor(i / W) + .5]); return L;
}

/* ---------- the game ---------- */
// crew: [{ id, team, bot }]. steal = the team that steals now.
export function makeSim({ map, chaos = '', crew, steal = 0, seed = 1, level = 'medium', seconds = 100 }) {
  const B = plan(map, chaos), L = LEVELS[level] || LEVELS.medium, R = rng(seed), Rb = rng(seed ^ 0x5bd1), P = [], ev = [], loot = [], prints = [], dogs = B.dogs.map(([x, y]) => ({ x, y, dir: 0, bark: 0, to: null, hx: x, hy: y, full: 5 }));
  let no = 0, items = 0, t = 0, acc = 0, flash = 0, vault = 0, over = false, turn = 0; const thieves = crew.filter((c) => c.team === steal), guards = crew.filter((c) => c.team !== steal), T = torch(guards.length), E = calmer(guards.length);
  const say = (k, x, y, more) => { ev.push(Object.assign({ no: ++no, k, x, y, t }, more)); if (ev.length > 60) ev.shift(); };
  const ways = B.ways.slice(), from = Math.floor(R() * ways.length);
  thieves.forEach((c, i) => { const w = ways[(i + from) % ways.length]; P.push(man(c, 't', w, Math.floor(i / ways.length))); });
  guards.forEach((c, i) => { const [x, y] = B.start[Math.floor(i * B.start.length / Math.max(guards.length, 1)) % B.start.length]; P.push(Object.assign(man(c, 'g', { x, y, dx: 0, dy: 0 }, 0), { dir: i * 2.4 })); });
  function man(c, role, w, row) { return { id: c.id, team: c.team, role, bot: !!c.bot, away: false, x: w.x + w.dx * (.5 + row * .1) + (row % 2 ? .3 : -.3) * (w.dx ? 0 : 1), y: w.y + w.dy * (.5 + row * .1) + (row % 2 ? .3 : -.3) * (w.dy ? 0 : 1), dir: Math.atan2(w.dy, w.dx), pad: { x: 0, y: 0, m: 0 }, btn: false, was: false, tap: 0, pace: c.bot ? L.pace : 1, size: 0, got: null, dash: 0, cool: 0, glare: 0, lit: 0, seen: 0, jail: 0, ghost: 0, batt: BEAM.max, beam: 0, flat: 0, feel: 0, vent: 0, alarm: 0, go: 0, stole: 0, caught: 0, freed: 0, back: 0, runs: 0, step: 0, wax: 0, mask: 0, dressed: 0, out: 0, still: 0, rest: 0, term: 0, sugar: 0, full: 0, hug: 0, hugged: 0, smell: 0 }; }
  /* ---------- treasure: always about the same amount of it, and both teams get the same in the same order ---------- */
  const queue = []; { let bag = []; const kinds = (s) => KINDS.filter((k) => LOOT[k][1] === s); for (let i = 0; i < 160; i++) { if (!bag.length) bag = [1, 2, 1, 3, 2, 1, 2, 3, 1, 2].map((s) => [R(), s]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); const K = kinds(bag.pop()); queue.push([K[Math.floor(R() * K.length)], R()]); } }
  function stock() {
    const [k, r] = queue.shift() || ['ring', .5], free = B.spots.filter((s) => !loot.some((o) => o.sp === s)); free.forEach((s) => { if (s[2]) [s[0], s[1]] = rideAt(s[2], t); }); if (!free.length) return;
    // Something big never stands right at a door, and where thieves stand now nothing appears under their feet.
    const far = (s) => Math.min(...B.ways.map((w) => Math.hypot(w.x - s[0], w.y - s[1]))), ok = free.filter((s) => (LOOT[k][1] < 3 || far(s) > 5) && !P.some((p) => p.role === 't' && !p.jail && Math.hypot(p.x - s[0], p.y - s[1]) < 2.2)), S = ok.length ? ok : free;
    put(k, S[Math.floor(r * S.length)]);
  }
  function put(k, sp) { const [x, y] = sp; loot.push({ no: ++items, k, sp, size: LOOT[k][1], worth: LOOT[k][2] * (chaos === 'double' ? 2 : 1), sale: 0, hx: x, hy: y, x, y, dir: items * 2.4, st: 0, by: null, t: 0, born: t }); }
  const many = Math.min(pieces(thieves.length), B.spots.length - 2); for (let i = 0; i < many; i++) stock(); const waits = [];
  const S = { B, P, L, T, loot, prints, dogs, ev, map, steal, level, seconds, cash: 0, taken: [], get t() { return t; }, get left() { return Math.max(0, seconds - t); }, get over() { return over; }, get flash() { return flash; }, get vault() { return vault; }, R: Rb, many, act, say };

  const letGo = (p, how) => { const o = p.got; if (!o) return; p.got = null; p.size = 0; o.by = null; o.st = 2; o.t = DROP; o.x = clamp(p.x, .6, W - .6); o.y = clamp(p.y, .6, H - .6); say(how || 'drop', o.x, o.y, { kind: o.k }); };
  const home = (o) => { o.st = 0; if (o.sale) { o.sale = 0; o.worth /= 2; } if (o.sp[2]) [o.hx, o.hy] = rideAt(o.sp[2], t); o.x = o.hx; o.y = o.hy; o.by = null; };
  // What a thief's button does once, when it goes down.
  function act(p) {
    if (over) return; if (p.jail > 0) { p.jail = Math.max(.05, p.jail - .22); p.pick = .2; return; }
    // In a doorway the button takes you round the outside, to the door with the fewest guards: nobody can wait for you at one.
    if (p.role === 't' && safe(p) && p.cool <= 0) { const o = B.ways.map((w) => [Math.min(12, ...P.filter((g) => g.role === 'g').map((g) => near(g, w))) + R(), w]).filter(([, w]) => near(p, w) > SAFE + .5).sort((a, b) => b[0] - a[0])[0]; if (o) { const w = o[1]; say('round', p.x, p.y, { id: p.id }); p.x = w.x + w.dx * .5; p.y = w.y + w.dy * .5; p.dir = Math.atan2(w.dy, w.dx); p.cool = 1.2; p.lit = 0; say('out', p.x, p.y, { id: p.id }); } return; }
    if (p.role === 't' && p.cool <= 0) { p.dash = DASH.len; p.cool = DASH.wait; p.mask = 0; say('dash', p.x, p.y, { id: p.id }); }
  }
  function free(p, by) { p.jail = 0; p.ghost = E.ghost; p.lit = 0; p.alarm = 0; if (by) { const c = B.cell, a = Math.atan2(by.y - c.y, by.x - c.x) + (R() - .5); p.x = by.x + Math.cos(a) * .2; p.y = by.y + Math.sin(a) * .2; push(p, B, t, false); } else { const L = B.ways.map((w) => [Math.min(9, ...P.filter((g) => g.role === 'g').map((g) => near(g, w))) + R(), w]).sort((a, b) => b[0] - a[0]), w = L[0][1]; p.x = w.x + w.dx * .5; p.y = w.y + w.dy * .5; p.dir = Math.atan2(w.dy, w.dx); say('out', p.x, p.y, { id: p.id }); } }
  const safe = (p) => B.ways.some((w) => Math.hypot(p.x - w.x, p.y - w.y) < SAFE - .25);

  function tick() {
    const dt = STEP; t += dt; if (t >= seconds) { over = true; P.forEach((p) => { p.beam = 0; }); say('end', W / 2, H / 2); return; }
    flash = Math.max(0, flash - dt); if (L.flash && t > 8 && Math.floor(t / L.flash) !== Math.floor((t - dt) / L.flash) && t > L.flash - 1) { flash = 1; say('flash', W / 2, H / 2); }
    const k = turnOf(map, t); if (k !== turn) { turn = k; if (B.doors.length) say('doors', B.doors[0][0], B.doors[0][1]); }
    if (!vault && seconds - t < Math.min(STAR, seconds * .42) && B.stars.length) { vault = 1; const [x, y] = B.stars[Math.floor(R() * B.stars.length)]; put('star', [x, y]); say('vault', x, y); }
    // The clock of the house: rockets, the vault's button, the lights, and a lock that's had enough.
    if (B.fire) { if (fireSoon(t) && !fireSoon(t - dt)) say('rocket', W / 2, H / 2); if (fireAt(t) && !fireAt(t - dt)) say('burst', W / 2, H / 2); }
    { const f = flameAt(B, t), q = flameAt(B, t - dt); if (f && !q) say('growl', 14, 7); if (f && f.hot && !(q && q.hot)) { const [a, b, w, h] = f.lane; say('flame', a + w / 2, b + h / 2); } if (B.sale.length && saleAt(B, t) !== saleAt(B, t - dt)) { const [a, b, w, h] = saleAt(B, t); say('sale', a + w / 2, b + h / 2); } }
    if (B.plates.length) { const was = B.open; B.open = Math.max(0, B.open - dt); B.plates.forEach(([x, y]) => { if (P.some((p) => !(p.jail > 0) && Math.hypot(p.x - x, p.y - y) < .7)) { if (!was) say('open', x, y); B.open = 9; } }); if (was && !B.open) say('shut', W / 2, H / 2); }
    const cut = cutAt(B, t); if (cut !== S.cut) { S.cut = cut; say(cut ? 'cut' : 'back', W / 2, H / 2); }
    if (chaos === 'lock' && Math.floor(t / LOCK) !== Math.floor((t - dt) / LOCK)) { const q = P.filter((p) => p.jail > 0); if (q.length) { q.forEach((p) => free(p)); say('spring', B.cell.x, B.cell.y, { n: q.length }); } }
    for (const o of loot) if (!o.st) { if (o.sp[2]) { [o.hx, o.hy] = rideAt(o.sp[2], t); o.x = o.hx; o.y = o.hy; } else if (chaos === 'legs') { let a = null, b = 3.4; for (const p of P) if (p.role === 't' && !p.jail && !p.got && near(p, o) < b) { b = near(p, o); a = p; } const w = a ? Math.atan2(o.y - a.y, o.x - a.x) + Math.sin(t * 2 + o.no) * .5 : Math.sin(t * .35 + o.no * 7) * 5 + o.no; walk(o, { x: Math.cos(w), y: Math.sin(w), m: 1 }, dt, B, { speed: a ? 2.1 : .9, foe: true, t }); } }
    for (let i = waits.length - 1; i >= 0; i--) if ((waits[i] -= dt) <= 0) { waits.splice(i, 1); stock(); }
    P.forEach((p) => { if (p.bot || p.away) think(S, p, dt); if (p.btn && !p.was && (p.role === 't' || p.jail > 0)) act(p); p.was = p.btn; });
    const G = P.filter((p) => p.role === 'g'), F = P.filter((p) => p.role === 't');
    for (const p of P) {
      p.dash = Math.max(0, p.dash - dt); p.cool = Math.max(0, p.cool - dt); p.ghost = Math.max(0, p.ghost - dt); p.alarm = Math.max(0, p.alarm - dt); p.vent = Math.max(0, p.vent - dt); p.pick = Math.max(0, (p.pick || 0) - dt); p.lit = Math.max(0, p.lit - dt * 2.4); p.wax = Math.max(0, p.wax - dt * 2.4); p.mask = Math.max(0, p.mask - dt); p.dressed = Math.max(0, p.dressed - dt); p.out = Math.max(0, p.out - dt); p.still = p.go > .1 ? 0 : p.still + dt; p.rest = Math.max(0, p.rest - dt); p.sugar = Math.max(0, p.sugar - dt); p.full = Math.max(0, p.full - dt); p.hug = Math.max(0, p.hug - dt); p.hugged = Math.max(0, p.hugged - dt);
      if (p.jail > 0) { p.jail -= dt; p.go = 0; if (p.jail <= 0) free(p); continue; }
      if (p.role === 'g') { if (cut) p.out = Math.max(p.out, .05); if (B.ghosts.some((q) => { const [x, y] = lampAt(q, t); return Math.hypot(x - p.x, y - p.y) < 1.7; })) { if (p.out < .1) say('boo', p.x, p.y, { id: p.id }); p.out = 1.4; } p.beam = p.btn && p.batt > 0 && !p.flat && !p.out ? 1 : 0; if (p.beam) { p.batt = Math.max(0, p.batt - dt); if (!p.batt) { p.flat = 1; say('flat', p.x, p.y, { id: p.id }); } } else { p.batt = Math.min(BEAM.max, p.batt + dt * BEAM.back); if (p.flat && p.batt > BEAM.max * .35) p.flat = 0; } }
      walk(p, p.pad, dt, B, { speed: speedOf(p, t, p.size === 4 && F.some((q) => q !== p && !q.jail && near(p, q) < 1.7)), foe: p.role === 'g', t, turn: p.beam ? 7 : 16 }); p.glare = Math.max(0, p.glare - dt);
      if (!p.full && B.donuts.length && tileAt(B, p.x, p.y) === 'e') { p.sugar = SUGAR.len; p.full = SUGAR.wait; say('yum', p.x, p.y, { id: p.id }); }
      if (p.role === 't') {
        const c = tileAt(B, p.x, p.y); p.step += p.go * dt * 4.5;
        if (p.step > 1) { p.step = 0; if (c === '~') { say('creak', p.x, p.y, { id: p.id }); p.noise = 1.1; } if (c === 's') { prints.push({ x: p.x, y: p.y, dir: p.dir, t: 5.5 * L.twist }); if (prints.length > 150) prints.shift(); } if (p.size > 2 && !p.lit && Rb() < .16) say('glint', p.x, p.y); }
        if ((c === 'l' || c === 'm') && laserOn(t, c === 'l' ? 0 : 1) && !p.alarm) { p.alarm = 2.2 * L.twist; say('alarm', p.x, p.y, { id: p.id }); }
        if (c === 'k' && !p.mask && !p.dressed) { p.mask = 9; p.dressed = 15; p.lit = 0; say('dress', p.x, p.y, { id: p.id }); }
        if (B.tags && p.got && !safe(p) && (p.beep = (p.beep || 0) - dt) <= 0) { p.beep = B.tags; say('beep', p.x, p.y, { id: p.id }); }
        if (p.go > .1 && !safe(p)) for (const q of B.lanterns) if (Math.hypot(q[0] - p.x, q[1] - p.y) < 1.55 && !(q.hush > t) && clear(B, q[0], q[1], p.x, p.y, t)) { q.hush = t + 3; p.alarm = Math.max(p.alarm, 1.5 * L.twist); say('laugh', q[0], q[1], { id: p.id }); }
        if (B.flames.length && burns(B, p.x, p.y, t) && !p.ghost && !safe(p)) { p.alarm = Math.max(p.alarm, .5); if (p.got) { const o = p.got; letGo(p, 'drop'); o.last = p.id; say('hot', p.x, p.y, { id: p.id }); } }
        if (B.vents[c] && !p.vent && B.vents[c].length > 1) { const v = B.vents[c], o = v.find((q) => Math.hypot(q[0] - p.x, q[1] - p.y) > 1) || v[1]; say('vent', p.x, p.y, { id: p.id }); p.x = o[0]; p.y = o[1]; p.vent = 1.6; say('pop', p.x, p.y, { id: p.id }); }
      }
      p.noise = Math.max(0, (p.noise || 0) - dt);
    }
    prints.forEach((q) => { q.t -= dt; }); while (prints.length && prints[0].t <= 0) prints.shift();
    /* ---------- light ---------- */
    if (S.n++ % 2 === 0) for (const p of F) {
      if (p.jail > 0) continue; if (safe(p)) { p.lit = 0; p.alarm = 0; continue; } const c = tileAt(B, p.x, p.y), hid = c === 'h' || (B.fog.length && foggy(B, p.x, p.y, t)) || (B.beds.length && !p.alarm && !!bedAt(B, p.x, p.y, t)), kin = (B.kin[Math.floor(p.y)] || [])[Math.floor(p.x)]; let s = flash > .25 && !hid && kin !== 'o' ? 1 : 0; if (B.fire && kin !== 'o' && fireAt(t) > 0) s = 1; if (!cut && kin >= '1' && kin <= '4' && glowing(kin, t)) s = 1; if (B.sweep && !cut && !s && swept(B, p.x, p.y, t)) s = 1; if (p.alarm > 0) s = 1; for (let i = 0; i < B.lamps.length && !s && !cut; i++) { const [x, y, r] = lampAt(B.lamps[i], t); if (Math.hypot(p.x - x, p.y - y) < r - .1) s = 1; }
      for (const g of G) { const d = near(p, g); if (d > BEAM.reach) continue; if (d < (hid ? 1 : T.glow)) { if (clear(B, g.x, g.y, p.x, p.y, t)) s = 1; continue; } if (hid || g.out) continue; const off = Math.abs(turnTo(g.dir, Math.atan2(p.y - g.y, p.x - g.x))), wide = Math.asin(Math.min(1, .3 / d)), hit = g.beam && off < BEAM.half + wide; if ((hit || (d < T.reach && off < T.half + wide * .5)) && clear(B, g.x, g.y, p.x, p.y, t)) { s = 1; if (hit && !p.ghost && p.dash <= 0 && !safe(p)) { if (!p.glare) say('dazzle', p.x, p.y, { id: p.id }); p.glare = .22; } } }
      // Dressed up as a guard nobody looks twice, and a statue doesn't move.
      if (p.mask && !p.alarm) s = 0; if (s && B.statues && p.still > .3 && !p.alarm && !G.some((g) => near(p, g) < 1.15)) { p.wax = 1; s = 0; p.lit = 0; }
      if (s) { if (!p.lit) say('spot', p.x, p.y, { id: p.id }); p.lit = 1; }
    }
    for (const g of G) { let f = 0; for (const p of F) if (!p.jail && !p.ghost && !safe(p)) { const d = near(p, g); if (d < NEAR[1] && (p.go > .1 || d < 1.6)) f = 2; else if (d < NEAR[0] && p.go > .1 && !f) f = 1; } if (f > g.feel && g.sat <= 0) { say(f > 1 ? 'near' : 'hm', g.x, g.y, { id: g.id }); g.sat = 1.5; } g.sat = Math.max(0, (g.sat || 0) - dt); g.feel = f; }
    /* ---------- hands ---------- */
    for (const p of F) {
      if (p.jail > 0) continue; if (!p.ghost && !safe(p)) { const g = !p.hug && G.find((q) => !(q.rest > 0) && !q.hug && near(p, q) < TOUCH && (clear(B, q.x, q.y, p.x, p.y, t))); if (g) { letGo(p, 'drop'); p.term = p.jail = L.jail * (TERM[p.runs] || 1); p.runs++; g.caught++; g.rest = E.rest; p.dash = p.glare = p.alarm = p.mask = p.wax = 0; say('caught', p.x, p.y, { id: p.id, by: g.id }); continue; } }
      if (!p.got && !p.hold && !(B.flames.length && burns(B, p.x, p.y, t))) { const o = loot.find((q) => (q.st === 0 || q.st === 2) && Math.hypot(q.x - p.x, q.y - p.y) < (q.sp[2] && !q.st ? 1.15 : .8) && !(q.last === p.id && q.t > DROP - .6)); if (o) { if (!o.st && onSale(B, o.x, o.y, t)) { o.sale = 1; o.worth *= 2; } o.st = 1; o.by = p.id; p.got = o; p.size = o.size; p.beep = 1; say('take', p.x, p.y, { id: p.id, kind: o.k }); } }
      if (p.got) { p.got.x = p.x; p.got.y = p.y; if (B.ways.some((w) => Math.hypot(p.x - w.x, p.y - w.y) < 1.25)) { const o = p.got; p.got = null; p.size = 0; o.st = 3; o.by = p.id; S.cash += o.worth; p.stole += o.worth; S.taken.push(o.k); say('bank', p.x, p.y, { id: p.id, n: o.worth, kind: o.k }); loot.splice(loot.indexOf(o), 1); if (o.k !== 'star') waits.push(2.5 + R() * 2); } }
      const c = B.cell; if (Math.abs(p.x - c.x) < c.w / 2 + .75 && Math.abs(p.y - c.y) < c.h / 2 + .75) { const q = F.filter((o) => o.jail > 0 && !S.locked(o)); if (q.length) { q.forEach((o) => free(o, p)); p.freed += q.length; p.ghost = Math.max(p.ghost, 1); say('free', c.x, c.y, { id: p.id, n: q.length }); } }
    }
    for (const o of loot) if (o.st === 2) { o.t -= dt; const g = G.find((q) => Math.hypot(q.x - o.x, q.y - o.y) < .85); if (g || o.t <= 0) { if (g) g.back++; say('return', o.x, o.y, { id: g ? g.id : '', kind: o.k, n: g ? 1 : 0 }); home(o); say('home', o.x, o.y, { kind: o.k }); } }
    /* ---------- the dogs ---------- */
    for (const d of dogs) {
      if (B.pandas) {
        // A panda is slower than anybody. Whoever it reaches gets a hug, and then it's happy for a while.
        d.hold = Math.max(0, (d.hold || 0) - dt); d.full = Math.max(0, (d.full || 0) - dt); if (d.hold) { d.go = 0; d.on = true; continue; } let a = null, b = 3.6; if (!d.full) for (const p of P) if (!(p.jail > 0) && !p.hugged && !(p.role === 't' && safe(p))) { const q = near(p, d); if (q < b && clear(B, d.x, d.y, p.x, p.y, t)) { b = q; a = p; } }
        if (a && b < .85) { a.hug = HUG.len; a.hugged = HUG.wait; if (a.role === 't') a.ghost = Math.max(a.ghost, HUG.len + 1); d.hold = HUG.len; d.full = HUG.len + HUG.nap; d.dir = Math.atan2(a.y - d.y, a.x - d.x); say('hug', (a.x + d.x) / 2, (a.y + d.y) / 2, { id: a.id }); continue; }
        if (!a && (!d.to || Math.hypot(d.to[0] - d.x, d.to[1] - d.y) < .5 || (d.wait = (d.wait || 0) + dt) > 7)) { d.wait = 0; for (let i = 0; i < 20; i++) { const x = 3.5 + R() * (W - 7), y = 1.5 + R() * (H - 3); if (!stops(B, Math.floor(x), Math.floor(y), t, true) && clear(B, d.x, d.y, x, y, t)) { d.to = [x, y]; break; } } }
        const to = a ? [a.x, a.y] : d.to; d.on = false; if (to) { const x = to[0] - d.x, y = to[1] - d.y, q = Math.hypot(x, y); d.go = q > .2 ? 1 : 0; walk(d, { x: x / (q || 1), y: y / (q || 1), m: d.go }, dt, B, { speed: a ? 2 : 1.1, foe: true, t }); } continue;
      }
      d.bark = Math.max(0, d.bark - dt); let a = null, b = 5.5; for (const p of F) if (!p.jail && !p.ghost && !safe(p)) { const q = near(p, d); if (q < b && clear(B, d.x, d.y, p.x, p.y, t)) { b = q; a = p; } }
      if (!a) { if (!d.to || Math.hypot(d.to[0] - d.x, d.to[1] - d.y) < .5 || (d.wait = (d.wait || 0) + dt) > 6) { d.wait = 0; for (let i = 0; i < 20; i++) { const x = 1.5 + R() * (W - 3), y = 1.5 + R() * (H - 3); if (!stops(B, Math.floor(x), Math.floor(y), t, true) && clear(B, d.x, d.y, x, y, t)) { d.to = [x, y]; break; } } } }
      const to = a ? [a.x, a.y] : d.to; if (to) { const x = to[0] - d.x, y = to[1] - d.y, q = Math.hypot(x, y); d.go = q > (a ? 1.1 : .2) ? 1 : 0; walk(d, { x: x / (q || 1), y: y / (q || 1), m: d.go }, dt, B, { speed: a ? 2.7 * L.twist : 1.3, foe: true, t }); } d.on = !!a;
      if (a && b < 3.4 && !d.bark) { d.bark = 1.5; say('bark', d.x, d.y); if (b < 2.4) a.alarm = Math.max(a.alarm, .9); }
    }
  }
  S.n = 0;
  // Somebody who comes in while it's going on, and there's no computer player left to take over from.
  S.join = (c) => { const r = c.team === steal ? 't' : 'g', p = r === 't' ? man(c, 't', B.ways[P.length % B.ways.length], 0) : man(c, 'g', { x: B.start[P.length % B.start.length][0], y: B.start[P.length % B.start.length][1], dx: 0, dy: 0 }, 0); P.push(p); return p; };
  S.run = (dt) => { acc = Math.min(acc + dt, .25); while (acc >= STEP && !over) { acc -= STEP; tick(); } };
  // How it looks right now, for whoever draws it or sends it on.
  // How many seconds until a teammate can open the cell for this one.
  S.locked = (o) => Math.max(0, o.jail - Math.max(o.term - E.stay, o.term * .3));
  S.snap = () => ({ t, left: S.left, cash: S.cash, flash, over, open: B.open, jailed: L.jail, P: P.map((p) => ({ id: p.id, team: p.team, role: p.role, x: p.x, y: p.y, dir: p.dir, go: p.go, lit: p.lit, kind: p.got ? p.got.k : '', jail: Math.max(0, p.jail), locked: p.jail > 0 && S.locked(p) > 0 ? 1 : 0, ghost: p.ghost > 0 ? 1 : 0, beam: p.beam ? 1 : 0, flat: p.flat ? 1 : 0, batt: p.batt / BEAM.max, cool: p.cool, dash: p.dash > 0 ? 1 : 0, feel: p.feel, glare: p.glare > 0 ? 1 : 0, alarm: p.alarm > 0 ? 1 : 0, away: p.away ? 1 : 0, wax: p.wax > .3 ? 1 : 0, mask: p.mask > 0 ? 1 : 0, out: p.out > 0 ? 1 : 0, rest: p.rest > 0 ? 1 : 0, sugar: p.sugar > 0 ? 1 : 0, hug: p.hug > 0 ? 1 : 0, safe: p.role === 't' && !p.jail && safe(p) ? 1 : 0 })), loot: loot.map((o) => ({ no: o.no, k: o.k, x: o.x, y: o.y, st: o.st })), prints: prints.map((q) => [q.x, q.y, q.dir, q.t]), dogs: dogs.map((d) => [d.x, d.y, d.dir, d.on ? 1 : 0, d.go ? 1 : 0]) });
  // The whole mansion as plain text, for a page that's reloaded while the game is paused. Loading it into a new one of the same half carries on right there.
  S.save = () => JSON.parse(JSON.stringify({ t, flash, vault, turn, no, items, cash: S.cash, taken: S.taken, open: B.open, queue, waits, prints, dogs, P: P.map((p) => Object.assign({}, p, { ai: null, got: null, holds: p.got ? p.got.no : 0 })), loot: loot.map((o) => Object.assign({}, o, { sp: B.spots.indexOf(o.sp) })) }));
  S.load = (v) => { ({ t, flash, vault, turn, no, items } = v); S.cash = v.cash; S.taken = v.taken; B.open = v.open; S.cut = cutAt(B, t); const put_ = (a, b) => a.splice(0, a.length, ...b); put_(queue, v.queue); put_(waits, v.waits); put_(prints, v.prints); put_(dogs, v.dogs); put_(loot, v.loot.map((o) => Object.assign(o, { sp: B.spots[o.sp] || [o.hx, o.hy] }))); put_(P, v.P.map((p) => Object.assign(p, { got: loot.find((o) => o.no === p.holds) || null }))); };
  S.tick = tick; S.safe = safe; return S;
}
