// The big screen of Conjure: a clearing in a moonlit forest, a side of witches and wizards around each cauldron, and a grumpy dragon between them. Whatever somebody draws in the air comes alive and flies at it.
// The rules are in rules.js, the spells in spells.js and alive.js, everything else that's drawn in art.js.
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
import { makeGame, R, SIDES } from './rules.js';
import { SPELLS, even as spread } from './spells.js';
import { alive, moves, many as more, way } from './alive.js';
import { unpackWand, tellPack, since } from './wire.js';
import { sky, hat, rider, glint, wand, trail, pot, grump, TEAM, GOLD } from './art.js';
import { cardOf } from './pics.js';
import { makeSound } from './sound.js';

let ahead = 0; // after a reload the clock of the game goes on where it was
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2, now = () => window.performance.now(), sec = () => performance.now() / 1000 + ahead;
// The page around this one (../family/big.js) has the room, the teams, the dock with Next, the command center, pause and the leaderboard. sec() stands still with the game. now() goes on: it's for who's here and where they point.
const family = familyGame({ game: 'charm', next, players: (all) => seen(all) }), snd = makeSound(1.5, family.sound), card = bigCard({ ink: '#241548', tint: '#F3ECFC' });
let mode = 'warm', count = 0; const P = {}, stage = $('stage'), x = stage.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: false }); document.documentElement.dataset.version = CHARM_VERSION; keepAwake();

let W = 0, H = 0; const health = makeHealth({ blunt: () => size(), name: (p) => (P[p] || {}).name || p }); // draws less sharp on a slow computer, and the letter i shows the numbers
function size() {
  const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w) * health.k; W = Math.round(w * K); H = Math.round(h * K); [stage, $('back')].forEach((c) => { c.width = W; c.height = H; }); $('back').getContext('2d').drawImage(sky(W, H), 0, 0); game.wide = W / H;
}

/* ---------- what flies around besides the people ---------- */
const bits = [], words = [], inks = {}, casts = [], puffs = [], glad = {}; let shake = -9; // inks = what everybody's wand leaves behind. casts = drawings that came alive. glad = since when somebody is happy about something
const say = (X, Y, t, color, big = 1) => { words.push({ x: X, y: Math.max(mode === 'warm' ? .46 : .2, Y), text: t, color, big: big * (game.list().length > 12 ? .7 : 1), t: sec() }); if (words.length > 22) words.shift(); };
const bit = (o) => { bits.push({ vx: 0, vy: 0, c: '#fff', r: .005, t: sec(), l: .7, ...o }); if (bits.length > 700) bits.splice(0, bits.length - 700); };
function burst(X, Y, color, n = 16, v = .5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); bit({ x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: i % 3 ? color : '#fff', r: .004 + Math.random() * .008, star: i % 2, l: .4 + Math.random() * .6 }); } }
const smoke = (X, Y, n = 9, c = '#CDB2F0', big = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; puffs.push({ x: X + Math.cos(a) * .03 * big, y: Y + Math.sin(a) * .03 * big, vx: Math.cos(a) * .09 * big, vy: Math.sin(a) * .07 * big - .05, r: (.02 + Math.random() * .025) * big, c, t: sec(), l: .6 + Math.random() * .4 }); } };
const aOr = (k) => `${/^[AEIOU]/.test(SPELLS[k].name) ? 'an' : 'a'} ${SPELLS[k].name.toLowerCase()}`;
// Where somebody's drawing is, and how big: its middle and half its height.
const spotOf = (L) => { const X = L.map((p) => p[0]), Y = L.map((p) => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); return { x: Math.max(.12, Math.min(W / H - .12, (a + b) / 2)), y: Math.max(.27, Math.min(.72, (c + d) / 2)), r: Math.max(.03, Math.min(.16, Math.max(b - a, d - c) / 2)) }; };
/** The clean shape in the way they drew it, so their own line can bend into it: from the same end, and for a closed one from about the same place. */
function match(k, L, o) {
  const S = SPELLS[k], E = spread(S.line, 61); let best = E, d = 1e9; for (const D of [E, E.slice().reverse()]) for (let s = 0; s < (S.closed ? 60 : 1); s += 4) { const M = S.closed ? [...D.slice(s, 60), ...D.slice(0, s + 1)] : D; let q = 0; for (let i = 0; i < M.length; i += 6) { const p = L[Math.round(i * (L.length - 1) / 60)]; q += Math.hypot(p[0] - o.x - M[i][0] * o.r, p[1] - o.y - M[i][1] * o.r); } if (q < d) { d = q; best = M; } } return best;
}
function emit(e) {
  const t = sec(), q = e.pid && game.people[e.pid], s = e.side, real = !!P[e.pid], few = game.list().length < 13, at = seats[e.pid], ink = inks[e.pid];
  if (e.type === 'ask' && at) { snd.ask(); const c = potAt(q.side); for (let i = 0; i < 6; i++) bit({ x: c.x + (Math.random() - .5) * .08, y: c.y - c.h * .9, vx: (Math.random() - .5) * .12, vy: -.25 - Math.random() * .2, c: TEAM[q.side].l, r: .007, l: .7 }); }
  if (e.type === 'cast') {
    const L = ink && ink.L.length > 1 ? ink.L : [[q.x, q.y], [q.x + .01, q.y]], o = spotOf(L);
    if (['hit', 'double', 'after', 'dare', 'moon'].includes(e.how)) { const D = spread(L, 61) || L; casts.push({ k: e.k, side: s, t, L: D, M: match(e.k, D, o), o, big: e.how === 'dare' }); if (ink) ink.L = []; snd.cast(real, e.how === 'dare'); burst(o.x, o.y, TEAM[s].c, real ? 24 : 12, .4); glad[e.pid] = t; if (e.how === 'hit') { glad[e.who] = t; if (P[e.who]) P[e.who].by = nameOf(e.pid); } else if (e.who && P[e.pid]) P[e.pid].by = nameOf(e.who); if (few && (e.how === 'hit' || e.how === 'dare')) say(o.x, o.y - o.r - .04, `${SPELLS[e.k].name}!`, e.how === 'dare' ? GOLD : '#FFFFFF', real ? 1.05 : .8); }
    else { if (ink) { ink.L = []; } smoke(o.x, o.y); if (real) snd.poof(); if (real && few) say(o.x, o.y - .05, ({ own: 'Your own? Yell it!', nobody: `Who asked for ${aOr(e.k)}?`, late: 'Just too late!', again: 'One each!', cold: 'Still cold!' })[e.how] || 'Poof!', '#E2D0FF', .85); }
  }
  if (e.type === 'shove') { lurch = t; face = s ? 1 : -1; snd.hit(e.big); burst(drag.x, .7, TEAM[s].c, e.big ? 50 : 18, e.big ? .9 : .5); if (e.big) { shake = t; snd.roar(); } }
  if (e.type === 'miss') { stomped = t; face = s ? 1 : -1; snd.stomp(); shake = t; if (at) { smoke(at.x, at.y - at.h * 1.15, 7, '#8E7BB8', .7); say(at.x, at.y - at.h * 1.25, 'Too late!', GOLD, .9); } smoke(drag.x, .92, 8, '#B79DDE', 1.1); }
  if (e.type === 'dare') { snd.roar(); shake = t; dareIs(e.k); } if (e.type === 'dared') { dareIs(-1); note(`${SIDES[s]} did it!`); } if (e.type === 'undared') { dareIs(-1); note('Nobody? The dragon yawns.'); }
  if (e.type === 'moon') { snd.howl(); moonIs(true); } if (e.type === 'moonset') { moonIs(false); note(e.n[0] === e.n[1] ? 'As many moons on both sides!' : `${SIDES[e.n[0] > e.n[1] ? 0 : 1]} drew more moons!`); }
  if (e.type === 'sneeze') { sneezed = t; snd.sneeze(); shake = t; note('Achoo! All your spells jumped!'); const X = drag.x + face * .2; smoke(X, .55, 16, '#B9E87A', 1.5); for (let i = 0; i < 46; i++) bit({ x: X, y: .55, vx: face * (.2 + Math.random() * 1.1), vy: (Math.random() - .6) * .7, c: ['#DDF5A6', '#FFFFFF', GOLD][i % 3], r: .006 + Math.random() * .01, star: i % 2, l: .6 + Math.random() * .7 }); inNow().forEach((p) => tellOne(p)); later(() => inNow().forEach((p) => tellOne(p)), 1750); }
  if (e.type === 'over') { dareIs(-1); const d = game.done; sat = t; face = d.side ? -1 : 1; snd.roar(); later(() => { if (game.phase !== 'over') return; snd.stomp(); shake = sec(); const c = potAt(1 - d.side); smoke(c.x, .92, 22, '#B79DDE', 1.8); burst(c.x, .8, TEAM[1 - d.side].c, 40, .8); note(`It sits down on ${SIDES[1 - d.side]}!`); }, 950); later(roundDone, 3300); }
  if (e.type === 'phase' && e.phase === 'play') { $('count').classList.remove('on'); $('aim').classList.remove('on'); snd.band(1, 'charm'); snd.play('go'); show(); }
  if (e.type === 'phase' && e.phase !== 'over') { casts.length = puffs.length = 0; sat = -99; dareIs(-1); Object.keys(inks).forEach((p) => delete inks[p]); }
  if (P[e.pid]) tellOne(e.pid); if (P[e.who]) tellOne(e.who);
}
// The dragon dares everybody: the first side to draw this one thing shoves it a long way.
function dareIs(k) { const e = $('dare'); if (k < 0) { e.hidden = true; return; } e.hidden = false; e.innerHTML = `<small>The dragon dares you</small><b>${game.round > 2 ? 'First to draw this' : `First to draw ${aOr(k)}`}</b>${game.round > 2 ? `<span>${esc(SPELLS[k].how)}</span>` : ''}<i></i>`; e.style.setProperty('--for', `${R.dared}s`); $('note').classList.remove('on'); }
// The full moon: everybody draws one, and each of them counts. The card says how many there are.
let sneezed = -9, moons = ''; function moonIs(on) { const e = $('dare'); moons = ''; if (!on) { e.hidden = true; return; } e.hidden = false; e.innerHTML = '<small>Full moon!</small><b>Everybody draws a moon</b><span></span><i></i>'; e.style.setProperty('--for', `${R.moon}s`); $('note').classList.remove('on'); }
const game = makeGame({ emit, wide: innerWidth / innerHeight });

/* ---------- the phones ---------- */
const ours = (X, Y) => { const w = W / H / 2; return [w + X / HALF * w, .5 + Y / HALF * w]; };
function fresh(pid) { return { pid, name: '', no: 0, x: W / H / 2, y: .5, how: 'z', heard: 0, clock: makeClock(), glide: makeGlide(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, cast: -1, res: { no: 0, how: '', k: -1 }, by: '', wish: 0, told: '', toldAt: 0 }; }
let link = null; const here = (p) => now() - p.heard < 5000, active = (p) => here(p) && ['p', 'f'].includes(p.how);
function hear(pid, t2, straight) {
  const u = unpackWand(t2); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); if (!p.heard) { p.heard = t; named(pid); } p.heard = t; p.straight = straight; p.how = u.how; p.step = u.step; if (u.wish !== p.wish) { p.wish = u.wish; game.awake(pid, sec()); } if (u.wide) { p.wide = u.wide; p.off = u.miss; } p.rtt = u.rtt;
  if (u.list.length) { health.heard(pid, { straight, rtt: u.rtt, no: u.no }, t); p.glide.hear(u.list.map((s) => { const [x, y] = ours(s.x, s.y); return { x, y, t: s.t }; }), t, straight); if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.at = last; p.clock.hear(last.t, t); if (u.no > p.no) { p.late += (t - p.clock.at(last.t) - p.late) * .05; if (p.no && u.no > p.no + 1) p.lost += Math.max(0, u.no - p.no - u.list.length); p.all += u.no - p.no; p.no = u.no; [p.x, p.y] = ours(last.x, last.y); } }
  // A drawing counts once. The first word from a phone after this page was opened only says which number it's at. While it's paused nothing counts.
  if (u.cast !== p.cast) { const n = p.cast < 0 ? 0 : since(u.cast, p.cast); p.cast = u.cast; if (n && n < 600 && !frozen() && active(p)) { const e = game.cast(pid, u.G, sec()); p.res = { no: u.cast, how: e ? e.how : '', k: e ? e.k : -1 }; tellOne(pid, true); } }
  p.pen = u.pen && active(p); if (u.how !== 'a') game.point(pid, p.x, p.y, p.pen);
}
const HOT = R.last, counting = (t) => mode === 'play' && game.phase === 'ready' && !card.up && game.remain(t) <= R.go;
function tellOne(pid, again) {
  const p = P[pid], q = game.people[pid]; if (!p || !link || !p.name || !q) return; const t = sec(), ph = mode === 'over' || between ? 'over' : mode === 'warm' ? 'warm' : card.up ? 'rest' : game.phase === 'play' ? 'play' : 'count', a = q.ask;
  const text2 = tellPack({ phase: ph, side: q.side, round: game.round, ask: a ? a.k + 1 : 0, left: a && a.till < 1e9 ? Math.max(0, Math.ceil(a.till - t)) : 99, dare: game.dare ? game.dare.k + 1 : game.moon ? (game.moon.who.includes(pid) ? 200 : 100) : t - sneezed < 1.7 ? 300 : 0, no: p.res.no, how: p.res.how, what: p.res.k + 1, helped: q.helped, who: p.by, missed: q.missed, casts: q.casts, won: game.done ? game.done.side : 0, all: mode === 'over' ? 1 : 0, wait: card.up ? (lastOne(pid) ? 1 : 0) : q.away && !between ? 1 : 0 });
  if (text2 === p.told && !again) return; p.told = text2; p.toldAt = now(); link.tell(pid, text2);
}

/* ---------- who's on which side ---------- */
// They picked it on the family's page (family.side). The computer fills both sides up, so there's always somebody to yell at and somebody to beat, also for one player.
function even() {
  for (const pid of inNow()) { const p = P[pid], f = family.side(pid), n = [0, 1].map((s) => inNow().filter((o) => P[o].side === s).length); if (f === 0 || f === 1) p.side = f; else if (p.side === undefined) p.side = n[0] <= n[1] ? 0 : 1; const q = game.people[pid]; if (active(p)) { if (!q || !q.on || q.side !== p.side) { if (q && q.side !== p.side) game.drop(pid); game.join(pid, p.side); } } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000 || p.how === 'z')) game.away(pid); }
  const n = [0, 1].map((s) => inNow().filter((p) => P[p].side === s && (game.people[p] || {}).on && !game.people[p].away).length), most = Math.max(...n, R.least); for (const s of [0, 1]) { const L = game.list(s).filter((p) => game.people[p].bot), need = most - n[s]; for (let i = L.length; i < need; i++) { let k = 1; while (game.people[`bot${s}${k}`]) k++; game.join(`bot${s}${k}`, s, true); } L.slice(Math.max(0, need)).forEach((p) => game.drop(p)); }
}

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(X, Y, s, px, color, a = 1) { x.save(); x.globalAlpha = a; x.font = `800 ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * .26; const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.strokeStyle = color === '#FFFFFF' || color === GOLD || color === '#E2D0FF' ? '#1E1140' : '#fff'; x.strokeText(s, X, Y); x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
// The computer's players are people from the family's cast, never bobbleheads: those are for whoever is really here.
const CAST = [['Luz', 'Lola', 'Boyet', 'Tito'], ['Tintin', 'Kuya', 'Ate', 'Mimi']], castOf = (pid) => +pid.slice(4) - 1, nameOf = (pid) => (P[pid] ? P[pid].name : [...CAST[+pid[3]], ...CAST[1 - pid[3]]][castOf(pid) % 8]);
// Where everybody stands: around their side's cauldron, in two rows when there are many.
const seats = {}, potAt = (s) => (game.list(s).length > 2 ? { x: W / H * (s ? 1 - .165 : .165), y: .99, h: .105 } : { x: W / H * (s ? 1 - .165 : .165), y: .965, h: .15 });
function sit() {
  for (const s of [0, 1]) { const L = game.list(s), n = L.length, h = game.h, c = potAt(s), rows = n > 5 ? [L.slice(0, Math.floor(n / 2)), L.slice(Math.floor(n / 2))] : [L]; rows.forEach((A, r) => A.forEach((pid, i) => { const m = A.length, k = m < 2 ? 0 : i / (m - 1) * 2 - 1, back = rows.length > 1 && !r, wide = m < 3 && n < 3 ? .15 : Math.min(W / H * .145, (m - 1) / 2 * h * .84); seats[pid] = { x: c.x + k * wide + (back && m > 1 ? (s ? -1 : 1) * wide / (m - 1) * .9 : 0), y: n < 3 ? .935 : back ? .805 : .9 + .025 * k * k, h: h * (back ? .94 : 1), back }; })); }
  Object.keys(seats).forEach((p) => { if (!game.people[p]) delete seats[p]; });
}
function person(pid, t, end) {
  const q = game.people[pid], S = seats[pid]; if (!q || !S) return; const real = !!P[pid], T = TEAM[q.side], h = S.h * H, u = h / 200, dir = q.side ? -1 : 1, X = S.x * H, Y = S.y * H, won = end && game.done && game.done.side === q.side, joy = won || t - (glad[pid] || -9) < .9, lost = end && !won, pose = joy ? 'cheer' : lost ? 'sulk' : q.pen ? 'cast' : 'yell';
  x.save(); x.translate(X, Y); x.fillStyle = 'rgba(30,17,64,.35)'; x.beginPath(); x.ellipse(0, 0, h * .2, h * .04, 0, 0, TAU); x.fill();
  if (real) { const is = bobs.head(pid, T.c), j = joy ? -Math.abs(Math.sin(t * 5.2)) * 24 : 0, a = joy ? Math.sin(t * 5.2) * .09 : lost ? .13 : 0; bobs.draw(x, pid, 0, 0, h, { t, pose: joy ? 'cheer' : lost ? 'sulk' : q.pen ? 'wave' : 'stand', speed: 0, shirt: T.c }); hat(x, (is.mid - is.x) * u + a * 70 * u, (-76 + j - is.y + is.top + 17 + (lost ? 9 : 0)) * u, u * .86, q.side, a); }
  else { const hop = joy ? -Math.abs(Math.sin(t * 5.2 + castOf(pid))) * 20 : pose === 'yell' && q.ask ? -Math.abs(Math.sin(t * 7 + castOf(pid))) * 5 : 0; x.translate(0, hop * u); x.save(); x.scale(u * dir, u); rider(x, castOf(pid), q.side, joy ? 'cheer' : lost ? 'droop' : pose === 'yell' && !q.ask ? 'stand' : pose); x.restore(); hat(x, (lost ? 6 : pose === 'cast' ? 5 : 0) * dir * u, -151 * u, u * .86, q.side, Math.sin(t * 1.7 + castOf(pid)) * .04); }
  x.restore();
}
// Over everybody's head: how long their spell still waits. What it is, only their own phone knows. The computer's people have no phone, so theirs is on the big screen, and after a while it says what it looks like, too.
function rounded(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function fuse(X, Y, r, a, t) { const k = a.till > 1e9 ? 1 : Math.max(0, (a.till - t) / a.all), hot = k < .3; x.save(); x.lineWidth = r * .5; x.strokeStyle = 'rgba(30,17,64,.28)'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); x.strokeStyle = hot ? '#E4473F' : '#F2A93B'; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y, r * (hot ? 1 + .08 * Math.sin(t * 16) : 1), -TAU / 4, -TAU / 4 + TAU * k); x.stroke(); x.restore(); }
function bubble(pid, t, n) {
  const q = game.people[pid], S = seats[pid]; if (!q || !S) return; if (q.away) { [0, 1, 2].forEach((i) => { const k = (t * .45 + i / 3) % 1; text((S.x + .02 + k * .035) * H, (S.y - S.h * 1.25 - k * .07) * H, 'z', H * (.02 + k * .014), '#E2D0FF', Math.sin(k * Math.PI)); }); return; } if (!q.ask || game.dare || game.moon) return; const a = q.ask, pop = Math.min(1, (t - a.t) / .22), z = pop < 1 ? pop * (1.9 - .9 * pop) : 1, X = S.x * H, Y = (S.y - S.h * (P[pid] ? 1.4 : 1.22)) * H; if (z <= 0) return;
  if (P[pid]) { const r = H * (n > 12 ? .012 : .0155) * z; x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r * 1.75, 0, TAU); x.fill(); fuse(X, Y, r, a, t); return; }
  const px = H * (n > 12 ? .021 : .029), one = game.round > 2 ? SPELLS[a.k].how : `Draw ${aOr(a.k)}!`, two = game.round < 3 && t - a.t > 4.5 ? SPELLS[a.k].how : ''; x.save(); x.font = `700 ${px}px ${FONT}`; const w1 = x.measureText(one).width; x.font = `500 ${px * .76}px ${FONT}`; const w2 = two ? x.measureText(two).width : 0, w = Math.max(w1, w2) + px * 3, h = px * (two ? 2.75 : 1.85), row = Object.keys(seats).filter((p) => !P[p] && game.people[p].side === q.side && game.people[p].on).sort((c, d) => seats[c].x - seats[d].x).indexOf(pid), hi = Y - px * (1.1 + (row % 3) * 2.9), cx = Math.max(w / 2 + H * .015, Math.min(W - w / 2 - H * .015, X));
  x.translate(X, Y); x.scale(z, z); x.translate(-X, -Y); x.fillStyle = '#fff'; x.shadowColor = 'rgba(30,17,64,.35)'; x.shadowBlur = px * .6; x.shadowOffsetY = px * .15; rounded(cx - w / 2, hi - h, w, h, px * .85); x.fill(); x.shadowColor = 'transparent'; x.beginPath(); x.moveTo(X - px * .4, hi - px * .2); x.lineTo(X + px * .4, hi - px * .2); x.lineTo(X, Math.max(hi + px * .75, Y - px * .3)); x.fill();
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#241548'; x.font = `700 ${px}px ${FONT}`; const tx = cx - w / 2 + px * 2.2; x.fillText(one, tx, hi - h + px * .95); if (two) { x.fillStyle = '#5D4A86'; x.font = `500 ${px * .76}px ${FONT}`; x.fillText(two, tx, hi - h + px * 1.95); } fuse(cx - w / 2 + px * 1.15, hi - h / 2, px * .5, a, t); x.restore();
}
// The dragon. It slides when a spell hits it and hops when it comes closer. At the end it jumps onto the side that lost, and sits.
const drag = { x: .89, v: 0 }; let face = 1, lurch = -9, stomped = -9, sat = -99;
const lair = (d) => W / H * (.5 + d * .285);
function dragon(t, dt) {
  const end = sat > 0, d = game.d, big = .44, k = Math.min(1, (t - lurch) / .5), s = Math.min(1, (t - stomped) / .6), goal = lair(end ? game.done.d : d); drag.v += ((goal - drag.x) * 60 - drag.v * 11) * dt; drag.x += drag.v * dt; if (!Number.isFinite(drag.x) || Math.abs(drag.x - goal) > 2) { drag.x = goal; drag.v = 0; }
  let X = drag.x, Y = .93, turn = k < 1 ? -face * .22 * Math.sin(k * Math.PI) : 0, flat = 0, mad = Math.max(1 - k, 1 - s, game.dare ? .8 : 0); if (s < 1) Y -= Math.abs(Math.sin(s * TAU)) * .05; if (mode === 'warm') { X = W / H / 2; Y += 0; }
  if (end) { const j = Math.max(0, Math.min(1, (t - sat - .25) / .7)), e = j * j * (3 - 2 * j), c = potAt(1 - game.done.side); X += (c.x - X) * e; Y -= Math.sin(j * Math.PI) * .34; if (j >= 1) { const l = t - sat - .95; flat = Math.max(.12, .9 * Math.exp(-l * 5) * Math.cos(l * 18)); mad = 0; } drag.now = X; if (j > .5) face = game.done.side ? 1 : -1; }
  x.fillStyle = 'rgba(30,17,64,.4)'; x.beginPath(); x.ellipse(X * H, .93 * H, .2 * H, .026 * H, 0, 0, TAU); x.fill(); x.save(); x.translate(X * H, Y * H); x.rotate(turn); grump(x, 0, 0, big * H * (1 + .02 * Math.sin(t * 2.4)), face, t, mad, flat); x.restore();
  if (s < .5 && dt) { const m = X + face * .26; for (let i = 0; i < 3; i++) bit({ x: m, y: Y - .29, vx: face * (.35 + Math.random() * .4), vy: (Math.random() - .3) * .25, c: ['#FFC93C', '#FF8A3C', '#FFF1B8'][i], r: .012 + Math.random() * .014, l: .45, flat: true }); }
}
// The ground says how far it is: each side's color reaches to the dragon.
function ground(t) { const m = (sat > 0 ? drag.now || drag.x : drag.x) * H, top = H * .945; [0, 1].forEach((s) => { const a = s ? m : 0, b = s ? W : m, g = x.createLinearGradient(a, 0, b, 0), c = s ? '34,199,184' : '255,90,77'; g.addColorStop(s ? 1 : 0, `rgba(${c},.5)`); g.addColorStop(s ? 0 : 1, `rgba(${c},.16)`); x.fillStyle = g; x.beginPath(); x.ellipse(W / 2, top, W * .56, H * .085, 0, 0, TAU); x.save(); x.clip(); x.fillRect(a, top - H * .085, b - a, H * .17); x.restore(); }); }
/** A drawing on its way: their own line bends into the clean shape, it pops to life, and off it goes. */
function flying(c, t) {
  const a = t - c.t, { o } = c, many = game.list().length > 12, dir = c.side ? -1 : 1, size = .088 * (c.big ? 1.7 : 1) * (many ? .72 : 1), T = TEAM[c.side]; if (a > R.fly) return false;
  if (a < .42) { const k = Math.min(1, a / .36), e = k * k * (3 - 2 * k), L = c.L.map((p, i) => [(p[0] + (o.x + c.M[i][0] * o.r - p[0]) * e) * H, (p[1] + (o.y + c.M[i][1] * o.r - p[1]) * e) * H]); trail(x, L, H * (.0055 + .004 * e), T.c, a < .32 ? 1 : 1 - (a - .32) / .1); }
  if (a < .3) return true; const born = Math.min(1, (a - .3) / .34), pop = born < 1 ? 1 - Math.cos(born * Math.PI * 1.5) * (1 - born) : 1, k = Math.max(0, (a - .72) / (R.fly - .72)), q = way(moves(c.k), o, { x: drag.x - dir * .1, y: .68 }, k, t, dir), from = many && !c.big ? Math.min(o.r, .075) : o.r, r = (from + (size - from) * Math.min(1, born + k)) * Math.max(.05, pop) * q.big;
  const one = (X, Y, z, tt) => { x.save(); x.translate(X * H, Y * H); x.rotate(q.turn + (born < 1 ? Math.sin(born * 12) * .12 : 0)); x.scale(z * H, z * H); alive(x, c.k, tt); x.restore(); };
  for (let i = more(c.k); i > 0; i--) { const w = i * 2.4 + c.t, out = Math.min(1, born) * size * 1.9; one(q.x + Math.cos(w) * out - dir * k * .05 * i, q.y + Math.sin(w) * out * .7, r * .46, t + i * .3); } one(q.x, q.y, r, t);
  if (Math.random() < .7) bit({ x: q.x + (Math.random() - .5) * r, y: q.y + (Math.random() - .5) * r, vy: .05, vx: -dir * .1 * k, c: Math.random() < .5 ? GOLD : T.l, r: .006 + Math.random() * .006, star: 1, l: .7 }); return true;
}
// Where to point while phones find out how somebody aims (../pointer/setup.js), and the ring around the number of the countdown.
const targets = makeSpots({ ink: '#33205A' });
const aimHere = (t) => targets.show((mode === 'over' ? [] : inNow()).filter((p) => here(P[p]) && P[p].how === 'a').map((id) => ({ id, step: P[id].step, x: P[id].at ? P[id].at.x : 0, y: P[id].at ? P[id].at.y : 0, name: P[id].name, color: TEAM[P[id].side || 0].c })), { middle: !counting(t) });
function ring(t) { if (!counting(t)) return; const r = H * .24; x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, TAU); x.stroke(); } x.restore(); }
// The same paper as on every winner's screen.
const PAPER = ['#FFC93C', '#FFFFFF', '#FF8A7D', '#7FE3D9', '#CDB2F0']; let partyAt = 0;
function confetti(t) { const k = t - partyAt; if (k > 14) return; for (let i = 0; i < 130; i++) { const s = (i * .6180339) % 1, late = (i * .7548776) % 1 * 4, a = k - late; if (a < 0) continue; const y = -.05 + a * (.17 + s * .13), X = ((i * .3819660) % 1) * W / H + Math.sin(a * 2 + i) * .03; if (y > 1.05) continue; x.save(); x.translate(X * H, y * H); x.rotate(a * (2 + s * 3) + i); x.scale(1, Math.cos(a * 5 + i)); x.fillStyle = PAPER[i % 5]; x.fillRect(-H * .007, -H * .0045, H * .014, H * .009); x.restore(); } }
function paint(t, dt) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); const end = mode === 'over' || between, sh = t - shake, play = ['play', 'warm'].includes(game.phase); if (end) confetti(t); if (sh < .45 && sh >= 0) x.translate(Math.sin(sh * 70) * H * .01 * (1 - sh / .45), Math.cos(sh * 58) * H * .008 * (1 - sh / .45));
  const L = game.list(), n = L.length, over = game.phase === 'over'; sit(); if (game.moon) { const k = Math.min(1, (t - game.moon.t) / .6) * Math.min(1, Math.max(0, game.moon.till - t) / .5), g = x.createRadialGradient(W / 2, H * .47, H * .1, W / 2, H * .47, H * .62); g.addColorStop(0, `rgba(255,246,214,${.95 * k})`); g.addColorStop(.215, `rgba(255,240,196,${.85 * k})`); g.addColorStop(.235, `rgba(255,232,170,${.3 * k})`); g.addColorStop(1, 'rgba(255,232,170,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); const s = `${SIDES[0]} ${game.moon.n[0]}, ${SIDES[1]} ${game.moon.n[1]}`; if (s !== moons && !$('dare').hidden) { moons = s; $('dare').querySelector('span').textContent = s; } }
  ground(t); const rows = L.slice().sort((a, b) => seats[a].y - seats[b].y), stand = (p) => person(p, t, over); rows.filter((p) => seats[p].back).forEach(stand); if (!over) dragon(t, dt); rows.filter((p) => !seats[p].back).forEach(stand); if (over) dragon(t, dt);
  [0, 1].forEach((s) => { if (over && game.done.side !== s && t - sat > .9) return; const c = potAt(s); pot(x, c.x * H, c.y * H, c.h * H, s, t, Math.max(0, 1 - Math.min(...casts.filter((v) => v.side === s).map((v) => t - v.t), 9))); });
  L.forEach((p) => { const S = seats[p]; text(S.x * H, (S.y + (S.back ? .012 : .025)) * H, nameOf(p), H * Math.max(.0165, Math.min(.024, S.h * .13)) * (P[p] ? 1.1 : .95), '#FFFFFF', P[p] ? 1 : .8); }); if (play && !end) L.forEach((p) => bubble(p, t, n));
  for (let i = casts.length - 1; i >= 0; i--) if (!flying(casts[i], t)) casts.splice(i, 1);
  // Everybody's wand in the air, and the stardust it leaves.
  if (!end && !over) L.forEach((pid) => {
    const p = P[pid], q = game.people[pid]; if (!q.on || (p && !active(p))) return; if (!p && !q.pen && !(q.job && t > q.job.at - .6)) { const I = inks[pid]; if (I) I.on = false; return; }
    let X = q.x, Y = q.y, rx = X, ry = Y; if (p) { const [gx, gy] = p.glide.at(now()), E = edge(gx, gy, { w: W / H, top: .13, bottom: .05 }); X = E.x; Y = E.y; rx = gx; ry = gy; p.E = E; } const I = inks[pid] || (inks[pid] = { L: [], on: false, t }), T = TEAM[q.side];
    if (q.pen && dt) { if (!I.on) { I.L = []; I.on = true; } const l = I.L[I.L.length - 1]; if (!l || Math.hypot(l[0] - rx, l[1] - ry) > .002) { I.L.push([rx, ry]); if (I.L.length > 500) I.L.shift(); if (p) snd.draw(l ? Math.hypot(l[0] - rx, l[1] - ry) * 30 : 0); } I.t = t; if (Math.random() < .8) bit({ x: X, y: Y, vx: (Math.random() - .5) * .12, vy: Math.random() * .08, c: [GOLD, '#FFFFFF', T.l][Math.floor(Math.random() * 3)], r: .005 + Math.random() * .008, star: 1, l: .6 + Math.random() * .7 }); } else I.on = false;
    const a = I.on ? 1 : Math.max(0, 1 - (t - I.t) * 1.6); if (a > 0 && I.L.length > 1) trail(x, I.L.map(([c, d]) => [c * H, d * H]), H * (n > 12 ? .0042 : .006), T.c, a); wand(x, X * H, Y * H, H * .001 * (p ? (n > 12 ? (q.pen ? .95 : .6) : 1.45) : .95), q.side ? 1 : -1, T.c, q.pen, t); if (p && n < 13 && inNow().length > 1) text(X * H, Y * H - H * .042, p.name, H * .02, '#FFFFFF', .9); if (p && p.E.off) arrow(x, X * H, Y * H, p.E.a, H * .012, T.c);
  });
  for (let i = puffs.length - 1; i >= 0; i--) { const b = puffs[i], k = (t - b.t) / b.l; if (k > 1) { puffs.splice(i, 1); continue; } x.globalAlpha = .55 * (1 - k); x.fillStyle = b.c; x.beginPath(); x.arc((b.x + b.vx * k * 2) * H, (b.y + b.vy * k * 2) * H, b.r * H * (.6 + k), 0, TAU); x.fill(); }
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } const X = (b.x + b.vx * k) * H, Y = (b.y + b.vy * k + (b.flat ? 0 : .22) * k * k) * H, r = Math.max(.5, b.r * H * (b.flat ? .5 + k / b.l : 1 - k / b.l)); if (b.star) { glint(x, X, Y, r * 2.1, b.c, 1, b.t * 9); continue; } x.globalAlpha = b.flat ? Math.min(1, 2 - 2 * k / b.l) : 1; x.fillStyle = b.c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); } x.globalAlpha = 1;
  ring(t); for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.2) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.2) ** 2)) * H, w.text, H * .04 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.2 - k) * 3)); }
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
  const on = mode !== 'warm'; if ($('hud').hidden === on) $('hud').hidden = !on; if (!on) return; const go = game.phase === 'play' && !between && mode === 'play', s = go ? Math.ceil(game.remain(t)) : '', L = game.n().map((n, i) => n - had[i]), key = `${s}|${L}|${wins}`; if (key === hudWas) return;
  const old = hudWas.split('|'); hudWas = key; if (go && String(s) !== old[0] && s <= 5 && s > 0) snd.play('tick'); if (go && String(s) !== old[0] && s === HOT) { snd.band(2, 'charm'); snd.play('alarm'); note('Everything counts double!'); } $('time').textContent = s === '' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('time').classList.toggle('hot', go && s <= HOT);
  const was = (old[1] || '').split(','); [0, 1].forEach((i) => { const e = document.querySelector(`.l${i} strong`); if (String(L[i]) !== was[i]) { e.textContent = `${L[i]} ${L[i] === 1 ? 'spell' : 'spells'}`; if (L[i] > +was[i]) { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } } document.querySelectorAll(`.n${i} .pips i`).forEach((o, k) => o.classList.toggle('on', k < wins[i])); });
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
const able = () => inNow().filter((p) => active(P[p])), notReady = () => able().filter((p) => P[p].wish !== game.round), lastOne = (pid) => { const L = notReady(); return L.length === 1 && L[0] === pid; };
// What Next does now, in the dock, in the command center and on the host's phone.
function steps() {
  const L = able(), all = Object.keys(names), on = `Round ${game.round} of 3`; if (mode === 'warm') { const off = all.filter((p) => !P[p] || !active(P[p])).map((p) => names[p].name), w = !all.length ? 'Waiting for the players' : off.length ? `Waiting for ${off.length > 3 ? `${off.length} players` : off.join(', ')}` : 'Everybody’s here'; if ($('wait').textContent !== w) $('wait').textContent = w; }
  family.step(mode === 'warm' ? { go: L.length ? 'Start the game' : '', now: 'Practice round', why: 'Somebody has to line up their phone first' } : mode === 'over' ? { now: 'The winners' } : between ? { go: 'Next round', now: on } : card.up ? { go: 'Start the round', now: on } : { now: on });
  if (mode === 'warm' && L.length && all.every((p) => P[p] && P[p].wish === 9)) start(); // everybody tapped Skip
}
function next() { if (mode === 'warm') start(); else if (mode === 'play') { if (between) nextRound(); else if (card.up) cardTill = 0; } steps(); }
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('result').hidden = !(mode === 'over' || between); }
function start() { if (mode !== 'warm' || !able().length) return; snd.start(); family.begin(); mode = 'play'; even(); wins = [0, 0]; whole = [0, 0]; rest(1); }
// Which spells come by. They go on through the book all night, also after a reload, so the same one doesn't come back soon.
const keepBag = () => { try { sessionStorage.setItem('conjure-bag', JSON.stringify(game.bag)); } catch { /* private window */ } }; try { game.bag = (JSON.parse(sessionStorage.getItem('conjure-bag')) || []).filter((k) => SPELLS[k]); } catch { /* none yet */ }
// The card before a round, as in Haul: everybody reads it and taps "I'm ready".
let cardFrom = 0, cardTill = 0;
let had = [0, 0]; // what each side had cast before this round
function rest(k) { [bits, words].forEach((L) => { L.length = 0; }); between = false; count = 9; game.round = k; keepBag(); cardFrom = sec(); cardTill = cardFrom + 45; game.go('ready', cardFrom); had = game.n(); inNow().forEach((p) => { P[p].by = ''; }); const C = cardOf(k); card.show({ small: `Round ${k} of 3`, name: C.name, boxes: C.boxes, tells: C.tells }); snd.band(.5, 'charm'); show(); inNow().forEach((p) => tellOne(p, true)); }
// Best of three. After each round a card says who took it, in the words every game uses.
let wins = [0, 0], whole = [0, 0], nextT = 0, between = false; // whole = the side's share of the spells, over all rounds
function result(all) {
  const d = game.done, w = d.side, L0 = SIDES[1 - w], best = (title, k) => { const top = Math.max(0, ...inNow().map((p) => (game.people[p] || {})[k] || 0)), L = top ? inNow().filter((p) => (game.people[p] || {})[k] === top).slice(0, 2) : []; return L.length ? `<p><small>${title}</small><span>${L.map((p) => esc(nameOf(p))).join(', ')}</span><b>${top}</b></p>` : ''; };
  const e = $('result'); e.className = `t${w}`; e.querySelector('h1').textContent = all ? `${SIDES[w]} wins it all!` : `${SIDES[w]} takes it!`; e.querySelector('p').textContent = `${d.early ? `The dragon didn’t even wait, and sat on ${L0}.` : `The dragon sat down on ${L0}.`} ${all ? `${wins[w]}\u00a0rounds\u00a0to\u00a0${wins[1 - w]}.` : 'First\u00a0to\u00a02\u00a0rounds.'}`;
  $('best').innerHTML = best('Most spells cast', 'casts') + best('Loudest yeller', 'helped');
}
function roundDone() {
  if (mode !== 'play' || game.phase !== 'over') return; const w = game.done.side, all = ++wins[w] > 1, n = game.n().map((v, i) => v - had[i]); [0, 1].forEach((i) => { whole[i] += n[i] / Math.max(1, n[0] + n[1]); }); hudWas = ''; partyAt = sec(); $('note').classList.remove('on'); words.length = 0; result(all); snd.play('fanfare'); snd.band(.5, 'charm');
  if (all) mode = 'over'; else { between = true; drop(nextT); nextT = later(nextRound, 7000); } show(); steps(); inNow().forEach((p) => tellOne(p, true));
  // The points go to the family's leaderboard as soon as there's a winner. Who won two rounds always has more than who won one.
  if (all) family.over([0, 1].map((i) => ({ name: SIDES[i], score: wins[i] * 200 + Math.round(whole[i] * 50), people: inNow().filter((p) => P[p].side === i && game.people[p]) })));
}
function nextRound() { drop(nextT); if (between && mode === 'play') rest(game.round + 1); }

game.go('warm', sec()); snd.band(.5, 'charm'); show(); addEventListener('resize', size); size(); requestAnimationFrame(loop); watchConnection(net);

// Who has registered. Somebody is in the game once their phone is here, and out again after two minutes without a word. They stay in the family either way.
const names = {}; function seen(all) { Object.keys(names).forEach((p) => { if (!all[p]) { delete names[p]; if (P[p]) out(p); } }); Object.entries(tag(all)).forEach(([p, r]) => { names[p] = r; if (P[p]) named(p); }); }
function named(pid) { const r = names[pid], p = P[pid]; if (!r || !p) return; const had = p.name; p.name = String(r.name).slice(0, 24); if (!had && now() > 2500) snd.joins(inNow().length); }
function out(pid) { delete P[pid]; game.drop(pid); }
family.ready.then(() => { link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  setInterval(() => { if (mode === 'play') return; Object.keys(P).forEach((p) => { if (now() - P[p].heard > 120e3) out(p); }); }, 10e3);
  family.keeps({ no: 1, save: () => (mode !== 'play' ? null : { t: sec(), between, wins, whole, had, game: game.save() }), load: goOn }); }, () => {});
// The big screen was reloaded in the middle of the game: the same round, the same second, and everybody where they were (../family/big.js, keeps). Their phones come back while it counts.
function goOn(v) {
  ahead += v.t - sec(); game.load(v.game); mode = 'play'; wins = v.wins; whole = v.whole; game.list().forEach((p) => { const q = game.people[p]; if (q.bot) return; if (names[p]) { P[p] = { ...fresh(p), heard: now(), how: 'p', side: q.side }; named(p); } else game.away(p); });
  if (v.between) rest(game.round + 1); else if (game.phase !== 'play') rest(game.round); else { had = v.had; hudWas = ''; if (game.dare) dareIs(game.dare.k); if (game.moon) moonIs(true); snd.band(1, 'charm'); show(); steps(); }
}
if (rehearsal) window.CHARM = { game, P, R, SPELLS, get mode() { return mode; }, get card() { return card.up; }, start, next, sec, rest };
