// The games everybody plays at the same time in the shared room: Tempo, Shade, Easel (doodle in the code), Petal (bingo), Ruse, Echo (differ), Seek, Tide, Simmer, Movers, Heist, Glint, Shove and Snatch. Their rounds, and the scoring and tiles of Tempo and Shade.
// Easel's own rules are in doodle-rules.js, Petal's in bingo-rules.js, Ruse's in ruse-rules.js, Differ's in differ-rules.js, Seek's in seek-rules.js, Tide's in tide-rules.js, Simmer's in simmer-rules.js, Snatch's in snatch-rules.js, Movers' in movers-rules.js, Heist's in heist-rules.js, Shove's in shove-rules.js. Glint plays Carat's puzzles, so its draw is in draw.js.
// Playing alone is a page of its own (spark/ and shade/), with the same rounds and no room.
import { PENCIL, MASK } from './art.js';
import { drawBingo, FIVE } from './bingo-rules.js';
import { GOAL } from './shade-rules.js';
import { halfOf, pickTimes, pickTwists, TIMES, twistRounds, TWISTS } from './tempo-twists.js';
import { keep } from './seen.js';
import { TWINS } from './differ-rules.js';
import { drawSeek } from './seek-rules.js';
import { GLASS } from './seek-art.js';
import { drawTide } from './tide-rules.js';
import { CLASH } from './tide-art.js';
import { drawMovers } from './movers-rules.js';
import { VAN } from './movers-van.js';
import { drawSimmer } from './simmer-rules.js';
import { STEAM } from './simmer-art.js';
import { drawShove, BUMP } from './shove-rules.js';
import { drawHeist } from './heist-draw.js';
import { CAPER } from './heist-art.js';
import { drawSnatch } from './snatch-rules.js';
import { DASHER } from './snatch-art.js';
import { GUESTS, isGuest } from './guests.js';
import { GUEST_ART } from './guest-pics.js';
export const QUICK = ['tempo', 'shade', 'doodle', 'bingo', 'ruse', 'differ', 'seek', 'tide', 'simmer', 'movers', 'heist', 'toss', 'shove', 'snatch', ...Object.keys(GUESTS)], KEY = Object.assign({ wheel: 'w', feud: 'f', tempo: 't', shade: 'h', doodle: 'd', bingo: 'n', ruse: 'm', differ: 'x', seek: 'k', tide: 'a', simmer: 's', movers: 'v', heist: 'j', toss: 'o', shove: 'z', snatch: 'c' }, Object.fromEntries(Object.entries(GUESTS).map(([g, x]) => [g, x.pre]))); // KEY = what a game's round keys start with
// The games where two teams steer their players straight from the phone (tide-link.js). They run themselves: the referee is on the leading device, and only that one writes to the room.
export const DIRECT = ['tide', 'simmer', 'movers', 'heist', 'shove', 'snatch'], isDirect = (g) => DIRECT.includes(g) || isGuest(g);
export const PLAYED = Object.keys(KEY); // every game with rounds, by its id
// The game a step belongs to, from its key: t-3 is a round of Tempo, i-tempo and b-tempo are the screens before and after it.
export const gameAt = (key) => PLAYED.find((g) => String(key).startsWith(`${KEY[g]}-`) || /^[a-z]-/.test(key) && String(key).slice(2) === g) || '';
export const isRound = (key) => PLAYED.some((g) => String(key || '').startsWith(`${KEY[g]}-`));
export const isQuick = (g) => QUICK.includes(g);
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- the rounds ---------- */
// saw = what the people in the room have seen already (seen.js), for the games that keep it.
// lv = the level, for the games whose rounds depend on it.
export function drawQuick(game, G, saw, maps, lv) {
  if (isGuest(game)) return { rounds: [{ on: 1 }] }; // its own pages know the rest (guests.js)
  if (game === 'bingo') return drawBingo(G);
  if (game === 'seek') return drawSeek(G, saw, lv);
  if (game === 'snatch') return drawSnatch(G, saw, maps);
  if (game === 'tide') return drawTide(G, saw, maps);
  if (game === 'simmer') return drawSimmer(G, lv, saw);
  if (game === 'heist') return drawHeist(G, saw, maps);
  if (game === 'shove') return drawShove(G, saw);
  if (game === 'movers') return drawMovers(G, lv, saw);
  const n = G[game].rounds;
  if (game === 'shade') return { rounds: Array.from({ length: n }, () => ({ seed: Math.floor(Math.random() * 1e9) })) };
  // All different, and nothing that anybody here had tonight. Most of them, never the first, are played another way: those are Tempo's twists.
  const last = (k) => (saw ? saw(String(k)).t : 0), rounds = pickTimes(n, last).map((s) => ({ s }));
  return { rounds: G.twists ? twistRounds(rounds, pickTwists(last, Object.keys(G.tempo.twists)), G.tempo.wild) : rounds };
}
export const quickSteps = (game, rounds = []) => rounds.map((r, i) => ({ type: game, key: `${KEY[game]}-${i + 1}`, n: i + 1, of: rounds.length, game, r }));

// Every device remembers the times and twists of Tempo it was there for (seen.js), so a second game on the same night has others. The practice round doesn't count.
keep('tempo', { all: [...TIMES.map(String), ...TWISTS], of: (st) => (st.r && /^t-\d/.test(st.key) ? [String(st.r.s), st.r.tw || st.tw].filter(Boolean) : []) });

export const DRUM = 2000; // ms until the winner of a round of Tempo or Shade is shown: third first, then second, then first. The phones wait just as long (.drum in quick.css)

/* ---------- Tempo's scoring ---------- */
// What a phone sent: '7.12', or '3.40+7.12' in a round with two stops. Seconds off, or null.
export function offBy(text, st) {
  const L = String(text || '').split('+').map(Number), want = st.tw === 'twice' ? [halfOf(st.r.s), st.r.s] : [st.r.s];
  if (L.length !== want.length || L.some((x) => !(x >= 0 && x < 100))) return null;
  return Math.round(L.reduce((n, x, i) => n + Math.abs(x - want[i]), 0) / L.length * 100) / 100;
}
// A round with a twist is harder, so there it's fine to be further off.
export const tempoPoints = (off, T, tw) => (off === null ? 0 : off <= .05 ? T.best : Math.round(T.best * Math.pow(Math.max(0, 1 - off / (tw ? T.goneTwist : T.gone)), 1.5) / 10) * 10);

/* ---------- Shade's scoring (its boards are in shade-rules.js) ---------- */
// What a phone sent: how many tiles it found, how many wrong taps, 1 once it stopped, its time in seconds if it found them all, and how many golden tiles it got in time.
export const raced = (text) => { const [n, w, end, time, b] = String(text || '').split(',').map((x) => Math.max(0, Math.min(999, +x || 0))); return { n: Math.min(GOAL, n || 0), w: w || 0, end: !!end, time: n >= GOAL && time ? time : 0, b: Math.min(9, b || 0) }; };
export const behind = (r) => (r.time ? r.time : 1000 + GOAL - r.n); // the lowest wins: first the times, then whoever got furthest
export const shadePoints = (r, S) => r.n * S.each + (r.time ? Math.max(0, Math.round(S.seconds - r.time)) * S.second : 0);

/* ---------- the pictures ---------- */
export const ALARM = '<svg class="alarm" viewBox="-50 -110 100 110" aria-hidden="true"><path d="M-11-26V-3h7M11-26V-3h7" fill="none" stroke="#1D3B33" stroke-width="6" stroke-linecap="round"/><path d="M-27-79a15 15 0 0 1 24-13zM27-79a15 15 0 0 0-24-13z" fill="#FFD15C"/><path d="M0-90v-9" stroke="#1D3B33" stroke-width="5"/><circle cy="-101" r="5" fill="#1D3B33"/><circle cy="-53" r="35" fill="#F0533A"/><circle cy="-53" r="27" fill="#FFF6E3"/><path d="M0-76v5M0-35v5M-23-53h5M18-53h5" stroke="#D9C9A8" stroke-width="3" stroke-linecap="round"/><g fill="#1D1D1F"><circle cx="-10" cy="-56" r="4.6"/><circle cx="10" cy="-56" r="4.6"/></g><path d="M-6-46q6 7 12 0" fill="none" stroke="#1D1D1F" stroke-width="3.4" stroke-linecap="round"/></svg>';
const tile = (x, y, c, odd) => `<g transform="translate(${x} ${y})"><rect x="-46" y="-46" width="92" height="92" rx="22" fill="${c}"/><g fill="#fff"><circle cx="-15" cy="-4" r="11"/><circle cx="15" cy="-4" r="11"/></g><g fill="#12181F"><circle cx="${odd ? -15 : -15 + (x < 0 ? 4 : -4)}" cy="${odd ? -4 : -4 + (y < 0 ? 4 : -4)}" r="5.6"/><circle cx="${odd ? 15 : 15 + (x < 0 ? 4 : -4)}" cy="${odd ? -4 : -4 + (y < 0 ? 4 : -4)}" r="5.6"/></g>${odd ? '<ellipse cy="20" rx="6" ry="8" fill="#12181F"/>' : '<path d="M-8 17q8 7 16 0" fill="none" stroke="#12181F" stroke-width="4" stroke-linecap="round"/>'}</g>`;
export const TILES = `<svg class="tiles4" viewBox="-104 -104 208 208" aria-hidden="true">${tile(-52, -52, '#DB3D24')}${tile(52, -52, '#DB3D24')}${tile(-52, 52, '#DB3D24')}${tile(52, 52, '#F47B66', true)}</svg>`;
// Glint: Carat's round tiles, turning over one by one in any order.
const TRICKLE = `<div class="trickle" aria-hidden="true"><p>${[...'GLINT'].map((c, i) => `<i style="--i:${[3, 0, 4, 1, 2][i]}"><b><u>${c}</u></b></i>`).join('')}</p></div>`;
export const ART = { ...GUEST_ART, tempo: ALARM, shade: TILES, doodle: PENCIL, bingo: FIVE, ruse: MASK, differ: TWINS, seek: GLASS, tide: CLASH, simmer: STEAM, movers: VAN, heist: CAPER, toss: TRICKLE, shove: BUMP, snatch: DASHER };
