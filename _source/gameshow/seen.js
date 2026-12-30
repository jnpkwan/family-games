// What everybody has already seen, so nobody gets the same picture twice while there are others left. Used by Echo (differ), Seek, Tide, Tempo, Simmer and Heist.
// Every device writes down what was really shown on it, players' phones and the big screen alike. When somebody joins, their phone tells the room, and the host draws what the fewest people there know, and what was longest ago.
// It travels as ans/seen-<game>/<player> = { text }, one letter for every picture, which fits the database rules as they are.
//
// A game joins in with one call in its rules file:   keep('seek', { all: ['farm', 'farm0', …], of: (st) => ['farm', 'farm7'] })
//   all = every key there is, short words. Only ever add at the END: what a phone sends goes by the place in this list.
//   of(st) = the keys of the round on screen, or [] when there's nothing to remember yet.
// Then, in its draw:   leastSeen(['farm', 'fair'], saw)   puts a list in order, the best to play first. saw comes with the draw (whoSaw in host.js).
const GAMES = {};
export const keep = (game, g) => { GAMES[game] = g; };
export const keeps = (game) => !!GAMES[game];

const demo = typeof location !== 'undefined' && /[?&]demo\b/.test(location.search), KEY = demo ? 'gameshow-seen-demo' : 'gameshow-seen', MAX = 80; // the longest text a phone may send
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
let here = null; // private mode: it remembers until the page closes
const own = (game) => { const all = read(), g = GAMES[game]; if (!all[game] && g && g.before) { all[game] = g.before(demo); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* same */ } } return Object.assign({}, all[game], (here || {})[game]); };

/* ---------- writing it down ---------- */
let last = '';
// Call it as often as you like with what's on screen: it only writes when there's a new round.
export function note(game, st) {
  const g = GAMES[game]; if (!g || !st) return false; const L = g.of(st) || [], id = `${st.run}|${st.key}|${L}`; if (!L.length || id === last) return false; last = id;
  const all = read(), t = Date.now(); own(game); all[game] = own(game); here = here || {}; here[game] = here[game] || {}; L.forEach((k) => { all[game][k] = t; here[game][k] = t; }); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* same */ }
  return true;
}

/* ---------- telling the room ---------- */
// One letter each: '-' = never, and then the longer ago, the lower. The steps get bigger: ten minutes at first, months at the end.
const ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', STEP = 3.6;
const letter = (t, now) => (t ? ABC[Math.max(0, ABC.length - 1 - Math.floor(STEP * Math.log2(1 + Math.max(0, now - t) / 6e5)))] : '-');
const time = (c, now) => { const i = ABC.indexOf(c); return i < 0 ? 0 : now - (Math.pow(2, (ABC.length - 1 - i) / STEP) - 1) * 6e5; };
// What this phone sends: { 'seen-seek': '--c9…', 'seen-seek-1': … }
export function tale(game) {
  const g = GAMES[game]; if (!g) return {}; const O = own(game), now = Date.now(), t = g.all.map((k) => letter(O[k], now)).join(''), out = {};
  for (let i = 0; i * MAX < t.length; i++) out[`seen-${game}${i ? `-${i}` : ''}`] = t.slice(i * MAX, (i + 1) * MAX); return out;
}
/* ---------- what the room has seen ---------- */
// ans = everything the phones have sent, people = who's in the room. saw(key) = { n: how many of them have seen it, t: when the last one did, 0 = never }. This device counts too.
export function whoSaw(game, ans = {}, people = []) {
  const g = GAMES[game], now = Date.now(), O = g ? own(game) : {}, all = (g || { all: [] }).all, at = new Map(all.map((k, i) => [k, i]));
  const T = people.map((p) => { let t = ''; for (let i = 0; i * MAX < all.length; i++) t += String(((ans[`seen-${game}${i ? `-${i}` : ''}`] || {})[p] || {}).text || '').padEnd(MAX, '-'); return t; });
  return (k) => { const i = at.get(k), L = T.map((t) => time(t[i], now)).concat(O[k] || 0).filter(Boolean); return { n: L.length, t: Math.max(0, ...L) }; };
}
/** L in the order to play it: what the fewest have seen comes first, then what was longest ago. What's equal is shuffled. */
export function leastSeen(L, saw = () => ({ n: 0, t: 0 })) { return L.map((k) => ({ k, r: Math.random(), ...saw(k) })).sort((a, b) => a.n - b.n || a.t - b.t || a.r - b.r).map((x) => x.k); }
