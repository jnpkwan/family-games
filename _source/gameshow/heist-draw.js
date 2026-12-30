// Which mansions a game goes through. Nobody gets the same one twice while there are others left (seen.js).
import { MAPS, START } from './heist-maps.js';
import { keep, leastSeen } from './seen.js';
const IDS = MAPS.map((m) => m.id);
keep('heist', { all: IDS, of: (st) => (st.r && st.r.m && /^j-\d/.test(st.key) ? [st.r.m] : []) });
// The very first one a room plays is Lola's House: plain rooms, plain doors. s = what the treasure is drawn from, the same for both teams.
export function drawHeist(G, saw, want = []) {
  const ours = leastSeen(IDS.filter((m) => want.includes(m)), saw), rest = leastSeen(IDS.filter((m) => !ours.includes(m)), saw), fresh = !saw || IDS.every((m) => !saw(m).n); let L = [...ours, ...rest]; if (fresh && !ours.length) L = [START, ...L.filter((m) => m !== START)];
  return { rounds: L.slice(0, G.heist.rounds).map((m) => ({ m, s: 1 + Math.floor(Math.random() * 1e9) })) };
}
