// The battle of Tide: who is where, what's painted, who gets splatted. No page and no network in here, so it can be tested on its own (and is: it runs in Node).
// The big screen steps it once for every picture, so nothing judders. Phones only send their stick and buttons.
import { W, H, CELL, BASE, BASE_R, RING, wallsOf, poolsOf, beltsOf, moversOf, floodAt } from './tide-rules.js';
export const CW = W / CELL, CH = H / CELL, N = CW * CH;
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;

// people = [{ id, team, bot, kit }]. kit = which weapon (T.kits in content.js), by number. T = the settings in content.js. tw = this round's surprise. skill = how good the computer's players are.
// goal = 'hold' when the round is about the ring.
export function makeSim({ people, map, goal = '', tw = '', T, rnd = Math.random, skill = { speed: .92, brave: .75 } }) {
  const walls = wallsOf(map), pools = poolsOf(map), belts = beltsOf(map), slides = moversOf(map), tex = new Uint8Array(N * 4), solid = new Uint8Array(N), home = new Int8Array(N).fill(-1); // tex: how much of either color, how fresh, and walls
  const count = [0, 0], P = [], shots = [], waves = [], drops = []; let events = [], t = 0, open = 0, scan = 0, fade = 0, nextDrop = 0, wash = 0, holder = -1, tideNo = -1; const ring = [], held = [0, 0];
  const R = people.length <= 8 ? 3.2 : people.length <= 14 ? 2.8 : 2.45, giant = tw === 'giant', KITS = T.kits.map((k) => Object.assign({ trail: 1.15, run: 1, shotEvery: T.shotEvery, shotSpeed: T.shotSpeed, range: T.range, shotInk: T.shotInk, shotHurt: T.shotHurt, aimHelp: T.aimHelp, fan: 1, spread: 0, loose: .1, boom: 0, near: 0, line: 0, load: 1 }, k)), kit = (p) => KITS[p.kit] || KITS[0];
  // Where the sliding walls are right now. In a phone's mirror the time comes from the leader.
  let clock = () => t, movedAt = -1, moved = []; const movers = () => { const n = clock(); if (n !== movedAt) { movedAt = n; moved = slides.map(([x, y, w, h, ax, ay, s]) => { const k = Math.sin(n / s * TAU); return [x + ax * k, y + ay * k, w, h]; }); } return moved; };
  const touches = (L, x, y, r) => L.some(([a, b, w, h]) => { const dx = x - clamp(x, a, a + w), dy = y - clamp(y, b, b + h); return dx * dx + dy * dy < r * r; });
  const inWall = (x, y, r) => touches(walls, x, y, r) || (slides.length > 0 && touches(movers(), x, y, r)), noGo = (x, y, r) => inWall(x, y, r) || touches(pools, x, y, r), within = ([a, b, w, h], x, y) => x > a && x < a + w && y > b && y < b + h;
  const wet = (y) => { const f = floodAt(map, clock()); return f > 0 && Math.min(y, H - y) < f; };
  for (let y = 0, i = 0; y < CH; y++) for (let x = 0; x < CW; x++, i++) {
    const px = (x + .5) * CELL, py = (y + .5) * CELL; const wall = walls.some((r) => within(r, px, py)), pool = !wall && pools.some((r) => within(r, px, py)); if (wall || pool) { solid[i] = wall ? 1 : 2; tex[i * 4 + 3] = wall ? 255 : 128; continue; } open++; if (goal === 'hold' && Math.hypot(px - RING[0], py - RING[1]) < RING[2]) ring.push(i);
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
  function start(p) { const L = P.filter((q) => q.team === p.team), n = Math.max(0, L.indexOf(p)), many = Math.max(L.length, 1), rows = Math.ceil(many / 2), gap = Math.min(13, (H - 14) / rows), one = many < 4, col = one ? 0 : n % 2, row = one ? n - (many - 1) / 2 : (n >> 1) - (rows - 1) / 2 + (col ? .5 : 0) - .25; p.x = p.team ? W - (one ? 10 : 6 + col * 9.5) : one ? 10 : 6 + col * 9.5; p.y = clamp(H / 2 + row * gap, R, H - R); p.vx = p.vy = 0; p.dir = p.team ? Math.PI : 0; p.hp = 100; p.ink = 100; p.dead = 0; p.safe = 1.6; p.big = 0; p.kit = p.pick; }
  function add({ id, team, bot, kit: k = bot ? Math.floor(rnd() * KITS.length) : 0 }) { const p = { id, team, bot: !!bot, kit: k, pick: k, r: R, wave: 0, area: 0, mine: new Uint8Array(N), kills: 0, deaths: 0, hits: 0, cool: 0, rest: 9, in: { a: 0, m: 0, fire: false }, want: false, ai: { t: 0 } }; P.push(p); start(p); return p; }
  function remove(id) { const i = P.findIndex((p) => p.id === id); if (i >= 0) P.splice(i, 1); }
  people.forEach(add); P.forEach(start);
  const get = (id) => P.find((p) => p.id === id);
  function splat(p, by) {
    p.dead = T.backSeconds; p.deaths++; p.by = by ? by.id : ''; const k = by ? by.team : 1 - p.team; if (by) by.kills++;
    const won = splash(k, p.x, p.y, T.splatSize, 14, by); credit(by, won); events.push({ k: 'splat', id: p.id, by: p.by, team: k, x: p.x, y: p.y });
    if (P.filter((q) => q.team === p.team).length > 1 && P.every((q) => q.team !== p.team || q.dead > 0)) events.push({ k: 'wipe', team: k });
  }
  function hurt(p, n, by) { if (p.dead > 0 || p.safe > 0) return; p.hp -= (p.big > 0 ? n * .4 : n) * (tw === 'glass' ? 9 : 1); p.rest = 0; p.hits++; if (p.hp <= 0) splat(p, by); else events.push({ k: 'hit', id: p.id, by: by.id, team: by.team, x: p.x, y: p.y }); }
  function clear(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 1.5); for (let i = 1; i < n; i++) if (inWall(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, .5)) return false; return true; }
  // A thumb isn't precise, so a shot bends toward somebody who's nearly in line.
  function aim(p) {
    const K = kit(p); let best = p.dir, off = K.aimHelp; P.forEach((q) => {
      if (q.team === p.team || q.dead > 0) return; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > K.range * 1.1) return;
      const lead = d / K.shotSpeed, a = Math.atan2(q.y + q.vy * lead - p.y, q.x + q.vx * lead - p.x), o = Math.abs(turnTo(p.dir, a)); if (o < off && clear(p.x, p.y, q.x, q.y)) { off = o; best = a; }
    }); return best;
  }
  // Only the running, the walls and the edge. A phone does this for its own player right away, without waiting for the referee (tide-mirror.js).
  function run(p, dt, on, firing) {
    const c = p.in, mine = on === p.team, theirs = on === 1 - p.team;
    const v = T.speed * kit(p).run * c.m * (wet(p.y) ? .6 : 1) * (mine ? T.fast : theirs && !p.big ? T.slow : 1) * (firing ? .8 : 1), grip = 1 - Math.exp(-dt * (tw === 'ice' ? T.iceGrip : c.m > .05 ? T.grip : T.stop));
    p.vx += (Math.cos(c.a) * v - p.vx) * grip; p.vy += (Math.sin(c.a) * v - p.vy) * grip;
    if (c.m > .12) p.dir += turnTo(p.dir, c.a) * (1 - Math.exp(-dt * 30));
    p.x += p.vx * dt; p.y += p.vy * dt; belts.forEach((b) => { if (within(b, p.x, p.y)) { p.x += b[4] * dt; p.y += b[5] * dt; } });
    [walls, pools, movers()].forEach((L) => L.forEach(([a, b, w, h]) => {
      const qx = clamp(p.x, a, a + w), qy = clamp(p.y, b, b + h); let dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy); if (d >= p.r) return;
      if (!d) { const L = [[p.x - a, -1, 0], [a + w - p.x, 1, 0], [p.y - b, 0, -1], [b + h - p.y, 0, 1]].sort((m, n) => m[0] - n[0])[0]; dx = L[1]; dy = L[2]; d = 1; p.x += dx * L[0]; p.y += dy * L[0]; p.x += dx * p.r; p.y += dy * p.r; } else { dx /= d; dy /= d; p.x = qx + dx * p.r; p.y = qy + dy * p.r; }
      const into = p.vx * dx + p.vy * dy; if (into < 0) { const bounce = tw === 'ice' ? 1.6 : 1; p.vx -= dx * into * bounce; p.vy -= dy * into * bounce; }
    }));
    p.x = clamp(p.x, p.r, W - p.r); p.y = clamp(p.y, p.r, H - p.r);
  }
  // What one shot throws. A phone uses it too, for the shots it only shows.
  function launch(p, a) {
    const K = kit(p), L = []; p.cool = K.shotEvery;
    for (let i = 0; i < K.fan; i++) { const b = a + (K.fan > 1 ? (i / (K.fan - 1) - .5) * K.spread : 0) + (rnd() - .5) * K.loose, c = Math.cos(b), s = Math.sin(b), far = K.range * (K.line ? 1 : .88 + rnd() * .24); L.push({ x: p.x + c * p.r * 1.3, y: p.y + s * p.r * 1.3, vx: c * K.shotSpeed, vy: s * K.shotSpeed, v: K.shotSpeed, far, all: far, drip: 1 + rnd() * 3, line: K.line, hurt: K.shotHurt, boom: K.boom, near: K.near, kit: p.kit, team: p.team, by: p }); }
    return L;
  }
  function move(p, dt) {
    p.safe = Math.max(0, p.safe - dt); p.big = Math.max(0, p.big - dt); p.cool -= dt; p.rest += dt; p.aim = null;
    const c = p.in, on = under(p.x, p.y), mine = on === p.team, theirs = on === 1 - p.team, K = kit(p), firing = c.fire && p.ink >= K.shotInk; run(p, dt, on, firing);
    // What's under the brush.
    if (Math.hypot(p.vx, p.vy) > 2) credit(p, paint(p.team, p.x, p.y, p.r * wide(p), p));
    p.ink = Math.min(100, p.ink + dt * (firing ? 0 : mine ? T.refillHome : T.refill)); if (p.rest > 1.6 && !theirs) p.hp = Math.min(100, p.hp + dt * 45);
    if (firing) p.aim = aim(p);
    if (firing && p.cool <= 0) { p.ink -= K.shotInk; p.shot = t; shots.push(...launch(p, p.aim)); events.push({ k: 'shot', id: p.id, team: p.team }); }
    if (p.want) { p.want = false; if (p.wave >= 100) { p.wave = 0; const a = aim(p); waves.push({ x: p.x, y: p.y, a, gone: 0, team: p.team, by: p, hit: new Set() }); p.safe = Math.max(p.safe, .5); events.push({ k: 'wave', id: p.id, team: p.team, x: p.x, y: p.y, a }); } }
  }
  const wide = (p) => (p.big > 0 ? 2.3 : Math.min(2.6, kit(p).trail * (giant ? 2 : 1)));
  function shove() {
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const p = P[i], q = P[j]; if (p.dead > 0 || q.dead > 0) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, o = p.r + q.r - d; if (o <= 0) continue;
      // The giant brush rolls right over people.
      if (p.team !== q.team && (p.big > 0) !== (q.big > 0)) { const [a, b] = p.big > 0 ? [p, q] : [q, p]; if (!b.safe) splat(b, a); continue; }
      const k = (p.team === q.team ? .12 : .5) * o / d; p.x -= dx * k; p.y -= dy * k; q.x += dx * k; q.y += dy * k;
    }
  }
  function fly(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i], d = s.v * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.far -= d; s.drip -= d; let end = s.far <= 0;
      if (s.drip <= 0) { s.drip = s.line || 2.6 + rnd() * 2; credit(s.by, paint(s.team, s.x, s.y, s.line ? 1.15 : .9 + rnd() * .5, s.by)); }
      if (s.x < 0 || s.y < 0 || s.x > W || s.y > H || inWall(s.x, s.y, .4)) end = true;
      const q = P.find((x) => x.team !== s.team && !(x.dead > 0) && Math.hypot(x.x - s.x, x.y - s.y) < x.r + .8); if (q) { end = true; hurt(q, s.hurt, s.by); }
      if (end) { if (s.boom) events.push({ k: 'plop', team: s.team, x: s.x, y: s.y, big: s.boom }); if (s.near) P.forEach((o) => { if (o !== q && o.team !== s.team && Math.hypot(o.x - s.x, o.y - s.y) < s.boom + o.r) hurt(o, s.near, s.by); }); credit(s.by, splash(s.team, s.x, s.y, s.boom || 1.9, s.boom ? 8 : 3, s.by)); shots.splice(i, 1); }
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i], d = T.waveSpeed * dt, c = Math.cos(w.a), s = Math.sin(w.a); w.gone += d; w.x += c * d; w.y += s * d;
      for (let o = -T.waveWide; o <= T.waveWide; o += 2) { const b = -Math.abs(o) * .35; paint(w.team, w.x + c * b - s * o, w.y + s * b + c * o, 2.2, w.by); }
      P.forEach((q) => { if (q.team === w.team || q.dead > 0 || q.safe > 0 || w.hit.has(q)) return; const dx = q.x - w.x, dy = q.y - w.y, along = dx * c + dy * s, side = Math.abs(dy * c - dx * s); if (along < q.r + 1.5 && along > -6 && side < T.waveWide + q.r * .7) { w.hit.add(q); splat(q, w.by); } });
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
  const free = (x, y) => !noGo(x, y, 4.5);
  function drops_(dt, left) {
    if (nextDrop < T.dropAt.length && left <= T.dropAt[nextDrop]) { nextDrop++; const L = [[W / 2, H / 2], [W / 2, H * .25], [W / 2, H * .75], [W / 2, H * .12], [W / 2, H * .88]].filter(([x, y]) => free(x, y)); const [x, y] = L[Math.floor(rnd() * L.length)] || [W / 2, H / 2]; drops.push({ x, y, wait: 3 }); events.push({ k: 'drop', x, y }); }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.wait > 0) { d.wait -= dt; continue; } const p = P.find((q) => !(q.dead > 0) && Math.hypot(q.x - d.x, q.y - d.y) < q.r + 2.6); if (p) { p.big = T.bigSeconds; p.hp = 100; drops.splice(i, 1); events.push({ k: 'big', id: p.id, team: p.team }); } }
  }

  /* ---------- the computer's players ---------- */
  function think(p, dt) {
    const m = p.ai, c = p.in; m.t -= dt; const foe = P.filter((q) => q.team !== p.team && !(q.dead > 0) && !q.safe).map((q) => [Math.hypot(q.x - p.x, q.y - p.y), q]).sort((a, b) => a[0] - b[0])[0];
    if (m.t <= 0) {
      m.t = (.5 + rnd() * .6) * (skill.slow || 1); m.brave = rnd() < skill.brave; let best = -1e9; const crate = drops[0];
      for (let i = 0; i < 16; i++) {
        const near = ring.length && i % 2, a = rnd() * TAU, o = rnd() * RING[2], x = near ? RING[0] + Math.cos(a) * o : 4 + rnd() * (W - 8), y = near ? RING[1] + Math.sin(a) * o : 4 + rnd() * (H - 8); if (noGo(x, y, R) || wet(y)) continue; const d = Math.hypot(x - p.x, y - p.y); let s = -d * .055 + rnd() * .8 + (near ? (holder === p.team ? .8 : 2.6) : 0);
        for (let j = 0; j < 9; j++) { const o = under(x + (j % 3 - 1) * 4, y + ((j / 3 | 0) - 1) * 4); s += o === p.team ? 0 : o < 0 ? .55 : .62; }
        P.forEach((q) => { if (q !== p && q.team === p.team && q.ai.x && Math.hypot(q.ai.x - x, q.ai.y - y) < 14) s -= 1.1; }); if (s > best) { best = s; m.x = x; m.y = y; }
      }
      if (crate && Math.hypot(crate.x - p.x, crate.y - p.y) < 60 && rnd() < .5) { m.x = crate.x; m.y = crate.y; }
      if (m.px !== undefined && Math.hypot(p.x - m.px, p.y - m.py) < 1.2) { m.x = clamp(p.x + (rnd() - .5) * 50, 4, W - 4); m.y = clamp(p.y + (rnd() - .5) * 50, 4, H - 4); } m.px = p.x; m.py = p.y;
    }
    if (m.x === undefined) return; let a = Math.atan2(m.y - p.y, m.x - p.x); c.fire = false; const reach = Math.max(kit(p).range, 18) * .95;
    if (foe && foe[0] < reach && m.brave && p.ink > kit(p).shotInk && clear(p.x, p.y, foe[1].x, foe[1].y)) { a = Math.atan2(foe[1].y - p.y, foe[1].x - p.x) + (foe[0] < 9 ? 1.1 : .3) * (m.side = m.side || (rnd() < .5 ? 1 : -1)); c.fire = Math.abs(turnTo(p.dir, Math.atan2(foe[1].y - p.y, foe[1].x - p.x))) < .6; if (rnd() < dt) m.side = -m.side; } else if (p.ink > 70 && skill.brave > .5 && under(p.x + Math.cos(p.dir) * 12, p.y + Math.sin(p.dir) * 12) !== p.team && rnd() < .7) c.fire = true;
    for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4]) { const x = p.x + Math.cos(a + o) * 6, y = p.y + Math.sin(a + o) * 6; if (!noGo(x, y, R * .9) && x > 1 && y > 1 && x < W - 1 && y < H - 1) { a += o; break; } }
    c.a += turnTo(c.a, a) * Math.min(1, dt * 8); c.m = skill.speed; if (p.wave >= 100 && foe && (foe[0] < 30 || rnd() < dt * .3)) { if (Math.abs(turnTo(p.dir, Math.atan2(foe[1].y - p.y, foe[1].x - p.x))) < .5) p.want = true; }
  }

  /* ---------- the sea, and the ring ---------- */
  // The same on the leader's device and on every phone, so nobody has to send it.
  function place(dt) {
    const n = clock(), no = Math.floor((n - 10 + 3) / 22); if (floodAt(map, 14) && n > 7 && no !== tideNo) { tideNo = no; events.push({ k: 'tide' }); }
    if (!ring.length) return; const c = [0, 0]; for (const i of ring) { const o = owner(i); if (o >= 0) c[o]++; } const k = c[0] > ring.length * .55 ? 0 : c[1] > ring.length * .55 ? 1 : -1; if (k !== holder) { holder = k; events.push({ k: 'hold', team: k }); }
  }
  // Under water nothing stays painted.
  function rinse() { const f = floodAt(map, t); if (f <= 0) return; const rows = Math.min(CH / 2, Math.floor(f / CELL)); for (let y = 0; y < rows; y++) for (const r of [y, CH - 1 - y]) for (let x = 0, i = r * CW; x < CW; x++, i++) { if (solid[i] || home[i] >= 0) continue; const o = owner(i); if (o >= 0) count[o]--; const j = i * 4; tex[j] = tex[j + 1] = 0; } }

  /* ---------- a step ---------- */
  // left = seconds to go in the round.
  function step(dt, left = 99) {
    t += dt; drops_(dt, left);
    P.forEach((p) => { if (p.dead > 0) { p.dead -= dt; p.want = false; if (p.dead <= 0) { start(p); events.push({ k: 'back', id: p.id, team: p.team }); } return; } if (p.bot || p.away) think(p, dt); move(p, dt); });
    shove(); fly(dt); wash += dt; if (wash > .1) { wash = 0; rinse(); place(); } if (holder >= 0) held[holder] = Math.min(T.holdSeconds, held[holder] + dt); scan += dt; if (scan > .25) { scan -= .25; enclosed(mark % 2); }
    fade += dt; if (fade > 1 / 15) { fade -= 1 / 15; for (let i = 2; i < tex.length; i += 4) if (tex[i]) tex[i] = tex[i] > 9 ? tex[i] - 9 : 0; } // paint dries
  }
  const share = () => (ring.length ? held.map((s) => s / T.holdSeconds) : [count[0] / open, count[1] / open]);
  return { tex, solid, walls, pools, belts, movers, noGo, place, goal, flood: () => floodAt(map, clock()), setClock(f) { clock = f; }, get holder() { return holder; }, done: () => ring.length > 0 && held.some((s) => s >= T.holdSeconds), news: () => { const e = events; events = []; return e; }, run, aim, launch, kit, wide, under, inWall, owner, P, shots, waves, drops, R, get, add, remove, step, share, map, tw, take: () => { const e = events; events = []; return e; }, paint, get t() { return t; }, open, count };
}
