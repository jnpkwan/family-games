// Shove: two teams of roly-poly toys push each other off a giant thing that falls apart. This file has the teams, the draw of a game, how phones and the big screen talk, and the pictures.
// The places are in shove-places.js, the fight itself in shove-sim.js, how it looks in shove-view.js, the referee in shove.js, the controls in shove-phone.js.
import { keep, leastSeen } from './seen.js';
import { PLACES } from './shove-places.js';
import { GOALS, timesOf, isFinal } from './shove-goals.js';
import { MISSIONS } from './shove-missions.js';
export { ROLES } from './shove-missions.js';
import { ITEMS, GUESTS, partsOf, extrasOf, offerOf } from './shove-extras.js';
export { PLACES };
export { TEAMS, BUMP, gang, toy, HAND, TSINELAS } from './shove-art.js';
export { placeOf } from './shove-places.js';
export { goalOf, sayGoal, longest, isFinal } from './shove-goals.js';
// What a place does, for the card. In a mission the floor stays whole, so then two of them have nothing to say.
export const noteOf = (T, r) => (['pizza', 'choco'].includes(r.m) && timesOf(T, r.g, r.x).calmSeconds > 1e3 ? '' : PLACES[r.m].say);
export { ITEMS, extrasOf, partsOf, offerOf };
export const R = 3.2; // how big a toy is, on a floor of about 80 across
export const short = (n) => { const L = [...String(n)]; return L.length > 12 ? `${L.slice(0, 11).join('').trim()}…` : L.join(''); };
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Every phone remembers the places it has been to (seen.js), so nobody gets one twice on the same night. New places go at the END of PLACES.
keep('shove', { all: Object.keys(PLACES), of: (st) => (st.r && !st.secs && PLACES[st.r.m] && ['fight', 'done'].includes(st.phase) ? [st.r.m] : []) });
// Version 4 is the game: things to grab, guests, missions. host.html?game=shove&old is the one from before, with only shoving. With &v4=whale,yoyo,wedding,pack every round has just those.
export const NEXT = () => { const q = typeof location === 'undefined' ? new URLSearchParams('') : new URLSearchParams(location.search); return q.has('old') ? null : (q.get('v4') || '').split(/[,. ]/).filter(Boolean); };
// The missions are the game, and shoving is how you stop the others: knocking people off never wins a round. Every round is another job for the whole team, new missions and at least one of the older ones (crown, ball, bomb). The practice battle is where everybody learns to shove, and the first round is a mission in a quiet place with nobody visiting.
// Never more than one guest and two kinds of things. One of each goes to one of the thirty places that are trouble enough by themselves: nobody visits there.
// The last round is the final showdown, for when it's two to two: two things to grab, a guest and a floor that goes fast, all at once. So it can only be about something that needs no place of its own near the edge.
const FINALS = ['captain', 'jaws', 'crown'];
export function drawNext(G, saw, want = []) {
  const all = Object.keys(PLACES), has = (L) => want.filter((k) => L.includes(k)), maps = has(all), goals = has(Object.keys(GOALS)), items = has(Object.keys(ITEMS)), guests = has(Object.keys(GUESTS)), tramp = want.includes('tramp'), forced = items.length > 0 || guests.length > 0 || tramp, fair = (g, m) => !(GOALS[g].not || []).includes(m) && !(PLACES[m].not || []).includes(g) && !(GOALS[g].only && !GOALS[g].only.includes(m) && !(GOALS[g].also || []).includes(m));
  // A place that does nothing much by itself has room for a guest that does. Never two troubles at once.
  const quiet = (m) => ['pizza', 'choco', 'flan', 'pancake', 'mooncake', 'halohalo', 'sushi', 'ice', 'trampoline', 'sungka', 'mayon', 'eggs', 'donut'].includes(m), calmly = (m) => quiet(m) || !!PLACES[m].next, likes = { panda: (m, g) => quiet(m) && !['ball', 'videoke', 'jaws'].includes(g), whale: (m, g) => (quiet(m) || (PLACES[m].next && !PLACES[m].tip)) && g !== 'ball', shark: (m, g) => calmly(m) && g !== 'ball' && !job(g), tita: (m, g) => calmly(m) && g !== 'photo' };
  const used = [], seed = () => 1 + Math.floor(Math.random() * 9999), N = G.shove.rounds, job = (g) => g === 'pack' || !!MISSIONS[g], fin = want.length ? '' : mix(FINALS)[0], F = fin ? N - 1 : N, jobs = mix(['pack', ...Object.keys(MISSIONS)]).filter((k) => k !== fin), K = mix(['crown', 'ball', 'bomb']).filter((k) => k !== fin), many = Math.min(jobs.length, F - 1), old = K.slice(0, F - many), kinds = [jobs[0], ...mix([...jobs.slice(1, many), ...old]).slice(0, F - 1), ...(fin ? [fin] : [])].map((k, i) => (goals.length ? goals[i % goals.length] : k));
  // Who comes when, so that everybody gets a place that suits them. A place that was asked for always wins.
  const where = (i, g, q) => { const ok = (m) => !used.includes(m) && fair(g, m) && (!q || likes[q](m, g)), one = maps.find((m) => !used.includes(m) && fair(g, m)) || (maps.length && maps.find((m) => fair(g, m))), pool = (f) => leastSeen(all.filter((m) => ok(m) && f(m)), saw), L = one ? [] : i === 0 ? pool((m) => PLACES[m].calm && quiet(m)) : wild[i] ? pool((m) => (job(g) || g === 'ball' ? !calmly(m) : !GOALS.pack.only.includes(m) && !GOALS.pack.also.includes(m))) : pool(job(g) || (fin && i === N - 1) ? quiet : calmly); /* been to all of those tonight? Then somewhere new, even if the guest has to skip that one */ if (L[0] && saw && saw(L[0]).n > 0) { const o = pool((m) => (i || !PLACES[m].next) && (i || PLACES[m].calm || quiet(m)))[0]; if (o && saw(o).n < saw(L[0]).n) return o; } return one || L[0]; };
  const wild = kinds.map((g) => (g === old[0] || g === jobs[1]) && !goals.length), calmJob = fin ? -1 : kinds.indexOf(jobs[2]); /* one mission has a thing to grab instead of a guest */ let who = [], M = []; for (let i = 0; i < 400; i++) { who = guests.length ? kinds.map((_, j) => guests[j % guests.length]) : ['', ...mix(Object.keys(GUESTS))].map((k, j) => (wild[j] || j === calmJob || (fin && j === N - 1) ? '' : k)); if (forced && !guests.length) who = []; used.length = 0; M = kinds.map((g, j) => { const m = where(j, g, who[j]); if (m) used.push(m); return m; }); if (M.every(Boolean)) break; } M = M.map((m, j) => m || where(j, kinds[j], '') || 'pizza');
  const bag = mix(Object.keys(ITEMS).filter((k) => k !== 'box')), first = ['yoyo', 'walis'][Math.floor(Math.random() * 2)], order = [first, ...bag.filter((k) => k !== first)];
  return { rounds: kinds.map((g, i) => { const m = M[i]; if (fin && i === N - 1) return { m, s: seed(), g, x: [order[3], order[4], mix(['panda', 'whale', 'tita']).find((k) => likes[k](m, g)), 'final'].filter(Boolean).join() }; const came = who[i] || (g === old[0] && !goals.length && !forced && (calmly(m) || PLACES[m].next) ? mix(['shark', ...Object.keys(GUESTS)]).find((k) => likes[k](m, g)) : ''), q = came && (forced || likes[came](m, g)) ? came : '', L = forced ? [...items, q, tramp ? 'tramp' : ''] : job(g) ? [i === calmJob && !goals.length ? order[i] : q] : [order[i], i === N - 1 ? 'box' : '', q, i > 0 && quiet(m) && g !== 'ball' && !job(g) ? 'tramp' : '']; return { m, s: seed(), g, x: [...L, want.includes('final') ? 'final' : ''].filter(Boolean).join() || 'none' }; }) };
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
// n = how far they've climbed or how far the next throw is loaded, 0 to 100. hits and kos only ever go up, so a lost message doesn't lose one. back = they may still come back. by = who got them. role = b, c, g or p: they have the bomb, the crown or a present, or they're the giant. item = what they hold (shove-extras.js), uses = how often it still works.
export const HOW = 'uhfo';
// prey = would a press hit somebody? 0 = nobody there, 1 = yes, 2 = and they'd go over the edge, 3 = they're hanging on and it finishes them.
export const preyOf = (a) => (!a ? 0 : a.hang ? 3 : a.off ? 2 : 1);
export const packMe = (p) => [p.how, Math.round(p.n * 100), p.hits, p.kos, p.saves, p.back ? 1 : 0, p.by || '', p.role || '', (p.lands || 0) % 1000, p.prey || 0, p.item || '', p.uses || 0].join();
export const readMe = (t) => { const [how, n, hits, kos, saves, back, by, role, lands, prey, item, uses] = String(t).split(','); return HOW.includes(how) && how ? { how, n: (+n || 0) / 100, hits: +hits || 0, kos: +kos || 0, saves: +saves || 0, back: +back || 0, by: by || '', role: role || '', lands: +lands || 0, prey: +prey || 0, item: ITEMS[item] ? item : '', uses: +uses || 0 } : null; };
