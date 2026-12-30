// One round of Simmer: who is where, what's on every counter, what's cooking, what's been ordered. No page and no network in here, so it runs in Node too.
// The device that hosts steps it 60 times a second. Phones only send their stick and button.
import { ON_FLOOR, FOOD, COOKED, MENUS, DISH, KITCHENS, sizeFor, stuffOf, potsOf, worth, fits, raw, ready, rng, VERBS, TROUBLE } from './simmer-rules.js';
import { think, advise } from './simmer-cooks.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, V = Object.fromEntries(VERBS.map((v, i) => [v, i]));
const TYPE = { '#': 'c', '@': 'c', x: 'c', i: 'i', b: 'b', s: 's', p: 'p', k: 'k', r: 'r', t: 't' };
export const R = .3; // a cook's size, in tiles
export const ANGRY = .04; // how much patience an angry customer shows: just above nothing, because nothing means they left
// The button forgives. A tap that comes a little early counts for EARLY seconds, a second one right after the first (a double tap) doesn't count, and only holding it for HOLD seconds throws food.
const EARLY = .35, TWICE = .16, HOLD = .45;

// The stations of a kitchen, from its map. Both the race and the drawing start from this.
export function layout(k, size, menu) {
  const K = KITCHENS[k], rows = K.maps[size], w = rows[0].length, h = rows.length, S = [], floor = [], stuff = stuffOf(menu), pots = potsOf(menu), many = rows.join('').replace(/[^i]/g, '').length, DOORS = {}; let crates = 0, stoves = 0;
  const first = Math.max(0, Math.floor((many - stuff.length) / 2)); // the crates stand together in the middle of their wall
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if ('.=<>^voq'.includes(ch)) { floor.push([x, y, ch]); if ('oq'.includes(ch)) (DOORS[ch] = DOORS[ch] || []).push([x, y]); return; } const low = ch.toLowerCase(), moves = low !== ch || ch === '@', s = { i: S.length, t: TYPE[low], x, y, moves, item: null, prog: 0, fire: 0 };
    if (moves) floor.push([x, y, '.']);
    if (s.t === 'i') { const n = crates++ - first; if (stuff[n]) s.ing = stuff[n]; else s.t = 'c'; }
    if (s.t === 's') { if (pots.length) { s.in = pots[stoves++ % pots.length]; s.L = []; s.cook = s.over = 0; s.burnt = false; } else s.t = 'c'; }
    if (low === 'x') s.item = { k: 'x' }; if (s.t === 'k') s.dirty = 0; if (s.t === 'r') s.n = 0; S.push(s);
  }));
  // Where a block goes when it moves, that has to be floor.
  if (K.go) S.filter((s) => s.moves).forEach((s) => { for (let d = 1; d <= Math.max(...K.go); d++) { const x = s.x + Math.min(d, K.go[0]), y = s.y + Math.min(d, K.go[1]); if (!floor.some((f) => f[0] === x && f[1] === y)) floor.push([x, y, '.']); } });
  return { k, size, menu, K, w, h, S, floor, street: floor.filter((f) => f[2] === '=').map((f) => f[1]).filter((y, i, L) => L.indexOf(y) === i), belts: floor.filter((f) => '<>^v'.includes(f[2])), doors: Object.values(DOORS) };
}

// Nearly straight is straight: a thumb is never exact, and most of a kitchen is straight lines.
export const straight = (a) => { const q = Math.PI / 2, near = Math.round(a / q) * q, off = a - near; return Math.abs(off) < .3 ? near : a; };
// Walking, the same sum on the host and on the phone that's steering, so a phone can move its own cook at once and be right.
// at = every station as [x, y] (where it is now). free(x, y) = is that tile open.
export function shoveOut(p, r, at, free, w, h) {
  for (const [x, y] of at) {
    const qx = clamp(p.x, x - .5, x + .5), qy = clamp(p.y, y - .5, y + .5), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy); if (d >= r) continue;
    if (!d) { const L = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => ({ a, b, far: a ? .5 - a * (p.x - x) : .5 - b * (p.y - y), ok: free(Math.round(x + a), Math.round(y + b)) })).sort((m, n) => n.ok - m.ok || m.far - n.far)[0]; p.x += L.a * (L.far + r); p.y += L.b * (L.far + r); continue; }
    p.x = qx + dx / d * r; p.y = qy + dy / d * r;
  }
  p.x = clamp(p.x, r - .5, w - .5 - r); p.y = clamp(p.y, r - .5, h - .5 - r);
}
export const BELT = { '>': [1, 0], '<': [-1, 0], v: [0, 1], '^': [0, -1] }, STILL = [0, 0];
export const beltAt = (M, x, y) => { const b = M.belts.find((f) => Math.abs(f[0] - x) <= .5 && Math.abs(f[1] - y) <= .5); return b ? BELT[b[2]] : STILL; };
// A trapdoor: in at one, out at the other. It works again once you've stepped off.
export function fall(p, M) { let on = false; for (const [a, b] of M.doors) for (const [f, g] of [[a, b], [b, a]]) { if (Math.hypot(p.x - f[0], p.y - f[1]) > .34) continue; if (p.via) { on = true; continue; } p.via = true; p.x = g[0]; p.y = g[1]; return true; } p.via = on; return false; }
// While walking a cook drifts to the middle of its row of tiles, and heading for a gap but a little beside it, it slides over instead of catching on the corner.
function gap(p, way, dt, free, pull) {
  const u = Math.round(Math.cos(way)), v = Math.round(Math.sin(way)); if (Math.abs(u) + Math.abs(v) !== 1 || Math.abs(Math.cos(way) * v) + Math.abs(Math.sin(way) * u) > .4) return;
  const cx = Math.round(p.x), cy = Math.round(p.y), off = u ? p.y - cy : p.x - cx, s = Math.sign(off), over = Math.abs(off), slide = (d) => { if (u) p.y -= d * s; else p.x -= d * s; }; if (over < .2) return slide(Math.min(over, dt * .7)); const ax = Math.round(p.x + u * .85), ay = Math.round(p.y + v * .85), side = u ? [ax, cy + s] : [cx + s, ay], ahead = u ? [ax, cy] : [cx, ay];
  slide(free(...ahead) && !free(...side) ? Math.min(over - .19, dt * pull) : Math.min(over, dt * .7));
}
export function walk(p, c, dt, { M, at, free, slick, sway, speed, dizzy, steady }) {
  const way = straight(c.a) + (dizzy ? Math.PI : 0), m = c.m > .12 ? c.m : 0, v = speed * m * (slick ? .6 : 1), grip = m ? Math.min(1, dt * 45) : 1; // let go and it stops, there and then
  p.vx += (Math.cos(way) * v - p.vx) * grip; p.vy += (Math.sin(way) * v - p.vy) * grip; if (m) p.dir += turnTo(p.dir, way) * Math.min(1, dt * 26); const b = steady && m ? STILL : beltAt(M, p.x, p.y);
  p.x += (p.vx + b[0] * 1.5 + (m ? sway : 0)) * dt; p.y += (p.vy + b[1] * 1.5) * dt; if (m) gap(p, way, dt, free, Math.max(3.4, v * .83)); shoveOut(p, R, at, free, M.w, M.h); return M.doors.length ? fall(p, M) : false;
}

// cooks = [{ id, bot }]. T = the settings in content.js, with this level's numbers in it. seed = the orders.
export function makeKitchen({ team, cooks, k, menu, seed, T, rnd = Math.random, spot = 0 }) {
  const M = layout(k, sizeFor(spot || cooks.length), menu), { S, w, h } = M, P = [], floor = [], air = [], orders = [], due = []; let events = [], t = 0, gx = 0, gy = 0, made = 0, wait = 0, gone = 0, streak = 0, ride = null, nextRide = 9, sent = 0;
  const kit = { team, M, S, P, floor, air, orders, tips: 0, served: 0, missed: 0, mad: 0, trouble: null, cat: null, left: 0, get t() { return t; }, get gx() { return gx; }, get gy() { return gy; }, get ride() { return ride; }, get streak() { return streak; }, sway: 0, T, get size() { return size; } };
  const say = (kind, x, y, more) => events.push(Object.assign({ k: kind, x, y }, more)), size = Math.max(spot || cooks.length, 1), sx = (s) => s.x + (s.moves ? gx : 0), sy = (s) => s.y + (s.moves ? gy : 0);
  const open = new Set(M.floor.map(([x, y]) => `${x},${y}`)), solid = S.filter((s) => s.t);
  { const L = S.filter((s) => s.t === 'r'), plates = Math.max(3, Math.min(8, size + 2)); for (let i = 0; i < plates; i++) L[i % L.length].n++; }
  kit.sx = sx; kit.sy = sy; kit.at = (x, y) => solid.find((s) => Math.round(sx(s)) === x && Math.round(sy(s)) === y);
  kit.free = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (open.has(`${x},${y}`)) && !kit.at(x, y);

  /* ---------- the cooks ---------- */
  function start(p) { const L = M.floor.filter(([x, y]) => kit.free(x, y) && y > 0 && y < h - 1 && M.floor.length); const mid = L.slice().sort((a, b) => Math.hypot(a[0] - w / 2 + .5, (a[1] - h / 2 + .5) * 1.2) - Math.hypot(b[0] - w / 2 + .5, (b[1] - h / 2 + .5) * 1.2)), i = P.indexOf(p), c = mid[(i * 3) % mid.length] || [w >> 1, h >> 1]; p.x = c[0]; p.y = c[1]; }
  function add({ id, bot }) { const p = { id, bot: !!bot, x: 0, y: 0, vx: 0, vy: 0, dir: Math.PI / 2, held: null, work: null, down: 0, in: { a: 0, m: 0, on: false }, press: 0, did: 0, n: { chop: 0, serve: 0, fire: 0 }, verb: 0, aim: null, ai: { wait: rnd() } }; P.push(p); start(p); return p; }
  function remove(id) { const i = P.findIndex((p) => p.id === id); if (i < 0) return; const p = P[i]; if (p.held) drop(p); P.splice(i, 1); }
  cooks.forEach(add);
  kit.add = add; kit.remove = remove; kit.get = (id) => P.find((p) => p.id === id);
  const sink = () => S.filter((s) => s.t === 'k').sort((a, b) => a.dirty - b.dirty)[0], rack = () => S.filter((s) => s.t === 'r').sort((a, b) => a.n - b.n)[0];
  function dirty() { if (T.dishes && !MENUS[M.menu].easy) sink().dirty++; else rack().n++; }
  function drop(p) { const it = p.held; p.held = null; if (!it) return; if (it.k === 'f') floor.push({ c: it.c, x: p.x, y: p.y, vx: 0, vy: 0 }); else if (it.k === 'p') { dirty(); if (it.L.length) say('smash', p.x, p.y); } else { const s = S.filter((q) => q.t === 'c' && !q.item).sort((a, b) => Math.hypot(sx(a) - p.x, sy(a) - p.y) - Math.hypot(sx(b) - p.x, sy(b) - p.y))[0]; if (s) s.item = it; } }

  /* ---------- what can be done here ---------- */
  const dishes = MENUS[menu].dishes, okPlate = (L) => dishes.some((d) => fits(L, d.parts)), comps = [...new Set(dishes.flatMap((d) => d.parts))].filter((c) => COOKED[c]);
  const okVessel = (s, code) => !s.burnt && !s.cook && comps.some((c) => COOKED[c].in === s.in && fits(s.L.concat(code), COOKED[c].of)), full = (s) => comps.find((c) => COOKED[c].in === s.in && s.L.length === COOKED[c].of.length && fits(s.L, COOKED[c].of)) || '';
  kit.okPlate = okPlate; kit.okVessel = okVessel; kit.full = full; kit.comps = comps;
  const want = (L) => orders.filter((o) => o.L.length === L.length && fits(L, o.L))[0];
  const pay = (p, n) => { p.did += n; };
  // Every use of a station: [verb, do it]. null = nothing to do here with what this cook is holding.
  function use(p, s) {
    const it = p.held; if (s.fire > 0) return null;
    if (!it) {
      if (s.t === 'i') return [V.Take, () => { p.held = { k: 'f', c: s.ing }; say('take', sx(s), sy(s)); }];
      if (s.t === 'r') return s.n ? [V.Take, () => { s.n--; p.held = { k: 'p', L: [] }; say('plate', sx(s), sy(s)); }] : null;
      if (s.t === 'k') return s.dirty ? [V.Wash, () => { p.work = s; }] : null;
      if (s.t === 's') { if (s.burnt) return [V.Scrape, () => { p.work = s; }]; const c = s.cook >= 1 && full(s); return c ? [V.Take, () => { p.held = { k: 'f', c }; s.L = []; s.cook = s.over = 0; pay(p, 1); say('take', sx(s), sy(s)); }] : s.L.length && !full(s) ? [V.Take, () => { p.held = { k: 'f', c: s.L.pop() }; s.cook = s.over = 0; say('take', sx(s), sy(s)); }] : null; } // half a dish isn't cooking yet: the last thing comes out again, or the pot is stuck when nobody orders it any more
      if (s.t === 'b' && s.item && s.item.k === 'f' && raw(s.item.c)) return [V.Chop, () => { p.work = s; }];
      if (s.item && s.item.k === 'x' && !S.some((q) => q.fire > 0)) return null; // nobody grabs the extinguisher by accident
      if ((s.t === 'c' || s.t === 'b') && s.item) return [V.Take, () => { p.held = s.item; s.item = null; s.prog = 0; say('take', sx(s), sy(s)); }];
      return null;
    }
    if (it.k === 'x') return s.t === 'c' && !s.item ? [V['Put down'], () => { s.item = it; p.held = null; say('put', sx(s), sy(s)); }] : null;
    if (it.k === 'f') {
      if (s.t === 's' && okVessel(s, it.c)) return [V.Cook, () => { s.L.push(it.c); p.held = null; pay(p, 1); say('plop', sx(s), sy(s)); }];
      if ((s.t === 'c' || s.t === 'b') && s.item && s.item.k === 'p' && !raw(it.c) && okPlate(s.item.L.concat(it.c))) return [V.Plate, () => { s.item.L.push(it.c); p.held = null; pay(p, 2); say('plate', sx(s), sy(s)); }];
      if ((s.t === 'c' || (s.t === 'b')) && !s.item) return [V['Put down'], () => { s.item = it; s.prog = 0; p.held = null; say('put', sx(s), sy(s)); if (s.t === 'b' && raw(it.c)) p.work = s; }];
      if (s.t === 'r' && s.n && !raw(it.c) && okPlate([it.c])) return [V.Plate, () => { s.n--; p.held = { k: 'p', L: [it.c] }; pay(p, 2); say('plate', sx(s), sy(s)); }];
      if (s.t === 't') return [V.Bin, () => { p.held = null; say('bin', sx(s), sy(s)); }]; return null;
    }
    // A plate.
    if (s.t === 's') { const c = s.cook >= 1 && !s.burnt && full(s); return c && okPlate(it.L.concat(c)) ? [V.Plate, () => { it.L.push(c); s.L = []; s.cook = s.over = 0; pay(p, 3); say('plate', sx(s), sy(s)); }] : null; }
    if (s.t === 'p') { const o = want(it.L); return o ? [V.Serve, () => serve(p, o, s)] : null; }
    if ((s.t === 'c' || s.t === 'b') && s.item && s.item.k === 'f' && !raw(s.item.c) && okPlate(it.L.concat(s.item.c))) return [V.Plate, () => { it.L.push(s.item.c); s.item = null; pay(p, 2); say('plate', sx(s), sy(s)); }];
    if ((s.t === 'c' || s.t === 'b') && s.item && s.item.k === 'p' && s.item.L.length && !it.L.length) return null;
    if ((s.t === 'c' || s.t === 'b') && s.item && s.item.k === 'p' && it.L.length && okPlate(it.L.concat(s.item.L))) return [V.Plate, () => { it.L.push(...s.item.L); s.item = null; rack().n++; pay(p, 1); say('plate', sx(s), sy(s)); }];
    if ((s.t === 'c' || s.t === 'b') && !s.item) return [V['Put down'], () => { s.item = it; p.held = null; say('put', sx(s), sy(s)); }];
    if (s.t === 'r' && !it.L.length) return [V['Put down'], () => { s.n++; p.held = null; say('put', sx(s), sy(s)); }];
    if (s.t === 't' && it.L.length) return [V.Bin, () => { it.L = []; say('bin', sx(s), sy(s)); }]; return null;
  }
  kit.use = use;
  // The station a cook is about to use: close by, and more or less in front. One where there's something to do comes first.
  const IDLE = V['Put down'];
  function look(p) {
    let best = null, top = 1e9; solid.forEach((s) => {
      const x = sx(s), y = sy(s), qx = clamp(p.x, x - .5, x + .5), qy = clamp(p.y, y - .5, y + .5), d = Math.hypot(p.x - qx, p.y - qy); if (d > R + .55) return;
      const u = use(p, s); if (!u) return; const off = Math.abs(turnTo(p.dir, Math.atan2(y - p.y, x - p.x))); if (off > 1.9) return; const v = off + d * 1.2 - (p.tip && p.tip.s === s ? .6 : 0) + (u[0] === IDLE ? .75 : u[0] === V.Bin ? 1.1 : 0) - (s === p.last ? .22 : 0); if (v < top) { top = v; best = { s, u }; }
    });
    return best;
  }
  const burning = (p) => S.some((s) => s.fire > 0 && Math.hypot(sx(s) - p.x, sy(s) - p.y) < 3.4);
  // Waiting at a stove that isn't done yet: the button says so.
  const waits = (p) => S.some((s) => s.t === 's' && !s.burnt && s.cook < 1 && full(s) && Math.hypot(sx(s) - p.x, sy(s) - p.y) < R + 1.1 && Math.abs(turnTo(p.dir, Math.atan2(sy(s) - p.y, sx(s) - p.x))) < 1);
  // What the button does now, for the button itself and for the glow around the station.
  function verb(p) {
    p.aim = null; if (p.down > 0) return (p.verb = 0); if (p.work) { p.aim = p.work; return (p.verb = p.work.t === 'k' ? V.Wash : p.work.t === 's' ? V.Scrape : V.Chop); }
    if (p.held && p.held.k === 'x' && burning(p)) return (p.verb = V.Spray); const b = look(p); p.act = b; p.last = b && b.s; if (b) { p.aim = b.s; return (p.verb = b.u[0]); }
    if (!p.held) { const f = near(p); return (p.verb = f ? V['Pick up'] : waits(p) ? V.Cooking : 0); } return (p.verb = p.held.k === 'f' ? V.Throw : p.held.k === 'p' && waits(p) ? V.Cooking : 0);
  }
  const near = (p) => floor.filter((f) => Math.hypot(f.x - p.x, f.y - p.y) < .85).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  function press(p) {
    if (p.down > 0 || p.work) return false; const v = verb(p); if (!v || v === V.Spray || v === V.Throw) return false;
    if (v === V['Pick up']) { const f = near(p); floor.splice(floor.indexOf(f), 1); p.held = { k: 'f', c: f.c }; say('take', p.x, p.y); } else p.act.u[1](); return true;
  }
  // A tap waits a moment for something to do, so tapping just before you're there, or just before the chopping is done, still works. arm = this press hasn't done anything yet.
  function finger(p, dt) {
    p.rest = Math.max(0, (p.rest || 0) - dt); if (p.press > 0) { p.press = 0; p.calm = 0; if (!p.rest) { p.want = EARLY; p.arm = true; p.hold = 0; } }
    if (p.want > 0) { if (press(p)) { p.want = 0; p.arm = false; p.rest = TWICE; } else p.want -= dt; }
    if (p.arm) { if (!p.in.on) { if (!(p.want > 0)) p.arm = false; } else if ((p.hold += dt) > HOLD) { p.arm = false; if (verb(p) === V.Throw) toss(p); } }
  }
  // A throw bends toward whoever or whatever can take it.
  function toss(p) {
    const c = p.held.c; let a = p.dir, off = .5; const aim = (x, y, far) => { const d = Math.hypot(x - p.x, y - p.y), o = Math.abs(turnTo(p.dir, Math.atan2(y - p.y, x - p.x))); if (d > .8 && d < far && o < off) { off = o; a = Math.atan2(y - p.y, x - p.x); } };
    P.forEach((q) => { if (q !== p && !q.held && !(q.down > 0)) aim(q.x, q.y, 6.5); }); solid.forEach((s) => { if (takes(s, c)) aim(sx(s), sy(s), 5.5); });
    p.held = null; p.kick = t; air.push({ c, x: p.x + Math.cos(a) * .4, y: p.y + Math.sin(a) * .4, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, far: 5.6, by: p }); say('throw', p.x, p.y);
  }
  const takes = (s, c) => !s.fire && ((s.t === 's' && okVessel(s, c)) || (s.t === 'b' && !s.item && raw(c)) || ((s.t === 'c' || s.t === 'b') && s.item && s.item.k === 'p' && !raw(c) && okPlate(s.item.L.concat(c))));
  function land(s, c) { if (s.t === 's' && okVessel(s, c)) { s.L.push(c); return true; } if (takes(s, c) && s.item) { s.item.L.push(c); return true; } if ((s.t === 'c' || s.t === 'b') && !s.item) { s.item = { k: 'f', c }; s.prog = 0; return true; } return false; }
  function fly(dt) {
    for (let i = air.length - 1; i >= 0; i--) {
      const f = air[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.far -= 9 * dt; const q = P.find((p) => p !== f.by && !p.held && !p.work && !(p.down > 0) && Math.hypot(p.x - f.x, p.y - f.y) < .55); if (q) { q.held = { k: 'f', c: f.c }; air.splice(i, 1); say('catch', q.x, q.y); continue; }
      const s = solid.find((o) => Math.abs(sx(o) - f.x) < .5 && Math.abs(sy(o) - f.y) < .5); if (s) { const over = takes(s, f.c) || f.far < 1.2 || s.x === 0 || s.y === 0 || s.x === w - 1 || s.y === h - 1; if (over) { air.splice(i, 1); if (land(s, f.c)) { say('put', sx(s), sy(s)); continue; } floor.push({ c: f.c, x: clamp(f.x - f.vx * .09, 1, w - 2), y: clamp(f.y - f.vy * .09, 1, h - 2), vx: 0, vy: 0 }); say('put', f.x, f.y); continue; } }
      if (f.far <= 0 || f.x < 0 || f.y < 0 || f.x > w - 1 || f.y > h - 1) { air.splice(i, 1); floor.push({ c: f.c, x: clamp(f.x, 1, w - 2), y: clamp(f.y, 1, h - 2), vx: f.vx * .25, vy: f.vy * .25 }); say('put', f.x, f.y); }
    }
    floor.forEach((f) => { const b = belt(f.x, f.y); f.x = clamp(f.x + (f.vx + b[0] * 1.5 + kit.sway * .5) * dt, .9, w - 1.9); f.y = clamp(f.y + (f.vy + b[1] * 1.5) * dt, .9, h - 1.9); f.vx *= 1 - 5 * dt; f.vy *= 1 - 5 * dt; push(f, .22); });
    while (floor.length > 14) floor.shift();
  }

  /* ---------- the orders ---------- */
  const next = rng(seed); let list = []; const dishAt = (i) => { while (list.length <= i) { let d = dishes[Math.floor(next() * dishes.length)]; if (list.length > 1 && list[list.length - 1] === d && list[list.length - 2] === d) d = dishes[(dishes.indexOf(d) + 1) % dishes.length]; list.push(d); } return list[i]; };
  const most = Math.min(T.rail || 4, 2 - (T.calm || 0) + Math.ceil(size / 2)), least = Math.min(4, 1 + Math.ceil(size / 3)), gap = T.orderEvery / (.55 + size * .45);
  function order() { const d = dishAt(made++), life = T.patience + needsTime(d); orders.push({ id: made, d: d.id, L: d.parts, life, left: life }); say('order', w / 2, 0); wait = gap; }
  const needsTime = (d) => d.parts.length * 6;
  function serve(p, o, s) {
    orders.splice(orders.indexOf(o), 1); p.held = null; const n = worth(DISH[o.d]), tip = Math.round(n * .6 * o.left / o.life), sum = n + tip; kit.tips += sum; kit.served++; streak++; pay(p, 6); p.n.serve++; due.push(T.plateBack); say('serve', sx(s), sy(s), { n: sum, id: p.id, d: o.d });
    if (T.trouble && streak && streak % T.streak === 0) { say('send', sx(s), sy(s), { id: p.id }); sent++; }
  }
  // left = 0: on the hard level that customer walks out. Everywhere else they get angry and stay, and only the tip is gone. Nothing ever costs money.
  function book(dt) {
    wait -= dt; if (kit.left > 8 && (orders.length < least || (wait <= 0 && orders.length < most)) && t > .2) { if (orders.length < least && t < 3) { if (orders.length * .8 < t) order(); } else if (wait < gap - 1.5) order(); }
    for (let i = orders.length - 1; i >= 0; i--) { const o = orders[i]; o.left -= dt; if (o.left > 0) continue; o.left = 0; if (T.leave) { orders.splice(i, 1); kit.missed++; streak = 0; say('lost', w / 2, 0); } else if (!o.mad) { o.mad = 1; kit.mad++; streak = 0; // no trouble for the others until there are four in a row again
      say('mad', w / 2, h - 1); } }
    for (let i = due.length - 1; i >= 0; i--) if ((due[i] -= dt) <= 0) { due.splice(i, 1); dirty(); say('back', 0, 0); }
  }

  /* ---------- heat ---------- */
  const flare = () => kit.trouble && kit.trouble.k === 'flare';
  function heat(dt) {
    S.forEach((s) => {
      if (s.t === 's' && s.L.length && !s.burnt && !s.fire) {
        const c = full(s), q = flare() ? 2.2 : 1; if (!c) return;
        if (s.cook < 1) { s.cook = Math.min(1, s.cook + dt * q / (s.in === 'pot' ? T.potSeconds : T.panSeconds)); if (s.cook >= 1) say('done', sx(s), sy(s)); }
        else { const was = s.over; s.over += dt * q / T.burnSeconds; if (was < .45 && s.over >= .45) say('warn', sx(s), sy(s)); if (was < .75 && s.over >= .75) say('warn', sx(s), sy(s)); if (s.over >= 1) { s.burnt = true; s.over = 1; s.fire = .5; say('fire', sx(s), sy(s)); } }
      }
      if (s.fire > 0) { s.fire = Math.min(1, s.fire + dt * .3); s.age = (s.age || 0) + dt; if (s.age > T.spreadSeconds) { s.age = 0; const L = S.filter((o) => !o.fire && ['c', 'b', 's'].includes(o.t) && Math.abs(sx(o) - sx(s)) + Math.abs(sy(o) - sy(s)) < 1.1), o = L[Math.floor(rnd() * L.length)]; if (o && S.filter((q) => q.fire).length < 6) { o.fire = .3; o.age = 0; if (o.t === 's') { if (o.L.length) { o.burnt = true; o.cook = 1; o.over = 1; } } else if (o.item && o.item.k === 'f') o.item = null; say('fire', sx(o), sy(o)); } } }
    });
  }
  function spray(p, dt) { let hit = false; S.forEach((s) => { if (!(s.fire > 0)) return; const x = sx(s) - p.x, y = sy(s) - p.y; if (Math.hypot(x, y) < 3.2 && Math.abs(turnTo(p.dir, Math.atan2(y, x))) < .75) { hit = true; s.fire -= dt * 1.5; if (s.fire <= 0) { s.fire = 0; s.age = 0; p.n.fire++; pay(p, 5); say('out', sx(s), sy(s)); } } }); return hit; }

  /* ---------- moving ---------- */
  const belt = (x, y) => beltAt(M, x, y); let places = [];
  const push = (p, r) => shoveOut(p, r, places, kit.free, w, h);
  function move(p, dt) {
    if (p.down > 0) { p.down -= dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; push(p, R); return; }
    const c = p.in, auto = p.bot || p.away, x0 = p.x, y0 = p.y; if (walk(p, c, dt, { M, at: places, free: kit.free, slick: slick(), sway: kit.sway, dizzy: !auto && dizzy(), steady: auto, speed: auto ? T.robot * T.cook * (dizzy() ? .45 : 1) : T.speed })) { say('trap', x0, y0); say('trap', p.x, p.y); }
    if (p.work) {
      const s = p.work, d = Math.hypot(clamp(p.x, sx(s) - .5, sx(s) + .5) - p.x, clamp(p.y, sy(s) - .5, sy(s) + .5) - p.y), stop = d > R + .7 || s.fire > 0 || p.held; if (stop) { p.work = null; return; }
      if (s.t === 'b') { if (!s.item || s.item.k !== 'f' || !raw(s.item.c)) { p.work = null; return; } s.prog += dt / T.chopSeconds * rate(p); tick(p, dt, 'chop', s); if (s.prog >= 1) { s.item = { k: 'f', c: ready(s.item.c) }; s.prog = 0; p.work = null; pay(p, 3); p.n.chop++; say('cut', sx(s), sy(s)); } }
      else if (s.t === 'k') { if (!s.dirty) { p.work = null; return; } s.prog += dt / T.washSeconds * rate(p); tick(p, dt, 'wash', s); if (s.prog >= 1) { s.prog = 0; s.dirty--; rack().n++; pay(p, 3); say('clean', sx(s), sy(s)); if (!s.dirty) p.work = null; } }
      else if (s.t === 's') { if (!s.burnt) { p.work = null; return; } s.prog += dt / T.washSeconds * rate(p); tick(p, dt, 'scrape', s); if (s.prog >= 1) { s.prog = 0; s.burnt = false; s.L = []; s.cook = s.over = 0; p.work = null; pay(p, 3); say('clean', sx(s), sy(s)); } } else p.work = null;
    }
    p.spray = !!(p.held && p.held.k === 'x' && c.on && burning(p)); if (p.spray) spray(p, dt);
  }
  const slick = () => !!(kit.trouble && kit.trouble.k === 'slick');
  const dizzy = () => !!kit.trouble && kit.trouble.k === 'dizzy';
  const rate = (p) => (p.bot || p.away ? T.cook : 1);
  function tick(p, dt, kind, s) { p.beat = (p.beat || 0) + dt; if (p.beat > (kind === 'chop' ? .19 : .45)) { p.beat = 0; say(kind, sx(s), sy(s)); } }
  // Cooks slip past each other. Nobody can block a doorway, and the computer's cooks walk right past everybody: nobody can get them stuck.
  function shove(dt) { for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = .62 - d; if (o <= 0) continue; const k = o * dt * 5 / d, auto = (p) => p.bot || p.away, i1 = auto(a) || auto(b) ? 0 : 1, i2 = i1; a.x -= dx * k * i1; a.y -= dy * k * i1; b.x += dx * k * i2; b.y += dy * k * i2; } }

  /* ---------- kitchens that don't keep still ---------- */
  function room(dt) {
    const K = M.K; if (K.go) { const s = (t + 2) % (K.every * 2), a = clamp((s < K.every ? s : s - K.every) / 1.6, 0, 1), e = a * a * (3 - 2 * a), q = t < K.every - 2 ? 0 : s < K.every ? 1 - e : e; gx = K.go[0] * q; gy = K.go[1] * q; if (a > 0 && a < 1 && !kit.moving && t > 3) say('slide', w / 2, h / 2); kit.moving = a < 1 && t > K.every - 2; }
    if (M.k === 'deck') { const s = t % 11; kit.sway = s > 6 ? Math.sin((s - 6) / 5 * Math.PI) * 2.1 * (Math.floor(t / 11) % 2 ? -1 : 1) : 0; if (s > 6 && s - dt <= 6) say('wave', w / 2, h / 2); }
    if (M.street.length) {
      nextRide -= dt; const y = (M.street[0] + M.street[M.street.length - 1]) / 2;
      if (!ride && nextRide <= 1.6 && !kit.horn) { kit.horn = 1; say('horn', 0, y); } if (!ride && nextRide <= 0) { const s = (gone++ % 2) ? -1 : 1; ride = { x: s > 0 ? -3 : w + 2, y, s }; nextRide = 9 + rnd() * 3; kit.horn = 0; }
      if (ride) { ride.x += ride.s * 8.5 * dt; P.forEach((p) => { if (!(p.down > 0) && Math.abs(p.x - ride.x) < 1.25 && Math.abs(p.y - ride.y) < .85) { drop(p); p.work = null; p.down = 1.5; p.vx = ride.s * 5; p.vy = (p.y < ride.y ? -1 : 1) * 4.5; say('bump', p.x, p.y, { id: p.id }); } }); if (ride.x < -4 || ride.x > w + 3) ride = null; }
    }
    if (kit.trouble) { kit.trouble.left -= dt; if (kit.trouble.left <= 0) kit.trouble = null; }
    if (kit.cat) prowl(dt);
  }
  // The cat runs to a counter with food on it, takes it, and runs off. It turns back when a cook comes close. It only wants loose food, never a plate.
  function prowl(dt) {
    const c = kit.cat, inside = (a) => clamp(a, .5, h - 1.5), bait = () => S.filter((s) => (s.t === 'c' || s.t === 'b') && s.item && s.item.k === 'f' && !s.fire && !P.some((p) => p.work === s)).sort((a, b) => Math.hypot(sx(a) - c.x, sy(a) - c.y) - Math.hypot(sx(b) - c.x, sy(b) - c.y))[0];
    c.left -= dt; const boo = P.find((p) => Math.hypot(p.x - c.x, p.y - c.y) < .75); if (boo && c.x > -.5 && c.x < w - .5 && !c.off) { c.off = true; if (c.got) { floor.push({ c: c.got, x: clamp(c.x, 1, w - 2), y: clamp(c.y, 1, h - 2), vx: 0, vy: 0 }); c.got = ''; } pay(boo, 3); say('shoo', c.x, c.y, { id: boo.id }); }
    if (c.left < 0) c.off = true; let gx1 = c.side < 0 ? -2.5 : w + 1.5, gy1 = c.y, v = c.off ? 6 : 3.3;
    if (!c.off) { const s = bait(); if (s) { gx1 = sx(s); gy1 = sy(s); if (Math.hypot(gx1 - c.x, gy1 - c.y) < .3) { c.got = s.item.c; s.item = null; s.prog = 0; c.off = true; say('steal', c.x, c.y); } } else { gx1 = w / 2 - .5 + Math.cos(t * .9) * w * .32; gy1 = inside(h / 2 + Math.sin(t * 1.3) * h * .25); } }
    const d = Math.hypot(gx1 - c.x, gy1 - c.y) || 1; c.x += (gx1 - c.x) / d * Math.min(d, v * dt); c.y += (gy1 - c.y) / d * Math.min(d, v * dt); if (Math.abs(gx1 - c.x) > .02) c.s = gx1 > c.x ? 1 : -1; if (c.off && (c.x < -2.3 || c.x > w + 1.3)) kit.cat = null;
  }
  kit.hurt = (k) => { if (k === 'cat') { const side = rnd() < .5 ? -1 : 1; kit.cat = { x: side < 0 ? -2 : w + 1, y: h / 2, side, s: -side, got: '', off: false, left: T.troubleSeconds + 5 }; return say('trouble', w / 2, h / 2, { t: k }); } kit.trouble = { k, left: T.troubleSeconds }; say('trouble', w / 2, h / 2, { t: k }); };

  /* ---------- a step ---------- */
  kit.step = (dt, left = 99) => {
    t += dt; kit.left = left; room(dt); places = solid.map((s) => [sx(s), sy(s)]); book(dt); heat(dt); P.forEach((p) => { if (p.bot || p.away) think(kit, p, dt, rnd); }); P.forEach((p) => move(p, dt)); shove(dt); fly(dt);
    P.forEach((p) => { finger(p, dt); if (!p.bot) { verb(p); p.calm = (p.calm || 0) + dt; if ((p.ask = (p.ask || 0) - dt) <= 0 || (p.tip && p.tip.held !== p.held)) { p.ask = .2; p.tip = kit.served < T.coach || p.calm > 5 ? advise(kit, p) : null; } } });
  };
  // Everything there is to see, for the drawing and for the phones (simmer-wire.js packs it).
  const codeOf = (it) => (!it ? '' : it.k === 'f' ? it.c : it.k === 'x' ? 'x' : `p:${it.L.join()}`);
  kit.snap = () => ({
    t, gx, gy, sway: kit.sway, ride: ride && [ride.x, ride.y, ride.s], horn: kit.horn ? 1 : 0, cat: kit.cat && [kit.cat.x, kit.cat.y, kit.cat.s, kit.cat.got], trouble: kit.trouble ? kit.trouble.k : '', tips: kit.tips, served: kit.served, streak, orders: orders.map((o) => ({ id: o.id, d: o.d, f: T.leave ? o.left / o.life : Math.max(ANGRY, o.left / o.life) })),
    P: P.map((p) => ({ id: p.id, x: p.x, y: p.y, dir: p.dir, held: codeOf(p.held), work: p.work ? (p.work.t === 'k' ? 2 : p.work.t === 's' ? 3 : 1) : 0, down: p.down > 0 ? 1 : 0, spray: p.spray ? 1 : 0, verb: p.verb, aim: p.aim ? p.aim.i : -1, away: p.away ? 1 : 0, tip: !p.tip ? -1 : p.tip.s ? p.tip.s.i : ON_FLOOR + floor.indexOf(p.tip.f) })),
    S: S.map((s) => ({ item: codeOf(s.item), L: s.L || null, cook: s.cook || 0, over: s.over || 0, burnt: s.burnt ? 1 : 0, fire: s.fire, prog: s.prog, n: s.t === 'r' ? s.n : s.t === 'k' ? s.dirty : 0 })), floor: floor.map((f) => [f.c, f.x, f.y]), air: air.map((f) => [f.c, f.x, f.y, f.far])
  });
  // The whole kitchen as plain text, for a page that's reloaded while the game is paused. Loading it into a new kitchen of the same round carries on right there.
  const KEPT = ['tips', 'served', 'missed', 'mad', 'trouble', 'cat', 'horn', 'moving', 'sway', 'left'], at = (s) => (s ? s.i : -1);
  kit.save = () => JSON.parse(JSON.stringify({ t, gx, gy, made, wait, gone, streak, ride, nextRide, sent, floor, orders, due, kit: Object.fromEntries(KEPT.map((k) => [k, kit[k]])), S, air: air.map((f) => Object.assign({}, f, { by: P.indexOf(f.by) })), P: P.map((p) => Object.assign({}, p, { work: at(p.work), aim: null, last: null, tip: null, act: null, ai: null, in: null })) }));
  kit.load = (v) => {
    ({ t, gx, gy, made, wait, gone, streak, ride, nextRide, sent } = v); const fill = (L, M1) => { L.length = 0; L.push(...M1); }; fill(floor, v.floor); fill(orders, v.orders); fill(due, v.due); KEPT.forEach((k) => { kit[k] = v.kit[k]; }); v.S.forEach((s, i) => { Object.keys(S[i]).forEach((k) => { if (!(k in s)) delete S[i][k]; }); Object.assign(S[i], s); });
    fill(P, v.P.map((p) => Object.assign(p, { work: S[p.work] || null, ai: { wait: 0 }, in: { a: 0, m: 0, on: false }, press: 0 }))); fill(air, v.air.map((f) => Object.assign(f, { by: P[f.by] || null }))); places = solid.map((s) => [sx(s), sy(s)]); events = []; P.forEach(verb);
  };
  kit.press = press; kit.take = () => { const e = events; events = []; return e; }; kit.takeSent = () => { const n = sent; sent = 0; return n; }; P.forEach(verb);
  return kit;
}
export const troubles = Object.keys(TROUBLE); export { FOOD };
