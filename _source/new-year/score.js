// What everything is worth. The game, the host page and the tests all count with this.
import { TEMPO, SHADE, HUNT } from './content.js';
const GOAL = SHADE.find, LONGEST = SHADE.longest;
const clamp = (x) => Math.max(0, Math.min(1, x));
/* Tempo: five rounds of 200. Within five hundredths of a second is a full 200, and four seconds off is nothing. */
export const tempoRound = (off) => (off <= .05 ? 200 : Math.round(200 * Math.pow(clamp(1 - off / 4), 1.5)));
/* Shade: a race to find them all. The faster the more, and the first seconds count the most: from 1,000 for a very fast one down to 0 for one that found nothing. */
export const EACH_LEFT = 5; // seconds for every tile not found when time's up
export const raceTime = (n, s) => (n >= GOAL ? Math.min(s, LONGEST) : LONGEST + (GOAL - n) * EACH_LEFT);
export const racePoints = (t) => Math.round(1000 * clamp((LONGEST + GOAL * EACH_LEFT - t) / (LONGEST + GOAL * EACH_LEFT - SHADE.fast)) ** 1.5);
/* The Coke hunt: so much for every red one, more for the golden one, and a bonus for being quick once all 10 are found.
   Every second counts, and the first ones the most. fast: seconds for all 10 on that map that earn the whole bonus. top: the most that map is worth. */
export const COKE = { red: 60, gold: 110, quick: 350 };
export const huntPoints = (red, gold, s, { fast, top }) => Math.round((red * COKE.red + (gold ? COKE.gold : 0) + (red >= 9 && gold ? COKE.quick * clamp((HUNT.seconds - s) / (HUNT.seconds - fast)) ** 2 : 0)) * top / 1000);

// Names start with a capital, however they were typed: "tita baby" is Tita Baby.
export const proper = (s) => String(s).replace(/(^|[\s-])(\p{L})/gu, (all, gap, c) => { const C = c.toLocaleUpperCase(); return gap + (C.length === c.length ? C : c); });

/* ---------- a player's total ---------- */
export const SLOTS = { tempo: ['t1', 't2', 't3'].slice(0, TEMPO.tries), shade: ['h1', 'h2', 'h3'].slice(0, SHADE.tries), hunt: ['k1', 'k2', 'k3'].slice(0, HUNT.maps.length) };
// The best try of each game counts.
export function tally(P) {
  const o = { did: {}, total: 0 }; Object.keys(SLOTS).forEach((g) => { const L = SLOTS[g].map((s) => P && P[s]).filter((x) => x && typeof x.p === 'number').map((x) => x.p); o[g] = Math.max(0, ...L); o.did[g] = L.length > 0; o.total += o[g]; });
  o.all = Object.values(o.did).every(Boolean); o.any = Object.values(o.did).some(Boolean); return o;
}
// One game opens a day, so a generation's score is built up the same way: its average in Tempo, plus its average in Shade, plus its average in the hunt.
// Each average is over everybody who played that game, so a big generation has no head start and there's a score from the first day. `played` is how many have played anything.
export function standings(players, plays, gens) {
  const rows = Object.keys(gens).map((g) => { const all = Object.keys(players).filter((p) => String(players[p].gen) === g).map((pid) => ({ pid, name: String(players[pid].name), gen: g, ...tally(plays[pid]) })), score = Object.keys(SLOTS).reduce((n, k) => { const L = all.filter((x) => x.did[k]); return n + (L.length ? L.reduce((m, x) => m + x[k], 0) / L.length : 0); }, 0); return { gen: g, all, played: all.filter((x) => x.any).length, score }; });
  rows.sort((a, b) => b.score - a.score || b.played - a.played || a.gen - b.gen); rows.forEach((r, i) => { r.place = !r.played ? 0 : i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1; }); return rows;
}
export function ranked(rows) { const L = rows.flatMap((r) => r.all).filter((x) => x.any).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)); L.forEach((x, i) => { x.place = i && L[i - 1].total === x.total ? L[i - 1].place : i + 1; }); return L; }
