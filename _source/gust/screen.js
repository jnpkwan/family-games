// The big screen of Gust: the evening, the two villages, the lanterns between them, everybody who plays in front of it, and where each of them points. The rules are in rules.js, the places in places.js and looks.js, the drawings in art.js.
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
import { makeGame, makeBots, KINDS, T as RULE } from './rules.js';
import { nextPlace } from './places.js';
import { LOOKS, sleeper } from './looks.js';
import { WORDS, boxes, guide } from './words.js';
import * as art from './art.js';
import * as folk from './folk.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), now = () => window.performance.now(), sec = () => performance.now() / 1000;
// The page around this one (../family/big.js) has the room, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where the phones point.
const family = familyGame({ game: 'gust', next, players: (all) => seen(all) }), snd = makeSound(1.5, family.sound);
const TEAM = art.TEAMS, color = (pid) => (TEAM[(P[pid] || {}).team] || {}).color || '#fff';
// Everybody is in a team of at least this many: the computer plays for whoever's missing.
const FILL = 3, BOTS = folk.NAMES;
// A game is five rounds at the most, each somewhere else, and the first team with three rounds takes it, like in Haul.
// For the leaderboard a round is worth WORTH, and every house that was lit is worth HOUSE. So the team with more rounds always has more points, too.
const ROUNDS = 5, WINS = 3, WORTH = 300, HOUSE = 5, card = bigCard({ ink: art.INK, tint: '#FBEFF8' });
// mode: warm = phones line up. how = what's next. count, play, end = a round. sum = how that round went. over = how the last one went, and who won.
let mode = 'warm', from = 0, count = 0, winner = -1, ready = false, round = 0, sure = 0, lift = 0; const score = [0, 0], won = [0, 0], did = {};
// Where this night has been already, so nothing comes twice. Also after a reload. pick = always this place, for the tests.
const night = { been: [] }; let pick = '', kind = KINDS[0];
try { const o = JSON.parse(sessionStorage.getItem('gust-night')); if (o && Array.isArray(o.been)) night.been = o.been.filter((k) => KINDS.includes(k)); } catch { /* none yet */ }
const remember = () => { try { sessionStorage.setItem('gust-night', JSON.stringify(night)); } catch { /* until this page closes */ } };
const names = {}, P = {}, back = $('back'), bx = back.getContext('2d'), front = $('stage'), fx = front.getContext('2d'), marks = $('marks'), sx = marks.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name && !P[p].bot);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = PAGE_VERSION; keepAwake(); art.ready();

/* ---------- the pictures ---------- */
let W = 0, H = 0, K = 1, bank = null, homes = [[], []], shown = [0, 0];
const health = makeHealth({ blunt: () => size(), name: (p) => (P[p] || {}).name || p });
function size() {
  const w = innerWidth, h = innerHeight; K = Math.min(devicePixelRatio || 1, 2, 2560 / w) * health.k; W = Math.round(w * K); H = Math.round(h * K);
  [back, front, marks].forEach((c) => { c.width = W; c.height = H; }); bank = art.shore(W, H); game.wide(W / H); scene();
}
/** The place, and the two villages with every house that's lit already: drawn once, and then only what changes. */
function scene() {
  const L = LOOKS[kind], M = art.MOODS[L.mood], A = W / H, cliff = game.place.cliff, base = cliff ? cliff.top : .785; art.sky(bx, W, H, L.mood); L.back(bx, W, H, game);
  homes = [0, 1].map((k) => art.plots(game.goal, base, k, A)); homes.forEach((R, k) => { if (!cliff) art.hill(bx, W, H, R, base, k, art.mix(M.ground[0], M.hills[2], .4), M.ground[1]); shown[k] = game.lit[k]; for (let i = R.length - 1; i >= 0; i--) art.home(bx, R[i], k, H, i < shown[k]); }); coming.length = 0; pops.length = 0; bars();
}
// A lantern that's home floats to the next dark house, and its light goes on.
const coming = [], pops = []; let barText = '';
function arrive(t) {
  for (const c of coming.slice()) if (t >= c.at) { coming.splice(coming.indexOf(c), 1); shown[c.team] = Math.max(shown[c.team], c.i + 1); pops.push({ team: c.team, i: c.i, t }); if (c.first) snd.home(shown[c.team] / game.goal, c.big); bars(); }
  for (const p of pops.slice()) if (t - p.t > .45) { pops.splice(pops.indexOf(p), 1); const h = homes[p.team][p.i]; if (h) art.home(bx, h, p.team, H, true); }
}
function bars() { const s = `${shown.join()}|${game.goal}`; if (s === barText) return; barText = s; [0, 1].forEach((k) => { $(`part${k}`).textContent = `${shown[k]} / ${game.goal}`; $(`bar${k}`).style.setProperty('--n', Math.min(1, shown[k] / game.goal)); }); }

const winds = [], words = [], sparks = [], curls = [], gales = [], sky = []; let flashed = { t: -9, c: '#fff' };
const keepFew = (L, n) => { if (L.length > n) L.splice(0, L.length - n); };
// A word never sits on another one: the same word isn't said twice in one spot, and a new one moves up, or down at the top.
const say = (x, y, text, c, big = 1) => {
  const t = sec(), L = words.filter((w) => t - w.t < .9), hit = (Y) => L.find((w) => Math.abs(w.y - Y) < .042 && Math.abs(w.x - x) < (w.text.length + text.length) * .011); y = Math.max(.17, y);
  if (L.some((w) => w.text === text && Math.hypot(w.x - x, w.y - y) < .22)) return; const s = y > .3 ? -1 : 1; for (let i = 0; i < 4 && hit(y); i++) y += s * .045; if (hit(y)) return; words.push({ x, y, text, color: c, big, t }); keepFew(words, 22);
};
const spark = (x, y, c, n = 10, r = .07) => { sparks.push({ x, y, c, n, r, t: sec() }); keepFew(sparks, 30); };
const breeze = (x, y, r, dir, up, c, strong = 1) => { winds.push({ x, y, r, dir, up, c, strong, t: sec() }); keepFew(winds, 44); }, glad = (pid) => { if (P[pid]) P[pid].glad = sec(); }, flash = (c, k) => { flashed = { t: sec(), c, k }; };
const isHuman = (pid) => !(P[pid] || {}).bot, called = {}; const nameOf = (pid) => (P[pid] || {}).name || '';
// What happens in every place. The rest is up to how that place looks (looks.js).
function emit(e) {
  const t = sec(), c = color(e.pid), f = e.f, me = e.pid && isHuman(e.pid); if (look && look.event) look.event(e, t);
  if (e.type === 'miss') { curls.push({ x: e.x, y: e.y, c, t }); keepFew(curls, 24); if (me) snd.miss(); }
  if (e.type === 'blow' || e.type === 'up') { breeze(f.x, f.y, f.r, game.way(f.team), Math.max(-1, Math.min(1, -f.vy * 2.2)), c, .7 + .3 * Math.min(2, e.k)); snd.blow(me ? 1 : .45); if (e.n > 1 && f.need < 2 && !(t < f.both)) { f.both = t + 2.5; say(f.x, f.y - f.r - .05, 'Together!', c, .8); snd.both(); } if (e.type === 'up') { spark(f.x, f.y, c, 8, .08); glad(e.pid); } }
  if (e.type === 'alone' && me && !(t < called[e.pid])) { called[e.pid] = t + 1.1; say(e.x, e.y - f.r - .06, e.need - e.n > 1 ? `${e.need - e.n} more!` : 'One more!', c, 1); snd.low(); }
  if (e.type === 'self' && me && !(t < called[e.pid])) { called[e.pid] = t + 1.1; say(e.x, e.y - .15, 'That’s you! Call your team', c, .9); snd.miss(); }
  if (e.type === 'steal') { say(e.x, e.y - .09, 'Stolen!', c, .85); if (me) snd.steal(); glad(e.pid); } if (e.type === 'bump') snd.bump(Math.min(1.5, e.v * 3)); if (e.type === 'land') { snd.low(); if (f.rider) { spark(e.x, e.y, '#FFE3F4', 8, .08); say(e.x, e.y - .16, 'Oops!', '#FFE3F4', .8); } } if (e.type === 'out' && e.why !== 'bolt') { snd.out(); spark(e.x, e.y, '#C9A6C4', 7, .05); }
  if (e.type === 'big') { note(f.kind === 'panda' ? 'A sleeping panda! All together!' : 'A big one! Tap it together!'); snd.play('climb'); } if (e.type === 'note') { note(e.text); snd.play('climb'); }
  if (e.type === 'home') {
    const T = TEAM[e.team], big = f.worth > 1; for (let i = e.from; i < e.to; i++) { const h = homes[e.team][i]; coming.push({ team: e.team, i, t, at: t + .42 + (i - e.from) * .13, x: f.x, y: f.y, h, first: i === e.from, big }); } if (e.n < 1) return;
    e.by.forEach(glad); flash(T.color, big ? 2 : .8); const who = f.rider && nameOf(f.rider), own = f.rider && (P[f.rider] || {}).team === e.team; if (own) glad(f.rider); spark(e.x, e.y, T.color, 12, .1); say(Math.max(.16, Math.min(W / H - .16, e.x)), e.y - .12, who ? own ? `${who} is home!` : `They caught ${who}!` : e.n > 1 ? `${e.n} houses!` : 'Home!', T.color, big ? 1.4 : 1); if (f.kind === 'panda') note(`${T.name} brings the panda home!`);
  }
  if (e.type === 'gust') { gales.push({ x: e.x, y: e.y, dir: game.way(e.team), c, t }); snd.gust(); glad(e.pid); e.hit.forEach((k) => tellOne(k)); if (e.hit.length) { snd.away(); say(e.x, e.y - .15, e.hit.length > 1 ? `${e.hit.length} blown away!` : `${nameOf(e.hit[0])} is blown away!`, '#FFE3F4', 1); } }
  if (e.type === 'bolt') e.hit.forEach((k) => tellOne(k)); if (e.type === 'dark') later(() => { if (mode === 'warm') scene(); }, 900);
  if (e.type === 'over') { mode = 'end'; words.length = 0; snd.play('sparkle'); note(e.why === 'full' ? 'The whole village is lit!' : 'Time’s up!'); later(sumUp, 2400); }
  if (e.pid) tellOne(e.pid); (e.by || []).forEach((k) => tellOne(k));
}
const game = makeGame({ emit }), bots = makeBots(game); let look = null;
const stage = { fx, sx, snd, say, spark, glad, flash, breeze, game, P, color, note: (x) => note(x), get W() { return W; }, get H() { return H; } };

/* ---------- who points where ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
const LOOKED = .1; // a projector shows things this much later, and a tap answers what somebody saw
function hear(pid, text, straight) {
  const u = unpack(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; p.rtt = u.rtt;
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.tap = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t);
    health.heard(pid, { straight, rtt: u.rtt, no: last.no }, t); p.glide.hear(u.list.map((s) => { const [x, y] = ours(p, s.x, s.y); return { x, y, t: s.t }; }), t, straight);
    for (const s of u.list) { if (s.no <= p.no) continue; p.no = s.no; [p.x, p.y] = ours(p, s.x, s.y); p.at = s; }
    if (u.how === 'p' || u.how === 'f') game.aim(pid, p.x, p.y);
  }
  for (const a of u.taps) {
    if (a.no <= p.tap && a.no + 100 > p.tap) continue; p.tap = a.no; if (!game.people[pid]) keep(); if (u.how !== 'p' && u.how !== 'f') continue; const [x, y] = ours(p, a.x, a.y), t2 = sec(); if (a.kind !== 3) game.aim(pid, x, y);
    if (frozen() && a.kind !== 2) continue; // letting go still counts while everything waits
    if (a.kind === 3) { p.ok = mode === 'warm' ? 'warm' : mode === 'how' ? round : p.ok; tellOne(pid); continue; } // they tapped "I'm ready" on the card, or Skip in the practice
    if (a.kind === 1) { game.load(pid, t2); continue; } if (a.kind === 2) { game.gust(pid, x, y, t2); continue; } p.tapAt = t2;
    if (mode === 'over') { sky.push({ x: Math.max(.05, Math.min(W / H - .05, x)), y: Math.max(.2, Math.min(.8, y)), t: t2, team: p.team, s: .05, v: .07, w: x }); keepFew(sky, 70); snd.blow(.8); continue; } if (game.phase === 'over') continue;
    const when = a.t === null || p.clock.at(a.t) === null ? t2 : Math.min(t2, t2 - (now() - p.clock.at(a.t)) / 1000); game.tap(pid, x, y, t2, when - (straight ? u.rtt / 2000 : .12) - LOOKED);
  }
}
function fresh(pid) { return { pid, team: -1, name: '', no: 0, tap: 0, tapAt: -9, x: 0, y: 0, glide: makeGlide(), how: 'z', heard: 0, clock: makeClock(), rtt: 0, straight: false, told: '', toldAt: 0, glad: -9, hint: { n: 0, t: -9 } }; }
// Everybody picked a team on the family's page, and the host can move people between rounds.
const sides = (L = inNow()) => { L.forEach((p) => { const k = family.side(p); P[p].team = k === 0 || k === 1 ? k : P[p].team < 0 ? 0 : P[p].team; }); };
const here = (p) => p.bot || now() - p.heard < 4000, lined = (p) => ['p', 'f'].includes(p.how);
// Who hasn't tapped "I'm ready" on the card yet, or Skip in the practice, and whether that's only this one.
const notReady = (k = round) => inNow().filter((p) => here(P[p]) && lined(P[p]) && P[p].ok !== k), lastOne = (pid) => { const L = notReady(); return L.length === 1 && L[0] === pid && inNow().length > 1; };
let link = null;
// What a phone hears: what's on, its team, how many taps until it's back, if it can breathe in, who won, which place, and the line for the bar at the bottom (guide in words.js; on the card it's which round it is, times two, plus one for the last one who hasn't tapped yet).
// Then the lanterns it got home, how many it stole, how many rivals it blew away, and the houses of its team and of the other one.
function tellOne(pid, again) {
  const p = P[pid]; if (!p || p.bot || !link || !p.name || p.team < 0) return; const g = game.people[pid] || {}, t = sec(), able = t >= (g.breath || 0) ? 1 : 0;
  const hint = mode === 'play' && g.pid ? guide(game, g, t, p.hint) : mode === 'how' ? (round + 1) * 2 + (lastOne(pid) ? 1 : 0) : 0;
  const text = tellPack({ phase: [mode, p.team, g.off && ['warm', 'play'].includes(mode) ? Math.max(1, g.left) : 0, able, winner < 0 ? 0 : winner === p.team ? 1 : 2, KINDS.indexOf(kind), hint].join('.'), pts: Math.round(mode === 'over' || mode === 'sum' ? (did[pid] || {}).won || 0 : g.won || 0), cuts: g.stolen || 0, bad: g.blew || 0, place: game.lit[p.team], of: game.lit[1 - p.team], color: TEAM[p.team].color });
  if (text === p.told && !again) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(x, X, Y, s, px, c, a = 1, weight = 800, edge = .22) { if (!s) return; x.save(); x.globalAlpha = a; x.font = `${weight} ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (edge) { const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.lineWidth = px * edge; x.strokeStyle = art.INK; x.strokeText(s, X, Y); } x.fillStyle = c; x.fillText(s, X, Y); x.restore(); }
const short = (x, s, px, most, weight) => { x.font = `${weight} ${px}px ${FONT}`; if (x.measureText(s).width <= most) return s; while (s.length > 1 && x.measureText(`${s}…`).width > most) s = s.slice(0, -1); return `${s.trim()}…`; };
// Everybody on the bank: Gold on the left, Blue on the right. A player is a bobblehead, and whoever the computer plays is one of the cast. Who's on a paper plane isn't down here.
const body = (x, pid, team, X, Y, tall, o) => (P[pid] && P[pid].bot ? folk.draw(x, P[pid].name, team, X, Y, tall, o) : bobs.draw(x, pid, X, Y, tall, { speed: 0, shirt: TEAM[team].color, ...o, pose: o.pose === 'breathe' ? 'lift' : o.pose }));
let rise = .085;
function crowd(t) {
  rise += ((['warm', 'how', 'sum'].includes(mode) ? .085 : 0) - rise) * .14; // between rounds they stand above the dock
  const L = Object.keys(P).filter((p) => P[p].name), n = L.length; if (!n || mode === 'over') return; const both = [0, 1].map((k) => L.filter((p) => P[p].team === k)), gap = both[0].length && both[1].length ? .6 : 0, slot = Math.min(W / (n + gap), H * .22), many = n > 10, tall = Math.min(H * .125, slot * 1.05), F = H * (many ? .945 : .95) - rise * H; let X = W / 2 - slot * (n + gap - 1) / 2;
  const up = game.things.filter((f) => f.rider).map((f) => f.rider);
  both.forEach((Q, k) => { Q.forEach((pid) => {
    const p = P[pid], g = game.people[pid] || {}, on = here(p), gone = !!g.off && ['warm', 'play', 'end'].includes(mode), happy = !gone && t - p.glad < .7, jump = happy ? Math.abs(Math.sin((t - p.glad) / .7 * Math.PI)) * H * .016 : 0;
    if (!up.includes(pid)) { body(fx, pid, k, X, F - jump, tall, { t, pose: gone ? 'sulk' : g.loading ? 'breathe' : happy ? 'cheer' : 'stand', alpha: on ? 1 : .4 }); if (gone) art.dizzy(fx, X, F - tall * 1.05, tall * .3, t); }
    const px = Math.min(H * (many ? .02 : .025), slot * .25), s = mode === 'warm' && !lined(p) ? (on ? 'Lining up' : 'Away') : on ? p.name : 'Away'; text(fx, X, H * (.976 - rise), short(fx, s, px, slot * .94, 700), px, TEAM[k].color, on ? 1 : .5, 700, 0); X += slot;
  }); X += slot * gap; });
}
/** One thing in the air: a lantern, the panda, or somebody on a paper plane. */
function flying(f, t) {
  const o = { t, lean: Math.max(-.4, Math.min(.4, f.vx * .55)) + Math.sin(t * 1.4 + f.id) * .05, squash: Math.max(0, 1 - (t - f.hit) * 5) * Math.cos((t - f.hit) * 20), out: f.down ? Math.min(1, (t - f.down) / (RULE.low * (f.need > 1 ? 3 : 1))) * .85 : 0, big: f.kind === 'big' }, X = f.x * H, Y = f.y * H, r = f.r * H * Math.min(1, .3 + (t - f.t0) * 2.5);
  if (f.kind === 'panda') sleeper(fx, X, Y, r, f.team, o);
  else if (f.rider) { const p = P[f.rider], k = p ? p.team : 0; f.dir = Math.abs(f.vx) > .04 ? Math.sign(f.vx) : f.dir || game.way(k); art.ride(fx, X, Y, r, f.team, game.place.ride, f.dir, Math.max(-.5, Math.min(.5, f.vy * .9)), (x, tall) => body(x, f.rider, k, 0, 0, tall, { t, pose: f.down ? 'sulk' : 'cheer', dir: f.dir }), o); if (p && !['how', 'sum', 'over'].includes(mode)) text(sx, X, Y + r * 1.62, p.name, H * .0195, TEAM[k].color, .95, 700, .22); }
  else art.lantern(fx, X, Y, r, f.team, o);
  // Who's at a heavy one right now, and how many it takes.
  if (f.need > 1 && !['how', 'sum', 'over'].includes(mode)) { const n = [0, 1].map((k) => game.mates(f, k, t).length), k = n[1] > n[0] ? 1 : 0; art.crew(sx, X, Y + r * (f.kind === 'panda' ? 1.35 : 1.5), H * .05, n[k], Math.min(f.need, Math.max(1, game.team(k).length)), TEAM[k].color); }
}
const over = (L, secs, t, draw) => { for (let i = L.length - 1; i >= 0; i--) { const k = (t - L[i].t) / secs; if (k >= 1) L.splice(i, 1); else draw(L[i], Math.max(0, k)); } };
function paint(t) {
  arrive(t); fx.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); const fl = t - flashed.t; if (fl < .5) { fx.globalAlpha = .12 * (flashed.k || 1) * (1 - fl / .5); fx.fillStyle = flashed.c; fx.fillRect(0, 0, W, H); fx.globalAlpha = 1; }
  // The winners' sky: hundreds of lanterns could be up there.
  if (mode === 'over') { sky.forEach((l) => art.lantern(fx, (l.x + Math.sin((t - l.t) * .5 + l.w * 9) * .03) * H, (l.y - (t - l.t) * l.v) * H, l.s * H * Math.min(1, .2 + (t - l.t) * 2), l.team, { t, lean: Math.sin(t + l.w * 7) * .07 })); for (let i = sky.length - 1; i >= 0; i--) if (sky[i].y - (t - sky[i].t) * sky[i].v < -.1) sky.splice(i, 1); }
  const on = ['count', 'play', 'end', 'warm'].includes(mode); if (on && look && look.draw) look.draw(t);
  over(winds, .5, t, (w, k) => art.swoosh(fx, w.x * H, w.y * H, w.r * H, w.dir, w.up, k, w.c, w.strong)); game.things.forEach((f) => flying(f, t)); if (on && look && look.over) look.over(t);
  coming.forEach((c) => { const k = Math.min(1, (t - c.t) / (c.at - c.t)), e = k * k * (3 - 2 * k), X = c.x + (c.h.x - c.x) * e, Y = c.y + (c.h.y - .03 - c.y) * e - Math.sin(k * Math.PI) * .05; art.lantern(fx, X * H, Y * H, .04 * H * (1 - k * .55), c.team, { t }); });
  pops.forEach((p) => { const h = homes[p.team][p.i]; if (h) art.home(fx, h, p.team, H, true, (t - p.t) / .45); });
  over(gales, .8, t, (g, k) => art.gale(fx, g.x * H, g.y * H, RULE.gust * H, g.dir, k, g.c)); over(sparks, .6, t, (s, k) => art.spark(fx, s.x * H, s.y * H, s.r * H, k, s.c, s.n));
  fx.drawImage(bank, 0, H - bank.height); crowd(t); if (mode === 'count') ring(t); over(curls, .4, t, (c, k) => art.curl(sx, c.x * H, c.y * H, H * .024, k, c.c));
  pointers(t); over(words, 1.2, t, (w, k) => text(sx, w.x * H, Math.max(.165, w.y - .06 * (1 - (1 - k) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 7), w.color, Math.min(1, (1 - k) * 3.6)));
}
function pointers(t) {
  if (['over', 'how', 'sum'].includes(mode)) return; const L = Object.keys(P).filter((p) => P[p].name), many = L.length > 10, r = H * (many ? .0095 : .012), at = now(), spots = [];
  for (const pid of L) {
    const p = P[pid], g = game.people[pid] || {}; if (p.bot) { if (mode === 'count') continue; p.x = g.x; p.y = g.y; } else if (!here(p) || !lined(p)) continue;
    const [gx, gy] = p.bot ? [p.x, p.y] : p.glide.at(at), { x: X, y: Y, off: out, a } = edge(gx, gy, { w: W / H, side: .07, top: mode === 'warm' ? .035 : .165, bottom: .11 }); if (out && !p.bot) arrow(sx, X * H, Y * H, a, r, color(pid)); // outside the screen it waits at the edge, so nobody loses theirs
    if (!p.bot && g.pid && !g.off && game.phase !== 'over') { const f = game.aimed(g, t); if (f && !f.held && f.rider !== pid) art.held(sx, f.x * H, f.y * H, f.r * H, game.way(p.team), color(pid), t); }
    if (g.loading && t - g.loading < 9) art.breath(sx, X * H, Y * H, H * .024, Math.min(1, (t - g.loading) / .6), color(pid), t);
    art.pointer(sx, X * H, Y * H, r * (p.bot ? .8 : 1), color(pid), { off: out, gone: !!g.off, tap: Math.min(1, (t - (p.bot ? g.atT || 0 : p.tapAt)) * 6) }); if (g.off) art.dizzy(sx, X * H, (Y - .03) * H, H * .026, t);
    if (!p.bot && !spots.some((q) => Math.hypot(q[0] - X, (q[1] - Y) * 1.6) < .07) && spots.push([X, Y])) text(sx, X * H, (Y + (many ? .032 : .04)) * H, p.name, H * (many ? .0185 : .024), '#FFFFFF', 1, 700, .2); // the computer's only have their ring, so it stays tidy, and where a few people point at the same thing only one name shows
  }
}
// Where to point while lining up (spots.js), and the rings around the number of the countdown.
const targets = makeSpots({ ink: '#43083F' }), aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: color(id) })), { middle: mode !== 'count' });
function ring(t) { const x = sx, r = H * .24; x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, 7); x.stroke(); } x.restore(); }

let party = 0, cardAt = 0, allAt = 0, gone = [], puffAt = 0; // gone = who still has to line up
// Before anybody can play, the evening plays by itself. While the first ones line up it's quiet, so nothing is in front of the spot they point at.
function idle(t) {
  const L = inNow().map((p) => P[p]).filter(here); if (L.some(lined)) return; if (L.some((p) => p.how === 'a')) { game.things.length = 0; return; } if (t < puffAt) return; puffAt = t + .22;
  const f = game.things[Math.floor(Math.random() * game.things.length)]; if (!f) return; const k = f.team < 0 ? f.id % 2 : f.team; f.team = k; f.hit = t; f.vx += game.way(k) * .1; f.vy -= f.y > .5 ? .2 : .05; breeze(f.x, f.y, f.r, game.way(k), .3, TEAM[k].color);
}
let before = sec();
function loop(frame) {
  if (frame) health.frame(frame);
  const t = sec(), dt = Math.min(.05, t - before); before = t; game.step(t); if (mode === 'play' && !frozen()) bots.step(t, dt); if (mode === 'warm') idle(t);
  if (mode === 'how') { const L = notReady(); card.wait(L.map((p) => P[p].name)); if (!L.length && t > cardAt + 1) from = Math.min(from, t + .9); if (t > from) countdown(); }
  // The practice ends by itself once everybody has lined up and had a go.
  if (mode === 'warm' && ready && !gone.length) { if (!allAt) allAt = t; if (t > allAt + 25 || (t > allAt + 1 && !notReady('warm').length)) start(); } else allAt = 0;
  if (mode === 'sum' && t > from) { round++; deal(); }
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else begin(t); } }
  // The sky belongs to the winners afterwards.
  if (mode === 'over' && t > party) { party = t + .12 + Math.random() * .2; const s = .022 + Math.random() * .04; sky.push({ x: Math.random() * W / H, y: 1.02, t, team: winner < 0 ? Math.floor(Math.random() * 2) : Math.random() < .88 ? winner : -1, s, v: .05 + s * 1.2, w: Math.random() }); keepFew(sky, 90); }
  const left = game.remain(t), s = mode === 'play' ? Math.ceil(left) : ['how', 'count'].includes(mode) ? RULE.secs : '', clock = s === '' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if ($('time').textContent !== clock) { $('time').textContent = clock; $('time').classList.toggle('hurry', mode === 'play' && left <= RULE.rush); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); if (mode === 'play' && s === RULE.rush) { note(kind === 'planes' ? 'Now every rider counts double!' : 'Now every lantern counts double!'); snd.band(3, 'party'); } }
  if (now() - keptAt > 120) keep(); aimHere(); try { paint(t); } catch (e) { console.error(e); } // one picture that goes wrong never stops the game
  inNow().forEach((p) => { if (now() - P[p].toldAt > 400) tellOne(p, true); }); requestAnimationFrame(loop);
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = later(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
let keptAt = 0;
function keep() {
  keptAt = now(); const L = inNow(); sides(L.filter((p) => mode === 'warm' || !game.people[p])); if (mode === 'warm') L.forEach((p) => { if (here(P[p]) && lined(P[p])) game.person(p, P[p].team).team = P[p].team; });
  Object.values(game.people).forEach((g) => { if (g.loading && P[g.pid] && !P[g.pid].bot && now() - P[g.pid].heard > 1500) g.loading = 0; }); // a phone that went silent doesn't hold its breath forever
  const n = L.filter((p) => here(P[p]) && lined(P[p])).length; ready = n > 0;
  if (mode === 'warm') { const was = Object.keys(names).filter((p) => !P[p]).map((p) => names[p].name); gone = [...L.filter((p) => !here(P[p]) || !lined(P[p])).map((p) => P[p].name), ...was]; const h = !L.length ? 'Waiting for the phones' : gone.length ? `Waiting for ${gone.length > 3 ? `${gone.length} players` : gone.join(', ')}` : 'Everybody is ready'; if ($('wait').textContent !== h) $('wait').textContent = h; }
  const on = `Round ${round + 1} of ${ROUNDS}`; if (sure && sec() > sure) sure = 0;
  family.step(mode === 'warm' ? { go: n ? 'Next' : '', why: 'Somebody has to line up their phone first' } : mode === 'how' ? { go: 'Next', now: on } : mode === 'sum' ? { go: 'Next', now: `${on} is over` } : mode === 'play' ? { go: sure ? `End round, ${Math.max(...won) + 1 >= WINS || round + 1 >= ROUNDS ? 'see who won' : 'go to next round'}?` : 'Next', now: on } : { now: on });
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('result').hidden = !['sum', 'over'].includes(mode); $('score').hidden = mode === 'warm'; [0, 1].forEach((k) => { $(`pips${k}`).innerHTML = Array.from({ length: WINS }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join(''); }); keep(); }
// The teams as they were picked, and the computer for whoever's missing.
function fill() {
  const hard = { bots: .85, taps: 3, lift: 0, ...family.level() }; RULE.taps = hard.taps; lift = hard.lift; // how hard it is, as picked on the landing page
  sides(); const L = inNow().filter((p) => here(P[p])); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); L.forEach((p) => { game.person(p, P[p].team).team = P[p].team; });
  const Q = [0, 1].map((k) => L.filter((p) => P[p].team === k)); unbot(); const most = Math.max(FILL, Q[0].length, Q[1].length); [0, 1].forEach((k) => { for (let n = Q[k].length, i = k; n < most; n++, i += 2) { const pid = `bot${i}`; P[pid] = { ...fresh(pid), team: k, bot: true, name: BOTS[i % BOTS.length], how: 'p' }; bots.add(pid, k, hard.bots - .05 + Math.random() * .1); } }); Object.values(P).forEach((p) => { if (p.bot) folk.ready(p.name, p.team, 1); });
}
function unbot() { bots.clear(); Object.keys(P).forEach((p) => { if (P[p].bot) delete P[p]; }); }
/** Go to a place, with nothing of the last one left. */
function visit(k, phase, t) { kind = k; [winds, words, sparks, curls, gales, sky].forEach((L) => { L.length = 0; }); game.go(phase, t, k); look = LOOKS[k].look(stage); scene(); }
// Next, from the dock, the command center or the host's phone. In the middle of a round it asks first, like in every game.
function next() { if (mode === 'warm') start(); else if (mode === 'play') { if (sure) { sure = 0; game.end(); } else { sure = sec() + 4; keep(); } } else if (['how', 'sum'].includes(mode)) from = 0; }
function start() { if (mode !== 'warm' || !ready) return; snd.start(); family.begin(); winner = -1; round = 0; score.fill(0); won.fill(0); Object.keys(did).forEach((p) => delete did[p]); deal(); }
// The next round: first everybody sees what to do.
function deal() {
  fill(); const k = pick || nextPlace(night.been, round, lift); winner = -1; visit(k, 'play', sec()); game.go('over', sec()); if (!night.been.includes(k)) night.been.push(k); remember(); snd.band(1, 'party');
  mode = 'how'; cardAt = sec(); from = cardAt + 45; card.show({ small: `Round ${round + 1}`, name: WORDS[k].name, boxes: boxes(k) }); show(); inNow().forEach((p) => tellOne(p));
}
function countdown() { card.hide(); mode = 'count'; $('aim').classList.add('on'); count = 9; from = sec() + 3; show(); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); visit(kind, 'play', t); bots.fresh(); show(); snd.play('go'); snd.band(2, 'party'); inNow().forEach((p) => tellOne(p)); }
function lobby() { mode = 'warm'; winner = -1; unbot(); visit(KINDS[0], 'warm', sec()); snd.band(.5, 'party'); show(); }
// How a round went, and after the last one who won. What everybody did counts for the whole game.
function sumUp() {
  if (mode !== 'end') return; const lit = game.lit, g = lit[0] === lit[1] ? -1 : lit[0] > lit[1] ? 0 : 1; if (g >= 0) { won[g]++; score[g] += WORTH; } [0, 1].forEach((k) => { score[k] += lit[k] * HOUSE; });
  const L = game.table().filter((r) => P[r.pid]).map((r) => ({ ...r, name: P[r.pid].name, av: P[r.pid].av, bot: !!P[r.pid].bot })); L.forEach((r) => { const q = did[r.pid] || (did[r.pid] = { won: 0 }); q.won += r.won; q.team = r.team; q.bot = r.bot; });
  const all = Math.max(...won) >= WINS || round + 1 >= ROUNDS; winner = all ? (score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1) : g; mode = all ? 'over' : 'sum'; from = sec() + 12; const T = winner < 0 ? null : TEAM[winner], a = Math.max(...lit), b = Math.min(...lit);
  const best = (head, k, unit) => { const top = Math.max(0, ...L.map((r) => r[k])), B = top ? L.filter((r) => r[k] === top).slice(0, 2) : []; return B.length ? `<p><small>${head}</small><span>${B.map((r) => `${r.bot ? folk.head(r.name, r.team) : av({ pid: r.pid, av: r.av }, '', TEAM[r.team].color)} ${esc(r.name)}`).join(' ')}</span><b>${top}${unit}</b></p>` : ''; };
  $('result').innerHTML = `<div class="${T ? `t${winner}` : ''}"><h1>${!T ? 'Dead even!' : all ? `${T.name} wins it all!` : `${T.name} takes it!`}</h1><p>${a === b ? `${a} houses each.` : `${a} houses to ${b}.`} ${all ? `${Math.max(...won)} rounds to ${Math.min(...won)}.` : `First to ${WINS} rounds.`}</p><div>${best('Most brought home', 'won', '')}${best('Biggest thief', 'stolen', ' stolen')}${best('Strongest gust', 'blew', ' blown away')}${best('Best rescue', 'helped', ' saved')}</div></div>`;
  snd.play(all ? 'fanfare' : 'toot'); snd.band(.5, 'party'); inNow().forEach((p) => tellOne(p)); show();
  // The points go to the family's leaderboard as soon as there's a winner.
  if (all) family.over([0, 1].map((k) => ({ name: TEAM[k].name, score: score[k], people: inNow().filter((p) => did[p] && P[p].team === k) })));
}

game.wide(innerWidth / innerHeight); game.go('warm', sec()); look = LOOKS[kind].look(stage); addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av || initial(r.name); sides(); if (!had && now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); }
family.ready.then(() => { link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  setInterval(() => { if (!['warm', 'over'].includes(mode)) return; Object.keys(P).forEach((p) => { if (!P[p].bot && now() - P[p].heard > 120e3) out(p); }); }, 10e3); }, () => {});
if (rehearsal) window.GUST = { game, bots, P, sec, score, won, family, night, KINDS, get round() { return round; }, get kind() { return kind; }, set pick(k) { pick = k; }, get mode() { return mode; }, RULE };
