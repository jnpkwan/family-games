// Differ: which two pictures a round shows, what differs in them, and what it pays. The places themselves are in differ-fiesta.js, differ-places.js and differ-more.js.
// Everybody gets the same two pictures. They follow from the round's number, so only that number is ever sent.
import { FIESTA } from './differ-fiesta.js';
import { PLACES } from './differ-places.js';
import { MORE } from './differ-more.js';
import { TOWN } from './differ-town.js';
import { DAYS } from './differ-days.js';
import { AWAY } from './differ-away.js';
import { WORK } from './differ-work.js';
import { WILD } from './differ-wild.js';
import { SIZES } from './differ-sizes.js';
import { keep, leastSeen } from './seen.js';
export const SCENES = [FIESTA, ...[...PLACES, ...MORE, ...TOWN, ...DAYS, ...AWAY, ...WORK, ...WILD].map((s) => Object.assign(s, { spots: SIZES[s.key] }))];
export const EIGHT = 8, W = 600, H = 400;
const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (t) => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const mix = (L, r = Math.random) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- the two pictures ---------- */
let made = 0;
// One side of a scene. on = the ids that are changed on this side.
export function side(scene, seed, on, m, name, spots) {
  const pick = (id, L) => L[hash(`${seed}${id}`) % L.length];
  const o = { m, id: name, v: (id) => on.has(id), t: (id, ...L) => pick(id, L), c: (id, ...P) => { const two = pick(id, P), i = hash(`${seed}${id}?`) % 2; return two[on.has(id) ? 1 - i : i]; } };
  // The packed scenes: how to dress the street, and where each thing ended up.
  o.probe = !!spots; o.r = (k, n) => Math.floor(rng(hash(`${seed}${k}`))() * n); o.s = (id, ...where) => { if (spots) spots[id] = where; return on.has(id); }; o.fix = (id, ...where) => { if (spots) spots[id].splice(0, 4, ...where); };
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${scene.draw(o)}</svg>`;
}
// How far a point lies outside a spot, or how much room there is between two of them. 0 = it's in it.
const outside = (s, x, y) => Math.hypot(Math.max(0, Math.abs(s[0] - x) - s[2]), Math.max(0, Math.abs(s[1] - y) - s[3]));
const room = (a, b) => Math.hypot(Math.max(0, Math.abs(a[0] - b[0]) - a[2] - b[2]), Math.max(0, Math.abs(a[1] - b[1]) - a[3] - b[3]));
// Eight with room between them, so a tap can only mean one of them.
// In a packed scene, on medium: one that catches the eye, three that take a look, and four that hide among others just like them. Never three of a kind, except on easy, where there's less to choose from.
const MIXES = { easy: [0, 4, 3, 1], medium: [0, 1, 3, 4], hard: [0, 0, 2, 6] }, kind = (id) => id.replace(/[\d_]+$/, '');
export function choose(scene, seed, spots = scene.spots, lv = 'medium') {
  const MIX = MIXES[lv] || MIXES.medium, same = lv === 'easy' ? 3 : 2, r = rng(seed ^ 0x51ED), all = Object.keys(spots), level = (id) => spots[id][5];
  for (let gap = 26; gap >= 0; gap -= 4) for (let n = 0; n < 30; n++) {
    const got = [], of = [0, 0, 0, 0]; mix(all, r).forEach((id) => { const v = level(id); if (of[v] < MIX[v] && got.filter((x) => kind(x) === kind(id)).length < same && got.every((x) => room(spots[x], spots[id]) >= gap)) { got.push(id); of[v]++; } });
    if (got.length === EIGHT) return got;
  }
  for (let gap = 30; gap >= 0; gap -= 6) for (let n = 0; n < 16; n++) {
    const got = []; mix(all, r).forEach((id) => { if (got.length < EIGHT && got.every((x) => room(spots[x], spots[id]) >= gap)) got.push(id); });
    if (got.length === EIGHT) return got;
  }
  return mix(all, r).slice(0, EIGHT);
}
// The round r is { s: which place, seed, lv: how hard }. Half the time the whole place is turned round, left to right. tw is this round's twist.
export function pairOf(r) {
  const scene = SCENES[r.s % SCENES.length], q = rng(r.seed), m = scene.moods[Math.floor(q() * scene.moods.length)], turn = q() < .5 && !!scene.flips, where = scene.spots || {}; if (!scene.spots) side(scene, r.seed, new Set(), m, 'x', where);
  const ids = choose(scene, r.seed, where, r.lv), right = new Set(mix(ids, q).slice(0, 3 + Math.floor(q() * 3)));
  const spots = ids.map((id) => { const [x, y, a, b, name, level] = where[id]; return { id, x: turn ? W - x : x, y, a, b, name, level }; }), on = [new Set(ids.filter((id) => !right.has(id))), right];
  const read = (g) => g.replace(/<text x="([-\d.]+)"/g, (all, x) => `<text transform="matrix(-1 0 0 1 ${2 * x} 0)" x="${x}"`); // words still read the right way round
  const draw = (set) => { const g = side(scene, r.seed, set, m, `d${made++}`); return turn ? read(g).replace(/^<svg([^>]*)>/, `<svg$1><g transform="translate(${W} 0) scale(-1 1)">`).replace(/<\/svg>$/, '</g></svg>') : g; };
  // For Shapeshifter: in which order things change, and one side after the first n of them have.
  const order = mix(ids.map((id, i) => i), rng(r.seed ^ 0x3A7F)), part = (k, n) => draw(new Set(order.slice(0, n).map((i) => ids[i]).filter((id) => on[k].has(id))));
  return { name: scene.name, seed: r.seed, spots, art: on.map(draw), order, part, sideOf: (i) => (right.has(ids[i]) ? 1 : 0) };
}
// Which one a tap at x, y means, or -1. A finger is wide, so close by counts too, and the nearest one wins. reach is how close, in the picture's own units.
export function hit(spots, x, y, reach = 16) {
  let best = -1, near = reach + 1; spots.forEach((s, i) => { const d = outside([s.x, s.y, s.a, s.b], x, y) + Math.hypot(s.x - x, s.y - y) / 1e4; if (d < near) { near = d; best = i; } }); return best;
}
// How the second picture lies in the two rounds that turn it, and where a tap on it really is.
export const LIES = { mirror: 'scaleX(-1)', upside: 'rotate(180deg)' };
export const untwist = (tw, x, y) => (tw === 'mirror' ? [W - x, y] : tw === 'upside' ? [W - x, H - y] : [x, y]);
// Shapeshifter: how many things have changed t seconds in, and which ones. In every other round it's all of them from the start.
export const changed = (D, tw, t) => (tw !== 'shift' ? EIGHT : Math.max(0, Math.min(EIGHT, Math.floor((t - D.shiftFirst) / D.shiftEvery) + 1)));
export const there = (D, P, tw, t) => P.order.slice(0, changed(D, tw, t));

// Somersault: which way round the second picture is, t seconds in. In the other rounds that turn it, it stays that way.
export const wayOf = (D, tw, t) => (tw === 'tumble' ? ['', 'upside', 'mirror'][Math.floor(Math.max(0, t) / D.tumbleSeconds) % 3] : LIES[tw] ? tw : '');
// Fading echo: how much there is to see of the second picture. It comes back by itself every so often, and with every find.
export const fadeOf = (D, t, last = 0) => { const age = Math.min(Math.max(0, t) % D.fadeSeconds, Math.max(0, t - last)); return Math.max(.03, Math.min(1, 1 - (age - D.fadeSeconds * .35) / 2)); };
// In pieces: the second picture is cut in six. pieces(seed, n)[place] = which piece lies there, after n finds. Every find puts one back, so after five they're all home.
export const COLS = 3, ROWS = 2;
export function pieces(seed, n) {
  const L = mix([0, 1, 2, 3, 4, 5], rng(seed ^ 0x7C15)), at = []; L.forEach((p, i) => { at[p] = L[(i + 1) % 6]; });
  L.slice(0, n).forEach((p) => { const q = at.indexOf(p); at[q] = at[p]; at[p] = p; }); return at;
}
// Which part of the picture lies at x, y.
export function unpiece(at, x, y) { const a = W / COLS, b = H / ROWS, c = Math.max(0, Math.min(COLS - 1, Math.floor(x / a))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(y / b))), p = at[r * COLS + c]; return [x + (p % COLS - c) * a, y + (Math.floor(p / COLS) - r) * b]; }

/* ---------- the rounds ---------- */
// The clock, the hints and the price of a wrong tap for this level, over what every level shares.
export const rulesOf = (D, lv) => Object.assign({}, D, (D.levels || {})[lv]);
// How long a wrong tap holds somebody up. row = how many in a row, this one included. Without this, tapping everywhere finds almost everything.
export const waitFor = (D, row) => { const L = D.waitLong || []; return row < 3 || !L.length ? D.waitSeconds : Math.max(D.waitSeconds, L[Math.min(row - 3, L.length - 1)]); };
// Payback: how long it stays quiet between two troubles. The more people, the more finds, so the longer.
export const restFor = (D, people) => { const [two, most, more] = D.paybackRest; return Math.min(most, two + Math.max(0, people - 2) * more); };
// Which places everybody has seen (seen.js). What a device remembered before every phone did, by the place's number, still counts.
export const PLACE = SCENES.map((s) => s.key || 'fiesta');
keep('differ', { all: PLACE, of: (st) => (st.r && ['look', 'done'].includes(st.phase) ? [PLACE[st.r.s]].filter(Boolean) : []), before: (demo) => { try { const P = (JSON.parse(localStorage.getItem(demo ? 'gameshow-past-demo' : 'gameshow-past') || '{}') || {}).differ || {}; return Object.fromEntries(PLACE.map((k, i) => [k, P[`s${i}`]]).filter(([, t]) => t)); } catch { return {}; } } });
// saw = what the people in the room have seen: the places the fewest of them know come first. when(id) = when this device last had that twist. people = how many are in the room: Payback needs somebody to pay back.
// Every round but the first has a twist, and never the same one twice.
export function differRounds(G, oldest, when, people = 2, saw = undefined) {
  const D = G.differ, L = leastSeen(PLACE, saw).slice(0, D.rounds).map((k) => PLACE.indexOf(k)), rounds = L.map((s) => ({ s, seed: Math.floor(Math.random() * 1e9) }));
  if (G.twists) { const T = oldest(Object.keys(D.twists).filter((k) => k !== 'payback' || people > 1), when); rounds.slice(1).forEach((r, i) => { r.tw = T[i % T.length]; }); }
  return { rounds };
}

/* ---------- what a phone sends ---------- */
// '0362,1,41.3,1': the ones it found in order, wrong taps, seconds until the last one it found, and whether it's finished. Whoever has all eight can send trouble, and that comes after it (thrown in differ-chaos.js).
export function seen(text) {
  const [f = '', w, at, end, x = ''] = String(text || '').split(','), found = [...new Set(String(f).replace(/[^0-7]/g, ''))].map(Number);
  return { found, n: found.length, w: Math.max(0, Math.min(999, +w || 0)), at: Math.max(0, Math.min(999, +at || 0)), end: !!end || found.length === EIGHT, x };
}
// More is better, and sooner breaks a tie.
export const better = (a, b) => b.n - a.n || a.at - b.at;

/* ---------- the picture that stands for the game ---------- */
const half = (x, hat) => `<g transform="translate(${x} 0)"><rect x="-46" y="-62" width="92" height="116" rx="16" fill="#FFFDF6"/><rect x="-38" y="-54" width="76" height="100" rx="10" fill="${'#7CC9E8'}"/><path d="M-38 20Q0 4 38 20V36a10 10 0 0 1-10 10H-28a10 10 0 0 1-10-10Z" fill="#2FA05A"/><g transform="translate(0 34) scale(.72)"><path d="M-26 0C-30-34-14-48 0-48S30-34 26 0Z" fill="#F08A3C"/><path d="M-26-56L-24-86L-8-74H8L24-86L26-56C26-38 12-32 0-32S-26-38-26-56Z" fill="#F08A3C"/><circle cx="-10" cy="-57" r="5" fill="#1D1D1F"/><circle cx="10" cy="-57" r="5" fill="#1D1D1F"/><path d="M-3.500-49H3.500L0-45Z" fill="#B5342B"/><path d="M0-45q-4 5-8 1M0-45q4 5 8 1" fill="none" stroke="#1D1D1F" stroke-width="2.400" stroke-linecap="round"/>${hat ? '<path d="M-20-76L2-116L22-78Z" fill="#7A3FC0"/><circle cx="2" cy="-116" r="8" fill="#FFD95C"/>' : ''}</g></g>`;
export const TWINS = `<svg class="twins" viewBox="-104 -76 208 144" aria-hidden="true">${half(-52)}${half(52, 1)}<circle cx="53" cy="-34" r="27" fill="none" stroke="#fff" stroke-width="6"/><circle cx="53" cy="-34" r="27" fill="none" stroke="#E5342B" stroke-width="3"/></svg>`;
