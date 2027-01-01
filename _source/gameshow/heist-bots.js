// Computer players. A thief knows what a thief's phone shows: everything. A guard only knows what the torches, the noises and the bolts of lightning gave away, like everybody in front of the big screen.
import { W, H, LEVELS, BEAM, SAFE } from './heist-rules.js';
import { stops, clear, tileAt, laserOn, turnTo, lampAt, ray, passes, wetAt, fireAt, fireSoon, flameAt, inLane, onSale, glowing, next, swept, foggy, covered, rideAt, cutAt } from './heist-sim.js';
const N = W * H, STEPS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]], hyp = Math.hypot, at = (x, y) => Math.floor(y) * W + Math.floor(x);
// The way from here to everywhere, going round what costs too much.
function roads(S, p, cost) {
  const B = S.B, foe = p.role === 'g', D = new Float32Array(N).fill(1e9), F = new Int16Array(N).fill(-1), done = new Uint8Array(N), heap = [], c_ = B.cell, off = (x, y) => foe && hyp(Math.max(0, Math.abs(x + .5 - c_.x) - c_.w / 2), Math.max(0, Math.abs(y + .5 - c_.y) - c_.h / 2)) < 1, shut = (x, y) => stops(B, x, y, S.t, foe) || off(x, y); let s = at(p.x, p.y); D[s] = 0;
  const add = (d, i) => { heap.push([d, i]); let k = heap.length - 1; while (k) { const u = (k - 1) >> 1; if (heap[u][0] <= heap[k][0]) break; [heap[u], heap[k]] = [heap[k], heap[u]]; k = u; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return r; }; add(0, s);
  while (heap.length) {
    const [d, i] = pop(); if (done[i]) continue; done[i] = 1; const x = i % W, y = (i - x) / W, v = !foe && B.vents[B.g[y][x]];
    for (const [a, b, c] of STEPS) { const u = x + a, w = y + b; if (u < 0 || w < 0 || u >= W || w >= H || shut(u, w) || !passes(B, x, y, a, b) || (a && b && (shut(u, y) || shut(x, w)))) continue; const j = w * W + u, n = d + c * (1 + cost(u + .5, w + .5)); if (n < D[j]) { D[j] = n; F[j] = i; add(n, j); } }
    if (v && !p.vent) v.forEach(([a, b]) => { const j = at(a, b), n = d + 1; if (n < D[j]) { D[j] = n; F[j] = i; add(n, j); } });
  }
  return { D, to(x, y) { const L = []; let i = at(x, y); if (D[i] > 1e8) return null; while (i !== s && i >= 0 && L.length < 200) { L.push([i % W + .5, Math.floor(i / W) + .5]); i = F[i]; } return L.reverse(); } };
}
// Where to stand for it, and how far that is. Treasure that rides by is on a counter: next to where it will be in a moment.
function stand(S, R, o) {
  if (o.st || !o.sp || !o.sp[2]) return [o.x, o.y, R.D[at(o.x, o.y)]]; let b = [o.x, o.y, 1e9]; const [x, y] = rideAt(o.sp[2], S.t + (o.sp[2].S ? .5 : 1.2)); if (o.sp[2].S) return [x, y, R.D[at(x, y)]]; for (const [a, c] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const u = x + a, v = y + c, d = R.D[at(u, v)]; if (d < b[2]) b = [u, v, d]; } return b;
}
// Something shut away, and a button that opens it.
const button = (S, R) => (S.B.plates.length && !(S.B.open > 1) ? S.B.plates.map(([x, y]) => [R.D[at(x, y)], x, y]).filter((q) => q[0] < 1e8).sort((a, b) => a[0] - b[0])[0] : null);
// Straight there, without touching a wall?
function open(S, p, x, y) { const d = hyp(x - p.x, y - p.y), n = Math.ceil(d / .3); for (let i = 1; i <= n; i++) { const a = p.x + (x - p.x) * i / n, b = p.y + (y - p.y) * i / n; for (const [u, v] of [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]]) if (stops(S.B, Math.floor(a + u), Math.floor(b + v), S.t, p.role === 'g')) return false; } return true; }
function follow(S, p, m) {
  const A = p.ai, L = A.path; if (!L || !L.length) { p.pad.m = 0; return true; }
  while (L.length && hyp(L[0][0] - p.x, L[0][1] - p.y) < .3) L.shift(); let k = 0; for (let i = Math.min(L.length - 1, 5); i > 0; i--) if (open(S, p, L[i][0], L[i][1])) { k = i; break; } if (k) L.splice(0, k);
  if (!L.length) { p.pad.m = 0; return true; } const x = L[0][0] - p.x, y = L[0][1] - p.y, d = hyp(x, y) || 1; p.pad.x = x / d; p.pad.y = y / d; p.pad.m = m; return false;
}
export function think(S, p, dt) {
  const L = LEVELS[S.level] || LEVELS.medium, A = p.ai || (p.ai = { wait: S.R() * .4, path: null, goal: null, seen: 0, idle: 0 }); p.btn = false;
  if (p.jail > 0) { p.pad.m = 0; A.path = null; A.goal = null; A.pick = (A.pick || 0) - dt; if (A.pick <= 0) { A.pick = .5 + S.R() * .5; p.btn = true; } return; }
  A.wait -= dt; (p.role === 't' ? thief : guard)(S, p, dt, L, A);
}

/* ---------- a thief ---------- */
function thief(S, p, dt, L, A) {
  const B = S.B, G = S.P.filter((g) => g.role === 'g'), foe = G.map((g) => [hyp(g.x - p.x, g.y - p.y), g]).sort((a, b) => a[0] - b[0])[0], safe = S.safe(p), hot = foe && !safe && !p.mask && foe[0] < 3 && clear(B, foe[1].x, foe[1].y, p.x, p.y, S.t);
  if (hot && p.cool <= 0 && foe[0] < 1.5 + L.nerve * .9 && S.R() < L.nerve * dt * 9) { p.btn = true; A.wait = 0; }
  if (safe && foe && foe[0] < 4.2 && p.cool <= 0 && S.R() < (.4 + L.nerve) * dt * 2.5) { p.btn = true; A.wait = 0; A.path = null; return; }
  // A statue doesn't run, and a good thief waits for the rocket under a roof.
  if (B.statues && !p.lit && foe && foe[0] > 1.5 && foe[0] < 6 && !p.dash && Math.abs(turnTo(foe[1].dir, Math.atan2(p.y - foe[1].y, p.x - foe[1].x))) < S.T.half + .35 && clear(B, foe[1].x, foe[1].y, p.x, p.y, S.t) && (A.pose = A.pose === undefined ? S.R() < .3 + L.nerve * .6 : A.pose)) { p.pad.m = 0; A.held = (A.held || 0) + dt; if (A.held < 3) return; } else if (A.held || A.pose === false) { A.held = Math.max(0, (A.held || 0) - dt); if (!A.held) A.pose = undefined; }
  if (B.fire && !hot && covered(B, p.x, p.y) && (fireSoon(S.t) > .2 || fireAt(S.t) > 0) && L.nerve > .5) { p.pad.m = 0; return; }
  if (A.idle > 0) { A.idle -= dt; if (!hot) { p.pad.m = 0; return; } }
  if (A.wait <= 0) {
    A.wait = L.sees * (.7 + S.R() * .6) * (hot ? .5 : 1); const k = L.nerve * (p.mask ? .35 : 1), dim = cutAt(B, S.t);
    const R = roads(S, p, (x, y) => {
      let c = 0; for (const g of G) { const d = hyp(g.x - x, g.y - y); if (d < 6.5) { if (d < 3.4) c += (3.4 - d) * 3.2 * k; const off = Math.abs(turnTo(g.dir, Math.atan2(y - g.y, x - g.x))); if (off < S.T.half + .25 && d < S.T.reach + 1 && !g.out) c += 3.5 * k; } }
      const t = tileAt(B, x, y); if ((t === 'l' || t === 'm')) c += laserOn(S.t + .35, t === 'l' ? 0 : 1) ? 9 * k : .6; else if (t === '~') c += 1.4 * k; else if (t === 'h') c -= .5; else if (t === 'k' && !p.mask && !p.dressed) c -= .9; if (B.sea) c += wetAt(B, x, y, S.t + 1) * .85; if (B.flames.length) { const f = flameAt(B, S.t + .2); if (f && inLane(f.lane, x, y)) c += 7 * k; } for (const q of B.lanterns) if (Math.abs(q[0] - x) < 2 && hyp(q[0] - x, q[1] - y) < 1.7) c += 2.2 * k; if (B.pandas) for (const q of S.dogs) if (!(q.full > 1) && hyp(q.x - x, q.y - y) < 1.8) c += 2 * k; if (B.fog.length && foggy(B, x, y, S.t + .8)) c -= .55; if (B.fire && !covered(B, x, y) && (fireSoon(S.t + .5) || fireAt(S.t))) c += 2 * k;
      const f = B.floor.length ? B.kin[Math.floor(y)][Math.floor(x)] : ''; if (f >= '1' && f <= '4' && !dim) c += glowing(f, S.t + .3) ? 5 * k : next(f, S.t) ? 2.5 * k : 0; if (B.sweep && !dim && swept(B, x, y, S.t + .5, .3)) c += 3.5 * k; for (let i = 0; i < B.lamps.length; i++) { const q = lampAt(B.lamps[i], S.t + .6); if (hyp(q[0] - x, q[1] - y) < q[2] + .3) c += 2.5 * k; } return c;
    });
    const cell = S.P.filter((q) => q.role === 't' && q.jail > 1.5), others = S.P.filter((q) => q !== p && q.role === 't' && q.ai && q.ai.goal), best = { v: -1, x: 0, y: 0, g: null }, way = (L2) => L2.map((w) => [R.D[at(w.x + w.dx * .6, w.y + w.dy * .6)], w]).sort((a, b) => a[0] - b[0])[0];
    if (p.got) { const w = way(B.ways); if (w && w[0] > 1e8) { const q = button(S, R); if (q) Object.assign(best, { v: 1, x: q[1], y: q[2], g: 'k' }); } else if (w) Object.assign(best, { v: 1, x: w[1].x + w[1].dx * .6, y: w[1].y + w[1].dy * .6, g: 'w' }); }
    else {
      for (const o of S.loot) if (o.st === 0 || o.st === 2) { let [ox, oy, d] = stand(S, R, o); if (d > 1e8) { const q = button(S, R); if (!q) continue; ox = q[1]; oy = q[2]; d = q[0] + 7; } const back = Math.min(...B.ways.map((w) => hyp(w.x - o.x, w.y - o.y))), same = others.filter((q) => q.ai.goal === o.no).length, v = (o.worth * (!o.st && onSale(B, o.x, o.y, S.t + 1.5) ? 2 : 1) + 60) / (d + back * 1.4 + 3) * (same ? .35 : 1) * (A.goal === o.no ? 1.35 : 1) * (1 - (1 - k) * .4 * ((o.no * 7 + p.id.length * 3) % 5) / 5); if (v > best.v) Object.assign(best, { v, x: ox, y: oy, g: o.no }); }
      for (const [x, y] of B.racks) if (!p.mask && !p.dressed) { const d = R.D[at(x, y)], v = 34 * k / (d + 1.5); if (d < 1e8 && v > best.v) Object.assign(best, { v, x, y, g: 'm' }); }
      if (!p.full) for (const [x, y] of B.donuts) { const d = R.D[at(x, y)], v = 42 / (d + 1.5); if (d < 1e8 && v > best.v) Object.assign(best, { v, x, y, g: 'm' }); }
      if (cell.length) { const c = B.cell; for (const [x, y] of [[c.x - c.w / 2 - .4, c.y], [c.x + c.w / 2 + .4, c.y], [c.x, c.y - c.h / 2 - .4], [c.x, c.y + c.h / 2 + .4]]) { const d = R.D[at(x, y)], v = 170 * cell.filter((q) => S.locked(q) < d / 4).length / (d + 5) * (.4 + k * .6) * (others.some((q) => q.ai.goal === 'c') ? .3 : 1); if (d < 1e8 && v > best.v) Object.assign(best, { v, x, y, g: 'c' }); } }
      // Somebody's right behind: first get away.
      if (hot && p.lit > 0 && S.R() < k) { const w = way(B.ways); if (w && w[0] < 30) Object.assign(best, { x: w[1].x + w[1].dx * .9, y: w[1].y + w[1].dy * .9, g: 'w' }); }
    }
    if (best.v > 0 || best.g) { A.goal = best.g; A.path = R.to(best.x, best.y); if (A.path && A.path.length) A.path[A.path.length - 1] = [best.x, best.y]; else A.path = [[best.x, best.y]]; }
    if (!hot && S.R() < (1 - k) * .13) A.idle = .4 + S.R() * .8;
  }
  // A beam shuts off in a moment, and so does a guard who looks the other way: a good thief waits at the edge.
  if (follow(S, p, 1)) A.wait = Math.min(A.wait, .1);
}

/* ---------- a guard ---------- */
function guard(S, p, dt, L, A) {
  const B = S.B, F = S.P.filter((q) => q.role === 't' && !q.jail), K = S.known || (S.known = { at: {}, no: 0, noise: [] });
  if (K.t !== S.t) { K.t = S.t; F.forEach((q) => { if (q.lit > .5) K.at[q.id] = { x: q.x, y: q.y, vx: Math.cos(q.dir) * q.go, vy: Math.sin(q.dir) * q.go, t: S.t, id: q.id, got: !!q.got }; }); S.P.forEach((q) => { if (q.jail > 0) delete K.at[q.id]; }); S.ev.forEach((e) => { if (e.no > K.no) { K.no = e.no; if (/creak|dash|bark|glint|alarm|beep|open/.test(e.k)) K.noise.push({ x: e.x, y: e.y, t: S.t }); } }); if (S.prints.length) { const q = S.prints[S.prints.length - 1]; if (q.t > 4) K.noise.push({ x: q.x, y: q.y, t: S.t - 1 }); } K.noise = K.noise.filter((n) => S.t - n.t < 3); }
  const G = S.P.filter((g) => g.role === 'g'), seen = Object.values(K.at).filter((o) => S.t - o.t < .35 + L.nerve * .75).map((o) => [hyp(o.x - p.x, o.y - p.y) - (o.got ? 2 : 0) + 4 * G.filter((g) => g !== p && g.ai && g.ai.prey === o.id).length, o]).sort((a, b) => a[0] - b[0])[0], prey = !(p.rest > .8) && seen && seen[0] < 13 ? seen[1] : null;
  if (prey) { const d = hyp(prey.x - p.x, prey.y - p.y), off = Math.abs(turnTo(p.dir, Math.atan2(prey.y - p.y, prey.x - p.x))); if (A.beam > 0) { A.beam -= dt; p.btn = p.batt > .05; } else if (d < BEAM.reach - 1 && d > 1.2 && off < .3 && p.batt > 1 && S.R() < L.beam * dt * 4) A.beam = .5 + S.R() * .7; }
  if (A.shove > 0) { A.shove -= dt; return; }
  if (A.look > 0 && !prey) { A.look -= dt; p.pad.m = 0; p.dir += A.spin * dt * (1.2 + L.nerve); if (p.feel < 2) return; }
  if (A.wait <= 0) {
    A.wait = L.sees * (.6 + S.R() * .6); const keepOff = (x, y) => (B.ways.some((w) => hyp(w.x - x, w.y - y) < SAFE) ? 6 : 0), R = roads(S, p, keepOff); let g = null; A.prey = null;
    if (prey) { A.prey = prey.id; const lead = L.nerve * .5 * Math.min(1, hyp(prey.x - p.x, prey.y - p.y) / 4); g = [prey.x + prey.vx * lead * 3, prey.y + prey.vy * lead * 3]; if (R.D[at(...g.map((v, i) => Math.max(.5, Math.min((i ? H : W) - .5, v))))] > 1e8) g = [prey.x, prey.y]; A.goal = 'x'; if (S.t - prey.t > .5 && hyp(prey.x - p.x, prey.y - p.y) < .8) { delete K.at[prey.id]; A.look = .9; A.spin = S.R() < .5 ? 3 : -3; } }
    if (!g) { const o = S.loot.filter((q) => q.st === 2 && R.D[at(q.x, q.y)] < 1e8).map((q) => [R.D[at(q.x, q.y)], q]).sort((a, b) => a[0] - b[0])[0]; if (o && o[0] < 11) { g = [o[1].x, o[1].y]; A.goal = 'o'; } }
    if (!g && p.feel === 2 && S.R() < L.nerve * .5) { const q = F.map((f) => [hyp(f.x - p.x, f.y - p.y), f]).sort((a, b) => a[0] - b[0])[0]; if (q) { const e = (S.R() - .5) * (4.6 - L.nerve * 1.6); A.look = 0; g = [p.x + Math.cos(Math.atan2(q[1].y - p.y, q[1].x - p.x) + e) * 1.6, p.y + Math.sin(Math.atan2(q[1].y - p.y, q[1].x - p.x) + e) * 1.6]; if (stops(B, Math.floor(g[0]), Math.floor(g[1]), S.t, true)) g = null; else A.goal = 'n'; } }
    if (!g) { const n = K.noise.map((q) => [hyp(q.x - p.x, q.y - p.y), q]).sort((a, b) => a[0] - b[0])[0]; if (n && n[0] < 5 + L.nerve * 6 && S.R() < .3 + L.nerve * .6) { g = [n[1].x, n[1].y]; A.goal = 'n'; } }
    if (!g && !p.full && B.donuts.length) { const q = B.donuts.map(([x, y]) => [R.D[at(x, y)], x, y]).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 9) { g = [q[1], q[2]]; A.goal = 'o'; } }
    if (!g && (!A.path || !A.path.length || A.goal !== 'p')) {
      // On its rounds: from treasure to treasure, where no other guard is, the good ones a little more often.
      const all = S.loot.filter((o) => o.st === 0).map((o) => { const [x, y, d] = stand(S, R, o); return [(d > 1e8 ? 99 : Math.abs(d - 7)) - o.size * 1.2 + S.R() * 7 + (d < 2 ? 20 : 0) - (onSale(B, o.x, o.y, S.t + 3) ? 7 : 0) + G.reduce((n, q) => n + (q !== p && hyp(q.x - o.x, q.y - o.y) < 5 ? 5 : 0), 0), { x, y }]; }).sort((a, b) => a[0] - b[0]); if (all.length) { g = [all[0][1].x, all[0][1].y]; A.goal = 'p'; if (S.R() < .45) { A.look = .5 + S.R() * .9; A.spin = S.R() < .5 ? 2.4 : -2.4; } }
    }
    // What lies where guards can't go: as near as they may, and then on.
    if (g && keepOff(...g)) { const w = B.ways.map((q) => [hyp(q.x - g[0], q.y - g[1]), q]).sort((a, b) => a[0] - b[0])[0][1], a = Math.atan2(g[1] - w.y, g[0] - w.x), q = [w.x + Math.cos(a) * (SAFE + .5), w.y + Math.sin(a) * (SAFE + .5)]; g = !stops(B, Math.floor(q[0]), Math.floor(q[1]), S.t, true) ? q : null; if (g && hyp(g[0] - p.x, g[1] - p.y) < .7) { A.look = .8; A.spin = 2.4; if (prey) delete K.at[prey.id]; A.goal = 'p'; A.path = null; return; } }
    // Shut in, or shut out? Then the button first.
    if (g && R.D[at(...g)] > 1e8) { const q = button(S, R); if (q) g = [q[1], q[2]]; }
    if (g) { const q = R.to(...g); A.path = q && q.length ? q : q ? [g] : null; }
    // Pushing against something? Somewhere else, then.
    if (A.px !== undefined && p.pad.m > 0 && hyp(A.px - p.x, A.py - p.y) < .02) { if (++A.jam > 5) { A.jam = 0; A.path = null; A.goal = null; if (prey) delete K.at[prey.id]; const a = S.R() * 6.28; p.pad.x = Math.cos(a); p.pad.y = Math.sin(a); p.pad.m = 1; A.shove = .4; } } else A.jam = 0; A.px = p.x; A.py = p.y;
  }
  if (follow(S, p, A.goal === 'p' ? .62 : 1) && A.goal !== 'p') A.goal = 'p', A.path = null;
}
