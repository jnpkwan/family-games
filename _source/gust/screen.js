// The big screen of Gust: the sky, the two giant paper planes with everybody on board, the storm behind them, and where each player points. The rules are in rules.js, the skies in skies.js, the drawings in art.js.
/* global PAGE_VERSION */
import { familyGame } from '../family/big.js';
import { bigCard } from '../family/card.js';
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, initial, watchFaces, bobs } from '../gameshow/faces.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { performance, setTimeout as later, clearTimeout, frozen } from '../gameshow/pause.js';
import { makeClock, tellPack } from '../pointer/wire.js';
import { HALF } from '../pointer/fit.js';
import { edge, arrow } from '../pointer/edge.js';
import { makeSpots } from '../pointer/spots.js';
import { unpack } from '../pointer/tap-wire.js';
import { makeGlide } from '../pointer/glide.js';
import { makeHealth } from '../pointer/health.js';
import { makeGame, makeBots, route, jobOf, JOBS, METRES, T as RULE } from './rules.js';
import { SKIES, KINDS, nextSky } from './skies.js';
import { boxes, tells, guide, TITLE, AWAY } from './words.js';
import { JOB, paint as jobPaint } from './jobs.js';
import * as art from './art.js';
import * as folk from './folk.js';
import { makeSound } from './sound.js';

let ahead = 0; // after a reload the clock of the game goes on where it was
const $ = (id) => document.getElementById(id), now = () => window.performance.now(), sec = () => performance.now() / 1000 + ahead;
// The page around this one (../family/big.js) has the room, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where the phones point.
const family = familyGame({ game: 'gust', next, players: (all) => seen(all) }), snd = makeSound(1.5, family.sound);
const TEAM = art.TEAMS, color = (pid) => (TEAM[(P[pid] || {}).team] || {}).color || '#fff';
// Everybody is in a team of at least this many: the computer plays for whoever's missing.
let FILL = 3; const BOTS = folk.NAMES;
// A game is five rounds at the most, each another way home with another job for everybody, and the first team with three rounds takes it, like in Haul.
// For the leaderboard a round is worth WORTH, and the whole way home is worth WAY, or the part of it that somebody got. So the team with more rounds always has more points, too.
const ROUNDS = 5, WINS = 3, WORTH = 300, WAY = 50, card = bigCard({ ink: art.INK, tint: '#FBEFF8' });
// mode: warm = phones line up. how = what's next. count, play, end = a round. sum = how that round went. over = how the last one went, and who won.
let mode = 'warm', from = 0, count = 0, winner = -1, ready = false, round = 0, sure = 0; const score = [0, 0], won = [0, 0], did = {};
// Where this night has been already, so nothing comes twice. Also after a reload. pick = always this sky, for the tests.
const night = { been: [] }; let pick = '', kind = KINDS[0];
try { const o = JSON.parse(sessionStorage.getItem('gust-night')); if (o && Array.isArray(o.been)) night.been = o.been.filter((k) => KINDS.includes(k)); } catch { /* none yet */ }
const remember = () => { try { sessionStorage.setItem('gust-night', JSON.stringify(night)); } catch { /* until this page closes */ } };
const names = {}, P = {}, back = $('back'), bx = back.getContext('2d'), front = $('stage'), fx = front.getContext('2d'), marks = $('marks'), sx = marks.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name && !P[p].bot);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = PAGE_VERSION; keepAwake(); art.ready();

/* ---------- the pictures ---------- */
let W = 0, H = 0, K = 1, land = null, mood = 'sunset', tries = 0;
const health = makeHealth({ blunt: () => size(), name: (p) => (P[p] || {}).name || p });
function size() {
  const w = innerWidth, h = innerHeight; K = Math.min(devicePixelRatio || 1, 2, 2560 / w) * health.k; W = Math.round(w * K); H = Math.round(h * K);
  [back, front, marks].forEach((c) => { c.width = W; c.height = H; }); game.wide = W / H; scene();
}
/** This sky: what never moves is drawn on the canvas at the back, and the rest gets ready. */
function scene() { const S = SKIES[kind]; S.paint(bx, W, H, mood); land = S.make(H, mood, game.map, W / H); barText = ''; bars(); }
let barText = ''; const togo = (k) => Math.max(0, Math.ceil((game.map.far - game.planes[k].x) * METRES));
function bars() { const L = [0, 1].map((k) => (mode === 'how' || mode === 'count' ? Math.ceil((game.map.far - .42) * METRES) : game.final[k] >= 1 || game.planes[k].home && !game.why ? 0 : game.why ? Math.round((1 - game.final[k]) * (game.map.far - .42) * METRES) : togo(k))), s = L.join(); if (s === barText) return; barText = s; L.forEach((m, k) => { $(`part${k}`).textContent = m ? `${m} m` : 'Home!'; $(`bar${k}`).style.setProperty('--n', Math.max(0, Math.min(1, 1 - m / ((game.map.far - .42) * METRES)))); }); }

// Everything here is in the world (x grows toward home), so it stays where it happened while the sky goes by.
const called = {}, winds = [], words = [], sparks = [], curls = [], sky = []; let flashed = { t: -9, c: '#fff' }, bolt = -9, soft = false, shake = -9; // soft = only the storm lights up, far behind them
const keepFew = (L, n) => { if (L.length > n) L.splice(0, L.length - n); };
// A word never sits on another one: the same word isn't said twice in one spot, and a new one moves up, or down at the top.
const say = (x, y, text, c, big = 1) => {
  const k = text + c; if (sec() < called[k]) return; called[k] = sec() + 1.8; // the same thing isn't called out over and over
  const t = sec(), L = words.filter((w) => t - w.t < .9), hit = (Y) => L.find((w) => Math.abs(w.y - Y) < .042 && Math.abs(w.x - x) < (w.text.length + text.length) * .011); y = Math.max(.2, y);
  if (L.some((w) => w.text === text && Math.hypot(w.x - x, w.y - y) < .22)) return; const s = y > .3 ? -1 : 1; for (let i = 0; i < 4 && hit(y); i++) y += s * .045; if (hit(y)) return; words.push({ x, y, text, color: c, big, t }); keepFew(words, 22);
};
const spark = (x, y, c, n = 10, r = .07) => { sparks.push({ x, y, c, n, r, t: sec() }); keepFew(sparks, 30); };
const breeze = (x, y, r, a, c, strong = 1) => { winds.push({ x, y, r, a, c, strong, t: sec() }); keepFew(winds, 44); }, glad = (pid) => { if (P[pid]) P[pid].glad = sec(); }, flash = (c, k) => { flashed = { t: sec(), c, k }; };
const isHuman = (pid) => !(P[pid] || {}).bot; const nameOf = (pid) => (P[pid] || {}).name || '';
const mates = (k, job) => game.team(k).filter((p) => !job || p.job === job), theirs = (k) => mates(k).some((p) => isHuman(p.pid)), toTeam = (k) => mates(k).forEach((p) => tellOne(p.pid));
function emit(e) {
  const t = sec(), c = e.pid ? color(e.pid) : (TEAM[e.team] || {}).color || '#fff', me = e.pid && isHuman(e.pid), ours2 = e.team >= 0 && theirs(e.team);
  if (e.type === 'miss') { curls.push({ x: e.x, y: e.y, c, t }); keepFew(curls, 24); if (me) { snd.miss(); if (e.far && !(t < called[e.pid])) { called[e.pid] = t + 1.6; say(e.x, e.y - .06, 'Get behind the plane', c, .8); } } }
  if (e.type === 'blow') { const a = Math.atan2(e.uy, e.ux); breeze(e.x + e.ux * .06, e.y + e.uy * .06, (e.how === 'perfect' ? .074 : .056) * (.45 + .55 * e.k), a, c, (e.how === 'side' ? .6 : 1.1) * e.k); if (e.k > .5) snd.blow(me ? 1 : .35); if (me && e.how === 'side' && !(t < called[e.pid])) { called[e.pid] = t + 1.4; say(e.x, e.y - .07, e.uy < 0 ? 'That pushes it up!' : 'That pushes it down!', c, .8); } }
  if (e.type === 'sharp') { spark(e.x, e.y, c, 8, .12); P[e.pid].dodged = t; if (me || ours2) snd.dodge(); }
  if (e.type === 'dodged') { say(e.x, e.y - .13, 'Dodged!', c, 1); mates(e.team, 'pilot').forEach((p) => glad(p.pid)); if (ours2) snd.both(); }
  if (e.type === 'phew') { spark(e.x, e.y, c, 12, .12); say(e.x, e.y - .13, 'Phew! Close one', c, 1); if (ours2) snd.both(); }
  if (e.type === 'shove') { breeze(e.x - .14, e.y, .12, 0, '#FFFFFF', 1.3); if (ours2) { snd.growl(.6); say(e.x + .08, e.y - .14, 'The storm blows you on!', c, .9); } }
  if (e.type === 'grab') { spark(e.x, e.y, c, 8, .08); glad(e.pid); if (me) { snd.steal(); say(e.x, e.y - .09, 'Got it!', c, .8); } else snd.play('pop'); }
  if (e.type === 'far') { curls.push({ x: e.x, y: e.y, c, t }); keepFew(curls, 24); if (me) { snd.miss(); if (!(t < called[e.pid])) { called[e.pid] = t + 1.6; say(e.x, e.y - .08, 'Too far! Fly closer', c, .9); } } }
  if (e.type === 'wide') { curls.push({ x: e.x, y: e.y, c: (TEAM[e.team] || {}).color, t }); keepFew(curls, 24); if (isHuman(e.pid) && P[e.pid]) { snd.miss(); say(e.x, e.y - .08, 'Missed!', (TEAM[e.team] || {}).color, .8); } }
  if (e.type === 'send') { spark(e.x, e.y, c, 9, .09); glad(e.pid); if (me) snd.steal(); else snd.whoosh(.4); if (e.back) say(e.x, e.y - .1, 'Right back!', c, .9); }
  if (e.type === 'dry') { spark(e.x, e.y, '#BFE9FF', 8, .08); if (me) snd.play('pop'); if (e.done) { say(e.x, e.y - .06, 'Dry again!', c, .9); glad(e.pid); if (ours2) snd.both(); } }
  if (e.type === 'rain') { snd.growl(.7); say(e.x, e.y - .2, 'Soaked!', TEAM[e.team].color, 1); mates(1 - e.team).forEach((p) => glad(p.pid)); breeze(e.fx - .12, e.fy, .11, 0, TEAM[1 - e.team].color, 1.3); say(e.fx, e.fy + .15, 'Whoosh!', TEAM[1 - e.team].color, .9); if (theirs(1 - e.team)) snd.gust(); tellOne(e.by); }
  if (e.type === 'stuck') { spark(e.x, e.y, '#FFF0FA', 12, .16); if (ours2) { shake = t; flash('#FFF0FA', 1.6); snd.gulp(1); } else { snd.gulp(.35); say(e.x, e.y - .2, 'Swallowed!', c, 1); } }
  if (e.type === 'heave' && me) snd.play('pop'); if (e.type === 'hush' && me) { snd.miss(); if (!(t < called[e.pid])) { called[e.pid] = t + 2; say(e.x, e.y + .2, 'Wait for the count!', c, .9); } }
  if (e.type === 'apart' && ours2) { snd.low(); snd.miss(); }
  if (e.type === 'loose') { spark(e.x, e.y, '#FFF0FA', 18, .2); mates(e.team).forEach((p) => glad(p.pid)); if (e.well) { breeze(e.x - .12, e.y, .12, 0, c, 1.4); say(e.x, e.y - .15, 'All together! Whoosh!', c, 1.1); if (ours2) { shake = t; snd.gust(); snd.both(); snd.spring(); } else snd.whoosh(.5); } }
  if (e.type === 'mend') { spark(e.x + (Math.random() - .5) * .16, e.y + (Math.random() - .5) * .1, c, 6, .05); if (me) snd.play('pop'); }
  if (e.type === 'crash') { shake = t; snd.play('crash'); spark(e.x, e.y, '#FFD9C2', 16, .16); flash(c, .8); say(e.x, e.y - .14, 'Crash!', c, 1.3); }
  if (e.type === 'caught') { shake = bolt = t; soft = false; snd.thunder(); say(e.x + .15, e.y - .14, 'The storm got you!', c, 1.2); }
  if (e.type === 'fixed') { spark(e.x, e.y, c, 14, .14); if (e.why === 'storm') breeze(e.x - .1, e.y, .12, 0, '#FFFFFF', 1.3); if (ours2) { snd.spring(); say(e.x, e.y - .15, 'And up again!', c, .9); } mates(e.team).forEach((p) => glad(p.pid)); }
  if (e.type === 'hole') { if (e.right) { say(e.x, e.y - .14, 'The good way! Whoosh!', c, 1); mates(e.team, 'trouble').forEach((p) => glad(p.pid)); breeze(e.x - .1, e.y, .1, 0, c, 1.2); if (ours2) snd.gust(); } else { say(e.x, e.y - .14, 'Wrong hole!', c, 1); if (ours2) snd.low(); } }
  if (e.type === 'gate' && ours2) snd.whoosh(.35); if (e.type === 'bump') { snd.bump(1.3); if (!(t < called.bump)) { called.bump = t + 5; say(e.x, e.y, 'Bump!', '#FFE3F4', .8); } } if (e.type === 'skim' && ours2) snd.out(); if (e.type === 'cloud') snd.creak(1);
  if (e.type === 'home' && mode === 'play') { snd.home(1, true); glide(e.team); }
  if (e.type === 'over') { mode = 'end'; words.length = 0; snd.play('sparkle'); note(e.why === 'home' ? `${TEAM[e.team].name} is home!` : e.why === 'time' ? 'The storm is here!' : 'Landing!'); show(); inNow().forEach((p) => tellOne(p)); later(sumUp, 3600); later(() => { bolt = sec(); soft = false; snd.thunder(); }, 2300); }
  if (e.type === 'again') practice(t); if (e.pid) tellOne(e.pid); if (['crash', 'caught', 'fixed', 'rain', 'hole', 'stuck', 'apart', 'loose'].includes(e.type)) toTeam(e.team);
}
const glide = (k) => { mates(k).forEach((p) => glad(p.pid)); flash(TEAM[k].color, 2); };
const game = makeGame({ emit }), bots = makeBots(game);

/* ---------- who points where ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
function hear(pid, text, straight) {
  const u = unpack(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; p.rtt = u.rtt;
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.tap = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t);
    health.heard(pid, { straight, rtt: u.rtt, no: last.no }, t); p.glide.hear(u.list.map((s) => { const [x, y] = ours(p, s.x, s.y); return { x, y, t: s.t }; }), t, straight);
    for (const s of u.list) { if (s.no <= p.no) continue; p.no = s.no; [p.x, p.y] = ours(p, s.x, s.y); p.at = s; }
    if (u.how === 'p' || u.how === 'f') { game.aim(pid, p.x, p.y); if (game.people[pid]) game.people[pid].finger = u.how === 'f'; }
  }
  for (const a of u.taps) {
    if (a.no <= p.tap && a.no + 100 > p.tap) continue; p.tap = a.no; if (!game.people[pid]) keep(); if (u.how !== 'p' && u.how !== 'f') continue; const [x, y] = ours(p, a.x, a.y), t2 = sec(); if (a.kind !== 3) game.aim(pid, x, y);
    if (frozen()) continue;
    if (a.kind === 3) { p.ok = mode === 'warm' ? 'warm' : mode === 'how' ? round : p.ok; tellOne(pid); continue; } // they tapped "I'm ready" on the card, or Skip in the practice
    if (a.kind) continue; p.tapAt = t2;
    if (mode === 'over') { sky.push({ x: Math.max(.05, Math.min(W / H - .05, x)), y: Math.max(.2, Math.min(.8, y)), t: t2, team: p.team, s: .05, v: .07, w: x }); keepFew(sky, 70); snd.blow(.8); continue; } if (game.phase !== 'over') game.tap(pid, x, y, t2, t2 - Math.max(0, Math.min(.45, (t - (p.clock.at(a.t) ?? t)) / 1000)) || t2);
  }
}
function fresh(pid) { return { pid, team: -1, name: '', no: 0, tap: 0, tapAt: -9, x: 0, y: 0, glide: makeGlide(), how: 'z', heard: 0, clock: makeClock(), rtt: 0, straight: false, told: '', toldAt: 0, glad: -9, hint: { n: 0, t: -9 } }; }
// Everybody picked a team on the family's page, and the host can move people between rounds.
const sides = (L = inNow()) => { L.forEach((p) => { const k = family.side(p); P[p].team = k === 0 || k === 1 ? k : P[p].team < 0 ? 0 : P[p].team; }); };
const here = (p) => p.bot || now() - p.heard < 4000, lined = (p) => ['p', 'f'].includes(p.how);
// Who hasn't tapped "I'm ready" on the card yet, or Skip in the practice, and whether that's only this one.
const notReady = (k = round) => inNow().filter((p) => here(P[p]) && lined(P[p]) && P[p].ok !== k), lastOne = (pid) => { const L = notReady(); return L.length === 1 && L[0] === pid && inNow().length > 1; };
let link = null;
// What a phone hears: what's on, its team, how many taps until the plane is whole again, its job (1 to 3, 0 = none yet), who won, which sky, and the line for the bar at the bottom (guide in words.js; on the card it's which round it is, times two, plus one for the last one who hasn't tapped yet).
// Then what it did in its job, how many clouds it kept away, how often it soaked the others, and how many meters its team and the other one have to go.
const worth = (g) => (g.job === 'pilot' ? g.clean : g.job === 'wind' ? g.perfect : g.sent + g.saved) || 0;
function tellOne(pid, again) {
  const p = P[pid]; if (!p || p.bot || !link || !p.name || p.team < 0) return; const g = game.people[pid] || {}, t = sec(), F = game.planes[p.team], on = ['warm', 'play'].includes(mode);
  const hint = on ? g.job ? guide(game, g, t, p.hint) : P[`sub-${pid}`] ? AWAY : 16 : mode === 'how' ? (round + 1) * 2 + (lastOne(pid) ? 1 : 0) : 0;
  const text = tellPack({ phase: [mode, p.team, g.job && F.down && on ? Math.max(1, F.need - F.mend) : g.job && F.stuck && on ? (t - F.apart < 1.3 ? -2 : -1) : 0, JOBS.indexOf(g.job) + 1, winner < 0 ? 0 : winner === p.team ? 1 : 2, KINDS.indexOf(kind), hint].join('.'), pts: worth(g), cuts: g.saved || 0, bad: g.rained || 0, place: togo(p.team), of: togo(1 - p.team), color: TEAM[p.team].color });
  if (text === p.told && !again) return; if (!again && mode === 'play' && now() - p.toldAt < 90 && text.split('|')[0] === p.told.split('|')[0]) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(x, s, X, Y, px, c, a = 1, weight = 800, edge = .22) { if (!s) return; x.save(); x.globalAlpha = a; x.font = `${weight} ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (edge) { const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.lineWidth = px * edge; x.strokeStyle = art.INK; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); x.restore(); }
const short = (x, s, px, most, weight) => { x.font = `${weight} ${px}px ${FONT}`; if (x.measureText(s).width <= most) return s; while (s.length > 1 && x.measureText(`${s}…`).width > most) s = s.slice(0, -1); return `${s.trim()}…`; };
// A player is a bobblehead, and whoever the computer plays is one of the cast.
const body = (x, pid, team, X, Y, tall, o) => (P[pid] && P[pid].bot ? folk.draw(x, P[pid].name, team, X, Y, tall, o) : bobs.draw(x, pid, X, Y, tall, { speed: 0, shirt: TEAM[team].color, ...o, pose: o.pose === 'breathe' ? 'lift' : o.pose }));
/** How big a plane is, in screen heights: more people need more paper. */
const SIZE = (n) => .117 + Math.min(10, Math.max(3, n)) * .0035;
// The pictures of the jobs beside the pointers, drawn once.
const signs = {}; const sign = (job, k) => { const key = `${job}|${k}`; if (signs[key]) return signs[key]; const c = signs[key] = document.createElement('canvas'), im = new Image(); c.width = c.height = 120; im.onload = () => c.getContext('2d').drawImage(im, 0, 0, 120, 120); im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-66 -66 132 132" width="120" height="120"><circle r="60" fill="${art.INK}" stroke="#fff" stroke-width="7"/><g transform="translate(-36 -36) scale(.72)">${jobPaint(job, TEAM[k].color)}</g></svg>`)}`; return c; };
const order = (L) => L.sort((a, b) => JOBS.indexOf(a.job) - JOBS.indexOf(b.job) || (a.pid < b.pid ? -1 : 1));
let loud = []; // what a whole crew has to do right now: nothing is ever in front of it
function flying(k, t) {
  const F = game.planes[k], L = order(mates(k)).filter((g) => !(P[g.pid] || {}).sub), X = (F.x - game.cam) * H, Y = F.y * H, u = SIZE(L.length) * H, down = F.down ? Math.min(1, (t - F.down) * 5) * (F.mend >= F.need ? .4 : 1) : 0, wet = t < F.wet && !F.home;
  art.plane(fx, X, Y, u, k, F.a, L.map((g) => (x, tall) => { const p = P[g.pid] || {}, happy = F.home || t - (p.glad || -9) < .8, blew = g.job === 'wind' && t - Math.max(p.tapAt || -9, p.bot ? F.blew : -9) < .22; body(x, g.pid, k, 0, happy && !F.down ? -Math.abs(Math.sin(t * 9 + g.pid.length)) * tall * .1 : 0, tall, { t, dir: 1, pose: F.down ? 'sulk' : happy ? 'cheer' : blew ? 'breathe' : 'stand', alpha: p.bot || here(p) ? 1 : .4 }); }), { t, down, wet, ghost: t < F.ghost && !F.home });
  if (F.stuck) {
    art.swallow(fx, X, Y, u, k, t, Math.min(1, (t - F.stuck) * 4)); const O = game.planes[1 - k], under = Math.abs(O.x - F.x) < .5 && O.y < F.y && F.y - O.y < .36 && F.y < .74, up = under ? Math.min(H * .85, Y + H * .2) : Math.max(H * .2, Y - H * .14), c = TEAM[k].color, left = F.count - t;
    if (!theirs(k)) { if (left > 0 && left < 1.35) loud.push([`${Math.ceil(left / .45)}!`, X, up, H * .05, c]); }
    else if (t - F.apart < 1.3) loud.push(['Not together! Again', X, up, H * .052, c]); else loud.push(['Yell 3, 2, 1, tap!', X, up, H * .06 * (1 + .05 * Math.sin(t * 8)), c]);
  }
  if (F.down && ['play', 'warm'].includes(mode)) { const n = Math.max(0, F.need - F.mend); loud.push([n ? `Tap! ${n}` : 'Up!', X, Y - H * .125, H * .056, TEAM[k].color]); }
}
/** What belongs to one job: where the pilot is going, and where the wind should come from. Only for teams with real players, so it stays tidy. */
function helpers(k, t) {
  const F = game.planes[k]; if (F.down || F.stuck || F.home || !theirs(k) && mode !== 'warm') return; const c = TEAM[k].color, X = (F.x - game.cam) * H, Y = F.y * H, pilots = mates(k, 'pilot');
  pilots.forEach((g) => art.course(sx, X + Math.cos(F.a) * H * .12, Y + Math.sin(F.a) * H * .12, g.x * H, g.y * H, H, c, t)); mates(k, 'trouble').forEach((g) => { const q = isHuman(g.pid) && game.clouds.find((o) => o.held === g.pid && !o.gone); if (q) art.course(sx, (q.x - game.cam) * H, q.y * H, g.x * H, g.y * H, H, '#FFE3F4', t); });
  if (!mates(k, 'wind').some((g) => isHuman(g.pid))) return;
  const [x, y] = game.sweet(k); art.gale(sx, (x - game.cam) * H, y * H, H * .058, F.a, c, t, mates(k, 'wind').some((g) => Math.hypot(g.x + game.cam - x, g.y - y) < RULE.ring));
}
/** A wall with two holes: what somebody the computer plays would shout. Somebody real has it on their phone. */
function shouts(k, t) { const F = game.planes[k], w = game.wall(k), L = mates(k, 'trouble'); if (!w || F.down || F.stuck || !theirs(k) || !L.length || L.some((g) => isHuman(g.pid))) return; const X = (F.x - game.cam) * H, O = game.planes[1 - k], under = O.y < F.y && F.y - O.y < .3 && Math.abs(O.x - F.x) < .5 && F.y < .74; art.bubble(sx, X, under ? (F.y + .21) * H : Math.max(H * .215, (F.y - .11) * H), `${nameOf(L[0].pid)}: ${w.good ? 'Go low!' : 'Go high!'}`, H * .034 * (1 + .04 * Math.sin(t * 9)), FONT, W, under); }
function weather(c, t) { const k = c.gone ? Math.max(0, 1 - (t - c.gone) * 3) : Math.min(1, (t - c.born) * 2.2), X = (c.x - game.cam) * H, Y = c.y * H, r = H * (c.on >= 0 ? .062 : .05) * (.5 + .5 * k); art.puffy(fx, X, Y, r, c.team, { t, rain: c.on >= 0 && !c.gone, squash: c.hit ? Math.max(0, 1 - (t - c.hit) * 4) * Math.cos((t - c.hit) * 24) : 0, a: k }); if (c.on >= 0 && !c.gone && mates(c.on, 'trouble').some((g) => isHuman(g.pid))) for (let i = 0; i < 3; i++) { sx.beginPath(); sx.arc(X + (i - 1) * H * .022, Y - H * .06, H * .007, 0, 7); sx.fillStyle = i < c.left ? TEAM[c.on].color : 'rgba(46,6,49,.6)'; sx.fill(); sx.lineWidth = H * .0025; sx.strokeStyle = '#fff'; sx.stroke(); } }
/** What the troublemaker can do now: a ring around every cloud that's near enough to grab, or a dotted line from the one in hand to where they point. */
function reachable(k, t) {
  const F = game.planes[k], L = mates(k, 'trouble'), c = TEAM[k].color; if (F.down || F.stuck || F.home || !theirs(k)) return;
  if (L.some((g) => isHuman(g.pid) && !game.clouds.some((q) => q.held === g.pid && !q.gone))) for (const q of game.clouds) { if (q.team >= 0 || q.gone || Math.hypot(q.x - F.x, q.y - F.y) > RULE.grab) continue; fx.save(); fx.beginPath(); fx.arc((q.x - game.cam) * H, q.y * H, H * (.071 + .005 * Math.sin(t * 8)), 0, 7); fx.globalAlpha = .28; fx.fillStyle = c; fx.fill(); fx.globalAlpha = 1; fx.lineWidth = H * .0065; fx.strokeStyle = c; fx.stroke(); fx.restore(); }
}
const over = (L, secs, t, draw) => { for (let i = L.length - 1; i >= 0; i--) { const k = (t - L[i].t) / secs; if (k >= 1) L.splice(i, 1); else draw(L[i], Math.max(0, k)); } };
let quiet = false; // while the first ones line up, nothing is in front of the spot they point at
function paint(t) {
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); const cam = game.cam, at = (x) => (x - cam) * H, sh = t - shake < .35 ? (1 - (t - shake) / .35) * H * .008 : 0; if (sh) fx.setTransform(1, 0, 0, 1, Math.sin(t * 90) * sh, Math.cos(t * 77) * sh);
  land.far(fx, cam); if (quiet) { land.front(fx, cam); return; }
  game.map.flow.forEach((f) => { if (f.to > cam && f.x < cam + W / H) art.stream(fx, at(f.x), at(f.to), f.y * H, f.h * H, H, t, game.planes.some((p) => p.stream === f)); }); land.home(fx, cam, t, mode !== 'play'); land.front(fx, cam); land.rocks(fx, cam, t); (game.map.banks || []).forEach((b) => { const X = at(b.x + .12); if (X > -H * .3 && X < W + H * .3) art.bank(fx, X, H * .17, H * .88, H, t); });
  over(winds, .5, t, (w, k) => { fx.save(); fx.translate(at(w.x), w.y * H); fx.rotate(w.a); art.swoosh(fx, 0, 0, w.r * H, 1, 0, k, w.c, w.strong); fx.restore(); });
  [0, 1].forEach((k) => reachable(k, t)); const first = game.planes[0].y > game.planes[1].y ? [1, 0] : [0, 1]; first.forEach((k) => flying(k, t)); game.clouds.forEach((c) => weather(c, t));
  if (mode !== 'warm' && !(mode === 'how' || mode === 'count')) art.storm(fx, at(game.storm), W, H, t, Math.max(0, 1 - (t - bolt) * 2.2));
  over(sparks, .6, t, (s, k) => art.spark(fx, at(s.x), s.y * H, s.r * H, k, s.c, s.n)); const fl = t - flashed.t; if (fl < .5) { fx.globalAlpha = .14 * (flashed.k || 1) * (1 - fl / .5); fx.fillStyle = flashed.c; fx.fillRect(0, 0, W, H); fx.globalAlpha = 1; } const bl = t - bolt; if (bl < .3 && !soft) { fx.globalAlpha = .5 * (1 - bl / .3); fx.fillStyle = '#FFE3F4'; fx.fillRect(0, 0, W, H); fx.globalAlpha = 1; }
  // The winners' sky, afterwards: everybody can send up more by tapping.
  if (mode === 'over') { sky.forEach((l) => art.lantern(fx, (l.x + Math.sin((t - l.t) * .5 + l.w * 9) * .03) * H, (l.y - (t - l.t) * l.v) * H, l.s * H * Math.min(1, .2 + (t - l.t) * 2), l.team, { t, lean: Math.sin(t + l.w * 7) * .07 })); for (let i = sky.length - 1; i >= 0; i--) if (sky[i].y - (t - sky[i].t) * sky[i].v < -.1) sky.splice(i, 1); }
  if (mode === 'count') ring(t); over(curls, .4, t, (c, k) => art.curl(sx, at(c.x), c.y * H, H * .024, k, c.c)); if (['play', 'warm'].includes(mode)) [0, 1].forEach((k) => helpers(k, t));
  if (['play', 'warm'].includes(mode)) coming(t); pointers(t); if (['play', 'warm'].includes(mode)) { [0, 1].forEach((k) => shouts(k, t)); over(words, 1.2, t, (w, k) => text(sx, w.text, at(w.x), Math.max(.19, w.y - .06 * (1 - (1 - k) ** 2)) * H, H * .034 * w.big * Math.min(1, .5 + k * 7), w.color, Math.min(1, (1 - k) * 3.6))); loud.forEach(([s, X, Y, px, c]) => text(sx, s, X, Y, px, c, 1, 800, .2)); } loud = [];
}
/** What's just about to come: a bright bar on the right where the next gap is, or two for a wall. Only the gaps, so nobody knows the good one from here. */
function coming(t) {
  const end = game.cam + W / H, g = game.map.gates.find((q) => q.x > end - .03); if (!g || g.x > end + .7 || game.why) return; const k = 1 - (g.x - end) / .7;
  g.holes.forEach(([a, b]) => { const y = Math.max(a, .17) + .03, h = Math.min(b, .9) - .03 - y; sx.save(); sx.globalAlpha = Math.min(1, .25 + k * .75) * (.8 + .2 * Math.sin(t * 9)); sx.fillStyle = '#FFE3F4'; sx.shadowColor = '#FF8AD8'; sx.shadowBlur = H * .03; sx.beginPath(); sx.roundRect(W - H * .018, y * H, H * .011, h * H, H * .006); sx.fill(); sx.restore(); });
}
function pointers(t) {
  if (['over', 'how', 'sum'].includes(mode)) return; const L = Object.keys(P).filter((p) => P[p].name), many = L.length > 10, r = H * (many ? .0095 : .012), at = now(), spots = [];
  for (const pid of L) {
    const p = P[pid], g = game.people[pid] || {}, F = game.planes[p.team]; if (F && (F.stuck || F.down) && ['play', 'warm'].includes(mode)) continue; /* now they all do the same, wherever they point */ if (p.bot) { if (mode === 'count') continue; p.x = g.x; p.y = g.y; } else if (!here(p) || !lined(p)) continue;
    const [gx, gy] = p.bot ? [p.x, p.y] : p.glide.at(at), { x: X, y: Y, off: out, a } = edge(gx, gy, { w: W / H, side: .07, top: mode === 'warm' ? .035 : .165, bottom: .11 }); if (out && !p.bot) arrow(sx, X * H, Y * H, a, r, color(pid)); // outside the screen it waits at the edge, so nobody loses theirs
    if (g.job && mode !== 'count' && !(many && p.bot)) { const q = r * (p.bot ? 2.1 : 2.9), c = sign(g.job, p.team); sx.globalAlpha = p.bot ? .8 : 1; sx.drawImage(c, X * H + r * (p.bot ? .9 : 1.5), Y * H - r * (p.bot ? .9 : 1.5) - q * 2, q * 2, q * 2); sx.globalAlpha = 1; art.pointer(sx, X * H, Y * H, r * (p.bot ? .7 : 1), color(pid), { off: out, tap: Math.min(1, (t - (p.bot ? g.tapT || 0 : p.tapAt)) * 6) }); } else art.pointer(sx, X * H, Y * H, r, color(pid), { off: out, tap: Math.min(1, (t - p.tapAt) * 6) });
    // The wind's breath: a ring that fills up again.
    if (g.job === 'wind' && !p.bot && mode !== 'count') { const k = Math.min(1, (t - (g.puffAt || -9)) / RULE.full); sx.beginPath(); sx.arc(X * H, Y * H, r * 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); sx.lineCap = 'round'; sx.lineWidth = r * (k < 1 ? .5 : .75); sx.strokeStyle = k < 1 ? 'rgba(255,255,255,.75)' : '#fff'; sx.stroke(); }
    if (!p.bot && !spots.some((q) => Math.abs(q[0] - X) < .13 && Math.abs(q[1] - Y) < .035) && spots.push([X, Y])) text(sx, short(sx, p.name, H * .028, H * .2, 700), X * H, (Y + (many ? .038 : .044)) * H, H * (many ? .028 : .031), '#FFFFFF', 1, 700, .22); // where a few people point at the same thing only one name shows
  }
}
// Where to point while lining up (spots.js), and the rings around the number of the countdown.
const targets = makeSpots({ ink: '#43083F' }), aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: color(id) })), { middle: mode !== 'count' });
function ring(t) { const x = sx, r = H * .24; x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, 7); x.stroke(); } x.restore(); }

let party = 0, cardAt = 0, allAt = 0, gone = [], turnAt = 0, turnNo = 0; // gone = who still has to line up, turnNo = how often the jobs have moved on in the practice
// The practice: an easy sky without a storm, where everybody gets every job for a while.
const TURN = 13; function practice(t) { kind = KINDS[0]; mood = 'sunset'; visit('warm', t, { far: 46, gap: .58, walls: 5, step: 2.3, streams: .7, banks: 7 }); }
let before = sec();
function loop(frame) {
  if (frame) health.frame(frame);
  const t = sec(), dt = Math.min(.05, t - before); before = t; const L0 = mode === 'warm' ? inNow().map((p) => P[p]).filter(here) : []; quiet = L0.length > 0 && !L0.some(lined); if (!quiet) { game.step(t); if (['play', 'warm'].includes(mode) && !frozen()) bots.step(t, dt); }
  if (mode === 'warm') { if (!ready) { turnAt = t; turnNo = 0; } else if (t > turnAt + TURN) { turnAt = t; turnNo++; seats(turnNo); inNow().forEach((p) => tellOne(p)); snd.play('turn'); } }
  if (mode === 'how') { const L = notReady(); card.wait(L.map((p) => P[p].name)); if (!L.length && t > cardAt + 1) from = Math.min(from, t + .9); if (t > from) countdown(); }
  // The practice ends by itself once everybody has lined up and had a go.
  if (mode === 'warm' && ready && !gone.length) { if (!allAt) allAt = t; if (t > allAt + TURN * 3 + 2 || (t > allAt + 1 && !notReady('warm').length)) start(); } else allAt = 0;
  if (mode === 'sum' && t > from) { round++; deal(); }
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else begin(t); } }
  // The sky belongs to the winners afterwards.
  if (mode === 'over' && t > party) { party = t + .25 + Math.random() * .3; const s = .018 + Math.random() * .03; sky.push({ x: Math.random() * W / H, y: 1.02, t, team: winner < 0 ? Math.floor(Math.random() * 2) : Math.random() < .88 ? winner : -1, s, v: .05 + s * 1.2, w: Math.random() }); keepFew(sky, 50); }
  if (mode === 'play' && t > bolt + 5 + 5 * Math.abs(Math.sin(bolt * 7))) { bolt = t; soft = true; snd.growl(.5); } bars(); const left = game.left(t), s = mode === 'play' ? Math.ceil(left) : ['how', 'count'].includes(mode) ? RULE.secs : '', clock = s === '' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if ($('time').textContent !== clock) { $('time').textContent = clock; $('time').classList.toggle('hurry', mode === 'play' && left <= 15); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); if (mode === 'play' && s === 15) { note('The storm is nearly home!'); bolt = t; soft = false; snd.thunder(); snd.band(3, 'party'); } }
  if (now() - keptAt > 120) keep(); aimHere(); try { paint(t); } catch (e) { console.error(e); } // one picture that goes wrong never stops the game
  inNow().forEach((p) => { if (now() - P[p].toldAt > 400) tellOne(p, true); }); requestAnimationFrame(loop);
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = later(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
let keptAt = 0, sat = '-';
// Somebody whose phone goes quiet in the middle of a flight: the computer does their job until they're back, so the others aren't left without wind.
function relieve(pid) {
  const p = P[pid], g = game.people[pid], id = `sub-${pid}`, sub = P[id]; if ((!here(p) || (g && game.idle(g))) && g && g.job) { P[id] = { ...fresh(id), team: p.team, bot: true, sub: pid, name: BOTS[0], how: 'p' }; bots.add(id, p.team, g.job, hard.bots); p.job = g.job; g.mustTap = g.job === 'wind'; g.job = ''; tellOne(pid); }
  else if (here(p) && sub && !(g && game.idle(g))) { if (g) { g.job = p.job; g.mustTap = false; } delete bots.B[id]; game.drop(id); delete P[id]; tellOne(pid); }
}
function keep() {
  keptAt = now(); const L = inNow(); sides(L.filter((p) => mode === 'warm' || !game.people[p])); if (mode === 'warm') { const was = L.filter((p) => here(P[p]) && lined(P[p])).map((p) => p + P[p].team).join(); if (was !== sat) { sat = was; seats(turnNo); } }
  if (mode === 'play') L.forEach(relieve);
  const n = L.filter((p) => here(P[p]) && lined(P[p])).length; ready = n > 0; document.body.classList.toggle('flying', ready);
  if (mode === 'warm') { const was = Object.keys(names).filter((p) => !P[p]).map((p) => names[p].name); gone = [...L.filter((p) => !here(P[p]) || !lined(P[p])).map((p) => P[p].name), ...was]; const h = !L.length ? 'Waiting for the phones' : gone.length ? `Waiting for ${gone.length > 3 ? `${gone.length} players` : gone.join(', ')}` : 'Everybody is ready'; if ($('wait').textContent !== h) $('wait').textContent = h; }
  const on = `Round ${round + 1} of ${ROUNDS}`; if (sure && sec() > sure) sure = 0;
  family.step(mode === 'warm' ? { go: n ? 'Next' : '', why: 'Somebody has to line up their phone first' } : mode === 'how' ? { go: 'Next', now: on } : mode === 'sum' ? { go: 'Next', now: `${on} is over` } : mode === 'play' ? { go: sure ? `End round, ${Math.max(...won) + 1 >= WINS || round + 1 >= ROUNDS ? 'see who won' : 'go to next round'}?` : 'Next', now: on } : { now: on });
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('result').hidden = !['sum', 'over'].includes(mode); $('score').hidden = mode === 'warm'; [0, 1].forEach((k) => { $(`pips${k}`).innerHTML = Array.from({ length: WINS }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join(''); }); keep(); }
// How hard it is, as picked on the landing page: how good the computer's players are, how wide the gaps, how many walls with two holes, how far from rock to rock, how many clouds, and how many big ones that swallow a plane.
let hard = { bots: .6, gap: .44, walls: 3, step: 1.55, clouds: 1, banks: 2 };
/** Everybody gets their job, and the computer takes whatever's left. Both planes always have as many people. n = the jobs move on by one every round. */
function seats(n) {
  hard = { ...hard, ...family.level() }; sides(); const L = inNow().filter((p) => here(P[p]) && lined(P[p])); Object.keys(game.people).forEach((p) => { if (!L.includes(p)) game.drop(p); }); unbot();
  const Q = [0, 1].map((k) => L.filter((p) => P[p].team === k)), most = Math.max(FILL, Q[0].length, Q[1].length);
  [0, 1].forEach((k) => { for (let i = 0; i < most; i++) { const job = jobOf(i, n, most), pid = Q[k][i]; if (pid) { game.person(pid, k, job).human = true; continue; } const id = `bot${i * 2 + k}`; P[id] = { ...fresh(id), team: k, bot: true, name: BOTS[(i * 2 + k) % BOTS.length], how: 'p' }; bots.add(id, k, job, hard.bots - .05 + Math.random() * .1); folk.ready(P[id].name, k, 1); } });
}
function unbot() { bots.clear(); Object.keys(P).forEach((p) => { if (P[p].bot) delete P[p]; }); }
/** Go to a sky, with nothing of the last one left. o = what route() needs. */
function visit(phase, t, o) { [winds, words, sparks, curls, sky].forEach((L) => { L.length = 0; }); bolt = shake = -9; game.go(phase, t, route(Math.random, o), { clouds: hard.clouds, flip: round % 2 }); scene(); }
// Next, from the dock, the command center or the host's phone. In the middle of a round it asks first, like in every game.
function next() { if (mode === 'warm') start(); else if (mode === 'play') { if (sure) { sure = 0; game.end(); } else { sure = sec() + 4; keep(); } } else if (['how', 'sum'].includes(mode)) from = 0; }
function start() { if (mode !== 'warm' || !ready) return; snd.start(); family.begin(); winner = -1; round = 0; score.fill(0); won.fill(0); Object.keys(did).forEach((p) => delete did[p]); deal(); }
// The next round: first everybody sees what to do.
function deal() {
  seats(round); kind = pick || nextSky(night.been); mood = SKIES[kind].mood(round); winner = -1; visit('over', sec(), SKIES[kind].way(hard, round)); if (!night.been.includes(kind)) night.been.push(kind); remember(); snd.band(1, 'party');
  const who = Object.fromEntries(JOBS.map((j) => [j, [0, 1].map((k) => `${TEAM[k].name}: ${mates(k, j).map((g) => esc(nameOf(g.pid))).join(', ')}`).join(game.team(0).length > 4 ? '<br>' : ' &nbsp; ')]));
  mode = 'how'; cardAt = sec(); from = cardAt + 45; card.show({ small: `Round ${round + 1}`, name: TITLE, boxes: boxes(who), tells: tells() }); show(); inNow().forEach((p) => tellOne(p));
}
function countdown() { card.hide(); mode = 'count'; $('aim').classList.add('on'); count = 9; from = sec() + 3; show(); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); game.go('play', t, game.map, { clouds: hard.clouds, flip: round % 2 }); bots.fresh(); show(); snd.play('go'); snd.band(2, 'party'); note('Fly home!'); inNow().forEach((p) => tellOne(p)); }
function lobby() { mode = 'warm'; winner = -1; sat = '-'; practice(sec()); seats(0); snd.band(.5, 'party'); show(); }
// How a round went, and after the last one who won. What everybody did counts for the whole game.
function sumUp() {
  if (mode !== 'end') return; const part = game.final, g = game.winner; if (g >= 0) { won[g]++; score[g] += WORTH; } [0, 1].forEach((k) => { score[k] += Math.round(part[k] * WAY); });
  const L = Object.values(game.people).filter((r) => P[r.pid] && r.job && !P[r.pid].sub).map((r) => ({ pid: r.pid, team: r.team, name: P[r.pid].name, av: P[r.pid].av, bot: !!P[r.pid].bot, gaps: r.clean, puffs: r.perfect, rained: r.rained, saved: r.saved })); L.forEach((r) => { did[r.pid] = { team: r.team }; }); inNow().forEach((p) => { const r = game.people[p]; if (r && P[`sub-${p}`]) did[p] = { team: r.team }; }); // also whoever the computer covers for right now
  const all = Math.max(...won) >= WINS || round + 1 >= ROUNDS; winner = all ? (score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1) : g; mode = all ? 'over' : 'sum'; from = sec() + 14; const T = winner < 0 ? null : TEAM[winner], short2 = g < 0 ? 0 : Math.max(1, Math.round((1 - part[1 - g]) * (game.map.far - .42) * METRES));
  const best = (head, k, unit) => { const top = Math.max(0, ...L.map((r) => r[k])), B = top ? L.filter((r) => r[k] === top).slice(0, 2) : []; return B.length ? `<p><small>${head}</small><span>${B.map((r) => `${r.bot ? folk.head(r.name, r.team) : av({ pid: r.pid, av: r.av }, '', TEAM[r.team].color)} ${esc(r.name)}`).join(' ')}</span><b>${top} ${top === 1 ? unit.replace(/s$/, '') : unit}</b></p>` : ''; };
  $('result').innerHTML = `<div class="${T ? `t${winner}` : ''}"><h1>${!T ? 'Dead even!' : all ? `${T.name} wins it all!` : `${T.name} is home first!`}</h1><p>${g < 0 ? 'The storm got both of you.' : `${TEAM[1 - g].name} had ${short2} meters to go.`} ${all ? `${Math.max(...won)} rounds to ${Math.min(...won)}.` : 'New jobs next round.'}</p><div>${best('Sharpest pilot', 'gaps', 'gaps')}${best('Strongest wind', 'puffs', 'puffs')}${best('Biggest trouble', 'rained', 'soaked')}${best('Best save', 'saved', 'saved')}</div></div>`;
  snd.play(all ? 'fanfare' : 'toot'); snd.band(.5, 'party'); inNow().forEach((p) => tellOne(p)); show();
  // The points go to the family's leaderboard as soon as there's a winner.
  if (all) family.over([0, 1].map((k) => ({ name: TEAM[k].name, score: score[k], people: inNow().filter((p) => did[p] && P[p].team === k) })));
}

game.wide = innerWidth / innerHeight; game.go('warm', sec(), route(Math.random, {})); addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av || initial(r.name); sides(); if (!had && now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); }
family.ready.then(() => { link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  setInterval(() => { if (!['warm', 'over'].includes(mode)) return; Object.keys(P).forEach((p) => { if (!P[p].bot && now() - P[p].heard > 120e3) out(p); }); }, 10e3);
  family.keeps({ no: 1, save: () => (['warm', 'over'].includes(mode) ? null : { t: sec(), mode, round, score, won, did, kind, mood, hard, bots: Object.values(P).filter((p) => p.bot).map(({ pid, team, name, sub }) => ({ pid, team, name, sub, skill: (bots.B[pid] || {}).skill })), game: game.save() }), load: goOn }); }, () => {});
// The big screen was reloaded in the middle of the game: the same round, the same second, and everybody where they were (../family/big.js, keeps). Their phones come back while it counts.
function goOn(v) {
  ahead += v.t - sec(); before = v.t; round = v.round; v.score.forEach((n, k) => { score[k] = n; }); v.won.forEach((n, k) => { won[k] = n; }); Object.assign(did, v.did); hard = v.hard; kind = v.kind; mood = v.mood; unbot(); game.load(v.game); game.wide = W / H;
  v.bots.forEach((b) => { P[b.pid] = { ...fresh(b.pid), team: b.team, bot: true, name: b.name, sub: b.sub, how: 'p' }; bots.add(b.pid, b.team, game.people[b.pid].job, b.skill); if (b.sub === undefined) folk.ready(b.name, b.team, 1); }); Object.values(game.people).forEach((q) => { if (P[q.pid]) return; if (!names[q.pid]) { game.drop(q.pid); return; } P[q.pid] = { ...fresh(q.pid), heard: now(), how: 'p', team: q.team }; named(q.pid); });
  Object.values(P).filter((p) => p.sub && P[p.sub]).forEach((p) => { P[p.sub].job = game.people[p.pid].job; });
  ready = true; if (v.mode === 'play') { mode = 'play'; scene(); show(); snd.band(2, 'party'); } else if (v.mode === 'end') { mode = 'end'; scene(); sumUp(); } else { if (v.mode === 'sum') round++; deal(); }
}
if (rehearsal) window.GUST = { game, bots, P, sec, score, won, family, night, KINDS, get round() { return round; }, mates, get kind() { return kind; }, get land() { return land; }, set pick(k) { pick = k; }, set FILL(n) { FILL = n; }, get mode() { return mode; }, RULE };
