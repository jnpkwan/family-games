// The big screen of Poise: who's in which crew, the ballroom, everybody's waiter, the scores. The rules are in rules.js, the computer's waiters in bots.js, the drawings in art.js.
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
import { makeBall, R, SIDES, CAKES, ROUNDS } from './rules.js';
import { makeBots, NAMES } from './bots.js';
import * as art from './art.js';
import * as folk from './folk.js';
import { lesson, scene, NAMES as ROUND, STEPS, NEWS, WAIT } from './brief.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), now = () => window.performance.now(), sec = () => performance.now() / 1000, { TEAM } = art, store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* until this page closes */ } } };
// The page around this one (../family/big.js) has the room, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where they point.
const family = familyGame({ game: 'poise', next, players: (all) => seen(all) }), snd = makeSound(1.4, family.sound);
let no = 0, began = 0, mode = 'warm', from = 0, count = 0;
const P = {}, front = $('stage'), back = $('back'), fx = front.getContext('2d'), bx = back.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = POISE_VERSION; keepAwake();

/* ---------- the room ---------- */
let W = 0, H = 0;
const where = () => { const w = W / H; if (mode !== 'warm') return { x0: .05, x1: w - .05, y0: .34, y1: .93 }; return { x0: .05, x1: w - .05, y0: .68, y1: .9, warm: true }; };
// The further back somebody sits, the further the same small turn of a hand goes on the big screen, so a cake is that much easier to reach for them. 1 = a hand in the middle of a room, at a wide screen.
const wider = (p) => (W / H / 2 / (p.wide || HALF)) / (16 / 9 / 2 / HALF);
function build() { game.build(where(), sec(), 1, mode === 'warm' ? {} : ROUNDS[no], no > 0); bits.length = words.length = 0; paintBack(); if (mode === 'warm') game.go(sec(), 'warm'); }
function paintBack() { Object.keys(still).forEach((k) => delete still[k]); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(art.ballroom(W, H, game.area), 0, 0); }
// Another size in the middle of a round: the floor stays as it is, only the picture is made again.
function size() { const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [front, back].forEach((c) => { c.width = W; c.height = H; }); if (mode === 'warm' || mode === 'count') build(); else if (game.area) paintBack(); }

/* ---------- what happens ---------- */
const bits = [], words = [], still = {}; let shake = -9, noteT = 0;
const nameOf = (pid) => (P[pid] ? P[pid].name : (bots.names[pid] || '')), colorOf = (pid) => TEAM[(game.people[pid] || {}).side || 0].c;
const note = (s, long) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); drop(noteT); noteT = later(() => n.classList.remove('on'), long || 2400); };
const say = (x, y, text, color, big = 1) => { const i = words.findIndex((w) => w.text === text && w.color === color && Math.abs(w.x - x) < .3); if (i >= 0) words.splice(i, 1); words.push({ x, y, text, color, big, t: sec() }); if (words.length > 24) words.shift(); };
const crumbs = (x, y, n, c, v = .7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - .25, r: .004 + Math.random() * .01, c: c[i % c.length], a: Math.random() * 6, t: sec(), l: .4 + Math.random() * .6 }); } if (bits.length > 320) bits.splice(0, bits.length - 320); };
// What somebody did to somebody, in a line under the scores. People come before the computer.
let newsAt = -9, newsBig = 0; function news(html, big) { const t = sec(); if (mode !== 'play' || (t - newsAt < 1.6 && big <= newsBig)) return; newsAt = t; newsBig = big; const n = $('news'); n.innerHTML = html; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); }
const who = (pid) => `<b style="--c:${colorOf(pid)}">${esc(nameOf(pid))}</b>`, all = (L) => L.map(who).join(' and ');
function emit(e) {
  const c = e.pid ? colorOf(e.pid) : '#fff', mine = e.pid && P[e.pid], t = sec();
  if (e.type === 'take') { snd.take(); if (e.both) say(e.c.x, e.c.y - .36, 'Together!', c, 1.2); }
  // A tap that hits nothing answers too, or people think the phone didn't hear them.
  if (e.type === 'short' && mine) { say(e.c.x, e.c.y - e.c.def.tall - .06, 'Keep holding!', c, 1); ring(e.c.x, e.c.y - .05, c); }
  if (e.type === 'miss' && mine) { ring(e.x, e.y, '#B7D5E6'); crumbs(e.x, e.y, 3, ['#B7D5E6'], .2); }
  if (e.type === 'wobble') { if (mine) say(e.x, e.y - .27, (e.o.lean || 0) > .45 || Math.hypot(e.o.lvx, e.o.lvy) / e.o.def.w > .85 ? 'One more!' : 'Tilt!', c, .9); snd.wobble(mine ? 1 : .4); crumbs(e.x, e.y - .2, 4, ['#fff', c], .35); ring(e.x, e.y - .17, c); }
  if (e.type === 'steady') { snd.steady(mine ? 1 : .4); ring(e.x, e.y - .17, '#fff'); if (mine) say(e.x, e.y - .33, 'Steady', c, .8); }
  if (e.type === 'toss') { snd.toss(mine || P[e.to] ? 1 : .5); if (mine || P[e.to]) say(e.c.air.x, e.c.air.y - .1, 'Catch!', c, 1.1); }
  if (e.type === 'caught') { snd.caught(e.stolen, mine || P[e.by] ? 1 : .5); ring(e.x, e.y - .2, c); crumbs(e.x, e.y - .25, 8, [c, '#fff', '#FFCF3F'], .5); say(e.x, e.y - .32, e.stolen ? 'Snatched!' : `Nice catch! +${R.pass}`, c, mine || P[e.by] ? 1.3 : .9); if (e.stolen) news(`${who(e.pid)} snatched ${who(e.by)}’s cake out of the air`, mine || P[e.by] ? 3 : 1); }
  if (e.type === 'fling') { snd.fling(mine ? 1 : .5); ring(e.x, e.y - .05, c); if (mine) say(e.x, e.y - .15, 'Wheee!', '#fff', .9); }
  if (e.type === 'wipe') { snd.wipe(mine ? 1 : .3); crumbs(e.x, e.y - .1, 3, ['#fff', '#F7A8BC'], .5); }
  if (e.type === 'bump') { snd.bump(e.sent); ring(e.x, e.y - .02, '#fff'); if (e.sent) shake = t; }
  if (e.type === 'slip') { snd.slip(); say(e.x, Math.max(.17, e.y - .3), 'Slippery!', '#fff', .9); }
  if (e.type === 'splat') { snd.splat(e.c.def.two); const k = e.c.def.two ? 60 : 30; crumbs(e.x, e.y - .1, k, ['#fff', '#F7A8BC', '#FFF3EC', '#E8556F'], e.c.def.two ? 1.1 : .8); shake = t; say(e.x, e.y - .16, 'Splat!', '#fff', e.c.def.two ? 2.2 : 1.6); if (e.by) news(e.how === 'guest' ? `${who(e.by)} sent the dancers into ${all(e.who)}` : `${who(e.by)} tipped the cake of ${all(e.who)}`, P[e.by] ? 3 : e.who.some((p) => P[p]) ? 2 : 1); }
  if (e.type === 'served') { snd.served(e.c.def.two); crumbs(e.x, e.y - .15, e.c.def.two ? 50 : 16, [TEAM[e.side].c, '#fff', '#FFCF3F'], .6); say(e.x, e.y - .2, e.pts ? `+${e.pts}` : 'Served!', TEAM[e.side].c, e.c.def.two ? 2.3 : 1.5); bump(e.side); if (e.c.def.two) news(`${all(e.who)} served ${e.c.def.name}`, 2); }
  if (e.type === 'final') { newsAt = t + 1.2; newsBig = 9; $('news').classList.remove('on'); note('Last dance! Double points', 2600); snd.play('ding'); snd.band(2, 'bingo'); document.body.classList.add('final'); }
  if (e.type === 'over') endRound();
}
const rings = [], ring = (x, y, c) => { rings.push({ x, y, c, t: sec() }); if (rings.length > 30) rings.shift(); }, bump = (s) => { const b = $(`s${s}`); b.classList.remove('up'); void b.offsetWidth; b.classList.add('up'); };
// (A rehearsal can have a short round: ?demo&secs=30.)
const game = makeBall({ emit, secs: (rehearsal && +new URLSearchParams(location.search).get('secs')) || R.secs }), bots = makeBots(game); bots.names = {};

/* ---------- who's in which crew ---------- */
// Everybody picked their crew on the family's page (gameshow/sides.js). In a round the computer fills both up to the same number, at least three.
const people = (s) => inNow().filter((p) => P[p].side === s && (game.people[p] || {}).on);
function even() {
  for (const pid of inNow()) { const p = P[pid], s = family.side(pid); p.side = s === 1 ? 1 : 0; const q = game.people[pid], ok = works(p); if (ok) { if (!q || !q.on || q.side !== p.side) game.join(pid, p.side); } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000)) game.away(pid); }
  const n = [0, 1].map((s) => people(s).length), most = mode === 'warm' ? 0 : Math.max(R.min, ...n); for (const s of [0, 1]) { const have = game.list(s).filter((p) => game.people[p].bot), need = most - n[s]; for (let i = have.length; i < need; i++) { let k = 0; while (game.people[`bot${s}${k}`]) k++; const pid = `bot${s}${k}`; bots.names[pid] = NAMES[s][k % 6]; folk.ready(s, k); game.join(pid, s, true); } have.slice(Math.max(0, need)).forEach((p) => { game.drop(p); bots.forget(p); }); }
}

/* ---------- the hands ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
// A message is what every pointer game sends (wire.js), with two signs in front: + a thumb is down, - it isn't * they've read the card and are ready, or _ they've had enough of the practice, and how often it went down so far.
function hear(pid, text, straight) {
  const s0 = String(text), grip = s0[0] === '+', yes = s0[0] === '*', enough = s0[0] === '_', taps = parseInt(s0[1], 36), u = unpack(s0.slice(2)); if (!u || !/^[+*_-][0-9a-z]/.test(s0)) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)), first = !p.heard; p.heard = t; if (first) named(pid); p.straight = straight; p.how = u.how; p.step = u.step; if (yes && mode === 'count') p.ok = true; if (enough && mode === 'warm') p.skip = true; p.rtt = u.rtt; if (u.wide) { p.wide = u.wide; p.off = u.miss; } if (game.people[pid]) game.people[pid].far = wider(p); if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05; if (!p.name) return; let any = false; const deaf = frozen(), game0 = sec() - t / 1000; // the hands' clock goes on while it's paused, the game's doesn't
  for (const s of u.list) {
    if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const at = Math.min(t, p.clock.at(s.t)) / 1000 + game0; [p.x, p.y] = ours(p, s.x, s.y); if (u.how !== 'p' && u.how !== 'f') continue; any = true;
    if (!deaf) game.hand(pid, p.x, p.y, at, grip, taps);
  }
  // Nothing new to say where: a finger that lies still, or a thumb that just came down or went up. A phone whose sensor fell silent repeats itself, and that mustn't keep a cake in the air.
  const press = (grip ? '+' : '-') + taps; if (!deaf && !any && (u.how === 'f' || (u.how === 'p' && press !== p.press))) game.hand(pid, p.x, p.y, sec(), grip, taps); p.press = press;
}
function fresh(pid) { return { pid, name: '', no: 0, x: -1, y: -1, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0, toss: 0 }; }
let link = null; const here = (p) => now() - p.heard < 4000, works = (p) => here(p) && ['p', 'f'].includes(p.how);
const KIND = Object.keys(CAKES), DO = { catch: 'k', take: 't', wobble: 'b', steady: 's', wipe: 'c', fling: 'g' };
// To a phone: the usual line (wire.js: here their crew's points, what they served, how often they wore cake, 1 = won and 2 = lost, and the others' points), and then what's in their hands or in front of them, how far it leans (0 to 9), and which cake.
function tellOne(pid, again) {
  const p = P[pid], q = game.people[pid]; if (!p || !link) return; if (!p.name || !q) { if (here(p) && now() - p.toldAt > 1500) { p.toldAt = now(); link.tell(pid, 'who'); } return; } // somebody who isn't in yet hears that the big screen is there
  const t = sec(), c = q.hold, s = q.side, w = game.winner(), air = game.coming(pid, t), g = air ? { kind: 'catch', o: air } : !c && q.mess <= t && works(p) && q.t > t - 1 ? game.target(pid, q.px, q.py, t) : null, st = c ? (game.full(c) ? 'h' : 'w') : q.mess > t ? 'm' : q.want ? 't' : g ? DO[g.kind] : '', lean = c ? Math.min(9, Math.round((c.lean || 0) * 9)) : q.mess > t ? Math.min(9, Math.ceil((q.mess - t) * 3)) : 0;
  // (How to toss is on their phone while a friend is near enough, until they've done it twice.)
  if (c && game.canToss(pid, t)) p.toss = t + 1.5;
  const text = `${tellPack({ phase: mode, pts: Math.round(game.score[s]), cuts: q.out, bad: q.wore, place: mode === 'over' ? (w < 0 ? 3 : w === s ? 1 : 2) : 0, of: Math.round(game.score[1 - s]), color: TEAM[s].c })}|${st}|${lean}|${c ? KIND.indexOf(c.kind) : g && (g.kind === 'take' || air) ? KIND.indexOf(g.o.kind) : ''}|${SIDES[s]}|${game.final ? 1 : 0}|${no}|${mode === 'count' && count > 3 ? (p.ok ? toRead().map(nameOf).join(', ') || 'go' : '?') : ''}|${mode === 'count' && !p.ok && inNow().length > 1 && toRead().length === 1 ? 1 : ''}|${c && q.passes < 2 && t < p.toss ? 1 : ''}`; if ((text === p.told && !again) || (!again && !p.straight && now() - p.toldAt < 280)) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif', dark = (c) => (c === TEAM[0].c ? '#fff' : '#102231');
function text(x, y, s, px, color, a = 1) { fx.save(); fx.globalAlpha = a; fx.font = `800 ${px}px ${FONT}`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.lineJoin = 'round'; fx.lineWidth = px * .26; y = Math.max(y, H * .14 + px * .75); const w = fx.measureText(s).width / 2 + px * .3; x = Math.max(w, Math.min(W - w, x)); fx.strokeStyle = dark(color); fx.strokeText(s, x, y); fx.fillStyle = color; fx.fillText(s, x, y); fx.restore(); }
// A cake that stands still is drawn once and then only copied.
function calm(c, X, Y, z = 1) { const k = `${c.kind}${c.look}`, s = .26; if (!still[k]) { const q = document.createElement('canvas'), y = q.getContext('2d'); q.width = q.height = Math.ceil(s * H); y.scale(H, H); y.translate(s / 2, s * .85); art.cake(y, c.kind, c.look); still[k] = q; } fx.drawImage(still[k], X - s / 2 * z, Y - s * .85 * z, s * z, s * z); }
const dist = (c, q) => Math.hypot(c.x - q.px, c.y - q.py);
const inUnits = (f) => { fx.save(); fx.scale(H, H); f(); fx.restore(); };
const tallOf = () => (mode === 'warm' ? .115 : game.list().length > 12 ? .12 : .14);
// Everybody who plays is their own bobblehead. The computer's waiters are from the cast.
const body = (x, pid, X, Y, h, o) => { const s = (game.people[pid] || {}).side || 0; if (P[pid]) bobs.draw(x, pid, X, Y, h, { ...o, shirt: TEAM[s].c }); else folk.waiter(x, X, Y, h, { ...o, team: s, n: +pid.slice(4) || 0 }); };
function waiter(pid, t) {
  const q = game.people[pid], p = P[pid], T = TEAM[q.side], tall = tallOf(), h = tall * H, k = h / 200, X = q.x * H, Y = q.y * H, mess = q.mess > t, c = q.hold, v = Math.hypot(q.vx, q.vy), dir = Math.abs(q.vx) > .05 ? Math.sign(q.vx) : 0; if (p && !here(p) && mode === 'play') return;
  inUnits(() => { fx.globalAlpha = .9; fx.strokeStyle = T.c; fx.lineWidth = .006; fx.fillStyle = 'rgba(16,34,49,.28)'; fx.beginPath(); fx.ellipse(q.x, q.y + .002, .042, .015, 0, 0, 7); fx.fill(); fx.stroke(); });
  const pose = c ? 'lift' : mode === 'rest' ? 'stand' : mess ? 'sulk' : v > .08 ? 'walk' : 'stand'; body(fx, pid, X, Y, h, { t, pose, dir, vx: q.vx * 3, speed: c ? Math.min(1.2, v * 4) : Math.min(2, v * 3) });
  if (mess) { art.cream(fx, X, Y - 118 * k, 50 * k, Math.min(1, (q.mess - t) / R.mess), t); }
  text(X, Y + H * .026, nameOf(pid), H * .021, '#FFFFFF', p ? 1 : .72);
}
function carried(c, t) {
  const tall = tallOf(), y = c.y - 205 / 200 * tall, z = mode === 'warm' ? .85 : 1, near = c.lean || 0; inUnits(() => { fx.translate(c.x, y); fx.scale(z, z); art.cake(fx, c.kind, c.look, c.lx, c.ly); });
  if (near > .55) text(c.x * H, (y - c.def.tall * z - .045) * H, near > .8 ? '!!' : '!', H * (.045 + .02 * near), '#FFCF3F', .7 + .3 * Math.sin(t * 24)); if (!game.full(c)) text(c.x * H, (y - c.def.tall - .035) * H, 'Needs two!', H * .03, '#FFFFFF', .75 + .25 * Math.sin(t * 7));
}
// A cake on its way to a friend: up, once around, and down.
function flying(c) { const f = c.air, up = 205 / 200 * tallOf() * (1 - .25 * f.k) + Math.sin(f.k * Math.PI) * .17, m = c.def.tall / 2; inUnits(() => { fx.fillStyle = 'rgba(16,34,49,.28)'; fx.beginPath(); fx.ellipse(c.x, c.y, .035, .012, 0, 0, 7); fx.fill(); fx.translate(c.x, Math.max(.17 + c.def.tall, c.y - up) - m); fx.rotate((f.x < f.x0 ? -1 : 1) * f.k * Math.PI * 2); fx.translate(0, m); art.cake(fx, c.kind, c.look); }); }
function paint(t) {
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); if (mode === 'over' || !game.area) return; const sh = t - shake, A = game.area; if (sh < .25) fx.translate(Math.sin(sh * 80) * H * .005 * (1 - sh / .25), 0);
  const warm = mode === 'warm', calls = [0, 1].map((s) => game.cakes.some((c) => c.by.length && game.people[c.by[0]].side === s && P[c.by[0]])); if (!warm) inUnits(() => { art.chandelier(fx, A.x0 + .15, .205, .05, t); art.chandelier(fx, A.x1 - .15, .205, .05, t + 2); });
  inUnits(() => {
    for (const s of warm ? [0] : [0, 1]) { art.cart(fx, A.cart[s].x, A.cart[s].y, A.slots[s], warm ? { c: '#4E7896' } : TEAM[s]); if (!warm) art.stand(fx, A.stand[s].x, A.stand[s].y, TEAM[s]); } if (game.royal) art.stand(fx, A.royal.x, A.royal.y, { c: '#A684D8', d: '#6B45AE' });
    for (const c of game.cakes) if (!c.by.length && !c.air && (c.keep || !c.floor)) { const k = Math.min(1, (t - c.born) * 4); calm(c, c.x, c.y, (k < 1 ? 1 - (1 - k) ** 3 : 1) * (1 + .03 * Math.max(0, Math.sin(t * 2.2 + c.id)))); } for (const q of game.puddles) art.puddle(fx, q, (t - q.t) / R.dry);
  });
  // From the back to the front.
  const L = []; for (const g of game.guests) L.push([g.y, () => inUnits(() => folk.couple(fx, g, t, g.flung && t - g.flung < 1.1))]); for (const s of warm ? [0] : [0, 1]) L.push([A.table[s].y + .03, () => inUnits(() => art.table(fx, A.table[s].x, A.table[s].y, warm ? { c: '#1B3247', ink: '#fff' } : TEAM[s], warm ? 'Table' : SIDES[s], warm ? [] : game.served[s], t, warm ? calls[0] || calls[1] : calls[s]))]);
  for (const pid of game.list()) L.push([game.people[pid].y, () => waiter(pid, t)]); for (const c of game.cakes) if (c.by.length) L.push([c.y + .001, () => carried(c, t)]); else if (c.air) L.push([9, () => flying(c)]); else if (c.floor && !c.keep) L.push([c.y, () => inUnits(() => calm(c, c.x, c.y))]); L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
  if (game.dark && mode !== 'count') night(t);
  // Where a cake comes down: the ring closes until it's there.
  for (const { air: f } of game.cakes) if (f) inUnits(() => { fx.globalAlpha = .9; for (const [w, c] of [[.012, '#fff'], [.007, TEAM[f.side].c]]) { fx.lineWidth = w; fx.strokeStyle = c; fx.beginPath(); fx.ellipse(f.x, f.y, .05 + .09 * (1 - f.k), (.05 + .09 * (1 - f.k)) * .4, 0, 0, 7); fx.stroke(); } });
  for (const r of [...rings]) { const k = (t - r.t) / .4; if (k > 1) { rings.splice(rings.indexOf(r), 1); continue; } fx.save(); fx.globalAlpha = 1 - k; fx.strokeStyle = r.c; fx.lineWidth = H * .007 * (1 - k); fx.beginPath(); fx.arc(r.x * H, r.y * H, H * (.02 + .05 * k), 0, 7); fx.stroke(); fx.restore(); }
  // Somebody who hasn't served anything yet sees which cake is theirs. (The table has an arrow of its own while they carry.)
  if (mode === 'play' || warm) for (const s of warm ? [0] : [0, 1]) { const Q = inNow().map((p) => game.people[p]).filter((q) => q && q.on && (warm || q.side === s) && !q.out && !q.hold && !(q.mess > t)); if (!Q.length) continue; const c = game.cakes.filter((c) => !c.by.length && !c.air && !c.def.two && (warm || (c.side === s && !c.floor))).sort((a, b) => dist(a, Q[0]) - dist(b, Q[0]))[0]; if (c) inUnits(() => art.arrow(fx, c.x, c.y - c.def.tall - .075 + Math.sin(t * 6) * .012, warm ? '#1B3247' : TEAM[s].c)); }
  for (const pid of inNow()) cursor(pid, t);
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } const r = b.r * H * (1 - k / b.l); fx.fillStyle = b.c; fx.beginPath(); fx.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .8 * k * k) * H, r, 0, 7); fx.fill(); }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.3) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.3) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.3 - k) * 3)); }
}
// Lights out: everybody carries a candle, the carts and tables have one, and the dancers don't. Every now and then the chandeliers come back for a moment, gently.
let dusk = null, lamp = null;
function night(t) {
  const q = (t - began) % 11, soft = (k) => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); }, light = Math.max(1 - soft((t - began) / 1.6), soft((q - 8) / .7) * (1 - soft((q - 10.2) / .8))), A = game.area, w = Math.ceil(W / 4), h = Math.ceil(H / 4); if (!dusk) { dusk = document.createElement('canvas'); lamp = art.glow(); } if (dusk.width !== w || dusk.height !== h) { dusk.width = w; dusk.height = h; }
  const x = dusk.getContext('2d'), hole = (X, Y, a, b = a) => x.drawImage(lamp, (X - a) * h, (Y - b) * h, a * 2 * h, b * 2 * h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.fillStyle = '#07131F'; x.globalAlpha = .9 * (1 - light * .85); x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; const flick = (i) => 1 + .03 * Math.sin(t * 9 + i * 2);
  game.list().forEach((pid, i) => { const p = game.people[pid], r = (p.hold ? .16 : .12) * flick(i); hole(p.x, p.y - (p.hold ? .13 : .07), r, r * (p.hold ? 1.35 : 1.1)); }); for (const c of game.cakes) if (c.air) hole(c.x, c.y - .2, .15); for (const s of [0, 1]) { hole(A.cart[s].x, A.cart[s].y - .03, .06 + A.slots[s] * .055, .13); hole(A.stand[s].x, A.stand[s].y - .06, .13); hole(A.table[s].x, A.table[s].y - .04, .19, .2); } for (const pid of inNow()) { const p = game.people[pid]; if (p && p.on && works(P[pid])) hole(p.px, p.py, .075); }
  fx.drawImage(dusk, 0, 0, W, H);
}
// Where somebody points, and what a tap would do there.
const VERB = { catch: 'Hold!', take: 'Hold', wobble: 'Tap!', steady: 'Tap', wipe: 'Tap', fling: 'Tap' };
function cursor(pid, t) {
  const p = P[pid], q = game.people[pid]; if (!p || !q || !q.on || !works(p)) return; const T = TEAM[q.side], m = .02, X = Math.max(m, Math.min(W / H - m, q.px)) * H, Y = Math.max(m, Math.min(1 - m, q.py)) * H, g = q.hold || q.mess > t ? null : game.coming(pid, t) ? { kind: 'catch' } : game.target(pid, q.px, q.py, t), r = H * (g ? .024 : .015) * (q.grip ? .8 : 1); fx.save(); fx.globalAlpha = q.hold ? .55 : 1; fx.lineWidth = H * .0095; fx.strokeStyle = '#fff'; fx.beginPath(); fx.arc(X, Y, r, 0, 7); fx.stroke(); fx.lineWidth = H * .0055; fx.strokeStyle = T.c; fx.stroke(); fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(X, Y, H * .0035, 0, 7); fx.fill(); fx.restore(); if (g && game.phase !== 'rest') text(X, Y - H * .043, VERB[g.kind], H * .025, '#FFFFFF');
}
// Where to point while lining up: the middle of the whole screen.
// Where to point while phones find out how somebody aims (../pointer/setup.js).
const targets = makeSpots({ ink: '#102231' }), aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: TEAM[P[id].side || 0].c })), { middle: mode !== 'count' });
/* ---------- the run of a game ---------- */
let was = 0;
function loop() {
  const t = sec(), dt = Math.min(.05, t - was); was = t; bots.step(t, dt); game.step(t);
  if (mode === 'count') { if (from - t > 3.2 && inNow().some((p) => P[p].ok) && !toRead().length) from = t + 3.2; const k = Math.ceil(from - t); if (k !== count) { count = k; $('card').classList.toggle('on', k > 3); $('aim').classList.toggle('on', k <= 3 && k > 0); if (k > 0 && k <= 3) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else if (k <= 0) begin(t); } }
  const left = game.remain(t), sh = Math.ceil(mode === 'play' ? left : mode === 'warm' ? (until ? Math.max(0, until - t) : R.try) : mode === 'count' ? game.secs : 0), s = mode === 'over' ? '' : `${Math.floor(sh / 60)}:${String(sh % 60).padStart(2, '0')}`; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= 10); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); } for (const i of [0, 1]) { const v = Math.round(game.score[i]).toLocaleString('en-US'), b = $(`s${i}`).querySelector('b'); if (b.textContent !== v) b.textContent = v; }
  paint(t); aimHere(); if (now() - chipsAt > 150) chips(); inNow().forEach((p) => tellOne(p, now() - P[p].toldAt > 400)); requestAnimationFrame(loop);
}
let chipsAt = 0, chipsWere = '', ready1 = false, until = 0;
// Who still has to say that they've read the card. Nobody waits for a phone that's gone.
const toRead = () => inNow().filter((p) => works(P[p]) && !P[p].ok);
function chips() {
  chipsAt = now(); if (['warm', 'play'].includes(mode)) even(); const L = inNow(), n = L.filter((p) => works(P[p])).length;
  const off = mode === 'warm' ? L.filter((p) => !works(P[p])) : mode === 'count' ? toRead() : [], html = (mode === 'warm' ? (off.length || !L.length ? '<b>Point where your phone says, then tap.</b>' : '<b>Everybody can carry.</b> We start when the clock runs out.') : WAIT) + (off.length ? ` Waiting for ${off.length > 3 ? `${off.length} more` : off.map((p) => esc(nameOf(p))).join(', ')}` : '');
  if (html !== chipsWere) { chipsWere = html; $(mode === 'warm' ? 'wait' : 'reading').innerHTML = html; }
  // The practice ends by itself, some time after the last phone is lined up.
  if (mode === 'warm' && n && L.every((p) => !works(P[p]) || P[p].skip)) { ready1 = true; start(); return; }
  if (mode === 'warm' && n && !off.length) { if (!until) until = sec() + R.try; else if (sec() > until) { ready1 = true; start(); return; } } else until = 0;
  ready1 = n > 0; const on = `Round ${no + 1} of ${ROUNDS.length}`; family.step(mode === 'warm' ? { go: n ? 'Skip practice' : '', now: 'Practice', why: 'Somebody has to line up their phone first' } : mode === 'count' && count > 3 ? { go: 'Start the round', now: on } : { now: on });
}
// Next, from the dock, the command center or the host's phone.
function next() { if (mode === 'warm') start(); else if (mode === 'count' && count > 3) from = Math.min(from, sec() + 3); }
function show() { document.body.dataset.mode = mode; document.body.classList.toggle('final', mode === 'play' && game.final); document.body.classList.toggle('between', mode === 'count' && no > 0); $('title').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; }
function start() { if (mode !== 'warm' || !ready1) return; snd.start(); family.begin(); inNow().forEach((p) => { Object.assign(P[p], { all: 0, lost: 0 }); }); no = 0; game.clear(); ready(); }
// What to know first, and before the next rounds what's new in them. It goes on when everybody has tapped I'm ready, or after R.read seconds. Then the countdown, and everybody points at the number.
function ready() {
  mode = 'count'; count = 99; from = sec() + R.read; inNow().forEach((p) => { P[p].ok = false; }); even(); show(); build(); $('which').textContent = `Round ${no + 1}`; $('head').textContent = ROUND[no]; $('twist').hidden = !no; $('guide').hidden = !!no; $('card').classList.add('on'); const at = no, how = { sec, live: () => mode === 'count' && no === at };
  if (no) { $('news2').innerHTML = NEWS[no]; const of = (s, i) => inNow().concat(game.list().filter((p) => !P[p])).filter((p) => (game.people[p] || {}).side === s)[i]; scene($('twist').querySelector('canvas'), no, { ...how, body: (x, s, X, Y, h, o, i = 0) => { const p = of(s, i), a = [X, Y, h, o]; if (p) body(x, p, ...a); } }); } else $('guide').querySelectorAll('canvas').forEach((c, i) => lesson(c, i, how));
  snd.band(.5, 'bingo'); snd.play('open'); inNow().forEach((p) => tellOne(p));
}
function begin(t) { mode = 'play'; began = t; $('count').classList.remove('on'); $('card').classList.remove('on'); show(); game.go(t); snd.band(1, 'bingo'); snd.play('start'); inNow().forEach((p) => tellOne(p)); }
const num = (v) => Math.round(v).toLocaleString('en-US');
function endRound() {
  mode = 'rest'; show(); snd.play('hit'); note('Time!', 1300); snd.band(0); inNow().forEach((p) => tellOne(p)); if (no + 1 === ROUNDS.length) { later(finish, 1500); return; }
  later(() => { if (mode !== 'rest') return; const w = game.winner(), n = ROUNDS.length - no - 1; $('sum').className = w < 0 ? '' : `t${w}`; $('sum').innerHTML = `<h1>${w < 0 ? 'Dead even!' : `${SIDES[w]} leads!`}</h1><p>${w < 0 ? `${num(game.score[0])} each.` : `${num(game.score[w])} to ${num(game.score[1 - w])}.`} ${n === 1 ? 'One more round' : `${n} more rounds`}.</p>`; $('sum').hidden = false; snd.play('fanfare'); later(() => { $('sum').hidden = true; if (mode === 'rest') { no++; ready(); } }, 4200); }, 1500);
}
function lobby() { mode = 'warm'; no = 0; show(); game.list().filter((p) => game.people[p].bot).forEach((p) => { game.drop(p); bots.forget(p); }); snd.band(.5, 'bingo'); build(); }
function finish() {
  mode = 'over'; const w = game.winner(), L = game.list(); snd.play('fanfare'); snd.band(.5, 'party'); document.body.dataset.won = w; $('result').className = w < 0 ? '' : `t${w}`; $('eHead').textContent = w < 0 ? 'Dead even!' : `${SIDES[w]} wins it all!`; $('eSub').textContent = w < 0 ? `${num(game.score[0])} each.` : `${num(game.score[w])} to ${num(game.score[1 - w])}.`;
  const order = [...L].sort((a, b) => (w >= 0 ? (game.people[b].side === w) - (game.people[a].side === w) : 0) || game.people[a].side - game.people[b].side); $('crowd').className = L.length > 9 ? 'many lots' : L.length > 7 ? 'many' : ''; $('crowd').innerHTML = order.map((pid) => `<figure data-p="${esc(pid)}" class="${game.people[pid].side === w || w < 0 ? '' : 'lost'}"><figcaption>${esc(nameOf(pid))}</figcaption></figure>`).join(''); $('crowd').querySelectorAll('figure').forEach((e) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; e.prepend(c); cheer(c, e.dataset.p, w); });
  const best = (f) => { const a = L.map((p) => [f(game.people[p]), p]).sort((x, y) => y[0] - x[0] || (P[y[1]] ? 1 : 0) - (P[x[1]] ? 1 : 0))[0]; return a && a[0] > 0 ? a : null; }, M = [['Best waiter', best((p) => p.pts), (v) => `${num(v)} points`], ['Biggest troublemaker', best((p) => p.spills), (v) => `${v} ${v === 1 ? 'cake' : 'cakes'} tipped`], ['Best friend', best((p) => p.saves + p.passes), (v) => `helped ${v === 1 ? 'once' : `${v} times`}`], ['Most cake in the face', best((p) => p.wore), (v) => `${v} ${v === 1 ? 'time' : 'times'}`]];
  $('medals').innerHTML = M.filter((m) => m[1]).map(([a, [v, pid], f]) => `<div style="--c:${colorOf(pid)}"><small>${a}</small><b>${esc(nameOf(pid))}</b><i>${f(v)}</i></div>`).join('');
  inNow().forEach((p) => tellOne(p)); show();
  // The points go to the family's leaderboard as soon as there's a winner.
  family.over([0, 1].map((s) => ({ name: SIDES[s], score: game.score[s], people: Object.keys(game.people).filter((p) => P[p] && game.people[p].side === s) })));
}
function cheer(c, pid, w) { const x = c.getContext('2d'), s = (game.people[pid] || {}).side || 0, won = w < 0 || s === w, go = () => { if (!c.isConnected || mode !== 'over') return; const t = sec(), h = won ? 300 : 260; x.clearRect(0, 0, 320, 400); body(x, pid, 160, 380, h, { t, pose: won ? 'cheer' : 'sulk', speed: 0 }); if (!won) art.cream(x, 160, 380 - .59 * h, h * .25, 1, t); requestAnimationFrame(go); }; go(); }

$('guide').innerHTML = STEPS.map((h) => `<li><canvas></canvas><p>${h}</p></li>`).join('');
addEventListener('resize', size); show(); size(); snd.band(.5, 'bingo'); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
const names = {}; function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av || initial(r.name); if (had) return; if (now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); chipsWere = ''; }
family.ready.then(() => { if (mode === 'warm') build(); link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => { chipsWere = ''; });
  setInterval(() => { if (!['warm', 'over'].includes(mode)) return; Object.keys(P).forEach((p) => { if (now() - P[p].heard > 120e3) out(p); }); }, 10e3); }, () => {});
if (rehearsal) window.POISE = { game, bots, P, get mode() { return mode; }, get round() { return no; }, next, now: sec };
