// Shove: two teams of roly-poly toys push each other off a giant thing that falls apart. This file has the teams, the draw of a game, how phones and the big screen talk, and the pictures.
// The places are in shove-places.js, the fight itself in shove-sim.js, how it looks in shove-view.js, the referee in shove.js, the controls in shove-phone.js.
import { keep, leastSeen } from './seen.js';
import { PLACES, STILL, isStill } from './shove-places.js';
import { GOALS, timesOf, isFinal } from './shove-goals.js';
import { MISSIONS } from './shove-missions.js';
export { ROLES } from './shove-missions.js';
import { ITEMS, GUESTS, partsOf, extrasOf } from './shove-extras.js';
export { PLACES };
export { TEAMS, BUMP, gang, toy, HAND, TSINELAS } from './shove-art.js';
export { placeOf } from './shove-places.js';
export { goalOf, sayGoal, longest, isFinal } from './shove-goals.js';
export { scoreCard } from './shove-plus.js';
// What a place does, for the card. In a mission the floor stays whole, so then two of them have nothing to say.
export const noteOf = (T, r) => (isFinal(r.x) ? 'The floor falls away, piece by piece.' : isStill(r.x) ? 'It stays still.' : ['pizza', 'choco'].includes(r.m) && timesOf(T, r.g, r.x).calmSeconds > 1e3 ? '' : PLACES[r.m].say);
export { ITEMS, extrasOf, partsOf };
export const R = 3.2; // how big a toy is, on a floor of about 80 across
export const short = (n) => { const L = [...String(n)]; return L.length > 12 ? `${L.slice(0, 11).join('').trim()}…` : L.join(''); };
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Every phone remembers the places it has been to (seen.js), so nobody gets one twice on the same night. New places go at the END of PLACES.
keep('shove', { all: Object.keys(PLACES), of: (st) => (st.r && !st.secs && PLACES[st.r.m] && ['fight', 'done'].includes(st.phase) ? [st.r.m] : []) });
// The game is missions. host.html?game=shove&old is the one from before, with only shoving. With &v4=wedding,pack every round has just those, and &v4=captain,final,drum is a last round.
export const NEXT = () => { const q = typeof location === 'undefined' ? new URLSearchParams('') : new URLSearchParams(location.search); return q.has('old') ? null : (q.get('v4') || '').split(/[,. ]/).filter(Boolean); };
// The missions are the game, and shoving is how you stop the others: knocking people off never wins a round. Every round is another job for the whole team, new missions and at least one of the older ones (crown, ball, bomb). The practice battle is where everybody learns to shove, and the first round is a mission in a quiet place with nobody visiting.
// One round a night has no mission: the shove-off, where everybody you knock off is a point. It's round three or four.
// Rounds one and two are on a still floor (STILL in shove-places.js: the same floor, and it does nothing), so there's only the mission to look at. Rounds three and four have a floor with a trick, and that's all: one mission, one trick. The last round is for when it's two to two: a still floor again, but it falls away piece by piece. So it can only be about something that needs no place of its own near the edge.
// What a round has goes into x: still, final or none. Things to grab, guests and trampolines anywhere (shove-extras.js) are not in the game any more. They only come when a test asks for them by name.
const FINALS = ['captain', 'jaws', 'crown'];
export function drawNext(G, saw, want = []) {
  const all = Object.keys(PLACES), has = (L) => want.filter((k) => L.includes(k)), maps = has(all), goals = has(Object.keys(GOALS)), more = [...has(Object.keys(ITEMS)), ...has(Object.keys(GUESTS)).slice(0, 1), ...has(['tramp'])], N = G.shove.rounds, seed = () => 1 + Math.floor(Math.random() * 9999);
  // Which floors a round can be on. A still one is fine for every mission, unless it says no to the shape of it.
  const free = (g, m) => !(GOALS[g].not || []).includes(m) && !(PLACES[m].not || []).includes(g), fair = (g, m, still) => free(g, m) && (still ? m !== 'donut' || !GOALS[g].only || GOALS[g].only.includes(m) : !GOALS[g].only || GOALS[g].only.includes(m) || (GOALS[g].also || []).includes(m)), BARE = ['pizza', 'choco', 'donut']; // these three have no trick at all
  const fin = want.length ? '' : mix(FINALS)[0], jobs = mix(['pack', ...Object.keys(MISSIONS)]).filter((k) => k !== fin && k !== 'brawl'), old = mix(['crown', 'ball', 'bomb']).filter((k) => k !== fin)[0], kinds = goals.length ? Array.from({ length: N }, (_, i) => goals[i % goals.length]) : [jobs[0], jobs[1], ...mix(['brawl', Math.random() < .6 ? old : jobs[2]]), fin || jobs[3]].slice(0, N);
  // Some floors are too odd for a mission that needs room. The older ones (crown, ball, bomb) go there first, or nobody would ever see them.
  const odd = (m) => (GOALS.pack.only.includes(m) || GOALS.pack.also.includes(m) ? 0 : 1), used = [], calm = (i) => i < 2 || i === N - 1, pick = (i, g) => { const one = maps.find((m) => !used.includes(m) && fair(g, m)) || maps.find((m) => fair(g, m)) || maps.find((m) => !used.includes(m) && fair(g, m, true)); if (one) return one; const L = leastSeen((calm(i) ? STILL : all.filter((m) => !BARE.includes(m))).filter((m) => !used.includes(m) && fair(g, m, calm(i))), saw), n = (m) => (saw ? saw(m).n : 0); if (!calm(i) && !GOALS[g].only && g !== 'ball') L.sort((a, b) => n(a) - n(b) || odd(b) - odd(a)); return L[0] || 'pizza'; };
  // The mission with the fewest places to go to picks first, or the others take them.
  const M = []; kinds.map((g, i) => [i, calm(i) ? 99 : all.filter((m) => fair(g, m)).length]).sort((a, b) => a[1] - b[1]).forEach(([i]) => { M[i] = pick(i, kinds[i]); used.push(M[i]); });
  return { rounds: kinds.map((g, i) => ({ m: M[i], s: seed(), g, x: [...more, (fin && i === N - 1) || want.includes('final') ? 'final' : '', STILL.includes(M[i]) && (want.includes('still') || (!maps.includes(M[i]) && calm(i)) || !fair(g, M[i])) ? 'still' : ''].filter(Boolean).join() || 'none' })) };
}
// Five places. The first is one of the calm ones, so everybody can find their feet.
export function drawShove(G, saw, want = []) {
  const next = NEXT(); if (next) return drawNext(G, saw, next); const all = Object.keys(PLACES).filter((m) => !PLACES[m].next), ours = mix(all.filter((m) => want.includes(m))), L = [...ours, ...leastSeen(all.filter((m) => !ours.includes(m)), saw)], n = (m) => (ours.includes(m) ? -1 : saw ? saw(m).n : 0), calm = (m) => (PLACES[m].calm ? 1 : 0), N = G.shove.rounds;
  // Round one is where everybody learns to shove, so it's a quiet place, but never one they've had tonight for that. The other quiet ones wait for the next game's round one.
  const first = L.find((m) => calm(m) && n(m) <= n(L[N - 1])) || L[0], five = [first, ...L.filter((m) => m !== first).sort((a, b) => n(a) - n(b) || calm(a) - calm(b)).slice(0, N - 1)];
  // And five ways to win (shove-goals.js), never the same one twice. The first is always the plain one, which is where everybody learns to shove. The others go where they make sense.
  const rest = five.filter((m) => m !== first), goals = Object.keys(GOALS).filter((g) => g !== 'stand' && !GOALS[g].next), fits = (g, m) => !(GOALS[g].not || []).includes(m) && !(PLACES[m].not || []).includes(g); let kinds = mix(goals).slice(0, rest.length); for (let i = 0; i < 60 && !rest.every((m, j) => fits(kinds[j % kinds.length], m)); i++) kinds = mix(goals).slice(0, rest.length);
  // None of tonight's places takes the ball: the places stay, and somebody else has to go.
  rest.forEach((m, j) => { if (!fits(kinds[j % kinds.length], m)) { const o = L.find((x) => !five.includes(x) && !rest.includes(x) && fits(kinds[j % kinds.length], x)); if (o) rest[j] = o; } });
  return { rounds: [first, ...rest].map((m, i) => ({ m, s: 1 + Math.floor(Math.random() * 9999), g: i ? kinds[(i - 1) % kinds.length] : 'stand' })) };
}

/* ---------- what goes back and forth ---------- */
// A phone sends its stick and its one button: which way (0-255), how far (0-100), held down or not, and how often it was pressed. A quick tap can fall between two messages, so the count is what matters.
export const packPad = (p) => [Math.round(((p.a / (Math.PI * 2)) % 1 + 1) % 1 * 255), Math.round(Math.min(1, p.m) * 100), p.fire ? 1 : 0, p.taps % 256].join();
export const readPad = (t) => { const [a, m, f, n] = String(t).split(',').map(Number); return [a, m, f, n].every((x) => x >= 0 && x < 256) ? { a: a / 255 * Math.PI * 2, m: Math.min(1, m / 100), fire: !!f, taps: n } : null; };
// How somebody is doing, for their own phone. How: u = on their feet, h = hanging on the edge, f = falling, o = out, on a saucer.
// n = how far they've climbed or how far the next throw is loaded, 0 to 100. hits and kos only ever go up, so a lost message doesn't lose one. back = they may still come back. by = who got them. role = b, c, g or p: they have the bomb, the crown or a present, or they're the giant. item = what they hold (shove-extras.js), uses = how often it still works, goals = how often they scored.
export const HOW = 'uhfo';
// prey = would a press hit somebody? 0 = nobody there, 1 = yes, 2 = and they'd go over the edge, 3 = they're hanging on and it finishes them.
export const preyOf = (a) => (!a ? 0 : a.hang ? 3 : a.off ? 2 : 1);
export const packMe = (p) => [p.how, Math.round(p.n * 100), p.hits, p.kos, p.saves, p.back ? 1 : 0, p.by || '', p.role || '', (p.lands || 0) % 1000, p.prey || 0, p.item || '', p.uses || 0, Math.floor((p.goals || 0) + 1e-6) % 1000].join();
export const readMe = (t) => { const [how, n, hits, kos, saves, back, by, role, lands, prey, item, uses, goals] = String(t).split(','); return HOW.includes(how) && how ? { how, n: (+n || 0) / 100, hits: +hits || 0, kos: +kos || 0, saves: +saves || 0, back: +back || 0, by: by || '', role: role || '', lands: +lands || 0, prey: +prey || 0, item: ITEMS[item] ? item : '', uses: +uses || 0, goals: +goals || 0 } : null; };
