// The big screen of Charm: who's on which side, every wand, every spell in the air. The rules are in rules.js, the shapes in runes.js, the drawings in art.js.
/* global CHARM_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeClock } from '../pointer/wire.js';
import { makeDuel, R, SIDES, ROUNDS } from './rules.js';
import { RUNES } from './runes.js';
import { unpackWand, tellPack } from './wire.js';
import { sky, circle, rock, hat, wand, owl, frog, charmed, hexagon, rune, runeSvg, trail, TEAM, GOLD } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.5), now = () => performance.now(), sec = () => now() / 1000, TAU = Math.PI * 2;
// How far people sit: the nearer, the wider the same screen looks. Degrees from the middle to the side.
const SEATS = { near: 27, middle: 20, far: 14 };
let seats = 'middle', mode = 'warm', from = 0, count = 0; try { seats = SEATS[localStorage.getItem('charm-seats')] ? localStorage.getItem('charm-seats') : 'middle'; } catch { /* private mode */ }
const P = {}, stage = $('stage'), x = stage.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: { version: CHARM_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake();

let W = 0, H = 0;
function size() {
  const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [stage, $('back')].forEach((c) => { c.width = W; c.height = H; }); $('back').getContext('2d').drawImage(sky(W, H), 0, 0);
  const s = Math.round(Math.min(1400, H * 1.05)), c = $('circle'); c.width = c.height = s; c.getContext('2d').drawImage(circle(s), 0, 0);
}

/* ---------- what flies around besides the spells ---------- */
const bits = [], words = [], rings = []; let shake = -9;
const say = (X, Y, text, color, big = 1) => { words.push({ x: X, y: Y, text, color, big, t: sec() }); if (words.length > 26) words.shift(); };
function burst(X, Y, color, n = 16, v = .5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); bits.push({ x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: i % 3 ? color : '#fff', r: .003 + Math.random() * .006, t: sec(), l: .4 + Math.random() * .5 }); } if (bits.length > 400) bits.splice(0, bits.length - 400); }
function emit(e) {
  const t = sec(), at = (pid) => place(pid), c = (pid) => TEAM[(duel.people[pid] || {}).side || 0].c;
  if (e.type === 'cast') { const q = at(e.s.from); snd.cast(e.great); burst(q.x, q.y - q.h * .7, c(e.s.from), e.great ? 14 : 7, .3); }
  if (e.type === 'block' || e.type === 'back') { const q = at(e.pid), back = e.type === 'back'; snd.block(back); rings.push({ pid: e.pid, t, c: back ? GOLD : c(e.pid), back }); burst(q.x, q.y - q.h * .6, TEAM[e.s.side].c, back ? 22 : 12, .45); if (duel.list().length < 11) say(q.x, q.y - q.h * 1.22, back ? 'Sent back!' : 'Blocked', back ? GOLD : '#FFFFFF', back ? .95 : .75); }
  if (e.type === 'hit') { const q = at(e.s.to); snd.hit(RUNES[e.s.rune].id); burst(q.x, q.y - q.h * .5, TEAM[e.s.side].c, 30, .7); say(q.x, q.y - q.h * 1.24, `${RUNES[e.s.rune].name}!`, TEAM[e.s.side].c, 1.25); if (e.power > 2) shake = t; }
  if (e.type === 'miss') { const q = at(e.pid); snd.miss(); if (duel.list().length < 11) say(q.x, q.y - q.h * 1.2, 'Fizz…', '#E2D0FF', .7); }
  if (e.type === 'sudden') { note('Next hit wins!'); snd.play('gasp'); }
  if (e.type === 'round') { shake = t; snd.play('fanfare'); between(e.side, e.round); }
  if (e.type === 'clash') { shake = t; snd.play('kaboom'); for (let i = 0; i < 12; i++) burst(W / H * i / 11, .17, TEAM[e.side].c, 14, .8); }
  if (e.type === 'over') setTimeout(finish, 1600);
  if (e.type === 'phase' && mode !== 'warm') { if (e.phase === 'play') { begin(e.round); } if (e.phase === 'ready') { note('The last clash counts double'); snd.band(2, 'party'); show(); } if (e.phase === 'clash') { snd.play('go'); show(); } }
  if (e.pid || e.s) [e.pid, e.s && e.s.to, e.s && e.s.from].filter(Boolean).forEach((p) => tellOne(p));
}
const duel = makeDuel({ emit });

/* ---------- where everybody stands ---------- */
// Waiting and in the clash in a row at the foot of the screen, in the duel on rocks at both sides. Everything in screen heights. A move from one to the other takes a moment.
const was = {}; let placedAt = 0, spots = {};
function layout() {
  const w = W / H, low = mode === 'warm' || ['ready', 'clash'].includes(duel.phase); spots = {};
  for (const side of [0, 1]) {
    const L = duel.list(side), n = L.length; if (!n) continue;
    L.forEach((pid, i) => { let q; if (low) { const rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows), r = Math.floor(i / per), c = i % per, zone = w / 2 - .12, h = mode === 'warm' ? (n > 5 ? .125 : n > 3 ? .16 : .19) : n > 5 ? .1 : .13, gap = Math.min(zone / per, h * 1.5); const X = .08 + gap * (c + .5 + (rows > 1 && r ? .35 : 0)); q = { x: X, y: .955 - (rows - 1 - r) * h * 1.02, h }; if (mode === 'warm') { const land = Math.min(1.07, w * .6), z = land / 2 - .05, rw = n > 3 ? 2 : 1, pr = Math.ceil(n / rw), g = Math.min(.24, z / (pr + (rw > 1 ? .4 : 0))), h2 = Math.min(rw > 1 ? .14 : .21, g / .74), i2 = i % pr, r2 = Math.floor(i / pr); q = { x: .045 + (z - g * (pr + (rw > 1 ? .4 : 0))) / 2 + g * (i2 + .5 + (r2 ? .4 : 0)), y: .895 - (rw - 1 - r2) * h2 * 1.06, h: h2 }; if (side) { spots[pid] = { ...q, x: land - q.x }; return; } } } else {
      const cols = n > 6 ? 3 : n > 3 ? 2 : 1, per = Math.ceil(n / cols), c = Math.floor(i / per), r = i % per, in2 = Math.min(per, n - c * per), step = Math.min(.36, .79 / per), h = Math.min(.21, step / 1.52), X = (cols > 2 ? .13 : .18) + c * (cols > 2 ? .2 : .27); q = { x: X, y: .555 + (r - (in2 - 1) / 2) * step + h * .55, h }; }
    if (side) q.x = w - q.x; spots[pid] = q; }); }
}
function place(pid) { return was[pid] || spots[pid] || { x: W / H / 2, y: .6, h: .15 }; }
function glide(dt) { layout(); for (const pid in spots) { const q = spots[pid], o = was[pid]; if (!o) { was[pid] = { ...q }; continue; } const k = 1 - Math.exp(-dt * 6); o.x += (q.x - o.x) * k; o.y += (q.y - o.y) * k; o.h += (q.h - o.h) * k; } Object.keys(was).forEach((p) => { if (!spots[p]) delete was[p]; }); }

/* ---------- the phones ---------- */
const ours = (p, X, Y) => { const k = p.how === 'f' ? SEATS.middle : SEATS[seats], w = W / H / 2; return [w + X / k * w, .5 + Y / k * w]; };
function fresh(pid) { return { pid, name: '', no: 0, x: W / H / 2, y: .5, trail: [], how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, pen: false, cast: -1, said: -1, told: '', toldAt: 0, what: '', rune: 0, angle: 0, fade: 0, q: [] }; }
let link = null; const here = (p) => now() - p.heard < 5000;
function hear(pid, text, straight) {
  const u = unpackWand(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.rtt = u.rtt; const inGame = duel.people[pid];
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
    if (u.pen && !p.pen) { p.trail = []; p.fade = 0; }
    for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const [X, Y] = ours(p, s.x, s.y); p.x = X; p.y = Y; if (u.pen) { p.trail.push([X, Y]); if (p.trail.length > 420) p.trail.shift(); } }
  }
  if (p.pen && !u.pen) p.fade = sec(); p.pen = u.pen; duel.pen(pid, u.pen); if (inGame) duel.at(pid, p.x, p.y, sec());
  // A spell counts once. The first word from a phone after this page was opened only says which number it's at.
  if (u.cast !== p.cast) { const first = p.cast < 0; p.cast = u.cast; if (!first && u.scores && inGame) { const r = duel.cast(pid, u.scores, sec()); if (r) { p.what = r.what; p.rune = r.rune === undefined ? 0 : r.rune; p.q.push(Math.max(...u.scores)); if (p.q.length > 200) p.q.shift(); } else p.what = ''; } p.said = p.cast; tellOne(pid, true); } // said = the last one whose outcome is known, so the phone never hears a number before what came of it
}
const counting = (t) => mode === 'count' || duel.phase === 'ready' || (duel.phase === 'pause' && duel.remain(t) <= 3);
function tellOne(pid, again) {
  const p = P[pid], q = duel.people[pid]; if (!p || !link || !p.name || !q) return; const t = sec(), c = duel.coming(pid)[0], ph = mode === 'over' ? 'over' : counting(t) ? 'count' : duel.phase === 'over' ? 'pause' : duel.phase, s = q.side, L = duel.life.map((v) => Math.round(v * 100));
  const text = tellPack({ phase: ph, side: s, may: duel.phase === 'pause' ? ROUNDS[Math.min(2, duel.round + 1)].may : duel.may(), want: c ? c.rune : -1, left: c ? Math.max(0, Math.round((c.t1 - t) * 1000)) : 0, of: c ? Math.round((c.t1 - c.t0) * 1000) : 0, out: Math.max(0, Math.round((q.out - t) * 10)), how: q.how, cast: Math.max(0, p.said), what: p.what, rune: p.rune, us: L[s], them: L[1 - s], ours: duel.wins[s], theirs: duel.wins[1 - s], won: mode === 'over' ? duel.winner : (duel.done || { side: 0 }).side, hits: q.hits, blocks: q.blocks });
  const key = text.replace(/^((?:[^|]*\|){4})[^|]*/, '$1'); if (key === p.told && !again) return; p.told = key; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- who's on which side ---------- */
// The smaller side gets the next one. Where a side is still short, an owl stands in, so both always have as many wands.
const people = (side) => inNow().filter((p) => P[p].side === side && (duel.people[p] || {}).on);
function even() {
  for (const pid of inNow()) { const p = P[pid]; if (p.side === undefined) { const n = [0, 1].map((s) => inNow().filter((q) => P[q].side === s).length); p.side = n[0] <= n[1] ? 0 : 1; net.update(`players/${pid}`, { team: String(p.side) }).catch(() => {}); } const ok = here(p) && p.how !== 'z', q = duel.people[pid]; if (ok) { if (!q || !q.on || q.side !== p.side) duel.join(pid, p.side); } else if (q && q.on && (mode === 'warm' || now() - p.heard > 6000 || p.how === 'z')) duel.away(pid); }
  const n = [0, 1].map((s) => people(s).length), most = Math.max(...n, mode === 'warm' ? 1 : 0); for (const s of [0, 1]) { const owls = duel.list(s).filter((p) => duel.people[p].bot), need = most - n[s]; for (let i = owls.length; i < need; i++) { let k = 1; while (duel.people[`owl${s}${k}`]) k++; duel.join(`owl${s}${k}`, s, true); } owls.slice(Math.max(0, need)).forEach((p) => duel.drop(p)); }
}
function move(pid) { const p = P[pid]; if (!p || mode !== 'warm') return; p.side = 1 - p.side; net.update(`players/${pid}`, { team: String(p.side) }).catch(() => {}); duel.drop(pid); even(); snd.play('touch'); }
$('mix').onclick = () => { const L = inNow().map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]); L.forEach(([, pid], i) => { if (P[pid].side !== i % 2) move(pid); }); };
stage.onclick = (e) => { if (mode !== 'warm') return; const k = W / innerWidth / H, X = e.clientX * k, Y = e.clientY * k; for (const pid of inNow()) { const q = was[pid]; if (q && Math.abs(X - q.x) < q.h * .4 && Y < q.y + .05 && Y > q.y - q.h * 1.3) { move(pid); return; } } };

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(X, Y, s, px, color, a = 1) { x.save(); x.globalAlpha = a; x.font = `800 ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * .26; const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.strokeStyle = color === '#FFFFFF' || color === GOLD || color === '#E2D0FF' ? '#1E1140' : '#fff'; x.strokeText(s, X, Y); x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
const nameOf = (pid) => (P[pid] ? P[pid].name : 'Kuwago');
function person(pid, t) {
  const q = duel.people[pid], s = was[pid]; if (!q || !s) return; const p = P[pid], X = s.x * H, hover = Math.sin(t * 1.3 + X) * H * .004, Y = s.y * H + hover, h = s.h * H, u = h / 200, side = q.side, dir = side ? -1 : 1, out = q.out > t, k = out ? 1 - (q.out - t) / R.out : 0, T = TEAM[side];
  rock(x, X, Y, h * .42, side); const won = mode !== 'warm' && duel.phase === 'pause' && duel.done && duel.done.side === side, lost = mode !== 'warm' && duel.phase === 'pause' && !won;
  x.save(); if (out) { const g = Math.min(1, k * 7) * Math.min(1, (1 - k) * 7); if (q.how === 'bubble') x.translate(0, -h * .2 * g); if (q.how === 'zap') x.translate(Math.sin(t * 90) * h * .03, 0); if (q.how === 'spin') { x.translate(X, Y - h * .45); x.rotate(t * 7 * g); x.translate(-X, -(Y - h * .45)); } if (q.how === 'shrink') { const z = 1 - .66 * g; x.translate(X, Y); x.scale(z, z); x.translate(-X, -Y); } }
  if (out && q.how === 'frog') frog(x, X, Y, h, side, t);
  else {
    const pen = p ? p.pen : q.pen, a = p ? Math.atan2((p.y - (s.y - s.h * .5)), p.x - s.x) : (side ? Math.PI : 0) + Math.sin(t * (pen ? 9 : 1.5) + X) * (pen ? .7 : .2), aim = Math.cos(a) * dir < -.2 ? (side ? Math.PI + .5 : -.5) : a; if (!p) owl(x, X, Y, h, side, t, dir);
    else { const f = out ? .5 : t; bobs.draw(x, pid, X, Y, h, { t: f, pose: won ? 'cheer' : lost ? 'sulk' : 'stand', speed: 0, shirt: T.c }); const j = won ? -Math.abs(Math.sin((Math.round((t + 0) * 24) / 24) * 5.2)) * 24 : 0, is = bobs.head(pid, T.c), top = (-76 + j + (lost ? 7 : 0) - is.y + is.top + 17) * u, tilt = lost ? .13 : Math.sin(t * 1.7) * .045; hat(x, X + (is.mid - is.x) * u + tilt * 60 * u, Y + top, u * .86, side, tilt); }
    if (!won && !lost) { const hx = X + dir * 40 * u, hy = Y - 44 * u; wand(x, hx, hy, u * 1.05, aim, T.c, pen && !out, t); x.fillStyle = p ? '#F0C39C' : '#6B4FA0'; x.strokeStyle = '#fff'; x.lineWidth = 4 * u; x.beginPath(); x.arc(hx, hy, 9.500 * u, 0, TAU); x.stroke(); x.fill(); }
  } x.restore(); if (out) charmed(x, q.how, X, Y - (q.how === 'bubble' ? h * .2 : 0), h * (q.how === 'shrink' ? .7 : 1), t, k);
  text(X, Y + h * .19, nameOf(pid), Math.max(H * .02, Math.min(H * .027, h * .15)), '#FFFFFF');
}
// What somebody has to draw now, right above them: the shape, and how long it takes to land.
function wanted(pid, t) {
  const L = duel.coming(pid), c = L[0], s = was[pid], q = duel.people[pid]; if (!c || !s || q.out > t) return; const r = Math.max(.036, Math.min(.056, s.h * (mode === 'warm' ? .25 : .32))) * H, dir = q.side ? -1 : 1, X = (s.x + dir * s.h * .52) * H, Y = (s.y - s.h * .98) * H, left = Math.max(0, (c.t1 - t) / (c.t1 - c.t0)), hurry = left < .35, z = Math.min(1, (t - c.t0) * 6) * (hurry ? 1 + .07 * Math.sin(t * 22) : 1);
  x.save(); x.translate(X, Y); x.scale(z, z); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r * 1.14, 0, TAU); x.fill(); x.strokeStyle = '#E2D6F5'; x.lineWidth = r * .15; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); x.strokeStyle = TEAM[c.side].c; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, r, -TAU / 4, -TAU / 4 + TAU * left); x.stroke(); rune(x, c.rune, 0, 0, r * .5, '#33205A', .24); x.restore(); if (L.length > 1) text(X + r, Y - r * .8, `+${L.length - 1}`, H * .024, '#FFFFFF');
}
function spellAt(s, k) { const a = place(s.from), b = place(s.to), x0 = a.x, y0 = a.y - a.h * .6, x1 = b.x, y1 = b.y - b.h * .5, d = Math.hypot(x1 - x0, y1 - y0), m = Math.sin(k * Math.PI) * s.bow * Math.min(.2, d * .24); return [(x0 + (x1 - x0) * k) * H, (y0 + (y1 - y0) * k - m) * H]; }
function spell(s, t) {
  const k = Math.min(.97, Math.max(0, (t - s.t0) / (s.t1 - s.t0))), c = TEAM[s.side].c, [X, Y] = spellAt(s, k), r = H * (.03 + .005 * Math.min(3, s.turns)) * (1 + (s.wait ? .12 * Math.sin(t * 30) : 0)); x.save(); x.fillStyle = s.turns ? GOLD : c; for (let i = 14; i > 0; i--) { const q = spellAt(s, Math.max(0, k - i * .013)); x.globalAlpha = .5 * (1 - i / 15); x.beginPath(); x.arc(q[0], q[1], r * (1 - i / 17) * .95, 0, TAU); x.fill(); } x.restore();
  x.save(); x.translate(X, Y); x.rotate(t * 1.5 * (s.side ? -1 : 1)); x.fillStyle = '#fff'; hexagon(x, r * 1.32); x.fill(); x.fillStyle = s.turns ? '#E59A00' : c; hexagon(x, r * 1.1); x.fill(); x.restore(); rune(x, s.rune, X, Y, r * .55, '#fff', .26);
}
function clash(t) {
  const w = W / H, y = .165 * H, live = duel.phase === 'clash' || duel.phase === 'over', k = W * (.5 + duel.knot * .46); if (!live) return;
  for (const side of [0, 1]) { const a = side ? W : 0, pull = duel.list(side).reduce((n, p) => n + duel.people[p].hold, 0) / Math.max(1, duel.list(side).length); for (let j = 0; j < 3; j++) { x.beginPath(); for (let i = 0; i <= 26; i++) { const X = a + (k - a) * i / 26, f = Math.sin(i / 26 * Math.PI); x[i ? 'lineTo' : 'moveTo'](X, y + f * Math.sin(i * 1.7 + t * (13 + j * 4) * (side ? -1 : 1) + j * 2) * H * (.008 + .016 * pull) * (j + 1) * .6); } x.lineCap = x.lineJoin = 'round'; x.strokeStyle = [TEAM[side].c, TEAM[side].l, '#fff'][j]; x.globalAlpha = [.5, .9, 1][j]; x.lineWidth = H * [.034, .016, .006][j] * (.7 + .6 * pull); x.stroke(); } x.globalAlpha = 1; }
  x.save(); x.translate(k, y); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 3, r = H * (.05 + .02 * Math.sin(t * 31 + i * 5)); x.strokeStyle = i % 2 ? GOLD : '#fff'; x.lineWidth = H * .006; x.beginPath(); x.moveTo(Math.cos(a) * H * .02, Math.sin(a) * H * .02); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.stroke(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, H * .026, 0, TAU); x.fill(); x.restore(); if (duel.phase !== 'clash') return;
  for (const pid of duel.list()) { const q = duel.people[pid], s = duel.spot(pid, t, w), X = s.x * H, Y = s.y * H, r = s.r * H, T = TEAM[q.side], h = q.hold; if (h > .3) { const a = X + (k - X) * .35; x.save(); x.globalAlpha = .28 * h; x.strokeStyle = T.c; x.lineWidth = H * .007; x.beginPath(); x.moveTo(X, Y - r); x.quadraticCurveTo(X, y + H * .09, a, y); x.stroke(); x.restore(); }
    x.save(); x.translate(X, Y); x.fillStyle = h > .3 ? T.c : 'rgba(30,17,64,.5)'; x.globalAlpha = h > .3 ? .35 + .4 * h : 1; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = r * .11; x.stroke(); x.strokeStyle = T.c; x.lineWidth = r * .07; x.beginPath(); x.arc(0, 0, r * .88, 0, TAU); x.stroke(); x.rotate(Math.sin(t * 2 + X) * .2 + h * t * 3); x.fillStyle = h > .8 ? '#fff' : GOLD; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, z = r * (i % 2 ? .24 : .54) * (1 + .12 * h); x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * z, Math.sin(a) * z); } x.closePath(); x.fill(); x.restore(); text(X, Y + r * 1.42, nameOf(pid), H * .024, '#FFFFFF'); }
}
// Where to point while lining up: the middle of the whole screen.
function ring(t) { const c = counting(t), L = inNow().map((p) => P[p]).filter((p) => here(p) && p.how === 'a'); if (!L.length && !c) return; const r = H * (c ? .24 : .07); x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, TAU); x.stroke(); } x.globalAlpha = 1; if (!c) [[.5, '#fff'], [.3, '#7A59B5'], [.12, '#fff']].forEach(([k, col]) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r * k, 0, TAU); x.fill(); }); x.restore(); if (!c) text(W / 2, H / 2 - r * 1.75, 'Point here', H * .038, '#FFFFFF'); }
// The same paper as on every winner's screen.
const PAPER = ['#FFC93C', '#FFFFFF', '#FF8A7D', '#7FE3D9', '#CDB2F0']; let partyAt = 0;
function confetti(t) { const k = t - partyAt; if (k > 14) return; for (let i = 0; i < 130; i++) { const s = (i * .6180339) % 1, late = (i * .7548776) % 1 * 4, a = k - late; if (a < 0) continue; const y = -.05 + a * (.17 + s * .13), X = ((i * .3819660) % 1) * W / H + Math.sin(a * 2 + i) * .03; if (y > 1.05) continue; x.save(); x.translate(X * H, y * H); x.rotate(a * (2 + s * 3) + i); x.scale(1, Math.cos(a * 5 + i)); x.fillStyle = PAPER[i % 5]; x.fillRect(-H * .007, -H * .0045, H * .014, H * .009); x.restore(); } }
function paint(t) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); if (mode === 'over') { confetti(t); return; } const sh = t - shake; if (sh < .4 && sh >= 0) x.translate(Math.sin(sh * 70) * H * .01 * (1 - sh / .4), Math.cos(sh * 58) * H * .008 * (1 - sh / .4));
  const L = duel.list().sort((a, b) => place(a).y - place(b).y); if (!(duel.phase === 'clash' && L.length > 10)) L.forEach((p) => person(p, t));
  for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i], k = (t - r.t) / .55, q = was[r.pid]; if (k > 1 || !q) { rings.splice(i, 1); continue; } const d = duel.people[r.pid] && duel.people[r.pid].side ? -1 : 1; x.save(); x.translate((q.x + d * q.h * .36) * H, (q.y - q.h * .5) * H); x.globalAlpha = 1 - k; hexagon(x, q.h * H * (.34 + .5 * (1 - (1 - k) ** 3)), TAU / 12); x.fillStyle = r.c; x.globalAlpha = .35 * (1 - k); x.fill(); x.globalAlpha = 1 - k; x.strokeStyle = '#fff'; x.lineWidth = H * .012; x.stroke(); x.strokeStyle = r.c; x.lineWidth = H * .006; x.stroke(); x.restore(); }
  clash(t); duel.spells.forEach((s) => spell(s, t)); if (duel.phase === 'play' || (duel.phase === 'warm' && L.length < 11)) L.forEach((p) => wanted(p, t));
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } x.fillStyle = b.c; x.beginPath(); x.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .25 * k * k) * H, Math.max(.5, b.r * H * (1 - k / b.l)), 0, TAU); x.fill(); }
  ring(t); const many = duel.list().length > 10;
  for (const pid of inNow()) {
    const p = P[pid], q = duel.people[pid]; if (!q || !here(p) || p.how === 'z' || p.how === 'a') continue; const c = TEAM[q.side].c, out = q.out > t, a = p.pen ? 1 : Math.max(0, 1 - (t - p.fade) * 2.6); if (p.trail.length > 1 && a > 0) trail(x, p.trail.map((v) => [v[0] * H, v[1] * H]), H * (many ? .0036 : .0052), out ? '#8E7BB8' : c, a);
    // The tip, and whose it is. Outside the screen it waits at the edge, so nobody loses theirs.
    const m = .02, X = Math.max(m, Math.min(W / H - m, p.x)) * H, Y = Math.max(m, Math.min(1 - m, p.y)) * H, r = H * (p.pen ? .0125 : .009); x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r * 1.5, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); if (inNow().length > 1 && duel.phase !== 'clash' && (!many || p.pen)) text(X, Y + H * .03, p.name, H * .02, '#FFFFFF', p.pen ? 1 : .8);
  }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.25) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.25) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.25 - k) * 3)); }
}

/* ---------- the clock of it all ---------- */
let before = 0, evenAt = 0, hudWas = '';
function loop() {
  const t = sec(), dt = Math.min(.1, t - before); before = t; if (t - evenAt > .3) { evenAt = t; even(); startable(); }
  if (mode === 'count') { beat(from - t); if (t >= from) { mode = 'play'; duel.begin(t); } } else if (mode !== 'over') { for (let left = dt; left > 0; left -= .034) duel.step(t, Math.min(.034, left), W / H); if (mode === 'play' && counting(t)) { $('between').hidden = true; beat(duel.remain(t)); } else if (mode === 'play') beat(9); }
  glide(dt); hud(t); paint(t); inNow().forEach((p) => { tellOne(p); if (now() - P[p].toldAt > 350) tellOne(p, true); }); requestAnimationFrame(loop);
}
function beat(left) { const k = left > 3 ? 9 : Math.ceil(left); $('aim').classList.toggle('on', left <= 3 && left > 0); if (k === count) return; count = k; if (k > 0 && k < 9) { const e = $('count'); e.textContent = k; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); snd.play('beep'); } }
function hud(t) {
  const on = mode === 'play' || mode === 'count', ph = duel.phase; if ($('hud').hidden === on) $('hud').hidden = !on; if (!on) return; const left = duel.remain(t), s = ph === 'play' ? (duel.sudden ? '!' : Math.ceil(left)) : ph === 'clash' ? Math.ceil(left) : '', key = `${s}|${duel.life.map((v) => v.toFixed(3))}|${duel.wins}|${ph}`; if (key === hudWas) return;
  const old = hudWas.split('|')[0]; hudWas = key; if (String(s) !== old && ph === 'play' && s <= 5 && s > 0) snd.play('tick'); if (String(s) !== old && ph === 'play' && s === 10) snd.band(2, 'party'); $('time').textContent = s; $('time').classList.toggle('hot', ph === 'play' && (s === '!' || s <= 10)); document.body.dataset.phase = ph;
  [0, 1].forEach((i) => { const b = document.querySelector(`.b${i}`), v = ph === 'play' || ph === 'pause' ? duel.life[i] : 1; b.querySelector('u').style.transform = `scaleX(${v})`; b.classList.toggle('low', v < .3 && ph === 'play'); const w = Array.from({ length: 5 }, (_, k) => `<em class="${k < duel.wins[i] ? 'on' : ''}"></em>`).join(''), e = b.querySelector('.won'); if (e.innerHTML !== w) e.innerHTML = w; });
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2800); };
function between(side, round) {
  const d = duel.life.map((v) => Math.round(v * 100)), next = ROUNDS[round + 1], old = ROUNDS[round].may; $('bHead').textContent = `${SIDES[side]} takes round ${round + 1}`; document.body.dataset.won = side; $('between').hidden = false; $('book').hidden = true; $('bSub').textContent = next ? (next.may - old > 1 ? 'New spells' : 'One new spell. It’s the hardest, and it hurts the most') : `${Math.max(...d)}% of their magic left. Now everybody’s wand at once`;
  $('bRunes').innerHTML = (next ? RUNES.slice(old, next.may).map((r, i) => `<figure>${runeSvg(old + i)}<b>${r.name}</b></figure>`) : []).join('');
}
function book() { $('book').innerHTML = RUNES.slice(0, duel.may()).map((r, i) => `<span>${runeSvg(i)}${r.name}</span>`).join(''); }

/* ---------- the page around it ---------- */
function startable() { if (mode !== 'warm') return; const L = inNow(), n = L.filter((p) => here(P[p]) && ['p', 'f'].includes(P[p].how)).length; $('start').disabled = !n; $('start').textContent = 'Start'; }
function show() { document.body.dataset.mode = mode; document.body.dataset.phase = duel.phase; $('title').hidden = $('join').hidden = $('games').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; if (mode !== 'play' || duel.phase !== 'pause') $('between').hidden = true; $('book').hidden = !(mode === 'play' && duel.phase === 'play'); book(); }
function start() { if (mode === 'play' || mode === 'count' || $('start').disabled) return; snd.start(); mode = 'count'; count = 9; from = sec() + 3; duel.go('idle', sec()); [bits, words, rings].forEach((L) => { L.length = 0; }); snd.band(1, 'party'); show(); }
function begin(round) { $('count').classList.remove('on'); snd.band(1, 'party'); snd.play('go'); note(ROUNDS[round].name); show(); if (!round) inNow().forEach((p) => Object.assign(P[p], { all: 0, lost: 0, q: [] })); }
function lobby() { mode = 'warm'; duel.go('warm', sec()); snd.band(.5, 'party'); show(); }
const best = (f) => duel.list().filter((p) => P[p]).map((p) => [f(duel.people[p]), p]).sort((a, b) => b[0] - a[0])[0];
function finish() {
  mode = 'over'; partyAt = sec(); const w = duel.winner; document.body.dataset.won = w; snd.play('fanfare'); snd.band(.5, 'party'); $('eHead').textContent = `${SIDES[w]} wins, ${duel.wins[w]} to ${duel.wins[1 - w]}`;
  $('crowd').innerHTML = duel.list(w).map((pid) => `<figure data-p="${esc(pid)}"><figcaption>${esc(nameOf(pid))}</figcaption></figure>`).join(''); $('crowd').className = duel.list(w).length > 6 ? 'many' : ''; $('crowd').querySelectorAll('figure').forEach((e) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; e.prepend(c); dance(c, e.dataset.p, w); });
  const M = [['Hardest hitter', best((p) => p.hits), (p) => `${p.hits} damage`], ['Best shield', best((p) => p.blocks + p.backs), (p) => `${p.blocks} blocked`], ['Steadiest hand', best((p) => (p.casts > 2 ? p.q / p.casts : 0) + p.held / R.clash), (p) => `${p.great} perfect shapes`]]; $('medals').innerHTML = M.filter((m) => m[1] && m[1][0] > 0).map(([n, [, pid], f]) => `<div style="--c:${TEAM[duel.people[pid].side].c}"><small>${n}</small><b>${esc(nameOf(pid))}</b><i>${f(duel.people[pid])}</i></div>`).join('');
  // For Justin: how the wands did, in numbers, to send back after trying it.
  const mid = (L) => (L.length ? Math.round(L.slice().sort((a, b) => a - b)[L.length >> 1] * 100) : 0); $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Shapes<th>Not read<th>Typical score<th>Steady<th>Blocked<th>Damage</tr>${inNow().filter((p) => duel.people[p]).map((pid) => { const p = P[pid], r = duel.people[pid]; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${r.casts + r.misses}<td>${r.misses}<td>${mid(p.q)}<td>${r.great}<td>${r.blocks}<td>${r.hits}</tr>`; }).join('')}</table><p>Seats: ${seats}. Screen ${innerWidth} × ${innerHeight}.</p>`; $('numbers').hidden = true; inNow().forEach((p) => tellOne(p, true)); show();
}
function dance(c, pid, side) { const y = c.getContext('2d'), go = () => { if (!c.isConnected || mode !== 'over') return; const t = sec(), h = 270, u = h / 200; y.clearRect(0, 0, 320, 400); if (!P[pid]) owl(y, 160, 385 - Math.abs(Math.sin(t * 5)) * 26, h, side, t); else { bobs.draw(y, pid, 160, 385, h, { t, pose: 'cheer', speed: 0, shirt: TEAM[side].c }); const j = -Math.abs(Math.sin(t * 5.2)) * 24, is = bobs.head(pid, TEAM[side].c), a = Math.sin(t * 5.2) * .09; hat(y, 160 + (is.mid - is.x) * u + a * 90 * u, 385 + (-76 + j - is.y + is.top + 17) * u, u * .86, side, a); } requestAnimationFrame(go); }; go(); }

const seat = (s) => { seats = s; try { localStorage.setItem('charm-seats', s); } catch { /* until this page closes */ } document.querySelectorAll('[data-seat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.seat === s)); };
document.querySelectorAll('[data-seat]').forEach((b) => { b.onclick = () => seat(b.dataset.seat); }); seat(seats);
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = false; start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else start(); } });
addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('charm-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), old = p.name; p.name = String(r.name).slice(0, 24); if (p.side === undefined && /^[01]$/.test(r.team)) p.side = +r.team; if (!old) { show(); if (now() > 2500) snd.joins(inNow().length); } }); Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; duel.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between duels) makes room.
  const opened = now(); setInterval(() => { if (mode === 'play' || mode === 'count') return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.CHARM = { duel, P, R, get mode() { return mode; }, start, was };
