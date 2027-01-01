// What the places of Snatch do by themselves. Most of it comes from tide-nature.js, the same as in Tide. This adds what only the wild places of Snatch have:
// lava, gaps, falling rocks, a T. rex, cyclones, a UFO, avalanches, black holes, quicksand, a sandworm, and animals. snatch-maps.js says how they're written down.
// Everything here follows from the place and the time in the round, so the big screen and every phone work it out for themselves and nobody has to send it.
// What it does to people is in snatch-sim.js, how it looks in snatch-wild.js.
import { makeNature } from './tide-nature.js';
const W = 160, H = 80, TAU = Math.PI * 2, part = (t, s, at = 0) => (((t / s + at) % 1) + 1) % 1, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const DEADLY = ['lava', 'gap', 'falls'];
const RAM = ['boo', 'jelly'], RIDES = { lion: { l: 5, w: 2.6 } };
// The same number on every device: whole numbers only, because a sine isn't exactly the same everywhere.
const pick = (a, b) => { let n = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const RAIN = { soon: 2.1, on: .4 }, LIFT = { cyc: { pull: 16, core: 4 }, ufo: { pull: 0, core: 5.4 } }, SWEEP = { soon: 3, speed: 31, deep: 17, start: -6 };
const STEP = { s: .85, far: 13.5, r: 6.4 };
// The same thing on the other half, turned around. One that lies in the middle stays one.
const both = (L, turned) => (L || []).flatMap((r) => [r, turned(r)]).filter((r, i, A) => A.findIndex((q) => q.join() === r.join()) === i);

export function makeField(M) {
  const n = makeNature(M), deadly = n.zones.filter((z) => DEADLY.includes(z[0])), holes = both(M.holes, ([k, x, y, ...r]) => [k, W - x, H - y, ...r]);
  const fatal = (x, y) => { const z = deadly.find((q) => x > q[1] && x < q[1] + q[3] && y > q[2] && y < q[2] + q[4]); return z ? z[0] : ''; };
  // Where something may come down: not in a wall, and not on a flag that stands at home.
  const spots = []; if (M.rain) for (let x = 24; x < W / 2; x += 4) for (let y = 8; y < H - 4; y += 4) if (Math.hypot(x - 15, y - H / 2) > 20 && ![...n.walls, ...n.pools].some((b) => x > b[0] - 2 && x < b[0] + b[2] + 2 && y > b[1] - 2 && y < b[1] + b[3] + 2)) spots.push([x, y]);
  // What's about to land: soon = how close (0-1), on = it's down (0-1). { k, x, y, r, id }. A new id for every one.
  function drops(t) {
    const L = [];
    if (M.rain && t > 4) { const [k, r, every, many] = M.rain, all = RAIN.soon + RAIN.on; for (let j = 0; j < many; j++) { const u = (t - 4) / every + j / many, i = Math.floor(u), g = (u - i) * every; if (g > all) continue; const [x, y] = spots[Math.floor(pick(i, j) * spots.length)]; [[x, y], [W - x, H - y]].forEach(([a, b], q) => L.push({ k, x: a, y: b, r, id: i * 40 + j * 2 + q, soon: Math.min(1, g / RAIN.soon), on: g > RAIN.soon ? (g - RAIN.soon) / RAIN.on : 0 })); } }
    // One foot after the other, from one side to the other. The other T. rex comes back the other way.
    (M.feet || []).forEach(([y, every, at], f) => { const g = part(t - 4, every, at) * every; if (t < 4) return; for (let i = 0; i < 13; i++) { const q = g - i * STEP.s; if (q < 0 || q > 2.2) continue; const x = -2 + i * STEP.far, b = y + (i % 2 ? 6 : -6), soon = Math.min(1, q / 1.5), on = q > 1.5 ? (q - 1.5) / .7 : 0; [[x, b, 1], [W - x, H - b, -1]].forEach(([a, c, d], k) => L.push({ k: 'foot', x: a, y: c, r: STEP.r, d, side: i % 2, id: 1000 * (Math.floor((t - 4) / every + (at || 0)) + 1) + f * 100 + i * 2 + k, soon, on })); } });
    return L;
  }
  // Cyclones and a UFO: where they are now.
  const lifts = (t) => (M.lifts || []).flatMap(([k, x, y, rx, ry, s, at], i) => { const f = (t / s + (at || 0)) * TAU, a = x + Math.cos(f) * rx, b = y + Math.sin(f) * ry; return [[a, b], [W - a, H - b]].map(([u, v], j) => Object.assign({ k, x: u, y: v, i: i * 2 + j }, LIFT[k])); });
  // Where it puts you down. It changes every second and a half.
  const aim = (i, t) => pick(Math.floor(t / 1.5), i + 50) * TAU;
  // An avalanche, from one long side to the other, and the next one comes back: y = its front, d = which way, soon = it's on its way (0-1).
  const sweep = (t) => { if (!M.sweep || t < 6) return null; const u = (t - 6) % M.sweep, i = Math.floor((t - 6) / M.sweep), d = i % 2 ? -1 : 1; if (u < SWEEP.soon) return { d, i, soon: u / SWEEP.soon, on: false, y: d > 0 ? -20 : H + 20 }; const y = SWEEP.start + (u - SWEEP.soon) * SWEEP.speed; return y > H + SWEEP.deep + 4 ? null : { d, i, soon: 1, on: true, y: d > 0 ? y : H - y }; };
  const swept = (q, x, y) => { const k = (q.y - y) * q.d; return q.on && k > -2 && k < SWEEP.deep; };
  function bodies(t) {
    const L = n.bodies(t).map((b) => (b.k === 'jeep' && M.ride ? Object.assign(b, RIDES[M.ride], { k: M.ride }) : RAM.includes(b.k) ? Object.assign(b, { does: 'ram' }) : b));
    (M.worms || []).forEach(([x, y, rx, ry, s], i) => { const f = t / s * TAU, k = part(t, 4.6, i * .5) * 4.6, up = t > 3 && k < 1.5 ? Math.sin(k / 1.5 * Math.PI) : 0; [[0, 1], [1, -1]].forEach(([j, d]) => L.push({ k: 'worm', i: i * 2 + j, x: W / 2 + d * (x - W / 2 + Math.cos(f) * rx), y: H / 2 + d * (y - H / 2 + Math.sin(f) * ry), a: Math.atan2(Math.cos(f) * ry * d, -Math.sin(f) * rx * d), r: 4.6, up, warn: k > 3.6 ? k - 3.6 : 0, does: up > .25 ? 'ram' : '' })); });
    return L;
  }
  // Which way the lion is about to run, and how soon: [x, which way, 0-1].
  const runs = (t) => (!M.ride ? [] : both(M.jeeps, ([x, d, ...r]) => [W - x, -d, ...r]).flatMap(([x, d, every, at]) => { const left = every - part(t, every, at) * every; return t > 1 && left < 1.8 ? [[x, d, 1 - left / 1.8]] : []; }));
  function cue(t) {
    if (M.sweep) { const q = sweep(t); return q ? { id: q.i, say: 'Avalanche! Get behind a rock' } : null; }
    if (M.feet) { const k = Math.floor((t - 4) / M.feet[0][1]); return t > 4 ? { id: k, say: 'T. rex! Watch the shadows' } : null; }
    const q = n.cue(t); return q && M.wind && M.deck ? { id: q.id, say: q.id ? 'The ship tips the other way!' : 'The ship tips over!' } : q;
  }
  // A ship rolls from side to side, never toward somebody's flag: the team it tipped toward first would have it easier.
  const roll = (t) => { const [x, y] = n.wind(t), k = Math.floor((t - 4) / M.wind[1]) % 2; return [0, Math.hypot(x, y) * (k ? -1 : 1)]; };
  return Object.assign({}, n, { wind: M.deck ? roll : n.wind, deadly, fatal, holes, drops, lifts, aim, sweep, swept, runs, bodies, cue, light: !!M.light });
}
