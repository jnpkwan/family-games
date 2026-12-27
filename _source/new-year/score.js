// What everything is worth. The game, the host page and the tests all count with this.
import { TEMPO, SHADE, HUNT } from './content.js';
import { GOAL, LONGEST } from '../gameshow/shade-rules.js';
const clamp = (x) => Math.max(0, Math.min(1, x));
/* Tempo: five rounds of 200. Within five hundredths of a second is a full 200, and four seconds off is nothing. */
export const tempoRound = (off) => (off <= .05 ? 200 : Math.round(200 * Math.pow(clamp(1 - off / 4), 1.5)));
/* Shade: a race to 30. The faster the more, from 1,000 for 40 seconds down to 0 for one that found nothing. */
export const EACH_LEFT = 5; // seconds for every tile not found when time's up
export const raceTime = (n, s) => (n >= GOAL ? Math.min(s, LONGEST) : LONGEST + (GOAL - n) * EACH_LEFT);
export const racePoints = (t) => Math.round(1000 * clamp((LONGEST + GOAL * EACH_LEFT - t) / (LONGEST + GOAL * EACH_LEFT - 40)));
/* The Coke hunt: 36 for every red one, 116 for the golden one, and up to 200 for being quick once all 20 are found. */
export const huntPoints = (red, gold, s) => red * 36 + (gold ? 116 : 0) + (red >= 19 && gold ? Math.round(200 * clamp((HUNT.seconds - s) / (HUNT.seconds - 60))) : 0);

/* ---------- a player's total ---------- */
export const SLOTS = { tempo: ['t1', 't2', 't3'].slice(0, TEMPO.tries), shade: ['h1', 'h2', 'h3'].slice(0, SHADE.races), hunt: ['k1', 'k2', 'k3'].slice(0, HUNT.pictures.length) };
const done = (P, s) => (P && P[s] && typeof P[s].p === 'number' ? P[s].p : null);
// Tempo counts the best try. The other two count every race and every picture.
export function tally(P) {
  const t = SLOTS.tempo.map((s) => done(P, s)).filter((x) => x !== null), h = SLOTS.shade.map((s) => done(P, s)), k = SLOTS.hunt.map((s) => done(P, s)), mean = (L) => Math.round(L.reduce((n, x) => n + (x || 0), 0) / L.length);
  const o = { tempo: t.length ? Math.max(...t) : 0, shade: mean(h), hunt: mean(k), did: { tempo: t.length > 0, shade: h.every((x) => x !== null), hunt: k.every((x) => x !== null) } };
  o.total = o.tempo + o.shade + o.hunt; o.all = o.did.tempo && o.did.shade && o.did.hunt; o.any = t.length > 0 || h.some((x) => x !== null) || k.some((x) => x !== null); return o;
}
// A generation's score is the average of everybody in it who finished all three games, so a big one has no head start.
export function standings(players, plays, gens) {
  const rows = Object.keys(gens).map((g) => { const all = Object.keys(players).filter((p) => String(players[p].gen) === g).map((pid) => ({ pid, name: String(players[pid].name), gen: g, ...tally(plays[pid]) })), full = all.filter((x) => x.all); return { gen: g, all, full: full.length, score: full.length ? full.reduce((n, x) => n + x.total, 0) / full.length : 0 }; });
  rows.sort((a, b) => b.score - a.score || b.full - a.full || a.gen - b.gen); rows.forEach((r, i) => { r.place = !r.full ? 0 : i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1; }); return rows;
}
export function ranked(rows) { const L = rows.flatMap((r) => r.all).filter((x) => x.any).sort((a, b) => b.all - a.all || b.total - a.total || a.name.localeCompare(b.name)); L.forEach((x, i) => { x.place = !x.all ? 0 : i && L[i - 1].total === x.total ? L[i - 1].place : i + 1; }); return L; }
