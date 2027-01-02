// The big screen of Poise: who's in which crew, the ballroom, everybody's waiter, the scores. The rules are in rules.js, the computer's waiters in bots.js, the drawings in art.js.
/* global POISE_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { HALF } from '../pointer/fit.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeSpots } from '../pointer/spots.js';
import { makeStill } from '../pointer/still.js';
import { unpack, makeClock, tellPack } from '../pointer/wire.js';
import { makeBall, R, SIDES, CAKES, ROUNDS } from './rules.js';
import { makeBots, NAMES } from './bots.js';
import * as art from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.4), now = () => performance.now(), pausing = makeStill({ game: 'poise', room: () => roomCode(), playing: () => !['warm', 'over'].includes(mode) }), sec = pausing.sec, { TEAM } = art;
let no = 0, began = 0, mode = 'warm', from = 0, count = 0, seen = false;
const P = {}, front = $('stage'), back = $('back'), fx = front.getContext('2d'), bx = back.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: { version: POISE_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake();

/* ---------- the room ---------- */
let W = 0, H = 0;
const where = () => { const w = W / H; if (mode !== 'warm') return { x0: .05, x1: w - .05, y0: .34, y1: .93 }; const c = $('join').getBoundingClientRect(), right = c.left > innerWidth * .4 ? c.left / innerHeight - .03 : w - .05; return { x0: .06, x1: right, y0: .73, y1: .875, warm: true }; };
// The further back somebody sits, the further the same small turn of a hand goes on the big screen, so a cake is that much easier to reach for them. 1 = a hand in the middle of a room, at a wide screen.
const wider = (p) => (W / H / 2 / (p.wide || HALF)) / (16 / 9 / 2 / HALF);
function build() { game.build(where(), sec(), 1, mode === 'warm' ? {} : ROUNDS[no], no > 0); bits.length = words.length = 0; paintBack(); if (mode === 'warm') game.go(sec(), 'warm'); }
function paintBack() { Object.keys(still).forEach((k) => delete still[k]); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(art.ballroom(W, H, game.area), 0, 0); }
// Another size in the middle of a round: the floor stays as it is, only the picture is made again.
function size() { const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [front, back].forEach((c) => { c.width = W; c.height = H; }); if (mode === 'warm' || mode === 'count') build(); else if (game.area) paintBack(); }

/* ---------- what happens ---------- */
const bits = [], words = [], still = {}; let shake = -9, noteT = 0;
const nameOf = (pid) => (P[pid] ? P[pid].name : (bots.names[pid] || '')), colorOf = (pid) => TEAM[(game.people[pid] || {}).side || 0].c;
const note = (s, long) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), long || 2400); };
const say = (x, y, text, color, big = 1) => { words.push({ x, y, text, color, big, t: sec() }); if (words.length > 24) words.shift(); };
const crumbs = (x, y, n, c, v = .7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - .25, r: .004 + Math.random() * .01, c: c[i % c.length], a: Math.random() * 6, t: sec(), l: .4 + Math.random() * .6 }); } if (bits.length > 320) bits.splice(0, bits.length - 320); };
// What somebody did to somebody, in a line under the scores. People come before the computer.
let newsAt = -9, newsBig = 0; function news(html, big) { const t = sec(); if (mode !== 'play' || (t - newsAt < 1.6 && big <= newsBig)) return; newsAt = t; newsBig = big; const n = $('news'); n.innerHTML = html; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); }
const who = (pid) => `<b style="--c:${colorOf(pid)}">${esc(nameOf(pid))}</b>`, all = (L) => L.map(who).join(' and ');
function emit(e) {
  const c = e.pid ? colorOf(e.pid) : '#fff', mine = e.pid && P[e.pid], t = sec();
  if (e.type === 'take') { snd.take(); if (e.both) say(e.c.x, e.c.y - .36, 'Together!', c, 1.2); }
  if (e.type === 'wobble') { snd.wobble(mine ? 1 : .4); crumbs(e.x, e.y - .2, 4, ['#fff', c], .35); ring(e.x, e.y - .17, c); }
  if (e.type === 'steady') { snd.steady(mine ? 1 : .4); ring(e.x, e.y - .17, '#fff'); if (mine) say(e.x, e.y - .33, 'Steady', c, .8); }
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
// The smaller crew gets the next one. In a round the computer fills both up to the same number, at least three.
const people = (s) => inNow().filter((p) => P[p].side === s && (game.people[p] || {}).on);
function even() {
  for (const pid of inNow()) { const p = P[pid]; if (p.side === undefined) { const n = [0, 1].map((s) => inNow().filter((q) => P[q].side === s).length); p.side = n[0] <= n[1] ? 0 : 1; net.update(`players/${pid}`, { team: String(p.side) }).catch(() => {}); } const q = game.people[pid], ok = works(p); if (ok) { if (!q || !q.on || q.side !== p.side) game.join(pid, p.side); } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000)) game.away(pid); }
  const n = [0, 1].map((s) => people(s).length), most = mode === 'warm' ? 0 : Math.max(R.min, ...n); for (const s of [0, 1]) { const have = game.list(s).filter((p) => game.people[p].bot), need = most - n[s]; for (let i = have.length; i < need; i++) { let k = 0; while (game.people[`bot${s}${k}`]) k++; const pid = `bot${s}${k}`; bots.names[pid] = NAMES[s][k % 6]; tag({ [pid]: { name: bots.names[pid], av: bots.names[pid][0] } }); game.join(pid, s, true); } have.slice(Math.max(0, need)).forEach((p) => { game.drop(p); bots.forget(p); }); }
}
function move(pid) { const p = P[pid]; if (!p || mode !== 'warm') return; p.side = 1 - p.side; net.update(`players/${pid}`, { team: String(p.side) }).catch(() => {}); game.drop(pid); even(); snd.play('touch'); }
$('mix').onclick = () => { const L = inNow().map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]); L.forEach(([, pid], i) => { if (P[pid].side !== i % 2) move(pid); }); };
$('chips').onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) move(b.dataset.p); };

/* ---------- the hands ---------- */
const ours = (p, x, y) => { const w = W / H / 2; return [w + x / HALF * w, .5 + y / HALF * w]; };
// A message is what every pointer game sends (wire.js), with two signs in front: + a thumb is down or - it isn't, and how often it went down so far.
function hear(pid, text, straight) {
  const s0 = String(text), grip = s0[0] === '+', taps = parseInt(s0[1], 36), u = unpack(s0.slice(2)); if (!u || !/^[+-][0-9a-z]/.test(s0)) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; p.rtt = u.rtt; if (u.wide) { p.wide = u.wide; p.off = u.miss; } if (game.people[pid]) game.people[pid].far = wider(p); if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05; if (!p.name) return; let any = false;
  for (const s of u.list) {
    if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const at = Math.min(t, p.clock.at(s.t)) / 1000; [p.x, p.y] = ours(p, s.x, s.y); if (u.how !== 'p' && u.how !== 'f') continue; any = true;
    if (u.how === 'p' && mode === 'count' && count > 0 && count < 3) { const k = (p.wide || HALF) / HALF; p.wob.push(s.x * k, s.y * k); if (p.wob.length > 120) wobble(p); } else if (p.wob.length) wobble(p);
    game.hand(pid, p.x, p.y, at, grip, taps);
  }
  // Nothing new to say where: a finger that lies still, or a thumb that just came down or went up. A phone whose sensor fell silent repeats itself, and that mustn't keep a cake in the air.
  const press = (grip ? '+' : '-') + taps; if (!any && (u.how === 'f' || (u.how === 'p' && press !== p.press))) game.hand(pid, p.x, p.y, sec(), grip, taps); p.press = press;
}
function wobble(p) { const L = p.wob; p.wob = []; if (L.length < 60) return; const n = L.length / 2, m = [0, 0]; L.forEach((v, i) => { m[i % 2] += v / n; }); p.sway.push(Math.sqrt(L.reduce((s, v, i) => s + (v - m[i % 2]) ** 2, 0) / n)); }
function fresh(pid) { return { pid, name: '', no: 0, x: -1, y: -1, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, wob: [], sway: [], told: '', toldAt: 0 }; }
let link = null; const here = (p) => now() - p.heard < 4000, works = (p) => here(p) && ['p', 'f'].includes(p.how);
const KIND = Object.keys(CAKES), DO = { take: 't', wobble: 'b', steady: 's', wipe: 'c', fling: 'g' };
// To a phone: the usual line (wire.js: here their crew's points, what they served, how often they wore cake, 1 = won and 2 = lost, and the others' points), and then what's in their hands or in front of them, how far it leans (0 to 9), and which cake.
function tellOne(pid, again) {
  const p = P[pid], q = game.people[pid]; if (p && link && p.name && !q && here(p) && now() - p.toldAt > 1500) { p.toldAt = now(); link.tell(pid, tellPack({ phase: mode, pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: TEAM[p.side || 0].c })); } // somebody who's still setting their aim hears that the big screen is there
  if (!p || !link || !p.name || !q) return; const t = sec(), c = q.hold, s = q.side, w = game.winner(), g = !c && q.mess <= t && works(p) && q.t > t - 1 ? game.target(pid, q.px, q.py, t) : null, st = c ? (game.full(c) ? 'h' : 'w') : q.mess > t ? 'm' : q.want ? 't' : g ? DO[g.kind] : '', lean = c ? Math.min(9, Math.round((c.lean || 0) * 9)) : q.mess > t ? Math.min(9, Math.ceil((q.mess - t) * 3)) : 0;
  const text = `${tellPack({ phase: mode, pts: Math.round(game.score[s]), cuts: q.out, bad: q.wore, place: mode === 'over' ? (w < 0 ? 3 : w === s ? 1 : 2) : 0, of: Math.round(game.score[1 - s]), color: TEAM[s].c })}|${st}|${lean}|${c ? KIND.indexOf(c.kind) : g && g.kind === 'take' ? KIND.indexOf(g.o.kind) : ''}|${SIDES[s]}|${game.final ? 1 : 0}`; if ((text === p.told && !again) || (!again && !p.straight && now() - p.toldAt < 280)) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif', dark = (c) => (c === TEAM[0].c ? '#fff' : '#102231');
function text(x, y, s, px, color, a = 1) { fx.save(); fx.globalAlpha = a; fx.font = `800 ${px}px ${FONT}`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.lineJoin = 'round'; fx.lineWidth = px * .26; const w = fx.measureText(s).width / 2 + px * .3; x = Math.max(w, Math.min(W - w, x)); fx.strokeStyle = dark(color); fx.strokeText(s, x, y); fx.fillStyle = color; fx.fillText(s, x, y); fx.restore(); }
// A cake that stands still is drawn once and then only copied.
function calm(c, X, Y, z = 1) { const k = `${c.kind}${c.look}`, s = .26; if (!still[k]) { const q = document.createElement('canvas'), y = q.getContext('2d'); q.width = q.height = Math.ceil(s * H); y.scale(H, H); y.translate(s / 2, s * .85); art.cake(y, c.kind, c.look); still[k] = q; } fx.drawImage(still[k], X - s / 2 * z, Y - s * .85 * z, s * z, s * z); }
const inUnits = (f) => { fx.save(); fx.scale(H, H); f(); fx.restore(); };
const tallOf = () => (mode === 'warm' ? .115 : game.list().length > 12 ? .12 : .14);
function waiter(pid, t) {
  const q = game.people[pid], p = P[pid], T = TEAM[q.side], tall = tallOf(), h = tall * H, k = h / 200, X = q.x * H, Y = q.y * H, mess = q.mess > t, c = q.hold, v = Math.hypot(q.vx, q.vy), dir = Math.abs(q.vx) > .05 ? Math.sign(q.vx) : 0; if (p && !here(p) && mode === 'play') return;
  inUnits(() => { fx.globalAlpha = .9; fx.strokeStyle = T.c; fx.lineWidth = .006; fx.fillStyle = 'rgba(16,34,49,.28)'; fx.beginPath(); fx.ellipse(q.x, q.y + .002, .042, .015, 0, 0, 7); fx.fill(); fx.stroke(); });
  const pose = c ? 'lift' : mode === 'rest' ? 'stand' : mess ? 'sulk' : v > .08 ? 'walk' : 'stand'; bobs.draw(fx, pid, X, Y, h, { t, pose, shirt: T.c, dir, vx: q.vx * 3, speed: c ? Math.min(1.2, v * 4) : Math.min(2, v * 3) });
  if (mess) { art.cream(fx, X, Y - 118 * k, 50 * k, Math.min(1, (q.mess - t) / R.mess), t); }
  text(X, Y + H * .026, nameOf(pid), H * .021, '#FFFFFF', p ? 1 : .72);
}
function carried(c, t) {
  const tall = tallOf(), y = c.y - 205 / 200 * tall, z = mode === 'warm' ? .85 : 1, near = c.lean || 0; inUnits(() => { fx.translate(c.x, y); fx.scale(z, z); art.cake(fx, c.kind, c.look, c.lx, c.ly); });
  if (near > .55) text(c.x * H, (y - c.def.tall * z - .045) * H, near > .8 ? '!!' : '!', H * (.045 + .02 * near), '#FFCF3F', .7 + .3 * Math.sin(t * 24)); if (!game.full(c)) text(c.x * H, (y - c.def.tall - .035) * H, 'Needs two!', H * .03, '#FFFFFF', .75 + .25 * Math.sin(t * 7));
}
function paint(t) {
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); if (mode === 'over' || !game.area) return; const sh = t - shake, A = game.area; if (sh < .25) fx.translate(Math.sin(sh * 80) * H * .005 * (1 - sh / .25), 0);
  const warm = mode === 'warm', calls = [0, 1].map((s) => game.cakes.some((c) => c.by.length && game.people[c.by[0]].side === s && P[c.by[0]])); if (!warm) inUnits(() => { art.chandelier(fx, A.x0 + .15, .1, .062, t); art.chandelier(fx, A.x1 - .15, .1, .062, t + 2); });
  inUnits(() => {
    for (const s of warm ? [0] : [0, 1]) { art.cart(fx, A.cart[s].x, A.cart[s].y, A.slots[s], warm ? { c: '#4E7896' } : TEAM[s]); if (!warm) art.stand(fx, A.stand[s].x, A.stand[s].y, TEAM[s]); } if (game.royal) art.stand(fx, A.royal.x, A.royal.y, { c: '#A684D8', d: '#6B45AE' });
    for (const c of game.cakes) if (!c.by.length && (c.keep || !c.floor)) { const k = Math.min(1, (t - c.born) * 4); calm(c, c.x, c.y, (k < 1 ? 1 - (1 - k) ** 3 : 1) * (1 + .03 * Math.max(0, Math.sin(t * 2.2 + c.id)))); } for (const q of game.puddles) art.puddle(fx, q, (t - q.t) / R.dry);
  });
  // From the back to the front.
  const L = []; for (const g of game.guests) L.push([g.y, () => inUnits(() => art.couple(fx, g, t, g.flung && t - g.flung < 1.1))]); for (const s of warm ? [0] : [0, 1]) L.push([A.table[s].y + .03, () => inUnits(() => art.table(fx, A.table[s].x, A.table[s].y, warm ? { c: '#1B3247', ink: '#fff' } : TEAM[s], warm ? 'Table' : SIDES[s], warm ? [] : game.served[s], t, warm ? calls[0] || calls[1] : calls[s]))]);
  for (const pid of game.list()) L.push([game.people[pid].y, () => waiter(pid, t)]); for (const c of game.cakes) if (c.by.length) L.push([c.y + .001, () => carried(c, t)]); else if (c.floor && !c.keep) L.push([c.y, () => inUnits(() => calm(c, c.x, c.y))]); L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
  if (game.dark && mode !== 'count') night(t);
  for (const r of [...rings]) { const k = (t - r.t) / .4; if (k > 1) { rings.splice(rings.indexOf(r), 1); continue; } fx.save(); fx.globalAlpha = 1 - k; fx.strokeStyle = r.c; fx.lineWidth = H * .007 * (1 - k); fx.beginPath(); fx.arc(r.x * H, r.y * H, H * (.02 + .05 * k), 0, 7); fx.stroke(); fx.restore(); }
  for (const pid of inNow()) cursor(pid, t);
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } const r = b.r * H * (1 - k / b.l); fx.fillStyle = b.c; fx.beginPath(); fx.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .8 * k * k) * H, r, 0, 7); fx.fill(); }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.3) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.3) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.3 - k) * 3)); }
}
// Lights out: everybody carries a candle, the carts and tables have one, and the dancers don't. Every now and then the chandeliers come back for a moment, gently.
let dusk = null, lamp = null;
function night(t) {
  const q = (t - began) % 11, soft = (k) => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); }, light = Math.max(1 - soft((t - began) / 1.6), soft((q - 8) / .7) * (1 - soft((q - 10.2) / .8))), A = game.area, w = Math.ceil(W / 4), h = Math.ceil(H / 4); if (!dusk) { dusk = document.createElement('canvas'); lamp = art.glow(); } if (dusk.width !== w || dusk.height !== h) { dusk.width = w; dusk.height = h; }
  const x = dusk.getContext('2d'), hole = (X, Y, a, b = a) => x.drawImage(lamp, (X - a) * h, (Y - b) * h, a * 2 * h, b * 2 * h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.fillStyle = '#07131F'; x.globalAlpha = .9 * (1 - light * .85); x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; const flick = (i) => 1 + .03 * Math.sin(t * 9 + i * 2);
  game.list().forEach((pid, i) => { const p = game.people[pid], r = (p.hold ? .16 : .12) * flick(i); hole(p.x, p.y - (p.hold ? .13 : .07), r, r * (p.hold ? 1.35 : 1.1)); }); for (const s of [0, 1]) { hole(A.cart[s].x, A.cart[s].y - .03, .06 + A.slots[s] * .055, .13); hole(A.stand[s].x, A.stand[s].y - .06, .13); hole(A.table[s].x, A.table[s].y - .04, .19, .2); } for (const pid of inNow()) { const p = game.people[pid]; if (p && p.on && works(P[pid])) hole(p.px, p.py, .075); }
  fx.drawImage(dusk, 0, 0, W, H);
}
// Where somebody points, and what a tap would do there.
const VERB = { take: 'Hold', wobble: 'Tap!', steady: 'Tap', wipe: 'Tap', fling: 'Tap' };
function cursor(pid, t) {
  const p = P[pid], q = game.people[pid]; if (!p || !q || !q.on || !works(p)) return; const T = TEAM[q.side], m = .02, X = Math.max(m, Math.min(W / H - m, q.px)) * H, Y = Math.max(m, Math.min(1 - m, q.py)) * H, g = q.hold || q.mess > t ? null : game.target(pid, q.px, q.py, t), r = H * (g ? .024 : .015) * (q.grip ? .8 : 1); fx.save(); fx.globalAlpha = q.hold ? .55 : 1; fx.lineWidth = H * .0095; fx.strokeStyle = '#fff'; fx.beginPath(); fx.arc(X, Y, r, 0, 7); fx.stroke(); fx.lineWidth = H * .0055; fx.strokeStyle = T.c; fx.stroke(); fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(X, Y, H * .0035, 0, 7); fx.fill(); fx.restore(); if (g && game.phase !== 'rest') text(X, Y - H * .043, VERB[g.kind], H * .025, '#FFFFFF');
}
// Where to point while lining up: the middle of the whole screen.
// Where to point while phones find out how somebody aims (../pointer/setup.js).
const targets = makeSpots({ ink: '#102231' }), aimHere = () => targets.show(inNow().filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: TEAM[P[id].side || 0].c })), { middle: mode !== 'count' });
// The four things to know, drawn with the things themselves.
function lesson(c, i) {
  const x = c.getContext('2d'); c.width = 440; c.height = 330; const go = () => { if (!$('card').classList.contains('on') && mode !== 'count') return; const t = sec(), q = t % 1.6, down = i === 0 ? 1 : q < .18 ? 1 : 0, k = Math.exp(-q * 2.2) * Math.sin(q * 9); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 440, 330); x.scale(1500, 1500); x.save(); x.translate(.147, .14);
    if (i === 0) { x.translate(Math.sin(t * 1.3) * .05, 0); art.cake(x, 'layers', 0, -Math.cos(t * 1.3) * .22); } if (i === 1) art.cake(x, 'tower', 0, k * 1.1); if (i === 2) { const go2 = q < 1.1; x.translate(go2 ? -.06 + q * .11 : .06 - (q - 1.1) * .24, 0); art.couple(x, { x: 0, y: 0, a: t * (go2 ? 9 : 2), look: 1 }, t, go2); } if (i === 3) { x.scale(.82, .82); art.cake(x, 'wedding', 0, Math.exp(-Math.max(0, q - .18) * 7) * Math.sin(t * 11) * .5); } x.restore();
    x.save(); x.translate(i === 3 ? .245 : .235, .17); x.rotate(-.25); x.fillStyle = '#14283A'; x.beginPath(); x.roundRect(-.019, -.04, .038, .07, .008); x.fill(); x.fillStyle = '#B7D5E6'; x.beginPath(); x.roundRect(-.0155, -.035, .031, .06, .005); x.fill(); x.fillStyle = TEAM[0].c; x.globalAlpha = down ? 1 : .35; x.beginPath(); x.arc(0, -.004, down ? .0105 : .0075, 0, 7); x.fill(); x.restore(); requestAnimationFrame(go); }; go();
}

// What's new in a round: dancers that only a candle finds, or the cake both crews want.
function scene(c) {
  const x = c.getContext('2d'), rule = ROUNDS[no], of = (s) => inNow().concat(game.list()).find((p) => (game.people[p] || {}).side === s); c.width = 1000; c.height = 380; const A = [of(0), of(1)];
  const go = () => { if (mode !== 'count' || ROUNDS[no] !== rule) return; const t = sec(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1000, 380);
    if (rule.dark) { const X = 500 + Math.sin(t * .9) * 330; x.fillStyle = '#4E7896'; x.fillRect(0, 0, 1000, 380); for (let i = 0; i < 4; i++) { x.save(); x.scale(1900, 1900); art.couple(x, { x: .075 + i * .126, y: .15 + (i % 2) * .025, a: t * 2 + i, look: i }, t, false); x.restore(); } if (A[0]) bobs.draw(x, A[0], X, 350, 200, { t, pose: 'lift', shirt: TEAM[0].c, dir: Math.sign(Math.cos(t * .9)), speed: .8 }); x.save(); x.translate(X, 350 - 205); x.scale(1400, 1400); art.cake(x, 'layers', 0, -Math.cos(t * .9) * .15); x.restore(); const g = x.createRadialGradient(X, 190, 60, X, 190, 240); g.addColorStop(0, 'rgba(7,19,31,0)'); g.addColorStop(1, 'rgba(7,19,31,.9)'); x.fillStyle = g; x.fillRect(0, 0, 1000, 380); }
    if (rule.royal) { [0, 1].forEach((s) => { if (A[s]) bobs.draw(x, A[s], 500 + (s ? 1 : -1) * (290 + 30 * Math.sin(t * 3 + s)), 350, 250, { t, pose: 'walk', shirt: TEAM[s].c, dir: s ? -1 : 1, speed: 1.4 }); }); x.save(); x.translate(500, 330); x.scale(1900, 1900); art.cake(x, 'royal', 0, Math.sin(t * 2.6) * .16); x.restore(); } requestAnimationFrame(go); }; go();
}

/* ---------- the run of a game ---------- */
let was = 0;
function loop() {
  const t = sec(), dt = Math.min(.05, t - was); was = t; bots.step(t, dt); game.step(t);
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; $('card').classList.toggle('on', k > 3); $('aim').classList.toggle('on', k <= 3 && k > 0); if (k > 0 && k <= 3) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else if (k <= 0) begin(t); } }
  const left = game.remain(t), s = mode === 'play' ? Math.ceil(left) : ''; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= 10); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); } for (const i of [0, 1]) { const v = Math.round(game.score[i]).toLocaleString('en-US'), b = $(`s${i}`).querySelector('b'); if (b.textContent !== v) b.textContent = v; }
  paint(t); aimHere(); if (now() - chipsAt > 150) chips(); inNow().forEach((p) => tellOne(p, now() - P[p].toldAt > 400)); requestAnimationFrame(loop);
}
let chipsAt = 0, chipsWere = '';
function chips() {
  chipsAt = now(); if (['warm', 'play'].includes(mode)) even(); const L = mode === 'warm' ? inNow().sort((a, b) => (P[a].side || 0) - (P[b].side || 0)) : []; const html = L.map((pid) => { const p = P[pid]; return `<li class="${here(p) ? '' : 'gone'}" data-p="${esc(pid)}" title="Tap to change crews" style="--c:${TEAM[p.side || 0].c};--i:${TEAM[p.side || 0].ink}">${av({ pid, av: p.av }, '', TEAM[p.side || 0].c)}<b>${esc(p.name)}</b>${!here(p) ? '<i>Away</i>' : p.how === 'a' ? '<i>Lining up</i>' : ''}</li>`; }).join('');
  if (html !== chipsWere) { chipsWere = html; $('chips').innerHTML = html; $('chips').className = L.length > 9 ? 'many' : L.length > 6 ? 'some' : ''; } const n = inNow().filter((p) => works(P[p])).length; $('start').disabled = !n; $('start').textContent = n ? 'Start' : L.length ? 'Waiting for somebody to line up' : 'Scan to join first'; $('mix').hidden = inNow().length < 2; $('alone').hidden = !n || n >= R.min * 2;
}
function show() { document.body.dataset.mode = mode; document.body.classList.toggle('final', mode === 'play' && game.final); document.body.classList.toggle('between', mode === 'count' && no > 0); $('title').hidden = $('join').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; }
function start() { if (['play', 'count', 'rest'].includes(mode) || $('start').disabled) return; snd.start(); inNow().forEach((p) => { Object.assign(P[p], { all: 0, lost: 0, sway: [], wob: [] }); }); no = 0; game.clear(); ready(); }
// What to know first, longer the first time, and before the next rounds what's new in them. Then the countdown, and everybody points at the number.
const NEW = [['Carry your cakes to your table', ''], ['Lights out', 'You only see what your candle lights up. The dancers don’t have one.'], ['The royal cake', `It stands in the middle, for whoever takes it first. It needs <b>two</b> of you, and it’s worth ${CAKES.royal.pts}.`]];
function ready() {
  mode = 'count'; count = 99; from = sec() + (no ? 8.7 : seen ? 6.2 : 12.2); even(); show(); build(); $('which').textContent = `Round ${no + 1} of ${ROUNDS.length}`; $('head').textContent = NEW[no][0]; $('twist').hidden = !no; $('guide').hidden = !!no; $('card').classList.add('on'); if (no) { $('twist').querySelector('p').innerHTML = NEW[no][1]; scene($('twist').querySelector('canvas')); } else { $('guide').querySelectorAll('canvas').forEach(lesson); seen = true; } snd.band(.5, 'bingo'); snd.play('open'); inNow().forEach((p) => tellOne(p));
}
function begin(t) { mode = 'play'; began = t; $('count').classList.remove('on'); $('card').classList.remove('on'); show(); inNow().forEach((p) => wobble(P[p])); game.go(t); snd.band(1, 'bingo'); snd.play('start'); inNow().forEach((p) => tellOne(p)); }
function endRound() { mode = 'rest'; show(); snd.play('hit'); note('Time!', 1700); snd.band(.5, 'bingo'); inNow().forEach((p) => tellOne(p)); pausing.after(() => { if (mode !== 'rest') return; if (no + 1 < ROUNDS.length) { no++; ready(); } else finish(); }, 2000); }
function lobby() { mode = 'warm'; no = 0; show(); game.list().filter((p) => game.people[p].bot).forEach((p) => { game.drop(p); bots.forget(p); }); snd.band(.5, 'bingo'); build(); }
function finish() {
  mode = 'over'; const w = game.winner(), L = game.list(), num = (v) => Math.round(v).toLocaleString('en-US'); snd.play('fanfare'); snd.band(.5, 'party'); document.body.dataset.won = w; $('eHead').textContent = w < 0 ? 'A tie!' : `${SIDES[w]} wins`; $('eSub').textContent = w < 0 ? `${num(game.score[0])} each` : `${num(game.score[w])} to ${num(game.score[1 - w])}`;
  const order = [...L].sort((a, b) => (w >= 0 ? (game.people[b].side === w) - (game.people[a].side === w) : 0) || game.people[a].side - game.people[b].side); $('crowd').className = L.length > 9 ? 'many lots' : L.length > 7 ? 'many' : ''; $('crowd').innerHTML = order.map((pid) => `<figure data-p="${esc(pid)}" class="${game.people[pid].side === w || w < 0 ? '' : 'lost'}"><figcaption>${esc(nameOf(pid))}</figcaption></figure>`).join(''); $('crowd').querySelectorAll('figure').forEach((e) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; e.prepend(c); cheer(c, e.dataset.p, w); });
  const best = (f) => { const a = L.map((p) => [f(game.people[p]), p]).sort((x, y) => y[0] - x[0] || (P[y[1]] ? 1 : 0) - (P[x[1]] ? 1 : 0))[0]; return a && a[0] > 0 ? a : null; }, M = [['Best waiter', best((p) => p.pts), (v) => `${num(v)} points`], ['Biggest troublemaker', best((p) => p.spills), (v) => `${v} ${v === 1 ? 'cake' : 'cakes'} tipped`], ['Best friend', best((p) => p.saves), (v) => `${v} ${v === 1 ? 'save' : 'saves'}`], ['Most cake in the face', best((p) => p.wore), (v) => `${v} ${v === 1 ? 'time' : 'times'}`]];
  $('medals').innerHTML = M.filter((m) => m[1]).map(([a, [v, pid], f]) => `<div style="--c:${colorOf(pid)}"><small>${a}</small><b>${esc(nameOf(pid))}</b><i>${f(v)}</i></div>`).join('');
  // For Justin: how the aim did, in numbers, to send back after trying it.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Screen<th>Middle off<th>Wobble<th>Served<th>Dropped<th>Taps<th>Tipped<th>Saves<th>Wore</tr>${inNow().filter((p) => game.people[p]).map((pid) => { const p = P[pid], s = p.sway, r = game.people[pid]; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${p.wide ? `${Math.round(p.wide * 2)}° wide` : ''}<td>${p.wide && p.off ? `${p.off.toFixed(1)}°` : ''}<td>${s.length ? `${(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2)}°` : ''}<td>${r.out}<td>${r.dropped}<td>${r.taps}<td>${r.spills}<td>${r.saves}<td>${r.wore}</tr>`; }).join('')}</table><p>Screen ${innerWidth} × ${innerHeight}. The projector’s own delay isn’t in here.</p>`; $('numbers').hidden = true;
  inNow().forEach((p) => tellOne(p)); show();
}
function cheer(c, pid, w) { const x = c.getContext('2d'), s = (game.people[pid] || {}).side || 0, won = w < 0 || s === w, go = () => { if (!c.isConnected || mode !== 'over') return; const t = sec(), h = won ? 300 : 260; x.clearRect(0, 0, 320, 400); bobs.draw(x, pid, 160, 380, h, { t, pose: won ? 'cheer' : 'sulk', speed: 0, shirt: TEAM[s].c }); if (!won) art.cream(x, 160, 380 - .59 * h, h * .25, 1, t); requestAnimationFrame(go); }; go(); }

const mark = (k, v) => document.querySelectorAll(`[data-${k}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[k] === v));
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = !inNow().some((p) => works(P[p])); if ($('start').disabled) lobby(); else start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else if (mode === 'warm') start(); } });
addEventListener('resize', size); show(); size(); snd.band(.5, 'bingo'); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('poise-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode(); if (mode === 'warm') build();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => { chipsWere = ''; });
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), was = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av; if (p.side === undefined && /^[01]$/.test(r.team)) p.side = +r.team; if (!was && now() > 2500) snd.joins(inNow().length); }); Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; game.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between games) makes room.
  const opened = now(); setInterval(() => { if (!['warm', 'over'].includes(mode)) return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.POISE = { game, bots, P, get mode() { return mode; }, get round() { return no; }, start };
