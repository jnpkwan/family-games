// The leaderboard of the night. Every game keeps its own points, as big or small as it likes. When a game is over, everybody gets leaderboard points for the place they finished in,
// so no game counts for more than another. What a place pays is in gameshow/content.js, under night.
// Nothing about this is saved except who was on which team (meta.win): it's worked out from the rounds that were played, so it can't get out of step with them.
// Somebody who was there but never scored has a 0 in points (finished in host.js), so they count as having played: that pays least, and they have no place.
import { gameAt, isRound, PLAYED } from './quick-rules.js';
import { pastGame } from './ledger.js';

export const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
export const payOf = (place, N) => N.pay[place - 1] || N.least;
// The game that's being played right now. It isn't on the leaderboard yet, and the phones show its own points. going = a look at the scores in the middle of a game.
export const liveGame = (st) => (st && st.game && (isRound(st.key) || /^[iey]-/.test(st.key) || st.key === 'teams' || (st.key === 'now' && st.going)) ? st.game : '');

// win = { game: { p: [place of team 0, place of team 1], s: ['pid,pid', 'pid,pid'] } }, for the games two teams play.
// Gives { on, games, points }. on = more than one person is playing; alone, there's nobody to beat and the points stay as they are.
// games = { game: { rows: [{ pid, raw, place, pay, team }], live, alone, none } }: alone = one person played it, none = nobody scored. Neither counts.
// points = what everybody has from all of them, in the shape ranking() reads.
export function nightOf({ players, points, win, live, N }) {
  const games = {}, sum = {};
  // A game that was played again counts once for every time (ledger.js): '~wheel-1' is the first time, 'wheel' the one that's on now.
  [...PLAYED, ...Object.keys(points || {}).filter((k) => points[k] && pastGame(k))].forEach((g) => {
    const by = {}; Object.entries(points || {}).forEach(([k, row]) => { if (row && (k === g || (isRound(k) && gameAt(k) === g))) Object.entries(row).forEach(([pid, n]) => { by[pid] = (by[pid] || 0) + (+n || 0); }); });
    const L = Object.keys(by); if (!L.length) return;
    const w = (win || {})[g], S = w && w.s.map((s) => s.split(',')), alone = L.length < 2, none = !L.some((p) => by[p] > 0);
    const rows = L.map((pid) => {
      const team = S ? S.findIndex((s) => s.includes(pid)) : -1, place = S ? (team < 0 ? Math.max(...w.p) : w.p[team]) : 1 + L.filter((q) => by[q] > by[pid]).length;
      const zero = !S && by[pid] <= 0; // everybody without a point would tie for the next place, so they get what's for playing along instead. A team shares its place, whoever scored
      return { pid, raw: by[pid], place, zero, pay: alone || none ? 0 : zero ? N.least : payOf(place, N), team };
    }).sort((a, b) => a.place - b.place || b.raw - a.raw);
    games[g] = { rows, live: g === live, alone, none }; if (g !== live) rows.forEach((r) => { sum[r.pid] = (sum[r.pid] || 0) + r.pay; });
  });
  const on = Object.values(players || {}).filter((p) => p && p.name).length > 1 || Object.values(games).some((g) => !g.alone);
  return { on, games, points: on ? { night: sum } : points || {} };
}

// Who won a game of two teams, as it stands. L = its rounds that are over, as { b, w }: w = the team that won it, b = what it was worth. last = the round that decides it all, whoever was ahead.
export function teamPlaces(L, last) {
  const n = [0, 0]; L.forEach((r) => { if (r.w >= 0) n[r.w] += r.b; }); const t = last && last.w >= 0 ? last.w : n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1;
  return t < 0 ? [1, 1] : t ? [2, 1] : [1, 2];
}

// Who counts for which team, where people may change sides between rounds: the team somebody played most rounds for. As many for both: the one they played for last.
// Crossing over to the leaders before the last round doesn't pay, and nobody loses what they won with their old team. L = the notes of its rounds in order, each with s = who was on which side; now = the sides as they are, for whoever is in none of them.
export function teamsPlayed(L, now) {
  const n = {}; L.forEach((r) => (r.s || []).forEach((s, t) => s.split(',').filter(Boolean).forEach((p) => { const x = n[p] = n[p] || [0, 0, t]; x[t]++; x[2] = t; })));
  const out = [[], []]; [...new Set([...now[0], ...now[1], ...Object.keys(n)])].forEach((p) => { const x = n[p]; out[x ? (x[0] === x[1] ? x[2] : x[0] > x[1] ? 0 : 1) : now[0].includes(p) ? 0 : 1].push(p); });
  return out.map((s) => s.join());
}

/* ---------- in words ---------- */
// "1st place gets 1,000, 2nd gets 800, 3rd gets 650." Never more places than there are players or teams.
export const ladder = (n, N, fmt) => N.pay.slice(0, Math.max(2, Math.min(3, n))).map((p, i) => `${nth(i + 1)} ${i ? '' : 'place '}gets ${fmt(p)}`).join(', ');
export const MEDAL = ['🥇', '🥈', '🥉'], medal = (place) => MEDAL[place - 1] || '🏅';
