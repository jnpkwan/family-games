// What stands, drives, rolls and blows on Tide's places, and what stands around them. Everything is put together from the two shapes tide-gl.js has: round ones (big) and boxes with soft edges (rods).
// Where things are comes from tide-nature.js, so this only says how they look.
import { W, H } from './tide-rules.js';
import { DOOR, PAD } from './tide-sim.js';
const TAU = Math.PI * 2, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const WHITE = [1, 1, 1], GOLD = [1, .80, .30], NIGHT = [.03, .06, .22], DARK = [.13, .14, .20], GRAY = [.62, .66, .74], STEEL = [.80, .84, .92], WOOD = [.52, .33, .18], ICE = [.86, .95, 1];
const GAY = ['#FF5F9E', '#FFC83D', '#3CC9B0', '#8A6BF0', '#FF8A3D', '#4AA8F0'].map(rgb);

export function makeThings({ gl, sim, C, calm }) {
  const N = sim.nature, M = N.M, big = (x, y, z, a, b, c, col, dir = 0, tip = 0, shine = 1) => gl.big.put(x, y, z, a, b, c, dir, tip, ...col, shine), rod = (x, y, z, l, w, h, dir, col, shine = .6) => gl.rods.put(x, y, z, l, w, h, dir, -1, ...col, shine), mark = (x, y, r, thick, col, a, kind) => gl.marks.put(x, y, r, thick, ...col, a, kind), small = (x, y, z, r, col, shine = 1) => gl.small.put(x, y, z, r, r, r, 0, 0, ...col, shine);
  // A thing with its own front: f forward, s to the right.
  const at = (b) => { const c = Math.cos(b.a), s = Math.sin(b.a); return (f, q) => [b.x + c * f - s * q, b.y + s * f + c * q]; };
  const still = (v) => (calm ? 0 : v); let drops = [];

  /* ---------- what moves over the floor ---------- */
  function jeep(b, t) {
    const P = at(b), z0 = still(Math.sin(t * 19) * .08), col = GAY[(b.i * 3 + Math.floor((t + 40) / 8)) % GAY.length], other = GAY[(b.i * 3 + 2 + Math.floor((t + 40) / 8)) % GAY.length];
    [[-5, 0], [0, 0], [5, 0]].forEach(([f, s]) => mark(...P(f + .6, s + .6), 6.4, 0, NIGHT, .30, 0)); [[-5.6, 1], [-5.6, -1], [5.4, 1], [5.4, -1]].forEach(([f, s]) => rod(...P(f, s * 4), 1.5, 1.7, .8, 1.5, b.a, DARK, .3));
    rod(...P(-2.2, 0), 3.6 + z0, 7.2, 4.3, 1.9, b.a, col); rod(...P(6.6, 0), 3 + z0, 2.9, 3.4, 1.4, b.a, STEEL, 1); rod(...P(-2.2, 0), 5.7 + z0, 6.6, 4.35, .55, b.a, NIGHT, .9); rod(...P(-2.6, 0), 7.1 + z0, 7.6, 4.5, .62, b.a, WHITE); rod(...P(-2.6, 0), 7.7 + z0, 6.6, 1.1, .3, b.a, other); rod(...P(-2.2, 0), 3.5 + z0, 7.3, 4.5, .35, b.a, other);
    [1, -1].forEach((s) => { big(...P(9.3, s * 2.3), 3.3 + z0, .7, .7, .7, [1, .96, .7]); rod(...P(4.4, s * 2.4), 7.9 + z0, .5, .5, .5, b.a, GOLD); }); big(...P(9.1, 0), 4.6 + z0, .5, .5, .5, GOLD);
  }
  function kart(b, t) {
    const P = at(b), col = GAY[b.i % GAY.length]; mark(b.x + .6, b.y + .8, 5, 0, NIGHT, .4, 0); [[-2.6, 1], [-2.6, -1], [2.7, 1], [2.7, -1]].forEach(([f, s]) => rod(...P(f, s * 2.5), 1.1, 1.2, .7, 1.1, b.a, DARK, .3));
    rod(...P(0, 0), 1.5, 4, 1.7, .8, b.a, col); rod(...P(3.6, 0), 1.2, .8, 2.4, .5, b.a, WHITE); rod(...P(-3.2, 0), 3, .6, 2.4, .35, b.a, col); big(...P(-.7, 0), 3.2, 1.2, 1.2, 1.3, col); big(...P(-.3, 0), 4.6, 1.25, 1.25, 1.2, WHITE); big(...P(.6, 0), 4.6, .6, .95, .5, NIGHT); if (!calm && Math.random() < .2) small(...P(-5, 0), 1.2, .5 + Math.random() * .5, STEEL, .2);
  }
  function ball(b) {
    mark(b.x + .8, b.y + 1.1, b.r * 1.35, 0, NIGHT, .42, 0); const c = Math.cos(b.a), s = Math.sin(b.a), spin = (f, side, r, col) => { const u = Math.cos(b.turn + f), v = Math.sin(b.turn + f), k = Math.sqrt(1 - side * side); big(b.x + (c * v * k - s * side) * b.r * .86, b.y + (s * v * k + c * side) * b.r * .86, b.r + (b.z || 0) + u * k * b.r * .86, r, r, r, col); };
    if (b.k === 'snow') { big(b.x, b.y, b.r * .95, b.r, b.r, b.r, [.95, .98, 1], 0, 0, .15); [0, 1.6, 3.1, 4.6].forEach((f, i) => spin(f, i % 2 ? .4 : -.4, b.r * .24, [.80, .88, .96])); return; }
    if (b.k === 'bowl') { const col = [[.16, .22, .50], [.46, .16, .52]][b.i % 2]; big(b.x, b.y, b.r + b.z, b.r, b.r, b.r, col); if (b.z > -1) [[0, .1], [.42, -.12], [.42, .32]].forEach(([f, q]) => spin(f, q, b.r * .19, [.02, .02, .06])); return; }
    const col = GAY[(b.i * 2 + 1) % GAY.length]; big(b.x, b.y, b.r, b.r, b.r, b.r, b.i % 2 ? WHITE : col); [0, Math.PI].forEach((f) => spin(f, 0, b.r * .5, b.i % 2 ? col : WHITE)); if (b.i % 2) [0, Math.PI].forEach((f) => spin(f, .75, b.r * .42, col));
  }
  function puck(b) { mark(b.x + .5, b.y + .7, b.r * 1.4, 0, NIGHT, .35, 0); big(b.x, b.y, .9, b.r, b.r, 1.15, [.12, .13, .18]); big(b.x, b.y, 1.75, b.r * .72, b.r * .72, .45, GOLD); }
  function cloud(b, t) {
    mark(b.x, b.y, b.r * 1.25, 0, NIGHT, .5, 0); mark(b.x, b.y, b.r, .05, [.75, .9, 1], .75, 2); const n = calm ? 4 : 16; for (let i = 0; i < n; i++) { const f = (i * 2.4) % TAU, d = b.r * .9 * Math.sqrt(((i * 37) % 17) / 17), z = 13 * (1 - ((t * 2.1 + i * .37) % 1)); rod(b.x + Math.cos(f) * d, b.y + Math.sin(f) * d, z + .9, .13, .13, .95, 0, [.72, .88, 1], .2); if (z < 1.4) small(b.x + Math.cos(f) * d, b.y + Math.sin(f) * d, .3, .35, ICE); }
    [[-3.2, .4, 2.6], [0, -.6, 3.5], [3.3, .5, 2.7], [1.2, 1.2, 2.5]].forEach(([x, y, r]) => big(b.x + x, b.y + y, 15.5, r, r, r * .7, [.62, .68, .80], 0, 0, .1));
  }
  const DRAW = { jeep, kart, ball, bowl: ball, snow: ball, puck, cloud };

  /* ---------- what stands on it ---------- */
  function posts(t) {
    N.posts.forEach(([x, y, r, quiet], i) => {
      mark(x + .8, y + 1.1, r * 1.5, 0, NIGHT, .42, 0);
      if (quiet) { if (M.dry) { rod(x, y, 2.6, r * .92, r * .92, 3.4, 0, [.55, .92, .55], 1); rod(x, y, .5, r, r, .8, 0, GRAY); rod(x, y, 6.2, r, r, .7, 0, GRAY); for (let k = 0; k < 3; k++) small(x + Math.sin(k * 2.2 + i) * r * .7, y + r * .75, 1.2 + ((t * .9 + k * .33) % 1) * 4, .38, [.85, 1, .7]); } else { rod(x, y, 1.6, r, r, 1.8, 0, STEEL, 1); big(x, y, 3.8, r * .5, r * .5, 1.4, WHITE); } return; }
      const hit = sim.P.some((p) => !(p.dead > 0) && Math.hypot(p.x - x, p.y - y) < p.r + r + 1.6), k = hit ? 1.14 : 1, col = GAY[i % GAY.length]; mark(x, y, r * 1.28 * k, .12, WHITE, .9, 1); rod(x, y, 1.1, r * .82, r * .82, 1.5, 0, WHITE); big(x, y, 2.9, r * k, r * k, 1.25, col); big(x, y, 3.7, r * .55 * k, r * .55 * k, .85, hit ? GOLD : WHITE);
    });
  }
  function arms(t) { sim.now().arms.forEach(([x, y, l, w, a], i) => { const c = Math.cos(a), s = Math.sin(a); for (let k = -l + 3; k < l; k += 4.5) mark(x + c * k + 1, y + s * k + 1.4, w * 2.3, 0, NIGHT, .30, 0); rod(x, y, 2.1, l, w, 1.5, a, [.93, .72, .28], .9); rod(x, y, 3.5, l * .92, w * .34, .35, a, [1, .92, .66]); rod(x, y, 2.4, w * 1.9, w * 1.9, 2.1, a, [.55, .36, .16]); big(x, y, 4.6, w * 1.1, w * 1.1, 1, GOLD); }); }
  // A gate has a warm band on top, so nobody takes it for a wall.
  function gates(t) { sim.now().movers.slice(N.slides.length).forEach(([x, y, w, h, z]) => { if (z < -3.6) return; const long = h > w; rod(x + w / 2, y + h / 2, z + 4.1, (long ? w : h) * .34, (long ? h : w) * .42, .3, long ? 0 : Math.PI / 2, GOLD); for (let k = -1; k <= 1; k++) rod(x + w / 2 + (long ? 0 : k * w * .3), y + h / 2 + (long ? k * h * .3 : 0), z + 4.4, .8, .8, .5, 0, [.72, .30, .24]); }); }
  function doors(t) { N.doors.forEach(([a, b, c, d], i) => [[a, b], [c, d]].forEach(([x, y]) => { const col = [[.55, .35, 1], [.15, .85, .75]][i % 2]; mark(x, y, DOOR + 1.9, .5, [.06, .03, .2], .95, 3); mark(x, y, DOOR + 2.1, .15, col, 1, 1); mark(x, y, DOOR + .8, .22, col, .95, 2); for (let k = 0; k < 5; k++) { const f = t * 2.2 + k * TAU / 5, r = (DOOR + 1.2) * (1 - ((t * .5 + k * .2) % 1)); small(x + Math.cos(f) * r, y + Math.sin(f) * r, .8, .34, WHITE); } for (let k = 0; k < 8; k++) { const f = k / 8 * TAU; small(x + Math.cos(f) * (DOOR + 2), y + Math.sin(f) * (DOOR + 2), .7, .62, col); } })); }
  function pads(t) { N.pads.forEach(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, up = still(Math.abs(Math.sin(t * 4)) * .5); mark(a, b, PAD + 1.4, .5, NIGHT, .5, 3); big(a, b, .5 + up, PAD + .7, PAD + .7, .8, GOLD); big(a, b, 1.15 + up, PAD * .55, PAD * .55, .5, WHITE); mark(c, d, PAD + 1.2, .14, GOLD, .7, 2); for (let k = 0; k < 6; k++) { const q = ((k + t * 1.6) % 6) / 6, z = Math.sin(q * Math.PI) * l / 40 * 9; small(a + u * l * q, b + v * l * q, 1.4 + z, .42, GOLD); } }); }
  function founts(t) { N.founts.forEach(([x, y, r, every, when]) => { const k = ((sim.clock() / every + when) % 1), soon = clamp((k - .72) / .28, 0, 1), c = [0, 0]; for (let b = -3; b <= 3; b += 3) for (let a = -3; a <= 3; a += 3) { const o = sim.under(x + a, y + b); if (o >= 0) c[o]++; } const col = c[0] > c[1] ? C[0] : c[1] > c[0] ? C[1] : [.75, .92, 1]; mark(x, y, r, .045, WHITE, .75, 2); mark(x, y, 5.2, .5, STEEL, .95, 1); mark(x, y, 5.4, .12, WHITE, 1, 1); big(x, y, .5, 1.7, 1.7, 1.2, WHITE); big(x, y, 1.6 + soon * 1.6, 1 + soon * 1.5, 1 + soon * 1.5, 1.1 + soon * 1.4, col); const n = calm ? 3 : 7; for (let i = 0; i < n; i++) { const f = i / n * TAU + t * .4, q = (t * 1.3 + i * .31) % 1, d = 3.6 * q; small(x + Math.cos(f) * d, y + Math.sin(f) * d, 2 + Math.sin(q * Math.PI) * (2.4 + soon * 3.4), .46, col); } }); }
  function blows(t) { sim.now().blows.forEach((b) => { mark(b.x, b.y, 4.6, .5, [.35, .22, .14], .9, 3); mark(b.x, b.y, 3.5, .5, [.18, .62, .66], 1, 3); mark(b.x, b.y, b.r, .04 + b.soon * .05, b.soon || b.on ? [1, .75, .2] : WHITE, b.soon || b.on ? 1 : .45, 2); const n = b.on ? 12 : b.soon ? 7 : 2; for (let i = 0; i < n; i++) { const f = i * 2.4 + t, d = b.on ? 1.6 + b.on * 4 : 2.6 * ((i * .37 + t * .3) % 1); big(b.x + Math.cos(f) * d, b.y + Math.sin(f) * d, b.on ? 1 + i * 1.6 * Math.sin(b.on * Math.PI) : .5 + Math.abs(Math.sin(t * 6 + i)) * b.soon * 1.6, b.on ? 1.9 : .5 + b.soon * .7, b.on ? 1.9 : .5 + b.soon * .7, b.on ? 1.7 : .6 + b.soon * .5, ICE); } }); }
  function pulls(t) { N.pulls.forEach(([x, y, r, , way]) => { const n = calm ? 10 : 34; for (let i = 0; i < n; i++) { const q = (i / n * 3 + t * .16) % 1, d = r * (1 - q * .82), f = i * 2.399 + Math.sign(way) * (t * .5 + q * 4.2), a = f + Math.sign(way) * 1.75; rod(x + Math.cos(f) * d, y + Math.sin(f) * d, .22, 2.6 * (1 - q * .5), .30, .14, a, WHITE, 0); } }); }
  function wind(t, dt) {
    const [a, b] = sim.now().wind, n = Math.hypot(a, b); if (n < 1) { drops = drops.filter((d) => (d.age += dt * 3) < 1); } else if (!calm || drops.length < 6) while (drops.length < (calm ? 6 : 34)) drops.push({ x: Math.random() * W, y: Math.random() * H, z: 1.5 + Math.random() * 6, age: Math.random() * .4, a: Math.atan2(b, a) });
    drops = drops.filter((d) => (d.age += dt * .9) < 1); drops.forEach((d) => { d.x += Math.cos(d.a) * 46 * dt; d.y += Math.sin(d.a) * 46 * dt; const k = Math.sin(d.age * Math.PI); rod(d.x, d.y, d.z, 4.2 * k + .1, .16, .10, d.a, WHITE, 0); });
  }

  /* ---------- a tower in the middle, for the lighthouse ---------- */
  function tower(t) { const x = W / 2, y = H / 2, n = sim.clock() * .9, on = N.dark(sim.clock()); [[4.6, 3.2, 5], [4, 3, 8.4], [3.5, 3, 11.8]].forEach(([r, h, z], i) => rod(x, y, z, r * .8, r * .8, h * .62, 0, i % 2 ? [.86, .24, .26] : WHITE)); big(x, y, 14.8, 2.2, 2.2, 1.9, on > .1 ? [1, .95, .6] : [.9, .9, .8]); big(x, y, 16.7, 2.7, 2.7, 1, [.86, .24, .26]); if (on > .1) [0, Math.PI].forEach((o) => rod(x + Math.cos(n + o) * 5, y + Math.sin(n + o) * 5, 14.8, 4.5, .7, .5, n + o, [1, .95, .6], 0)); }

  function draw(t, dt) {
    posts(t); gates(t); arms(t); doors(t); pads(t); founts(t); blows(t); pulls(t); if (M.wind) wind(t, dt); if (M.dark) tower(t);
    sim.now().bodies.forEach((b) => DRAW[b.k](b, t));
    // Before a jeepney comes: the end of the street it comes from lights up.
    if (M.jeeps) { const soon = N.bodies(sim.clock() + 1.1), here = sim.now().bodies; soon.forEach((b) => { if (b.k !== 'jeep' || here.some((h) => h.i === b.i && h.y > 0 && h.y < H)) return; const y = b.a > 0 ? 4 : H - 4, on = Math.sin(t * 16) > 0; mark(b.x, y, 4.6, .2, on ? [1, .3, .2] : GOLD, 1, 1); mark(b.x, y, 2, .5, on ? [1, .3, .2] : GOLD, 1, 3); }); }
    if (M.lanes) N.bodies(sim.clock() + .9).forEach((b) => { if (b.k === 'bowl' && Math.abs(b.x - W / 2) < 9) mark(W / 2 + (b.a ? -5 : 5), b.y, 4.8, .14, Math.sin(t * 16) > 0 ? [1, .3, .2] : GOLD, 1, 2); });
  }

  /* ---------- special ground, for the floor's shader ---------- */
  const KIND = { ice: 1, mud: 2, zap: 3 };
  const fixed = [...N.zones.map(([k, x, y, w, h]) => [x, y, w, h, KIND[k], 0]), ...(M.jeeps ? N.jeepX.map((x) => [x - 6, 0, 12, H, 7, 0]) : []), ...(M.karts ? [[M.karts[0] - M.karts[2], M.karts[1] - M.karts[3], M.karts[2] * 2, M.karts[3] * 2, 8, 0]] : []), ...N.gates.map(([x, y, w, h]) => [x, y, w, h, 4, 0])];
  const zones = () => [...fixed, ...sim.now().traps.map(([x, y, w, h, , warn]) => [x, y, w, h, 5, warn]), ...N.discs.map(([x, y, r, w]) => [x - r, y - r, r * 2, r * 2, 6, (sim.clock() * w) % TAU])];
  // An open trapdoor is a hole that opens from its middle.
  const holes = () => sim.now().traps.filter((g) => g[4] > .03).map(([x, y, w, h, k]) => (w > h ? [x, y + h / 2 * (1 - k), w, h * k] : [x + w / 2 * (1 - k), y, w * k, h]));

  /* ---------- what stands around the deck ---------- */
  // Seven on each long side: i counts them, s = which side, u = something different for each.
  function around(L, t) {
    const f = AROUND[L.around]; if (!f) return false; const g = (L.green || ['#ffffff']).map(rgb), glow = rgb(L.glow || '#FFD873'), low = -6;
    for (let i = 0; i < 14; i++) { const s = i % 2, u = ((i * 37) % 11) / 11 - .5, x = (i >> 1) * 27 - 1 + u * 6, y = s ? H + 14 : -14; f({ i, s, u, x, y, out: s ? 1 : -1, g, glow, low, t, n: i >> 1 }); } return true;
  }
  const AROUND = {
    gears: ({ x, y, i, g, t }) => { const a = still(t * .5) * (i % 2 ? 1 : -1), r = 5 + (i % 3), z = -3.5; big(x, y, z, r, r, 1, g[i % 2], 0, 0, .15); for (let k = 0; k < 7; k++) { const f = a + k / 7 * TAU; rod(x + Math.cos(f) * r, y + Math.sin(f) * r, z, 1.3, .9, .9, f, g[i % 2]); } big(x, y, z + .9, r * .4, r * .4, .7, WOOD, 0, 0, .15); },
    neon: ({ x, y, i, t }) => { const c = GAY[(i + Math.floor(t * 2)) % GAY.length]; rod(x, y, -1, 1.2, 1.2, 5, 0, DARK); big(x, y, 5.2, 2.6, 2.6, 2.6, c); big(x, y, 6.4, 1.2, 1.2, 1, WHITE); },
    buildings: ({ x, y, i, u, out, g, low }) => { const h = 4.5 + ((i * 5) % 4) * 1.1, w = 7 + u * 3; rod(x, y + out * 5, low + h, w, 5, h, 0, g[i % 3], .1); rod(x, y + out * 5, low + h * 2 + .3, w * .8, 4, .5, 0, g[(i + 1) % 3].map((v) => v * .5 + .42), 0); [-1, 0, 1].forEach((k) => rod(x + k * w * .5, y + out * (out < 0 ? 0 : 10) - 0, low + h * 1.2, w * .14, .3, h * .3, 0, [1, .92, .62], .3)); },
    planets: ({ x, y, i, u, out, g, t }) => { if (i % 3 === 2) { big(x, y, -3 + still(Math.sin(t + i)), 1.6 + u, 1.3, 1.2, GRAY, i, 0, .1); return; } const r = 3.4 + u * 2.4, z = -2 + still(Math.sin(t * .7 + i) * .8); big(x, y + out * 4, z, r, r, r, g[i % 2], 0, 0, .15); if (i % 2 && out < 0) big(x, y + out * 4, z, r * 1.75, r * 1.75, .22, [.95, .88, .7], 0, 0, .1); },
    towers: ({ x, y, i, out, g, low }) => { if (i % 3) { rod(x, y - out * 1, low + 2, 6, 1.2, 2.4, 0, g[0], .1); return; } rod(x, y, low + 5, 4, 4, 6, 0, g[0], .1); [-1, 1].forEach((k) => { rod(x + k * 2.9, y - 2.9, low + 11.4, .9, .9, .9, 0, g[0], .1); rod(x + k * 2.9, y + 2.9, low + 11.4, .9, .9, .9, 0, g[0], .1); }); rod(x, y, low + 14, .2, .2, 3.4, 0, WHITE); rod(x + 1.8, y, low + 16, 1.7, .15, .9, 0, g[1]); },
    trees: ({ x, y, i, u, g, low }) => { rod(x, y, low + 2, .9, .9, 2.6, 0, WOOD, .1); big(x, y, low + 6.6, 4.2 + u, 4.2 + u, 3.6, g[0], 0, 0, .12); big(x + 1.6, y - 1.2, low + 8.4, 2.8, 2.8, 2.4, g[1], 0, 0, .12); big(x + 7, y + 2, low + 1.4, 2.6, 2.6, 2, g[i % 2], 0, 0, .12); },
    pines: ({ x, y, g, low, u }) => { rod(x, y, low + 1.4, .8, .8, 1.6, 0, WOOD, .1); [[4.4, 3.4], [3.4, 5.8], [2.3, 8]].forEach(([r, z]) => { big(x, y, low + z, r + u, r + u, 1.7, g[0], 0, 0, .1); big(x, y, low + z + 1, r * .72, r * .72, .9, g[1], 0, 0, .1); }); },
    palms: ({ x, y, i, g, low, t }) => { for (let k = 0; k < 4; k++) rod(x + k * .35, y, low + 1.5 + k * 2.2, .55, .55, 1.4, 0, g[1], .1); for (let k = 0; k < 6; k++) { const f = k / 6 * TAU + i + still(Math.sin(t * 1.2 + i) * .08); big(x + 1.3 + Math.cos(f) * 2.7, y + Math.sin(f) * 2.7, low + 9.6 - (k % 2) * .5, 3, .85, .4, g[0], f, .7, .15); } big(x + 1.3, y, low + 9.3, .9, .9, .9, WOOD); },
    cactus: ({ x, y, i, g, low }) => { if (i % 4 === 1) { big(x, y, low + 1, 4.6, 3.4, 2.4, [.78, .52, .34], 0, 0, .1); return; } rod(x, y, low + 4, 1.3, 1.3, 4.4, 0, g[0], .15); rod(x + 2.4, y, low + 4.4, 1.7, .8, .8, 0, g[0], .15); rod(x + 3.8, y, low + 6, .8, .8, 1.9, 0, g[0], .15); rod(x - 2.2, y, low + 3, 1.5, .8, .8, 0, g[0], .15); rod(x - 3.4, y, low + 4.2, .8, .8, 1.6, 0, g[0], .15); small(x, y, low + 8.7, .8, [1, .5, .65]); },
    tanks: ({ x, y, i, g, low, t }) => { if (i % 2) { rod(x, y, low + 3.4, 3.2, 3.2, 3.8, 0, g[0], 1); rod(x, y, low + 7.4, 3.5, 3.5, .7, 0, GRAY); rod(x, y, low + .8, 3.5, 3.5, .8, 0, GRAY); } else for (let k = 0; k < 4; k++) { const q = (t * .35 + k * .25 + i * .1) % 1; big(x + Math.sin(k * 3 + i) * 5, y + Math.cos(k * 2 + i) * 3, low + q * 1.6, 1.5 * Math.sin(q * Math.PI) + .1, 1.5 * Math.sin(q * Math.PI) + .1, 1.1 * Math.sin(q * Math.PI) + .1, g[1]); } },
    flags: ({ x, i, s, g, t }) => { const y = s ? H + 3 : -3, [a, b] = sim.now().wind, on = Math.hypot(a, b), f = on > .5 ? Math.atan2(b, a) : .3; rod(x, y, 4, .28, .28, 4.4, 0, WHITE); for (let k = 0; k < 4; k++) { const d = 1 + k * 1.35, w = still(Math.sin(t * (4 + on) - k * .9) * .16 * k), h = 7 - (on > .5 ? 0 : k * .9); big(x + Math.cos(f + w) * d, y + Math.sin(f + w) * d, h, .95, .4, 1.15 - k * .17, k % 2 ? WHITE : g[i % 2], f + w); } },
    masts: ({ x, y, i, s, g, low, t }) => { if (i % 4 === 0) { const b = still(Math.sin(t + i) * .5); rod(x, y, low + 1 + b, 3, 2.2, 2, .3, g[1], .2); rod(x, y, low + 1 + b, 3.1, 2.3, .4, .3, DARK, .2); return; } if (i % 4 === 1) { big(x, y, low + .8 + still(Math.sin(t + i) * .5), 2.6, 2.6, 1, [1, .5, .25]); big(x, y, low + 1.5 + still(Math.sin(t + i) * .5), 1.3, 1.3, .9, DARK); return; } rod(x, s ? H + 2 : -2, 1.8, .5, .5, 1.6, 0, g[1], .2); rod(x + 13, s ? H + 2 : -2, 3, 13, .2, .2, 0, g[0], .2); },
    pins: ({ x, y, i, low }) => { [0, 5].forEach((k) => { big(x + k, y, low + 3, 1.6, 1.6, 2.9, WHITE); big(x + k, y, low + 6.8, 1, 1, 1.3, WHITE); rod(x + k, y, low + 5.6, .95, .95, .3, 0, [.9, .2, .22]); }); if (i % 3 === 0) big(x - 5, y, low + 2.6, 2.6, 2.6, 2.6, GAY[i % 6]); },
    balls: ({ x, y, i, u, low }) => { big(x, y, low + 3, 3, 3, 3, GAY[(i * 5) % 6]); big(x, y, low + 5.2, 1.3, 1.3, .9, WHITE); if (i % 4 === 0) rod(x + 12, y + u * 3, low + 1, 11, .5, .5, u * .4, [.86, .66, .4]); },
    speakers: ({ x, y, i, s, g, low, t }) => { const b = still(Math.abs(Math.sin(t * 4)) * .3), f = s ? -1 : 1; rod(x, y, low + 4.6, 3.6, 3, 5, 0, g[0]); [[2.6, 2.3], [6.8, 1.6]].forEach(([z, r]) => { big(x, y + f * 3, low + z, r + b, .7, r + b, GRAY); big(x, y + f * 3.6, low + z, r * .45, .5, r * .45, g[1]); }); if (i % 3 === 0) { const c = GAY[(i + Math.floor(t * 2)) % 6]; big(x + 9, y, 2 + b * 3, 2.1, 2.1, 2.1, c); } },
    planes: ({ x, y, i, out, low }) => { if (i % 4 < 2) { const a = out < 0 ? .35 : -.35, c = Math.cos(a), s = Math.sin(a), Y = y + out * 3, col = GAY[(i * 3) % 6]; big(x, Y, low + 3, 8, 1.7, 1.7, WHITE, a, .3); rod(x - c, Y - s, low + 2.7, 1.5, 7, .3, a, STEEL); rod(x - c * 7, Y - s * 7, low + 3.4, 1, 2.6, .25, a, STEEL); rod(x - c * 7, Y - s * 7, low + 5.2, 1, .3, 1.7, a, col); } else { rod(x, y, low + 1.2, 1.7, 1.1, .9, 0, GAY[i % 6]); rod(x + 4.4, y, low + 1.2, 1.7, 1.1, .9, 0, GAY[(i + 2) % 6]); } },
    gold: ({ x, y, i, glow, low, t }) => { if (i % 3 === 0) { rod(x, y, low + 1.8, 3.4, 2.3, 1.8, .2, WOOD, .3); big(x, y, low + 4, 3, 2, 1.4, glow); rod(x, y - 2.3, low + 2.4, .6, .3, .7, .2, glow); return; } big(x, y, low + .6, 5, 4, 2.4, glow); for (let k = 0; k < 4; k++) small(x + Math.sin(k * 2 + i) * 3.4, y + Math.cos(k * 3) * 2.4, low + 2.6, .7, [1, .92, .55]); if (i % 3 === 1) big(x + 7, y, low + 2, 1.4, 1.4, 2.4 + still(Math.sin(t * 2 + i) * .1), [.55, .85, 1]); },
    tires: ({ x, y, i, low, s }) => { [0, 5.6].forEach((k) => [0, 1, 2].forEach((q) => { big(x + k, y, low + 1 + q * 1.7, 2.6, 2.6, .95, q % 2 ? WHITE : DARK, 0, 0, .3); })); if (i % 4 === 0) { const Y = s ? H + 4 : -4; rod(x + 12, Y, 3, .3, .3, 4, 0, WHITE); for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) rod(x + 13.3 + a * 1.5, Y, 5.3 + b * 1.3, .75, .15, .65, 0, (a + b) % 2 ? WHITE : DARK, .1); } },
    crystals: ({ x, y, i, u, g, t }) => { const z = -4 + still(Math.sin(t + i) * .5); [[0, 0, 6.6, 1.9], [2.8, 1, 4.4, 1.5], [-2.6, .6, 3.8, 1.4]].forEach(([a, b, h, r], k) => { rod(x + a, y + b, z + h * .5, r, r, h * (1 + u * .3), .78 + a * .2, g[(i + k) % 2], 1); }); },
    coils: ({ x, y, i, g, low, t }) => { rod(x, y, low + 4, 1.1, 1.1, 4.6, 0, g[0]); [2.4, 4.4, 6.4].forEach((z) => big(x, y, low + z, 2.5, 2.5, .55, [.95, .72, .2])); const on = Math.sin(t * 3 + i * 1.9) > .3; big(x, y, low + 9.6, 1.9, 1.9, 1.9, on ? g[1] : STEEL); if (on && !calm) for (let k = 0; k < 3; k++) small(x + (Math.random() - .5) * 6, y + (Math.random() - .5) * 5, low + 9 + Math.random() * 4, .35, WHITE); }
  };
  return { draw, zones, holes, around };
}
