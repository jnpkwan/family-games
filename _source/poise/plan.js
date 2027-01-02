// What a game of Poise is made of: how hard, which five mountains and which surprises. No page in here.
// This computer remembers what was played, and nothing comes back on the same night while there's something new left. A night is 14 hours, as in the other games.
import { MAPS, LIST, WIDE, measure } from './maps.js';
export const NIGHT = 14 * 36e5, ROUNDS = 5;
// ease = how wide the tunnels are, kind = how much of the wall a ball may graze, still = how far a hand may move while he looks, noise = how loud a crack is, line = a dotted line to follow, maps = how long and crooked the way out is, round by round (1 to 3, maps.js), visits = how often somebody gets in the way in a round.
export const LEVELS = {
  easy: { name: 'Soft snow', note: 'Wide tunnels, and a dotted line to follow', ease: 1.3, kind: 1.5, still: 1.3, noise: .6, line: 1, maps: [1, 1, 1, 2, 2], visits: 0 },
  medium: { name: 'Thin ice', note: 'Narrower, and every surprise can happen', ease: 1, kind: 1, still: 1, noise: 1, maps: [1, 2, 2, 3, 3], visits: 1 },
  hard: { name: 'Deep freeze', note: 'Narrow and crooked, and he sleeps badly', ease: .82, kind: .8, still: .85, noise: 1.5, maps: [2, 2, 3, 3, 3], visits: 2 }
};
// A surprise for every round but the first. [name, what it does]. room = how much wider the tunnels get for it. more = needs this many players. try = it takes some getting used to, so everybody tries it first and nothing counts. not = not at these levels.
export const TWISTS = {
  dark: { name: 'Brownout', say: 'Your tongs are the only light.', room: 1.12 },
  string: { name: 'On a string', say: 'Every ball dangles and swings. Go slowly.', room: 1.22, try: 1, not: ['easy'] },
  sway: { name: 'Shaky ground', say: 'The whole mountain sways from side to side.', room: 1.15 },
  gust: { name: 'Big snores', say: 'When he breathes out, the wind takes your ball along. Lean against it.', room: 1.15 },
  mirror: { name: 'Mirror, mirror', say: 'Left is right, and right is left.', room: 1.35, try: 1, not: ['easy'] },
  pair: { name: 'Two to lift', say: 'The big golden ones need two pairs of tongs. Find a partner!', room: 1.12, try: 1, more: 2 },
  melt: { name: 'Meltdown', say: 'A ball starts at double points, and melts while you hold it.', room: 1 },
  gold: { name: 'Gold rush', say: 'Every ball is gold, and worth double.', room: 1 },
  light: { name: 'Light sleeper', say: 'He had coffee. He’ll wake up again and again.', room: 1.05 }
};
export const AVALANCHE = { name: 'Avalanche', say: 'Another surprise every 12 seconds. Triple points!', room: 1.12 }, EVERY = 12, QUICK = ['dark', 'gust', 'sway', 'gold', 'light'];
// From round to round it gets narrower, and the way out gets longer. clear = the room on each side of a middle-sized ball.
export const CLEAR = [.054, .047, .043, .04, .038], WORTH = [1, 2, 2, 2, 3]; const BALL = .032;
export const halfOf = (r, V, k, room = 1, ball = BALL) => (r.clear * V.ease * room * Math.max(.9, k) + ball) * WIDE;
// A longer way out gets more time: about 45 seconds for the short ones and 70 for the longest.
const time = (len) => 5 * Math.round((30 + 18 * len) / 5);

const mix = (L, rnd) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** past = { name: when it was played last }, at = { wide, k } of this screen. Gives the rounds of one game: { n, map, tw, len, clear, worth, secs }. */
export function plan(level, past = {}, { at = {}, players = 2, now = Date.now(), rnd = Math.random, maps = [], twists = [] } = {}) {
  const V = LEVELS[level] || LEVELS.medium, old = (k) => (now - (past[k] || 0) < NIGHT ? past[k] : 0), M = {}, size = (id) => M[id] || (M[id] = measure(id, at, halfOf({ clear: CLEAR[3] }, V, at.k || 1, 1.1)));
  // New tonight comes first, then what fits this screen, then what's as hard as it should be. So a level that has run out borrows from the others before anything comes back.
  const left = mix(LIST, rnd), five = V.maps.map((want, i) => { const id = maps[i] || [...left].sort((a, b) => old(a) - old(b) || (size(a).fit < .84) - (size(b).fit < .84) || Math.abs(MAPS[a].hard - want) - Math.abs(MAPS[b].hard - want))[0]; left.splice(left.indexOf(id), 1); return id; });
  if (!maps.length) five.sort((a, b) => size(a).len - size(b).len);
  const kinds = [...twists, ...mix(Object.keys(TWISTS), rnd).filter((k) => !twists.includes(k) && !(TWISTS[k].not || []).includes(level) && players >= (TWISTS[k].more || 1)).sort((a, b) => old(`tw-${a}`) - old(`tw-${b}`))];
  return five.map((map, i) => { const tw = twists.length ? twists[i % twists.length] : !i ? '' : i === ROUNDS - 1 ? 'avalanche' : kinds[i - 1]; return { n: i + 1, map, tw, len: size(map).len, clear: CLEAR[i], worth: WORTH[i], secs: time(size(map).len) }; });
}
export const twistOf = (tw) => (tw === 'avalanche' ? AVALANCHE : TWISTS[tw]);
