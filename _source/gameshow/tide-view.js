// How the battle looks, on the big screen and on every phone that has no big screen to look at. This file has the camera and says what goes where; tide-gl.js draws it.
// The paint on the floor is drawn from the same cells the game counts, so what you see is what scores. Names and shouts go on a second canvas on top.
import { performance } from './pause.js';
import { W, H, TEAMS, BASE, BASE_R, RING, short, mapOf } from './tide-rules.js';
import { cpuFace } from './tide-art.js';
import { lookOf } from './tide-looks.js';
import { CW, CH } from './tide-sim.js';
import { makeGL } from './tide-gl.js';
import { makeThings } from './tide-things.js';
const TAU = Math.PI * 2, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), WHITE = [1, 1, 1], GOLD = [1, .80, .30], NIGHT = [.03, .06, .22], STEEL = [.74, .80, .92];
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,"Segoe UI",Arial,sans-serif';

// look(id, team) = { name, head (their bobblehead's head, see bobble.js), av (a letter) }.
// me = whose eyes: the camera follows them, with their own side at the bottom (or at the left on a wide screen). Without it, the whole floor is in the picture.
export function makeView({ floor, top, sim, look, calm, me = '' }) {
  const C = TEAMS.map((t) => rgb(t.c)), D = TEAMS.map((t) => rgb(t.dark)), x = top.getContext('2d');
  let bits = [], pops = [], rings = [], shake = 0, night = null, wide = 1, tall = 1, dpr = 1, box = [0, 0, 0, 0], cam = null, whole = true, slow = 0, was30 = 0, quality = 1, drawn = {}, slots = {}; const lifts = {}, squash = {}, lean = {}, tilt = {};

  /* ---------- the graphics ---------- */
  // A busy phone or TV stick can take a page's graphics away in the middle of a round. They're made again right away, and the paint comes back from the cells the game counts.
  let gl = null, things = null, over = false, lost = 0, times = 0;
  function make() {
    try { gl = makeGL(floor, { tex: sim.tex, walls: sim.walls, pools: sim.pools, belts: sim.nature.belts, slides: sim.movers(), look: mapOf(sim.map).look, colors: [C[0], C[1], D[0], D[1]], ice: sim.tw === 'ice' }); } catch (e) { if (!times) throw e; gl = null; }
    if (!gl) { if (!floor.getContext('2d')) swap(); gl = plain(floor, sim); } things = makeThings({ gl, sim, C, calm }); slots = {}; brush = -1; lost = 0;
  }
  function watch() {
    const mine = floor; mine.addEventListener('webglcontextlost', (e) => { if (over || mine !== floor) return; e.preventDefault(); lost = 1; if (++times > 1) quality = Math.max(.5, quality * .8); });
    mine.addEventListener('webglcontextrestored', () => { if (!over && mine === floor) make(); });
  }
  const swap = () => { const c = floor.cloneNode(false); floor.replaceWith(c); floor = c; watch(); };
  // A device that doesn't give them back within half a second gets a new canvas, and after three times the flat picture that needs none.
  const mend = () => { if (lost && ++lost > 30) { swap(); if (times > 3) floor.getContext('2d'); make(); } };

  /* ---------- the camera ---------- */
  // inset = what lies over the picture: [top, right, bottom, left], in pixels.
  function size(w, h, inset = [0, 0, 0, 0]) {
    box = inset; const k = Math.min(window.devicePixelRatio || 1, 2, 2200 / Math.max(w, h)), cw = Math.round(w * k), ch = Math.round(h * k); wide = w; tall = h; dpr = k; if (top.width !== cw || top.height !== ch) { top.width = cw; top.height = ch; cam = null; }
    const fw = Math.round(cw * quality), fh = Math.round(ch * quality); if (floor.width !== fw || floor.height !== fh) { floor.width = fw; floor.height = fh; }
  }
  const FOV = Math.tan(17 * Math.PI / 180), team = () => (sim.get(me) || {}).team || 0, long = () => tall > wide;
  // Which way is up on the screen, as a direction on the floor.
  const north = () => (!me ? -Math.PI / 2 : long() ? (team() ? Math.PI : 0) : team() ? Math.PI / 2 : -Math.PI / 2);
  function matrix(c) {
    const f = [Math.cos(c.up), Math.sin(c.up)], cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), R = [-f[1], f[0], 0], U = [f[0] * sp, f[1] * sp, cp], B = [-f[0] * cp, -f[1] * cp, sp], eye = [c.x + B[0] * c.far, c.y + B[1] * c.far, B[2] * c.far], a = wide / tall, dot = (p) => p[0] * eye[0] + p[1] * eye[1] + p[2] * eye[2];
    const n = 4, z = 1500, A = -(z + n) / (z - n), Z = -2 * z * n / (z - n), row = [[...R, -dot(R)], [...U, -dot(U)], [...B, -dot(B)]], M = new Float32Array(16);
    for (let i = 0; i < 4; i++) { const w = -row[2][i]; M[i * 4] = row[0][i] / (FOV * a) + c.sx * w; M[i * 4 + 1] = row[1][i] / FOV + c.sy * w; M[i * 4 + 2] = A * row[2][i] + (i === 3 ? Z : 0); M[i * 4 + 3] = w; }
    return { M, eye, R, U };
  }
  const spot = (V, a, b, c = 0) => { const M = V.M, w = M[3] * a + M[7] * b + M[11] * c + M[15]; return [((M[0] * a + M[4] * b + M[8] * c + M[12]) / w + 1) / 2 * top.width, (1 - (M[1] * a + M[5] * b + M[9] * c + M[13]) / w) / 2 * top.height, top.height / (2 * FOV * w)]; };
  // The whole floor, as large as it goes between what lies over it.
  let fitted = null, fitKey = ''; function fit() {
    const up = north(), k = [wide, tall, up, ...box].join(); if (k === fitKey) return fitted; fitKey = k; const [t, r, b, l] = box, x0 = l / wide * 2 - 1, x1 = 1 - r / wide * 2, y0 = b / tall * 2 - 1, y1 = 1 - t / tall * 2, c = { x: W / 2, y: H / 2, up, pitch: me ? 1.12 : 1.02, sx: 0, sy: 0, far: 0 };
    let lo = 40, hi = 1100, at = null; for (let i = 0; i < 26; i++) { c.far = (lo + hi) / 2; const V = matrix(c), P = [[-3, -3], [W + 3, -3], [-3, H + 3], [W + 3, H + 3]].flatMap(([a, q]) => [spot(V, a, q, 1.3), spot(V, a, q, -5)]).map(([a, q]) => [a / top.width * 2 - 1, 1 - q / top.height * 2]), X = P.map((p) => p[0]), Y = P.map((p) => p[1]), e = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; if (e[1] - e[0] <= (x1 - x0) * .985 && e[3] - e[2] <= (y1 - y0) * .97) { hi = c.far; at = e; } else lo = c.far; }
    c.far = hi; if (at) { c.sx = (x0 + x1 - at[0] - at[1]) / 2; c.sy = (y0 + y1 - at[2] - at[3]) / 2; } return (fitted = c);
  }
  function follow() {
    const p = sim.get(me); if (!p) return fit(); const a = wide / tall, span = long() ? 58 : clamp(52 * a, 66, 112), far = span / (2 * FOV * a), up = north(), f = [Math.cos(up), Math.sin(up)], half = span / 2 - (long() ? 21 : 15), deep = span / a / 2;
    const m = Math.hypot(p.vx || 0, p.vy || 0), L = lean[me] = lean[me] || [0, 0], go = p.dead > 0 ? 0 : clamp(m / 21, 0, 1.3) * 2.5; L[0] += (Math.cos(p.dir) * go - L[0]) * .045; L[1] += (Math.sin(p.dir) * go - L[1]) * .045;
    let cx = p.x + L[0], cy = p.y + L[1]; if (long()) { cy = clamp(cy, Math.min(half, H / 2), Math.max(H - half, H / 2)); cx = clamp(cx, deep * .42, W - deep * .42); } else { cx = clamp(cx, Math.min(half, W / 2), Math.max(W - half, W / 2)); cy = clamp(cy, deep * .62, H - deep * .62); }
    const [t, , b] = box, mid = (t + (tall - t - b) * (long() ? .5 : .52)) / tall; return { x: cx, y: cy, up, pitch: 1.0, far, sx: 0, sy: 1 - 2 * mid };
  }
  function aim(dt) {
    const g = whole || !me ? fit() : follow(); if (!cam || calm) { cam = Object.assign({}, g); return; } const near = !whole && cam.near, k = 1 - Math.exp(-dt * (near ? 22 : 3.4)); ['x', 'y', 'pitch', 'sx', 'sy'].forEach((n) => { cam[n] += (g[n] - cam[n]) * k; }); cam.far *= (g.far / cam.far) ** (1 - Math.exp(-dt * 3.4)); cam.up += (((g.up - cam.up + Math.PI * 3) % TAU + TAU) % TAU - Math.PI) * k; if (!whole && Math.abs(cam.far / g.far - 1) < .03) cam.near = true; if (whole) cam.near = false;
  }

  /* ---------- what just happened (sim.take()) ---------- */
  const spray = (k, a, b, n, power, z = 1.5, size_ = 1) => { if (calm) n = Math.ceil(n / 4); for (let i = 0; i < n && bits.length < 560; i++) { const d = Math.random() * TAU, v = (.25 + Math.random()) * power; bits.push({ x: a, y: b, z, vx: Math.cos(d) * v, vy: Math.sin(d) * v, vz: 8 + Math.random() * power * .9, r: (.28 + Math.random() ** 2 * .95) * size_, k }); } };
  const pop = (t, a, b, k, big) => { pops.push({ t, x: a, y: b, k, big, age: 0, up: pops.filter((q) => q.age < .9 && Math.hypot(q.x - a, q.y - b) < 26).length }); if (pops.length > 7) pops.shift(); }, ring = (a, b, r, c, o = .95) => rings.push({ x: a, y: b, r, c, o, age: 0 });
  function react(e) {
    const mine = me && (e.id === me || e.by === me), T = C[e.team] || WHITE;
    if (e.k === 'splat') { spray(e.team, e.x, e.y, 54, 26, 2, 1.25); ring(e.x, e.y, 12, WHITE); ring(e.x, e.y, 8, T); pop(e.by ? (e.by === me ? 'Got them!' : 'Splat!') : 'Gone!', e.x, e.y, e.team, mine || !me); if (mine || !me) shake = Math.max(shake, e.id === me ? 1 : .5); }
    if (e.k === 'hit') { spray(e.team, e.x, e.y, 9, 15, 3, .8); squash[e.id] = 1; if (e.id === me) shake = Math.max(shake, .35); }
    if (e.k === 'plop') { if (e.big) { spray(e.team, e.x, e.y, 20, 17, .6, 1.1); ring(e.x, e.y, e.big + 2, C[e.team], .7); } else spray(e.team, e.x, e.y, 3, 9, .4, .7); }
    if (e.k === 'spout') { ring(e.x, e.y, e.r + 2, WHITE); if (e.team >= 0) { spray(e.team, e.x, e.y, 60, 30, 3, 1.25); ring(e.x, e.y, e.r - 2, C[e.team]); } }
    if (e.k === 'wave') { if (mine || !me) shake = 1; ring(e.x, e.y, 13, WHITE); spray(e.team, e.x, e.y, 24, 22); }
    if (e.k === 'flip') { pop(`Closed in! +${Math.max(1, Math.round(e.n * 100))}%`, e.x, e.y, e.team, true); ring(e.x, e.y, 24, WHITE); ring(e.x, e.y, 17, WHITE, .6); spray(e.team, e.x, e.y, 40, 30, .5, 1.1); }
    if (e.k === 'big') { const p = sim.get(e.id); if (p) { pop('Giant brush!', p.x, p.y, e.team, true); ring(p.x, p.y, 18, GOLD); spray(e.team, p.x, p.y, 30, 26); } }
    if (e.k === 'back') { const p = sim.get(e.id); if (p) { ring(p.x, p.y, 9, WHITE); drawn[e.id] = 0; } }
  }

  /* ---------- the faces ---------- */
  const eyes = (c, z, bg, mad) => { c.fillStyle = bg; c.fillRect(0, 0, z, z); c.fillStyle = '#141A3C'; [-1, 1].forEach((k) => { c.beginPath(); c.ellipse(z * (.5 + k * .17), z * .5, z * .068, z * .095, 0, 0, TAU); c.fill(); c.strokeStyle = '#141A3C'; c.lineWidth = z * .05; c.lineCap = 'round'; if (mad) { c.beginPath(); c.moveTo(z * (.5 + k * .29), z * .31); c.lineTo(z * (.5 + k * .11), z * .38); c.stroke(); } }); c.beginPath(); c.arc(z / 2, z * .60, z * .12, .25, Math.PI - .25); c.stroke(); c.fillStyle = '#fff'; [-1, 1].forEach((k) => { c.beginPath(); c.arc(z * (.5 + k * .17) + z * .02, z * .465, z * .024, 0, TAU); c.fill(); }); };
  // The computer's people all have a face of their own: the first one nobody else on their team has.
  const spare = (p) => { const L = sim.P.filter((q) => q !== p && q.team === p.team && slots[q.id] && q.id.startsWith('cpu-')).map((q) => slots[q.id].n); return [0, 1, 2, 3].find((n) => !L.includes(n)) ?? 0; };
  function portrait(p) {
    const cpu = p.bot && p.id.startsWith('cpu-'), k = `${p.team}`; let s = slots[p.id]; const n = cpu ? (s && s.k === k ? s.n : spare(p)) : 0, f = cpu ? cpuFace(p.team, n) : look(p.id, p.team).head; if (s && s.k === k && s.f === f) return s.i;
    if (!s) { const used = Object.keys(slots); if (used.length >= gl.room) { const gone = used.find((q) => !sim.get(q)); s = { i: gone ? slots[gone].i : 0 }; if (gone) delete slots[gone]; } else s = { i: used.length }; slots[p.id] = s; } s.k = k; s.f = f; s.n = n; s.cut = !cpu && !!f;
    const [c, z] = gl.slot(s.i); if (s.cut) { const q = z * .84 / 122; c.drawImage(f.c, z / 2 - f.mid * q, z / 2 - (f.top + f.y) / 2 * q, f.size * q, f.size * q); } else if (f) c.drawImage(f, 0, 0, z, z); else eyes(c, z, p.team ? '#CFE0FF' : '#FFE0D6', true);
    gl.seen(s.i); return s.i;
  }

  /* ---------- everything on the floor ---------- */
  // What somebody's holding. f = how far in front, s = how far to the right, both in player sizes. Rods lie along the way they're turned.
  function weapon(p, r, z, kick) {
    const c = Math.cos(p.dir), s = Math.sin(p.dir), k = p.big > 0 ? 0 : p.kit, at = (f, q) => [p.x + (c * f - s * q) * r, p.y + (s * f + c * q) * r], T = C[p.team], back = kick ? -.22 : 0, rod = (f, q, h, len, thick, col, turn = 0) => gl.rods.put(...at(f + back, q), z + h * r, len * r, thick * r, thick * r, p.dir + turn, -1, ...col, .6), blob = (f, q, h, a, b, d, col, drop = 0) => gl.big.put(...at(f + back, q), z + h * r, a * r, b * r, d * r, p.dir, drop, ...col, 1);
    if (k === 1) { rod(1.15, .55, .1, .5, .1, WHITE); rod(1.62, 0, 0, .1, 1.42 * .3, WHITE, Math.PI / 2); rod(1.62, 0, 0, 1.5, .24, WHITE, Math.PI / 2); rod(1.62, 0, 0, 1.3, .4, T, Math.PI / 2); }
    else if (k === 2) { rod(.75, .95, .25, .5, .56, STEEL); rod(1.2, .95, .25, .1, .64, WHITE); blob(1.27, .95, .25, .16, .5, .5, T); }
    else if (k === 3) { rod(.95, .95, .2, 1.35, .17, WHITE); rod(2.15, .95, .2, .2, .25, GOLD); blob(.2, .95, .5, .42, .36, .36, T); }
    else { rod(.55, .95, .15, .7, .13, WHITE); rod(1.25, .95, .15, .2, .32, GOLD); blob(1.62, .95, .15, .45, .34, .3, T, .8); }
  }
  // How high somebody is who just jumped off a pad. On other people's phones it follows from where they are and how fast they go.
  function height(p) {
    if (p.hop) return Math.sin(p.hop.t * Math.PI) * p.hop.s * 11; if (!sim.nature.pads.length || Math.hypot(p.vx || 0, p.vy || 0) < 34) return 0;
    for (const [a, b, c, d] of sim.nature.pads) { const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, k = ((p.x - a) * u + (p.y - b) * v) / l, off = Math.abs((p.y - b) * u - (p.x - a) * v); if (k > 0 && k < 1 && off < 4 && p.vx * u + p.vy * v > 0) return Math.sin(k * Math.PI) * l / 40 * 11; } return 0;
  }
  function player(p, t, dt, ready) {
    const up = height(p);
    drawn[p.id] = Math.min(1, (drawn[p.id] === undefined ? 1 : drawn[p.id]) + dt * 4); const g = drawn[p.id], grow = calm ? 1 : g < 1 ? 1 + Math.sin(g * Math.PI) * .35 - (1 - g) * .9 : 1, big = p.big > 0 ? 1.75 : 1; p.k_ = (p.k_ || big) + (big - (p.k_ || big)) * Math.min(1, dt * 12); const r = p.r * p.k_ * grow, sq = (squash[p.id] = Math.max(0, (squash[p.id] || 0) - dt * 5)), T = D[p.team], kick = sim.t - (p.shot || -9) < .07 ? .16 : 0, m = clamp(Math.hypot(p.vx || 0, p.vy || 0) / 24, 0, 1.2);
    // A little bounce while it runs, and it stretches with the speed.
    tilt[p.id] = (tilt[p.id] || Math.random() * 9) + dt * (3 + m * 15); const hop = up || (calm ? 0 : Math.abs(Math.sin(tilt[p.id])) * m * .34), wob = sq * Math.sin(sq * 14) * .22, run = 1 + m * .10 - kick, c = p.big > 0 ? (Math.sin(t * 16) > 0 ? GOLD : C[p.team]) : T;
    gl.marks.put(p.x + .5, p.y + .7, r * 1.55, 0, ...NIGHT, .42, 0); if (p.id === me) { gl.marks.put(p.x, p.y, r * 1.78 + (ready ? Math.sin(t * 6) * .4 : 0), .11, 1, 1, 1, .95, 1); }
    if (p.wave >= 100) gl.marks.put(p.x, p.y, r * (2.0 + .1 * Math.sin(t * 8)), .16, ...GOLD, .95, 2); else if (p.safe > 0 && !ready) gl.marks.put(p.x, p.y, r * 1.9, .13, 1, 1, 1, .85, 2);
    gl.big.put(p.x, p.y, r * .52 + hop, r * 1.12 * run * (1 + wob), r * 1.12 / Math.sqrt(run) * (1 + wob), r * .66 * (1 - wob), p.dir, .92, ...c, 1);
    weapon(p, r, r * .62 + hop, kick > 0);
    const cell = gl.cell(portrait(p)), cut = slots[p.id].cut; gl.faces.put(p.x, p.y, r * (cut ? 1.6 : 1.32) + (up || hop * 1.5), r * (cut ? 1.34 : .93) * (1 + wob * .6), ...cell, ...C[1 - p.team], (cut ? 2 : 0) + (p.hp < 100 ? 1 - p.hp / 100 : 0)); // 2 and up: a cut-out head and not a disc
  }
  // What stands around the deck.
  const mixed = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), LOOK = lookOf(mapOf(sim.map).look), GREEN = (LOOK.green || ['#fff', '#fff']).map(rgb), GLOW = rgb(LOOK.glow || '#FFD873'), POST = rgb(LOOK.wall[1]);
  function around(t) {
    const kind = LOOK.around; if (things.around(LOOK, t)) return; const bob = (i) => (calm ? 0 : Math.sin(t * 1.3 + i * 2.1) * .35), put = (a, b, z, r, c, flat = 1, shine = 1) => gl.big.put(a, b, z, r, r, r * flat, 0, 0, ...c, shine);
    for (let i = 0; i < 14; i++) {
      const s = i % 2, a = (i >> 1) * 27 - 3, b = s ? H + 13 : -13, z = -5.4 + bob(i), side = a < W / 2 ? C[0] : C[1], u = ((i * 37) % 11) / 11 - .5;
      if (kind === 'lamps') { gl.marks.put(a, s ? H + 1.6 : -1.6, 7, 0, ...GLOW, .5, 0); put(a, s ? H + 2.6 : -2.6, 2.2, 1.0, POST, 1.8, .3); put(a, s ? H + 2.6 : -2.6, 5.2 + bob(i) * .4, 1.9, GLOW, 1.05); put(a, s ? H + 2.6 : -2.6, 5.4 + bob(i) * .4, 1.2, [1, .97, .82], 1.5, 0); }
      else if (kind === 'bushes') { put(a + u * 9, b, -4, 6.5 + u * 2, GREEN[0], .85, .12); put(a + 5 + u * 9, b + (s ? 2 : -2), -3.4, 5, GREEN[1], .85, .12); put(a - 5 + u * 6, b + (s ? 1 : -1), -4.4, 4.6, GREEN[1], .8, .12); }
      else if (kind === 'rocks') { put(a + u * 12, b + (s ? 1 : -1) * (2 + u * 5), -5.6, 4.4 + u * 2.4, GREEN[0], .75, .1); put(a + 4 + u * 9, b + (s ? 3 : -3), -5.8, 3, GREEN[1], .8, .1); }
      else if (kind === 'puffs') { const m = Math.sin(t * .22 + i * 1.7) * (calm ? 0 : 3); put(a + m, b + (s ? 3 : -3), -6, 7.5, GREEN[0], .6, 0); put(a + m + 7, b + (s ? 4 : -4), -6.4, 5.6, GREEN[1], .6, 0); put(a + m - 6, b + (s ? 4 : -4), -6.6, 5, GREEN[1], .6, 0); }
      else if (kind === 'candy') { const c = [[1, .45, .68], [.45, .88, .80], [1, .84, .42]][(i >> 1) % 3]; put(a, b, z, 3.2, c); put(a, b, z + 2.6, 1.3, WHITE, .7); }
      else { put(a, b, z, 2.2, side, .86); put(a, b, z + 1.7, 1.15, WHITE, .6); }
    }
  }
  function scene(t, dt, ready, alive) {
    BASE.forEach(([a, b], k) => { gl.marks.put(a, b, BASE_R, .045, 1, 1, 1, .8, 1); gl.marks.put(a, b, BASE_R - 1.4, .09, 1, 1, 1, .5, 2); gl.marks.put(a, b, 2.6, 0, ...D[k], .28, 3); });
    // The ring to hold, in the color of whoever has it.
    if (sim.goal === 'hold') { const k = sim.holder, c = k < 0 ? WHITE : mixed(C[k], WHITE, .35), b = calm ? 0 : Math.sin(t * 3) * .3; gl.marks.put(RING[0], RING[1], RING[2] + 1.8 + b, .16, ...NIGHT, .55, 1); gl.marks.put(RING[0], RING[1], RING[2] + 1.1 + b, .10, ...c, 1, 1); gl.marks.put(RING[0], RING[1], RING[2] - 1.6, .07, ...c, .95, 2); }
    around(t); things.draw(t, dt);
    rings = rings.filter((r) => (r.age += dt * 1.9) < 1); rings.forEach((r) => gl.marks.put(r.x, r.y, r.r * (.2 + .8 * (1 - (1 - r.age) ** 3)), .20 * (1 - r.age) + .015, ...r.c, r.o * (1 - r.age), 1));
    sim.drops.forEach((d) => { const w = Math.max(0, d.wait), z = w * w * 7, s = 2.7 * (1 + .06 * Math.sin(t * 6)), i = brushSlot(); gl.marks.put(d.x, d.y, 4.6 + w, .14, ...GOLD, .95, 2); gl.marks.put(d.x, d.y, 3.4 / (1 + w * .4), 0, ...NIGHT, .45, 0); gl.big.put(d.x, d.y, z + 2.2, s, s, s * .9, 0, 0, ...GOLD, 1); gl.faces.put(d.x, d.y, z + 5.2 + Math.sin(t * 4) * .4, 3.1, ...gl.cell(i), 0, 0, 0, 0); });
    sim.waves.forEach((w) => { gl.waves.put(w.x, w.y, w.a, clamp(w.gone / 7, .25, 1), ...C[w.team]); if (!calm) { const o = (Math.random() - .5) * 20; spray(w.team, w.x - Math.sin(w.a) * o, w.y + Math.cos(w.a) * o, 2, 13, 3.6, .8); } });
    sim.shots.forEach((s) => { const a = Math.atan2(s.vy, s.vx), c = C[s.team], u = Math.cos(a), v = Math.sin(a);
      if (s.boom) { const g = clamp(s.far / s.all, 0, 1), z = 1.2 + Math.sin(g * Math.PI) * 5; gl.marks.put(s.x, s.y, 2.6, 0, ...NIGHT, .35, 0); gl.big.put(s.x, s.y, z, 2.5, 2.1, 1.8, a, .25, ...c, 1); [[-2.6, .9, .9], [-3.2, -.8, .7], [-4.2, .2, .5]].forEach(([f, q, r]) => gl.small.put(s.x + u * f - v * q, s.y + v * f + u * q, z - .3, r * 1.3, r, r, a, 0, ...c, 1)); return; }
      if (s.line) { gl.big.put(s.x - u * 2, s.y - v * 2, 2.1, 3.6, .55, .55, a, .3, ...c, 1); return; }
       gl.marks.put(s.x + .5, s.y + .7, 1.3, 0, ...NIGHT, .3, 0); gl.big.put(s.x, s.y, 2.1, 1.35, .82, .82, a, .3, ...c, 1); gl.small.put(s.x - u * 2.1, s.y - v * 2.1, 1.95, .7, .52, .52, a, 0, ...c, 1); gl.small.put(s.x - u * 3.5, s.y - v * 3.5, 1.8, .42, .34, .34, a, 0, ...c, 1); });
    alive.forEach((p) => player(p, t, dt, ready));
    bits = bits.filter((q) => { q.vz -= 78 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const e = 1 - 1.2 * dt; q.vx *= e; q.vy *= e; return q.z > -.2; }); bits.forEach((q) => { const v = clamp(Math.hypot(q.vx, q.vy) / 26, 0, .9); gl.small.put(q.x, q.y, Math.max(.1, q.z), q.r * (1 + v), q.r, q.r, Math.atan2(q.vy, q.vx), 0, ...C[q.k], 1); });
  }
  let brush = -1; function brushSlot() {
    if (brush >= 0) return brush; slots['*'] = { i: Object.keys(slots).length, k: '*' }; brush = slots['*'].i; const [c, z] = gl.slot(brush); c.fillStyle = '#FFCF4D'; c.fillRect(0, 0, z, z); c.translate(z / 2, z / 2); c.rotate(.62); c.fillStyle = '#141A3C'; c.beginPath(); c.roundRect(-z * .045, -z * .38, z * .09, z * .34, z * .04); c.fill(); c.beginPath(); c.roundRect(-z * .17, -z * .08, z * .34, z * .13, z * .03); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-z * .17, z * .07); c.lineTo(z * .17, z * .07); c.lineTo(z * .19, z * .27); c.quadraticCurveTo(z * .08, z * .25, z * .02, z * .40); c.quadraticCurveTo(-z * .06, z * .24, -z * .19, z * .29); c.closePath(); c.fill(); gl.seen(brush); return brush;
  }

  /* ---------- names, shouts and the dark ---------- */
  const label = (t, a, b, s, c, line) => { x.font = `700 ${s}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .26; x.strokeStyle = line; x.strokeText(t, a, b); x.fillStyle = c; x.fillText(t, a, b); };
  function words(V, alive, ready, dt) {
    const least = 11 * dpr, u = Math.min(top.width, top.height * 1.7) / 100; const black = ready || whole_() ? 0 : sim.tw === 'dark' ? 1 : sim.nature.dark(sim.clock()); if (black > .02) dark(V, alive, black);
    sim.drops.forEach((d) => { if (d.wait > 0) { const [a, b, k] = spot(V, d.x, d.y, 0); label(String(Math.ceil(d.wait)), a, b, k * 4, '#fff', '#141A3C'); } });
    pops = pops.filter((q) => (q.age += dt) < 1.15); pops.forEach((q) => { const g = Math.min(1, q.age * 8), s = (me ? 21 * dpr : u * 2.7) * (q.big ? 1 : .66) * (g + Math.sin(g * Math.PI) * .4), [a, b] = spot(V, q.x, q.y, 6 + q.age * 5); if (a < -80 || a > top.width + 80) return; x.font = `700 ${s}px ${FONT}`; const h = x.measureText(q.t).width / 2 + 8; x.globalAlpha = Math.min(1, (1.15 - q.age) * 4); label(q.t, clamp(a, h, Math.max(h, top.width - h)), clamp(b - q.up * (me ? 25 * dpr : u * 3.1), box[0] * dpr + s * 2, top.height), Math.max(1, s), '#fff', TEAMS[q.k].dark); x.globalAlpha = 1; });
    // Names. Two that would lie on top of each other: the second one moves up, and stays there until there's room again.
    const s = Math.max(least, me ? 12.5 * dpr : u * 1.35) * (ready ? 1.35 : 1), done = []; x.font = `700 ${s}px ${FONT}`;
    alive.forEach((p) => {
      if (p.id.startsWith('cpu-') || (p.id === me && !ready)) return; const [a, b, k] = spot(V, p.x, p.y, p.r * (p.k_ || 1) * 2.5); if (a < -60 || b < -60 || a > top.width + 60 || b > top.height + 60) return;
      const n = short(look(p.id).name), h = x.measureText(n).width / 2 + 4, m = clamp(a, h, top.width - h), base = Math.max(box[0] * dpr + s, b - s * .3), l = lifts[p.id] = lifts[p.id] || { to: 0, at: 0 }, free = (q) => base - q * s * 1.1 > box[0] * dpr && done.every((d) => Math.abs(d.m - m) > d.h + h || Math.abs(d.y - (base - q * s * 1.1)) > s * (q === l.to ? .95 : 1.15));
      const lower = [0, 1, 2, 3].find(free); if (lower !== undefined && (!free(l.to) || lower < l.to)) l.to = lower; l.at += (l.to - l.at) * Math.min(1, dt * 12); done.push({ m, h, y: base - l.to * s * 1.1 });
      label(n, m, base - l.at * s * 1.1, s, '#fff', TEAMS[p.team].dark); if (p.away) label('zzz', a + k * 3, b + s, s, '#fff', '#141A3C'); x.font = `700 ${s}px ${FONT}`;
    });
  }
  const whole_ = () => whole && !!me;
  // Lights out: a black sheet with a hole around everybody. On your own phone, only around your own team.
  function dark(V, alive, black) {
    const c = night || (night = document.createElement('canvas')), y = c.getContext('2d'), q = .25, w = Math.round(top.width * q), h = Math.round(top.height * q); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, w, h); y.fillStyle = 'rgba(5,8,32,.95)'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'destination-out';
    const hole = (a, b, r) => { const [m, n, k] = spot(V, a, b), z = r * k * q; if (m * q < -z || n * q < -z || m * q > w + z || n * q > h + z) return; const g = y.createRadialGradient(m * q, n * q, 0, m * q, n * q, z); g.addColorStop(0, '#000'); g.addColorStop(.55, 'rgba(0,0,0,.88)'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect(m * q - z, n * q - z, z * 2, z * 2); };
    // The lighthouse: a beam that goes around, and shows whoever's in it.
    if (sim.nature.M.dark) { const n = sim.clock() * .9; y.fillStyle = 'rgba(0,0,0,.9)'; [0, Math.PI].forEach((o) => { y.beginPath(); [[0, 0], [18, -.2], [40, -.2], [65, -.2], [95, -.2], [95, 0], [95, .2], [65, .2], [40, .2], [18, .2]].forEach(([d, a]) => { const [m, k, near] = spot(V, W / 2 + Math.cos(n + o + a) * d, H / 2 + Math.sin(n + o + a) * d); if (near > 0) y.lineTo(m * q, k * q); }); y.fill(); }); hole(W / 2, H / 2, 12); }
    alive.forEach((p) => { if (!me || p.team === team()) hole(p.x, p.y, p.id === me ? 19 : 13); }); sim.waves.forEach((v) => hole(v.x, v.y, 18)); sim.shots.forEach((v) => hole(v.x, v.y, 5)); sim.drops.forEach((v) => hole(v.x, v.y, 11)); const it = sim.now(); it.bodies.forEach((v) => { if (v.does) hole(v.x, v.y, v.k === 'jeep' ? 17 : 12); }); it.traps.forEach((v) => { if (v[4] > 0 || v[5] > 0) hole(v[0] + v[2] / 2, v[1] + v[3] / 2, 14); }); it.blows.forEach((v) => { if (v.soon || v.on) hole(v.x, v.y, 12); }); rings.forEach((v) => hole(v.x, v.y, 14 * (1 - v.age))); x.globalAlpha = black; x.drawImage(c, 0, 0, top.width, top.height); x.globalAlpha = 1;
  }

  // ready = still counting down, so names are big and everybody can find themselves.
  function frame(dt, ready) {
    // A phone that can't keep up gets a slightly coarser picture instead of a slower one. An iPhone that saves its battery makes exactly 30 pictures a second, whatever they look like,
    // so a steady 30 isn't slow: a coarser picture wouldn't make it any faster.
    const saver = Math.abs(dt - 1 / 30) < .003 && Math.abs(dt - was30) < .003; was30 = dt; slow = slow * .96 + (dt > .0235 && !saver ? .04 : 0); if (slow > .55 && quality > .5 && dt > 0) { quality *= .82; slow = 0; }
    mend(); aim(dt); shake = Math.max(0, shake - dt * 2.6); const t = performance.now() / 1000, s = calm ? 0 : shake * shake * .012, V = matrix(Object.assign({}, cam, { sx: cam.sx + Math.sin(t * 71) * s, sy: cam.sy + Math.cos(t * 83) * s }));
    const alive = sim.P.filter((p) => !(p.dead > 0)).sort((a, b) => (a.x - b.x) * -Math.cos(cam.up) + (a.y - b.y) * -Math.sin(cam.up)); scene(t, dt, ready, alive); gl.draw(V, t, spot, top, { movers: sim.movers(), flood: sim.flood(), how: sim.nature.how, belts: sim.now().belts, zones: things.zones(), holes: things.holes() }); x.clearRect(0, 0, top.width, top.height); words(V, alive, ready, dt);
  }
  watch(); make();
  // How it looks right now, as a plain picture. The canvas goes blank when its graphics are given back (stop), so where it still stands it's replaced by the same picture.
  function still() {
    if (lost || over || !floor.width) return null; frame(0, false); const copy = () => { const c = document.createElement('canvas'); c.width = floor.width; c.height = floor.height; c.getContext('2d').drawImage(floor, 0, 0); return c; }, c = copy(), old = copy(); old.className = floor.className; over = true; floor.replaceWith(old); return c;
  }
  // Where a stick pushed on this screen points on the floor.
  const turn = () => (me ? north() + Math.PI / 2 : 0);
  return { size, frame, still, react, turn, stop: () => { over = true; gl.stop(); }, wide: (on) => { whole = on; }, get wideNow() { return whole; }, get quality() { return quality; } };
}

// Without WebGL 2: flat paint, the same places.
function plain(c, sim) {
  const x = c.getContext('2d'), s = document.createElement('canvas'); s.width = CW; s.height = CH; const y = s.getContext('2d'), im = y.createImageData(CW, CH), C = TEAMS.map((t) => rgb(t.c).map((n) => n * 255)), F = {}; let pen = null;
  const many = () => ({ L: [], put(...v) { this.L.push(v); } }), S = { big: many(), small: many(), rods: many(), marks: many(), faces: many(), waves: many() }, css = (r, g, b, a = 1) => `rgba(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0},${a})`;
  const LOOK = lookOf(mapOf(sim.map).look), deck = rgb(LOOK.tile[0]).map((n) => n * 255), water = rgb(LOOK.water[1]).map((n) => n * 255);
  function draw(V, t, spot, top, place) {
    const f = place ? place.flood * 2 : 0;
    for (let i = 0; i < sim.tex.length; i += 4) { const q = (i >> 2) / CW | 0, k = sim.solid[i >> 2] === 1 ? [57, 66, 126] : sim.solid[i >> 2] || (place && place.how === 'middle' ? Math.abs((i >> 2) % CW - CW / 2) : Math.min(q, CH - q)) < f ? place && LOOK.sea > 3 ? [40, 130, 180] : water : sim.tex[i] > 127 ? C[0] : sim.tex[i + 1] > 127 ? C[1] : deck; im.data[i] = k[0]; im.data[i + 1] = k[1]; im.data[i + 2] = k[2]; im.data[i + 3] = 255; } y.putImageData(im, 0, 0); const q = c.width / top.width, at = (a, b, z = 0) => spot(V, a, b, z).map((n) => n * q); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = LOOK.water[1]; x.fillRect(0, 0, c.width, c.height);
    // In strips, because the floor gets narrower toward the back.
    for (let i = 0; i < CW; i += 8) for (let j = 0; j < CH; j += 8) { const o = at(i / 2, j / 2), a = at(i / 2 + 4, j / 2), b = at(i / 2, j / 2 + 4); x.setTransform((a[0] - o[0]) / 8, (a[1] - o[1]) / 8, (b[0] - o[0]) / 8, (b[1] - o[1]) / 8, o[0], o[1]); x.drawImage(s, i, j, 8, 8, 0, 0, 8.4, 8.4); } x.setTransform(1, 0, 0, 1, 0, 0);
    const slab = ([a, b, w, h], z, fill) => { x.fillStyle = fill; x.beginPath(); [[a, b], [a + w, b], [a + w, b + h], [a, b + h]].forEach(([p, q]) => { const o = at(p, q, z); x.lineTo(o[0], o[1]); }); x.fill(); };
    if (place) { (place.zones || []).forEach((v) => { if (v[4] !== 6 && v[4] !== 8) slab(v, 0, ['', 'rgba(200,232,250,.45)', 'rgba(92,80,44,.5)', 'rgba(255,214,70,.6)', 'rgba(20,20,36,.35)', v[5] ? 'rgba(255,190,30,.6)' : 'rgba(20,20,36,.3)', '', 'rgba(50,52,62,.4)'][v[4]]); }); (place.holes || []).forEach((v) => slab(v, 0, LOOK.water[0])); place.movers.forEach((v) => { if (v[4] > -2.2) slab(v, 2, LOOK.wall[1]); }); }
    const dot = (a, b, z, r, f) => { const p = at(a, b, z); x.fillStyle = f; x.beginPath(); x.arc(p[0], p[1], Math.max(.5, r * p[2]), 0, TAU); x.fill(); };
    S.marks.L.forEach((v) => { if (v[8] !== 1 && v[8] !== 2) return; x.beginPath(); for (let i = 0; i <= 32; i++) { const p = at(v[0] + Math.cos(i / 16 * Math.PI) * v[2], v[1] + Math.sin(i / 16 * Math.PI) * v[2]); x.lineTo(p[0], p[1]); } x.strokeStyle = css(v[4], v[5], v[6], v[7]); x.lineWidth = Math.max(1, v[2] * v[3] * at(v[0], v[1])[2]); x.stroke(); });
    S.big.L.forEach((v) => dot(v[0], v[1], v[2], v[4], css(v[8], v[9], v[10]))); S.small.L.forEach((v) => dot(v[0], v[1], v[2], v[4], css(v[8], v[9], v[10]))); S.waves.L.forEach((v) => { for (let o = -9; o <= 9; o += 3) dot(v[0] - Math.sin(v[2]) * o, v[1] + Math.cos(v[2]) * o, 1, 2.6, css(v[4], v[5], v[6])); });
    S.rods.L.forEach((v) => { const c = Math.cos(v[6]) * v[3], q = Math.sin(v[6]) * v[3], a = at(v[0] - c, v[1] - q, v[2]), b = at(v[0] + c, v[1] + q, v[2]); x.strokeStyle = css(v[8], v[9], v[10]); x.lineWidth = Math.max(1, v[4] * 2 * a[2]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); });
    S.faces.L.forEach((v) => { if (v[11] >= 2) { const p = at(v[0], v[1], v[2]), r = v[3] * p[2], hurt = v[11] - 2; if (F[v[4]]) x.drawImage(F[v[4]], p[0] - r, p[1] - r, r * 2, r * 2); if (hurt > .02) { x.fillStyle = css(v[8], v[9], v[10], .85); x.fillRect(p[0] - r * .7, p[1] + r, r * 1.4 * hurt, r * .2); } return; } dot(v[0], v[1], v[2], v[3], '#fff'); const p = at(v[0], v[1], v[2]), r = v[3] * p[2] * .85; if (F[v[4]]) { x.save(); x.beginPath(); x.arc(p[0], p[1], r, 0, TAU); x.clip(); x.drawImage(F[v[4]], p[0] - r, p[1] - r, r * 2, r * 2); if (v[11]) { x.fillStyle = css(v[8], v[9], v[10], .85); x.fillRect(p[0] - r, p[1] + r - r * 2 * v[11], r * 2, r * 2); } x.restore(); } }); Object.values(S).forEach((m) => { if (m.L) m.L.length = 0; });
  }
  return Object.assign(S, { draw, stop() {}, room: 25, cell: (i) => [i, 0, 0, 0], slot: () => { pen = document.createElement('canvas'); pen.width = pen.height = 192; return [pen.getContext('2d'), 192]; }, seen: (i) => { F[i] = pen; } });
}
