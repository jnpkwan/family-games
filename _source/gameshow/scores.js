// Where a player's points came from: by game, by round, and what each round paid for. Shown when they tap their own score (phone.js).
// The numbers are the scores themselves, points[round][player]. When a round ends, the big screen adds a line about it to meta.log[round]:
//   { t: the clue or question, b: a bonus, to: [who got it] }. All three are optional. Whatever isn't the bonus goes under `rest`.
// Another game joins by adding itself here, with what its round keys start with.
import { GUESTS } from './guests.js';
export const BOOK = Object.assign({
  wheel: { pre: 'w-', one: 'Puzzle', bonus: 'Solving it', rest: 'Letters, guesses and surprises' },
  feud: { pre: 'f-', one: 'Round', bonus: 'Winning the round', rest: 'Answers you found' },
  tempo: { pre: 't-', one: 'Round', bonus: 'The closest', rest: 'How close you were' },
  shade: { pre: 'h-', one: 'Round', bonus: 'First place', rest: 'Tiles and time' },
  doodle: { pre: 'd-', one: 'Drawing', bonus: 'First to get it', rest: 'Guessing or drawing' },
  bingo: { pre: 'n-', one: 'Card', bonus: 'First to call it', rest: 'Your card' },
  ruse: { pre: 'm-', one: 'Party', bonus: 'Your side won', rest: 'Good votes and secret jobs' },
  differ: { pre: 'x-', one: 'Round', bonus: 'The best eye', rest: 'Differences you found' },
  seek: { pre: 'k-', one: 'Round', bonus: 'The sharpest eyes', rest: 'Things you found' },
  tide: { pre: 'a-', one: 'Round', bonus: 'Your team took it', rest: 'Paint and splats' },
  heist: { pre: 'j-', one: 'Mansion', bonus: 'Your team won', rest: 'Loot, catches and rescues' },
  snatch: { pre: 'c-', one: 'Round', bonus: 'Your team won', rest: 'What you did' },
  simmer: { pre: 's-', one: 'Round', bonus: 'Your kitchen won', rest: 'What you did' },
  movers: { pre: 'v-', one: 'Round', bonus: 'Your team won', rest: 'What you moved' },
  toss: { pre: 'o-', one: 'Round', bonus: 'First to get it', rest: 'Your answer' },
  shove: { pre: 'z-', one: 'Round', bonus: 'Your team won it', rest: 'Knocked off, pulled up, still standing' }
}, Object.fromEntries(Object.entries(GUESTS).map(([g, x]) => [g, { pre: `${x.pre}-`, one: x.one, bonus: x.bonus, rest: x.rest }])));
export const gameOf = (key) => Object.keys(BOOK).find((g) => String(key).startsWith(BOOK[g].pre)) || '';
// order = { game: [round keys, as played] }. now = the round that's still going, if there is one.
export function breakdown(pid, points, log, order, now) {
  const keys = [...new Set([...Object.keys(log || {}), ...Object.keys(points || {}).filter((k) => points[k])])];
  return Object.keys(BOOK).map((game) => {
    const B = BOOK[game], L = (order || {})[game] || [], place = (k) => (L.indexOf(k) < 0 ? 999 : L.indexOf(k));
    const rounds = keys.filter((k) => gameOf(k) === game).sort((a, b) => place(a) - place(b)).map((k, i) => {
      const e = (log || {})[k] || {}, pts = (points[k] || {})[pid] || 0, bonus = (e.to || []).includes(pid) ? e.b || 0 : 0, rest = pts - bonus;
      return { key: k, n: k === 'w-bonus' ? '' : place(k) < 999 ? place(k) + 1 : i + 1, one: k === 'w-bonus' ? 'Bonus round' : B.one, title: e.t || '', pts, live: k === now, parts: [[k === 'w-bonus' ? 'The gem in the box' : B.bonus, bonus], [B.rest, rest]].filter((x) => x[1]) };
    });
    return { game, rounds, total: rounds.reduce((t, r) => t + r.pts, 0) };
  }).filter((g) => g.rounds.length);
}
