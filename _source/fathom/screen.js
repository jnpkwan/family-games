// The big screen of Abyss: who's in, a lane for every crew, the trench, the dark, the scores. The game's rules are in rules.js, the drawings in art.js, the three jobs in jobs.js.
/* global FATHOM_VERSION */
import { familyGame } from '../family/big.js';
import { bigCard } from '../family/card.js';
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, initial, watchFaces, bobs } from '../gameshow/faces.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { HALF } from '../pointer/fit.js';
import { edge, arrow } from '../pointer/edge.js';
import { makeGlide } from '../pointer/glide.js';
import { makeHealth } from '../pointer/health.js';
import { makeSpots } from '../pointer/spots.js';
import { performance, setTimeout as later } from '../gameshow/pause.js';
import { makeGame, makeMate, crewsFor, jobOf, meters, wayUp, JOBS, ROUNDS, DRILL, D0, R, M, LEVEL, pace } from './rules.js';
import { SITES, choose } from './sites.js';
import { unpack, makeClock } from '../pointer/wire.js';
import { tellPack, bitRead, ROUND } from './say.js';
import { LOOK, CREWS, pic, scene } from './jobs.js';
import * as A from './art.js';
import { makeSound } from './sound.js';

let ahead = 0; // after a reload the clock of the game goes on where it was
const $ = (id) => document.getElementById(id), now = () => window.performance.now(), sec = () => performance.now() / 1000 + ahead, store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* until this page closes */ } } };
// The page around this one (../family/big.js) has the room, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where they point.
const family = familyGame({ game: 'fathom', next, players: (all) => seen(all) }), snd = makeSound(1.5, family.sound);
snd.crowd(() => game.crews.length > 2); let mode = 'warm', from = 0, count = 0, cardTill = 0, overAt = 0; const card = bigCard({ ink: '#101F3C', tint: '#EAF4F8' });
const P = {}, mind = {}, view = {}, back = $('back'), stage = $('stage'), front = $('front'), bx = back.getContext('2d'), x = stage.getContext('2d'), sx = front.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name), here = (p) => now() - p.heard < 4000, active = (p) => here(p) && ['p', 'f'].includes(p.how);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = FATHOM_VERSION; keepAwake();

/* ---------- what happens, and what it looks and sounds like ---------- */
const words = [], bits = [], BEASTS = { jelly: 'a jellyfish', eel: 'an eel', squid: 'an octopus' }; // things in a lane keep the depth they're at, so they stay in the water while it goes by
const say = (c, X, Y, text, color, big = 1) => { words.push({ c, x: X, y: Y, text, color, big, t: sec() }); if (words.length > 24) words.shift(); };
const foam = (c, X, Y, n, s = 1) => { for (let i = 0; i < n; i++) bits.push({ c, x: X + (Math.random() - .5) * .04 * s, y: Y + (Math.random() - .5) * .03 * s, vx: (Math.random() - .5) * .08 * s, vy: -(.05 + Math.random() * .1), r: (.003 + Math.random() * .006) * s, t: sec(), l: .7 + Math.random() * .9 }); if (bits.length > 260) bits.splice(0, bits.length - 260); };
const shout = (c, s, hot) => { const e = document.querySelectorAll('#notes p')[c]; if (!e) return; e.textContent = s; e.className = ''; void e.offsetWidth; e.className = hot ? 'on hot' : 'on'; };
const told = {}, once = (k, c, s) => { if (told[k]) return; told[k] = 1; shout(c, s); };
// With four crews there's twice as much going on: fewer words, and fewer sounds (crowd in sound.js).
const busy = () => game.crews.length > 2;
function emit(e) {
  const c = e.crew === undefined ? -1 : e.crew, C = (c >= 0 && CREWS[sideOf(c)]) || { color: '#fff', name: '' };
  if (e.type === 'kick') { snd.swoosh(); foam(c, e.x, e.y, 6); }
  if (e.type === 'air') { snd.bubbles(5); foam(c, e.x, e.y, 5); if (c >= 0 && !busy()) say(c, e.x, e.y, '+ air', '#D8F6F4', .7); }
  if (e.type === 'shoot') snd.shoot(); if (e.type === 'hit') { snd.kick(); foam(c, e.x, e.y, 6); if (!busy()) say(c, e.x, e.y - .05, 'Once more!', C.color, .7); } if (e.type === 'gone') { snd.steal(); foam(c, e.x, e.y, 12, 1.4); }
  if (e.type === 'sent') { snd.steal(); foam(c, e.x, e.y, 12, 1.4); say(c, e.x, e.y - .05, `To ${CREWS[sideOf(e.to)].name}!`, CREWS[sideOf(e.to)].color, .95); if (!game.drilling) once(`sent${c}`, c, 'What you shoot goes to the other team'); }
  if (e.type === 'land') { snd.chase(); const q = game.crews[c]; if (!game.drilling && sec() > (q.warnedOf || 0) + 9) { q.warnedOf = sec(); shout(c, `${CREWS[sideOf(e.from)].name} sent ${BEASTS[e.kind]}!`, true); } }
  if (e.type === 'oops') { snd.lose(); say(c, e.x, e.y, 'Not the turtle!', C.color, .9); } if (e.type === 'miss') foam(c, e.x, e.y, 2);
  if (e.type === 'hurt') { snd.lose(); foam(c, e.x, e.y, 14, 1.5); say(c, e.x, e.y - .06, { bad: 'Bad air!', lure: 'That wasn’t a bubble!' }[e.why] || '− air', '#FFB0F0', .95); const v = view[`c${c}`]; if (v) v.shake = sec(); }
  if (e.type === 'wall') { snd.kick(); foam(c, e.x, e.y, 8); say(c, e.x, e.y - .05, 'Bonk!', C.color, .8); } if (e.type === 'snap') snd.chase();
  if (e.type === 'free') { snd.home(e.worth * 4); foam(c, e.x, e.y, 14, 1.6); say(c, e.x, e.y - .04, `+${e.worth}`, '#FFC93C', .9 + Math.min(.7, e.worth / 80)); if (!game.drilling) once(`free${c}`, c, 'Free! It counts once you’re back up for air'); }
  if (e.type === 'hurry') { snd.play('beep'); game.crews.forEach((q) => shout(q.i, `${R.hurry} seconds! Back to the boat`, true)); }
  if (e.type === 'ink') { snd.ink(); shout(c, 'Ink! All of you, tap it off', true); } if (e.type === 'wipe') snd.kick(); if (e.type === 'wiped') { snd.play('sparkle'); shout(c, 'You can see again'); }
  if (e.type === 'ride') { snd.play('sparkle'); say(c, e.x, e.y - .08, 'Turtle ride!', C.color); }
  if (e.type === 'turn' && game.called(game.crews[c])) snd.heart();
  if (e.type === 'safe') { snd.splash(); snd.home(200); foam(c, e.x, .01, 16, 1.6); say(c, game.lane / 2, .22, `+${e.pts}`, C.color, 2.4); shout(c, game.left > R.hurry ? 'Breathe in! And down again' : 'Back in the boat!'); }
  if (e.type === 'out') { snd.gasp(); say(c, e.x, e.y - .1, e.late ? 'Too late!' : 'Out of air!', '#FFB0F0', 1.3); shout(c, e.lost ? `${e.lost} points gone` : e.late ? 'Time’s up' : 'New air, next try', true); }
  if (e.type === 'half') { snd.kick(); foam(c, e.x, e.y, 6); say(c, e.x, e.y - .06, 'Now the other harpoon!', '#FFC93C', .9); } if (e.type === 'snip') { snd.play('step'); foam(c, e.x, e.y, 8); once(`snip${c}`, c, 'The net is open! Rescuer, swim there'); } if (e.type === 'tear') { snd.kick(); foam(c, e.x, e.y, 4); }
  // The twists (sites.js).
  if (e.type === 'lift') { snd.bubbles(6); shout(c, 'Up you go! And air for everybody'); } if (e.type === 'blocked') { snd.kick(); shout(c, 'Rocks! Shoot and ram them', true); } if (e.type === 'crack') { snd.kick(); foam(c, e.x, e.y - .05, 5); } if (e.type === 'broken') { snd.lose(); snd.play('good'); foam(c, game.lane / 2, e.y, 30, 5); say(c, game.lane / 2, e.y, 'Through!', C.color, 1.5); }
  if (e.type === 'iced') { snd.kick(); say(c, e.x, e.y + .05, 'Ice!', '#D8F6F4', 1); shout(c, 'Find the hole. Look for the sun', true); }
  if (e.type === 'slash') { snd.shoot(); foam(c, e.x, e.y, 5); say(c, e.x + (Math.random() - .5) * .12, e.y - .08, `+${e.worth}`, '#FFC93C', .8); if (e.left === 3) game.crews.forEach((q) => shout(q.i, 'Three more cuts!', true)); } if (e.type === 'prize') { snd.play('fanfare'); foam(c, e.x, e.y, 26, 3); say(c, e.x, e.y - .05, `+${e.worth}`, '#FFC93C', 2); game.crews.forEach((q) => shout(q.i, q.side === sideOf(c) ? 'The whale is yours! Get up for air' : `${C.name} got the whale`, q.side !== sideOf(c))); }
  if (e.type === 'swap') { snd.steal(); snd.play('step'); man(); game.crews.forEach((q) => { foam(q.i, game.lead(q).x, game.lead(q).y - .15, 24, 3); shout(q.i, 'New jobs! Look at your phone', true); q.spun = sec(); }); inNow().forEach((p) => tellOne(p)); }
  // The practice dive.
  if (e.type === 'step') { snd.play('step'); man(); teach(); } if (e.type === 'did') { snd.play('sparkle'); if (e.step === 0) say(c, game.lead(game.crews[c]).x, game.lead(game.crews[c]).y, 'Good!', C.color, 1.4); teach(); } if (e.type === 'practiced') { snd.splash(); foam(c, game.lane / 2, .01, 16, 1.6); } if (e.type === 'drilled') { store.set('fathom-knows', JSON.stringify(known())); rest(0); }
  if (e.type === 'up') ended(e.last);
  if (c >= 0 && ['hurt', 'ride', 'ink', 'wiped', 'safe', 'breath', 'out', 'snip', 'free', 'did'].includes(e.type)) game.crews[c].hands.forEach((h) => P[h.pid] && tellOne(h.pid));
}
const game = makeGame({ emit }); let link = null;

/* ---------- who's in which crew, and who does what ---------- */
// Everybody picked a team on the family's page (family.side). A team is one crew, or two when it has more than five people. team = which crew they're in, side = which team.
let slots = [], crewCount = 2, hard = LEVEL; const tune = () => { hard = { ...LEVEL, ...family.level() }; game.tune(hard); }; // hard = what was picked under How hard? (levels in ../../gameshow/content.js).
// slots: for every crew a place for each person, kept for a whole game, so everybody gets every job
const sideOf = (g) => (g < crewCount / 2 ? 0 : 1), inCrew = (g) => inNow().filter((p) => P[p].team === g), smallest = (L) => L.reduce((a, g) => (inCrew(g).length < inCrew(a).length ? g : a), L[0]);
function join(pid, g) { P[pid].team = g; tellOne(pid); }
// Everybody into a crew of their own team. all = before a game: how many crews there are can change too.
function spread(all = true) {
  const L = inNow(); L.forEach((p) => { const s = family.side(p); P[p].side = s === 0 || s === 1 ? s : P[p].side; }); if (all) { const n = crewsFor(Math.max(0, ...[0, 1].map((k) => L.filter((p) => P[p].side === k).length))); if (n !== crewCount) { crewCount = n; L.forEach((p) => { P[p].team = -1; }); } }
  const k = crewCount / 2, mine = (s) => Array.from({ length: k }, (_, j) => s * k + j); L.forEach((p) => { const q = P[p]; if (q.side < 0) { q.team = -1; return; } if (!(q.team >= 0 && q.team < crewCount && sideOf(q.team) === q.side)) join(p, smallest(mine(q.side))); });
  if (all && k > 1) [0, 1].forEach((s) => { for (let i = 0; i < 12; i++) { const M1 = mine(s).sort((a, b) => inCrew(b).length - inCrew(a).length); if (inCrew(M1[0]).length - inCrew(M1[k - 1]).length < 2) break; join(inCrew(M1[0]).pop(), M1[k - 1]); } });
}
const points = (k) => game.crews.reduce((n, c) => n + (c.side === k ? c.score : 0), 0);
// Everybody who can play has a place. An empty one is the computer's, and so is that of somebody who's away. Every crew is as big as the biggest one, so four against three is four against four, with a seal.
function seatAll(all) {
  slots.forEach((S, g) => { S.forEach((p, i) => { if (p && (!P[p] || P[p].team !== g)) S[i] = null; }); inCrew(g).filter((p) => active(P[p]) && !S.includes(p)).forEach((p) => { const i = S.indexOf(null); if (i >= 0) S[i] = p; else if (all) S.push(p); }); while (S.length < 3) S.push(null); });
  if (all) { const most = Math.max(3, ...slots.map((S) => S.filter(Boolean).length)); slots.forEach((S) => { while (S.length > most && S.includes(null)) S.splice(S.indexOf(null), 1); while (S.length < most) S.push(null); }); }
}
const order = [...JOBS, 'x'], crewLists = (k) => slots.map((S, g) => S.map((p, i) => ({ pid: p && P[p] && here(P[p]) ? p : `mate${g}-${i}`, job: jobOf(i, k, S.length), i })).sort((a, b) => order.indexOf(a.job) - order.indexOf(b.job) || a.i - b.i));
const oneOfEach = (L) => { const seen = new Set(), a = [], b = []; L.forEach((h) => { (seen.has(h.job) ? b : a).push(h); seen.add(h.job); }); return [...a, ...b]; }, man = () => game.man(crewLists(Math.max(0, game.dive) + (game.swapped ? 2 : 0)).map(oneOfEach).map(game.drilling ? lend : (L) => L));
// In the practice dive nobody only watches: when the computer has the job that's being shown, somebody in the crew does it instead. So one person alone tries all three.
function lend(L) { const k = game.drilling.step, to = L.findIndex((h) => h.job === game.turn), people = L.filter((h) => P[h.pid]); if (to < 0 || P[L[to].pid] || !people.length) return L; const from = L.indexOf(people[k % people.length]), a = L[from].pid; return L.map((h, i) => (i === to ? { ...h, pid: a } : i === from ? { ...h, pid: L[to].pid } : h)); }

/* ---------- the pictures ---------- */
let W = 0, H = 0, seaFor = ''; const health = makeHealth({ blunt: () => size(), name: (p) => (P[p] || {}).name || p }); // draws less sharp when the computer can't keep up
function size() { const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2200 / w) * health.k; W = Math.round(w * K); H = Math.round(h * K); [back, stage, front].forEach((c) => { c.width = W; c.height = H; }); seaFor = ''; game.wide(W / H); game.room = W / H; }
function paintBack() { const k = `${W}x${H}`; if (k === seaFor) return; seaFor = k; bx.drawImage(A.lobby(W, H), 0, 0); }

/* ---------- the phones ---------- */
const ours = (p, X, Y) => { const w = W / H / 2; return [w + X / HALF * w, .5 + Y / HALF * w]; };
function hear(pid, raw, straight) {
  const b = bitRead(raw), u = unpack(b.text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh()); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; p.rtt = u.rtt; if (u.wide) { p.wide = u.wide; p.off = u.miss; }
  p.wish = b.wish; if (p.taps === null) p.taps = b.taps; else { const n = (b.taps - p.taps + ROUND) % ROUND; p.taps = b.taps; if (n < 30 && active(p)) for (let i = 0; i < Math.min(3, n); i++) { game.tap(pid); p.tapAt = t; } } if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
  health.heard(pid, { straight, rtt: u.rtt, no: last.no }, t); p.glide.hear(u.list.map((s) => { const [X, Y] = ours(p, s.x, s.y); return { x: X, y: Y, t: s.t }; }), t, straight);
  for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; [p.x, p.y] = ours(p, s.x, s.y); } if (active(p)) { if (mode === 'warm') { if (p.name) game.person(pid); game.point(pid, Math.max(.02, Math.min(game.room, p.x)), Math.max(0, Math.min(1, p.y))); } else game.point(pid, p.x, p.y); }
}
const fresh = () => ({ glide: makeGlide(), name: '', team: -1, side: -1, no: 0, x: 0, y: 0, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0, wish: 0, taps: null, tapAt: -9e9 });
function tellOne(pid, again) {
  const p = P[pid]; if (!p || !link) return; if (!p.name || p.team < 0) { if (now() - p.toldAt > 1500) { p.toldAt = now(); link.tell(pid, 'who'); } return; }
  const q = game.where(pid), c = q && q[0], S = game.crews[p.team], o = { phase: mode, team: p.side, job: q ? q[1].job : '-', mood: q && mode === 'play' ? game.mood(c, q[1]) : '-', air: 0, lane: c ? Math.round((c.i + .5) / game.crews.length * 100) : 0, deep: c ? meters(game.lead(c).y) : 0, pts: S ? points(p.side) : 0, dive: game.dive, place: mode === 'over' && S ? 2 - Math.sign(points(p.side) - points(1 - p.side)) : 0, wait: mode === 'rest' && lastOne(pid) ? 1 : 0, site: game.number };
  if (o.job === 'air' && mode === 'play') { o.air = Math.max(0, Math.ceil(game.spare(c))); } if (o.job !== 'air') o.deep = Math.round(o.deep / 10) * 10;
  const text = tellPack(o); if (text === p.told && !again) return; if (!again && now() - p.toldAt < 90) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
// Somebody's pointer. Off the screen it waits at the edge, under the bar and not behind it, with an arrow to where the phone points (../pointer/edge.js).
function hint(u, job, r, color) {
  const [x, y] = u.glide.at(now()), bar = mode === 'warm' ? 0 : 7.4 * Math.min(innerWidth / 100, innerHeight * .0172) / innerHeight, e = edge(x, y, { w: W / H, top: bar + .035, bottom: .05 });
  A.pointer(sx, job, e.x * H, e.y * H, H * r, color, Math.max(0, 1 - (now() - u.tapAt) / 220)); if (e.off) arrow(sx, e.x * H, e.y * H, e.a, H * r, color);
}
const pale = (c) => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 165; }; // on these the edge is dark
function text(X, Y, s, px, color, a = 1, edge = '', lo = 0, hi = W) { sx.save(); sx.globalAlpha = a; sx.font = `700 ${px}px -apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif`; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.lineJoin = 'round'; sx.lineWidth = px * .26; const w = sx.measureText(s).width / 2 + px * .3; X = Math.max(lo + w, Math.min(hi - w, X)); sx.strokeStyle = edge || (pale(color) ? '#0A1B4A' : '#fff'); sx.strokeText(s, X, Y); sx.fillStyle = color; sx.fillText(s, X, Y); sx.restore(); }
const person = (v) => view[v] || (view[v] = { a: 0, n: Math.random() * 6, puff: 0 });
// Somebody swimming, turned the way they go. dx, dy = where to; up = at the surface.
function body(key, pid, team, X, Y, h, dx, dy, t, dt, { up = false, off = false, c = -1, lx = X, ly = Y } = {}) {
  const v = person(key), fast = Math.hypot(dx, dy) > .05, to = up ? 0 : off ? v.a + 7 * dt : fast ? Math.atan2(dy, dx) + Math.PI / 2 : Math.sin(t * 1.3 + v.n) * .12, d = Math.atan2(Math.sin(to - v.a), Math.cos(to - v.a)); v.a += d * (off && !up ? 1 : 1 - Math.exp(-dt * 7)); if (!up && t > v.puff) { v.puff = t + .6 + Math.random(); foam(c, lx, ly, 2, .8); }
  A.diver(x, pid, X, Y, h, { t, n: v.n, team, lean: v.a, fast, seal: !P[pid], pose: up ? 'stand' : 'lift' }); return v;
}
const nameOf = (pid, X, Y, team, px, lo, hi) => { if (P[pid]) text(X, Y, P[pid].name, px, '#FFFFFF', .96, CREWS[team].deep, lo, hi); };
// Names that would lie on top of each other move apart: whoever's lower gets theirs a line further down.
function apart(L, px, lo, hi) { sx.font = `700 ${px}px -apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif`; L.forEach((q) => { q.w = sx.measureText(P[q.pid].name).width / 2 + px * .3; q.x = Math.max(lo + q.w, Math.min(hi - q.w, q.x)); }); L.sort((a, b) => a.y - b.y); L.forEach((q, i) => { for (let again = true, n = 0; again && n < 9; n++) { again = false; for (let j = 0; j < i; j++) { const o = L[j]; if (Math.abs(o.x - q.x) < o.w + q.w && Math.abs(o.y - q.y) < px * 1.25) { q.y = o.y + px * 1.3; again = true; } } } }); return L; }
let was = sec(); function paint(t) {
  const dt = Math.min(.05, t - was); was = t; x.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); const px = (q) => q * H;
  if (mode === 'warm') { lobbyPaint(t, dt, px); return; } if (mode === 'over') return;
  const n = game.crews.length, LW = game.lane, h = n < 3 ? .11 : n < 4 ? .1 : .088, dusk = [];
  game.crews.forEach((c, i) => {
    const X0 = i * LW, hit = person(`c${i}`), sh = Math.max(0, .35 - (t - (hit.shake || -9))) * .05, jx = Math.sin(t * 70) * sh, cam = c.cam + Math.cos(t * 61) * sh, sy = (y) => (y - cam + R.top) * H, sX = (q) => (X0 + q + jx) * H, team = CREWS[c.side], inked = t < c.ink, spots = [], lead = game.lead(c);
    x.save(); x.beginPath(); x.rect(px(X0), 0, px(LW) + 1, H); x.clip(); A.lean(mode === 'rest' || mode === 'count' || mode === 'play' ? game.site.tint : ''); A.water(x, px(X0), px(LW), H, cam, game.site.look, game.site.wreck); if (cam > 0) A.depths(x, px(X0), px(LW), H, cam, M); A.rocks(x, px(X0 + jx), px(LW), H, cam, game.site.look, game.walls, R.bottom); for (const d of c.doors) if (d.hp > 0 && Math.abs(d.y - cam - .3) < 1) { const q = game.walls(d.y); A.rockfall(x, sX(q.c - q.h), px(q.h * 2), sy(d.y), px(.1), d.hp, R.door, Math.max(0, 1 - (t - d.at) * 5), d.y * 7); spots.push({ x: X0 + q.c, y: d.y, r: .2, a: .5 }); } if (cam < .35 && game.twist !== 'ice') A.boatArt(x, px(X0 + LW / 2), sy(-.012), px(Math.min(.1, LW * .2)), c.side, t);
    for (const b of c.beasts) { const X = sX(b.x), Y = sy(b.y), own = b.sent !== undefined && t < b.calm;
      if (b.kind === 'jelly') { A.jelly(x, X, Y, px(.036), t + b.w, t < b.flee); spots.push({ x: X0 + b.x, y: b.y, r: .08, a: b.still ? (b.found ? 1 : .1) : .5 }); }
      if (b.kind === 'turtle') { A.turtle(x, X, Y, px(.05), t, b.go, false, false); spots.push({ x: X0 + b.x, y: b.y, r: .1, a: .55 }); }
      if (b.kind === 'eel' && b.trail.length) A.eel(x, b.trail.map((q) => ({ x: sX(q.x), y: sy(q.y) })), px(.016), t, t < b.flee || b.seen);
      if (b.kind === 'squid') { A.octopus(x, X, Y, px(Math.min(.065, LW * .16)), t, b.side < 0 ? 1 : -1, 1); spots.push({ x: X0 + b.x, y: b.y, r: .11, a: .7 }); }
      if (b.kind === 'angler') { b.q = A.lure(X, Y, px(.05), -b.side, 0); if (b.state !== 'rest') { A.angler(x, X, Y, px(.05), t, -b.side, b.state === 'snap'); A.rod(x, X, Y, px(.05), -b.side, b.q); } if (b.state === 'snap') spots.push({ x: X0 + b.x, y: b.y, r: .16, a: 1 }); }
      if (own) spots.push({ x: X0 + b.x, y: b.y, r: .13, a: .9 }); }
    const big = game.prize; if (big && Math.abs(big.y - cam - .3) < 1.1) { const X = sX(LW / 2), Y = sy(big.y), r = px(Math.min(.075, LW * .17)), j = 1 + Math.max(0, .25 - (t - big.at)) * .5; A.friend(x, X, Y, r * .8 * j, 80, t, c.side ? -1 : 1); A.net(x, X, Y, r * .85 * j, 80, t); spots.push({ x: X0 + LW / 2, y: big.y, r: .26, a: 1 }); }
    const hint = game.drilling ? game.turn : game.dive < 2, see = (o) => game.lit(c, o.x, o.y); c.tags = [];
    for (const o of c.stuck) { if (Math.abs(o.y - cam - .3) > 1) continue; const X = sX(o.x), Y = sy(o.y), r = px(Math.min(.042, LW * .08)); { const j = 1 + Math.max(0, .3 - (t - (o.at || 0))) * 1.5; A.friend(x, X, Y, r * j, o.worth, t * 1.6 + o.w, -o.side); if (o.cut) { const k = Math.min(1, (t - o.cutAt) * 3); x.save(); x.globalAlpha = 1 - .45 * k; x.beginPath(); x.rect(X - r * 4, Y + r * .15 * k, r * 8, r * 5); x.clip(); A.net(x, X, Y + r * .35 * k, r * (1 + .12 * k), o.worth, t * 1.6 + o.w); x.restore(); } else { A.net(x, X, Y, r * j, o.worth, t * 1.6 + o.w); if (game.both(c, o)) A.pips(x, X, Y + r * A.BIG(o.worth) * 1.15 + px(.02), px(.013), o.by ? 1 : 0, CREWS[c.side].color); } spots.push({ x: X0 + o.x, y: o.y, r: .07 + .04 * A.BIG(o.worth), a: see(o) ? .95 : 0 }); } }
    if (hint) { const near = c.stuck.filter((o) => Math.abs(o.y - lead.y) < .6).sort((a, b) => Math.abs(a.y - lead.y) - Math.abs(b.y - lead.y)); const mine = near.find((q) => q.cut) || (hint === true && near.find((q) => q.worth < R.big)); for (const [j, o] of [['gun', near.find((q) => !q.cut && q !== mine)], ['dive', mine]]) if (o && (hint === true || hint === j)) c.tags.push([j, o.x, o.y - (.06 + .03 * A.BIG(o.worth))]); }
    if (hint === true) { const b = c.beasts.filter((q) => q.kind !== 'turtle' && !q.done && Math.hypot(q.x - lead.x, q.y - lead.y) < .5)[0], o = c.bubbles.filter((q) => !q.bad && Math.abs(q.y - lead.y) < .5)[0]; if (b) c.tags.push(['gun', b.x, b.y - .085]); if (o) c.tags.push(['air', o.x, o.y - .07]); }
    // Everybody, each on their own.
    const up = c.state === 'boat' || c.state === 'safe', L = c.hands.map((q, k) => ({ q, k, p: c.rope[k] })).filter((o) => o.p);
    for (const { q, k, p } of L.slice().reverse()) {
      const swims = Math.hypot(p.vx, p.vy) > .08, dx = swims ? Math.cos(p.dir) : 0, dy = swims ? Math.sin(p.dir) : 0, X = sX(p.x), Y = sy(p.y + (up ? .012 : 0)), m = game.aim(c, q), to = q.seen && !up ? Math.atan2(m.y - p.y, m.x - p.x) : 1.57, v = person(`${i}-${q.pid}`);
      if (q.job === 'air' && !up) A.gear(x, 'air', X - Math.cos(v.a) * px(h * .22), Y - Math.sin(v.a) * px(h * .22), px(h), v.a, team.color);
      body(`${i}-${q.pid}`, q.pid, c.side, X, Y, px(h), dx, dy, t, dt, { up, off: c.state === 'out' || (t < p.hurt + .5 && t > c.ride), c: i, lx: p.x, ly: p.y }); if (q.job === 'gun' && !up) { const [hx, hy] = A.grip(v, to, !P[q.pid]); A.gear(x, q.job, X + hx * px(h), Y + hy * px(h), px(h), to, team.color); }
      spots.push({ x: X0 + p.x, y: p.y, r: game.twist === 'blind' && t < p.tap + R.lamp ? R.see * 1.25 : .12, a: .95 });
    }
    for (const s of c.shots) { if (t - s.t0 > .04) A.shot(x, sX(s.x), sy(s.y), px(.016), Math.atan2(s.vy, s.vx)); spots.push({ x: X0 + s.x, y: s.y, r: .07, a: .6 }); }
    x.restore(); dusk.push({ X0, W: LW, cam, dark: game.drilling ? .6 : game.site.dark + (inked ? .02 : 0), all: 0, spots: spots.map((s) => ({ ...s, y: s.y - cam + R.top })) }); c.sy = sy; c.sX = sX; });
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t, c = game.crews[b.c]; if (k > b.l || !c || !c.sX) { bits.splice(i, 1); continue; } const Y = b.y + b.vy * k; if (Y < 0) continue; x.globalAlpha = Math.min(1, (b.l - k) * 3) * .8; x.strokeStyle = '#D8F6F4'; x.lineWidth = Math.max(1, px(.0014)); x.beginPath(); x.arc(c.sX(b.x + b.vx * k), c.sy(Y), px(b.r), 0, 7); x.stroke(); } x.globalAlpha = 1;
  A.darkness(x, W, H, dusk);
  // What shines by itself, over the dark: bubbles, the eel's eyes and the little lamp of the anglerfish.
  game.crews.forEach((c, i) => { const X0 = px(i * LW), { sX, sy } = c; x.save(); x.beginPath(); x.rect(X0, 0, px(LW) + 1, H); x.clip();
    for (const o of c.bubbles) { const k = Math.min(1, (t - o.t0) * 4); A.bubble(x, sX(o.x), sy(o.y), px(.03 * k), t + o.w, o.bad); } for (const b of c.beasts) { if (b.kind === 'eel' && b.trail.length) A.eelEyes(x, [{ x: sX(b.trail[0].x), y: sy(b.trail[0].y) }], px(.016)); if (b.kind === 'angler' && b.q && b.state !== 'rest') { A.bubble(x, b.q.x, b.q.y, px(.02), t + b.w); } }
    A.current(x, X0, px(LW), H, c.cam, game.flow() / R.flow, t); for (const v of game.vents) if (Math.abs(v.y - .6 - c.cam - .3) < 1.5) A.spring(x, sX(v.x), sy(v.y), sy(v.y - 1.25), px(.06), t + v.y); if (game.twist === 'ice' && c.cam < 1) A.ice(x, X0, px(LW), sy(0), sy(R.ice - .03), sX(game.hole()), px(game.holeW()), H, t);
    if (game.prize && c.state === 'dive' && Math.abs(game.prize.y - c.cam - .3) < .9) A.ring(x, sX(LW / 2), sy(game.prize.y), px(Math.min(.19, LW * .4)), game.prize.hp / R.prize);
    // Free at last: up and away, over the dark.
    for (const o of c.gone) { const k = (t - o.t0) / 1.9; if (k > 1) continue; const r = px(Math.min(.042, LW * .08)), d = -o.side || 1, X = sX(o.x + d * .16 * Math.sin(k * 5)), Y = sy(o.y - k * k * .9); x.save(); x.globalAlpha = Math.min(1, (1 - k) * 4); A.friend(x, X, Y, r, o.worth, t, Math.cos(k * 5) > 0 ? d : -d, true); for (let i = 0; i < 3; i++) A.heart(x, X + px((i - 1) * .035), Y - px(.05 * A.BIG(o.worth) + .03 * ((k * 3 + i * .3) % 1)), px(.008)); x.restore(); }
    A.edges(x, X0, px(LW), H, c.cam, game.walls); A.meters(x, X0, px(LW), H, c.cam, game.walls, M); if (c.state === 'dive' && mode === 'play' && game.called(c)) A.upNow(x, X0, px(R.top) * .64, px(LW), H, t); if (c.state === 'dive') { c.tags.forEach(([j, X, Y]) => game.lit(c, X, Y + .07) && A.badge(x, j, pic(j), sX(X), sy(Y), px(Math.min(.026, LW * .05)), t)); } if (c.cam < .3) A.surface(x, X0, px(LW), sy(0), H, t); if (t < c.ink) A.inkCloud(sx, X0, px(LW), H, 1 - (c.ink - t) / R.ink, t); x.restore(); });
  for (let i = 1; i < n; i++) { const w2 = i === n / 2 ? .006 : .002; sx.fillStyle = i === n / 2 ? '#fff' : 'rgba(255,255,255,.45)'; sx.fillRect(px(i * LW) - px(w2 / 2), 0, px(w2), H); }
  // How deep to go in the practice dive.
  if (game.drilling && game.drilling.step === 0) game.crews.forEach((c, i) => { if (game.drilling.crews[i].done) return; const Y = c.sy(D0.to + .03), X = px(i * LW); if (Y > H * .96) return; sx.save(); sx.strokeStyle = '#FFC93C'; sx.lineWidth = px(.006); sx.lineCap = 'round'; sx.setLineDash([px(.02), px(.02)]); sx.lineDashOffset = -t * px(.03); sx.beginPath(); sx.moveTo(X + px(.03), Y); sx.lineTo(X + px(LW - .03), Y); sx.stroke(); sx.restore(); text(X + px(.13), Y + px(.035), 'Down to here', H * .034, '#FFC93C'); });
  // Names, and where everybody points.
  game.crews.forEach((c, i) => { const lo = px(i * LW), hi = lo + px(LW), up = c.state === 'boat' || c.state === 'safe', s = H * (n > 3 ? .0175 : .02), tags = []; if (mode !== 'rest') c.hands.forEach((q, k) => { const p = c.rope[k]; if (!p || !P[q.pid]) return; const side = k % 2 ? 1 : -1; tags.push(up ? { pid: q.pid, x: c.sX(p.x), y: c.sy(p.y + h * .62 + (k % 2) * .024) } : { pid: q.pid, x: c.sX(p.x) + side * px(h * .5), y: c.sy(p.y + h * .34) }); }); apart(tags, s, lo, hi).forEach((q) => nameOf(q.pid, q.x, q.y, c.side, s, lo, hi));
    c.hands.forEach((q) => { const u = P[q.pid]; if (!['play', 'count', 'up'].includes(mode)) return; if (!u || !active(u)) return; hint(u, q.job, .013, CREWS[c.side].color); }); });
  // Who the others wait for, and where they should go.
  game.crews.forEach((c, i) => { const w = c.wait; if (!w || mode !== 'play' || c.state !== 'dive') { c.waitAt = 0; return; } const L = w.who.filter((p) => P[p]), b = Math.abs(Math.sin(t * 6)) * .012;
    c.hands.forEach((q, k) => { const p = c.rope[k]; if (p && w.who.includes(q.pid)) text(c.sX(p.x), c.sy(p.y) - px(h * .78 + b), w.way > 0 ? 'Down!' : 'Up!', H * .03, '#FFC93C', 1, '#0A1B4A', px(i * LW), px(i * LW + LW)); });
    if (t > (c.waitAt || 0) && (!w.way || L.length)) { c.waitAt = t + 3.2; shout(i, w.way ? `Waiting for ${L.length > 2 ? `${L.length} of you` : L.map((p) => P[p].name).join(' and ')}` : 'Up or down? All the same way!', true); } });
  // Somebody's creature on its way to somebody else.
  for (const f of game.flying) { const k = Math.min(1, (t - f.t0) / R.fly), c = game.crews[f.to]; if (!c || !c.sX) continue; const tx = (f.to + (f.from < f.to ? .06 : .94)) * LW, ty = game.lead(c).y + c.way * .34 - c.cam + R.top, X = px(f.x + (tx - f.x) * k), Y = px(f.y + (ty - f.y) * k - Math.sin(k * Math.PI) * .16); sx.save(); sx.translate(X, Y); sx.rotate(k * 9); if (f.kind === 'jelly') A.jelly(sx, 0, 0, px(.04), t, false); else if (f.kind === 'squid') A.octopus(sx, 0, 0, px(.055), t, 1, 1); else A.eel(sx, Array.from({ length: 14 }, (_, i) => ({ x: px(.07 - i * .011), y: 0 })), px(.017), t, false); sx.restore(); }
  ring(t); sayAll(t, px);
}
function sayAll(t, px) { for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t, c = game.crews[w.c]; if (k > 1.6 || (w.c >= 0 && (!c || !c.sX))) { words.splice(i, 1); continue; } const X = c ? c.sX(w.x) : px(w.x), Y = c ? c.sy(w.y) : px(w.y); text(X, Math.max(px(.25), Math.min(px(.97), Y)) - px(.05 * (1 - (1 - k / 1.6) ** 2)), w.text, H * .034 * w.big * Math.min(1, .5 + k * 6) * (c && game.crews.length > 3 ? .8 : 1), w.color, Math.min(1, (1.6 - k) * 3), '', c ? px(w.c * game.lane) : 0, c ? px((w.c + 1) * game.lane) : W); } }
// Before the game everybody swims around, and the bubbles are there to try the phone on.
function lobbyPaint(t, dt, px) {
  A.surface(x, 0, W, px(R.top), H, t); const L = Object.values(game.people), h = L.length > 12 ? .1 : .12; for (const o of game.bubbles) A.bubble(x, px(o.x), px(o.y), px(.034), t + o.w);
  L.sort((a, b) => a.y - b.y).forEach((p) => { const q = P[p.pid]; if (!q || q.side < 0) return; body(p.pid, p.pid, q.side, px(p.x), px(p.y), px(h), p.vx, p.vy, t, dt, { up: p.y < R.top + .015, c: -1, lx: p.x, ly: p.y }); nameOf(p.pid, px(p.x), px(p.y + h * .62), q.side, H * .021); }); A.surface(x, 0, W, px(R.top), H, t);
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t, Y = b.y + b.vy * k; if (k > b.l || b.c >= 0) { bits.splice(i, 1); continue; } if (Y < R.top) continue; x.globalAlpha = Math.min(1, (b.l - k) * 3) * .8; x.strokeStyle = '#D8F6F4'; x.lineWidth = Math.max(1, px(.0014)); x.beginPath(); x.arc(px(b.x + b.vx * k), px(Y), px(b.r), 0, 7); x.stroke(); } x.globalAlpha = 1;
  L.forEach((p) => { const q = P[p.pid]; if (!q || q.side < 0 || !active(q)) return; hint(q, 'dive', .011, CREWS[q.side].color); }); ring(t); sayAll(t, px);
}
// Where to point while lining up: the middle of the whole screen.
// Where to point while phones find out how somebody aims (../pointer/setup.js), and the ring around the number of the countdown.
const targets = makeSpots({ ink: '#0A1B4A' });
const aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: (CREWS[P[id].side] || {}).color })), { middle: mode !== 'count' });
function ring(t) { if (mode !== 'count') return; const X = W / 2, Y = H / 2, r = H * .24, q = sx; q.save(); q.translate(X, Y); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; q.globalAlpha = (1 - k) * .8; q.strokeStyle = '#fff'; q.lineWidth = H * .006; q.beginPath(); q.arc(0, 0, r * (.6 + k), 0, 7); q.stroke(); } q.restore(); }

/* ---------- the clock of it all ---------- */
let evenAt = 0, heartAt = 0; function loop(at) {
  if (at) health.frame(at);
  const t = sec(), dt = Math.min(.05, t - was); if (mode === 'rest') { const L = notReady(); card.wait(L.map((p) => P[p].name)); if (!L.length && inNow().length && cardTill > t + .9 && t > cardFrom + 1) cardTill = t + .9; } if (mode === 'warm' && ready && everybody()) { if (!allAt) allAt = t; if (t > allAt + 6) start(); } else allAt = 0;
  if (mode === 'rest' && t > cardTill) { card.hide(); mode = 'count'; count = 9; from = t + 3; $('aim').classList.add('on'); show(); }
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else plunge(t); } }
  if (t > evenAt) { evenAt = t + .5; if (inNow().some((p) => P[p].side < 0)) spread(mode === 'warm'); if (mode === 'warm') inNow().forEach((p) => { if (active(P[p])) game.person(p); else if (!here(P[p])) game.drop(p); }); else if (mode !== 'over' && mode !== 'up') { seatAll(mode !== 'play'); man(); } }
  if (mode === 'play') { game.crews.forEach((c) => c.hands.forEach((h) => { if (!P[h.pid]) { const k = `${h.pid}${h.job}`; (mind[k] = mind[k] || makeMate()).think(game, c, h, t, dt, pace(hard, points(c.side), points(1 - c.side))); } })); if (t > heartAt && game.crews.some((c) => c.state === 'dive' && game.called(c))) { heartAt = t + .95; snd.heart(); } }
  game.step(t); paintBack(); paint(t); aimHere(); if (now() - crewAt > 120) crew(); Object.keys(P).forEach((p) => { if (here(P[p])) tellOne(p, now() - P[p].toldAt > 400); }); requestAnimationFrame(loop);
}

/* ---------- the page around it ---------- */
let ready = false, crewAt = 0, panes = '', allAt = 0, cardFrom = 0;
// Who still has to tap "I'm ready" on the card, and whether that's only this one.
const notReady = () => inNow().filter((p) => active(P[p]) && P[p].wish !== (game.dive + 1) % 9), lastOne = (pid) => { const L = notReady(); return L.length === 1 && L[0] === pid; };
// Everybody who has registered has lined up their phone too: nobody has to press Next.
const everybody = () => { const L = Object.keys(names); return L.length > 0 && L.every((p) => P[p] && active(P[p])); };
const LANE = '<span class="lane"><em></em></span>';
// The bar on top, as in Haul and Simmer: a half for each team, and which dive it is in the middle. Under it, what a crew has to hear right now.
function crew() {
  crewAt = now(); const L = inNow(), set = (o, s) => { if (o.textContent === s) return false; o.textContent = s; return true; };
  if (mode !== 'warm' && game.crews.length) {
    const k = `${game.crews.length}`, half = (g) => `<div class="side t${g}"><b>${CREWS[g].name}</b><i></i>${LANE.repeat(k / 2)}</div>`; if (k !== panes) { panes = k; $('top').innerHTML = `${half(0)}<strong></strong>${half(1)}`; $('notes').innerHTML = game.crews.map(() => '<div><b hidden>Swim up!</b><i hidden></i><p></p></div>').join(''); $('top').dataset.n = k; }
    set(document.querySelector('#top strong'), game.drilling ? 'Practice' : mode === 'play' ? `0:${String(Math.ceil(game.left)).padStart(2, '0')}`.replace(/^0:(6\d|7\d)$/, (_, s) => `1:${String(s - 60).padStart(2, '0')}`) : `${Math.max(0, game.dive) + 1} of ${ROUNDS}`); document.querySelector('#top strong').classList.toggle('last', mode === 'play' && !game.drilling && game.left < R.hurry); document.querySelectorAll('#top .side').forEach((e, g) => { if (set(e.querySelector('i'), points(g).toLocaleString('en'))) { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } });
    document.querySelectorAll('#top .lane').forEach((e, g) => { const c = game.crews[g]; if (!c) return; const em = e.querySelector('em'), n = game.saving(c); set(em, n ? `+${n}` : ''); em.hidden = !n;
      // How much air there is, only the phone of the air diver knows. Nobody else sees when it's time to swim up, except when the computer has the air.
      const b = document.querySelectorAll('#notes b')[g]; if (b) b.hidden = !(mode === 'play' && c.state === 'dive' && game.called(c)); });
  }
  // Somebody in this dive doesn't point any more: say what their phone wants, where everybody can see it.
  document.querySelectorAll('#notes i').forEach((e, g) => { const t = now(), L2 = ['play', 'count'].includes(mode) ? (slots[g] || []).filter((p) => { const q = P[p]; if (!q || !q.name || q.team !== g) return false; if (active(q)) { q.gone = 0; return false; } q.gone = q.gone || t; return t - q.gone > 2500; }) : []; const p = L2[0]; e.hidden = !p; if (p) set(e, here(P[p]) && P[p].how === 'a' ? `${P[p].name}, line up again on your phone` : `${P[p].name}, wake up your phone`); });
  const n = L.filter((p) => active(P[p])).length, off = Object.keys(names).filter((p) => !P[p] || !active(P[p])).map((p) => String(names[p].name).slice(0, 24)); ready = n > 0;
  set($('wait'), !Object.keys(names).length ? 'Waiting for the players' : off.length ? `Waiting for ${off.length > 3 ? `${off.length} players` : off.join(', ')}` : 'Everybody’s lined up. Here we go!');
  const on = game.dive >= 0 && `Dive ${game.dive + 1} of ${ROUNDS}`; family.step(game.drilling ? { go: 'Skip practice', now: 'Practice dive' } : mode === 'warm' ? { go: n ? 'Start the dive' : '', why: 'Somebody has to line up their phone first' } : mode === 'rest' ? { go: 'Dive now', now: on } : { now: on });
  if (game.drilling && n && L.every((p) => !active(P[p]) || P[p].wish === 9)) next(); // everybody tapped Skip
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('top').hidden = $('notes').hidden = mode === 'warm' || mode === 'over'; $('end').hidden = mode !== 'over'; $('drill').hidden = !(mode === 'play' && game.drilling); }
// Everybody gets a place, and with it a job.
let dealt = false; function deal() { spread(); slots = Array.from({ length: crewCount }, () => []); seatAll(true); slots.forEach((S) => S.sort(() => Math.random() - .5)); dealt = true; }
const who = (job) => { const L = [0, 1].map((g) => game.crews.filter((c) => c.side === g).flatMap((c) => c.hands.filter((h) => h.job === job && P[h.pid])).map((h) => esc(P[h.pid].name)).join(', ')); return L.some(Boolean) ? `<span class="who">${L.map((n, g) => `<span style="--c:${CREWS[g].color}">${n || 'Computer'}</span>`).join('')}</span>` : '<span class="who none">Computer</span>'; };
function rest(k) {
  const t = sec(); mode = 'rest'; cardFrom = t; cardTill = t + 45; if (!k) { if (!dealt) deal(); dealt = false; tune(); game.go('new', t, crewCount); plan(); Object.keys(tally).forEach((p) => delete tally[p]); } else spread(false); seatAll(true); game.go('ready', t, k); man(); game.go('ready', t, k); panes = ''; show(); crew();
  card.show({ small: `Dive ${k + 1} of ${ROUNDS}`, name: game.site.name, boxes: JOBS.map((j, i) => ({ pic: scene(j, i % 2), text: `<b>${LOOK[j].name}.</b> ${k ? LOOK[j].tap : LOOK[j].does}.`, sub: who(j) })), tells: [...game.site.tells, ...(k === ROUNDS - 1 ? [[true, 'Everything counts double', 'It’s the last dive.']] : [])] });
  words.length = bits.length = 0; snd.band(.5, 'party'); snd.splash(); inNow().forEach((p) => tellOne(p));
}
// Next, from the dock, the command center or the host's phone.
function next() { if (mode === 'warm') { crew(); start(); } else if (mode === 'rest') cardTill = 0; else if (game.drilling) { snd.play('step'); rest(0); } }
function start() { if (mode !== 'warm' || !ready) return; snd.start(); family.begin(); Object.keys(told).forEach((k) => delete told[k]); inNow().forEach((p) => Object.assign(P[p], { all: 0, lost: 0 })); if (newHere()) practice(); else rest(0); }
// Which four dives this time. What was played is kept on this device, so nothing comes back before everything else in its group had its turn.
const played = () => { try { const L = JSON.parse(store.get('fathom-dives')); return Array.isArray(L) ? L : []; } catch { return []; } };
function plan() { const ask = store.get('fathom-ask'), L = rehearsal && ask ? ask.split(',').map((s) => Math.max(0, SITES.findIndex((q) => q.key === s))) : choose(played()); game.plan(Array.from({ length: ROUNDS }, (_, i) => L[i % L.length])); }
function plunge(t) { mode = 'play'; store.set('fathom-dives', JSON.stringify([...played(), game.site.key].slice(-160))); $('count').classList.remove('on'); $('aim').classList.remove('on'); seatAll(true); man(); show(); game.go('play', t); snd.play('go'); snd.splash(); snd.band(game.dive > 1 ? 2 : 1, 'party'); inNow().forEach((p) => tellOne(p)); }
/* ---------- the practice dive ---------- */
// Once a night, and again when somebody new is in: who has done it already, in which room.
const known = () => ({ room: family.link(), who: inNow() }); function newHere() { let o = null; try { o = JSON.parse(store.get('fathom-knows')); } catch { /* nobody yet */ } return rehearsal || !o || o.room !== family.link() || inNow().some((p) => active(P[p]) && !o.who.includes(p)); }
function practice() { const t = sec(); deal(); tune(); game.go('new', t, crewCount); game.plan([0, 0, 0, 0]); game.go('ready', t, 0); man(); game.go('ready', t, 0); words.length = bits.length = 0; panes = ''; mode = 'play'; game.drill(t, (pid) => !!P[pid]); show(); teach(); snd.splash(); snd.band(.5, 'party'); inNow().forEach((p) => tellOne(p)); }
// What it says: what to do, and once every crew has done it, what it was good for.
const TEACH = {
  all: ['Everybody, down to the line', 'Point where you want to swim.', 'Down you are!', 'You only get deeper when all of you swim the same way.'],
  gun: ['Cut the net', 'Point at it and tap.', 'The net is open!', 'Shoot creatures, too. They swim over to the other team.'],
  dive: ['Set it free', 'Swim into the open net.', 'Free!', 'Little nets you can open by yourself: swim there and tap, tap.'],
  air: ['Pop the white bubbles', 'Point at them and tap. Every one is more air.', 'You can breathe again!', 'Everybody you set free leaves more of them.'],
  up: ['Everybody, swim up!', 'Only the air diver’s phone says when it’s time. They have to shout it.', 'Breathe in!', 'Then down again, until the time is up. Now for real.']
};
function teach() {
  const d = game.drilling; if (!d || !d.crews.length) return; const k = DRILL[d.step], T = TEACH[k], all = d.crews.every((c) => c.done), e = $('drill'), key = `${k}${all}`; if (e.dataset.k !== key) { e.dataset.k = key; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); e.classList.toggle('did', all); }
  const L = LOOK[game.turn]; e.innerHTML = `${pic(L ? game.turn : 'dive')}<div><small>Nothing counts yet. ${L ? `This is the ${L.name.toLowerCase()}` : 'This is for everybody'}</small><b>${all ? T[2] : T[0]}</b><p>${all ? T[3] : T[1]}</p></div>`;
  Object.keys(P).forEach((p) => { if (here(P[p])) tellOne(p); });
}
// What everybody did, over all the dives.
const tally = {}; function add() { game.crews.forEach((c) => c.hands.forEach((h) => { if (!P[h.pid]) return; const q = tally[h.pid] || (tally[h.pid] = { pid: h.pid, team: c.side, gun: 0, air: 0, sent: 0, deep: 0 }); q.team = c.side; q[h.job] = (q[h.job] || 0) + h.did; q.sent += h.sent; if (h.job === 'dive') q.deep = Math.max(q.deep, c.best || 0); })); }
function ended(last) { snd.play('good'); add(); mode = 'up'; show(); later(() => { if (mode !== 'up') return; if (last) finish(); else rest(game.dive + 1); }, 1400); }
function lobby() { mode = 'warm'; game.go('warm', sec()); snd.band(.5, 'party'); words.length = bits.length = 0; spread(); show(); }
function finish() {
  mode = 'over'; overAt = sec(); game.go('over', overAt); const C = game.crews, S = [0, 1].map(points), g = S[0] === S[1] ? -1 : S[0] > S[1] ? 0 : 1; snd.play('fanfare'); snd.band(.5, 'party');
  $('panel').className = g < 0 ? '' : `t${g}`; $('winner').textContent = g < 0 ? 'Dead even!' : `${CREWS[g].name} wins it all!`; $('result').textContent = g < 0 ? `${S[0].toLocaleString('en')} points each.` : `${S[g].toLocaleString('en')} points to ${S[1 - g].toLocaleString('en')}.`;
  const c = document.createElement('canvas'), L = C.filter((q) => g < 0 || q.side === g).flatMap((q) => q.hands.map((h) => ({ pid: h.pid, team: q.side }))).sort((a, b) => !!P[b.pid] - !!P[a.pid]).slice(0, 10); $('stand').replaceChildren(c); cheer(c, L);
  const T = Object.values(tally).filter((r) => P[r.pid]), top = (k, n) => { const q = T.slice().sort((a, b) => b[k] - a[k])[0]; return q && q[k] >= n ? q : null; }, row = (r, h, v) => (r ? `<p><small>${h}</small><span>${av({ pid: r.pid, av: P[r.pid].av }, '', CREWS[r.team].color)} ${esc(P[r.pid].name)}</span><b>${v(r)}</b></p>` : '');
  $('best').innerHTML = [row(top('deep', 10), 'Best in one breath', (r) => r.deep), row(top('sent', 1), 'Sent over the most', (r) => r.sent), row(top('air', 1), 'Most bubbles', (r) => r.air), row(top('gun', 1), 'Best with the harpoon', (r) => r.gun)].filter(Boolean).slice(0, 3).join('');
  inNow().forEach((p) => tellOne(p)); show();
  // The points go to the family's leaderboard as soon as there's a winner.
  family.over([0, 1].map((k) => ({ name: CREWS[k].name, score: S[k], people: [...new Set(C.filter((q) => q.side === k).flatMap((q) => q.hands.map((h) => h.pid)).filter((p) => P[p]).concat(Object.values(tally).filter((r) => r.team === k && P[r.pid]).map((r) => r.pid)))] })));
}
// The winners, side by side, cheering.
function cheer(c, L) { const n = L.length, w = c.width = Math.round(Math.min(1700, 190 + n * 170)), h = c.height = 400, q = c.getContext('2d'), step = n > 1 ? Math.min(190, (w - 210) / (n - 1)) : 0, tall = Math.min(330, 150 + step * 1.25 + (n < 2 ? 200 : 0)), go = () => { if (!c.isConnected || mode !== 'over') return; const t = sec(); q.clearRect(0, 0, w, h); L.forEach((r, i) => { const X = w / 2 + (i - (n - 1) / 2) * step; if (!P[r.pid]) A.diver(q, r.pid, X, h - 20 - tall * .42 - Math.abs(Math.sin(t * 4 + i)) * 18, tall * .8, { t, n: i, team: r.team, lean: 0, seal: true }); else bobs.draw(q, r.pid, X, h - 14, tall, { t: t + i * .17, pose: i ? 'cheer' : 'trophy', speed: 0, shirt: CREWS[r.team].color }); }); requestAnimationFrame(go); }; go(); }

addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
const names = {}; function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); settle(); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av || initial(r.name); if (had) return; if (now() > 2500) snd.joins(inNow().length); settle(); }
function out(pid) { delete P[pid]; game.drop(pid); }
function settle() { spread(mode === 'warm' || mode === 'over'); }
family.ready.then(() => { link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  setInterval(() => { if (!['warm', 'over'].includes(mode)) return; Object.keys(P).forEach((p) => { if (now() - P[p].heard > 120e3) out(p); }); }, 10e3);
  family.keeps({ no: 1, save: () => (['warm', 'over'].includes(mode) ? null : { t: sec(), mode, drill: !!game.drilling, slots, crewCount, tally, told, teams: Object.fromEntries(inNow().map((p) => [p, [P[p].team, P[p].side]])), game: game.save() }), load: goOn }); }, () => {});
// The big screen was reloaded in the middle of the game: the same round, the same second, and everybody where they were (../family/big.js, keeps). Their phones come back while it counts.
function goOn(v) {
  ahead += v.t - sec(); was = v.t; crewCount = v.crewCount; Object.entries(v.teams).forEach(([p, [team, side]]) => { if (!names[p]) return; P[p] = { ...fresh(), heard: now(), how: 'p', team, side }; named(p); }); slots = v.slots; Object.assign(tally, v.tally); Object.assign(told, v.told); if (v.drill) { practice(); return; }
  tune(); game.load(v.game); panes = ''; if (v.mode === 'play') { mode = 'play'; show(); crew(); snd.band(game.dive > 1 ? 2 : 1, 'party'); } else if (v.mode === 'up') { if (game.dive === ROUNDS - 1) finish(); else rest(game.dive + 1); } else { dealt = true; rest(game.dive); }
}
if (rehearsal) window.FATHOM = { game, P, get mode() { return mode; }, start, skip: () => { cardTill = 0; }, makeMate };
