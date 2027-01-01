// The surprises in the middle of a round of Snatch. Three in every round, never the same one twice, and everybody hears about it a few seconds before.
// Which ones and when is drawn with the round (snatch-rules.js) and goes along in it as w: [[kind, second], …]. Everything here follows from that and the time in the round,
// so the big screen and every phone work it out for themselves. What it does to people is in snatch-sim.js, how it looks in snatch-view.js.
import { MAPS } from './snatch-maps.js';
import { makeField } from './snatch-field.js';
const W = 160, H = 80, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// say = the name, tip = what to do about it, s = how many seconds it lasts, sfx = its own sound (../sound/kits.js).
export const WILD = {
  rush: { say: 'Full speed!', tip: 'Everybody’s faster', s: 14, sfx: 'dashers' },
  giant: { say: 'Giants!', tip: 'Don’t get bumped', s: 15, sfx: 'stomp' },
  walk: { say: 'Runaway flags!', tip: 'Quick, catch them', s: 16, sfx: 'tiptoe' },
  herd: { say: 'Stampede!', tip: 'Out of the way', s: 11, sfx: 'hooves' },
  gold: { say: 'Double flags!', tip: 'Every flag home counts twice', s: 20, sfx: 'golden' }
};
const SOON = 3, AT = [20, 56, 92]; // seconds of warning, and about when they come
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Where the carabaos can run from one side of the field to the other: columns with nothing in them, the same for both teams.
const LANES = {}; export function lanes(map) {
  if (LANES[map]) return LANES[map]; const n = makeField(MAPS[map] || MAPS.school), r = 4.4, free = (x) => ![...n.walls, ...n.pools, ...n.gates, ...n.slides, ...n.deadly.map((z) => z.slice(1))].some((b) => x > b[0] - r && x < b[0] + b[2] + r) && !n.posts.some((p) => Math.abs(p[0] - x) < p[2] + r) && !n.arms.some((a) => Math.abs(a[0] - x) < a[2] / 2 + r) && !n.holes.some((h) => Math.abs(h[1] - x) < h[5] + r + 3), L = [];
  for (let x = 30; x < W / 2 - 5; x += 3) if (free(x) && (!L.length || x - L[L.length - 1] >= 12)) L.push(x); return (LANES[map] = L.length > 3 ? [L[0], L[L.length >> 1], L[L.length - 1]] : L);
}
export function drawWild(map) { const L = mix(Object.keys(WILD).filter((k) => k !== 'herd' || lanes(map).length > 1)); return AT.map((t, i) => [L[i], t + Math.floor(Math.random() * 7)]); }

// What a surprise sounds like: on its way, and when it starts.
export const wildSound = (w) => (w.wait > 0 ? 'headsup' : WILD[w.k].sfx);
// The same line on every screen: its name, and how long until it starts or what to do about it.
export const wildLine = (w) => (w ? `<b>${WILD[w.k].say}</b> ${w.wait > 0 ? `in ${Math.ceil(w.wait)}` : WILD[w.k].tip}` : '');
export function makeWild(list, map) {
  const L = (list || []).filter((w) => WILD[w[0]]), HERD = L.some((w) => w[0] === 'herd') ? lanes(map).flatMap((x, i) => [[x, i % 2 ? -1 : 1, i * .7], [W - x, i % 2 ? 1 : -1, i * .7]]) : [];
  // What's going on, or about to: { k, i (which one), wait (seconds until it starts), left (1 at the start, 0 at the end) }.
  const now = (t) => { const i = L.findIndex(([k, at]) => t >= at - SOON && t < at + WILD[k].s); return i < 0 ? null : { k: L[i][0], i, wait: Math.max(0, L[i][1] - t), left: clamp(1 - (t - L[i][1]) / WILD[L[i][0]].s, 0, 1) }; };
  const on = (k, t) => L.some((w) => w[0] === k && t >= w[1] && t < w[1] + WILD[k].s), since = (k, t) => { const w = L.find((q) => q[0] === k && t >= q[1] && t < q[1] + WILD[k].s); return w ? t - w[1] : -1; };
  // Flags with legs: a round trip over their own half, or up and down the line for the one in the middle. How far from their place they are.
  const stroll = (f, t, one) => { const s = since('walk', t); if (s < 0) return null; const u = s / WILD.walk.s, k = (1 - Math.cos(u * TAU)) / 2; return one ? [Math.sin(u * TAU * 2) * 13, Math.sin(u * TAU * 1.5) * 27 * Math.min(1, (1 - u) * 5)] : [(f.team ? -1 : 1) * k * 42, (f.team ? -1 : 1) * Math.sin(u * TAU * 2) * 24]; };
  // The carabaos: three waves, each on its own column.
  const herd = (t) => { const s = since('herd', t); if (s < 0) return []; const B = []; HERD.forEach(([x, d, late], i) => { for (let w = 0; w < 3; w++) { const g = s - late - w * 3.2, y = -16 + g * 46; if (g > 0 && y < H + 16) B.push({ k: 'buff', i: i * 3 + w, x: x + Math.sin(g * 5 + i) * 1.2, y: d > 0 ? y : H - y, a: d * Math.PI / 2, r: 4.4, fast: 1, does: 'ram' }); } }); return B; };
  // Where they're about to run, for the ground: [x, which way].
  const paths = (t) => { const w = now(t); return w && w.k === 'herd' && w.left > .2 ? HERD : []; };
  return { now, on, stroll, herd, paths, list: L };
}
