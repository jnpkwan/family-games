// The computer's cooks. They look at the orders, work out what's still missing, and each takes a job nobody else is doing. They use the same stations people do.
// kit = the kitchen (simmer-sim.js). A job is a station to walk to, or food on the floor.
import { COOKED, raw, whole, ready, fits, less } from './simmer-rules.js';
const near = (p, x, y) => Math.hypot(p.x - x, p.y - y);

// The other end of a trapdoor, or null.
const exit = (kit, x, y) => { for (const [a, b] of kit.M.doors) { if (a[0] === x && a[1] === y) return b; if (b[0] === x && b[1] === y) return a; } return null; }, WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// How far every open tile is from the tiles in goal. Whoever steps on a trapdoor stands at the other end of it.
function field(kit, goal) {
  const { w, h } = kit.M, F = new Int16Array(w * h).fill(-1), Q = [], add = (x, y, d) => { if (x < 0 || y < 0 || x >= w || y >= h || F[y * w + x] >= 0 || !kit.free(x, y)) return; F[y * w + x] = d; Q.push([x, y]); }; goal.forEach(([x, y]) => add(x, y, 0));
  for (let i = 0; i < Q.length; i++) { const [x, y] = Q[i], [u, v] = exit(kit, x, y) || [x, y]; WAYS.forEach(([a, b]) => add(u + a, v + b, F[y * w + x] + 1)); }
  return F;
}
const beside = (kit, s) => { const x = Math.round(kit.sx(s)), y = Math.round(kit.sy(s)); return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]; };
// A corner nobody can stand beside is no use to anybody.
const reach = (kit, s) => beside(kit, s).some(([x, y]) => kit.free(x, y));
const cell = (kit, p) => { const { w, h } = kit.M, x = Math.max(0, Math.min(w - 1, Math.round(p.x))), y = Math.max(0, Math.min(h - 1, Math.round(p.y))); if (kit.free(x, y)) return [x, y]; return [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => kit.free(a, b)).sort((a, b) => near(p, ...a) - near(p, ...b))[0] || [x, y]; };

// What there is to do with empty hands, the most urgent first. Every job has a key, so no two cooks take the same one.
function jobs(kit, me) {
  const { S, P } = kit, L = [], add = (key, s, f) => L.push({ key, s, f }), held = P.filter((p) => p !== me && p.held).map((p) => p.held), used = new Set(), on = (s) => s.item && !s.fire;
  if (S.some((s) => s.fire > 0) && !held.some((h) => h.k === 'x')) { const s = S.find((q) => on(q) && q.item.k === 'x'); if (s) add('x', s); }
  const plates = S.filter((s) => on(s) && s.item.k === 'p'), loose = S.filter((s) => on(s) && s.item.k === 'f'), stoves = S.filter((s) => s.t === 's' && !s.fire), boards = S.filter((s) => s.t === 'b'), hands = held.filter((h) => h.k === 'f').map((h) => h.c), fly = kit.air.map((f) => f.c), carried = held.filter((h) => h.k === 'p');
  stoves.filter((s) => s.burnt).forEach((s) => add(`burnt${s.i}`, s));
  const chop = []; boards.forEach((s) => { if (on(s) && s.item.k === 'f' && raw(s.item.c)) chop.push(s); });
  const grab = (list, c) => { const i = list.indexOf(c); if (i < 0) return false; list.splice(i, 1); return true; };
  // One piece of ready food: is it on its way already? If not, who does what next.
  // direct = there's a plate or a pan waiting for it. Otherwise it's left where it is, for whoever comes along with the plate.
  function piece(code, direct) {
    if (grab(hands, code) || grab(fly, code)) return; let s = loose.find((q) => !used.has(q) && q.item.c === code); if (s) { used.add(s); return direct ? add(`take${s.i}`, s) : 0; }
    let f = kit.floor.find((q) => !used.has(q) && q.c === code); if (f) { used.add(f); return add(`floor${Math.round(f.x * 9)}.${Math.round(f.y * 9)}`, null, f); }
    if (code.includes('.')) {
      const r = whole(code); s = chop.find((q) => !used.has(q) && q.item.c === r); if (s) { used.add(s); return add(`chop${s.i}`, s); } if (grab(hands, r) || grab(fly, r)) return;
      s = loose.find((q) => !used.has(q) && q.item.c === r && q.t !== 'b'); if (s) { used.add(s); return add(`take${s.i}`, s); } f = kit.floor.find((q) => !used.has(q) && q.c === r); if (f) { used.add(f); return add(`floor${Math.round(f.x * 9)}.${Math.round(f.y * 9)}`, null, f); }
    }
    const crates = S.filter((q) => q.t === 'i' && q.ing === whole(code)).sort((a, b) => near(me, a.x, a.y) - near(me, b.x, b.y)); for (let n = 0; ; n++) { const key = `get${whole(code)}${n}`; if (!used.has(key)) { used.add(key); return add(key, crates[n % crates.length]); } }
  }
  const mine = new Set(), short = new Set(), looks = kit.orders.slice(0, P.length + 1), rack = S.filter((s) => s.t === 'r' && s.n);
  looks.forEach((o) => {
    const c = carried.filter((h) => !mine.has(h) && fits(h.L, o.L)).sort((a, b) => b.L.length - a.L.length)[0]; let plate = plates.filter((s) => !mine.has(s) && fits(s.item.L, o.L)).sort((a, b) => b.item.L.length - a.item.L.length)[0], have;
    if (c && (!plate || c.L.length >= plate.item.L.length)) { mine.add(c); have = c.L; plate = null; } else if (plate) { mine.add(plate); have = plate.item.L; } else have = null;
    if (have && have.length === o.L.length) { if (plate) add(`take${plate.i}`, plate); return; }
    const miss = have ? less(o.L, have) : o.L; let cookedReady = false; const fetchPlate = () => { if (!have && rack.length && !L.some((j) => j.key === `plate${o.id}`)) add(`plate${o.id}`, rack[0]); }; if (miss.some((x) => !COOKED[x])) fetchPlate();
    miss.forEach((part) => {
      if (!COOKED[part]) return void piece(part, !!plate); const C = COOKED[part];
      // Somebody took it off the stove with bare hands: it's in their hands, on a counter or on the floor, and only needs a plate.
      if (grab(hands, part)) return void fetchPlate(); const off = loose.find((s) => !used.has(s) && s.item.c === part), low = !off && kit.floor.find((f) => !used.has(f) && f.c === part);
      if (off) { used.add(off); if (plate) add(`take${off.i}`, off); else cookedReady = true; return; } if (low) { used.add(low); return void add(`floor${Math.round(low.x * 9)}.${Math.round(low.y * 9)}`, null, low); }
      let v = stoves.find((s) => !used.has(s) && !s.burnt && s.cook >= 1 && kit.full(s) === part); if (v) { used.add(v); cookedReady = true; return; }
      v = stoves.find((s) => !used.has(s) && !s.burnt && s.L.length && kit.full(s) === part); if (v) { used.add(v); return; }
      v = stoves.filter((s) => !used.has(s) && !s.burnt && s.in === C.in && !kit.full(s) && fits(s.L, C.of)).sort((a, b) => b.L.length - a.L.length)[0]; if (!v) return void short.add(C.in); used.add(v); less(C.of, v.L).forEach((x) => piece(x, true));
    });
    if (plate && cookedReady) L.splice(Math.min(L.length, 1), 0, { key: `take${plate.i}`, s: plate }); else if (cookedReady) fetchPlate();
  });
  // Everybody waits for a pot, and one is taken up by food nobody ordered (its customer is gone): empty it.
  if (short.size) stoves.filter((s) => short.has(s.in) && !used.has(s) && !s.burnt && s.L.length && (s.cook >= 1 || !kit.full(s))).forEach((s) => add(`empty${s.i}`, s));
  const sinks = S.filter((s) => s.t === 'k' && s.dirty), low = S.reduce((n, s) => n + (s.t === 'r' ? s.n : 0), 0) < 2; sinks.forEach((s) => { const j = { key: `wash${s.i}`, s }; if (low) L.unshift(j); else L.push(j); }); chop.forEach((s) => { if (!used.has(s)) add(`chop${s.i}`, s); });
  // Nothing on the stove for anybody? Clear counters of food nobody wants when it's getting full.
  return L;
}
// What to do with what this cook is holding.
function carry(kit, p) {
  const { S } = kit, it = p.held, taken = (s) => 'cb'.includes(s.t) && kit.P.some((q) => q !== p && q.held && q.ai.job && q.ai.job.s === s), close = (L) => L.map((s) => [near(p, kit.sx(s), kit.sy(s)), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), can = (f) => close(S.filter((s) => !s.fire && reach(kit, s) && f(s) && !taken(s) && kit.use(p, s))), empty = () => can((s) => s.t === 'c' && !s.item);
  if (it.k === 'x') { const f = close(S.filter((s) => s.fire > 0))[0]; return f ? { s: f, spray: 1 } : { s: empty()[0] }; }
  if (it.k === 'f') {
    if (raw(it.c)) return { s: can((s) => s.t === 'b' && !s.item)[0] || empty()[0] || can((s) => s.t === 't')[0] };
    const v = can((s) => s.t === 's' && !(p.ai && p.ai.shun === s && p.ai.til > kit.t)).sort((a, b) => b.L.length - a.L.length)[0], pl = can((s) => s.item && s.item.k === 'p' && kit.orders.some((o) => fits(s.item.L.concat(it.c), o.L)))[0]; if (v && kit.orders.some((o) => less(o.L, []).some((x) => COOKED[x] && COOKED[x].of.includes(it.c)))) return { s: v }; if (pl) return { s: pl }; const rk = COOKED[it.c] && kit.orders.some((o) => fits([it.c], o.L)) && can((s) => s.t === 'r')[0]; if (rk) return { s: rk };
    return { s: empty()[0] || can((s) => s.t === 't')[0] };
  }
  const go = can((s) => s.t === 'p')[0]; if (go) return { s: go }; const good = (more) => kit.orders.some((o) => fits(it.L.concat(more), o.L));
  const v = can((s) => s.t === 's').filter((s) => good(kit.full(s)))[0]; if (v) return { s: v }; const f = can((s) => s.item && s.item.k === 'f').filter((s) => good(s.item.c))[0]; if (f) return { s: f };
  const wait = S.find((s) => s.t === 's' && !s.burnt && !s.fire && s.cook > .55 && s.cook < 1 && kit.okPlate(it.L.concat(kit.full(s))) && good(kit.full(s))); if (wait) return { s: wait, wait: 1 };
  const e = empty(); if (it.L.length && !good([]) && e.length < 3) return { s: can((s) => s.t === 't')[0] }; return { s: e[0] || can((s) => s.t === 'r')[0] };
}
export function think(kit, p, dt, rnd) {
  const a = p.ai, c = p.in; c.on = false; if (p.down > 0) { a.job = null; return; } if (p.work) { c.m = 0; return; } a.wait -= dt; a.age = (a.age || 0) + dt;
  const T = kit.T, gone = !a.job || a.held !== p.held || a.age > 7 || (a.job.f && !kit.floor.includes(a.job.f)) || (a.job.s && a.job.s.fire > 0 && !a.job.spray) || (a.job.s && !a.job.spray && !a.job.wait && a.age > .4 && !kit.use(p, a.job.s));
  if (gone) {
    if (a.wait > 0) { c.m = 0; return; } a.held = p.held; a.age = 0; a.F = null; a.wait = T.ponder * (.4 + rnd() * .9);
    if (p.held) { a.job = carry(kit, p); if (!a.job.s) a.job = null; }
    else { const busy = new Set(kit.P.filter((q) => q !== p && q.ai.job).map((q) => q.ai.job.key)), L = jobs(kit, p).filter((j) => (j.s || j.f) && !busy.has(j.key) && !(j.s && kit.P.some((q) => q !== p && q.work === j.s))); const top = L.slice(0, 3).map((j, i) => [i * 2.2 + near(p, j.s ? kit.sx(j.s) : j.f.x, j.s ? kit.sy(j.s) : j.f.y) * .5, j]).sort((m, n) => m[0] - n[0])[0]; a.job = top ? top[1] : null; }
    if (!a.job) { a.wait = .3; c.m = 0; return; }
  }
  const j = a.job, x = j.s ? kit.sx(j.s) : j.f.x, y = j.s ? kit.sy(j.s) : j.f.y, [cx, cy] = cell(kit, p), w = kit.M.w;
  const d = j.s ? Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) : near(p, x, y), side = j.s ? Math.min(Math.abs(p.x - x), Math.abs(p.y - y)) : 0, there = j.spray ? near(p, x, y) < 2.4 : j.s ? d < .98 && side < .42 : d < .6;
  if (there) {
    c.a = Math.atan2(y - p.y, x - p.x); c.m = j.spray ? .13 : .2; if (j.spray) { c.on = true; return; } if (j.wait && !kit.use(p, j.s)) { if (!j.s.L.length || j.s.fire) a.job = null; return; }
    a.pause = (a.pause || 0) + dt; if (a.pause < T.ponder * .5) return; a.pause = 0; if (j.s) { const u = kit.use(p, j.s); if (j.key && j.key.startsWith('empty')) { a.shun = j.s; a.til = kit.t + 8; } if (u) u[1](); a.job = null; } else { kit.floor.splice(kit.floor.indexOf(j.f), 1); p.held = { k: 'f', c: j.f.c }; a.job = null; } a.wait = T.ponder * rnd() * .6; return;
  }
  a.look = (a.look || 0) - dt; if (!a.F || a.look <= 0) { a.look = .35; a.F = field(kit, j.s ? beside(kit, j.s) : [[Math.round(x), Math.round(y)]]); }
  const here = a.F[cy * w + cx]; if (here < 0) { a.job = null; a.wait = .4; c.m = 0; return; }
  let tx = cx, ty = cy; const hole = exit(kit, cx, cy), spot = cy * w + cx; if (p.via) a.out = spot; else if (a.out !== spot) a.out = -1;
  if (here > 0 && !(hole && a.out !== spot)) { let best = here; WAYS.forEach(([u, v]) => { const X = cx + u, Y = cy + v; if (X < 0 || Y < 0 || X >= w || Y >= kit.M.h) return; const [m, n] = exit(kit, X, Y) || [X, Y], f = kit.free(X, Y) ? a.F[n * w + m] : -1; if (f >= 0 && f < best) { best = f; tx = X; ty = Y; } }); }
  // On the right tile: line up with the station, then step up to it.
  if (!here) { const far = near(p, cx, cy) > .3; tx = far ? cx : x; ty = far ? cy : y; }
  c.a = Math.atan2(ty - p.y, tx - p.x); c.m = here ? 1 : .6;
}
// The next step for a person: the same thinking, only it doesn't walk there. It stays with one idea until that's done, so the arrow doesn't jump about.
export function advise(kit, p) {
  if (p.down > 0 || p.work) return null; const old = p.tip && p.tip.held === p.held ? p.tip : null;
  if (p.held) { if (old && old.til > kit.t && (old.wait ? old.s.cook < 1 && old.s.L.length : kit.use(p, old.s) || (p.held.k === 'x' && old.s.fire > 0))) return old; const j = carry(kit, p); return j.s ? { s: j.s, wait: j.wait, held: p.held, til: kit.t + 2.5 } : null; }
  const busy = new Set(kit.P.filter((q) => q !== p).map((q) => (q.bot || q.away ? q.ai.job : q.tip)).filter(Boolean).map((j) => j.key)), L = jobs(kit, p).filter((j) => (j.s || j.f) && !busy.has(j.key) && !(j.s && kit.P.some((q) => q !== p && q.work === j.s))); if (old && L.some((j) => j.key === old.key && j.s === old.s)) return old;
  const top = L.slice(0, 3).map((j, i) => [i * 2.2 + (j.s ? near(p, kit.sx(j.s), kit.sy(j.s)) : near(p, j.f.x, j.f.y)) * .5, j]).sort((a, b) => a[0] - b[0])[0]; return top ? { s: top[1].s, f: top[1].f, key: top[1].key, held: null } : null;
}
export { ready };
