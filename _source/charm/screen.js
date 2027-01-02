// The big screen of Charm: who's on which side, every wand, every spell in the air, and what has become of whom. The rules are in rules.js, the shapes in runes.js, the drawings in art.js.
/* global CHARM_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeClock } from '../pointer/wire.js';
import { makeDuel, R, ROUNDS, SIDES } from './rules.js';
import { RUNES, MAY } from './runes.js';
import { unpackWand, tellPack, since } from './wire.js';
import { sky, rock, hat, wand, owl, panda, bubble, spellBall, wake, rune, runeSvg, runeShow, trail, TEAM, GOLD } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.5), now = () => performance.now(), sec = () => now() / 1000, TAU = Math.PI * 2;
// How far people sit: the nearer, the wider the same screen looks. Degrees from the middle to the side.
const SEATS = { near: 27, middle: 20, far: 14 };
let seats = 'middle', mode = 'warm', count = 0, played = 0; try { seats = SEATS[localStorage.getItem('charm-seats')] ? localStorage.getItem('charm-seats') : 'middle'; } catch { /* private mode */ }
const P = {}, stage = $('stage'), x = stage.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: { version: CHARM_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake();

let W = 0, H = 0;
function size() {
  const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [stage, $('back')].forEach((c) => { c.width = W; c.height = H; }); $('back').getContext('2d').drawImage(sky(W, H), 0, 0);
}

/* ---------- what flies around besides the spells ---------- */
const bits = [], words = [], rings = [], tapAt = {}; let shake = -9, booms = [];
const say = (X, Y, text, color, big = 1) => { words.push({ x: X, y: Math.max(mode === 'warm' ? .1 : .215, Y), text, color, big: big * (duel.list().length > 12 ? .62 : duel.list().length > 6 ? .8 : 1), t: sec() }); if (words.length > 26) words.shift(); };
function burst(X, Y, color, n = 16, v = .5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); bits.push({ x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: i % 3 ? color : '#fff', r: .003 + Math.random() * .006, t: sec(), l: .4 + Math.random() * .5 }); } if (bits.length > 400) bits.splice(0, bits.length - 400); }
const WHAT = ['In a bubble!', 'Upside down!', 'Panda!', 'Tiny!'], GIANT = ['GIANT BUBBLE', 'GIANT FLIP', 'GIANT PANDA', 'GIANT SHRINK'];
function emit(e) {
  const t = sec(), at = (pid) => place(pid), c = (pid) => TEAM[(duel.people[pid] || {}).side || 0].c, few = duel.list().length < 13, head = (q) => q.y - q.h * 1.24;
  if (e.type === 'load') { const q = at(e.pid); snd.cast(false); burst(q.x, q.y - q.h, GOLD, 8, .25); }
  if (e.type === 'throw') { const q = at(e.pid); snd.cast(true); burst(q.x, q.y - q.h * .7, c(e.pid), 10, .35); }
  if (e.type === 'swat') { const [X, Y] = spellAt(e.s, prog(e.s, t)); snd.block(true); burst(X / H, Y / H, GOLD, 22, .5); if (few) say(X / H, Y / H - .06, 'Swat!', GOLD, 1); }
  if (e.type === 'charm') { const q = at(e.pid); if (!e.big) snd.hit(RUNES[e.k].id); burst(q.x, q.y - q.h * .5, '#FFFFFF', 26, .6); if (!e.big || few) say(q.x, head(q), WHAT[e.k], '#FFFFFF', 1.15); }
  if (e.type === 'help') { tapAt[e.pid] = { t, to: e.who }; const q = at(e.who); snd.tap(.6); burst(q.x, q.y - q.h * .55, c(e.pid), 4, .3); }
  if (e.type === 'pop') { tapAt[e.pid] = { t }; snd.tap(1 - e.left); }
  if (e.type === 'free') { const q = at(e.pid); snd.play(e.k ? 'ding' : 'cork'); burst(q.x, q.y - q.h * .5, GOLD, 24, .55); if (few && e.by && e.by !== e.pid) say(q.x, head(q), `${nameOf(e.by)} helped!`, GOLD, .85); }
  if (e.type === 'shield') { const q = at(e.pid); snd.block(false); burst(q.x, q.y - q.h * .5, GOLD, 12, .5); }
  if (e.type === 'miss') { const q = at(e.pid); snd.miss(); if (few) say(q.x, head(q), 'Fizz…', '#E2D0FF', .7); }
  if (e.type === 'gather') { snd.play('alarm'); } if (e.type === 'lost') snd.miss(); if (e.type === 'giant') { snd.play('kaboom'); shake = t; rings.push({ t }); } if (e.type === 'tap') { tapAt[e.pid] = { t }; snd.tap(.3 + Math.abs(duel.giant ? duel.giant.g : 0) * .7); }
  if (e.type === 'boom') { snd.play('kaboom'); snd.hit(RUNES[e.k].id); shake = t; const X = mid() + (e.side ? 1 : -1) * reach(); for (let i = 0; i < 5; i++) burst(X, .3 + i * .12, i % 2 ? GOLD : TEAM[1 - e.side].c, 26, 1); note(e.back ? 'Right back at them!' : `${SIDES[e.side]} got it!`); }
  if (e.type === 'last') { note('A tie! One last giant'); snd.play('gasp'); } if (e.type === 'over') { snd.play('gasp'); setTimeout(roundDone, 900); }
  if (e.type === 'phase' && e.phase === 'play') { $('count').classList.remove('on'); snd.band(1, 'party'); snd.play('go'); show(); }
  [e.pid, e.who, e.by].filter((p) => P[p]).forEach((p) => tellOne(p));
}
const duel = makeDuel({ emit });

/* ---------- where everybody stands ---------- */
// Waiting in a row at the foot of the screen, in the duel on rocks at both sides. Everything in screen heights. A move from one to the other takes a moment.
const was = {}; let spots = {}; const mid = () => (mode === 'warm' ? Math.min(1.07, W / H * .6) / 2 : W / H / 2), reach = () => (mode === 'warm' ? .3 : W / H / 2 - .34);
function layout() {
  const w = W / H; spots = {};
  for (const side of [0, 1]) {
    const L = duel.list(side), n = L.length; if (!n) continue;
    L.forEach((pid, i) => { let q; if (mode === 'warm') { const land = Math.min(1.07, w * .6), z = land / 2 - .05, rw = n > 3 ? 2 : 1, pr = Math.ceil(n / rw), g = Math.min(.24, z / (pr + (rw > 1 ? .4 : 0))), h = Math.min(rw > 1 ? .14 : .19, g / .74), c = i % pr, r = Math.floor(i / pr); q = { x: .045 + (z - g * (pr + (rw > 1 ? .4 : 0))) / 2 + g * (c + .5 + (r ? .4 : 0)), y: .895 - (rw - 1 - r) * h * 1.06, h }; spots[pid] = side ? { ...q, x: land - q.x } : q; return; }
      const cols = n > 6 ? 3 : n > 3 ? 2 : 1, per = Math.ceil(n / cols), c = Math.floor(i / per), r = i % per, in2 = Math.min(per, n - c * per), step = Math.min(.36, .75 / per), h = Math.min(.2, step / 1.68); q = { x: (cols > 2 ? .13 : .2) + c * (cols > 2 ? .2 : .27), y: .55 + (r - (in2 - 1) / 2) * step + h * .55, h }; if (side) q.x = w - q.x; spots[pid] = q; });
  }
}
function place(pid) { return was[pid] || spots[pid] || { x: W / H / 2, y: .6, h: .15 }; }
function glide(dt) { layout(); for (const pid in spots) { const q = spots[pid], o = was[pid]; if (!o) { was[pid] = { ...q }; continue; } const k = 1 - Math.exp(-dt * 6); o.x += (q.x - o.x) * k; o.y += (q.y - o.y) * k; o.h += (q.h - o.h) * k; } Object.keys(was).forEach((p) => { if (!spots[p]) delete was[p]; }); }

/* ---------- the phones ---------- */
// Spells mess with a wand, too: upside down it goes the other way, and a panda can't hold it still.
const ours = (p, X, Y) => { const k = p.how === 'f' ? SEATS.middle : SEATS[seats], w = W / H / 2; let a = w + X / k * w, b = .5 + Y / k * w; const q = duel.people[p.pid], t = sec(); if (q && q.charms.length) { if (duel.has(p.pid, 1)) { a = w * 2 - a; b = 1 - b; } if (duel.has(p.pid, 2)) { a += Math.sin(t * 2.1 + w) * .07; b += Math.cos(t * 1.7) * .05; } } return [a, b]; };
function fresh(pid) { return { pid, name: '', no: 0, x: W / H / 2, y: .5, trail: [], how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, pen: false, cast: -1, tap: -1, told: '', toldAt: 0, what: '', rune: 0, fade: 0, drew: 0, missed: 0, empty: 0, aim: null }; }
let link = null; const here = (p) => now() - p.heard < 5000;
// What somebody points at, and so what a tap would do. Spells first, then what's nearest: with a spell in the wand a rival, without one a friend who needs help. It doesn't have to be exact.
function look(pid, X, Y) {
  const q = duel.people[pid], t = sec(); if (!q || duel.stuck(pid) || (duel.giant && duel.giant.stage === 'tug')) return null; let b = null, d = .1;
  for (const s of duel.spells) { const v = duel.people[s.to]; if (!v || v.side !== q.side) continue; const [a, c] = spellAt(s, prog(s, t + .08)), z = Math.hypot(a / H - X, c / H - Y); if (z < d) { d = z; b = { aim: 's', spell: s.id }; } } if (b) return b;
  const far = (o) => { const v = was[o]; return v ? Math.hypot(v.x - X, v.y - v.h * .55 - Y) : 9; }, near = (L) => L.map((o) => [far(o), o]).sort((a, c) => a[0] - c[0])[0], sick = near(duel.list(q.side).filter((o) => o !== pid && duel.people[o].charms.length));
  if (sick && sick[0] < (q.load >= 0 ? .15 : .34)) return { aim: 'h', who: sick[1] }; if (q.load < 0) return null; const foe = near(duel.list(1 - q.side)); return foe ? { aim: 't', who: foe[1] } : null;
}
function hear(pid, text, straight) {
  const u = unpackWand(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.rtt = u.rtt; const q = duel.people[pid];
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
    if (u.pen && !p.pen) { p.trail = []; p.fade = 0; }
    for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const [X, Y] = ours(p, s.x, s.y); p.x = X; p.y = Y; if (u.pen) { p.trail.push([X, Y]); if (p.trail.length > 420) p.trail.shift(); } }
  }
  if (p.pen && !u.pen) p.fade = sec(); p.pen = u.pen; duel.pen(pid, u.pen); if (q) p.aim = look(pid, p.x, p.y);
  // A shape and a tap count once. The first word from a phone after this page was opened only says which numbers it's at.
  if (u.cast !== p.cast) { const first = p.cast < 0; p.cast = u.cast; if (!first && q) { p.drew++; if (u.rune < 0) p.missed++; p.what = duel.load(pid, u.rune, sec()); p.rune = Math.max(0, u.rune); } p.said = p.cast; tellOne(pid, true); }
  if (u.tap !== p.tap) { const first = p.tap < 0, n = first ? 0 : Math.min(12, since(u.tap, p.tap)); p.tap = u.tap; if (n && q) { const [X, Y] = ours(p, u.tx, u.ty); let to = look(pid, X, Y); if (p.helpAt && sec() - p.helpAt < .7 && duel.people[p.helps] && duel.people[p.helps].charms.length && !(to && to.aim === 's')) to = { aim: 'h', who: p.helps }; // whoever is tapping a friend free stays with them, because the phone shakes
    for (let i = 0; i < n; i++) { const r = duel.tap(pid, to, sec()); if (r === 'help') { p.helpAt = sec(); p.helps = to.who; } if (r === 'empty' || r === '') p.empty++; if (r === 'throw') break; } p.aim = look(pid, p.x, p.y); tellOne(pid, true); } }
}
const counting = (t) => duel.phase === 'ready' && duel.remain(t) <= R.go;
// A shape a friend holds, when one more would make it giant.
function mateOf(pid, t) { const q = duel.people[pid], G = duel.giant; if (!q || q.load >= 0 && !G || duel.stuck(pid)) return -1; if (G) return G.stage === 'gather' && G.side === q.side && !G.last && q.load !== G.k ? G.k : -1; if (!duel.ready(q.side, t)) return -1; for (let k = 0; k < MAY; k++) if (duel.holders(q.side, k).some((p) => p !== pid && t - duel.people[p].loadAt > .5)) return k; return -1; }
function tellOne(pid, again) {
  const p = P[pid], q = duel.people[pid]; if (!p || !link || !p.name || !q) return; const t = sec(), G = duel.giant, b = q.charms.find((c) => c.k === 0), s = q.side, a = p.aim, L = [duel.self(0), duel.self(1)], ph = mode === 'over' ? 'over' : counting(t) ? 'count' : G && G.stage === 'tug' ? 'tug' : G && (G.side === s && q.load === G.k || G.last) ? 'grow' : duel.phase;
  const text = tellPack({ phase: ph, side: s, load: q.load, on: q.charms.reduce((n, c) => n | 1 << c.k, 0), pop: b ? b.own : 0, aim: a ? a.aim : '', name: a && a.who ? nameOf(a.who) : '', mate: mateOf(pid, t), g: G ? Math.round(G.g * 20) * 5 * (s ? -1 : 1) : 0, cast: Math.max(0, p.said || 0), what: p.what, rune: p.rune, self: L[s], of: duel.list(s).length, them: L[1 - s], hits: q.hits, swats: q.swats, frees: q.frees, won: duel.done ? duel.done.side : 0, left: mode === 'over' ? 0 : duel.phase === 'over' ? 1 : Math.ceil(duel.remain(t)) });
  const key = text.slice(0, text.lastIndexOf('|')); if (key === p.told && !again) return; p.told = key; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- who's on which side ---------- */
// The smaller side gets the next one. Owls fill both sides up, so there's always somebody to help and somebody to annoy, also for one player.
const people = (side) => inNow().filter((p) => P[p].side === side && (duel.people[p] || {}).on);
function even() {
  for (const pid of inNow()) { const p = P[pid]; if (p.side === undefined) { const n = [0, 1].map((s) => inNow().filter((q) => P[q].side === s).length); p.side = n[0] <= n[1] ? 0 : 1; net.update(`players/${pid}`, { team: String(p.side) }).catch(() => {}); } const ok = here(p) && p.how !== 'z', q = duel.people[pid]; if (ok) { if (!q || !q.on || q.side !== p.side) duel.join(pid, p.side); } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000 || p.how === 'z')) duel.away(pid); }
  const n = [0, 1].map((s) => people(s).length), most = Math.max(...n, mode === 'warm' ? 2 : R.least); for (const s of [0, 1]) { const owls = duel.list(s).filter((p) => duel.people[p].bot), need = most - n[s]; for (let i = owls.length; i < need; i++) { let k = 1; while (duel.people[`owl${s}${k}`]) k++; duel.join(`owl${s}${k}`, s, true).next = sec() + 1 + Math.random() * 2; } owls.slice(Math.max(0, need)).forEach((p) => duel.drop(p)); }
}
function move(pid) { const p = P[pid]; if (!p || mode !== 'warm') return; p.side = 1 - p.side; net.update(`players/${pid}`, { team: String(p.side) }).catch(() => {}); duel.drop(pid); even(); snd.play('touch'); }
$('mix').onclick = () => { const L = inNow().map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]); L.forEach(([, pid], i) => { if (P[pid].side !== i % 2) move(pid); }); };
stage.onclick = (e) => { if (mode !== 'warm') return; const k = W / innerWidth / H, X = e.clientX * k, Y = e.clientY * k; for (const pid of inNow()) { const q = was[pid]; if (q && Math.abs(X - q.x) < q.h * .4 && Y < q.y + .05 && Y > q.y - q.h * 1.3) { move(pid); return; } } };

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(X, Y, s, px, color, a = 1) { x.save(); x.globalAlpha = a; x.font = `800 ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * .26; const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.strokeStyle = color === '#FFFFFF' || color === GOLD || color === '#E2D0FF' ? '#1E1140' : '#fff'; x.strokeText(s, X, Y); x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
const OWLS = ['Kuwago', 'Hooty', 'Bubo', 'Strix', 'Ollie', 'Luna', 'Ukko', 'Pip', 'Noct', 'Twit'], nameOf = (pid) => (P[pid] ? P[pid].name : OWLS[((+pid.slice(4) - 1) * 2 + +pid[3]) % 10]);
/** Somebody with everything that has been done to them. Feet at X, Y, h = 200 units. how = { flip, tiny, panda, bubble }, each 0 to 1. wandTo = the angle of their wand. */
function wizard(g, pid, X, Y, h, side, t, how, o = {}) {
  const T = TEAM[side], dir = side ? -1 : 1, z = 1 - .56 * how.tiny; g.save(); g.translate(X, Y - h * .42 * how.bubble * .35); if (how.flip) { g.translate(0, -h * .5 * z); g.rotate(Math.PI * how.flip * dir); g.translate(0, h * .5 * z); } g.scale(z, z); const u = h / 200, real = !!P[pid]; if (o.rock) rock(g, 0, 0, h * .42 / (.5 + z * .5), side);
  const face = (k) => { const is = bobs.head(pid, T.c), s = is.size * u; g.drawImage(is.c || is.src, (-is.x + 0) * u, (-64 - is.y) * u, s, s); return is; };
  if (how.panda > .5) { panda(g, 0, 0, h, t + X, real ? face : null, dir); const is = real ? bobs.head(pid, T.c) : null; hat(g, is ? (is.mid - is.x) * u : 0, is ? (-64 - is.y + is.top + 15) * u : -176 * u, u * .72, side, Math.sin(t * 1.7) * .05); }
  else if (!real) owl(g, 0, 0, h, side, t, dir);
  else { const pose = o.pose || 'stand', j = pose === 'cheer' ? -Math.abs(Math.sin(t * 5.2)) * 24 : 0, is = bobs.head(pid, T.c), tilt = pose === 'cheer' ? Math.sin(t * 5.2) * .09 : Math.sin(t * 1.7) * .045; bobs.draw(g, pid, 0, 0, h, { t, pose, speed: 0, shirt: T.c }); hat(g, (is.mid - is.x) * u + tilt * 70 * u, (-76 + j - is.y + is.top + 17) * u, u * .86, side, tilt); }
  if (o.wand !== undefined && !(how.panda > .5)) { const a = how.flip > .5 ? o.wand + Math.PI : o.wand, hx = dir * 40 * u, hy = -44 * u; wand(g, hx, hy, u * 1.05, a, T.c, o.lit, t); g.fillStyle = real ? '#F0C39C' : '#6B4FA0'; g.strokeStyle = '#fff'; g.lineWidth = 4 * u; g.beginPath(); g.arc(hx, hy, 9.5 * u, 0, TAU); g.stroke(); g.fill(); }
  if (how.bubble > .02) bubble(g, 0, -h * .52, h * .68 * Math.min(1, how.bubble * 1.2), t, o.left); g.restore();
}
// How far everybody is into each of it, so nobody changes from one picture to the next.
const ease = {}; function howIs(pid, dt) { const e = ease[pid] || (ease[pid] = { flip: 0, tiny: 0, panda: 0, bubble: 0 }), k = 1 - Math.exp(-dt * 9); ['bubble', 'flip', 'panda', 'tiny'].forEach((n, i) => { e[n] += ((duel.has(pid, i) ? 1 : 0) - e[n]) * k; if (e[n] < .004) e[n] = 0; if (e[n] > .996) e[n] = 1; }); return e; }
function person(pid, t, dt) {
  const q = duel.people[pid], s = was[pid]; if (!q || !s) return; const p = P[pid], X = s.x * H, Y = s.y * H + Math.sin(t * 1.3 + s.x * 9) * H * .004, h = s.h * H, side = q.side, dir = side ? -1 : 1, how = howIs(pid, dt), T = TEAM[side], tap = tapAt[pid] && t - tapAt[pid].t < .16 ? 1 - (t - tapAt[pid].t) / .16 : 0;
  const pen = p ? p.pen : q.pen, to = !p && q.job && q.job.do === 'free' && was[q.job.who]; let a = p ? Math.atan2(p.y - (s.y - s.h * .5), p.x - s.x) : to ? Math.atan2(to.y - s.y, to.x - s.x) : (side ? Math.PI : 0) + Math.sin(t * (pen ? 9 : 1.5) + X) * (pen ? .7 : .2); if (Math.cos(a) * dir < -.2 && !to) a = side ? Math.PI + .5 : -.5;
  const b = q.charms.find((c) => !c.k); wizard(x, pid, X + (b && tap ? Math.sin(t * 70) * h * .03 : 0), Y, h * (1 + tap * .05), side, t, how, { rock: true, wand: a, lit: pen || q.load >= 0, left: b ? b.own / R.own : 1 });
  // Just freed: nothing sticks for a moment.
  if (q.safe > 0) { const k = q.safe / R.safe; x.save(); x.globalAlpha = Math.min(1, k * 3) * (.75 + .25 * Math.sin(t * 9)); x.strokeStyle = GOLD; x.lineWidth = h * .035; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 1.6; x.beginPath(); x.arc(X, Y - h * .5, h * .73, a, a + .72); x.stroke(); } x.restore(); }
  // What a friend is knocking off: a ring that gets shorter with every tap.
  const c = b || q.charms[q.charms.length - 1]; if (c && c.left < (c.k ? R.free : R.bubble)) { x.save(); x.strokeStyle = 'rgba(30,17,64,.5)'; x.lineWidth = h * .07; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y - h * .5, h * .73, 0, TAU); x.stroke(); x.strokeStyle = GOLD; x.beginPath(); x.arc(X, Y - h * .5, h * .73, -TAU / 4, -TAU / 4 + TAU * Math.max(0, 1 - c.left / (c.k ? R.free : R.bubble))); x.stroke(); x.restore(); }
  if (q.load >= 0) { const G = duel.giant, big = G && G.stage === 'gather' && G.side === side && G.k === q.load, r = Math.max(.026, s.h * .2) * H * (1 + (big ? .14 * Math.sin(t * 16) : .04 * Math.sin(t * 5))), X2 = X + dir * h * .56, Y2 = Y - h * .98; spellBall(x, q.load, X2, Y2, r * .9, big ? GOLD : T.c, t, big ? '#33205A' : '#fff'); }
}
const prog = (s, t) => Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)));
function spellAt(s, k) { const a = place(s.from), b = place(s.to), x0 = a.x, y0 = a.y - a.h * .6, x1 = b.x, y1 = b.y - b.h * .5, d = Math.hypot(x1 - x0, y1 - y0), m = Math.sin(k * Math.PI) * s.bow * Math.min(.2, d * .24); return [(x0 + (x1 - x0) * k) * H, (y0 + (y1 - y0) * k - m) * H]; }
function spell(s, t) {
  const k = prog(s, t), c = s.turns ? '#E59A00' : TEAM[s.side].c, [X, Y] = spellAt(s, k), r = H * (.033 + .004 * Math.min(4, s.turns)); wake(x, s.k, Array.from({ length: 15 }, (_, i) => spellAt(s, Math.max(0, k - i * .014))), r, c, t); spellBall(x, s.k, X, Y, r, c, t);
}
// A giant spell: first its friends feed it, then both sides push it with their taps.
function giant(t) {
  const G = duel.giant, lit = G ? 'on' : ''; if (document.body.dataset.giant !== lit) document.body.dataset.giant = lit; if (!G) return; const c = mid(), tug = G.stage === 'tug', dir = G.side ? 1 : -1, grow = Math.min(1, (t - G.t0) / R.gather), X = tug ? c + G.g * reach() : G.last ? c : c + dir * reach() * .42 * (1 - Math.max(0, grow - .8) * 5), Y = mode === 'warm' ? .53 : .52, r = (tug ? .135 + .01 * Math.sin(t * 9) : .05 + .085 * grow) * (mode === 'warm' ? .68 : 1), n = Math.max(1, duel.list().length);
  const beam = (pid, lit) => { const s = was[pid], q = duel.people[pid]; if (!s || !q) return; const x0 = (s.x + (q.side ? -1 : 1) * s.h * .2) * H, y0 = (s.y - s.h * .5) * H; x.save(); x.lineCap = 'round'; x.globalAlpha = .2 + .7 * lit; x.strokeStyle = TEAM[q.side].c; x.lineWidth = H * (.006 + .014 * lit); x.beginPath(); x.moveTo(x0, y0); for (let i = 1; i <= 8; i++) { const k = i / 8, w = Math.sin(i * 2.1 + t * 22 + s.y * 9) * H * .012 * lit * (1 - k); x.lineTo(x0 + (X * H - x0) * k, y0 + (Y * H - y0) * k + w); } x.stroke(); x.strokeStyle = '#fff'; x.lineWidth *= .35; x.stroke(); x.restore(); };
  if (tug) duel.list().forEach((p) => beam(p, tapAt[p] ? Math.max(0, 1 - (t - tapAt[p].t) / .22) : 0)); else if (!G.last) duel.holders(G.side, G.k).forEach((p) => beam(p, .7));
  x.save(); x.translate(X * H, Y * H); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 2, q = r * H * (1.85 + .2 * Math.sin(t * 20 + i * 5)); x.strokeStyle = i % 2 ? GOLD : '#fff'; x.lineWidth = H * .007; x.lineCap = 'round'; x.beginPath(); x.moveTo(Math.cos(a) * r * H * 1.6, Math.sin(a) * r * H * 1.6); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); x.stroke(); } x.restore(); spellBall(x, G.k, X * H, Y * H, r * H, G.last ? '#E59A00' : TEAM[G.side].c, t * (tug ? 1.5 : 1));
  const top = mode === 'warm' ? .33 : .25; if (tug) { const z = 1 + .09 * Math.abs(Math.sin(t * 13)); text(c * H, top * H, 'TAP! TAP! TAP!', H * (mode === 'warm' ? .05 : .085) * z, GOLD); } else if (!G.last) { text(c * H, top * H, `${GIANT[G.k]}!`, H * (mode === 'warm' ? .042 : .07), GOLD); text(c * H, (top + (mode === 'warm' ? .045 : .07)) * H, `${SIDES[G.side]}, draw it too!`, H * (mode === 'warm' ? .026 : .034), '#FFFFFF'); }
}
// Where to point while lining up: the middle of the whole screen.
function ring(t) { const c = counting(t), L = inNow().map((p) => P[p]).filter((p) => here(p) && p.how === 'a'); if (!L.length && !c) return; const r = H * (c ? .24 : .07); x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, TAU); x.stroke(); } x.globalAlpha = 1; if (!c) [[.5, '#fff'], [.3, '#7A59B5'], [.12, '#fff']].forEach(([k, col]) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.fill(); }); x.restore(); if (!c) text(W / 2, H / 2 - r * 1.75, 'Point here', H * .038, '#FFFFFF'); }
// The same paper as on every winner's screen.
const PAPER = ['#FFC93C', '#FFFFFF', '#FF8A7D', '#7FE3D9', '#CDB2F0']; let partyAt = 0;
function confetti(t) { const k = t - partyAt; if (k > 14) return; for (let i = 0; i < 130; i++) { const s = (i * .6180339) % 1, late = (i * .7548776) % 1 * 4, a = k - late; if (a < 0) continue; const y = -.05 + a * (.17 + s * .13), X = ((i * .3819660) % 1) * W / H + Math.sin(a * 2 + i) * .03; if (y > 1.05) continue; x.save(); x.translate(X * H, y * H); x.rotate(a * (2 + s * 3) + i); x.scale(1, Math.cos(a * 5 + i)); x.fillStyle = PAPER[i % 5]; x.fillRect(-H * .007, -H * .0045, H * .014, H * .009); x.restore(); } }
// Fireflies over the meadow. They go on and off one by one.
function flies(t) { const w = W / H; x.fillStyle = '#FFE38F'; for (let i = 0; i < 22; i++) { const on = Math.max(0, Math.sin(t * (.5 + i % 5 * .13) + i * 2.3)); if (on < .05) continue; const X = w * ((i * .618) % 1) + Math.sin(t * .31 + i * 1.7) * .06, Y = .5 + .4 * ((i * .381) % 1) + Math.sin(t * .43 + i * 2.9) * .03; x.beginPath(); x.arc(X * H, Y * H, H * .0048 * on, 0, TAU); x.fill(); } }
function paint(t, dt) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); flies(t); if (mode === 'over') { confetti(t); return; } const sh = t - shake; if (sh < .5 && sh >= 0) x.translate(Math.sin(sh * 70) * H * .012 * (1 - sh / .5), Math.cos(sh * 58) * H * .01 * (1 - sh / .5));
  duel.list().sort((a, b) => place(a).y - place(b).y).forEach((p) => person(p, t, dt)); duel.list().forEach((p) => { const s = was[p]; if (s) text(s.x * H, (s.y + s.h * .2) * H, nameOf(p), H * Math.max(.02, Math.min(.027, s.h * .16)), '#FFFFFF'); }); duel.spells.forEach((s) => spell(s, t)); giant(t);
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } x.fillStyle = b.c; x.beginPath(); x.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .25 * k * k) * H, Math.max(.5, b.r * H * (1 - k / b.l)), 0, TAU); x.fill(); }
  ring(t); const many = duel.list().length > 12, tug = duel.giant && duel.giant.stage === 'tug';
  for (const pid of inNow()) {
    const p = P[pid], q = duel.people[pid]; if (!q || !here(p) || p.how === 'z' || p.how === 'a' || tug || duel.stuck(pid) || ['ready', 'over'].includes(duel.phase)) continue; const c = TEAM[q.side].c, a = p.pen ? 1 : Math.max(0, 1 - (t - p.fade) * 2.6), tiny = duel.has(pid, 3) ? .5 : 1; if (p.trail.length > 1 && a > 0) trail(x, p.trail.map((v) => [v[0] * H, v[1] * H]), H * (many ? .0036 : .0052) * tiny, c, a);
    // What a tap would do: a ring around whoever or whatever it is, and a line to it.
    const m = .02, X = Math.max(m, Math.min(W / H - m, p.x)) * H, Y = Math.max(m, Math.min(1 - m, p.y)) * H, r = H * (p.pen ? .0125 : .01) * (.6 + tiny * .4), A = !p.pen && p.aim; let to = null; if (A && A.who && was[A.who]) { const v = was[A.who]; to = [v.x * H, (v.y - v.h * .5) * H, v.h * H * .74]; } if (A && A.spell) { const s = duel.spells.find((v) => v.id === A.spell); if (s) to = [...spellAt(s, prog(s, t)), H * .062]; }
    if (to) { x.save(); x.strokeStyle = A.aim === 'h' ? GOLD : '#fff'; x.lineWidth = H * .0055; x.setLineDash([H * .018, H * .013]); x.lineDashOffset = -t * H * .05; x.beginPath(); x.arc(to[0], to[1], to[2], 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = .55; x.lineWidth = H * .0035; const d = Math.hypot(to[0] - X, to[1] - Y); if (d > to[2]) { x.beginPath(); x.moveTo(X, Y); x.lineTo(to[0] - (to[0] - X) * to[2] / d, to[1] - (to[1] - Y) * to[2] / d); x.stroke(); } x.restore(); }
    // The tip, and whose it is. Outside the screen it waits at the edge, so nobody loses theirs.
    x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r * 1.5, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); if (inNow().length > 1 && (!many || p.pen)) text(X, Y + H * .03, p.name, H * .02, '#FFFFFF', p.pen ? 1 : .8);
  }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.25) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.25) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.25 - k) * 3)); }
}

/* ---------- the clock of it all ---------- */
let before = 0, evenAt = 0, hudWas = '';
function loop() {
  const t = sec(), dt = Math.min(.1, t - before); before = t; if (t - evenAt > .3) { evenAt = t; even(); startable(); }
  if (mode !== 'over') for (let left = dt; left > 0; left -= .034) duel.step(t, Math.min(.034, left)); const c = counting(t); if (mode === 'play') { if (c) $('card').hidden = true; beat(c ? duel.remain(t) : 9); }
  glide(dt); hud(t); paint(t, dt); inNow().forEach((p) => { if (duel.people[p]) P[p].aim = look(p, P[p].x, P[p].y); tellOne(p); if (now() - P[p].toldAt > 350) tellOne(p, true); }); requestAnimationFrame(loop);
}
function beat(left) { const k = left > 3 ? 9 : Math.ceil(left); $('aim').classList.toggle('on', left <= 3 && left > 0); if (k === count) return; count = k; if (k > 0 && k < 9) { const e = $('count'); e.textContent = k; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); snd.play('beep'); } }
function hud(t) {
  const on = mode === 'play'; if ($('hud').hidden === on) $('hud').hidden = !on; if (!on) return; const go = duel.phase === 'play', s = go ? (duel.last ? '!' : Math.ceil(duel.remain(t))) : '', L = [0, 1].map((i) => [duel.self(i), duel.list(i).length]), key = `${s}|${L}|${wins}`; if (key === hudWas) return;
  const old = hudWas.split('|')[0]; hudWas = key; if (go && String(s) !== old && s <= 5 && s > 0) snd.play('tick'); if (go && String(s) !== old && s === 20) { snd.band(2, 'party'); note('20 seconds! Free your friends'); } $('time').textContent = s; $('time').classList.toggle('hot', go && (s === '!' || s <= 20));
  [0, 1].forEach((i) => { const b = document.querySelector(`.b${i}`), [n, of] = L[i]; b.querySelector('u').style.transform = `scaleX(${of ? n / of : 0})`; b.classList.toggle('low', go && !n); b.querySelector('b').innerHTML = SIDES[i] + '<em>★</em>'.repeat(wins[i]); b.querySelector('.still').textContent = !n ? 'Nobody’s normal!' : `${n} of ${of} still normal`; });
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2800); };
$('book').innerHTML = RUNES.slice(0, MAY).map((r, i) => `<span>${runeSvg(i)}${r.name}</span>`).join(''); ['r1', 'r4'].forEach((id) => { $(id).innerHTML = runeShow(2); });

/* ---------- the page around it ---------- */
function startable() { if (mode !== 'warm') return; $('start').disabled = !inNow().some((p) => here(P[p]) && ['p', 'f'].includes(P[p].how)); }
function show() { document.body.dataset.mode = mode; document.body.dataset.phase = duel.phase; $('title').hidden = $('join').hidden = $('games').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; $('card').hidden = !(mode === 'play' && duel.phase === 'ready' && duel.round === 1); $('book').hidden = !(mode === 'play' && duel.phase === 'play'); }
function start() {
  if (mode === 'play' || $('start').disabled) return; snd.start(); mode = 'play'; count = 9; [bits, words, rings].forEach((L) => { L.length = 0; }); even(); inNow().forEach((p) => Object.assign(P[p], { all: 0, lost: 0, drew: 0, missed: 0, empty: 0 }));
  wins = [0, 0]; duel.round = 1; duel.go('ready', sec() - (played++ ? 5 : 0)); snd.band(.5, 'party'); show(); // the second time the card is shorter
}
// Best of three. Between two rounds a card says how it stands and what's next, while everybody can still see what became of them.
let wins = [0, 0], nextT = 0;
function roundDone() {
  if (mode !== 'play' || duel.phase !== 'over') return; const w = duel.done.side; wins[w]++; hudWas = ''; if (wins[w] > 1) { finish(); return; }
  snd.play('fanfare'); snd.band(.5, 'party'); $('tHead').textContent = `${SIDES[w]} takes round ${duel.round}`; $('tScore').innerHTML = `<b>${wins[0]}</b><i>to</i><b>${wins[1]}</b>`; $('tNext').textContent = duel.round === 2 ? `Last round: ${ROUNDS[2].say.toLowerCase()}` : `Round 2: ${ROUNDS[1].say.toLowerCase()}`; $('turn').hidden = false; show(); inNow().forEach((p) => tellOne(p, true)); clearTimeout(nextT); nextT = setTimeout(nextRound, 6500);
}
function nextRound() { clearTimeout(nextT); if ($('turn').hidden) return; $('turn').hidden = true; if (mode !== 'play') return; [bits, words, rings].forEach((L) => { L.length = 0; }); duel.round++; count = 9; duel.go('ready', sec() - R.ready + R.go + 1.2); note(duel.round === 3 ? 'Last round' : 'Round 2'); show(); }
function lobby() { mode = 'warm'; duel.round = 1; $('turn').hidden = true; duel.go('warm', sec()); snd.band(.5, 'party'); show(); }
function finish() {
  if (mode !== 'play') return; mode = 'over'; partyAt = sec(); const { side: w, self, of } = duel.done; document.body.dataset.won = w; snd.play('fanfare'); snd.band(.5, 'party'); $('eHead').textContent = `${SIDES[w]} wins!`; $('eSub').textContent = wins[1 - w] ? 'Two rounds to one' : 'Two rounds to none';
  const row = (id, side) => { const L = duel.list(side); $(id).innerHTML = L.map((pid) => `<figure data-p="${esc(pid)}"><figcaption>${esc(nameOf(pid))}</figcaption></figure>`).join(''); $(id).className = L.length > 5 ? 'many' : ''; $(id).querySelectorAll('figure').forEach((e) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; e.prepend(c); dance(c, e.dataset.p, side, side === w); }); }; row('crowd', w); row('losers', 1 - w);
  const best = (k) => duel.list().filter((p) => P[p]).map((p) => [duel.people[p][k], p]).sort((a, b) => b[0] - a[0])[0], M = [['Biggest menace', 'hits', 'spells landed'], ['Best friend', 'frees', 'times to the rescue'], ['Best swatter', 'swats', 'spells sent back'], ['Fastest thumb', 'taps', 'taps']];
  $('medals').innerHTML = M.map(([n, k, l]) => [n, best(k), l]).filter((m) => m[1] && m[1][0] > 0).map(([n, [v, pid], l]) => `<div style="--c:${TEAM[duel.people[pid].side].c}"><small>${n}</small><b>${esc(nameOf(pid))}</b><i>${v} ${l}</i></div>`).join('');
  // For Justin: how the wands did, in numbers, to send back after trying it.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Shapes<th>Not read<th>Taps<th>Taps at nothing<th>Landed<th>Swats<th>Helped</tr>${inNow().filter((p) => duel.people[p]).map((pid) => { const p = P[pid], r = duel.people[pid]; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${p.drew}<td>${p.missed}<td>${r.taps}<td>${p.empty}<td>${r.hits}<td>${r.swats}<td>${r.frees}</tr>`; }).join('')}</table><p>Seats: ${seats}. Screen ${innerWidth} × ${innerHeight}.</p>`; $('numbers').hidden = true; inNow().forEach((p) => tellOne(p, true)); show();
}
function dance(c, pid, side, won) { const y = c.getContext('2d'), q = duel.people[pid], how = Object.fromEntries(['bubble', 'flip', 'panda', 'tiny'].map((n, i) => [n, duel.has(pid, i) ? ({ tiny: .8, bubble: .7 }[n] || 1) : 0])), go = () => { if (!c.isConnected || mode !== 'over' || !q) return; const t = sec() + pid.length; y.clearRect(0, 0, 320, 400); wizard(y, pid, 160, 380 - (won && !P[pid] ? Math.abs(Math.sin(t * 5)) * 22 : 0), 260, side, t, how, { pose: won ? 'cheer' : 'sulk' }); requestAnimationFrame(go); }; go(); }

const seat = (s) => { seats = s; try { localStorage.setItem('charm-seats', s); } catch { /* until this page closes */ } document.querySelectorAll('[data-seat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.seat === s)); };
document.querySelectorAll('[data-seat]').forEach((b) => { b.onclick = () => seat(b.dataset.seat); }); seat(seats);
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = false; start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else if (mode === 'play') { if ($('turn').hidden) duel.skip(sec()); else nextRound(); } else start(); } });
addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('charm-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), old = p.name; p.name = String(r.name).slice(0, 24); if (p.side === undefined && /^[01]$/.test(r.team)) p.side = +r.team; if (!old) { show(); if (now() > 2500) snd.joins(inNow().length); } }); Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; duel.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between duels) makes room.
  const opened = now(); setInterval(() => { if (mode === 'play') return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.CHARM = { duel, P, R, get mode() { return mode; }, start, was, sec };
