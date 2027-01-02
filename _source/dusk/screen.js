// The big screen of Dusk: the evening sky, the valley two teams fight over, everybody who plays in front of it, and where each of them points. The rules are in rules.js, the drawings in art.js.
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
import { makeSpots } from '../pointer/spots.js';
import { unpack } from '../pointer/tap-wire.js';
import { makeGlide } from '../pointer/glide.js';
import { makeHealth } from '../pointer/health.js';
import { makeGame, makeBots, KINDS, T as RULE } from './rules.js';
import { SHAPES } from './rounds/valley.js';
import { WORDS, boxes } from './rounds/words.js';
import { guide } from './rounds/guide.js';
import { valley } from './looks/valley.js';
import { pandas } from './looks/pandas.js';
import { river } from './looks/river.js';
import { rain } from './looks/rain.js';
import { stars } from './looks/stars.js';
import { storm } from './looks/storm.js';
import { forest } from './looks/forest.js';
import * as art from './art.js';
import * as folk from './folk.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), now = () => window.performance.now(), sec = () => performance.now() / 1000;
// The page around this one (../family/big.js) has the room, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where the phones point.
const family = familyGame({ game: 'dusk', next, players: (all) => seen(all) }), snd = makeSound(1.5, family.sound);
const TEAM = art.TEAMS, color = (pid) => (TEAM[(P[pid] || {}).team] || {}).color || '#fff';
// Everybody is in a team of at least this many: the computer plays for whoever's missing.
const FILL = 3, BOTS = folk.NAMES;
// A game is five rounds at the most, each of another kind, and the first team with three rounds takes it, like in Haul.
// For the leaderboard a round is worth WORTH, and every round also counts as many points as the team has percent of the valley. So the team with more rounds always has more points, too.
const card = bigCard({ ink: '#2E0631', tint: '#FBEFF8' });
const ROUNDS = 5, WINS = 3, WORTH = 300;
// mode: warm = phones line up. how = what's next. count, play, end = a round. sum = how that round went. over = how the last one went, and who won.
let mode = 'warm', from = 0, count = 0, winner = -1, ready = false, round = 0, sure = 0; const score = [0, 0], won = [0, 0], did = {};
// What this night has had already: which kinds come next, and which were explained. Also after a reload.
const night = { bag: [], knows: [] }; let pick = ''; try { Object.assign(night, JSON.parse(sessionStorage.getItem('dusk-night'))); } catch { /* none yet */ } const remember = () => { try { sessionStorage.setItem('dusk-night', JSON.stringify(night)); } catch { /* until this page closes */ } };
const names = {}, P = {}, back = $('back'), bx = back.getContext('2d'), front = $('stage'), fx = front.getContext('2d'), marks = $('marks'), sx = marks.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name && !P[p].bot);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = PAGE_VERSION; keepAwake(); art.ready();

/* ---------- the pictures ---------- */
let W = 0, H = 0, K = 1, lit = null, lx = null, land = null, bank = null, trees = null, tx = null, wins = [], shown = []; // wins = every paddy and tree in pixels, shown = whose color each has on the screen
const COLS = 44, hx = Object.assign(document.createElement('canvas'), { width: COLS, height: 32 }).getContext('2d'); let cols = [];
const health = makeHealth({ blunt: () => size(), name: (p) => (P[p] || {}).name || p });
function size() {
  const w = innerWidth, h = innerHeight, was = game.lights.slice(); K = Math.min(devicePixelRatio || 1, 2, 2560 / w) * health.k; W = Math.round(w * K); H = Math.round(h * K); [back, front, marks].forEach((c) => { c.width = W; c.height = H; }); bx.drawImage(art.sky(W, H), 0, 0);
  land = art.valley(W, H); wins = land.lights; bank = art.shore(W, H); [lit, trees] = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }); lx = lit.getContext('2d'); tx = trees.getContext('2d'); game.land(wins.map((l) => [l.x / H, l.y / H]));
  // A screen that changes its size in the middle of a round gets a new valley: each light goes to whoever had the nearest one.
  if (was.length) { const k = W / H / Math.max(.1, ...was.map((v) => v.x)); game.lights.forEach((v) => { let d = 9; was.forEach((o) => { const q = Math.hypot(o.x * k - v.x, o.y - v.y); if (q < d) { d = q; v.team = o.team; } }); if (v.team >= 0) game.lit[v.team]++; }); }
  repaint(); room();
}
function repaint() { shown = game.lights.map((v) => v.team); turning.length = 0; lx.clearRect(0, 0, W, H); lx.drawImage(land.c, 0, 0); tx.clearRect(0, 0, W, H); tx.drawImage(land.huts, 0, 0); shown.forEach((k, i) => glaze(i)); tally(); }
const glaze = (i) => art.light(wins[i].tree ? tx : lx, wins[i], shown[i]);
function tally() { cols = Array.from({ length: COLS }, () => [0, 0, 0]); shown.forEach((k, i) => { const c = cols[Math.min(COLS - 1, Math.floor(wins[i].x / W * COLS))]; c[2]++; if (k >= 0) c[k]++; }); }
// A burst lights what's below it one after the other, from the middle out, and sparks fall to them.
const turning = [], embers = [];
function turn(e) { const t = sec(), L = e.turned, every = Math.max(1, Math.ceil(L.length / 34)); L.forEach((v, i) => { const d = Math.abs(v.x - e.x), at = t + (e.quick ? .3 : .38 + (e.later || 0) + d * 1.1); turning.push({ i: v.i, team: e.team, at }); if (i % every === 0 && !e.quick) embers.push({ x0: e.x, y0: e.y, x1: v.x, y1: v.y, t, at, c: TEAM[e.team].color }); }); if (embers.length > 260) embers.splice(0, embers.length - 260); }
function settle(t) { let some = false; for (let n = 0; n < turning.length;) { const q = turning[n]; if (t < q.at) { n++; continue; } shown[q.i] = q.team; glaze(q.i); turning.splice(n, 1); some = true; } if (some) tally(); }
// While phones line up, everything rises beside the words.
const room = () => { const l = mode === 'warm' ? Math.max(...[...document.querySelectorAll('#title h1, #title .lede')].map((e) => e.getBoundingClientRect().right)) * K : 0, w = (W - l) / H; if (w > .3) game.room(l / H, w); else game.room(0, W / H); };

const blooms = [], words = [], wets = []; let flashed = { t: -9, c: '#fff' };
const say = (x, y, text, color, big) => { words.push({ x, y, text, color, big, t: sec() }); if (words.length > 26) words.shift(); };
function bloom(x, y, colors, size, shape) { blooms.push({ x: x * H, y: y * H, r: size * H, size: size / .17, shape, colors, t: sec(), tw: ['star', 'heart', 'bloom'].includes(shape) ? (Math.random() - .5) * .3 : Math.random() * 6 }); if (blooms.length > 70) blooms.shift(); }
const puff = (x, y, c, n, size) => puffs.push({ x, y, t: sec(), c, n, s: size }), glad = (pid) => { if (P[pid]) P[pid].glad = sec(); }, flash = (c, k) => { flashed = { t: sec(), c, k }; };
// What happens in every kind of round. The rest is up to how that round looks (looks/).
function emit(e) {
  const p = P[e.pid], c = color(e.pid), t = sec(); if (look && look.event) look.event(e, t);
  if (e.type === 'miss') { puff(e.x, e.y, c, 5, .03); if (!(p && p.bot)) snd.miss(); } if (e.type === 'toss') { snd.toss(); glad(e.pid); }
  if (e.type === 'splash') { wets.push({ x: e.x, y: e.y, t }); snd.splash(); e.hit.forEach((k) => tellOne(k)); if (e.hit.length) say(e.x, e.y - .1, e.hit.length > 1 ? `${e.hit.length} soaked!` : `${(P[e.hit[0]] || {}).name || ''} is soaked!`, '#BFF3FF', 1.1); }
  if (e.type === 'help') { puff(e.x, e.y, '#BFF3FF', 7, .05); tellOne(e.to); } if (e.type === 'dry') { tellOne(e.pid); glad(e.pid); }
  if (e.type === 'over') { mode = 'end'; snd.play('sparkle'); later(sumUp, 2200); }
  if (e.pid) tellOne(e.pid);
}
const puffs = [], game = makeGame({ emit }), bots = makeBots(game);
// How each kind of round looks. A look starts fresh with every round.
const LOOKS = { valley, pandas, river, rain, stars, storm, forest }; let look = null; const stage = { fx, sx, snd, say, puff, glad, flash, bloom, game, P, color, note: (x) => note(x), text: (...a) => text(...a), turn: (e) => turn(e), get W() { return W; }, get H() { return H; } };

/* ---------- who points where ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
const LOOKED = .1; // a projector shows things this much later, and a tap answers what somebody saw
function hear(pid, text, straight) {
  const u = unpack(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; if (u.wide) { p.wide = u.wide; p.miss = u.miss; } p.rtt = u.rtt;
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.tap = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
    health.heard(pid, { straight, rtt: u.rtt, no: last.no }, t); p.glide.hear(u.list.map((s) => { const [x, y] = ours(p, s.x, s.y); return { x, y, t: s.t }; }), t, straight);
    for (const s of u.list) { if (s.no <= p.no) continue; p.no = s.no; [p.x, p.y] = ours(p, s.x, s.y); p.at = s; }
    if (u.how === 'p' || u.how === 'f') game.aim(pid, p.x, p.y);
  }
  for (const a of u.taps) {
    if (a.no <= p.tap && a.no + 100 > p.tap) continue; p.tap = a.no; if (!game.people[pid]) keep(); if (u.how !== 'p' && u.how !== 'f') continue; const [x, y] = ours(p, a.x, a.y), t = sec(); if (a.kind !== 3) game.aim(pid, x, y);
    if (frozen() && a.kind !== 2) continue; // letting go still counts while everything waits
    if (a.kind === 3) { p.ok = mode === 'warm' ? 'warm' : mode === 'how' ? round : p.ok; tellOne(pid); continue; } // they tapped "I'm ready" on the card, or Skip in the practice
    if (a.kind === 1) { if (game.phase !== 'over') game.load(pid, t); continue; } if (a.kind === 2) { if (game.phase !== 'over') game.toss(pid, x, y, t); continue; } p.tapAt = t;
    if (mode === 'over') { bloom(Math.max(0, Math.min(W / H, x)), Math.max(.05, Math.min(.75, y)), [color(pid)], .1, 'small'); snd.burst(.4); continue; } if (game.phase === 'over') continue;
    const at = a.t === null || p.clock.at(a.t) === null ? t : Math.min(t, t - (now() - p.clock.at(a.t)) / 1000); game.tap(pid, x, y, t, at - (straight ? u.rtt / 2000 : .12) - LOOKED);
  }
}
function fresh(pid) { return { pid, team: -1, name: '', no: 0, tap: 0, tapAt: -9, x: 0, y: 0, glide: makeGlide(), how: 'z', heard: 0, clock: makeClock(), late: 0, rtt: 0, straight: false, told: '', toldAt: 0, glad: -9, hint: { n: 0, t: -9 } }; }
// Everybody picked a team on the family's page, and the host can move people between rounds.
const sides = (L = inNow()) => { L.forEach((p) => { const k = family.side(p); P[p].team = k === 0 || k === 1 ? k : P[p].team < 0 ? 0 : P[p].team; }); };
// Who hasn't tapped "I'm ready" on the card yet, or Skip in the practice, and whether that's only this one.
const notReady = (k = round) => inNow().filter((p) => here(P[p]) && ['p', 'f'].includes(P[p].how) && P[p].ok !== k), lastOne = (pid) => { const L = notReady(); return L.length === 1 && L[0] === pid && inNow().length > 1; };
let link = null; const here = (p) => p.bot || now() - p.heard < 4000;
// What a phone hears: what's on, its team, how many taps until it's dry, if its water is ready, and who won. Then the lights it won, how many it stole, how often it got somebody, and how much of the valley is its team's. The last number of the first part is the line for the bar at the bottom (rounds/guide.js), and on the card which round it is, times two, plus one for the last one who hasn't tapped yet.
function tellOne(pid, again) {
  const p = P[pid]; if (!p || p.bot || !link || !p.name) return; const g = game.people[pid] || {}, t = sec(), ready = t >= (g.water || 0) ? 1 : 0, mine = Math.round(game.share(p.team) * 100), text = tellPack({ phase: [mode, p.team, g.wet && ['warm', 'play'].includes(mode) ? Math.max(1, g.tapsLeft) : 0, ready, winner < 0 ? 0 : winner === p.team ? 1 : 2, KINDS.indexOf(mode === 'warm' ? KINDS[0] : kind), g.holds ? 1 : 0, mode === 'play' && g.pid ? guide(game, g, t, p.hint) : mode === 'how' ? (round + 1) * 2 + (lastOne(pid) ? 1 : 0) : 0].join('.'), pts: Math.round(mode === 'over' || mode === 'sum' ? (did[pid] || {}).won || 0 : g.won || 0), cuts: Math.round(g.stolen || 0), bad: g.soaked || 0, place: mine, of: Math.round(game.share(1 - p.team) * 100), color: TEAM[p.team].color });
  if (text === p.told && !again) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(x, X, Y, s, px, color, a = 1, weight = 800, edge = .22) { if (!s) return; x.save(); x.globalAlpha = a; x.font = `${weight} ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (edge) { const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.lineWidth = px * edge; x.strokeStyle = '#2E0631'; x.strokeText(s, X, Y); } x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
const short = (x, s, px, most, weight) => { x.font = `${weight} ${px}px ${FONT}`; if (x.measureText(s).width <= most) return s; while (s.length > 1 && x.measureText(`${s}…`).width > most) s = s.slice(0, -1); return `${s.trim()}…`; };
// Everybody on the bank: Gold on the left, Blue on the right. A player is a bobblehead, and whoever the computer plays is one of the cast.
const body = (x, pid, team, X, Y, tall, o) => (P[pid] && P[pid].bot ? folk.draw(x, P[pid].name, team, X, Y, tall, o) : bobs.draw(x, pid, X, Y, tall, { speed: 0, shirt: TEAM[team].color, ...o }));
const spot = {}; let lift = .085;
function crowd(t) {
  lift += ((['warm', 'how', 'sum'].includes(mode) ? .085 : 0) - lift) * .14; // between rounds they stand above the dock
  const L = Object.keys(P).filter((p) => P[p].name), n = L.length; if (!n || mode === 'over') return; const both = [0, 1].map((k) => L.filter((p) => P[p].team === k)), gap = both[0].length && both[1].length ? .6 : 0, slot = Math.min(W / (n + gap), H * .22), many = n > 10, tall = Math.min(H * .125, slot * 1.05), F = H * (many ? .945 : .95) - lift * H; let X = W / 2 - slot * (n + gap - 1) / 2;
  both.forEach((T, k) => { T.forEach((pid) => {
    const p = P[pid], g = game.people[pid] || {}, up = here(p), wet = !!g.wet && ['warm', 'play', 'end'].includes(mode), glad = !wet && t - p.glad < .7, jump = glad ? Math.abs(Math.sin((t - p.glad) / .7 * Math.PI)) * H * .016 : 0; spot[pid] = [X, F - tall * .9]; body(fx, pid, k, X, F - jump, tall, { t, pose: wet ? 'sulk' : g.loading ? 'lift' : glad ? 'cheer' : 'stand', alpha: up ? 1 : .4 }); if (wet) art.drips(fx, X, F, tall * .8, tall, t); if (g.loading) art.balloon(fx, X, F - tall * 1.28, tall * .22, Math.min(1, (t - g.loading) / .6));
    const px = Math.min(H * (many ? .02 : .025), slot * .25), s = mode === 'warm' && !(p.how === 'p' || p.how === 'f') ? (up ? 'Lining up' : 'Away') : up ? p.name : 'Away'; text(fx, X, H * (.976 - lift), short(fx, s, px, slot * .94, 700), px, TEAM[k].color, up ? 1 : .5, 700, 0); X += slot;
  }); X += slot * gap; });
}
function paint(t) {
  settle(t); fx.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); const fl = t - flashed.t; if (fl < .5) { fx.globalAlpha = .13 * (flashed.k || 1) * (1 - fl / .5); fx.fillStyle = flashed.c; fx.fillRect(0, 0, W, H); fx.globalAlpha = 1; }
  for (let i = blooms.length - 1; i >= 0; i--) { const b = blooms[i], k = t - b.t; if (k > art.lifeOf(b)) { blooms.splice(i, 1); continue; } art.burst(fx, b, k, blooms.length > 32 && b.size < 1); }
  fx.save(); fx.beginPath(); fx.rect(0, 0, W, H * .82); fx.clip(); // the rest is still behind the valley
  if (look) look.draw(t);
  fx.restore();
  for (let i = puffs.length - 1; i >= 0; i--) { const b = puffs[i], k = Math.max(0, (t - b.t) / .5); if (k >= 1) { puffs.splice(i, 1); continue; } fx.fillStyle = b.c; fx.globalAlpha = .75 * (1 - k); for (let j = 0; j < b.n; j++) { const a = j / b.n * 6.283, d = b.s * (1 - (1 - k) ** 2); fx.beginPath(); fx.arc((b.x + Math.cos(a) * d) * H, (b.y + Math.sin(a) * d) * H, H * .0045 * (1 - k * .6), 0, 7); fx.fill(); } } fx.globalAlpha = 1;
  // The valley, and the sky behind it glows in the color of whoever has that stretch.
  hx.clearRect(0, 0, COLS, 32); cols.forEach(([a, b, n], i) => { if (!n || a === b) return; hx.globalAlpha = .75 * Math.abs(a - b) / n; hx.drawImage(art.haze(a > b ? 0 : 1), i, 0, 1, 32); }); fx.imageSmoothingQuality = 'high'; fx.drawImage(hx.canvas, 0, H * .44, W, H * .26);
  const y = Math.floor(H * (art.GROUND - .07)), h = H - y; for (const c of [lit, trees]) fx.drawImage(c, 0, y, W, h, 0, y, W, h);
  if (look && look.over && ['count', 'play', 'end'].includes(mode)) look.over(t);
  fx.save(); fx.lineCap = 'round'; for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i], k = (t - e.t) / (e.at - e.t); if (k >= 1) { embers.splice(i, 1); continue; } const at = (u) => [(e.x0 + (e.x1 - e.x0) * (1 - (1 - u) ** 1.6)) * H, (e.y0 + (e.y1 - e.y0) * u * u - .05 * Math.sin(u * 3.1)) * H], A = at(Math.max(0, k - .09)), B = at(k); fx.strokeStyle = e.c; fx.lineWidth = H * .0042; fx.beginPath(); fx.moveTo(...A); fx.lineTo(...B); fx.stroke(); } fx.restore();
  fx.drawImage(bank, 0, H - bank.height); crowd(t); if (mode === 'count') ring(t);
  const L = Object.keys(P).filter((p) => P[p].name), r = H * (L.length > 10 ? .0095 : .012);
  if (!['over', 'how', 'sum'].includes(mode)) for (const pid of L) {
    const p = P[pid], g = game.people[pid] || {}; if (p.bot) { if (mode === 'count') continue; p.x = g.x; p.y = g.y; } else if (!here(p) || p.how === 'z' || p.how === 'a') continue; const [gx, gy] = p.bot ? [p.x, p.y] : p.glide.at(now()), m = .02, X = Math.max(m, Math.min(W / H - m, gx)), Y = Math.max(m, Math.min(1 - m, gy)), off = X !== gx || Y !== gy; // outside the screen it waits at the edge, so nobody loses theirs
    if (g.loading && t - g.loading < 9) art.balloon(sx, X * H, (Y - .045) * H, H * .026, Math.min(1, (t - g.loading) / .6)); art.pointer(sx, X * H, Y * H, r * (p.bot ? .8 : 1), color(pid), { off, wet: !!g.wet, tap: Math.min(1, (t - (p.bot ? g.atT : p.tapAt)) * 6) }); if (g.wet) art.drips(sx, X * H, (Y + .05) * H, H * .05, H * .07, t);
    text(sx, X * H, (Y + (L.length > 10 ? .032 : .04)) * H, p.name, H * (p.bot || L.length > 10 ? .0185 : .024), '#FFFFFF', p.bot ? .75 : 1, 700, .2);
  }
  for (const b of game.balloons) { const k = Math.min(1, (t - b.t) / (b.land - b.t)), [X0, Y0] = spot[b.pid] || [W / 2, H * .9]; art.balloon(sx, X0 + (b.x * H - X0) * k, Y0 + (b.y * H - Y0) * k - Math.sin(k * Math.PI) * H * .12, H * .034, 1, k * 9); }
  for (let i = wets.length - 1; i >= 0; i--) { const w = wets[i], k = Math.max(0, (t - w.t) / .7); if (k >= 1) { wets.splice(i, 1); continue; } art.splash(sx, w.x * H, w.y * H, RULE.splash * H, k); }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.2) { words.splice(i, 1); continue; } text(sx, w.x * H, Math.max(Math.abs(w.x - W / H / 2) < .2 ? .21 : .14, w.y - .06 * (1 - (1 - k / 1.2) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.2 - k) * 3)); }
}
// Where to point while lining up (spots.js), and the rings around the number of the countdown.
const targets = makeSpots({ ink: '#43083F' }), aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: color(id) })), { middle: mode !== 'count' });
function ring(t) { const x = sx, r = H * .24; x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, 7); x.stroke(); } x.restore(); }

let party = 0, wasShare = '', cardAt = 0, allAt = 0, gone = []; // gone = who still has to line up
// Before anybody can play, the sky plays by itself. While the first ones line up it's quiet, so nothing is in front of the spot they point at.
function idle(t) {
  const L = inNow().map((p) => P[p]).filter(here); if (L.some((p) => ['p', 'f'].includes(p.how))) return; if (L.some((p) => p.how === 'a')) { game.rest(t); game.things.length = 0; return; }
  for (const f of game.things) if (f.team < 0 && t > f.t0 + 1.3) { f.team = f.id % 2; f.power = 3 + f.id % 6; }
}
let before = sec();
function loop(at) {
  if (at) health.frame(at);
  const t = sec(), dt = Math.min(.05, t - before); before = t; game.step(t); if (mode === 'play' && !frozen()) bots.step(t, dt); if (mode === 'warm') idle(t); if (mode === 'how') { const L = notReady(); card.wait(L.map((p) => P[p].name)); if (!L.length && t > cardAt + 1) from = Math.min(from, t + .9); if (t > from) countdown(); }
  // The practice ends by itself once everybody has lined up and had a go.
  if (mode === 'warm' && ready && !gone.length) { if (!allAt) allAt = t; if (t > allAt + 25 || (t > allAt + 1 && !notReady('warm').length)) start(); } else allAt = 0; if (mode === 'sum' && t > from) { round++; deal(); }
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else begin(t); } }
  // The sky belongs to the winners afterwards.
  if (mode === 'over' && t > party) { party = t + .5 + Math.random() * .6; bloom(Math.random() * W / H, .1 + Math.random() * .4, [winner < 0 ? TEAM[Math.floor(Math.random() * 2)].color : Math.random() < .8 ? TEAM[winner].color : '#FFFFFF'], .13 + Math.random() * .12, SHAPES[Math.floor(Math.random() * SHAPES.length)]); }
  const left = game.remain(t), s = mode === 'play' ? Math.ceil(left) : ['how', 'count'].includes(mode) ? RULE.secs : '', clock = s === '' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if ($('time').textContent !== clock) { $('time').textContent = clock; $('time').classList.toggle('hurry', mode === 'play' && left <= RULE.rush); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); if (mode === 'play' && s === RULE.rush) { note('Faster! Take it back!'); snd.band(3, 'party'); } }
  // The score follows the lights as they turn.
  const n = Math.max(1, shown.length), part = [0, 1].map((k) => Math.round(shown.filter((v) => v === k).length / n * 100)); if (part.join() !== wasShare) { wasShare = part.join(); part.forEach((v, k) => { $(`part${k}`).textContent = `${v}%`; $(`bar${k}`).style.setProperty('--n', v / 100); }); }
  if (now() - keptAt > 120) keep(); aimHere(); try { paint(t); } catch (e) { console.error(e); } // one picture that goes wrong never stops the game
  inNow().forEach((p) => { if (now() - P[p].toldAt > 400) tellOne(p, true); }); requestAnimationFrame(loop);
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = later(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
let keptAt = 0;
function keep() {
  keptAt = now(); const L = inNow(); sides(L.filter((p) => mode === 'warm' || !game.people[p])); if (mode === 'warm') L.forEach((p) => { if (here(P[p]) && ['p', 'f'].includes(P[p].how)) game.person(p, P[p].team).team = P[p].team; });
  Object.keys(game.people).forEach((p) => { const g = game.people[p]; if (g.holds && P[p] && !P[p].bot && now() - P[p].heard > 1500) game.toss(p, g.x, g.y, sec()); }); // a phone that went silent doesn't hold on forever
  const n = L.filter((p) => here(P[p]) && ['p', 'f'].includes(P[p].how)).length; ready = n > 0;
  if (mode === 'warm') { const was = Object.keys(names).filter((p) => !P[p]).map((p) => names[p].name); gone = [...L.filter((p) => !here(P[p]) || !['p', 'f'].includes(P[p].how)).map((p) => P[p].name), ...was]; const h = !L.length ? 'Waiting for the phones' : gone.length ? `Waiting for ${gone.length > 3 ? `${gone.length} players` : gone.join(', ')}` : 'Everybody is ready'; if ($('wait').textContent !== h) $('wait').textContent = h; }
  const on = `Round ${round + 1} of ${ROUNDS}`; if (sure && sec() > sure) sure = 0;
  family.step(mode === 'warm' ? { go: n ? 'Next' : '', why: 'Somebody has to line up their phone first' } : mode === 'how' ? { go: 'Next', now: on } : mode === 'sum' ? { go: 'Next', now: `${on} is over` } : mode === 'play' ? { go: sure ? `End round, ${Math.max(...won) + 1 >= WINS || round + 1 >= ROUNDS ? 'see who won' : 'go to next round'}?` : 'Next', now: on } : { now: on });
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('result').hidden = !['sum', 'over'].includes(mode); $('score').hidden = mode === 'warm'; [0, 1].forEach((k) => { $(`pips${k}`).innerHTML = Array.from({ length: WINS }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join(''); }); keep(); room(); }
// The teams as they were picked, and the computer for whoever's missing.
function fill() {
  const hard = { bots: .85, dry: 9, ...family.level() }; RULE.dry = hard.dry; // how hard it is, as picked on the landing page
  sides(); const L = inNow().filter((p) => here(P[p])); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); L.forEach((p) => { game.person(p, P[p].team).team = P[p].team; });
  const T = [0, 1].map((k) => L.filter((p) => P[p].team === k)); unbot(); const most = Math.max(FILL, T[0].length, T[1].length); [0, 1].forEach((k) => { for (let n = T[k].length, i = k; n < most; n++, i += 2) { const pid = `bot${i}`; P[pid] = { ...fresh(pid), team: k, bot: true, name: BOTS[i % BOTS.length], how: 'p' }; bots.add(pid, k, hard.bots - .05 + Math.random() * .1); } }); Object.values(P).forEach((p) => { if (p.bot) folk.ready(p.name, p.team, 1); });
}
function unbot() { bots.clear(); Object.keys(P).forEach((p) => { if (P[p].bot) delete P[p]; }); }
// Which kind of round comes next: all of them in turn, in a new order each time. pick = always this one, for the tests.
let kind = KINDS[0];
const draw = () => { if (pick) return pick; if (!night.bag.length) { night.bag = KINDS.slice(); for (let i = night.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [night.bag[i], night.bag[j]] = [night.bag[j], night.bag[i]]; } if (!night.knows.length) night.bag = [KINDS[0], ...night.bag.filter((k) => k !== KINDS[0])]; else if (night.bag[0] === kind) night.bag.push(night.bag.shift()); } return night.bag.shift(); };
// Next, from the dock, the command center or the host's phone. In the middle of a round it asks first, like in every game.
function next() { if (mode === 'warm') start(); else if (mode === 'play') { if (sure) { sure = 0; game.end(sec()); } else { sure = sec() + 4; keep(); } } else if (['how', 'sum'].includes(mode)) from = 0; }
function start() { if (mode !== 'warm' || !ready) return; snd.start(); family.begin(); winner = -1; round = 0; score.fill(0); won.fill(0); Object.keys(did).forEach((p) => delete did[p]); deal(); }
// The next round: first everybody sees what to do.
function deal() {
  fill(); kind = draw(); winner = -1; game.go('over', sec()); game.dark(); look = LOOKS[kind](stage); [blooms, puffs, words, wets, embers].forEach((L) => { L.length = 0; }); repaint(); snd.band(1, 'party'); const w = WORDS[kind]; if (!night.knows.includes(kind)) night.knows.push(kind); remember();
  mode = 'how'; cardAt = sec(); from = cardAt + 45; card.show({ small: `Round ${round + 1}`, name: w.name, boxes: boxes(kind) }); show(); inNow().forEach((p) => tellOne(p));
}
function countdown() { card.hide(); mode = 'count'; $('aim').classList.add('on'); count = 9; from = sec() + 3; show(); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); show(); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); game.go('play', t, kind); bots.fresh(); snd.play('go'); snd.band(2, 'party'); inNow().forEach((p) => tellOne(p)); }
function lobby() { mode = 'warm'; winner = -1; unbot(); look = LOOKS.valley(stage); game.go('warm', sec()); repaint(); snd.band(.5, 'party'); show(); }
// How a round went, and after the last one who won. What everybody did counts for the whole game.
function sumUp() {
  if (mode !== 'end') return; const n = Math.max(1, game.total), part = game.lit.map((v) => Math.round(v / n * 100)), g = game.lit[0] === game.lit[1] ? -1 : game.lit[0] > game.lit[1] ? 0 : 1; if (g >= 0) { won[g]++; score[g] += WORTH; } [0, 1].forEach((k) => { score[k] += part[k]; });
  const L = game.table().filter((r) => P[r.pid]).map((r) => ({ ...r, name: P[r.pid].name, av: P[r.pid].av, bot: !!P[r.pid].bot })); L.forEach((r) => { const q = did[r.pid] || (did[r.pid] = { won: 0 }); q.won += r.won; q.team = r.team; q.bot = r.bot; });
  const all = Math.max(...won) >= WINS || round + 1 >= ROUNDS; winner = all ? (score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1) : g; mode = all ? 'over' : 'sum'; from = sec() + 12; const T = winner < 0 ? null : TEAM[winner];
  const best = (head, k, unit) => { const top = Math.max(0, ...L.map((r) => r[k])), B = top ? L.filter((r) => r[k] === top).slice(0, 2) : []; return B.length ? `<p><small>${head}</small><span>${B.map((r) => `${r.bot ? folk.head(r.name, r.team) : av({ pid: r.pid, av: r.av }, '', TEAM[r.team].color)} ${esc(r.name)}`).join(' ')}</span><b>${top}${unit}</b></p>` : ''; };
  $('result').innerHTML = `<div class="${T ? `t${winner}` : ''}"><h1>${!T ? 'Dead even!' : all ? `${T.name} wins it all!` : `${T.name} takes it!`}</h1><p>${part[0] === part[1] ? `${part[0]}% of the valley each.` : `${Math.max(...part)}% of the valley to ${Math.min(...part)}%.`} ${all ? `${Math.max(...won)} rounds to ${Math.min(...won)}.` : `First to ${WINS} rounds.`}</p><div>${best('Most lights', 'won', '')}${best('Biggest thief', 'stolen', ' stolen')}${best('Best splash', 'soaked', ' soaked')}${best('Best friend', 'helped', ' helped')}</div></div>`;
  snd.play(all ? 'fanfare' : 'toot'); snd.band(.5, 'party'); inNow().forEach((p) => tellOne(p)); show();
  // The points go to the family's leaderboard as soon as there's a winner.
  if (all) family.over([0, 1].map((k) => ({ name: TEAM[k].name, score: score[k], people: inNow().filter((p) => did[p] && P[p].team === k) })));
}

addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av || initial(r.name); sides(); if (!had && now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); }
family.ready.then(() => { link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  setInterval(() => { if (!['warm', 'over'].includes(mode)) return; Object.keys(P).forEach((p) => { if (!P[p].bot && now() - P[p].heard > 120e3) out(p); }); }, 10e3); }, () => {});
if (rehearsal) window.DUSK = { game, bots, P, sec, score, won, family, get look() { return look; }, get round() { return round; }, set pick(k) { pick = k; }, get mode() { return mode; }, get left() { return from - sec(); }, RULE };
