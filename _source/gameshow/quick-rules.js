// The games everybody plays at the same time in the shared room: Tempo, Shade, Easel (doodle in the code), Petal (bingo), Ruse, Echo (differ), Seek, Tide and Simmer. Their rounds, and the scoring and tiles of Tempo and Shade.
// Easel's own rules are in doodle-rules.js, Petal's in bingo-rules.js, Ruse's in ruse-rules.js, Differ's in differ-rules.js, Seek's in seek-rules.js, Tide's in tide-rules.js, Simmer's in simmer-rules.js.
// Playing alone is a page of its own (spark/ and shade/), with the same rounds and no room.
import { PENCIL, MASK } from './art.js';
import { drawBingo, FIVE } from './bingo-rules.js';
import { TWINS } from './differ-rules.js';
import { drawSeek } from './seek-rules.js';
import { GLASS } from './seek-art.js';
import { drawTide, CLASH } from './tide-rules.js';
import { drawSimmer } from './simmer-rules.js';
import { STEAM } from './simmer-art.js';
export const QUICK = ['tempo', 'shade', 'doodle', 'bingo', 'ruse', 'differ', 'seek', 'tide', 'simmer'], KEY = { wheel: 'w', feud: 'f', tempo: 't', shade: 'h', doodle: 'd', bingo: 'n', ruse: 'm', differ: 'x', seek: 'k', tide: 'a', simmer: 's' }; // KEY = what a game's round keys start with
export const PLAYED = Object.keys(KEY); // every game with rounds, by its id
// The game a step belongs to, from its key: t-3 is a round of Tempo, i-tempo and b-tempo are the screens before and after it.
export const gameAt = (key) => PLAYED.find((g) => String(key).startsWith(`${KEY[g]}-`) || /^[a-z]-/.test(key) && String(key).slice(2) === g) || '';
export const isRound = (key) => PLAYED.some((g) => String(key || '').startsWith(`${KEY[g]}-`));
export const isQuick = (g) => QUICK.includes(g);
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- the rounds ---------- */
export function drawQuick(game, G) {
  if (game === 'bingo') return drawBingo(G);
  if (game === 'seek') return drawSeek(G);
  if (game === 'tide') return drawTide(G);
  if (game === 'simmer') return drawSimmer(G);
  const n = G[game].rounds;
  if (game === 'shade') return { rounds: Array.from({ length: n }, () => ({ seed: Math.floor(Math.random() * 1e9) })) };
  // Whole seconds, all different. One of them, never the first, is played another way: that's Tempo's twist.
  const rounds = mix([4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, n).map((s) => ({ s })), tw = mix(Object.keys(G.tempo.twists))[0], can = rounds.filter((r, i) => i && (tw !== 'twice' || r.s >= 7));
  if (G.twists && can.length) mix(can)[0].tw = tw;
  return { rounds };
}
export const quickSteps = (game, rounds = []) => rounds.map((r, i) => ({ type: game, key: `${KEY[game]}-${i + 1}`, n: i + 1, of: rounds.length, game, r }));
export const halfOf = (s) => Math.floor(s / 2); // the first stop in a round with two

/* ---------- Tempo's scoring ---------- */
// What a phone sent: '7.12', or '3.40+7.12' in a round with two stops. Seconds off, or null.
export function offBy(text, st) {
  const L = String(text || '').split('+').map(Number), want = st.tw === 'twice' ? [halfOf(st.r.s), st.r.s] : [st.r.s];
  if (L.length !== want.length || L.some((x) => !(x >= 0 && x < 100))) return null;
  return Math.round(L.reduce((n, x, i) => n + Math.abs(x - want[i]), 0) / L.length * 100) / 100;
}
export const tempoPoints = (off, T) => (off === null ? 0 : off <= .05 ? T.best : Math.round(T.best * Math.pow(Math.max(0, 1 - off / T.gone), 1.5) / 10) * 10);

/* ---------- Shade's tiles ---------- */
const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (t) => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
// The nth set of tiles for this player. Everybody gets the same kinds in the same order, equally hard, but the odd one sits somewhere else on every phone.
export function tilesFor(seed, n, me, still) {
  const bag = ['shade', 'shade', 'shade', 'shape', 'shape', 'move'], b = rng(seed + Math.floor(n / 6) * 7919); for (let i = 5; i > 0; i--) { const j = Math.floor(b() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  const r = rng((seed ^ hash(me)) + n * 104729), k = Math.min(7, 2 + Math.floor(Math.sqrt(n * 1.3))), kind = still && bag[n % 6] === 'move' ? 'shape' : bag[n % 6], L = 44 + r() * 12;
  return { k, kind, odd: Math.floor(r() * k * k), hue: Math.round(r() * 360), sat: Math.round(55 + r() * 25), L, up: L + (r() < .5 ? -1 : 1) * Math.max(3.2, 24 * Math.pow(.9, n)), round: 22 + Math.max(9, 28 * Math.pow(.93, n)), way: Math.max(4, 12 * Math.pow(.94, n)) };
}
// What a phone sent: how many tiles it found, how many wrong taps, and whether its time is up.
export const raced = (text) => { const [n, w, end] = String(text || '').split(',').map((x) => Math.max(0, Math.min(999, +x || 0))); return { n: n || 0, w: w || 0, end: !!end }; };

/* ---------- the pictures ---------- */
export const ALARM = '<svg class="alarm" viewBox="-50 -110 100 110" aria-hidden="true"><path d="M-11-26V-3h7M11-26V-3h7" fill="none" stroke="#1D3B33" stroke-width="6" stroke-linecap="round"/><path d="M-27-79a15 15 0 0 1 24-13zM27-79a15 15 0 0 0-24-13z" fill="#FFD15C"/><path d="M0-90v-9" stroke="#1D3B33" stroke-width="5"/><circle cy="-101" r="5" fill="#1D3B33"/><circle cy="-53" r="35" fill="#F0533A"/><circle cy="-53" r="27" fill="#FFF6E3"/><path d="M0-76v5M0-35v5M-23-53h5M18-53h5" stroke="#D9C9A8" stroke-width="3" stroke-linecap="round"/><g fill="#1D1D1F"><circle cx="-10" cy="-56" r="4.6"/><circle cx="10" cy="-56" r="4.6"/></g><path d="M-6-46q6 7 12 0" fill="none" stroke="#1D1D1F" stroke-width="3.4" stroke-linecap="round"/></svg>';
const tile = (x, y, c, odd) => `<g transform="translate(${x} ${y})"><rect x="-46" y="-46" width="92" height="92" rx="22" fill="${c}"/><g fill="#fff"><circle cx="-15" cy="-4" r="11"/><circle cx="15" cy="-4" r="11"/></g><g fill="#12181F"><circle cx="${odd ? -15 : -15 + (x < 0 ? 4 : -4)}" cy="${odd ? -4 : -4 + (y < 0 ? 4 : -4)}" r="5.6"/><circle cx="${odd ? 15 : 15 + (x < 0 ? 4 : -4)}" cy="${odd ? -4 : -4 + (y < 0 ? 4 : -4)}" r="5.6"/></g>${odd ? '<ellipse cy="20" rx="6" ry="8" fill="#12181F"/>' : '<path d="M-8 17q8 7 16 0" fill="none" stroke="#12181F" stroke-width="4" stroke-linecap="round"/>'}</g>`;
export const TILES = `<svg class="tiles4" viewBox="-104 -104 208 208" aria-hidden="true">${tile(-52, -52, '#DB3D24')}${tile(52, -52, '#DB3D24')}${tile(-52, 52, '#DB3D24')}${tile(52, 52, '#F47B66', true)}</svg>`;
export const ART = { tempo: ALARM, shade: TILES, doodle: PENCIL, bingo: FIVE, ruse: MASK, differ: TWINS, seek: GLASS, tide: CLASH, simmer: STEAM };
