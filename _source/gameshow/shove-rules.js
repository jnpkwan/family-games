// Shove: two teams of roly-poly toys push each other off a giant thing that falls apart. This file has the teams, the draw of a game, how phones and the big screen talk, and the pictures.
// The places are in shove-places.js, the fight itself in shove-sim.js, how it looks in shove-view.js, the referee in shove.js, the controls in shove-phone.js.
import { keep, leastSeen } from './seen.js';
import { PLACES } from './shove-places.js';
import { GOALS } from './shove-goals.js';
export { PLACES };
export { TEAMS, BUMP, gang, toy, HAND, TSINELAS } from './shove-art.js';
export { placeOf } from './shove-places.js';
export { goalOf, sayGoal, longest } from './shove-goals.js';
export const R = 3.2; // how big a toy is, on a floor of about 80 across
export const short = (n) => { const L = [...String(n)]; return L.length > 12 ? `${L.slice(0, 11).join('').trim()}…` : L.join(''); };
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Every phone remembers the places it has been to (seen.js), so nobody gets one twice on the same night. New places go at the END of PLACES.
keep('shove', { all: Object.keys(PLACES), of: (st) => (st.r && !st.secs && PLACES[st.r.m] && ['fight', 'done'].includes(st.phase) ? [st.r.m] : []) });
// Five places. The first is one of the calm ones, so everybody can find their feet.
export function drawShove(G, saw, want = []) {
  const all = Object.keys(PLACES), ours = mix(all.filter((m) => want.includes(m))), L = [...ours, ...leastSeen(all.filter((m) => !ours.includes(m)), saw)], n = (m) => (ours.includes(m) ? -1 : saw ? saw(m).n : 0), calm = (m) => (PLACES[m].calm ? 1 : 0), N = G.shove.rounds;
  // Round one is where everybody learns to shove, so it's a quiet place, but never one they've had tonight for that. The other quiet ones wait for the next game's round one.
  const first = L.find((m) => calm(m) && n(m) <= n(L[N - 1])) || L[0], five = [first, ...L.filter((m) => m !== first).sort((a, b) => n(a) - n(b) || calm(a) - calm(b)).slice(0, N - 1)];
  // And five ways to win (shove-goals.js), never the same one twice. The first is always the plain one, which is where everybody learns to shove. The others go where they make sense.
  const rest = five.filter((m) => m !== first), goals = Object.keys(GOALS).filter((g) => g !== 'stand'), fits = (g, m) => !(GOALS[g].not || []).includes(m) && !(PLACES[m].not || []).includes(g); let kinds = mix(goals).slice(0, rest.length); for (let i = 0; i < 60 && !rest.every((m, j) => fits(kinds[j % kinds.length], m)); i++) kinds = mix(goals).slice(0, rest.length);
  // None of tonight's places takes the ball: the places stay, and somebody else has to go.
  rest.forEach((m, j) => { if (!fits(kinds[j % kinds.length], m)) { const o = L.find((x) => !five.includes(x) && !rest.includes(x) && fits(kinds[j % kinds.length], x)); if (o) rest[j] = o; } });
  return { rounds: [first, ...rest].map((m, i) => ({ m, s: 1 + Math.floor(Math.random() * 9999), g: i ? kinds[(i - 1) % kinds.length] : 'stand' })) };
}

/* ---------- what goes back and forth ---------- */
// A phone sends its stick and its one button: which way (0-255), how far (0-100), held down or not, and how often it was pressed. A quick tap can fall between two messages, so the count is what matters.
export const packPad = (p) => [Math.round(((p.a / (Math.PI * 2)) % 1 + 1) % 1 * 255), Math.round(Math.min(1, p.m) * 100), p.fire ? 1 : 0, p.taps % 256].join();
export const readPad = (t) => { const [a, m, f, n] = String(t).split(',').map(Number); return [a, m, f, n].every((x) => x >= 0 && x < 256) ? { a: a / 255 * Math.PI * 2, m: Math.min(1, m / 100), fire: !!f, taps: n } : null; };
// How somebody is doing, for their own phone. How: u = on their feet, h = hanging on the edge, f = falling, o = out, on a saucer.
// n = how far they've climbed or how far the next throw is loaded, 0 to 100. hits and kos only ever go up, so a lost message doesn't lose one. back = they may still come back. by = who got them. role = b, c or g: they have the bomb or the crown, or they're the giant.
export const HOW = 'uhfo';
// prey = would a press hit somebody? 0 = nobody there, 1 = yes, 2 = and they'd go over the edge, 3 = they're hanging on and it finishes them.
export const preyOf = (a) => (!a ? 0 : a.hang ? 3 : a.off ? 2 : 1);
export const packMe = (p) => [p.how, Math.round(p.n * 100), p.hits, p.kos, p.saves, p.back ? 1 : 0, p.by || '', p.role || '', (p.lands || 0) % 1000, p.prey || 0].join();
export const readMe = (t) => { const [how, n, hits, kos, saves, back, by, role, lands, prey] = String(t).split(','); return HOW.includes(how) && how ? { how, n: (+n || 0) / 100, hits: +hits || 0, kos: +kos || 0, saves: +saves || 0, back: +back || 0, by: by || '', role: role || '', lands: +lands || 0, prey: +prey || 0 } : null; };
