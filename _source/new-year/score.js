// What everything is worth. The game, the host page and the tests all count with this.
import { STEAL, PANTRY, HUNT } from './content.js';
const clamp = (x) => Math.max(0, Math.min(1, x));
/* Hands Off My Coke!: 90 for every Coke at home when the time is up. With all 10 there it's over right away, and being quick earns the last 100. */
export const EACH_HOME = 90;
export const stealPoints = (n, s) => n * EACH_HOME + (n >= STEAL.goal ? Math.round((1000 - STEAL.goal * EACH_HOME) * clamp((STEAL.seconds - s) / (STEAL.seconds - STEAL.fast))) : 0);
/* Home Sweet Coke!: a race. The faster the more, and the first seconds count the most: from 1,000 for a very fast one down to 0 for one that put nothing away. i = which kitchen. */
export const EACH_LEFT = 8; // seconds for every Coke that isn't away when time's up
const NONE = PANTRY.longest + PANTRY.all * EACH_LEFT;
export const pantryTime = (n, s) => (n >= PANTRY.all ? Math.min(s, PANTRY.longest) : PANTRY.longest + (PANTRY.all - n) * EACH_LEFT);
export const pantryPoints = (t, i) => Math.round(1000 * clamp((NONE - t) / (NONE - PANTRY.fast[i])) ** 1.5);
/* The Coke hunt: so much for every red one, more for the golden one, and a bonus for being quick once all 10 are found.
   Every second counts, and the first ones the most. fast: seconds for all 10 on that map that earn the whole bonus. top: the most that map is worth. */
export const COKE = { red: 60, gold: 110, quick: 350 };
export const huntPoints = (red, gold, s, { fast, top }) => Math.round((red * COKE.red + (gold ? COKE.gold : 0) + (red >= 9 && gold ? COKE.quick * clamp((HUNT.seconds - s) / (HUNT.seconds - fast)) ** 2 : 0)) * top / 1000);

// Names start with a capital, however they were typed: "tita baby" is Tita Baby.
export const proper = (s) => String(s).replace(/(^|[\s-])(\p{L})/gu, (all, gap, c) => { const C = c.toLocaleUpperCase(); return gap + (C.length === c.length ? C : c); });

/* ---------- a player's total ---------- */
export const SLOTS = { hunt: ['k1', 'k2', 'k3'].slice(0, HUNT.maps.length), steal: ['t1', 't2', 't3'].slice(0, STEAL.tries), pantry: ['h1', 'h2', 'h3'].slice(0, PANTRY.tries) };
// The best try of each game counts.
export function tally(P) {
  const o = { did: {}, total: 0 }; Object.keys(SLOTS).forEach((g) => { const L = SLOTS[g].map((s) => P && P[s]).filter((x) => x && typeof x.p === 'number').map((x) => x.p); o[g] = Math.max(0, ...L); o.did[g] = L.length > 0; o.total += o[g]; });
  o.all = Object.values(o.did).every(Boolean); o.any = Object.values(o.did).some(Boolean); return o;
}
// One game opens a day, so a generation's score is built up the same way: its average in each of the three games, added up.
// Each average is over everybody who played that game, so a big generation has no head start and there's a score from the first day. `played` is how many have played anything.
export function standings(players, plays, gens) {
  const rows = Object.keys(gens).map((g) => { const all = Object.keys(players).filter((p) => String(players[p].gen) === g).map((pid) => ({ pid, name: String(players[pid].name), gen: g, ...tally(plays[pid]) })), score = Object.keys(SLOTS).reduce((n, k) => { const L = all.filter((x) => x.did[k]); return n + (L.length ? L.reduce((m, x) => m + x[k], 0) / L.length : 0); }, 0); return { gen: g, all, played: all.filter((x) => x.any).length, score }; });
  rows.sort((a, b) => b.score - a.score || b.played - a.played || a.gen - b.gen); rows.forEach((r, i) => { r.place = !r.played ? 0 : i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1; }); return rows;
}
export function ranked(rows) { const L = rows.flatMap((r) => r.all).filter((x) => x.any).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)); L.forEach((x, i) => { x.place = i && L[i - 1].total === x.total ? L[i - 1].place : i + 1; }); return L; }
