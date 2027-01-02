// The big screen of Charm: everybody on their broom, every zap, and the points. The rules are in rules.js, the drawings in art.js.
/* global CHARM_VERSION */
import { familyGame } from '../family/big.js';
import { bigCard } from '../family/card.js';
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { tag, watchFaces, bobs } from '../gameshow/faces.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { HALF } from '../pointer/fit.js';
import { makeSpots } from '../pointer/spots.js';
import { performance, setTimeout as later, clearTimeout as drop, frozen } from '../gameshow/pause.js';
import { makeClock } from '../pointer/wire.js';
import { edge, arrow } from '../pointer/edge.js';
import { makeGlide } from '../pointer/glide.js';
import { makeHealth } from '../pointer/health.js';
import { makeGame, R, X as PX, SIDES } from './rules.js';
import { cardOf, draw } from './places.js';
import { unpackBroom, tellPack, since } from './wire.js';
import { sky, hat, broom, grip, rider, skinOf, frog, bubble, zap, ringOf, star, whirl, hollow, bouncer, cloud, gloom, crown, giant, TEAM, GOLD } from './art.js';
import { PICS } from './pics.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, now = () => window.performance.now(), sec = () => performance.now() / 1000;
// The page around this one (../family/big.js) has the room, the teams, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where they point.
const family = familyGame({ game: 'charm', next, players: (all) => seen(all) }), snd = makeSound(1.5, family.sound), card = bigCard({ ink: '#241548', tint: '#F3ECFC' });
let mode = 'warm', count = 0; const P = {}, stage = $('stage'), x = stage.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = CHARM_VERSION; keepAwake();

let W = 0, H = 0; const health = makeHealth({ blunt: () => size(), name: (p) => (P[p] || {}).name || p }); // draws less sharp on a slow computer, and the letter i shows the numbers
function size() {
  const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w) * health.k; W = Math.round(w * K); H = Math.round(h * K); [stage, $('back')].forEach((c) => { c.width = W; c.height = H; }); $('back').getContext('2d').drawImage(sky(W, H), 0, 0); game.wide = W / H;
}

/* ---------- what flies around besides the zaps ---------- */
const bits = [], words = [], tapAt = {}, trails = {}; let shake = -9;
const say = (X, Y, t, color, big = 1) => { words.push({ x: X, y: Math.max(mode === 'warm' ? .5 : .2, Y), text: t, color, big: big * (game.list().length > 12 ? .7 : 1), t: sec() }); if (words.length > 22) words.shift(); };
function burst(X, Y, color, n = 16, v = .5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); bits.push({ x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: i % 3 ? color : '#fff', r: .003 + Math.random() * .006, t: sec(), l: .4 + Math.random() * .5 }); } if (bits.length > 400) bits.splice(0, bits.length - 400); }
function emit(e) {
  const t = sec(), q = e.pid && game.people[e.pid], c = q ? TEAM[q.side].c : GOLD, few = game.list().length < 13, real = P[e.pid] || P[e.by], head = q ? q.y - game.h * .75 : 0;
  if (e.type === 'zap') { snd.zap(!!P[e.pid]); burst(q.x, q.y, c, 5, .25); }
  if (e.type === 'frog') { snd.frog(!!real); burst(q.x, q.y, '#FFFFFF', 22, .6); if (few || real || e.cap) say(q.x, head, `+${e.n}`, GOLD, mode === 'warm' ? .9 : e.cap ? 2 : 1.25); if (e.cap) { snd.play('fanfare'); shake = t; burst(q.x, q.y, GOLD, 34, .9); } }
  if (e.type === 'free' && e.by !== undefined) { if (real || few) snd.pop(); burst(q.x, q.y, GOLD, 20, .55); if (P[e.pid] && P[e.by] && few) say(q.x, head, `${nameOf(e.by)} helped!`, GOLD, .8); }
  if (e.type === 'float') { tapAt[e.pid] = t; if (P[e.pid]) snd.tap(1 - game.left(e.pid)); }
  if (e.type === 'shield') { snd.block(); burst(q.x, q.y, GOLD, 10, .5); }
  if (e.type === 'star') snd.play('sparkle'); if (e.type === 'got') { snd.play('ding'); burst(q.x, q.y, GOLD, 30, .6); say(q.x, head, 'Big zap!', GOLD, 1.1); }
  if (e.type === 'boom') { snd.play('kaboom'); shake = t; burst(q.x, q.y, GOLD, 40, 1.1); } if (e.type === 'spin') { snd.miss(); }
  // What places and surprises do. Who's thrown about hears it, and nobody hears it twenty times.
  if (e.type === 'boing') { snd.boing(!!P[e.pid]); burst(e.x, e.y, '#FF9FBE', 6, .4); } if (e.type === 'port') { snd.port(!!P[e.pid]); burst(e.x, e.y, '#FFE58F', 12, .45); if (q) burst(q.x, q.y, '#FFE58F', 12, .45); if (q) trails[e.pid] = []; }
  if (e.type === 'rumble') { snd.rumble(); note('Here comes the giant frog!'); } if (e.type === 'roll') { shake = t; snd.rumble(); } if (e.type === 'crown' && q) { snd.play('ding'); burst(q.x, q.y, GOLD, 16, .5); say(q.x, head, 'Captain!', GOLD, 1); }
  if (e.type === 'all') { snd.play('fanfare'); shake = t; if (mode !== 'warm') note(`All of ${SIDES[e.side]} are frogs! +${R.all}`); }
  if (e.type === 'last') { note('A tie! The next zap wins'); snd.play('gasp'); } if (e.type === 'over') { snd.play('gasp'); later(roundDone, 900); }
  if (e.type === 'phase' && e.phase === 'play') { startedAt = t; $('count').classList.remove('on'); $('aim').classList.remove('on'); snd.band(1, 'party'); snd.play('go'); show(); }
  [e.pid, e.by].filter((p) => P[p]).forEach((p) => tellOne(p));
}
const game = makeGame({ emit, wide: innerWidth / innerHeight });
/** What else is true about somebody, added up (wire.js). */
const more = (pid, q) => (q.star ? 1 : 0) + (game.heads[q.side] === pid ? 2 : 0) + (game.hidden(pid) ? 4 : 0) + (game.giant ? 8 : 0);

/* ---------- the phones ---------- */
const ours = (X, Y) => { const w = W / H / 2; return [w + X / HALF * w, .5 + Y / HALF * w]; };
function fresh(pid) { return { pid, name: '', no: 0, x: W / H / 2, y: .5, how: 'z', heard: 0, clock: makeClock(), glide: makeGlide(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, tap: -1, wish: 0, told: '', toldAt: 0, aim: '', aimT: 0 }; }
let link = null; const here = (p) => now() - p.heard < 5000, active = (p) => here(p) && ['p', 'f'].includes(p.how);
function hear(pid, t2, straight) {
  const u = unpackBroom(t2); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; p.wish = u.wish; if (u.wide) { p.wide = u.wide; p.off = u.miss; } p.rtt = u.rtt;
  if (u.list.length) { health.heard(pid, { straight, rtt: u.rtt, no: u.no }, t); p.glide.hear(u.list.map((s) => { const [x, y] = ours(s.x, s.y); return { x, y, t: s.t }; }), t, straight); if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) { p.late += (t - p.clock.at(last.t) - p.late) * .05; if (p.no && u.no > p.no + 1) p.lost += Math.max(0, u.no - p.no - u.list.length); p.all += u.no - p.no; p.no = u.no; [p.x, p.y] = ours(last.x, last.y); } }
  if (u.how !== 'a') game.point(pid, p.x, p.y);
  // A tap counts once. The first word from a phone after this page was opened only says which number it's at. While it's paused nothing counts.
  if (u.tap !== p.tap) { const n = p.tap < 0 ? 0 : Math.min(6, since(u.tap, p.tap)); p.tap = u.tap; if (n && !frozen() && active(p)) { for (let i = 0; i < n; i++) game.tap(pid, sec()); tellOne(pid, true); } }
}
const counting = (t) => mode === 'play' && game.phase === 'ready' && !card.up && game.remain(t) <= R.go;
function tellOne(pid, again) {
  const p = P[pid], q = game.people[pid]; if (!p || !link || !p.name || !q) return; const t = sec(), s = q.side, L = [0, 1].map((i) => game.pts[i]), ph = mode === 'over' || between ? 'over' : mode === 'warm' ? 'warm' : card.up ? 'rest' : game.phase === 'play' ? 'play' : 'count';
  // Whom a tap would zap. It stays with somebody for a moment, so the name on the phone doesn't flicker.
  const a = game.aim(pid); if (a !== p.aim && (t > p.aimT + .45 || !a || (game.people[p.aim] || {}).frog)) { p.aim = a; p.aimT = t; } const sick = game.sick(pid);
  const text2 = tellPack({ phase: ph, side: s, me: q.frog ? 'p' : 'f', aim: p.aim ? nameOf(p.aim) : '', sick: sick ? nameOf(sick) : '', is: more(pid, q), last: game.last ? 2 : game.phase === 'play' && mode === 'play' && game.worth(t) > 1 ? 1 : 0, round: game.round, kind: game.kind.n, us: L[s], them: L[1 - s], hits: q.hits, frees: q.frees, won: game.done ? game.done.side : 0, all: mode === 'over' ? 1 : 0, wait: card.up && lastOne(pid) ? 1 : 0 });
  if (text2 === p.told && !again) return; p.told = text2; p.toldAt = now(); link.tell(pid, text2);
}

/* ---------- who's on which side ---------- */
// They picked it on the family's page (family.side). The computer fills both sides up, so there's always somebody to help and somebody to zap, also for one player.
function even() {
  for (const pid of inNow()) { const p = P[pid], f = family.side(pid), n = [0, 1].map((s) => inNow().filter((o) => P[o].side === s).length); if (f === 0 || f === 1) p.side = f; else if (p.side === undefined) p.side = n[0] <= n[1] ? 0 : 1; const q = game.people[pid]; if (active(p)) { if (!q || !q.on || q.side !== p.side) { if (q && q.side !== p.side) game.drop(pid); game.join(pid, p.side); } } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000 || p.how === 'z')) game.away(pid); }
  const n = [0, 1].map((s) => inNow().filter((p) => P[p].side === s && (game.people[p] || {}).on).length), most = Math.max(...n, R.least); for (const s of [0, 1]) { const L = game.list(s).filter((p) => game.people[p].bot), need = most - n[s]; for (let i = L.length; i < need; i++) { let k = 1; while (game.people[`bot${s}${k}`]) k++; game.join(`bot${s}${k}`, s, true); } L.slice(Math.max(0, need)).forEach((p) => game.drop(p)); }
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(X, Y, s, px, color, a = 1) { x.save(); x.globalAlpha = a; x.font = `800 ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * .26; const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.strokeStyle = color === '#FFFFFF' || color === GOLD || color === '#E2D0FF' ? '#1E1140' : '#fff'; x.strokeText(s, X, Y); x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
// The computer's players are people from the family's cast, never bobbleheads: those are for whoever is really here.
const CAST = [['Luz', 'Lola', 'Boyet', 'Tito'], ['Tintin', 'Kuya', 'Ate', 'Mimi']], castOf = (pid) => +pid.slice(4) - 1, nameOf = (pid) => (P[pid] ? P[pid].name : [...CAST[+pid[3]], ...CAST[1 - pid[3]]][castOf(pid) % 8]);
const ease = {}; // how somebody hangs on their broom: which way, how far over, how much of a frog. None of it jumps
function person(pid, t, dt) {
  const q = game.people[pid]; if (!q) return; const real = !!P[pid], T = TEAM[q.side], h = game.h * H, u = h / 200, e = ease[pid] || (ease[pid] = { dir: q.side ? -1 : 1, tilt: 0, frog: 0, near: 0 }), k = 1 - Math.exp(-dt * 9), end = mode === 'over' || between, pose = end ? (game.done.side === q.side ? 'cheer' : 'sulk') : 'ride';
  if (Math.abs(q.vx) > .09) e.dir = q.vx > 0 ? 1 : -1; e.tilt += ((q.frog ? Math.sin(t * 2 + q.x) * .12 : Math.max(-.42, Math.min(.42, q.vy * e.dir * .6 + q.vx * .16))) - e.tilt) * k; e.frog += ((q.frog ? 1 : 0) - e.frog) * k;
  const X = q.x * H, Y = q.y * H + Math.sin(t * 2.2 + q.hy * 9) * h * .03, dir = e.dir, tap = tapAt[pid] && t - tapAt[pid] < .16 ? 1 - (t - tapAt[pid]) / .16 : 0;
  // What a broom leaves behind it.
  const hid = game.hidden(pid) && !end, L = trails[pid] || (trails[pid] = []); if (!q.frog && !hid && dt) { L.unshift([X - dir * h * .42, Y + h * .22]); if (L.length > 16) L.pop(); } else L.length = 0; for (let i = 2; i < L.length; i += 2) { const z = 1 - i / L.length; x.globalAlpha = .55 * z; x.fillStyle = i % 4 ? T.c : q.star ? GOLD : T.l; x.beginPath(); x.arc(L[i][0], L[i][1] + Math.sin(i * 2 + t * 9) * h * .03, h * .065 * z, 0, TAU); x.fill(); } x.globalAlpha = 1;
  const is = real ? bobs.head(pid, T.c) : null, face = (v) => { const s = is.size * v; x.drawImage(is.c || is.src, -is.x * v, (-64 - is.y) * v, s, s); };
  x.save(); x.translate(X, Y); x.rotate(e.tilt); x.scale(1 + tap * .08, 1 + tap * .08); x.translate(0, h * .5);
  if (q.frog) { const z = .78; x.save(); x.translate(0, -h * .1); frog(x, 0, 0, h * z, t + q.x, real ? face : null, dir); hat(x, is ? (is.mid - is.x) * u * z : 0, (is ? -64 - is.y + is.top + 15 : -187) * u * z, u * z * (is ? .72 : .5), q.side, Math.sin(t * 1.7) * .05); x.restore(); }
  else {
    if (real) { const j = pose === 'cheer' ? -Math.abs(Math.sin(t * 5.2)) * 24 : 0, a = pose === 'cheer' ? Math.sin(t * 5.2) * .09 : 0; bobs.draw(x, pid, 0, 0, h, { t: 0, pose: pose === 'ride' ? 'stand' : pose, speed: 0, shirt: T.c, ...(pose === 'ride' ? {} : { t }) }); hat(x, (is.mid - is.x) * u + a * 70 * u, (-76 + j - is.y + is.top + 17) * u, u * .86, q.side, a); }
    else { x.save(); x.scale(u * dir, u); rider(x, castOf(pid), q.side, pose); x.restore(); hat(x, (pose === 'ride' ? 7 * dir : pose === 'sulk' ? 6 * dir : 0) * u, -151 * u, u * .86, q.side, Math.sin(t * 1.7 + q.hy * 5) * .04); }
    x.save(); x.scale(u, u); broom(x, q.side, dir); if (pose !== 'cheer') grip(x, real ? is.skin || '#F0C39C' : skinOf(castOf(pid), q.side), dir); if (q.star) star(x, dir * 96, -78, 21, t); x.restore(); if (!end && game.heads[q.side] === pid) crown(x, real ? (is.mid - is.x) * u : 7 * dir * u, (real ? -76 - is.y + is.top + 17 : -151) * u - u * 84, u * .95, t);
  } x.restore();
  if (q.frog) { const left = game.left(pid), held = t - (q.held || 0) < .15; e.near += ((held ? 1 : 0) - e.near) * k; bubble(x, X, Y, h * .6, t + q.x * 3, left); if (left < 1) { x.save(); x.lineCap = 'round'; x.strokeStyle = GOLD; x.lineWidth = h * (.06 + .03 * e.near); x.beginPath(); x.arc(X, Y, h * .68, -TAU / 4, -TAU / 4 + TAU * (1 - left)); x.stroke(); x.restore(); } }
  // Just freed: nothing sticks for a moment.
  if (q.safe > 0 && !end) { const z = q.safe / R.safe; x.save(); x.globalAlpha = Math.min(1, z * 3) * (.75 + .25 * Math.sin(t * 9)); x.strokeStyle = GOLD; x.lineWidth = h * .035; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 1.6; x.beginPath(); x.arc(X, Y, h * .7, a, a + .72); x.stroke(); } x.restore(); }
}
// Where to point while phones find out how somebody aims (../pointer/setup.js), and the ring around the number of the countdown.
const targets = makeSpots({ ink: '#33205A' });
const aimHere = (t) => targets.show((mode === 'over' ? [] : inNow()).filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: TEAM[P[id].side || 0].c })), { middle: !counting(t) });
function ring(t) { if (!counting(t)) return; const r = H * .24; x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, TAU); x.stroke(); } x.restore(); }
// The same paper as on every winner's screen.
const PAPER = ['#FFC93C', '#FFFFFF', '#FF8A7D', '#7FE3D9', '#CDB2F0']; let partyAt = 0;
function confetti(t) { const k = t - partyAt; if (k > 14) return; for (let i = 0; i < 130; i++) { const s = (i * .6180339) % 1, late = (i * .7548776) % 1 * 4, a = k - late; if (a < 0) continue; const y = -.05 + a * (.17 + s * .13), X = ((i * .3819660) % 1) * W / H + Math.sin(a * 2 + i) * .03; if (y > 1.05) continue; x.save(); x.translate(X * H, y * H); x.rotate(a * (2 + s * 3) + i); x.scale(1, Math.cos(a * 5 + i)); x.fillStyle = PAPER[i % 5]; x.fillRect(-H * .007, -H * .0045, H * .014, H * .009); x.restore(); } }
// Fireflies over the meadow. They go on and off one by one.
function flies(t) { const w = W / H; x.fillStyle = '#FFE38F'; for (let i = 0; i < 22; i++) { const on = Math.max(0, Math.sin(t * (.5 + i % 5 * .13) + i * 2.3)); if (on < .05) continue; const X = w * ((i * .618) % 1) + Math.sin(t * .31 + i * 1.7) * .06, Y = .5 + .4 * ((i * .381) % 1) + Math.sin(t * .43 + i * 2.9) * .03; x.beginPath(); x.arc(X * H, Y * H, H * .0048 * on, 0, TAU); x.fill(); } }
// The place they're in, behind the people: hollow trees and mushrooms. And what comes in front of them: clouds, the giant frog and the dark.
let dusky = 0; const LIT = () => Math.max(.2, .36 - .014 * inNow().length), lit = (q) => inNow().some((p) => { const o = game.people[p]; return o && o.on && Math.hypot(o.x - q.x, o.y - q.y) < LIT() * .8; });
function scene(t, end) { if (end) return; game.holes.forEach((o) => hollow(x, o.x * H, o.y * H, o.r * H, H, t)); [...game.caps].sort((a, b) => a.y - b.y).forEach((c) => bouncer(x, c.x * H, c.y * H, c.r * H, .955 * H, Math.max(0, 1 - (t - c.hit) / .7), t)); }
function overhead(t, L) {
  const g = game.giant; if (g) { const r = PX.big * H; if (g.go) { const q = (t - g.from) * 2.1, up = Math.sin(q) * Math.cos(q) > 0 ? 1 : -1, air = Math.abs(Math.sin(q)); giant(x, g.x * H, g.y * H, r, -g.dir * up * .22 * air, t, g.dir, air * 2 - 1); } else { const k = Math.min(1, (t - g.t) * 3), X = g.dir > 0 ? 0 : W; giant(x, X - g.dir * r * (1 - k * .75), g.y * H + Math.sin(t * 9) * r * .05, r, g.dir * (.35 + .1 * Math.sin(t * 5)), t, g.dir); } }
  for (const c of game.clouds) cloud(x, c.x * H, c.y * H, c.r * H, t + c.i * 3, .9);
  // Somebody in a cloud still has to find themselves: a faint ring in their color, which the others have to look hard for.
  for (const p of inNow()) { const q = game.people[p]; if (q && q.on && game.hidden(p)) { x.save(); x.globalAlpha = .55; x.strokeStyle = TEAM[q.side].c; x.lineWidth = H * .004; x.beginPath(); x.arc(q.x * H, q.y * H, game.h * H * .3, 0, TAU); x.stroke(); x.restore(); } }
  // Lights out: a light around everybody who's here, and now and then the moon comes out for a moment. The others are only a glint.
  const since = (t - startedAt) % 11, flash = game.phase === 'play' && since > 9.6 ? Math.sin((since - 9.6) / 1.4 * Math.PI) : 0; dusky = game.kind.place !== 'dark' || mode === 'warm' ? 0 : Math.min(game.phase === 'play' ? (t - startedAt) / .8 : .25, 1) * .93 * (1 - flash * .8);
  if (dusky > .01) { const l = LIT() * H; gloom(x, W, H, [...inNow().map((p) => game.people[p]).filter((q) => q && q.on).map((q) => [q.x * H, q.y * H, l]), ...game.bolts.map((b) => [b.x * H, b.y * H, H * .09]), ...game.booms.map((b) => [b.x * H, b.y * H, H * .5]), ...(game.star ? [[game.star.x * H, game.star.y * H, H * .1]] : [])], dusky); for (const p of L) { const q = game.people[p]; if (!q.bot || q.frog || lit(q)) continue; x.fillStyle = TEAM[q.side].c; x.globalAlpha = .35 + .35 * Math.sin(t * 4 + q.hy * 20); x.beginPath(); x.arc(q.x * H, q.y * H, H * .006, 0, TAU); x.fill(); } x.globalAlpha = 1; }
}
let startedAt = 0;
function paint(t, dt) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); flies(t); const end = mode === 'over' || between, sh = t - shake; if (end) confetti(t); if (sh < .45 && sh >= 0) x.translate(Math.sin(sh * 70) * H * .01 * (1 - sh / .45), Math.cos(sh * 58) * H * .008 * (1 - sh / .45));
  const many = game.list().length > 12, r = game.h * H; scene(t, end); game.winds.forEach((o) => whirl(x, o.x * H, o.y * H, R.wind * .8 * H, t + o.t));
  // Where everybody points: a small ring in their color, and a line of dots from their broom to it.
  if (!end && game.phase !== 'ready') for (const pid of inNow()) { const p = P[pid], q = game.people[pid]; if (!q || !q.on || !active(p)) continue; const [gx, gy] = p.glide.at(now()), E = edge(gx, gy, { w: W / H, top: .13, bottom: .05 }), X = E.x * H, Y = E.y * H, d = Math.hypot(X - q.x * H, Y - q.y * H); x.save(); x.strokeStyle = TEAM[q.side].c; x.lineCap = 'round'; if (d > r * .7) { x.globalAlpha = many ? .4 : .75; x.strokeStyle = '#fff'; x.lineWidth = H * .005; x.setLineDash([.1, H * .018]); x.beginPath(); x.moveTo(q.x * H + (X - q.x * H) * r * .6 / d, q.y * H + (Y - q.y * H) * r * .6 / d); x.lineTo(X, Y); x.stroke(); x.setLineDash([]); } x.globalAlpha = 1; for (const [c, w] of [['#fff', .009], [TEAM[q.side].c, .005]]) { x.strokeStyle = c; x.lineWidth = H * w; x.beginPath(); x.arc(X, Y, H * (many ? .009 : .012), 0, TAU); x.stroke(); } if (E.off) arrow(x, X, Y, E.a, H * .012, TEAM[q.side].c); x.restore(); }
  if (game.star) star(x, game.star.x * H, game.star.y * H, r * .3 * Math.min(1, (t - game.star.t) * 4), t);
  const L = game.list().sort((a, b) => !!P[a] - !!P[b] || game.people[a].y - game.people[b].y); L.forEach((p) => person(p, t, dt));
  if (!end) overhead(t, L);
  // Whom a tap would zap: a ring around them, for everybody who's here, as long as it doesn't get crowded.
  if (!many && !end && game.phase !== 'ready') for (const pid of inNow()) { const q = game.people[pid], o = game.people[P[pid].aim]; if (!q || !o || q.frog || o.frog || !active(P[pid])) continue; x.save(); x.strokeStyle = TEAM[q.side].l; x.lineWidth = H * .005; x.setLineDash([H * .016, H * .012]); x.lineDashOffset = -t * H * .05; x.beginPath(); x.arc(o.x * H, o.y * H, r * .66, 0, TAU); x.stroke(); x.restore(); }
  game.bolts.forEach((b) => zap(x, [[b.x, b.y], ...b.L].map((v) => [v[0] * H, v[1] * H]), Math.max(.0145, game.h * .115) * H, b.side, t)); game.booms.forEach((b) => ringOf(x, b.x * H, b.y * H, (R.boom + game.h * .3) * H, b.side, Math.min(1, (t - b.t) / .4)));
  L.forEach((p) => { const q = game.people[p]; if (!end && !P[p] && (game.hidden(p) || (dusky > .3 && !lit(q)))) return; text(q.x * H, (q.y + game.h * .66) * H, nameOf(p), H * Math.max(.02, Math.min(.027, game.h * .17)) * (P[p] ? 1.12 : .95), '#FFFFFF', P[p] ? 1 : .85); });
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } x.fillStyle = b.c; x.beginPath(); x.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .25 * k * k) * H, Math.max(.5, b.r * H * (1 - k / b.l)), 0, TAU); x.fill(); }
  ring(t); for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.1) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .06 * (1 - (1 - k / 1.1) ** 2)) * H, w.text, H * .036 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.1 - k) * 3)); }
}

/* ---------- the clock of it all ---------- */
let before = 0, evenAt = 0, hudWas = '';
function loop(at) {
  if (at) health.frame(at);
  const t = sec(), dt = Math.min(.1, t - before); before = t; if (t - evenAt > .3) { evenAt = t; even(); steps(); }
  if (card.up) { game.hold(t); const L = notReady(); card.wait(L.map((p) => P[p].name)); if (!L.length && inNow().length && cardTill > t + .9 && t > cardFrom + 1) cardTill = t + .9; if (t > cardTill) { card.hide(); count = 9; show(); } }
  if (mode !== 'over' && !between) for (let left = dt; left > 0; left -= .02) game.step(t, Math.min(.02, left)); const c = counting(t); if (mode === 'play' && !between) beat(c ? game.remain(t) : 9);
  hud(t); paint(t, dt); aimHere(t); inNow().forEach((p) => { tellOne(p); if (now() - P[p].toldAt > 350) tellOne(p, true); }); requestAnimationFrame(loop);
}
function beat(left) { const k = left > 3 ? 9 : Math.ceil(left); $('aim').classList.toggle('on', left <= 3 && left > 0); if (k === count) return; count = k; if (k > 0 && k < 9) { const e = $('count'); e.textContent = k; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); snd.play('beep'); } }
function hud(t) {
  const on = mode !== 'warm'; if ($('hud').hidden === on) $('hud').hidden = !on; if (!on) return; const go = game.phase === 'play' && !between && mode === 'play', s = go ? (game.last ? '!' : Math.ceil(game.remain(t))) : '', L = game.pts, key = `${s}|${L}|${wins}`; if (key === hudWas) return;
  const old = hudWas.split('|'); hudWas = key; if (go && String(s) !== old[0] && s <= 5 && s > 0) snd.play('tick'); if (go && String(s) !== old[0] && s === R.twice) { snd.band(2, 'party'); snd.play('alarm'); note(`${R.twice} seconds! Every zap is 2 points`); } $('time').textContent = s === '' ? '' : s === '!' ? 'Tie!' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('time').classList.toggle('hot', go && (s === '!' || s <= R.twice));
  const was = (old[1] || '').split(','), top = Math.max(1, ...L); [0, 1].forEach((i) => { const b = document.querySelector(`.l${i}`), e = b.querySelector('strong'); b.querySelector('i').style.transform = `scaleX(${L[i] / top})`; if (String(L[i]) !== was[i]) { e.textContent = L[i]; e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } document.querySelectorAll(`.n${i} .pips i`).forEach((o, k) => o.classList.toggle('on', k < wins[i])); });
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
const able = () => inNow().filter((p) => active(P[p])), notReady = () => able().filter((p) => P[p].wish !== game.round), lastOne = (pid) => { const L = notReady(); return L.length === 1 && L[0] === pid; };
// What Next does now, in the dock, in the command center and on the host's phone.
function steps() {
  const L = able(), all = Object.keys(names), on = `Round ${game.round} of 3`; if (mode === 'warm') { const off = all.filter((p) => !P[p] || !active(P[p])).map((p) => names[p].name), w = !all.length ? 'Waiting for the players' : off.length ? `Waiting for ${off.length > 3 ? `${off.length} players` : off.join(', ')}` : 'Everybody’s in the air'; if ($('wait').textContent !== w) $('wait').textContent = w; }
  family.step(mode === 'warm' ? { go: L.length ? 'Start the game' : '', now: 'Practice round', why: 'Somebody has to line up their phone first' } : mode === 'over' ? { now: 'The winners' } : between ? { go: 'Next round', now: on } : card.up ? { go: 'Start the round', now: on } : { now: on });
  if (mode === 'warm' && L.length && all.every((p) => P[p] && P[p].wish === 9)) start(); // everybody tapped Skip
}
function next() { if (mode === 'warm') start(); else if (mode === 'play') { if (between) nextRound(); else if (card.up) cardTill = 0; } steps(); }
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('result').hidden = !(mode === 'over' || between); }
function start() { if (mode !== 'warm' || !able().length) return; snd.start(); family.begin(); mode = 'play'; even(); wins = [0, 0]; whole = [0, 0]; rest(1); }
// What this night has had already, also after a reload, so no round comes twice.
let had = [], match = []; const deck = []; // deck = only for the tests: which rounds come next try { had = JSON.parse(sessionStorage.getItem('charm-night')) || []; } catch { /* none yet */ }
function pick(k) { if (k === 1) match = []; if (deck.length) return deck.shift(); let n = draw(k, had, match); if (had.includes(n)) { had = [0]; n = draw(k, had, match); } had.push(n); match.push(n); try { sessionStorage.setItem('charm-night', JSON.stringify(had)); } catch { /* private window */ } return n; }
// The card before a round, as in Haul: everybody reads it and taps "I'm ready".
let cardFrom = 0, cardTill = 0;
function rest(k) { [bits, words].forEach((L) => { L.length = 0; }); between = false; count = 9; game.round = k; game.kind = pick(k); cardFrom = sec(); cardTill = cardFrom + 45; game.go('ready', cardFrom); const C = cardOf(game.kind.n); card.show({ small: `Round ${k} of 3`, name: C.name, boxes: C.boxes.map(([pic, t]) => ({ pic: PICS[pic](), text: t })), tells: C.tells }); snd.band(.5, 'party'); show(); inNow().forEach((p) => tellOne(p, true)); }
// Best of three. After each round a card says who took it, in the words every game uses.
let wins = [0, 0], whole = [0, 0], nextT = 0, between = false; // whole = the side's share of the points, over all rounds
function result(all) {
  const w = game.done.side, n = game.done.pts, best = (title, k) => { const top = Math.max(0, ...inNow().map((p) => (game.people[p] || {})[k] || 0)), L = top ? inNow().filter((p) => (game.people[p] || {})[k] === top).slice(0, 2) : []; return L.length ? `<p><small>${title}</small><span>${L.map((p) => esc(nameOf(p))).join(', ')}</span><b>${top}</b></p>` : ''; };
  const e = $('result'); e.className = `t${w}`; e.querySelector('h1').textContent = all ? `${SIDES[w]} wins it all!` : `${SIDES[w]} takes it!`; e.querySelector('p').textContent = `${n[w]} ${n[w] === 1 ? 'point' : 'points'} to ${n[1 - w]}. ${all ? `${wins[w]} rounds to ${wins[1 - w]}.` : 'First to 2 rounds.'}`;
  $('best').innerHTML = best('Most zaps', 'hits') + best('Most friends freed', 'frees');
}
function roundDone() {
  if (mode !== 'play' || game.phase !== 'over') return; const w = game.done.side, all = ++wins[w] > 1, n = game.done.pts; [0, 1].forEach((i) => { whole[i] += n[i] / Math.max(1, n[0] + n[1]); }); hudWas = ''; partyAt = sec(); $('note').classList.remove('on'); words.length = 0; result(all); snd.play('fanfare'); snd.band(.5, 'party');
  if (all) mode = 'over'; else { between = true; drop(nextT); nextT = later(nextRound, 7000); } show(); steps(); inNow().forEach((p) => tellOne(p, true));
  // The points go to the family's leaderboard as soon as there's a winner. Who won two rounds always has more than who won one.
  if (all) family.over([0, 1].map((i) => ({ name: SIDES[i], score: wins[i] * 200 + Math.round(whole[i] * 50), people: inNow().filter((p) => P[p].side === i && game.people[p]) })));
}
function nextRound() { drop(nextT); if (between && mode === 'play') rest(game.round + 1); }

game.go('warm', sec()); snd.band(.5, 'party'); show(); addEventListener('resize', size); size(); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
const names = {}; function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); if (!had && now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); }
family.ready.then(() => { link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  setInterval(() => { if (mode === 'play') return; Object.keys(P).forEach((p) => { if (now() - P[p].heard > 120e3) out(p); }); }, 10e3); }, () => {});
if (rehearsal) window.CHARM = { game, P, R, get mode() { return mode; }, get card() { return card.up; }, start, next, sec, deck };
