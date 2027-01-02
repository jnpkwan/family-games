// The big screen of Conjure: the night sky with the two creatures that are asleep in it, everybody on their broom, and the lines they trace. The rules are in rules.js, the drawings in art.js.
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
import { makeGame, R, F, SIDES } from './rules.js';
import { CREATURES } from './creatures.js';
import { unpackBroom, tellPack, since } from './wire.js';
import { sky, dawn, hat, broom, grip, rider, skinOf, creature, light, dotted, glint, comet, TEAM, TONES, GOLD } from './art.js';
import { cardOf } from './pics.js';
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

/* ---------- what flies around besides the people ---------- */
const bits = [], words = [], tapAt = {}, trails = {}, fliers = [], broke = [0, 0], fresh_ = [-99, -99]; let shake = -9, tradeT = -99, ruin = [-99, -99]; // fliers = creatures that are awake. fresh_ = since when a side's sky is a new one. ruin = since when its drawing falls apart for good
const say = (X, Y, t, color, big = 1) => { words.push({ x: X, y: Math.max(mode === 'warm' ? .5 : .2, Y), text: t, color, big: big * (game.list().length > 12 ? .7 : 1), t: sec() }); if (words.length > 22) words.shift(); };
function burst(X, Y, color, n = 16, v = .5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); bits.push({ x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: i % 3 ? color : '#fff', r: .003 + Math.random() * .006, t: sec(), l: .4 + Math.random() * .5 }); } if (bits.length > 500) bits.splice(0, bits.length - 500); }
// The lines of a piece fall down as sparks.
const shatter = (s, L, color = TEAM[s].c) => L.forEach((i) => { const o = game.skies[s][i]; if (o) for (const u of [.15, .5, .85]) { const m = game.at(s, game.along(o, u)); burst(m.x, m.y, color, 5, .3); } });
const nameOfAnimal = (k) => CREATURES[k].name.replace('The', 'the');
function emit(e) {
  const t = sec(), q = e.pid && game.people[e.pid], s = e.side, c = q ? TEAM[q.side].c : GOLD, few = game.list().length < 13, real = !!P[e.pid], head = q ? q.y - .07 : 0;
  if (e.type === 'grip' && real) snd.grip();
  if (e.type === 'line') { snd.line(game.skies[s].filter((o) => o.done).length, e.gold, real); burst(e.x, e.y, e.gold ? GOLD : TEAM[s].c, e.gold ? 20 : 9, e.gold ? .5 : .32); if (e.gold && few && real) say(e.x, e.y - .03, 'Together!', GOLD, .9); }
  if (e.type === 'awake') { fliers.push({ side: s, kind: e.kind, t, last: !!e.last, count: game.count[s] }); if (fliers.length > 4) fliers.shift(); snd.roar(); shake = t; const m = game.middle(s); burst(m.x, m.y, TEAM[s].c, 46, .9); burst(m.x, m.y, GOLD, 24, .7); note(`${SIDES[s]} woke ${nameOfAnimal(e.kind)}!`); fresh_[s] = t; }
  if (e.type === 'blown') { broke[s]++; later(() => { snd.blow(); shake = sec(); }, 1300); }
  if (e.type === 'star') snd.play('sparkle'); if (e.type === 'got') { snd.play('ding'); burst(e.x, e.y, GOLD, 22, .5); if (real && few) say(e.x, e.y - .05, 'Got it!', GOLD, .9); } if (e.type === 'throw') snd.throw(real); if (e.type === 'burst') { snd.pop(); burst(e.x, e.y, GOLD, 28, .7); if (real || few) say(e.x, e.y - .03, 'Saved!', '#FFFFFF', .9); }
  if (e.type === 'crash') { burst(e.x, e.y, GOLD, 30, .8); if (e.n) { broke[s]++; shatter(s, e.pieces); snd.crash(e.n); shake = t; say(e.x, e.y - .04, `${e.n} ${e.n > 1 ? 'lines' : 'line'} broken!`, GOLD, 1.1); } else snd.miss(); }
  if (e.type === 'wild') { snd.play('gasp'); note({ turn: 'The sky turns!', trade: 'The sides trade drawings!', rain: 'It’s raining stars!' }[e.wild]); if (e.wild === 'trade') { tradeT = t; snd.play('whoosh'); } }
  if (e.type === 'over') { const d = game.done; if (!d.woke) { note('The sun comes up!'); snd.play('gasp'); later(() => { if (game.phase !== 'over') return; fliers.push({ side: d.side, kind: game.whoOf(d.side), t: sec(), last: true, calm: true }); snd.roar(); const m = game.middle(d.side); burst(m.x, m.y, TEAM[d.side].c, 40, .8); }, 900); } else ruin[1 - d.side] = t + 1.9; if (d.woke) later(() => { snd.blow(); shake = sec(); shatter(1 - d.side, game.skies[1 - d.side].map((o, i) => (o.done || o.a + o.b > .05 ? i : -1)).filter((i) => i >= 0)); }, 1900); later(roundDone, d.woke ? 3600 : 2500); }
  if (e.type === 'phase' && e.phase === 'play') { $('count').classList.remove('on'); $('aim').classList.remove('on'); snd.band(1, 'party'); snd.play('go'); show(); }
  if (e.type === 'phase') { fliers.length = 0; ruin = [-99, -99]; tradeT = -99; }
  if (P[e.pid]) tellOne(e.pid);
}
const game = makeGame({ emit, wide: innerWidth / innerHeight }), KINDS = Object.keys(CREATURES);

/* ---------- the phones ---------- */
const ours = (X, Y) => { const w = W / H / 2; return [w + X / HALF * w, .5 + Y / HALF * w]; };
function fresh(pid) { return { pid, name: '', no: 0, x: W / H / 2, y: .5, how: 'z', heard: 0, clock: makeClock(), glide: makeGlide(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, tap: -1, wish: 0, told: '', toldAt: 0, me: '', meT: 0, mate: '', trace: 0 }; }
let link = null; const here = (p) => now() - p.heard < 5000, active = (p) => here(p) && ['p', 'f'].includes(p.how);
function hear(pid, t2, straight) {
  const u = unpackBroom(t2); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; p.wish = u.wish; if (u.wide) { p.wide = u.wide; p.off = u.miss; } p.rtt = u.rtt;
  if (u.list.length) { health.heard(pid, { straight, rtt: u.rtt, no: u.no }, t); p.glide.hear(u.list.map((s) => { const [x, y] = ours(s.x, s.y); return { x, y, t: s.t }; }), t, straight); if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) { p.late += (t - p.clock.at(last.t) - p.late) * .05; if (p.no && u.no > p.no + 1) p.lost += Math.max(0, u.no - p.no - u.list.length); p.all += u.no - p.no; p.no = u.no; [p.x, p.y] = ours(last.x, last.y); } }
  p.down = u.down && active(p); if (u.how !== 'a') game.point(pid, p.x, p.y, p.down && u.tap === p.tap); // the tap comes first: it may be for a star
  // A tap counts once. The first word from a phone after this page was opened only says which number it's at. While it's paused nothing counts.
  if (u.tap !== p.tap) { const n = p.tap < 0 ? 0 : Math.min(6, since(u.tap, p.tap)); p.tap = u.tap; if (n && !frozen() && active(p)) { for (let i = 0; i < n; i++) game.tap(pid, sec()); tapAt[pid] = sec(); game.point(pid, p.x, p.y, p.down); tellOne(pid, true); } }
}
const DAWN = 15, counting = (t) => mode === 'play' && game.phase === 'ready' && !card.up && game.remain(t) <= R.go;
function tellOne(pid, again) {
  const p = P[pid], q = game.people[pid]; if (!p || !link || !p.name || !q) return; const t = sec(), ph = mode === 'over' || between ? 'over' : mode === 'warm' ? 'warm' : card.up ? 'rest' : game.phase === 'play' ? 'play' : 'count';
  // What they can do stays for a moment, so the words on the phone don't flicker.
  const [me, mate] = game.state(pid); if ((me !== p.me || mate !== p.mate) && (t > p.meT + .3 || me === 's' || p.me === 's')) { p.me = me; p.mate = mate; p.meT = t; }
  const text2 = tellPack({ phase: ph, side: q.side, me: p.me, friend: p.mate ? nameOf(p.mate) : '', last: game.phase === 'play' && mode === 'play' && game.remain(t) <= DAWN ? 1 : 0, round: game.round, kind: KINDS.indexOf(game.seq[0]), lines: q.lines, caught: q.caught, broke: broke[q.side] % 36, won: game.done ? game.done.side : 0, woke: game.done && game.done.woke ? 1 : 0, all: mode === 'over' ? 1 : 0, wait: card.up && lastOne(pid) ? 1 : 0 });
  if (text2 === p.told && !again) return; p.told = text2; p.toldAt = now(); link.tell(pid, text2);
}

/* ---------- who's on which side ---------- */
// They picked it on the family's page (family.side). The computer fills both sides up, so there's always a friend for a golden line and somebody to race, also for one player.
function even() {
  for (const pid of inNow()) { const p = P[pid], f = family.side(pid), n = [0, 1].map((s) => inNow().filter((o) => P[o].side === s).length); if (f === 0 || f === 1) p.side = f; else if (p.side === undefined) p.side = n[0] <= n[1] ? 0 : 1; const q = game.people[pid]; if (active(p)) { if (!q || !q.on || q.side !== p.side) { if (q && q.side !== p.side) game.drop(pid); game.join(pid, p.side); } } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000 || p.how === 'z')) game.away(pid); }
  const n = [0, 1].map((s) => inNow().filter((p) => P[p].side === s && (game.people[p] || {}).on).length), most = Math.max(...n, R.least); for (const s of [0, 1]) { const L = game.list(s).filter((p) => game.people[p].bot), need = most - n[s]; for (let i = L.length; i < need; i++) { let k = 1; while (game.people[`bot${s}${k}`]) k++; game.join(`bot${s}${k}`, s, true); } L.slice(Math.max(0, need)).forEach((p) => game.drop(p)); }
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(X, Y, s, px, color, a = 1) { x.save(); x.globalAlpha = a; x.font = `800 ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * .26; const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.strokeStyle = color === '#FFFFFF' || color === GOLD || color === '#E2D0FF' ? '#1E1140' : '#fff'; x.strokeText(s, X, Y); x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
// The computer's players are people from the family's cast, never bobbleheads: those are for whoever is really here.
const CAST = [['Luz', 'Lola', 'Boyet', 'Tito'], ['Tintin', 'Kuya', 'Ate', 'Mimi']], castOf = (pid) => +pid.slice(4) - 1, nameOf = (pid) => (P[pid] ? P[pid].name : [...CAST[+pid[3]], ...CAST[1 - pid[3]]][castOf(pid) % 8]);
const ease = {}; // how somebody hangs on their broom: which way and how far over. None of it jumps
// The tip of their broom is where they point, and that's what draws. In a person of 200 tall with their feet at 0,0 it's at TIP.
const TIP = [86, -60];
function person(pid, X, Y, t, dt, end) {
  const q = game.people[pid]; if (!q) return; const real = !!P[pid], T = TEAM[q.side], h = game.h * H, u = h / 200, e = ease[pid] || (ease[pid] = { x: X, y: Y, vx: 0, vy: 0, dir: q.side ? -1 : 1, tilt: 0, on: 0 }), k = 1 - Math.exp(-dt * 7), busy = !!q.grip, pose = end ? (game.done && game.done.side === q.side ? 'cheer' : 'sulk') : 'ride';
  if (dt) { e.vx += ((X - e.x) / dt / H - e.vx) * k; e.vy += ((Y - e.y) / dt / H - e.vy) * k; } e.x = X; e.y = Y; e.tilt += (Math.max(-.35, Math.min(.5, e.vy * e.dir * .7 + .1)) - .25 - e.tilt) * k; e.on += ((busy ? 1 : 0) - e.on) * k; const dir = e.dir;
  // What a broom leaves behind it.
  const L = trails[pid] || (trails[pid] = []), B = [X - dir * u * 190, Y + u * 70]; if (dt && !end) { L.unshift(B); if (L.length > 12) L.pop(); } else L.length = 0; for (let i = 2; i < L.length; i += 2) { const z = 1 - i / L.length; x.globalAlpha = .5 * z; x.fillStyle = i % 4 ? T.c : T.l; x.beginPath(); x.arc(L[i][0], L[i][1] + Math.sin(i * 2 + t * 9) * h * .03, h * .055 * z, 0, TAU); x.fill(); } x.globalAlpha = 1;
  const is = real ? bobs.head(pid, T.c) : null; x.save(); x.translate(X, Y); x.rotate(e.tilt * dir); x.translate(-TIP[0] * u * dir, -TIP[1] * u);
  if (real) { const j = pose === 'cheer' ? -Math.abs(Math.sin(t * 5.2)) * 24 : 0, a = pose === 'cheer' ? Math.sin(t * 5.2) * .09 : 0; bobs.draw(x, pid, 0, 0, h, { t: 0, pose: pose === 'ride' ? 'stand' : pose, speed: 0, shirt: T.c, ...(pose === 'ride' ? {} : { t }) }); hat(x, (is.mid - is.x) * u + a * 70 * u, (-76 + j - is.y + is.top + 17) * u, u * .86, q.side, a); }
  else { x.save(); x.scale(u * dir, u); rider(x, castOf(pid), q.side, pose); x.restore(); hat(x, (pose === 'ride' ? 7 * dir : pose === 'sulk' ? 6 * dir : 0) * u, -151 * u, u * .86, q.side, Math.sin(t * 1.7 + castOf(pid)) * .04); }
  x.scale(u, u); broom(x, q.side, dir); if (pose !== 'cheer') grip(x, real ? is.skin || '#F0C39C' : skinOf(castOf(pid), q.side), dir); x.restore();
  if (!end) { if (q.star) comet(x, X, Y - h * .1, h * .13, [], t); else { const r = H * (.011 + .007 * e.on + (tapAt[pid] && t - tapAt[pid] < .2 ? .008 : 0)); glint(x, X, Y, r * 1.9, T.l, .5, t * 2); glint(x, X, Y, r * 1.3, '#fff', 1, -t * 2); } }
}
/* ---------- the sky: what's asleep in it, and what has been traced ---------- */
const px = (s, p) => { const m = game.at(s, p); return [m.x * H, m.y * H]; }, ease3 = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 3);
/** The places of a piece from u to v. After a trade it comes flying over from the other side. */
function run(s, o, u, v, t) {
  const n = o.L.length - 1, L = [], a = Math.max(0, Math.ceil(u * n)), b = Math.min(n, Math.floor(v * n)), k = ease3((t - tradeT) / .9), at = (p) => { const m = px(s, p); if (k >= 1) return m; const f = px(1 - s, p); return [f[0] + (m[0] - f[0]) * k, f[1] + (m[1] - f[1]) * k - Math.sin(k * Math.PI) * H * (s ? .1 : -.1)]; };
  L.push(at(game.along(o, u))); for (let i = a; i <= b; i += 2) L.push(at(o.L[i])); L.push(at(game.along(o, v))); return L;
}
function asleep(s, t, end) {
  const A = game.skies[s], T = TEAM[s], thick = H * .0042, show = ruin[s] > 0 ? Math.max(0, Math.min(1, 1 - (t - ruin[s]) / .6)) : 1, born = ease3((t - fresh_[s] - .9) / 1.2), woke = game.phase === 'over' && fliers.some((f) => f.last && f.side === s), warmed = game.woke[s]; if (woke || (warmed && mode === 'warm')) return; if (born <= 0) return;
  const done = [], gold = [], part = [], hot = []; A.forEach((o) => { if (o.done) { (o.gold ? gold : done).push(run(s, o, 0, 1, t)); if (t - o.t < .5) hot.push([o, 1 - (t - o.t) / .5]); } else { if (o.a > .004) (o.gold ? gold : part).push(run(s, o, 0, o.a, t)); if (o.b > .004) (o.gold ? gold : part).push(run(s, o, 1 - o.b, 1, t)); } });
  light(x, [...done, ...part], thick, T.c, .95 * show); light(x, gold, thick, GOLD, .95 * show); hot.forEach(([o, k]) => light(x, [run(s, o, 0, 1, t)], thick * (1 + 2.2 * k), o.gold ? GOLD : T.l, k));
  // The stars. Nothing says which ones belong together: that's the mystery.
  A.forEach((o, i) => { for (const e of [0, 1]) { const [X, Y] = run(s, o, e, e, t)[0], z = .75 + .25 * Math.sin(t * 2.2 + i * 1.7 + e); glint(x, X, Y, H * (o.gold ? .0165 : .012) * z, o.gold ? GOLD : o.done ? '#fff' : '#E9DCFF', born * (o.done ? .9 : .85) * (ruin[s] > 0 ? .35 + .65 * show : 1)); } });
  if (end) return;
  // A friend waits at a golden line: a ring calls for somebody at its other end.
  A.forEach((o) => { if (!o.gold || o.done) return; const e = o.by[0] && !o.by[1] ? 1 : o.by[1] && !o.by[0] ? 0 : -1; if (e < 0) return; const h = game.head(s, A.indexOf(o), e), k = t * .9 % 1; dotted(x, run(s, o, o.a, 1 - o.b, t), H * .0045, GOLD, .9); for (const d of [0, .5]) { const q = (k + d) % 1; x.save(); x.globalAlpha = 1 - q; x.strokeStyle = GOLD; x.lineWidth = H * .004; x.beginPath(); x.arc(h.x * H, h.y * H, H * (.012 + .035 * q), 0, TAU); x.stroke(); x.restore(); } if (game.list().length < 13) { const w = nameOf(o.by[1 - e]); text(h.x * H, h.y * H - H * .045, `Help ${w}!`, H * .022, GOLD); } });
}
// Everybody who's here sees their own next line, and the way to it. Nobody sees anybody else's creature before it's there.
function guides(t, many) {
  for (const pid of inNow()) {
    const p = P[pid], q = game.people[pid]; if (!q || !q.on || !active(p) || q.star || !q.job) continue; const { i, e } = q.job, o = game.skies[q.side][i]; if (!o || o.done) continue; const T = TEAM[q.side], h = game.head(q.side, i, e), X = h.x * H, Y = h.y * H;
    dotted(x, run(q.side, o, o.a, 1 - o.b, t), H * .0048, o.gold ? GOLD : T.l, .95); if (q.grip) { if (t > p.trace && q.ran > t - .1) { p.trace = t + .09; snd.trace(e ? o.b : o.a); } continue; }
    const k = .5 + .5 * Math.sin(t * 6); x.save(); x.strokeStyle = '#fff'; x.lineWidth = H * .0045; x.beginPath(); x.arc(X, Y, H * (.02 + .006 * k), 0, TAU); x.stroke(); const d = Math.hypot(X - p.px, Y - p.py); if (d > H * .05) { x.globalAlpha = many ? .3 : .6; x.lineCap = 'round'; x.lineWidth = H * .0035; x.setLineDash([.1, H * .016]); x.lineDashOffset = -t * H * .06; x.beginPath(); x.moveTo(p.px, p.py); x.lineTo(X - (X - p.px) * H * .03 / d, Y - (Y - p.py) * H * .03 / d); x.stroke(); } x.restore();
  }
}
// A creature wakes up: it fills with color, flies over to the other side, breathes on their drawing and is gone. The last one of a round comes back and stays.
const HOT = { dragon: ['#FFC93C', '#FF8A3C', '#FFF1B8'], owl: ['#E9F4FF', '#BFD9FF', '#FFFFFF'], kraken: ['#7A59B5', '#CDB2F0', '#4A3288'] };
// The winners' creature looks over the card that says who won, as big as there's room for it.
function perch(X, Y, big, dir, t) { const c = ease3((t - partyAt) / .8), top = innerHeight / 2 - $('result').offsetHeight / 2 + .038 * Math.min(innerHeight, innerWidth * .62) * 1.72, edge = top / innerHeight, fit = Math.max(.45, Math.min(1.1, (edge - .14) / (.5 * game.size()))); return [X + (W / H / 2 - dir * .06 - X) * c, Y + (edge + .08 * game.size() * fit + Math.sin(t * 2) * .004 - Y) * c, big + (fit - big) * c]; }
function awake(f, t) {
  const a = t - f.t, s = f.side, m = game.middle(s), o = game.middle(1 - s), z = game.size() * H, dir = s ? -1 : 1, warm = mode === 'warm', born = Math.min(1, a / .16), pop = 1 + .22 * Math.sin(Math.min(1, a / .55) * Math.PI); let X = m.x, Y = m.y, big = 1, out = 1, turn = Math.sin(t * 2) * .03, flap = .35 + Math.min(1, a) * .65;
  if (warm) { out = a > 4.3 ? Math.max(0, 1 - (a - 4.3) / .6) : 1; Y += Math.sin(t * 2.4) * .012; }
  else if (f.calm) { Y += Math.sin(t * 2.4) * .012; if (between || mode === 'over') [X, Y, big] = perch(X, Y, 1, dir, t); } // the sun woke it: it stays where it is
  else { const k = ease3((a - .8) / .9), stop = o.x - dir * .5 * game.size() - dir * .12; X = m.x + (stop - m.x) * k; Y = m.y - .05 * k - Math.sin(k * Math.PI) * .08 + Math.sin(t * 3) * .012; turn -= Math.sin(k * Math.PI) * .2 * dir; big = 1 - .1 * k; if (a > 2.7) { const g = (a - 2.7) / .9; if (f.last) { const b = ease3(g); X += (m.x + (s ? .04 : -.04) - X) * b; Y += (m.y - Y) * b; big += .1 * b; if (between || mode === 'over') [X, Y, big] = perch(X, Y, big, dir, t); } // and then it looks over the card that says who won
      else { Y -= g * g * .9; out = Math.max(0, 1 - g); } } }
  if (out <= 0) return false; x.save(); x.globalAlpha = born * out; x.translate(X * H, Y * H); x.rotate(turn); x.scale(z * pop * big * dir, z * pop * big); creature(x, f.kind, s, t, flap); x.restore();
  if (!warm && !f.calm && a > 1.5 && a < 2.7 && !between) { const [mx, my] = CREATURES[f.kind].mouth, hx = X + dir * mx * game.size() * big, hy = Y + my * game.size() * big; for (let i = 0; i < 3; i++) bits.push({ x: hx, y: hy, vx: dir * (.5 + Math.random() * .55), vy: (Math.random() - .38) * .6, c: HOT[f.kind][Math.floor(Math.random() * 3)], r: .012 + Math.random() * .016, t, l: .5 + Math.random() * .35, flat: true }); }
  return true;
}
// Where to point while phones find out how somebody aims (../pointer/setup.js), and the ring around the number of the countdown.
const targets = makeSpots({ ink: '#33205A' });
const aimHere = (t) => targets.show((mode === 'over' ? [] : inNow()).filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: TEAM[P[id].side || 0].c })), { middle: !counting(t) });
function ring(t) { if (!counting(t)) return; const r = H * .24; x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, TAU); x.stroke(); } x.restore(); }
// The same paper as on every winner's screen.
const PAPER = ['#FFC93C', '#FFFFFF', '#FF8A7D', '#7FE3D9', '#CDB2F0']; let partyAt = 0;
function confetti(t) { const k = t - partyAt; if (k > 14) return; for (let i = 0; i < 130; i++) { const s = (i * .6180339) % 1, late = (i * .7548776) % 1 * 4, a = k - late; if (a < 0) continue; const y = -.05 + a * (.17 + s * .13), X = ((i * .3819660) % 1) * W / H + Math.sin(a * 2 + i) * .03; if (y > 1.05) continue; x.save(); x.translate(X * H, y * H); x.rotate(a * (2 + s * 3) + i); x.scale(1, Math.cos(a * 5 + i)); x.fillStyle = PAPER[i % 5]; x.fillRect(-H * .007, -H * .0045, H * .014, H * .009); x.restore(); } }
function paint(t, dt) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); const end = mode === 'over' || between, sh = t - shake, calm = game.phase === 'ready'; if (mode === 'play' && !calm) dawn(x, W, H, game.phase === 'over' ? (game.done.woke ? sunAt : 1) : (sunAt = (1 - game.remain(t) / R.secs) ** 1.6)); if (end) confetti(t); if (sh < .45 && sh >= 0) x.translate(Math.sin(sh * 70) * H * .01 * (1 - sh / .45), Math.cos(sh * 58) * H * .008 * (1 - sh / .45));
  const many = game.list().length > 12, r = game.h * H, L = game.list().sort((a, b) => !!P[a] - !!P[b] || game.people[a].y - game.people[b].y), at = {};
  // Where everybody is: at the place their phone points, or waiting at the edge if that's off the screen.
  L.forEach((pid) => { const p = P[pid], q = game.people[pid]; if (!p) { at[pid] = [q.x * H, q.y * H]; return; } const [gx, gy] = p.glide.at(now()), E = edge(gx, gy, { w: W / H, top: .13, bottom: .05 }); p.px = E.x * H; p.py = E.y * H; p.E = E; at[pid] = [p.px, p.py]; });
  if (!calm || !card.up) [0, 1].forEach((s) => asleep(s, t, end || game.phase === 'over')); if (!end && game.phase !== 'over' && !calm) guides(t, many);
  for (let i = fliers.length - 1; i >= 0; i--) if (!awake(fliers[i], t)) fliers.splice(i, 1);
  // Where a thrown star comes down, so the others can still do something about it.
  game.stars.forEach((v) => { if (v.to === undefined) return; const k = (t - v.t) / F.fly; x.save(); x.strokeStyle = TEAM[1 - v.to].c; x.globalAlpha = .5 + .4 * Math.sin(t * 14); x.lineWidth = H * .004; x.setLineDash([H * .012, H * .01]); x.beginPath(); x.arc(v.tx * H, v.ty * H, H * (F.wide - .1 * k), 0, TAU); x.stroke(); x.restore(); });
  L.forEach((p) => person(p, ...at[p], t, dt, end)); if (!end) inNow().forEach((p) => { const q = game.people[p], E = P[p].E; if (q && q.on && E && E.off) arrow(x, E.x * H, E.y * H, E.a, H * .012, TEAM[q.side].c); });
  game.stars.forEach((v) => comet(x, v.x * H, v.y * H, H * .02, v.L.map((m) => [m[0] * H, m[1] * H]), t, v.to === undefined ? GOLD : TEAM[1 - v.to].c));
  L.forEach((p) => { const q = game.people[p], d = ease[p] ? ease[p].dir : 1; text(at[p][0] - d * r * .43, at[p][1] + r * .52, nameOf(p), H * Math.max(.018, Math.min(.024, game.h * .2)) * (P[p] ? 1.15 : .92), '#FFFFFF', P[p] ? 1 : .8); });
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } x.globalAlpha = b.flat ? Math.min(1, 2 - 2 * k / b.l) : 1; x.fillStyle = b.c; x.beginPath(); x.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + (b.flat ? 0 : .25) * k * k) * H, Math.max(.5, b.r * H * (b.flat ? .5 + k / b.l : 1 - k / b.l)), 0, TAU); x.fill(); } x.globalAlpha = 1;
  ring(t); for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.1) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .06 * (1 - (1 - k / 1.1) ** 2)) * H, w.text, H * .036 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.1 - k) * 3)); }
}
let sunAt = 0;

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
  const on = mode !== 'warm'; if ($('hud').hidden === on) $('hud').hidden = !on; if (!on) return; const go = game.phase === 'play' && !between && mode === 'play', s = go ? Math.ceil(game.remain(t)) : '', L = game.done && game.phase === 'over' ? game.done.pts : game.pts(), key = `${s}|${L}|${wins}`; if (key === hudWas) return;
  const old = hudWas.split('|'); hudWas = key; if (go && String(s) !== old[0] && s <= 5 && s > 0) snd.play('tick'); if (go && String(s) !== old[0] && s === DAWN) { snd.band(2, 'party'); snd.play('alarm'); note(`${DAWN} seconds to sunrise!`); } $('time').textContent = s === '' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('time').classList.toggle('hot', go && s <= DAWN);
  const was = (old[1] || '').split(','); [0, 1].forEach((i) => { const b = document.querySelector(`.l${i}`), e = b.querySelector('strong'); b.querySelector('i').style.transform = `scaleX(${L[i] / 100})`; if (String(L[i]) !== was[i]) { e.textContent = `${L[i]}%`; if (L[i] < +was[i] - 2) { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } } document.querySelectorAll(`.n${i} .pips i`).forEach((o, k) => o.classList.toggle('on', k < wins[i])); });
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
// Which creature is asleep. They take turns all night, also after a reload, so the same one doesn't come back soon.
const deck = []; // only for the tests: which ones come next
function pick() { let had = []; try { had = JSON.parse(sessionStorage.getItem('conjure-night')) || []; } catch { /* none yet */ } had = had.filter((k) => KINDS.includes(k)); let left = KINDS.filter((k) => !had.includes(k)); if (!left.length) { left = KINDS.filter((k) => k !== had[had.length - 1]); had = had.slice(-1); } const k = deck.length ? deck.shift() : left[Math.floor(Math.random() * left.length)]; had.push(k); try { sessionStorage.setItem('conjure-night', JSON.stringify(had)); } catch { /* private window */ } return [k, ...KINDS.filter((o) => o !== k).sort(() => Math.random() - .5)]; }
// The card before a round, as in Haul: everybody reads it and taps "I'm ready".
let cardFrom = 0, cardTill = 0;
function rest(k) { [bits, words].forEach((L) => { L.length = 0; }); between = false; count = 9; game.round = k; game.seq = pick(); broke.fill(0); fresh_.fill(-99); cardFrom = sec(); cardTill = cardFrom + 45; game.go('ready', cardFrom); const C = cardOf(KINDS.indexOf(game.seq[0]), k === 1); card.show({ small: `Round ${k} of 3`, name: C.name, boxes: C.boxes, tells: C.tells }); snd.band(.5, 'party'); show(); inNow().forEach((p) => tellOne(p, true)); }
// Best of three. After each round a card says who took it, in the words every game uses.
let wins = [0, 0], whole = [0, 0], nextT = 0, between = false; // whole = the side's share of the points, over all rounds
function result(all) {
  const d = game.done, w = d.side, n = d.pts, who = nameOfAnimal(game.whoOf(0) && game.seq[(d.woke ? d.count[w] - 1 : d.count[w]) % game.seq.length]), best = (title, k) => { const top = Math.max(0, ...inNow().map((p) => (game.people[p] || {})[k] || 0)), L = top ? inNow().filter((p) => (game.people[p] || {})[k] === top).slice(0, 2) : []; return L.length ? `<p><small>${title}</small><span>${L.map((p) => esc(nameOf(p))).join(', ')}</span><b>${top}</b></p>` : ''; };
  const e = $('result'); e.className = `t${w}`; e.querySelector('h1').textContent = all ? `${SIDES[w]} wins it all!` : `${SIDES[w]} takes it!`; e.querySelector('p').textContent = `${d.woke ? `They woke ${who} first.` : `They had ${n[w]}% of ${who}, and ${SIDES[1 - w]} had ${n[1 - w]}%.`} ${all ? `${wins[w]}\u00a0rounds\u00a0to\u00a0${wins[1 - w]}.` : 'First\u00a0to\u00a02\u00a0rounds.'}`;
  $('best').innerHTML = best('Most lines traced', 'lines') + best('Most stars caught', 'caught');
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
