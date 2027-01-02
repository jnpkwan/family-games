// The big screen of Flinch: who's in which crew, the two patients, everybody's tweezers, the scores. The rules are in rules.js, the rounds in rounds.js, the computer's helpers in bots.js, the drawings in patients.js, things.js and art.js.
// (Its folder and its address keep the game's first name, poise.)
/* global POISE_VERSION */
import { familyGame } from '../family/big.js';
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, initial, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { HALF } from '../pointer/fit.js';
import { makeSpots } from '../pointer/spots.js';
import { performance, setTimeout as later, clearTimeout as drop, frozen } from '../gameshow/pause.js';
import { unpack, makeClock, tellPack } from '../pointer/wire.js';
import { makeGlide } from '../pointer/glide.js';
import { edge, arrow as wayBack } from '../pointer/edge.js';
import { makeHealth } from '../pointer/health.js';
import { makeWard, R, SIDES } from './rules.js';
import { ROUNDS, pick } from './rounds.js';
import { makeBots, NAMES } from './bots.js';
import { JOBS, ORDER, NUMBER, WORD, about, deal, pic } from './jobs.js';
import * as art from './art.js';
import * as folk from './folk.js';
import * as pat from './patients.js';
import { thing, ready as thingsReady } from './things.js';
import { lesson, scene, STEPS, WAIT, KINDS, isPlain } from './brief.js';
import { makeSound } from './sound.js';

let ahead = 0; // after a reload the clock of the game goes on where it was
const $ = (id) => document.getElementById(id), now = () => window.performance.now(), sec = () => performance.now() / 1000 + ahead, { TEAM } = art, store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* until this page closes */ } } };
// The page around this one (../family/big.js) has the room, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where they point.
const family = familyGame({ game: 'poise', next, players: (all) => seen(all) }), snd = makeSound(1.4, family.sound);
let no = 0, began = 0, mode = 'warm', from = 0, count = 0;
const P = {}, front = $('stage'), back = $('back'), fx = front.getContext('2d'), bx = back.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = POISE_VERSION; keepAwake();

/* ---------- tonight's rounds ---------- */
// Three rounds for every game, and none comes back the same night. This computer remembers which ones were on, for ten hours. (A rehearsal can ask for some: ?demo&rounds=king,sword,dark.)
const KEEP = 'flinch-rounds', NIGHT = 36e5 * 10, asked = rehearsal ? (new URLSearchParams(location.search).get('rounds') || '').split(',').map((i) => ROUNDS.find((r) => r.id === i)).filter(Boolean) : [];
const tonight = () => { try { const v = JSON.parse(store.get(KEEP) || 'null'); return v && Date.now() - v.at < NIGHT && Array.isArray(v.ids) ? v.ids : []; } catch { return []; } };
let set = []; const choose = () => { set = asked.length ? asked : pick(tonight()); }, played = (r) => { const L = tonight(); if (!L.includes(r.id)) store.set(KEEP, JSON.stringify({ at: Date.now(), ids: [...L, r.id] })); }, now1 = () => (mode === 'warm' ? { who: 'king', way: 'try' } : set[no] || ROUNDS[0]);

/* ---------- the room ---------- */
let W = 0, H = 0, sharp = 1, bodies = [null, null];
// The further back somebody sits, the further the same small turn of a hand goes on the big screen, so there's that much more room for them. 1 = a hand in the middle of a room, at a wide screen.
const wider = (p) => (W / H / 2 / (p.wide || HALF)) / (16 / 9 / 2 / HALF);
function build() { game.build({ w: W / H, warm: mode === 'warm' }, sec(), 1, now1(), no > 0); bits.length = words.length = flies.length = 0; paintBack(); if (mode === 'warm') game.go(sec(), 'warm'); }
function paintBack() { const A = game.area; bodies = game.pats.map((q, s) => ({ ...pat.body(q, A, now1().who, TEAM[s], H), lit: pat.body(q, A, now1().who, TEAM[s], H, R.light).c })); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(art.ballroom(W, H, { warm: A.warm, y0: .4, mid: { x: W / H / 2, y: A.warm ? .78 : .7 } }), 0, 0); }
// Another size in the middle of a round: the patients keep their places, and only the pictures are made again.
function size() { const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w) * sharp, was = W / H; W = Math.round(w * K); H = Math.round(h * K); [front, back].forEach((c) => { c.width = W; c.height = H; }); if (mode === 'warm' || mode === 'count' || (mode !== 'over' && Math.abs(W / H - was) > .02)) build2(); else if (game.area) paintBack(); }
// A window that changed its shape while they play: the same round in the new shape. Everything that's out stays out.
function build2() { if (mode !== 'play' && mode !== 'rest') { build(); return; } game.fit(W / H); paintBack(); }
const health = makeHealth({ blunt: (k) => { sharp = k; size(); }, name: (pid) => nameOf(pid) });

/* ---------- what happens ---------- */
// It's a game of yelling, so the music stays under the voices. And with more than eight hands at work, the little sounds of the computer's helpers are left out, and the rest come one at a time. What everybody has to hear (a laugh, the alarm, a hiccup, a call) always comes.
let soundAt = -9; for (const k of ['take', 'scrape', 'steady', 'toss', 'nab', 'gulp', 'served', 'zap', 'hot', 'caught']) { const f = snd[k]; snd[k] = (v) => { const n = game.list().length, t = sec(); if (n > 8) { if (typeof v === 'number' && v < .5) return; if (t - soundAt < (n > 14 ? .6 : .4)) return; soundAt = t; } f(v); }; }
const bits = [], words = [], flies = []; let shake = -9, noteT = 0;
const nameOf = (pid) => (P[pid] ? P[pid].name : (bots.names[pid] || '')), colorOf = (pid) => TEAM[(game.people[pid] || {}).side || 0].c;
const note = (s, long) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); drop(noteT); noteT = later(() => n.classList.remove('on'), long || 2400); };
// A word never lands on a tray with its number, nor on another word: it goes down until there's room.
const free = (x, y, text, big) => { const w = text.length * .0115 * big + .02, h = .026 * big + .012, boxes = [...(game.area ? game.area.tray.map((a) => ({ x: a.x, y: a.y + .005, w: .115, h: .085 })) : []), ...words.filter((q) => sec() - q.t < 1).map((q) => ({ x: q.x, y: q.y - .025, w: q.text.length * .0115 * q.big + .02, h: .026 * q.big + .012 }))]; for (let i = 0; i < 9; i++) { const Y = Math.max(y, .17) - .025, b = boxes.find((q) => Math.abs(q.x - x) < q.w + w && Math.abs(q.y - Y) < q.h + h); if (!b) return y; y = b.y + b.h + h + .03; } return y; };
const say = (x, y, text, color, big = 1) => { const i = words.findIndex((w) => w.text === text && w.color === color && Math.abs(w.x - x) < .3); if (i >= 0) words.splice(i, 1); y = free(x, y, text, big); words.push({ x, y, text, color, big, t: sec() }); if (words.length > 24) words.shift(); };
const crumbs = (x, y, n, c, v = .7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - .25, r: .004 + Math.random() * .01, c: c[i % c.length], a: Math.random() * 6, t: sec(), l: .4 + Math.random() * .6 }); } if (bits.length > 320) bits.splice(0, bits.length - 320); };
// What somebody did to somebody, in a line under the scores. People come before the computer.
let newsAt = -9, newsBig = 0; function news(html, big) { const t = sec(); if (mode !== 'play' || (t - newsAt < 1.6 && big <= newsBig)) return; newsAt = t; newsBig = big; const n = $('news'); n.innerHTML = html; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); }
const who = (pid) => `<b style="--c:${colorOf(pid)}">${esc(nameOf(pid))}</b>`, all = (L) => L.map(who).join(' and ');
// Everything in a patient moves along when they shake.
const at = (e) => { const q = game.pats[e.side]; return [e.x + (q && e.o ? q.dx : 0), e.y + (q && e.o ? q.dy : 0)]; }, callOf = (s) => (pat.PATIENTS[now1().who] || {}).name || 'The patient';
function emit(e) {
  const c = e.pid ? colorOf(e.pid) : '#fff', mine = e.pid && P[e.pid], t = sec(), team = e.side === undefined ? TEAM[0] : TEAM[e.side], ours1 = (e.who || []).some((p) => P[p]);
  if (e.type === 'grab') { snd.take(mine ? 1 : .35); const o = e.o, q = game.pats[o.side]; ring(e.x + q.dx, e.y + q.dy, c); if (e.both) say(e.x, e.y - .07, 'Together!', c, 1.1); }
  // A tap that hits nothing answers too, or people think the phone didn't hear them.
  if (e.type === 'short' && mine && !game.rule.hot) { say(e.x + game.pats[e.o.side].dx, e.y - .06, 'Keep holding!', c, 1); ring(e.x, e.y, c); }
  if (e.type === 'miss' && mine) { ring(e.x, e.y, '#B7D5E6'); crumbs(e.x, e.y, 3, ['#B7D5E6'], .2); }
  if (e.type === 'scrape') { snd.scrape(ours1 ? 1 : .3); const [x, y] = at({ ...e, side: e.o.side }); crumbs(x, y, 5, ['#FFE14D', '#FF9A3D', '#fff'], .3); }
  if (e.type === 'zap') { snd.zap(ours1 ? 1 : .35); const [x, y] = at(e); crumbs(x, y, 16, ['#FFE14D', '#FF3B30', '#fff'], .6); ring(x, y, '#FF3B30'); say(x, y - .06, 'Bzzt!', '#FFE14D', ours1 ? 1.6 : .9); if (ours1) shake = t; }
  if (e.type === 'wake' && mine) { const q = game.people[e.pid]; crumbs(q.px, q.py, 3, ['#FFE14D'], .3); }
  if (e.type === 'out') { const [x, y] = at(e); snd.served(e.o.long || e.o.gold); flies.push({ kind: e.o.kind, x, y, s: e.side, t }); crumbs(x, y, e.o.long || e.o.gold ? 34 : 14, [team.c, '#fff', '#FFCF3F'], .5); say(x, y - .05, e.pts ? `+${e.pts}` : 'Out!', team.c, e.o.long || e.o.gold ? 1.9 : 1.3); if (e.pts) bump(e.side); }
  if (e.type === 'near') { snd.play('ding'); news(`<b style="--c:${team.c}">${SIDES[e.side]}</b> ${e.left === 1 ? 'only has one thing left!' : `only has ${e.left} left!`}`, 5); }
  if (e.type === 'empty') { const q = game.pats[e.side]; snd.play('fanfare'); crumbs(q.x, q.hy, 90, [team.c, '#fff', '#FFCF3F', '#7FD3F0'], 1.2); note(`${SIDES[e.side]} got everything out! +${e.pts}`, 2600); bump(e.side); }
  if (e.type === 'wrong') { snd.gulp(); snd.nab(ours1 ? .8 : .25); const [x, y] = at(e); flies.push({ kind: e.o.kind, x, y, s: e.side, t, down: true }); say(x, y - .06, 'Not that one!', '#fff', ours1 ? 1.5 : .9); if (ours1) news(`${all(e.who)} pulled out the wrong thing. Gulp!`, 3); }
  if (e.type === 'shut') { snd.nab(mine ? .8 : .25); ring(e.x, e.y, '#FF3B30'); say(e.x, e.y - .06, `${NUMBER[e.n]} is shut!`, '#fff', mine ? 1.4 : .9); }
  if (e.type === 'take') { snd.take(mine ? 1 : .3); ring(e.x, e.y, c); }
  if (e.type === 'enter') { snd.toss(mine ? .8 : .25); ring(e.x, e.y, c); if (mine) say(e.x, e.y - .06, 'Shhh…', c, 1); }
  if (e.type === 'plant') { snd.gulp(); const s = 1 - e.side; say(e.x, e.y - .05, e.pts ? `+${e.pts}` : 'Gulp!', c, mine ? 1.6 : 1.2); crumbs(e.x, e.y, 18, [c, '#fff', '#F7A8BC'], .5); if (e.pts) bump(s); news(`${who(e.pid)} sneaked something into ${esc(callOf(e.side).replace(/^The/, 'the'))}`, mine ? 3 : 1); }
  if (e.type === 'nab') { const big = mine || P[e.by]; snd.nab(big ? 1 : .35); crumbs(e.x, e.y, 14, ['#FFE14D', '#fff'], .5); say(e.x, e.y - .07, 'Caught!', '#FFE14D', big ? 1.6 : 1.1); if (e.by) news(`${who(e.by)} caught ${who(e.pid)}`, big ? 3 : 1); }
  if (e.type === 'catch') { snd.steady(mine ? 1 : .3); ring(e.x, e.y, '#FFE14D'); crumbs(e.x, e.y, 3, ['#FFE14D', '#fff'], .3); }
  if (e.type === 'back') { flies.push({ kind: e.kind, x: e.x, y: e.y, s: e.side, t }); if (e.why === 'short' && mine) say(e.x, e.y - .06, 'Keep holding!', c, 1); }
  if (e.type === 'stock') { const a = game.area.tray[e.side]; flies.push({ kind: e.kind, x: a.x, y: .12, s: e.side, t }); }
  if (e.type === 'laugh') { const q = game.pats[e.side]; snd.laugh(); say(q.x, q.hy - .02, 'Ha ha ha!', '#fff', 1.9); }
  if (e.type === 'calm') { snd.steady(mine ? 1 : .3); ring(e.x, e.y, '#fff'); if (mine) say(e.x, e.y - .05, e.done ? 'All calm' : 'Shh, calm down', c, .8); }
  if (e.type === 'hic') snd.puff();
  if (e.type === 'stir') snd.stir();
  if (e.type === 'caught' && mine) { const q = game.people[e.pid]; say(q.px, q.py - .1, 'You moved!', '#fff', 1); }
  if (e.type === 'hot') { snd.hot(mine ? 1 : .35); const [x, y] = at(e); crumbs(x, y, 8, ['#fff', '#DCE9F1'], .3); if (mine) say(x, y - .06, 'Too hot!', '#FF9A3D', 1.1); }
  if (e.type === 'serve') { snd.toss(1); }
  if (e.type === 'bat') { snd.caught(0, mine ? 1 : .5); ring(e.x, e.y, c); crumbs(e.x, e.y, 8, ['#FFF3EC', c, '#FF9A3D'], .5); if (mine) say(e.x, e.y - .07, 'Away with it!', c, 1); }
  if (e.type === 'ate') { snd.gulp(); say(e.x, e.y - .09, 'Gulp! One more', '#fff', 1.3); crumbs(e.x, e.y, 14, ['#FFF3EC', '#FF9A3D'], .5); }
  if (e.type === 'ring') { snd.alarm(); shake = t; say(e.x, e.y - .07, 'Rrring!', '#FFE14D', 2); news(`The alarm clock went off! Everybody in <b style="--c:${team.c}">${SIDES[e.side]}</b> let go`, 4); }
  if (e.type === 'final') { newsAt = t + 1.2; newsBig = 9; $('news').classList.remove('on'); note(`${R.last} seconds left!`, 1900); snd.play('ding'); snd.band(1, 'bingo'); document.body.classList.add('final'); }
  if (e.type === 'over') endRound();
}
const rings = [], ring = (x, y, c) => { rings.push({ x, y, c, t: sec() }); if (rings.length > 30) rings.shift(); }, bump = (s) => { const b = $(`s${s}`); b.classList.remove('up'); void b.offsetWidth; b.classList.add('up'); };
// (A rehearsal can have a short round: ?demo&secs=30.)
const game = makeWard({ emit, secs: (rehearsal && +new URLSearchParams(location.search).get('secs')) || R.secs }), bots = makeBots(game); bots.names = {};

/* ---------- who's in which crew ---------- */
// Everybody picked their crew on the family's page (gameshow/sides.js). In a round the computer fills both up to the same number, at least three.
const people = (s) => inNow().filter((p) => P[p].side === s && (game.people[p] || {}).on);
let drill = 1, drillAt = 0; // the practice: everybody does all three jobs, one after the other. The last one is the one they start the game with
function even() {
  for (const pid of inNow()) { const p = P[pid], s = family.side(pid); p.side = s === 1 ? 1 : 0; const q = game.people[pid], ok = works(p); if (ok) { if (!q || !q.on || q.side !== p.side) game.join(pid, p.side); } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000)) game.away(pid); }
  const n = [0, 1].map((s) => people(s).length), most = mode === 'warm' && !n[0] && !n[1] ? 0 : Math.max(R.min, ...n); for (const s of [0, 1]) { const have = game.list(s).filter((p) => game.people[p].bot), need = most - n[s]; for (let i = have.length; i < need; i++) { let k = 0; while (game.people[`bot${s}${k}`]) k++; const pid = `bot${s}${k}`; bots.names[pid] = NAMES[s][k % 6]; folk.ready(s, k); game.join(pid, s, true); } have.slice(Math.max(0, need)).forEach((p) => { game.drop(p); bots.forget(p); }); }
}

// Who does what in this round (jobs.js): people first, in the order they came, and the computer does what's left. Somebody who comes in later gets what's missing most. In the practice they switch twice.
function jobs(all) { for (const s of [0, 1]) { const L = game.list(s).sort((a, b) => (P[a] ? 0 : 1) - (P[b] ? 0 : 1)); L.forEach((pid, i) => { if (mode === 'warm') game.give(pid, deal(i, drill)); else if (all) game.give(pid, deal(i, no, set[no])); else if (!game.people[pid].job) game.give(pid, [0, 1, 2].map((k) => deal(k, 0, set[no])).find((j) => !L.some((q) => game.people[q].job === j)) || 'cut'); }); } }

/* ---------- the hands ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
// A message is what every pointer game sends (wire.js), with two signs in front: + a thumb is down, - it isn't * they've read the card and are ready, or _ they've had enough of the practice, and how often it went down so far.
function hear(pid, text, straight) {
  const s0 = String(text), grip = s0[0] === '+', yes = s0[0] === '*', enough = s0[0] === '_', taps = parseInt(s0[1], 36), u = unpack(s0.slice(2)); if (!u || !/^[+*_-][0-9a-z]/.test(s0)) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)), first = !p.heard; p.heard = t; if (first) named(pid); p.straight = straight; health.heard(pid, { straight, rtt: u.rtt, no: u.no }, t); p.how = u.how; p.step = u.step; if (yes && mode === 'count') p.ok = true; if (enough && mode === 'warm') p.skip = true; p.rtt = u.rtt; if (u.wide) { p.wide = u.wide; p.off = u.miss; } if (game.people[pid]) game.people[pid].far = wider(p); if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05; p.glide.hear(u.list.map((s) => { const [x, y] = ours(p, s.x, s.y); return { x, y, t: s.t }; }), t, straight); if (!p.name) return; let any = false; const deaf = frozen(), game0 = sec() - t / 1000; // the hands' clock goes on while it's paused, the game's doesn't
  for (const s of u.list) {
    if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const at = Math.min(t, p.clock.at(s.t)) / 1000 + game0; [p.x, p.y] = ours(p, s.x, s.y); if (u.how !== 'p' && u.how !== 'f') continue; any = true;
    if (!deaf) game.hand(pid, p.x, p.y, at, grip, taps);
  }
  // Nothing new to say where: a finger that lies still, or a thumb that just came down or went up. A phone whose sensor fell silent repeats itself, and that mustn't keep something in their hand.
  const press = (grip ? '+' : '-') + taps; if (!deaf && !any && (u.how === 'f' || (u.how === 'p' && press !== p.press))) game.hand(pid, p.x, p.y, sec(), grip, taps); p.press = press;
}
function fresh(pid) { return { pid, name: '', no: 0, x: -1, y: -1, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0, glide: makeGlide() }; }
// What's on whose phone. The others' is what a surgeon has to pull out, and the surgeon's is the number for the smuggler. If nobody's there to yell it, one of the computer's helpers does (bubbles). Nobody ever has to yell at the computer.
function yells(s) {
  const q = game.pats[s], out = { to: {}, by: [] }; if (!trying() || !q) return out; const hum = people(s), job = (j) => hum.filter((p) => game.people[p].job === j), cut = job('cut'), sly = job('joke'), rest = hum.filter((p) => game.people[p].job !== 'cut'), add = (pid, v) => { (out.to[pid] = out.to[pid] || []).push(v); }, bot = (f) => game.list(s).find((p) => game.people[p].bot && f(game.people[p].job)) || '', label = (L, one) => (L.length === 1 ? nameOf(L[0]) : `your ${one}${L.length ? 's' : ''}`).replace(/[|;:]/g, '');
  if (cut.length) { const L = q.calls, n = rest.length; if (n) rest.forEach((pid, i) => { L.forEach((e, k) => { if (L.length <= n ? k === i % L.length : k % n === i) add(pid, `d:${KINDS.indexOf(e.kind)}:${label(cut, 'surgeon')}`); }); }); else L.forEach((e) => out.by.push({ pid: bot((j) => j !== 'cut'), kind: e.kind })); }
  const free = (sly.length ? sly : game.list(s).filter((p) => game.people[p].job === 'joke')).some((p) => !(game.people[p].loot && game.people[p].loot.T)); if (q.gate && free && sly.length) { const L = cut.length ? cut : job('lamp'); if (L.length) L.forEach((pid) => add(pid, `w:${q.gate.n}:${label(sly, 'smuggler')}`)); else out.by.push({ pid: bot((j) => j === 'cut'), n: q.gate.n }); }
  return out;
}
const trying = () => mode === 'play' || mode === 'warm', alone = (s) => people(s).length < 2;
let loud = [{ to: {}, by: [] }, { to: {}, by: [] }];
let link = null; const here = (p) => now() - p.heard < 4000, works = (p) => here(p) && ['p', 'f'].includes(p.how);
const DO = { grab: 't', tart: 'a', calm: 'c', loot: 'k', catch: 'b' };
// To a phone: the usual line (wire.js: here their crew's points, what they got out, how often they buzzed, 1 = won and 2 = lost, and the others' points), and then what's in their hand or in front of them, how close to the side it is (0 to 9), and which thing. What each letter means is in phone.js.
function tellOne(pid, again) {
  const p = P[pid], q = game.people[pid]; if (!p || !link) return; if (!p.name || !q) { if (here(p) && now() - p.toldAt > 1500) { p.toldAt = now(); link.tell(pid, 'who'); } return; } // somebody who isn't in yet hears that the big screen is there
  const t = sec(), o = q.hold, l = q.loot, s = q.side, w = game.winner(), A = game.pats[s], F = game.pats[1 - s], sly = game.list(1 - s).some((z) => game.people[z].loot && game.people[z].loot.T), eye = (z) => z && z.eye && t > z.eye - R.stir && t < z.eye + R.eye, g = !o && !l && q.stun <= t && works(p) && q.t > t - 1 ? game.target(pid, q.px, q.py, t) : null;
  const st = o ? (!game.full(o) ? 'w' : A && A.hic && t < A.hic + .1 && t > A.hic - R.warn ? 'x' : eye(A) ? 'f' : q.heat > .6 ? 'g' : 'h') : l ? (!l.T ? 'v' : l.seen > .12 ? 'e' : eye(F) ? 'f' : 's') : q.stun > t ? 'z' : q.burnt > t ? 'o' : q.job === 'lamp' && trying() && A.laugh > t && !(g && g.kind === 'calm') ? 'q' : q.job === 'lamp' && trying() && sly && !(g && g.kind === 'calm') ? 'y' : g ? (g.kind === 'grab' && A.laugh > t ? 'l' : DO[g.kind]) : q.job === 'lamp' && trying() ? (A.things.some((z) => z.by.length && Math.hypot(q.px - z.x - A.dx, q.py - z.y - A.dy) < R.lampR) ? 'i' : 'j') : q.job === 'joke' && trying() && !game.spare(A).length ? 'n' : '', lean = l ? Math.min(9, Math.round((l.near || 0) * 9)) : o ? Math.min(9, Math.round(Math.max(o.near || 0, game.rule.hot ? q.heat : 0) * 9)) : q.stun > t ? Math.min(9, Math.ceil((q.stun - t) / R.wake)) : 0, thing1 = o || l || (g && ['grab', 'tart', 'catch'].includes(g.kind) ? g.o : g && g.kind === 'loot' ? game.spare(A).slice(-1)[0] : null);
  const text = `${tellPack({ phase: mode, pts: Math.round(game.score[s]), cuts: q.out + q.sneaks + q.nabs, bad: q.zaps + q.nabbed + q.wrong, place: mode === 'over' ? (w < 0 ? 3 : w === s ? 1 : 2) : 0, of: Math.round(game.score[1 - s]), color: TEAM[s].c })}|${st}|${lean}|${thing1 ? KINDS.indexOf(thing1.kind || 'tart') : ''}|${SIDES[s]}|${game.final ? 1 : 0}|${no}|${mode === 'count' && count > 3 ? (p.ok ? toRead().map(nameOf).join(', ') || 'go' : '?') : ''}|${mode === 'count' && !p.ok && inNow().length > 1 && toRead().length === 1 ? 1 : ''}|${now1().id || ''}|${q.job}|${(loud[s].to[pid] || []).join(';')}|${alone(s) ? 1 : ''}`; if ((text === p.told && !again) || (!again && !p.straight && now() - p.toldAt < 280)) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif', dark = (c) => (c === TEAM[0].c ? '#fff' : '#102231');
function text(x, y, s, px, color, a = 1) { fx.save(); fx.globalAlpha = a; fx.font = `800 ${px}px ${FONT}`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.lineJoin = 'round'; fx.lineWidth = px * .26; y = Math.max(y, H * .14 + px * .75); const w = fx.measureText(s).width / 2 + px * .3; x = Math.max(w, Math.min(W - w, x)); fx.strokeStyle = dark(color); fx.strokeText(s, x, y); fx.fillStyle = color; fx.fillText(s, x, y); fx.restore(); }
const inUnits = (f) => { fx.save(); fx.scale(H, H); f(); fx.restore(); }, soft = (k) => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); };
// Everybody who plays is their own bobblehead. The computer's helpers are from the cast.
const body = (x, pid, X, Y, h, o) => { const s = (game.people[pid] || {}).side || 0; if (P[pid]) bobs.draw(x, pid, X, Y, h, { ...o, shirt: TEAM[s].c }); else folk.waiter(x, X, Y, h, { ...o, team: s, n: +pid.slice(4) || 0 }); };
const face = (q, t) => (q.done || (mode === 'over') ? 'well' : t < q.laugh && t > q.laughAt ? 'laugh' : t - q.buzz < .5 ? 'ouch' : q.hic && t < q.hic && t > q.hic - R.warn ? 'puff' : game.rule.peek && mode !== 'warm' ? (q.eye && t > q.eye && t < q.eye + R.eye ? 'stare' : 'asleep') : game.left(q) < q.total * .5 ? 'fine' : 'ok');
// Where somebody's hand is on the screen right now.
const spotOf = (pid) => { const q = game.people[pid]; return P[pid] ? P[pid].glide.at(now()) : [q.px, q.py]; };
// A patient: the arms, the body with its channels, what's stuck in it, and the head with what it feels.
function patient(q, t) {
  const s = q.side, A = game.area, b = bodies[s], who1 = now1().who, lit = Math.max(0, 1 - (t - q.buzz) / .55), f = face(q, t), wild = f === 'laugh' ? 1 : f === 'ouch' ? .7 : q.done ? .8 : .1, ill = q.total ? game.left(q) / q.total : 0; if (!b) return;
  inUnits(() => {
    fx.translate(q.x + q.dx, q.y + q.dy); pat.arms(fx, A, who1, t + s, wild); fx.drawImage(game.has(s, 'lamp') ? b.c : b.lit, b.x, b.y, b.w, b.h); for (const pid of game.lamps(s)) { const [X, Y] = spotOf(pid); fx.save(); fx.beginPath(); fx.arc(X - q.x - q.dx, Y - q.y - q.dy, R.lampR, 0, 7); fx.clip(); fx.drawImage(b.lit, b.x, b.y, b.w, b.h); fx.restore(); } pat.collar(fx, A, who1);
    for (const pid of game.lamps(s)) { const [X, Y] = spotOf(pid); fx.lineWidth = .007; fx.strokeStyle = '#FFE14D'; fx.beginPath(); fx.arc(X - q.x - q.dx, Y - q.y - q.dy, R.lampR, 0, 7); fx.stroke(); }
    if (lit > 0) { fx.globalAlpha = lit * .5; fx.strokeStyle = '#FF3B30'; fx.lineWidth = .02; fx.beginPath(); fx.ellipse(0, 0, A.rx + .02, A.ry + .02, 0, 0, 7); fx.stroke(); fx.globalAlpha = 1; }
    // How long they still laugh: a ring around the head, and taps empty it.
    fx.translate(0, q.hy - q.y); const r = A.hr * .82; if (t < q.laugh && t > q.laughAt) { fx.lineCap = 'round'; for (const [c, w, k] of [['#fff', .022, 1], ['#F7A8BC', .012, 1], ['#F0435F', .012, Math.min(1, (q.laugh - t) / q.joy)]]) { fx.strokeStyle = c; fx.lineWidth = w; fx.beginPath(); fx.arc(0, 0, r * 1.5, Math.PI * .75, Math.PI * (.75 + 1.5 * k)); fx.stroke(); } }
    fx.rotate(f === 'laugh' ? Math.sin(t * 17) * .09 : f === 'puff' ? Math.sin(t * 30) * .02 : Math.sin(t * 1.4 + s) * .03); pat.head(fx, r, { who: who1, face: f, ill, lit, t });
  });
  if (q.hic && t < q.hic && t > q.hic - R.warn) text(q.x * H, (q.hy - A.hr * 1.05) * H, 'Let go!', H * .05 * (1 + .1 * Math.sin(t * 20)), '#FFE14D'); else if (q.hic && t >= q.hic && t < q.hic + .5) text(q.x * H, (q.hy - A.hr * 1.05) * H, 'Hic!', H * .06, '#fff'); else if (q.eye && t > q.eye - R.stir && t < q.eye + R.eye) text(q.x * H, (q.hy - A.hr * 1.05) * H, t < q.eye ? 'Hm?' : 'Freeze!', H * (t < q.eye ? .045 : .062), t < q.eye ? '#fff' : '#FF5147'); else if (game.rule.peek && f === 'asleep') text((q.x + A.hr * (1.2 + .3 * Math.sin(t * 1.3))) * H, (q.hy - A.hr * (.7 + .15 * Math.sin(t * 1.3 + 1))) * H, 'z z', H * .034, '#B7D5E6'); else if (t < q.laugh && t > q.laughAt && people(s).length) text(q.x * H, (q.hy + A.hr * .7) * H, 'Tap to calm!', H * .03, TEAM[s].c, .7 + .3 * Math.sin(t * 9));
  // The numbers of the ways in.
  if (trying()) for (const T of q.T) { const m = game.along(T, T.len - .028); inUnits(() => { fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(m.x + q.dx, m.y + q.dy, .021, 0, 7); fx.fill(); }); fx.fillStyle = '#14283A'; fx.font = `800 ${H * .03}px ${FONT}`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.fillText(String(T.n), (m.x + q.dx) * H, (m.y + q.dy + .0015) * H); }
  // What's stuck. Something that's held has a ring that turns red near the side, and something for two says so.
  for (const o of q.things) { const X = o.x + q.dx, Y = o.y + q.dy, held = o.by.length, pop = Math.min(1, (t - o.born) * 3), z = (o.T.r < .015 ? .048 : .06) * (pop < 1 ? 1 - (1 - pop) ** 3 : 1) * (held ? 1.12 : 1 + .04 * Math.max(0, Math.sin(t * 2.4 + o.id))), first = o.clock ? Math.ceil(o.clock - t) : 0; inUnits(() => { if (held && !o.long) art.risk(fx, X, Y, .036, o.near || 0, TEAM[s].c); else if (o.sly) art.risk(fx, X, Y, .034, 0, TEAM[1 - s].c); thing(fx, o.kind, X + (first && first <= 8 ? Math.sin(t * 50) * .0025 : 0), Y, o.long ? .05 : z, o.a); if (o.long && held) for (const e of game.ends(o)) { art.risk(fx, e.x + q.dx, e.y + q.dy, .024, game.full(o) ? o.near || 0 : 0, TEAM[s].c); } });
    if (o.clock) text(X * H, (Y - .052) * H, String(Math.max(0, first)), H * (first <= 8 ? .042 : .032), first <= 8 ? '#FF5147' : '#fff'); if (o.long && held === 1) text(X * H, (Y - .05) * H, 'Needs two!', H * .028, '#fff', .7 + .3 * Math.sin(t * 8)); }
}
// The tray beside each patient, and what's flying to it.
const trayAt = (q) => game.area.tray[q.side];
function trays(t) { for (const q of game.pats) { const a = trayAt(q), up = flies.some((f) => f.s === q.side && !f.down); inUnits(() => art.tray(fx, a.x, a.y, 1, TEAM[q.side], q.got.slice(0, up ? -1 : undefined).map((o) => o.kind), mode === 'warm' ? -1 : game.left(q), (k, X, Y, z, r) => thing(fx, k, X, Y, ['sword', 'flute', 'umbrella'].includes(k) ? .04 : z, r), Math.sin(t * 7))); } for (let i = flies.length - 1; i >= 0; i--) { const f = flies[i], k = (t - f.t) / .6, a = trayAt(game.pats[f.s]); if (k >= 1) { flies.splice(i, 1); continue; } const e = soft(k); if (f.down) { const q = game.pats[f.s]; inUnits(() => thing(fx, f.kind, f.x + (q.x - f.x) * e, f.y + (q.hy + game.area.hr * .3 - f.y) * e - Math.sin(k * Math.PI) * .1, .06 * (1 - .6 * e), k * 6.3)); continue; } inUnits(() => thing(fx, f.kind, f.x + (a.x - f.x) * e, f.y + (a.y - .02 - f.y) * e - Math.sin(k * Math.PI) * .12, .06 + .03 * Math.sin(k * Math.PI), k * 6.3)); } }
function paint(t) {
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); if (mode === 'over' || !game.area) return; const sh = t - shake; if (sh < .25) fx.translate(Math.sin(sh * 80) * H * .005 * (1 - sh / .25), 0);
  const warm = mode === 'warm'; game.pats.forEach((q) => patient(q, t)); if (game.dark && mode === 'play') night(t); trays(t);
  // A way to follow, for everybody who hasn't got anything out yet: first an arrow at what's nearest, then dots to the way out.
  if (mode === 'play' || warm) for (const pid of inNow()) { const q = game.people[pid]; if (!q || !q.on || q.out > 1 || q.stun > t || !works(P[pid])) continue; const A = game.pats[q.side], o = q.hold, c = TEAM[q.side].c; if (o && game.full(o)) inUnits(() => { for (let i = 0; i < 9; i++) { const s = o.s + .035 + ((i * .035 + t * .07) % .315); if (s > o.T.len + .02) continue; const a = game.along(o.T, s); fx.globalAlpha = .9 * (1 - (s - o.s) / .36); fx.fillStyle = '#FFE14D'; fx.beginPath(); fx.arc(a.x + A.dx, a.y + A.dy, .0055, 0, 7); fx.fill(); } }); else if (q.job === 'lamp') { const z = A.things.find((z) => z.by.length && !z.by.includes(pid)); if (z && q.light < 2) inUnits(() => art.arrow(fx, z.x + A.dx, z.y + A.dy - .06 + Math.sin(t * 6) * .01, '#FFE14D')); } else if (q.job === 'joke') { const F = game.pats[1 - q.side], l = q.loot, a = game.area.tray[q.side]; if (!l) { if (q.sneaks < 2 && game.spare(A).length) inUnits(() => art.arrow(fx, a.x, a.y - .09 + Math.sin(t * 6) * .01, c)); } else inUnits(() => { if (!l.T) for (const T of F.T) { if (!game.open(F, T)) continue; const m = game.along(T, T.len - .028); fx.lineWidth = .009; for (const [col, r] of [['#fff', .038], [c, .03]]) { fx.strokeStyle = col; fx.beginPath(); fx.arc(m.x + F.dx, m.y + F.dy, r + .006 * Math.sin(t * 7), 0, 7); fx.stroke(); } } else if (q.sneaks < 2) for (let i = 0; i < 9; i++) { const s = l.s - .035 - ((i * .035 + t * .07) % .315); if (s < 0) continue; const m = game.along(l.T, s); fx.globalAlpha = .9 * (1 - (l.s - s) / .36); fx.fillStyle = '#FFE14D'; fx.beginPath(); fx.arc(m.x + F.dx, m.y + F.dy, .0055, 0, 7); fx.fill(); } }); } else if (!o && !q.out) { const near = A.things.filter((z) => !z.by.length && !z.back && (!z.long || people(q.side).length > 1)).sort((a, b) => Math.hypot(a.x - q.px, a.y - q.py) - Math.hypot(b.x - q.px, b.y - q.py))[0]; if (near) inUnits(() => art.arrow(fx, near.x + A.dx, near.y + A.dy - .05 + Math.sin(t * 6) * .01, c)); } }
  const f = game.tart; if (f) { inUnits(() => { const k = Math.min(1, (t - f.t) / f.dur), c = TEAM[f.to].c; fx.globalAlpha = .9; fx.strokeStyle = '#fff'; fx.lineWidth = .012; fx.beginPath(); fx.arc(f.x, f.y, .06 + .05 * (1 - k), 0, 7); fx.stroke(); fx.strokeStyle = c; fx.lineWidth = .007; fx.stroke(); fx.globalAlpha = 1; thing(fx, 'tart', f.x, f.y, .095, Math.sin(t * 9) * .3); }); text(f.x * H, (f.y - .095) * H, 'Tap it!', H * .032, TEAM[f.to].c); }
  for (const r of [...rings]) { const k = (t - r.t) / .4; if (k > 1) { rings.splice(rings.indexOf(r), 1); continue; } fx.save(); fx.globalAlpha = 1 - k; fx.strokeStyle = r.c; fx.lineWidth = H * .007 * (1 - k); fx.beginPath(); fx.arc(r.x * H, r.y * H, H * (.02 + .05 * k), 0, 7); fx.stroke(); fx.restore(); }
  // The computer's helpers first, and people on top of them.
  for (const pid of game.list().sort((a, b) => (P[a] ? 1 : 0) - (P[b] ? 1 : 0))) hand(pid, t); tagsUp();
  // What the computer's helpers yell, when there's nobody else to do it.
  if (trying()) loud.forEach((l, s) => l.by.forEach((b, i) => { const z = tips[b.pid], q = game.pats[s], px = H * .034, X = (z ? z.x + z.ax * .062 : q.x) * H, Y = (z ? z.y + z.ay * .062 - .04 : q.hy + .1) * H - i * px * 2.1, k = b.kind || b.n; if (spoke[`${s}${i}`] !== k) { spoke[`${s}${i}`] = k; snd.call(.6); } const right = X > W * .5; art.bubble(fx, Math.max(px * 2, Math.min(W - px * 2, X)), Math.max(H * .24, Y), b.kind ? `${WORD[b.kind]}!` : `${NUMBER[b.n]}!`, px, { right, draw: b.kind ? (x, y, r) => thing(fx, b.kind, x, y, r * (['sword', 'flute', 'umbrella'].includes(b.kind) ? .6 : 1)) : null }); }));
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } const r = b.r * H * (1 - k / b.l); fx.fillStyle = b.c; fx.beginPath(); fx.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .8 * k * k) * H, r, 0, 7); fx.fill(); }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.3) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.3) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.3 - k) * 3)); }
}
// Lights out: you see what's near a hand, and the two heads. Every now and then the chandeliers come back for a moment, gently.
let dusk = null, lamp = null;
function night(t) {
  const q = (t - began) % 11, light = Math.max(1 - soft((t - began) / 1.6), soft((q - 8) / .7) * (1 - soft((q - 10.2) / .8))), A = game.area, w = Math.ceil(W / 4), h = Math.ceil(H / 4); if (!dusk) { dusk = document.createElement('canvas'); lamp = art.glow(); } if (dusk.width !== w || dusk.height !== h) { dusk.width = w; dusk.height = h; }
  const x = dusk.getContext('2d'), hole = (X, Y, a, b = a) => x.drawImage(lamp, (X - a) * h, (Y - b) * h, a * 2 * h, b * 2 * h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.fillStyle = '#07131F'; x.globalAlpha = .93 * (1 - light * .85); x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; const flick = (i) => 1 + .03 * Math.sin(t * 9 + i * 2);
  game.list().forEach((pid, i) => { const p = game.people[pid], z = tips[pid] || { x: p.px, y: p.py }, r = (p.job === 'lamp' ? .2 : p.loot ? .1 : game.has(p.side, 'lamp') ? .07 : p.hold ? .15 : .115) * flick(i); hole(z.x, z.y, r); }); for (const p of game.pats) hole(p.x, p.hy, A.hr * 1.9); fx.drawImage(dusk, 0, 0, W, H);
}
// Somebody at work: their tweezers where they point, and themselves behind them. While they pull, they stand where the thing came from, so nobody hides the way out.
// (Somebody who has done it a few times doesn't need the word any more, and a big crowd stays readable.)
const knows = (q, g) => (g.kind === 'grab' ? q.out > 2 : g.kind === 'calm' ? q.calms > 6 || q.out > 4 : g.kind === 'loot' ? q.sneaks > 1 : false);
// Names, jobs and what to do: each goes where there's room, under somebody or over them, and stays there as long as it can. A name always finds its place. A job or a word that has none waits.
let tags = []; function tagsUp() {
  const put = [...game.area.tray.map((a) => ({ x: a.x, y: a.y + .005, w: .11, h: .08 }))]; for (const k of ['name', 'job', 'verb']) for (const e of tags.filter((q) => q.k === k)) { const w = e.s.length * e.px * .29 + .008, h = e.px * .62, hit = (Y) => put.reduce((a, b) => a + Math.max(0, Math.min(w + b.w - Math.abs(b.x - e.x), w * 2)) * Math.max(0, h + b.h - Math.abs(b.y - Y)), 0), was = e.z[k] || 0, L = e.y.map((Y, i) => [hit(Y) + (i === was ? 0 : 1e-5), i]).sort((a, b) => a[0] - b[0]), i = hit(e.y[was] === undefined ? e.y[0] : e.y[was]) <= 2e-5 ? was : L[0][1], bad = hit(e.y[i]); e.z[k] = i; if (e.skip && bad > 1e-4) continue; put.push({ x: e.x, y: e.y[i], w, h }); text(e.x * H, e.y[i] * H, e.s, H * e.px, e.c, e.a === undefined ? .95 : e.a); } tags = [];
}
const spoke = {}, tips = {}, VERB = { tart: 'Tap!', grab: 'Hold', calm: 'Calm', loot: 'Hold', catch: 'Tap!' };
function hand(pid, t) {
  const q = game.people[pid], p = P[pid]; if (!q || !q.on || mode === 'rest' || mode === 'count' || (p && (!works(p) || q.t < t - 3))) return; const A = game.pats[q.side], T = TEAM[q.side], o = q.hold, stun = q.stun > t, B = bots.state[pid]; let x = q.px, y = q.py; if (p) [x, y] = p.glide.at(now()); const E = edge(x, y, { w: W / H, top: 7.6 * Math.min(innerWidth / 100, innerHeight * .0172) / innerHeight + .03, bottom: .03 }); x = E.x; y = E.y; // whoever points beside the screen waits at its edge, with an arrow
  if (!p && !B) return;
  const z = tips[pid] || (tips[pid] = { x, y, ax: 0, ay: 1 }); let dx = x < A.x ? -.35 : .35, dy = 1; if (o) { const e = o.long ? game.ends(o)[q.end] : o, a = game.along(o.T, e.s === undefined ? o.s : e.s), b = game.along(o.T, (e.s === undefined ? o.s : e.s) + .05); x = e.x + A.dx; y = e.y + A.dy; dx = a.x - b.x; dy = a.y - b.y; if (o.long) { const k = q.end ? 1 : -1; dx = Math.sin(o.a) * k; dy = -Math.cos(o.a) * k; } }
  const l = q.loot, F = game.pats[1 - q.side]; if (l) { x = l.x + (l.T ? F.dx : 0); y = l.y + (l.T ? F.dy : 0); if (l.T) { const a = game.along(l.T, l.s + .05), b = game.along(l.T, l.s); dx = a.x - b.x; dy = a.y - b.y; } }
  if (y > .86 && dy > 0 && !o) dy = -1; const many = game.list().length, h = many > 14 ? .07 : many > 8 || mode === 'warm' ? .082 : .1, far = .062, n0 = (Math.hypot(dx, dy) || 1) / (o || l ? 1.5 : 1); dx /= n0; dy /= n0;
  // They make room for each other, and for what's stuck and the numbers, so nobody stands in front of anything.
  const [X0, Y0] = [x + z.ax * far, y + z.ay * far], away = (X, Y, r, f) => { const ex = X0 - X, ey = Y0 - Y, d = Math.hypot(ex, ey); if (d >= r) return; const p = (1 - d / r) * f / (d || 1); dx += ex * p; dy += ey * p; }; for (const q2 of game.list()) { const w = tips[q2]; if (q2 !== pid && w && w.bx !== undefined && t - w.t < .2) away(w.bx + (q2 > pid ? .002 : -.002), w.by, h * 1.1, 2.4); } const Q = game.pats[(x < W / H / 2 ? 0 : 1)]; if (Q) { for (const e of Q.things) if (e !== o) away(e.x + Q.dx, e.y + Q.dy, .07, 1.3); for (const T2 of Q.T) { const m = game.along(T2, T2.len - .028); away(m.x + Q.dx, m.y + Q.dy, .07, 1.3); } } for (const a of game.area.tray) away(a.x, a.y + .05, .125, 3);
  const n = Math.hypot(dx, dy) || 1, k = .12; z.ax += (dx / n - z.ax) * k; z.ay += (dy / n - z.ay) * k; z.x = x; z.y = y; const a0 = Math.hypot(z.ax, z.ay) || 1; if (a0 > .3) { z.ax /= a0; z.ay /= a0; } z.bx = x + z.ax * far; z.by = y + z.ay * far; z.t = t; const bxx = Math.max(.03, Math.min(W / H - .03, x + z.ax * far)), by = y + z.ay * far, g = o || l || stun || game.phase === 'rest' ? null : p && game.target(pid, q.px, q.py, t);
  // What a smuggler carries, and how long their light has been on it.
  if (l) inUnits(() => { if (l.T) art.risk(fx, x, y, .036, l.near || 0, T.c); thing(fx, l.kind, x, y, .062); if (l.T && l.seen > .04) { fx.lineCap = 'round'; for (const [col, w] of [['#102231', .016], ['#FFE14D', .01]]) { fx.strokeStyle = col; fx.lineWidth = w; fx.beginPath(); fx.arc(x, y, .05, -Math.PI / 2, Math.PI * (2 * Math.min(1, l.seen) - .5)); fx.stroke(); } } });
  fx.save(); fx.globalAlpha = p ? 1 : .88; inUnits(() => art.tool(fx, q.job, x, y, Math.atan2(z.ay, z.ax), far, q.heat > .25 || q.burnt > t ? `hsl(${Math.round(40 - 40 * Math.max(q.heat, q.burnt > t ? 1 : 0))},100%,${Math.round(62 - 8 * q.heat)}%)` : T.c, q.job === 'lamp' || q.grip)); body(fx, pid, bxx * H + (stun ? Math.sin(t * 60) * H * .003 : 0), (by + h * .62) * H, h * H, { t, pose: stun ? 'sulk' : 'stand', dir: 0, vx: 0, speed: 0 }); fx.restore();
  if (stun) { inUnits(() => { for (const e of [-1, 1]) art.bolt(fx, bxx + e * .045, by - .03 + Math.sin(t * 20 + e) * .006, .05, e * .3); }); if (p) tags.push({ z, k: 'job', s: 'Tap, tap, tap!', px: .028, c: '#FFE14D', x: bxx, y: [by - .075, by - .105, by + h * .72 + .03, by - .135] }); }
  if (p && l && l.T && l.seen > .12) tags.push({ z, k: 'verb', s: 'They see you!', px: .03, c: '#FFE14D', x, y: [y - .075, y - .11, y + .08], a: .7 + .3 * Math.sin(t * 14) });
  if (p && (q.heat > .6 || q.burnt > t)) text(bxx * H, (by - .075) * H, q.burnt > t ? 'Cooling down…' : 'Hot! Let go', H * .028, q.burnt > t ? '#DCE9F1' : '#FF9A3D', q.burnt > t ? 1 : .7 + .3 * Math.sin(t * 16));
  if (p && E.off && !o && !l) wayBack(fx, x * H, y * H, E.a, H * .013, T.c);
  if (p) { inUnits(() => { fx.lineWidth = .0075; fx.strokeStyle = '#fff'; fx.beginPath(); fx.arc(x, y, q.grip ? .01 : .013, 0, 7); if (!o && !l) { fx.stroke(); fx.lineWidth = .004; fx.strokeStyle = T.c; fx.stroke(); } }); const since = t - (mode === 'warm' ? drillAt : began); tags.push({ z, k: 'name', s: nameOf(pid), px: .019, c: '#fff', x: bxx, y: [by + h * .72, by - h * .62, by + h * .72 + .024, by - h * .62 - .024] }); const shown = many > 8 ? 5 : 9; if (q.job && trying() && since < shown) tags.push({ z, k: 'job', s: JOBS[q.job].name, px: .026, c: '#FFE14D', x: bxx, y: [by + h * .72 + .03, by - h * .62 - .03, by + h * .72 + .056], a: Math.min(1, shown - since), skip: true }); if (g && !(q.heat > .6 || q.burnt > t) && !knows(q, g)) tags.push({ z, k: 'verb', s: g.kind === 'grab' && A.laugh > t ? 'Wait…' : VERB[g.kind], px: .026, c: '#fff', x, y: [y - .045, y - .07], skip: true }); }
}
// Where to point while lining up: the middle of the whole screen.
// Where to point while phones find out how somebody aims (../pointer/setup.js).
const targets = makeSpots({ ink: '#102231' }), aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: TEAM[P[id].side || 0].c })), { middle: mode !== 'count' });
/* ---------- the run of a game ---------- */
let was = 0;
function loop(at1) {
  const t = sec(), dt = Math.min(.05, t - was); was = t; health.frame(at1); bots.step(t, dt); game.step(t);
  if (mode === 'count') { if (from - t > 3.2 && inNow().some((p) => P[p].ok) && !toRead().length) from = t + 3.2; const k = Math.ceil(from - t); if (k !== count) { count = k; $('card').classList.toggle('on', k > 3); $('aim').classList.toggle('on', k <= 3 && k > 0); if (k > 0 && k <= 3) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else if (k <= 0) begin(t); } }
  const left = game.remain(t), sh = Math.ceil(mode === 'play' ? left : mode === 'warm' ? (until ? Math.max(0, until - t) : R.try) : mode === 'count' ? game.secs : 0), s = mode === 'over' ? '' : `${Math.floor(sh / 60)}:${String(sh % 60).padStart(2, '0')}`; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= 10); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); } for (const i of [0, 1]) { const v = Math.round(game.score[i]).toLocaleString('en-US'), b = $(`s${i}`).querySelector('b'); if (b.textContent !== v) b.textContent = v; }
  loud = [0, 1].map(yells); paint(t); aimHere(); if (now() - chipsAt > 150) chips(); inNow().forEach((p) => tellOne(p, now() - P[p].toldAt > 400)); requestAnimationFrame(loop);
}
let chipsAt = 0, chipsWere = '', ready1 = false, until = 0;
// Who still has to say that they've read the card. Nobody waits for a phone that's gone.
const toRead = () => inNow().filter((p) => works(P[p]) && !P[p].ok);
function chips() {
  chipsAt = now(); if (['warm', 'play'].includes(mode)) { even(); jobs(); } const L = inNow(), n = L.filter((p) => works(P[p])).length;
  const off = mode === 'warm' ? L.filter((p) => !works(P[p])) : mode === 'count' ? toRead() : [], html = (mode === 'warm' ? (off.length || !L.length ? '<b>Point where your phone says, then tap.</b>' : '<b>Everybody is ready.</b> We start after the third job.') : WAIT) + (off.length ? ` Waiting for ${off.length > 3 ? `${off.length} more` : off.map((p) => esc(nameOf(p))).join(', ')}` : '');
  if (html !== chipsWere) { chipsWere = html; $(mode === 'warm' ? 'wait' : 'reading').innerHTML = html; }
  // The practice ends by itself, some time after the last phone is lined up.
  if (mode === 'warm' && n && L.every((p) => !works(P[p]) || P[p].skip)) { ready1 = true; start(); return; }
  if (mode === 'warm' && n && !off.length) { if (!until) until = sec() + R.try; else if (sec() > until) { ready1 = true; start(); return; } } else until = 0;
  // Everybody switches jobs twice, and the last one is their first in the game.
  if (mode === 'warm') { const k = until ? Math.min(3, 1 + Math.max(0, Math.floor((R.try - until + sec()) / (R.try / 3)))) % 3 : 1; if (k !== drill) { drill = k; drillAt = sec(); jobs(); const h = $('title').querySelector('h1'); h.textContent = ['Last switch!', 'Try it first', 'Switch jobs!'][k]; h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); snd.play('ding'); } }
  ready1 = n > 0; const on = `Round ${no + 1} of ${set.length}`; family.step(mode === 'warm' ? { go: n ? 'Skip practice' : '', now: 'Practice', why: 'Somebody has to line up their phone first' } : mode === 'count' && count > 3 ? { go: 'Start the round', now: on } : { now: on });
}
// Next, from the dock, the command center or the host's phone.
function next() { if (mode === 'warm') start(); else if (mode === 'count' && count > 3) from = Math.min(from, sec() + 3); }
function show() { document.body.dataset.mode = mode; document.body.classList.toggle('final', mode === 'play' && game.final); document.body.classList.toggle('between', mode === 'count' && no > 0); $('title').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; }
function start() { if (mode !== 'warm' || !ready1) return; snd.start(); family.begin(); inNow().forEach((p) => { Object.assign(P[p], { all: 0, lost: 0 }); }); no = 0; choose(); set.forEach((r) => pat.ready(r.who)); game.clear(); ready(); }
// What to know first, and before the next rounds what's new in them. It goes on when everybody has tapped I'm ready, or after R.read seconds. Then the countdown, and everybody points at the number.
function ready() {
  mode = 'count'; count = 99; from = sec() + R.read; inNow().forEach((p) => { P[p].ok = false; }); even(); jobs(true); show(); build(); played(set[no]); $('which').textContent = `Round ${no + 1} of ${set.length}`; $('head').textContent = set[no].name; const plain = !no && isPlain(set[no]); $('twist').hidden = plain; $('guide').hidden = !plain; $('card').classList.add('on'); const at = no, how = { sec, live: () => mode === 'count' && no === at };
  if (!plain) { $('news2').innerHTML = set[no].news; scene($('twist').querySelector('canvas'), set[no], how); } else $('guide').querySelectorAll('canvas').forEach((c, i) => lesson(c, i, how));
  // Who has which job: with the pictures of the three jobs in the very first round, and in a row under what's new in the others.
  const J = ORDER.filter((j) => [0, 1, 2].some((k) => deal(k, 0, set[no]) === j)), namesOf = (j) => inNow().filter((p) => (game.people[p] || {}).on && game.people[p].job === j); (plain ? [...$('guide').children] : []).forEach((li, i) => { li.querySelector('p').innerHTML = `${STEPS[i]}${team(namesOf(ORDER[i]))}`; }); $('crews').hidden = plain; $('crews').style.setProperty('--n', J.length); $('crews').innerHTML = plain ? '' : J.map((j) => `<li>${pic(j, '#4E7896')}<p><b>${JOBS[j].name}</b>${about(j, set[no]).does}${team(namesOf(j))}</p></li>`).join('');
  snd.band(.5, 'bingo'); snd.play('open'); inNow().forEach((p) => tellOne(p));
}
const team = (L) => (L.length ? `<span class="who">${L.length > 4 ? `${L.length} of you` : L.map(who).join(' ')}</span>` : '<span class="who">The computer</span>');
function begin(t) { mode = 'play'; began = t; $('count').classList.remove('on'); $('card').classList.remove('on'); show(); game.go(t); snd.band(.5, 'bingo'); snd.play('start'); inNow().forEach((p) => tellOne(p)); }
const num = (v) => Math.round(v).toLocaleString('en-US');
function endRound() {
  mode = 'rest'; show(); snd.play('hit'); if (!game.doneAt) note('Time!', 1300); snd.band(0); inNow().forEach((p) => tellOne(p)); if (no + 1 === set.length) { later(finish, 1500); return; }
  later(() => { if (mode !== 'rest') return; const w = game.winner(), n = set.length - no - 1; $('sum').className = w < 0 ? '' : `t${w}`; $('sum').innerHTML = `<h1>${w < 0 ? 'Dead even!' : `${SIDES[w]} leads!`}</h1><p>${w < 0 ? `${num(game.score[0])} each.` : `${num(game.score[w])} to ${num(game.score[1 - w])}.`} ${n === 1 ? 'One more round' : `${n} more rounds`}.</p>`; $('sum').hidden = false; snd.play('fanfare'); later(() => { $('sum').hidden = true; if (mode === 'rest') { no++; ready(); } }, 4200); }, 1500);
}
function lobby() { mode = 'warm'; no = 0; show(); game.list().filter((p) => game.people[p].bot).forEach((p) => { game.drop(p); bots.forget(p); }); snd.band(.5, 'bingo'); build(); }
function finish() {
  mode = 'over'; const w = game.winner(), L = game.list(); snd.play('fanfare'); snd.band(.5, 'party'); document.body.dataset.won = w; $('result').className = w < 0 ? '' : `t${w}`; $('eHead').textContent = w < 0 ? 'Dead even!' : `${SIDES[w]} wins it all!`; $('eSub').textContent = w < 0 ? `${num(game.score[0])} each.` : `${num(game.score[w])} to ${num(game.score[1 - w])}.`;
  const order = [...L].sort((a, b) => (w >= 0 ? (game.people[b].side === w) - (game.people[a].side === w) : 0) || game.people[a].side - game.people[b].side); $('crowd').className = L.length > 9 ? 'many lots' : L.length > 7 ? 'many' : ''; $('crowd').innerHTML = order.map((pid) => `<figure data-p="${esc(pid)}" class="${game.people[pid].side === w || w < 0 ? '' : 'lost'}"><figcaption>${esc(nameOf(pid))}</figcaption></figure>`).join(''); $('crowd').querySelectorAll('figure').forEach((e) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; e.prepend(c); cheer(c, e.dataset.p, w); });
  // Medals are for people. What only the computer did gets none.
  const best = (f) => { const a = L.filter((p) => P[p]).map((p) => [f(game.people[p]), p]).sort((x, y) => y[0] - x[0])[0]; return a && a[0] > 0 ? a : null; }, M = [['Steadiest hand', best((p) => (p.out ? p.pts / (1 + p.zaps * .15) : 0)), (v, p) => `${game.people[p].out} out, ${game.people[p].zaps} ${game.people[p].zaps === 1 ? 'buzz' : 'buzzes'}`], ['Best smuggler', best((p) => p.sneaks), (v) => `${v} sneaked in`], ['Best nurse', best((p) => p.light + p.calms + p.nabs * 6), (v, p) => (game.people[p].nabs ? `${game.people[p].nabs} ${game.people[p].nabs === 1 ? 'smuggler' : 'smugglers'} caught` : game.people[p].light >= 1 ? `${Math.round(game.people[p].light)} seconds of light` : `${game.people[p].calms} calming ${game.people[p].calms === 1 ? 'tap' : 'taps'}`)], ['Most electric', best((p) => p.zaps), (v) => `${v} ${v === 1 ? 'buzz' : 'buzzes'}`]];
  $('medals').innerHTML = M.filter((m) => m[1]).map(([a, [v, pid], f]) => `<div style="--c:${colorOf(pid)}"><small>${a}</small><b>${esc(nameOf(pid))}</b><i>${f(v, pid)}</i></div>`).join('');
  inNow().forEach((p) => tellOne(p)); show();
  // The points go to the family's leaderboard as soon as there's a winner.
  family.over([0, 1].map((s) => ({ name: SIDES[s], score: game.score[s], people: Object.keys(game.people).filter((p) => P[p] && game.people[p].side === s) })));
}
function cheer(c, pid, w) { const x = c.getContext('2d'), s = (game.people[pid] || {}).side || 0, won = w < 0 || s === w, go = () => { if (!c.isConnected || mode !== 'over') return; const t = sec(), h = won ? 300 : 260; x.clearRect(0, 0, 320, 400); body(x, pid, 160, 380, h, { t, pose: won ? 'cheer' : 'sulk', speed: 0 }); requestAnimationFrame(go); }; go(); }

$('guide').innerHTML = STEPS.map((h) => `<li><canvas></canvas><p>${h}</p></li>`).join('');
addEventListener('resize', size); thingsReady(); pat.ready(); choose(); set.forEach((r) => pat.ready(r.who)); show(); size(); snd.band(.5, 'bingo'); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
const names = {}; function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av || initial(r.name); if (had) return; if (now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); chipsWere = ''; }
family.ready.then(() => { if (mode === 'warm') build(); link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => { chipsWere = ''; });
  setInterval(() => { if (!['warm', 'over'].includes(mode)) return; Object.keys(P).forEach((p) => { if (now() - P[p].heard > 120e3) out(p); }); }, 10e3);
  family.keeps({ no: 1, save: () => (['warm', 'over'].includes(mode) ? null : { mode, no, t: sec(), ids: set.map((r) => r.id), names: bots.names, wide: W / H, game: game.save() }), load: goOn }); }, () => {});
// The big screen was reloaded in the middle of the game: the same round, the same second, and everybody where they were. Their phones come back while it counts.
function goOn(d) {
  ahead += d.t - sec(); was = d.t; no = d.no; set = d.ids.map((id) => ROUNDS.find((r) => r.id === id)); set.forEach((r) => pat.ready(r.who)); game.load(d.game); Object.assign(bots.names, d.names); game.list().forEach((p) => { const q = game.people[p], m = /^bot(\d)(\d+)$/.exec(p); if (m) folk.ready(+m[1], +m[2]); else if (names[p]) { P[p] = { ...fresh(p), heard: now(), how: 'p', side: q.side }; named(p); } else game.away(p); });
  if (d.mode === 'play') { mode = 'play'; show(); if (Math.abs(W / H - d.wide) > .02) game.fit(W / H); paintBack(); snd.band(game.final ? 1 : .5, 'bingo'); } else if (d.mode === 'count') ready(); else { mode = 'rest'; paintBack(); if (no + 1 === set.length) finish(); else { no++; ready(); } }
}
if (rehearsal) window.POISE = { game, bots, P, get set() { return set; }, get mode() { return mode; }, get round() { return no; }, next, now: sec };
