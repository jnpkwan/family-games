// Which mansions a game goes through. Nobody gets the same one twice while there are others left (seen.js).
import { MAPS, START } from './heist-maps.js';
import { CHAOS } from './heist-rules.js';
import { keep, leastSeen } from './seen.js';
const IDS = MAPS.map((m) => m.id);
// What a phone remembers goes by the place in this list, so the mansions after the first 24 go behind the chaos.
keep('heist', { all: [...IDS.slice(0, 24), ...CHAOS, ...IDS.slice(24)], of: (st) => (st.r && st.r.m && /^j-\d/.test(st.key) ? [st.r.m, st.tw].filter((k) => k && (IDS.includes(k) || CHAOS.includes(k))) : []) });
// The very first one a room plays is Lola's House: plain rooms, plain doors. s = what the treasure is drawn from, the same for both teams.
export function drawHeist(G, saw, want = []) {
  const ours = leastSeen(IDS.filter((m) => want.includes(m)), saw), rest = leastSeen(IDS.filter((m) => !ours.includes(m)), saw), fresh = !saw || IDS.every((m) => !saw(m).n); let L = [...ours, ...rest]; if (fresh && !ours.length) L = [START, ...L.filter((m) => m !== START)];
  // The last mansion is only played when it decides the game, and that one is chaos.
  const n = G.heist.rounds, tw = G.twists && n > 1 && leastSeen(CHAOS.filter((k) => (G.heist.twists || {})[k]), saw)[0];
  return { rounds: L.slice(0, n).map((m, i) => Object.assign({ m, s: 1 + Math.floor(Math.random() * 1e9) }, tw && i === n - 1 ? { tw } : {})) };
}
