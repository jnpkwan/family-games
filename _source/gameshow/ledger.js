// The bookkeeping of the night, for the dashboard (desk-view.js) and for playing a game again. Everything here takes { points, meta } and gives back new ones; host.js saves them.
// A game that's played again keeps what it paid. Its rounds are added up into one row, points['~wheel-1'], and who won its teams moves along (meta.win['~wheel-1']).
// night.js then counts that row as a game of its own, so the first time and the second time both pay for the place people finished in.
import { gameAt, isRound, PLAYED } from './quick-rules.js';

const PAST = /^~([a-z]+)-(\d+)$/;
export const pastGame = (key) => (PAST.exec(key) || [])[1] || ''; // the game an earlier play belongs to, or ''
export const pastNo = (key) => +(PAST.exec(key) || [])[2] || 0;
const own = (g) => (k) => isRound(k) && gameAt(k) === g;
const less = (o, drop) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => v != null && !drop(k)));
const has = (points, pid) => Object.values(points || {}).some((r) => r && r[pid] !== undefined);

// The database refuses a meta of more than 10,000 characters. On a very long night the oldest notes about rounds make way (scores.js). Nobody's points are in them.
export function fit(meta, now) {
  const old = Object.keys(meta.log || {}).filter((k) => gameAt(k) !== now); let m = meta;
  while (old.length && JSON.stringify(m).length > 9000) m = Object.assign({}, m, { log: less(m.log, (k) => k === old[0]) }), old.shift();
  return m;
}

// The game that's open starts from the beginning, and what it gave so far stays.
export function bank({ points, meta }, g) {
  const mine = own(g), sum = {}; Object.entries(points || {}).forEach(([k, row]) => { if (row && mine(k)) Object.entries(row).forEach(([p, n]) => { sum[p] = (sum[p] || 0) + (+n || 0); }); });
  const P = less(points, mine), W = Object.assign({}, meta.win), n = Math.max(0, ...Object.keys(P).filter((k) => pastGame(k) === g).map(pastNo)) + 1;
  if (Object.values(sum).some((x) => x > 0)) { P[`~${g}-${n}`] = sum; if (W[g]) W[`~${g}-${n}`] = W[g]; } delete W[g];
  return { points: P, meta: fit(Object.assign({}, meta, { win: W, done: less(meta.done, mine), log: less(meta.log, mine) }), g) };
}

// And points of more than 40,000. Long before that (twenty players, every game, some of them twice) the other games' rounds are added up, as if those games were about to be played again.
export function slim(x, now) {
  let y = x; for (const g of PLAYED) { if (JSON.stringify(y.points).length < 34000) break; if (g !== now && Object.keys(y.points).some((k) => y.points[k] && own(g)(k))) y = bank(y, g); }
  return y;
}

// One play comes off the leaderboard. key = a game ('wheel') or an earlier play of it ('~wheel-1'). back = what restore() needs to undo it.
export function takeOut({ points, meta }, key) {
  const it = pastGame(key) ? (k) => k === key : own(key), keep = (o) => less(o, (k) => !it(k)), W = Object.assign({}, meta.win), back = { key, points: keep(points), done: keep(meta.done), log: keep(meta.log), win: W[key] }; delete W[key];
  return { points: less(points, it), meta: Object.assign({}, meta, { win: W, done: less(meta.done, it), log: less(meta.log, it) }), back };
}
// Somebody may have started the same game again in the meantime. Then the old one comes back as an earlier play.
export function restore({ points, meta }, back) {
  const g = back.key, now = !pastGame(g) && Object.keys(points || {}).some((k) => points[k] && own(g)(k));
  const old = { points: back.points, meta: { win: back.win ? { [g]: back.win } : {}, done: back.done, log: back.log } }, x = now ? bank(old, g) : old;
  if (now) { const from = `~${g}-1`, n = Math.max(0, ...Object.keys(points).filter((k) => pastGame(k) === g).map(pastNo)) + 1, to = `~${g}-${n}`; x.points = { [to]: x.points[from] }; x.meta.win = x.meta.win[from] ? { [to]: x.meta.win[from] } : {}; }
  return { points: Object.assign({}, points, x.points), meta: fit(Object.assign({}, meta, { win: Object.assign({}, meta.win, x.meta.win), done: Object.assign({}, meta.done, x.meta.done), log: Object.assign({}, x.meta.log, meta.log) }), g) };
}

// Two players turn out to be one person. Everything `from` has goes to `to`. If both played the same round, the better of the two counts, so nobody gets paid twice.
export function merge({ points, meta }, from, to) {
  const P = Object.fromEntries(Object.entries(points || {}).filter(([, r]) => r).map(([k, r]) => { if (r[from] === undefined) return [k, r]; const x = Object.assign({}, r); x[to] = x[to] === undefined ? x[from] : Math.max(+x[to] || 0, +x[from] || 0); delete x[from]; return [k, x]; }));
  const sides = (w) => { const L = w.s.map((s) => s.split(',').filter(Boolean)), there = L.some((s) => s.includes(to)); return Object.assign({}, w, { s: L.map((s) => s.map((p) => (p === from ? (there ? '' : to) : p)).filter(Boolean).join()) }); };
  const win = Object.fromEntries(Object.entries(meta.win || {}).map(([k, w]) => [k, sides(w)]));
  const log = Object.fromEntries(Object.entries(meta.log || {}).map(([k, e]) => [k, e && (e.to || []).includes(from) ? Object.assign({}, e, { to: [...new Set(e.to.map((p) => (p === from ? to : p)))] }) : e]).map(([k, e]) => [k, e && e.s ? sides(e) : e]));
  const teams = Object.assign({}, meta.teams), who = Object.assign({}, meta.who); if (teams[to] === undefined && teams[from] !== undefined) teams[to] = teams[from]; delete teams[from]; delete who[from];
  return { points: P, meta: Object.assign({}, meta, { win, log, teams, who }) };
}

// meta.who remembers the name of everybody who has points, also after they've left, so nobody's score is ever lost with a phone.
// Gives the new list, or null if nothing changed, and who came back on another device: [their old id, their new one].
export function roster({ points, meta }, players) {
  const was = meta.who || {}, who = {}, back = [];
  Object.entries(was).forEach(([p, n]) => { if (!players[p] && has(points, p)) who[p] = n; });
  Object.entries(players).forEach(([p, x]) => {
    if (!x || !x.name || p.startsWith('bot-')) return; who[p] = x.name; if (has(points, p)) return;
    const old = Object.keys(who).find((q) => !players[q] && String(who[q]).toLowerCase() === String(x.name).toLowerCase()); if (old) { back.push([old, p]); delete who[old]; }
  });
  return { who: JSON.stringify(who) === JSON.stringify(was) ? null : who, back };
}
// Everybody who has points but isn't in the room any more.
export const gone = ({ points, meta }, players) => Object.entries(meta.who || {}).filter(([p]) => !players[p] && has(points, p)).map(([pid, name]) => ({ pid, name }));

// Every game that was played tonight, in the order of the leaderboard's own list: { key, game, no, of }. no = which time it was, of = how many times.
export function plays(points) {
  const K = Object.keys(points || {}).filter((k) => points[k]);
  return PLAYED.flatMap((g) => { const L = K.filter((k) => pastGame(k) === g).sort((a, b) => pastNo(a) - pastNo(b)); if (K.some(own(g))) L.push(g); return L.map((key, i) => ({ key, game: g, no: i + 1, of: L.length })); });
}
