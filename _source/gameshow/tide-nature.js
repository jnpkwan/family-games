// What Tide's places do by themselves: walls that slide, gates, jeepneys, wind, rivers. Everything here follows from the map and the time in the round,
// so the big screen and every phone work it out for themselves and nobody has to send it. tide-sim.js says what it does to people, tide-view.js how it looks.
import { W, H, mapOf } from './tide-rules.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, part = (t, s, at = 0) => (((t / s + at) % 1) + 1) % 1;
// The other half of the map: the same, turned around.
const twin = (L, turned) => (L || []).flatMap((r) => [r, turned(r)]).filter((r, i, A) => A.findIndex((q) => q.join() === r.join()) === i), box = ([x, y, w, h, ...r]) => [W - x - w, H - y - h, w, h, ...r], dot = ([x, y, ...r]) => [W - x, H - y, ...r];
// Back and forth between two sides, like a ball on a table.
const between = (x, lo, hi) => { const n = hi - lo, k = (((x - lo) % (2 * n)) + 2 * n) % (2 * n); return lo + (k < n ? k : 2 * n - k); };
const JEEP = { speed: 40, long: 9.5, wide: 4.6 }, LANE = { speed: 33, r: 4.6 }, KART = { long: 4.2, wide: 2.6 };

export function makeNature(map) {
  const M = typeof map === 'object' ? map : mapOf(map), walls = twin(M.walls, box), pools = twin(M.pools, box), slides = twin(M.movers, (r) => [...box(r).slice(0, 4), -r[4], -r[5], r[6]]), gates = twin(M.gates, box), traps = twin(M.traps, box), arms = twin(M.arms, dot), posts = twin(M.posts, dot);
  const belts = twin(M.belts, (r) => [...box(r).slice(0, 4), -r[4], -r[5], ...r.slice(6)]), zones = twin(M.zones, ([k, ...r]) => [k, ...box(r)]), jeeps = twin(M.jeeps, ([x, d, ...r]) => [W - x, -d, ...r]), lanes = twin(M.lanes, ([x, y, d, ...r]) => [W - x, H - y, -d, ...r]), balls = twin(M.balls, ([k, x, y, vx, vy, r]) => [k, W - x, H - y, -vx, -vy, r]);
  const doors = twin(M.doors, ([a, b, c, d]) => [W - a, H - b, W - c, H - d]), pads = twin(M.pads, ([a, b, c, d]) => [W - a, H - b, W - c, H - d]), founts = twin(M.founts, dot), blows = twin(M.blows, dot), pulls = twin(M.pulls, dot), discs = twin(M.discs, dot);
  const how = M.how || 'sides', far = M.flood || 0;
  // How far in the water is. The sea comes every 22 seconds and stays for a few.
  const flood = (t) => {
    if (!far || t < 10) return 0; if (how === 'rise') return far * clamp((t - 10) / 66, 0, 1);
    const u = (t - 10) % 22, k = u < 1.8 ? u / 1.8 : u < 5 ? 1 : u < 7.4 ? 1 - (u - 5) / 2.4 : 0; return far * smooth(k);
  };
  // Sliding walls, and gates that sink into the floor: [x, y, w, h, how deep it is]. A gate counts as gone once it's halfway down.
  const gateAt = (g, t) => { const k = part(t, g[4], g[5]) * g[4], shut = g[4] * .54; return k < 1 ? -4.4 * (1 - smooth(k)) : k < shut ? 0 : k < shut + 1 ? -4.4 * smooth(k - shut) : -4.4; };
  const movers = (t) => [...slides.map(([x, y, w, h, ax, ay, s]) => { const k = Math.sin(t / s * TAU); return [x + ax * k, y + ay * k, w, h, 0]; }), ...gates.map((g) => [g[0], g[1], g[2], g[3], gateAt(g, t)])];
  // Floors that open: how far (0-1), and how soon (warn, 0-1).
  const trapsAt = (t) => traps.map((g) => { const k = part(t, g[4], g[5]) * g[4], o = g[4] - 3.6; return [g[0], g[1], g[2], g[3], k > o ? Math.min(smooth((k - o) / .35), smooth((g[4] - k) / .5)) : 0, k > o - 1.9 && k <= o ? (k - o + 1.9) / 1.9 : 0]; });
  // Things that drive, roll or float. a = which way, l and w = half as long and wide, r = for round ones. does: 'splat', 'push', or nothing. wash = the paint under it goes.
  const bodies = (t) => {
    const L = [];
    jeeps.forEach(([x, d, every, at], i) => { const y0 = -34, k = part(t, every, at) * every * JEEP.speed, y = d > 0 ? y0 + k : H - y0 - k; if (t > 3 && k < H - 2 * y0) L.push({ k: 'jeep', i, x, y, a: d * Math.PI / 2, l: JEEP.long, w: JEEP.wide, does: 'splat' }); });
    lanes.forEach(([x, y, d, every, at], i) => { const k = part(t, every, at) * every, go = k * LANE.speed; if (t > 3 && go < W / 2 + 14) L.push({ k: 'bowl', i, x: x + d * go, y, z: k < .4 ? -6 * (1 - k / .4) : 0, a: d > 0 ? 0 : Math.PI, r: LANE.r, turn: go / LANE.r * d, does: 'splat' }); });
    balls.forEach(([k, x, y, vx, vy, r], i) => { const e = k === 'cloud' ? 0 : r; L.push({ k, i, x: between(x + vx * t, e, W - e), y: between(y + vy * t, e, H - e), a: Math.atan2(vy, vx), r, turn: t * Math.hypot(vx, vy) / r, does: k === 'cloud' ? '' : 'push', wash: k === 'cloud' || k === 'snow' }); });
    if (M.karts) { const [x, y, rx, ry, s, n] = M.karts; for (let i = 0; i < n; i++) { const f = (t / s + i / n) * TAU; L.push({ k: 'kart', i, x: x + Math.cos(f) * rx, y: y + Math.sin(f) * ry, a: Math.atan2(Math.cos(f) * ry, -Math.sin(f) * rx), l: KART.long, w: KART.wide, does: 'push' }); } }
    return L;
  };
  // The wind blows one way for a while, dies down, and comes from the next side.
  const wind = (t) => { if (!M.wind || t < 4) return [0, 0]; const [n, s] = M.wind, i = Math.floor((t - 4) / s), k = part(t - 4, s), g = n * Math.min(smooth(k * s / 1.5), smooth((1 - k) * s / 1.5)), a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][i % 4]; return [Math.round(Math.cos(a)) * g, Math.round(Math.sin(a)) * g]; };
  // Geysers: soon = it's bubbling (0-1), on = it blows.
  const blowsAt = (t) => blows.map(([x, y, r, s, at]) => { const k = part(t, s, at) * s; return { x, y, r, soon: k > s - 2.4 && k < s - .5 ? (k - s + 2.4) / 1.9 : 0, on: t > 3 && k >= s - .5 ? (k - s + .5) / .5 : 0 }; });
  const dark = (t) => { if (!M.dark) return 0; const [s, n] = M.dark, k = t % s; return k < s - n ? 0 : Math.min(smooth((k - s + n) / .8), smooth((s - k) / .8)); };
  const beltsAt = (t) => belts.map((b) => { if (!b[6]) return b; const k = clamp(Math.sin(t / b[6] * TAU) * 5, -1, 1); return [b[0], b[1], b[2], b[3], b[4] * k, b[5] * k]; });
  // Which burst of a fountain this is, or -1. It bursts once for every number.
  const burst = (f, t) => { const n = Math.floor(t / f[3] + f[4]); return n > 0 && t > 4 && part(t, f[3], f[4]) * f[3] < .6 ? n : -1; };
  // What's worth saying out loud, a little before it happens. id changes with every new one.
  const cue = (t) => {
    if (far && how === 'rise') return t > 8 ? { id: 'r', say: 'The water is rising!' } : null;
    if (far) { const n = Math.floor((t - 10 + 3) / 22); return t > 7 ? { id: n, say: how === 'middle' ? 'The river is coming!' : 'The sea is coming in!' } : null; }
    if (M.wind) return t > 4 ? { id: Math.floor((t - 4) / M.wind[1]), say: t < 4 + M.wind[1] ? 'Here comes the wind!' : 'The wind turns!' } : null;
    if (M.dark) { const n = Math.floor((t + M.dark[1] + .4) / M.dark[0]); return n > 0 ? { id: n, say: 'Lights out!' } : null; }
    if (belts.some((b) => b[6])) { const n = Math.floor(t / belts[0][6] * 2); return n > 0 ? { id: n, say: 'The walkways turn around!' } : null; } return null;
  };
  return { M, walls, pools, slides, gates, traps, arms, posts, belts, zones, doors, pads, founts, pulls, discs, how, flood, movers, trapsAt, bodies, wind, blowsAt, dark, beltsAt, burst, cue, turn: (a, t) => t / a[4] * TAU, jeepX: jeeps.map((j) => j[0]) };
}
