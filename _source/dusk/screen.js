// The big screen of Dusk: the evening sky, the valley two teams fight over, everybody who plays in front of it, and where each of them points. The rules are in rules.js, the drawings in art.js.
/* global PAGE_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeStill } from '../pointer/still.js';
import { makeClock, tellPack } from '../pointer/wire.js';
import { HALF } from '../pointer/fit.js';
import { makeSpots } from '../pointer/spots.js';
import { unpack } from '../pointer/tap-wire.js';
import { makeGame, makeBots, KINDS, T as RULE } from './rules.js';
import { SHAPES } from './rounds/valley.js';
import { WORDS } from './rounds/words.js';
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

const $ = (id) => document.getElementById(id), snd = makeSound(1.5), now = () => performance.now();
// The game's own clock. It stands still while the host has the round wait. Who's here and where the phones point goes by the browser's.
const still = makeStill({ game: 'dusk', room: () => roomCode(), playing: () => ['count', 'play', 'end'].includes(mode) }), sec = still.sec;
const TEAM = art.TEAMS, color = (pid) => (TEAM[(P[pid] || {}).team] || {}).color || '#fff';
// Everybody is in a team of at least this many: the computer plays for whoever's missing.
const FILL = 3, BOTS = folk.NAMES;
let mode = 'warm', from = 0, count = 0, winner = -1;
const P = {}, back = $('back'), bx = back.getContext('2d'), front = $('stage'), fx = front.getContext('2d'), marks = $('marks'), sx = marks.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name && !P[p].bot);
basics({ outside: false, newest: { version: PAGE_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake(); art.ready();

/* ---------- the pictures ---------- */
let W = 0, H = 0, K = 1, lit = null, lx = null, land = null, bank = null, trees = null, tx = null, wins = [], shown = []; // wins = every paddy and tree in pixels, shown = whose color each has on the screen
const COLS = 44, hx = Object.assign(document.createElement('canvas'), { width: COLS, height: 32 }).getContext('2d'); let cols = [];
function size() {
  const w = innerWidth, h = innerHeight, was = game.lights.slice(); K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [back, front, marks].forEach((c) => { c.width = W; c.height = H; }); bx.drawImage(art.sky(W, H), 0, 0);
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
// On the opening screen everything rises between the title and the card with the code.
let aside = 0; const room = () => { const c = $('join'), warm = mode === 'warm' && !c.hidden, r = warm ? c.getBoundingClientRect().left * K : W, l = warm ? Math.max(...[...document.querySelectorAll('#title h1, #title .lede')].map((e) => e.getBoundingClientRect().right)) * K : 0; aside = warm && r > W * .3 ? W - r : 0; const w = ((aside ? r : W) - l) / H; if (w > .3) game.room(l / H, w); else game.room(0, (W - aside) / H); };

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
  if (e.type === 'over') { mode = 'end'; snd.play('sparkle'); still.after(finish, 2200); }
  if (e.pid) tellOne(e.pid);
}
const puffs = [], game = makeGame({ emit }), bots = makeBots(game);
// How each kind of round looks. A look starts fresh with every round.
const LOOKS = { valley, pandas, river, rain, stars, storm, forest }; let look = null; const stage = { fx, sx, snd, say, puff, glad, flash, bloom, game, P, color, note: (x) => note(x), text: (...a) => text(...a), turn: (e) => turn(e), get W() { return W; }, get H() { return H; } };

/* ---------- who points where ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
const LOOKED = .1; // a projector shows things this much later, and a tap answers what somebody saw
function hear(pid, text, straight) {
  const u = unpack(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; if (u.wide) { p.wide = u.wide; p.miss = u.miss; } p.rtt = u.rtt;
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.tap = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
    for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; [p.x, p.y] = ours(p, s.x, s.y); p.at = s; }
    if (u.how === 'p' || u.how === 'f') game.aim(pid, p.x, p.y);
  }
  for (const a of u.taps) {
    if (a.no <= p.tap && a.no + 100 > p.tap) continue; p.tap = a.no; if (!game.people[pid]) keep(); if (u.how !== 'p' && u.how !== 'f') continue; const [x, y] = ours(p, a.x, a.y), t = sec(); game.aim(pid, x, y);
    if (still.on && a.kind !== 2) continue; // letting go still counts while everything waits
    if (a.kind === 1) { if (game.phase !== 'over') game.load(pid, t); continue; } if (a.kind === 2) { if (game.phase !== 'over') game.toss(pid, x, y, t); continue; } p.tapAt = t;
    if (mode === 'over') { bloom(Math.max(0, Math.min(W / H, x)), Math.max(.05, Math.min(.75, y)), [color(pid)], .1, 'small'); snd.burst(.4); continue; } if (game.phase === 'over') continue;
    const at = a.t === null || p.clock.at(a.t) === null ? t : Math.min(t, t - (now() - p.clock.at(a.t)) / 1000); game.tap(pid, x, y, t, at - (straight ? u.rtt / 2000 : .12) - LOOKED);
  }
}
// A new one goes where there are fewer.
function fresh(pid) { const n = [0, 1].map((k) => Object.values(P).filter((p) => p.team === k && !p.bot).length); return { pid, team: n[1] < n[0] ? 1 : 0, name: '', no: 0, tap: 0, tapAt: -9, x: 0, y: 0, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0, glad: -9 }; }
let link = null; const here = (p) => p.bot || now() - p.heard < 4000;
// What a phone hears: what's on, its team, how many taps until it's dry, if its water is ready, and who won. Then the lights it won, how many it stole, how often it got somebody, and how much of the valley is its team's.
function tellOne(pid, again) {
  const p = P[pid]; if (!p || p.bot || !link || !p.name) return; const g = game.people[pid] || {}, t = sec(), ready = t >= (g.water || 0) ? 1 : 0, mine = Math.round(game.share(p.team) * 100), text = tellPack({ phase: [mode, p.team, g.wet ? Math.max(1, g.tapsLeft) : 0, ready, winner < 0 ? 0 : winner === p.team ? 1 : 2, KINDS.indexOf(mode === 'warm' ? KINDS[0] : kind), g.holds ? 1 : 0].join('.'), pts: Math.round(g.won || 0), cuts: Math.round(g.stolen || 0), bad: g.soaked || 0, place: mine, of: Math.round(game.share(1 - p.team) * 100), color: TEAM[p.team].color });
  if (text === p.told && !again) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(x, X, Y, s, px, color, a = 1, weight = 800, edge = .22) { if (!s) return; x.save(); x.globalAlpha = a; x.font = `${weight} ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (edge) { const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.lineWidth = px * edge; x.strokeStyle = '#2E0631'; x.strokeText(s, X, Y); } x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
const short = (x, s, px, most, weight) => { x.font = `${weight} ${px}px ${FONT}`; if (x.measureText(s).width <= most) return s; while (s.length > 1 && x.measureText(`${s}…`).width > most) s = s.slice(0, -1); return `${s.trim()}…`; };
// Everybody on the bank: Gold on the left, Blue on the right. A player is a bobblehead, and whoever the computer plays is one of the cast.
const body = (x, pid, team, X, Y, tall, o) => (P[pid] && P[pid].bot ? folk.draw(x, P[pid].name, team, X, Y, tall, o) : bobs.draw(x, pid, X, Y, tall, { speed: 0, shirt: TEAM[team].color, ...o }));
const spot = {};
function crowd(t) {
  const L = Object.keys(P).filter((p) => P[p].name), n = L.length; if (!n || mode === 'over') return; const wide = W - aside, both = [0, 1].map((k) => L.filter((p) => P[p].team === k)), gap = both[0].length && both[1].length ? .6 : 0, slot = Math.min(wide / (n + gap), H * .22), many = n > 10, tall = Math.min(H * .125, slot * 1.05), F = H * (many ? .945 : .95); let X = wide / 2 - slot * (n + gap - 1) / 2;
  both.forEach((T, k) => { T.forEach((pid) => {
    const p = P[pid], g = game.people[pid] || {}, up = here(p), wet = !!g.wet, glad = !wet && t - p.glad < .7, jump = glad ? Math.abs(Math.sin((t - p.glad) / .7 * Math.PI)) * H * .016 : 0; spot[pid] = [X, F - tall * .9]; body(fx, pid, k, X, F - jump, tall, { t, pose: wet ? 'sulk' : g.loading ? 'lift' : glad ? 'cheer' : 'stand', alpha: up ? 1 : .4 }); if (wet) art.drips(fx, X, F, tall * .8, tall, t); if (g.loading) art.balloon(fx, X, F - tall * 1.28, tall * .22, Math.min(1, (t - g.loading) / .6));
    const px = Math.min(H * (many ? .02 : .025), slot * .25), s = mode === 'warm' && !(p.how === 'p' || p.how === 'f') ? (up ? 'Lining up' : 'Away') : up ? p.name : 'Away'; text(fx, X, H * .976, short(fx, s, px, slot * .94, 700), px, TEAM[k].color, up ? 1 : .5, 700, 0); X += slot;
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
  if (look && look.over && !['warm', 'over'].includes(mode)) look.over(t);
  fx.save(); fx.lineCap = 'round'; for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i], k = (t - e.t) / (e.at - e.t); if (k >= 1) { embers.splice(i, 1); continue; } const at = (u) => [(e.x0 + (e.x1 - e.x0) * (1 - (1 - u) ** 1.6)) * H, (e.y0 + (e.y1 - e.y0) * u * u - .05 * Math.sin(u * 3.1)) * H], A = at(Math.max(0, k - .09)), B = at(k); fx.strokeStyle = e.c; fx.lineWidth = H * .0042; fx.beginPath(); fx.moveTo(...A); fx.lineTo(...B); fx.stroke(); } fx.restore();
  fx.drawImage(bank, 0, H - bank.height); crowd(t); if (mode === 'count') ring(t);
  const L = Object.keys(P).filter((p) => P[p].name), r = H * (L.length > 10 ? .0095 : .012);
  if (mode !== 'over' && mode !== 'how') for (const pid of L) {
    const p = P[pid], g = game.people[pid] || {}; if (p.bot) { if (mode === 'count') continue; p.x = g.x; p.y = g.y; } else if (!here(p) || p.how === 'z' || p.how === 'a') continue; const m = .02, X = Math.max(m, Math.min(W / H - m, p.x)), Y = Math.max(m, Math.min(1 - m, p.y)), off = X !== p.x || Y !== p.y; // outside the screen it waits at the edge, so nobody loses theirs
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

let party = 0, wasShare = '';
// Before anybody can play, the sky plays by itself. While the first ones line up it's quiet, so nothing is in front of the spot they point at.
function idle(t) {
  const L = inNow().map((p) => P[p]).filter(here); if (L.some((p) => ['p', 'f'].includes(p.how))) return; if (L.some((p) => p.how === 'a')) { game.rest(t); game.things.length = 0; return; }
  for (const f of game.things) if (f.team < 0 && t > f.t0 + 1.3) { f.team = f.id % 2; f.power = 3 + f.id % 6; }
}
let before = sec();
function loop() {
  const t = sec(), dt = Math.min(.05, t - before); before = t; game.step(t); if (mode === 'play' && !still.on) bots.step(t, dt); if (mode === 'warm') idle(t); if (mode === 'how' && t > from) countdown();
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else begin(t); } }
  // The sky belongs to the winners afterwards.
  if (mode === 'over' && t > party) { party = t + .5 + Math.random() * .6; bloom(Math.random() * W / H, .1 + Math.random() * .4, [winner < 0 ? TEAM[Math.floor(Math.random() * 2)].color : Math.random() < .8 ? TEAM[winner].color : '#FFFFFF'], .13 + Math.random() * .12, SHAPES[Math.floor(Math.random() * SHAPES.length)]); }
  const left = game.remain(t), s = mode === 'play' ? Math.ceil(left) : ''; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= RULE.rush); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); if (mode === 'play' && s === RULE.rush) { note('Faster! Take it back!'); snd.band(3, 'party'); } }
  // The score follows the lights as they turn.
  const n = Math.max(1, shown.length), a = shown.filter((k) => k === 0).length / n, b = shown.filter((k) => k === 1).length / n, now2 = `${Math.round(a * 100)}|${Math.round(b * 100)}`; if (now2 !== wasShare) { wasShare = now2; $('g').textContent = `${Math.round(a * 100)}%`; $('b').textContent = `${Math.round(b * 100)}%`; $('gBar').style.width = `${a * 100}%`; $('bBar').style.width = `${b * 100}%`; }
  if (now() - keptAt > 120) keep(); aimHere(); try { paint(t); } catch (e) { console.error(e); } // one picture that goes wrong never stops the game
  inNow().forEach((p) => { if (now() - P[p].toldAt > 400) tellOne(p, true); }); requestAnimationFrame(loop);
}
const LINES = ['Steal the valley!', 'Blow a panda home', 'Make it rain', 'Pull down a star', 'Let go before it strikes!', 'Wake a giant']; let said = 0; setInterval(() => { const e = $('play'); if (mode !== 'warm') return; e.style.opacity = 0; setTimeout(() => { e.textContent = LINES[said = (said + 1) % LINES.length]; e.style.opacity = 1; }, 360); }, 3600);
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
let keptAt = 0;
function keep() {
  keptAt = now(); const L = inNow(); if (mode === 'warm') L.forEach((p) => { if (here(P[p]) && ['p', 'f'].includes(P[p].how)) game.person(p, P[p].team).team = P[p].team; });
  Object.keys(game.people).forEach((p) => { const g = game.people[p]; if (g.holds && P[p] && !P[p].bot && now() - P[p].heard > 1500) game.toss(p, g.x, g.y, sec()); }); // a phone that went silent doesn't hold on forever
  const n = L.filter((p) => here(P[p]) && ['p', 'f'].includes(P[p].how)).length; $('start').disabled = !n; $('start').textContent = n ? 'Start' : L.length ? 'Waiting for somebody to line up' : 'Scan to join first';
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('join').hidden = mode !== 'warm'; $('pick').hidden = !['warm', 'over'].includes(mode); if (mode === 'warm') $('title').append($('pick')); if (mode === 'over') $('end').insertBefore($('pick'), $('numbers')); $('end').hidden = mode !== 'over'; $('how').hidden = mode !== 'how'; $('score').hidden = !['count', 'play', 'end'].includes(mode); room(); }
// Two teams as even as they get, and the computer for whoever's missing.
function fill() {
  const L = inNow().filter((p) => here(P[p])), T = [0, 1].map((k) => L.filter((p) => P[p].team === k)); while (Math.abs(T[0].length - T[1].length) > 1) { const k = T[0].length > T[1].length ? 0 : 1, p = T[k].pop(); P[p].team = 1 - k; T[1 - k].push(p); } inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); L.forEach((p) => { game.person(p, P[p].team).team = P[p].team; });
  unbot(); const most = Math.max(FILL, T[0].length, T[1].length); let i = 0; [0, 1].forEach((k) => { for (let n = T[k].length; n < most; n++) { const pid = `bot${i}`; P[pid] = { ...fresh(pid), team: k, bot: true, name: BOTS[i % BOTS.length], how: 'p' }; bots.add(pid, k, .8 + Math.random() * .1); i++; } }); Object.values(P).forEach((p) => { if (p.bot) [1, 400].forEach((tall) => folk.ready(p.name, p.team, tall)); });
}
function unbot() { bots.clear(); Object.keys(P).forEach((p) => { if (P[p].bot) delete P[p]; }); }
// Which kind of round comes next: the one somebody picked, or all of them in turn, in a new order each time.
const knows = new Set(), rounds = [0, 0]; let pick = 'mix', bag = [], kind = KINDS[0];
const draw = () => { if (pick !== 'mix') return pick; if (!bag.length) { bag = KINDS.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (!rounds[0] && !rounds[1]) bag = [KINDS[0], ...bag.filter((k) => k !== KINDS[0])]; else if (bag[0] === kind && bag.length > 1) bag.push(bag.shift()); } return bag.shift(); };
function picker() { $('pick').innerHTML = ['mix', ...KINDS].map((k) => `<button type="button" data-kind="${k}" aria-pressed="${k === pick}">${k === 'mix' ? 'Mix them' : WORDS[k].name}</button>`).join(''); $('pick').querySelectorAll('button').forEach((b) => { b.onclick = () => { pick = b.dataset.kind; picker(); }; }); }
function start() {
  if (!['warm', 'over'].includes(mode) || $('start').disabled) return; snd.start(); winner = -1; kind = draw(); fill(); game.go('over', sec()); game.dark(); look = LOOKS[kind](stage); [blooms, puffs, words, wets, embers].forEach((L) => { L.length = 0; }); repaint(); snd.band(1, 'party');
  const w = WORDS[kind]; if (knows.has(kind)) { countdown(); note(w.name); } else { knows.add(kind); mode = 'how'; from = sec() + 11; $('howName').textContent = w.name; $('howCards').innerHTML = w.cards.map(([pic, head, text], i) => `<div style="--at:${.1 + i * .18}s">${pic}<b>${head}</b><p>${text}</p></div>`).join(''); show(); inNow().forEach((p) => tellOne(p)); }
}
function countdown() { mode = 'count'; $('aim').classList.add('on'); count = 9; from = sec() + 3; show(); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); show(); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); game.go('play', t, kind); bots.fresh(); inNow().forEach((p) => Object.assign(P[p], { all: 0, lost: 0 })); snd.play('go'); snd.band(2, 'party'); inNow().forEach((p) => tellOne(p)); }
function lobby() { mode = 'warm'; winner = -1; unbot(); look = LOOKS.valley(stage); game.go('warm', sec()); repaint(); snd.band(.5, 'party'); show(); }
function finish() {
  if (mode !== 'end') return; mode = 'over'; const [a, b] = game.lit, T = game.table().filter((r) => P[r.pid]), n = Math.max(1, game.total); winner = a === b ? -1 : a > b ? 0 : 1; if (winner >= 0) rounds[winner]++; snd.play('fanfare'); snd.band(.5, 'party');
  $('won').innerHTML = winner < 0 ? 'A draw!' : `${TEAM[winner].name} wins!`; $('won').style.color = winner < 0 ? '#fff' : TEAM[winner].color; $('by').textContent = `${winner < 0 ? 'Half of the valley each' : `${Math.round(game.lit[winner] / n * 100)}% of the valley`}${rounds[0] + rounds[1] > 1 ? `. Rounds won: Gold ${rounds[0]}, Blue ${rounds[1]}` : ''}`;
  const top = (winner < 0 ? T : T.filter((r) => r.team === winner)).slice(0, 3), order = [top[1], top[0], top[2]].filter(Boolean); $('podium').innerHTML = order.map((r) => `<figure class="${r === top[0] ? 'p1' : ''}"><div class="who" data-p="${esc(r.pid)}"></div><figcaption style="--c:${TEAM[r.team].color}"><b>${esc(P[r.pid].name)}</b><i>${r.won}</i><small>lights</small></figcaption></figure>`).join(''); $('podium').querySelectorAll('.who').forEach((e) => { const r = T.find((x) => x.pid === e.dataset.p), c = document.createElement('canvas'); c.width = 440; c.height = 480; e.append(c); dance(c, { ...r, place: r === top[0] ? 1 : 2 }); });
  const best = (k) => T.slice().sort((x, y) => y[k] - x[k])[0], said = [['stolen', 'Biggest thief', 'stolen'], ['soaked', 'Best splash', 'soaked'], ['helped', 'Best friend', 'helped dry']]; $('rest').innerHTML = said.map(([k, name, what]) => { const r = best(k); return r && r[k] > 0 ? `<li style="--c:${TEAM[r.team].color}">${P[r.pid].bot ? folk.head(P[r.pid].name, r.team) : av({ pid: r.pid, av: P[r.pid].av })}<span>${name}</span><b>${esc(P[r.pid].name)}</b><i>${r[k]} ${what}</i></li>` : ''; }).join('');
  // For Justin: how the aim did, in numbers, to send back after trying it.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Team<th>Link<th>Delay<th>Lost<th>Aim<th>Taps<th>Hit<th>Lights<th>Stolen<th>Soaked</tr>${T.map((r) => { const p = P[r.pid]; return `<tr><td>${esc(p.name)}<td>${TEAM[r.team].name}<td>${p.bot ? 'computer' : p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${p.bot ? '' : `${Math.round(p.rtt / 2 + p.late)} ms`}<td>${p.bot ? '' : `${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%`}<td>${p.bot || !p.wide ? '' : `${Math.round(p.wide)}° ±${Math.round(p.miss || 0)}`}<td>${r.taps}<td>${r.taps ? Math.round(r.hits / r.taps * 100) : 0}%<td>${r.won}<td>${r.stolen}<td>${r.soaked}</tr>`; }).join('')}</table><p>Screen ${innerWidth} × ${innerHeight}. The projector’s own delay isn’t in here.</p>`;
  inNow().forEach((p) => tellOne(p)); show();
}
function dance(c, r) { const x = c.getContext('2d'), go = () => { if (!c.isConnected || mode !== 'over') return; x.clearRect(0, 0, 440, 480); const bot = (P[r.pid] || {}).bot; body(x, r.pid, r.team, 220, 462, bot ? 400 : 430, { t: sec(), pose: r.place === 1 && !bot ? 'trophy' : 'cheer' }); requestAnimationFrame(go); }; go(); }

picker(); $('start').onclick = start; $('go').onclick = () => { from = 0; }; $('again').onclick = () => { $('start').disabled = false; start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'how') from = 0; else if (mode === 'over') $('again').click(); else start(); } });
addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('dusk-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), was = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av; if (!was && now() > 2500) snd.joins(inNow().length); }); Object.keys(P).forEach((pid) => { if (P[pid].name && !P[pid].bot && !all[pid]) { delete P[pid]; game.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between rounds) makes room.
  const opened = now(); setInterval(() => { if (mode === 'play' || mode === 'big') return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.DUSK = { game, bots, P, get look() { return look; }, set pick(k) { pick = k; picker(); }, get mode() { return mode; }, start, still };
