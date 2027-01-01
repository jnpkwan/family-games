// The computer's movers, and the hints for everybody else. Every one of them knows the way around the house (reach, and toTruck) and picks something to carry (plan).
// They come and help a person who's pulling at something too heavy, and then let that person lead. movers-sim.js asks them what to do, sixty times a second.
import { tide, lava, inZone } from './movers-sim.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), LOOSE = 0, HELD = 1, auto = (p) => p.bot || p.away;

/* ---------- the way around the house ---------- */
// Every tile, and where you can go from it. A shut door is only a detour: it opens again. key = what can change.
function ways(kit) {
  const { M, G } = kit, K = M.K, horn = K.go && kit.horn, tx = Math.round(horn ? (G.tx > K.go / 2 ? 0 : K.go) : G.tx), woke = kit.dog && kit.dog.st > 0, santa = !!kit.sleigh && !kit.sleigh.st, key = `${tx}${G.a}${G.b}${woke}${santa}`; if (kit._ways && kit._ways.key === key) return kit._ways;
  const { w, h1 } = M, n = w * h1, truck = (x, y) => x >= M.truck.x + tx && x < M.truck.x + tx + M.truck.w && y >= M.truck.y, to = Array.from({ length: n }, () => []), from = Array.from({ length: n }, () => []);
  const link = (x, y, u, v, c) => { if (truck(x, y) || truck(u, v)) return; to[y * w + x].push([v * w + u, c]); from[v * w + u].push([y * w + x, c]); };
  for (let y = 0; y < h1; y++) for (let x = 0; x < w; x++) [[1, 0, '>'], [0, 1, 'v']].forEach(([a, b, s]) => {
    const u = x + a, v = y + b; if (u >= w || v >= h1) return; const q = M.block[`${x},${y}${s}`]; if (q && q.kind !== 'a' && q.kind !== 'b' && q.kind !== 'ledge') return; if (q && q.kind === 'ledge') return link(x, y, u, v, .6); const c = 1 + (woke && danger(M, u, v) ? 7 : 0) + (q && G[q.kind] ? 7 : 0) + (M.wet(u, v) ? .3 : 0), up = M.beltAt(x, y), up2 = M.beltAt(u, v), down = b && (up === 1 || up2 === 1) ? -.4 : b && (up === -1 || up2 === -1) ? 1.5 : 0;
    link(x, y, u, v, c + down); link(u, v, x, y, c + (b && (up === 1 || up2 === 1) ? 1.5 : b && (up === -1 || up2 === -1) ? -.4 : 0));
  });
  M.chutes.forEach(([a, b, c, d]) => { for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = b * w + a, u = a + x, v = b + y; if (u < 0 || v < 0 || u >= w || v >= h1) continue; to[i] = to[i].filter((e) => e[0] !== v * w + u); from[v * w + u] = from[v * w + u].filter((e) => e[0] !== i); } link(a, b, c, d, .5); });
  const goals = []; for (let x = M.truck.x + tx; x < M.truck.x + tx + M.truck.w; x++) goals.push((M.truck.y - 1) * w + x); const spot = ([a, b]) => Math.round(b) * w + Math.round(a); M.tramps.forEach((q) => goals.push(spot(q))); if (santa) goals.push([spot(M.sleigh), 2.5]);
  return (kit._ways = { key, w, to, from, home: spread(n, from, goals), zap: M.zap && spread(n, from, [spot(M.zap)]) });
}
const danger = (M, x, y) => M.dog && Math.hypot(x - M.dog[0], y - M.dog[1]) < M.dog[2] + .2;
// The way back into the house, for furniture that's homesick.
export const inward = (kit) => { const W = ways(kit); return W.in || (W.in = spread(kit.M.w * kit.M.h1, W.from, [kit.nest[1] * kit.M.w + kit.nest[0]])); };
// The way to any one place. k = what it's kept under.
export const wayTo = (kit, k, x, y) => { const W = ways(kit); return W[k] || (W[k] = spread(kit.M.w * kit.M.h1, W.from, [cell(kit.M, x, y)])); };
// Big things go to the machine that makes them small first, when that's closer than the truck.
const field = (kit, it, i) => { const W = ways(kit); return W.zap && it && it.heavy && W.zap.far[i] < W.home.far[i] + 3 ? W.zap : W.home; };
// How far every tile is from these, and which one comes before it on the way.
function spread(n, edges, goals) { const far = new Float32Array(n).fill(1e6), next = new Int16Array(n).fill(-1), Q = []; goals.forEach((q) => { const [g, c] = Array.isArray(q) ? q : [q, 0]; far[g] = c; Q.push(g); }); for (let i = 0; i < Q.length && i < 9000; i++) { const a = Q[i]; for (const [b, c] of edges[a]) if (far[a] + c < far[b] - 1e-4) { far[b] = far[a] + c; next[b] = a; Q.push(b); } } return { far, next }; }
const cell = (M, x, y) => clamp(Math.round(y), 0, M.h1 - 1) * M.w + clamp(Math.round(x), 0, M.w - 1);
const reach = (kit, x, y) => spread(kit.M.w * kit.M.h1, ways(kit).to, [cell(kit.M, x, y)]);
// The way from here to the truck: straight for the furthest tile on the route that can be seen from here. Around a tight corner it's the middle of this tile first.
function homeward(kit, x, y, r, it) {
  const M = kit.M; let i = cell(M, x, y), best = null; const W = field(kit, it, i), tr = M.tramps.find(([a, b]) => Math.hypot(a - x, b - y) < 1.3); if (tr) return tr; if (kit.eleph && Math.hypot(kit.eleph.x - x, M.eleph[1] - y) < 2.2) return [kit.eleph.x, M.eleph[1]]; if (kit.sleigh && !kit.sleigh.st && Math.hypot(M.sleigh[0] - x, M.sleigh[1] - y) < 1.5) return M.sleigh; if (W !== ways(kit).home && Math.hypot(M.zap[0] - x, M.zap[1] - y) < 1.4) return M.zap; const mid = [i % M.w, Math.floor(i / M.w)];
  for (let k = 0; k < 4; k++) { const j = W.next[i]; if (j < 0) break; const u = j % M.w, v = Math.floor(j / M.w); if (Math.abs(u - i % M.w) + Math.abs(v - Math.floor(i / M.w)) > 1) { if (!k) best = mid; break; } if (!open(kit, x, y, u, v, k ? r : r * .9)) { if (!k) best = Math.hypot(mid[0] - x, mid[1] - y) > .07 ? mid : [u, v]; break; } best = [u, v]; i = j; }
  if (best) return best; const q = kit.G.truck; return [clamp(x, q.x0 + .4, q.x1 - .4), q.y0 + .5];
}
const open = (kit, x, y, u, v, r) => { if (kit.G.ledges.length && kit.G.over(x, y, u, v) > 0) return false; const d = Math.hypot(u - x, v - y), n = Math.ceil(d / .25); for (let i = 1; i <= n; i++) if (kit.G.hits(x + (u - x) * i / n, y + (v - y) * i / n, r)) return false; return true; };
function toward(kit, p, it) { const M = kit.M, me = cell(M, p.x, p.y), goal = cell(M, it.x, it.y); if (me === goal || (Math.hypot(it.x - p.x, it.y - p.y) < 1.8 && open(kit, p.x, p.y, p.x + (it.x - p.x) * .6, p.y + (it.y - p.y) * .6, .2))) return [it.x, it.y]; const A = p.ai; if (A.path !== goal || A.from !== me || !A.next) { A.path = goal; A.from = me; const f = reach(kit, p.x, p.y); let i = goal, far = []; while (i >= 0 && i !== me) { far.push(i); i = f.next[i]; } far.reverse(); A.next = far.slice(0, 4); } let best = null; for (const j of A.next) { const u = j % M.w, v = Math.floor(j / M.w); if (best && !open(kit, p.x, p.y, u, v, .26)) break; best = [u, v]; } return best || [it.x, it.y]; }

/* ---------- who carries what ---------- */
export function plan(kit) {
  const { P, I, T } = kit, crew = P.filter(auto), free = crew.filter((p) => !p.held && !(p.down > 0)), W = ways(kit), M = kit.M; if (!crew.length) return;
  const spare = kit.M.mats.length && I.some((it) => it.st === LOOSE && !kit.plugs(it)), high = M.wave && tide(kit.t).st, can = (it) => (!it.S.cart || kit.full(it)) && !(high && kit.sand(it)) && !(kit.hand && kit.hand.st && Math.hypot(it.x - kit.hand.x, it.y - kit.hand.y) < 1.1) && (it.st === LOOSE && !(it.car >= 0) && !(spare && kit.plugs(it)) || (it.st === HELD && it.heavy && !it.ghost && kit.muscle(it) < kit.needs(it))), claims = (it) => free.filter((p) => p.ai.job === it).length;
  crew.forEach((p) => { if (p.ai.job && (p.held || !can(p.ai.job))) p.ai.job = null; }); const alone = I.some((it) => it.st === HELD && it.heavy && kit.muscle(it) < kit.needs(it) && it.by.some((p) => !auto(p)));
  free.forEach((p) => {
    if (p.ai.job && !alone) return; if (p.ai.job && p.ai.job.by.some((q) => !auto(q))) return; const f = reach(kit, p.x, p.y), idle = free.filter((q) => q !== p && !q.ai.job).length; let best = null, top = 1e5;
    for (const it of I) {
      if (!can(it) || (p.ai.no === it && p.ai.until > kit.t)) continue; const far = f.far[cell(M, it.x, it.y)]; if (far > 1e5) continue; const short = kit.needs(it) - kit.muscle(it) - claims(it) + (p.ai.job === it ? 1 : 0), people = it.by.some((q) => !auto(q)); if (short <= 0) continue; if (alone && !people && p.ai.job && p.ai.job !== it) continue;
      let s = far + W.home.far[cell(M, it.x, it.y)] * .25 + Math.abs(Math.sin(it.i * 7.3 + P.indexOf(p) * 3.1)) * 2.4; if (p.giant > 0 && it.heavy) s -= 14; if (people) s -= 30; else if (it.by.length || claims(it)) s -= 6; else if (short > 1 && !(p.giant > 0) && idle + 1 < short) s += crew.length >= short ? 9 : T.drag && short === 2 ? 16 : 60; if (it.S.run) s += 1.5; if (s < top) { top = s; best = it; }
    }
    if (best) { if (p.ai.job !== best) { p.ai.since = kit.t; p.ai.reach = 0; } p.ai.job = best; }
  });
}

/* ---------- what one of them does now ---------- */
export function think(kit, p, dt, rnd) {
  const A = p.ai, T = kit.T, M = kit.M, go = (x, y, m = 1) => { const d = Math.hypot(x - p.x, y - p.y); p.in = { a: Math.atan2(y - p.y, x - p.x), m: d < .12 ? 0 : m, on: false }; }, stay = () => { p.in = { a: p.in.a, m: 0, on: false }; };
  if (p.down > 0) return stay(); if (p.away && p.toss) p.toss = 0; if ((A.wait -= dt) > 0) return stay();
  // The jeepney goes first.
  if (M.road.length > 1 && !M.K.go) { const y = Math.round(p.y), top = M.road[0], low = M.road[M.road.length - 1], off = y < top || y > low, near = y === top - 1 || y === low + 1, to = p.held ? 1 : -1; if (off && near && (kit.horn || (kit.ride && Math.abs(kit.ride.x - p.x) < 9 && (kit.ride.x - p.x) * kit.ride.s < 2)) && (p.held ? y < top : y > low) && to && (p.held || (A.job && A.job.y < top))) return stay(); }
  const it = p.held;
  // Bantay is awake: wait outside his circle, unless there's a way around it.
  if (kit.dog && kit.dog.st > 0 && (it || A.job) && !danger(M, p.x, p.y)) { const [u, v] = it ? homeward(kit, it.heavy ? it.x : p.x, it.heavy ? it.y : p.y, .3, it) : toward(kit, p, A.job); if (danger(M, u, v) && (A.shy = (A.shy || 0) + dt) < 9) return stay(); } else A.shy = 0;
  // Turon, or somebody's tita with a lamp: whoever is closest and has nothing in their hands goes there.
  if (!it) { const g = kit.plate && kit.t - kit.plateAt > 2 ? kit.plate : kit.tita && kit.tita.st === 1 && kit.tita.end < -1.4 ? [kit.tita.x, kit.tita.y] : null; if (g) { const L = kit.P.filter((q) => auto(q) && !q.held && !(q.down > 0)).sort((a, b) => Math.hypot(a.x - g[0], a.y - g[1]) - Math.hypot(b.x - g[0], b.y - g[1])); if (L[0] === p) { const [u, v] = toward(kit, p, { x: g[0], y: g[1] }); return go(u, v); } } }
  // The witch's pot glows: whoever is closest and has nothing in their hands goes there, if there's still something big to carry.
  if (!it && kit.brew && kit.t > kit.brew.at + .6 && !(p.giant > 0) && kit.I.some((q) => q.heavy && (q.st === LOOSE || (q.st === HELD && kit.muscle(q) < kit.needs(q))))) { const [a, b] = M.brew, L = kit.P.filter((q) => auto(q) && !q.held && !(q.down > 0) && !(q.giant > 0)).sort((u, v) => Math.hypot(u.x - a, u.y - b) - Math.hypot(v.x - a, v.y - b)); if (L[0] === p && Math.hypot(p.x - a, p.y - b) < 7) { const [u, v] = toward(kit, p, { x: a, y: b }); return go(u, v); } }
  // The teacher is looking, or about to: nobody takes a step in the hallway, or into it.
  if (kit.teach && kit.teach.st && kit.t - (kit.teach.since || 0) > -1) { const near = (x, y) => kit.hall(x, y) || kit.hall(x, y - .55) || kit.hall(x, y + .55), c = it && it.heavy ? it : p; if (near(p.x, p.y) || near(c.x, c.y)) { if (kit.teach.st === 2 || kit.teach.at - kit.t < .35 || !kit.hall(p.x, p.y)) return stay(); } }
  // The wave is coming: leave it on the sand, and it's on its way.
  if (it && M.wave && it.by.every(auto) && kit.sand(it)) { const s = tide(kit.t); if (s.st === 2 || (s.st === 1 && it.y > M.truck.y - 3.4)) { kit.drop(p); return stay(); } }
  // Nobody walks into the lava, or onto a floor that's about to be.
  if (M.lava.length) { const L = lava(M, kit.t), c = it && it.heavy ? it : p; if ((L.st === 2 || (L.st === 1 && L.s > 4.2)) && !inZone(L.z, p.x, p.y) && !inZone(L.z, c.x, c.y)) { const q = it ? homeward(kit, c.x, c.y, .3, it) : A.job ? toward(kit, p, A.job) : null; if (q) { const d = Math.hypot(q[0] - c.x, q[1] - c.y) || 1, f = Math.min(1, .8 / d); if (inZone(L.z, c.x + (q[0] - c.x) * f, c.y + (q[1] - c.y) * f)) return stay(); } } }
  // A stretcher close by with room on it: put it on there.
  if (it && !it.heavy && kit.gurneys.length && kit.inside(p.x, p.y)) { const c = kit.gurneys.filter((q) => !q.by.length && !q.roll && kit.load4(q) < kit.seats && kit.inside(q.x, q.y)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (c && Math.hypot(c.x - p.x, c.y - p.y) < 3.2) { if (kit.gapTo(c, p) < .3) { p.dir = Math.atan2(c.y - p.y, c.x - p.x); kit.drop(p); return stay(); } const [u, v] = toward(kit, p, c); return go(u, v); } }
  // The door that has to be held. The first one with something small leaves it on the mat; whoever wants through while it's shut steps on the mat.
  if (M.mats.length && !(it && it.heavy)) {
    const deep = kit.inside(p.x, p.y), m = M.mats[deep ? 0 : 1], d = Math.hypot(m[0] - p.x, m[1] - p.y), plug = it && deep && !kit.plug() && kit.left > 2 && kit.I.some((q) => q !== it && q.st === LOOSE);
    if (plug) { if (d < .2) { p.dir = -Math.PI / 2; kit.drop(p); it.c[0].x = it.x = m[0]; it.c[0].y = it.y = m[1]; A.no = it; A.until = kit.t + 4; return stay(); } const [u, v] = toward(kit, p, { x: m[0], y: m[1] }); return go(u, v); }
    if (kit.G.a && (deep ? it || kit.I.some((q) => q.st === HELD && q.heavy) : !it && A.job && kit.inside(A.job.x, A.job.y))) { const [u, v] = d < .25 ? m : toward(kit, p, { x: m[0], y: m[1] }); return go(u, v); }
  }
  if (it && !it.heavy) {
    const q = kit.G.truck, d = Math.hypot(p.x - clamp(p.x, q.x0, q.x1), p.y - q.y0), x = clamp(p.x, q.x0 + .6, q.x1 - .6);
    if (T.toss && p.y < q.y0 && d < 4.6 && d > 1.4 && !kit.K_go && !A.kept && !kit.blocked(p.x, p.y, x, q.y0 + .4)) { if (rnd() < T.toss * dt * 3) { p.dir = Math.atan2(q.y0 + .4 - p.y, x - p.x); kit.toss(p); A.wait = .25 + rnd() * .3; return stay(); } } const [u, v] = homeward(kit, p.x, p.y, .28); return go(u, v);
  }
  if (it) {
    // Together with a person, the person leads. When they only hold on, the computer takes it to the truck.
    const lead = it.by.find((q) => !auto(q) && q.in.m > .12); if (lead) A.led = kit.t; if (kit.might(it) === 0) { stay(); if (kit.t - p.got > (it.by.some((q) => !auto(q)) ? 9 : kit.P.some((q) => q.ai.job === it) ? 12 : 3.5)) { kit.drop(p); A.no = it; A.until = kit.t + 1 + rnd() * 2; A.wait = .3; } return; } if (kit.t - (A.led || -9) < 1.1) return stay();
    if (M.road.length > 1 && !M.K.go && (kit.horn || kit.ride) && it.y > M.road[0] - 1.7 && it.y < M.road[0] - .45 && !(kit.ride && (kit.ride.x - it.x) * kit.ride.s > 2.5)) return stay();
    if (it.go < .12) A.stuck = (A.stuck || 0) + dt; else A.stuck = Math.max(0, (A.stuck || 0) - dt * 2); if (A.stuck > 1.1) { A.stuck = 0; A.swing = .35 + rnd() * .3; A.dir = rnd() * Math.PI * 2; } if ((A.swing -= dt) > 0) { p.in = { a: A.dir, m: .8, on: false }; return; }
    // The end that's closer to the truck goes first, and whoever holds the other end pushes after it.
    const E = it.c; if (it.front === undefined || E.length < 2) it.front = 0; if (E.length > 1 && dist(kit, E[1 - it.front], it) < dist(kit, E[it.front], it) - .7) it.front = 1 - it.front; const c = E[it.front], [u, v] = homeward(kit, c.x, c.y, it.r * .95, it), a = Math.atan2(v - c.y, u - c.x);
    p.in = { a, m: 1, on: false }; if (!lead && it.by.every((q) => auto(q) || !(q.in.m > .12))) it.way = { t: kit.t, front: it.front, a }; return;
  }
  const J = A.job; if (!J) { stay(); return; } if (kit.gapTo(J, p) < .5 && kit.look(p) && (kit.look(p) === J || kit.gapTo(J, p) < .2)) { stay(); if ((A.reach = (A.reach || 0) + dt) > T.ponder * .5) { A.reach = 0; if (J.by.length < kit.room(J)) { kit.grab(p, J); A.led = 0; A.stuck = 0; A.kept = rnd() < .35; } A.job = null; } return; }
  if (kit.t - A.since > 11) { A.no = J; A.until = kit.t + 5; A.job = null; return; } const [u, v] = toward(kit, p, J); go(u, v);
  if (Math.hypot(p.vx, p.vy) < .3 || Math.hypot(p.x - (A.lx || 0), p.y - (A.ly || 0)) < .01) { if ((A.stuck = (A.stuck || 0) + dt) > .8) { A.stuck = 0; A.swing = .3; A.dir = rnd() * 6.3; } } else A.stuck = 0; A.lx = p.x; A.ly = p.y; if ((A.swing -= dt) > 0) p.in = { a: A.dir, m: 1, on: false };
}
const dist = (kit, c, it) => field(kit, it, cell(kit.M, c.x, c.y)).far[cell(kit.M, c.x, c.y)] + Math.hypot(c.x - Math.round(c.x), c.y - Math.round(c.y)) * .01;

/* ---------- a hint for a person ---------- */
// What to do next: to the truck with what you're holding, over to somebody who needs a hand, or the nearest thing that's left.
// Never more people to one thing than it takes: whoever is over gets the next thing instead.
export function advise(kit, p) {
  const going = (it) => kit.P.reduce((n, q) => n + (q !== p && !q.bot && !q.away && !q.held && q.tip && q.tip.it === it ? 1 : 0), 0);
  if (kit.M.mats.length && kit.G.a && kit.inside(p.x, p.y) === !!p.held) return { held: p.held, mat: p.held ? 0 : 1 }; if (p.held) return { held: p.held, truck: 1 }; const f = reach(kit, p.x, p.y), M = kit.M; let best = null, top = 1e5;
  for (const it of kit.I) { if (it.st !== LOOSE && !(it.st === HELD && it.heavy && kit.muscle(it) < kit.needs(it))) continue; if (it.ghost || it.car >= 0 || (it.S.cart && !kit.full(it)) || (kit.M.mats.length && kit.left > 1 && kit.plugs(it))) continue; const s = f.far[cell(M, it.x, it.y)] + Math.hypot(it.x - p.x, it.y - p.y) * .1 + (it.st === HELD ? -5 : (kit.needs(it) - 1) * 1.6) - (p.tip && p.tip.it === it ? 1.2 : 0) + (going(it) >= kit.needs(it) - kit.muscle(it) ? 12 : 0); if (s < top) { top = s; best = it; } }
  return best && top < 1e5 ? { held: null, it: best } : null;
}
