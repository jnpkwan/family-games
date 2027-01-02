// The big screen of Spark: the evening sky, everybody who plays at the bottom of it, where each of them points, and the scores. The rules are in rules.js, the drawings in art.js.
/* global PAGE_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeClock, tellPack } from '../pointer/wire.js';
import { unpack } from '../pointer/tap-wire.js';
import { makeGame, where, R, SHAPES } from './rules.js';
import * as art from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.5), now = () => performance.now(), sec = () => now() / 1000;
// Light colors that glow in an evening sky and stay apart from each other. After twelve players they come around again.
const COLORS = ['#FFD23F', '#45D6FF', '#FF6666', '#7DF09A', '#FFFFFF', '#FF9F45', '#B7A4FF', '#4F90FF', '#D9F24E', '#FF9CCB', '#35DDC0', '#E8BE92'];
// How far people sit: the nearer, the wider the same screen looks. Degrees from the middle to the side.
const SEATS = { near: 27, middle: 20, far: 14 };
let seats = 'middle', mode = 'warm', from = 0, count = 0, winner = ''; try { seats = SEATS[localStorage.getItem('fireworks-seats')] ? localStorage.getItem('fireworks-seats') : 'middle'; } catch { /* private mode */ }
const P = {}, back = $('back'), bx = back.getContext('2d'), front = $('stage'), fx = front.getContext('2d'), marks = $('marks'), sx = marks.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: { version: PAGE_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake(); art.ready();

/* ---------- the pictures ---------- */
let W = 0, H = 0, K = 1, town = null, lit = null, lx = null, walk = null, wins = [], lamps = {}; // lamps = which window is lit, and in whose color
function size() {
  const w = innerWidth, h = innerHeight; K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [back, front, marks].forEach((c) => { c.width = W; c.height = H; }); bx.drawImage(art.sky(W, H), 0, 0);
  const t = art.city(W, H); town = t.c; wins = t.lights; walk = art.shore(W, H); lit = document.createElement('canvas'); lit.width = W; lit.height = H; lx = lit.getContext('2d'); relight(); room();
}
function relight() { lx.clearRect(0, 0, W, H); lx.drawImage(town, 0, 0); Object.keys(lamps).forEach((i) => { if (wins[i]) glaze(i); }); }
const glaze = (i) => { const [x, y, w, h] = wins[i]; lx.fillStyle = lamps[i]; lx.fillRect(x, y, w, h); lx.fillStyle = art.rgba(lamps[i], .22); lx.fillRect(x - w * .5, y - h * .4, w * 2, h * 1.8); };
// Every burst lights a few windows in the city in its color, so by the end the city shows who lit up the sky.
let turned = 0; function light(color, n) { if (mode === 'warm') return; for (let k = 0; k < n && wins.length; k++) { const i = turned++ % wins.length; lamps[i] = color; glaze(i); } }
// On the opening screen everything rises between the title and the card with the code.
let aside = 0; const room = () => { const c = $('join'), warm = mode === 'warm' && !c.hidden, r = warm ? c.getBoundingClientRect().left * K : W, l = warm ? Math.max(...[...document.querySelectorAll('#title h1, #title .lede')].map((e) => e.getBoundingClientRect().right)) * K : 0; aside = warm && r > W * .3 ? W - r : 0; const w = ((aside ? r : W) - l) / H; if (w > .3) game.room(l / H, w); else game.room(0, (W - aside) / H); };

const blooms = [], words = [], gone = []; let flashed = { t: -9, c: '#fff' };
const say = (x, y, text, color, big) => { words.push({ x, y, text, color, big, t: sec() }); if (words.length > 26) words.shift(); };
function bloom(x, y, colors, size, shape) { blooms.push({ x: x * H, y: y * H, r: size * H, size: size / .17, shape, colors, t: sec(), tw: ['star', 'heart', 'bloom'].includes(shape) ? (Math.random() - .5) * .3 : Math.random() * 6 }); if (blooms.length > 70) blooms.shift(); }
function emit(e) {
  const p = P[e.pid], c = p ? p.color : '#fff', f = e.f; if (p && ['burst', 'spark', 'lit'].includes(e.type)) p.glad = sec();
  if (e.type === 'burst') {
    const gold = f.kind === 'gold', s = gold ? .33 : e.perfect ? .27 : e.chain ? .19 : .165; bloom(e.x, e.y, gold ? ['#FFD76A', c] : [c], s, f.shape); if (e.perfect || gold) { bloom(e.x, e.y, ['#FFFFFF'], s * .5, 'small'); flashed = { t: sec(), c }; } snd.burst(gold ? 1.6 : e.perfect ? 1.2 : .7); light(c, gold ? 8 : e.perfect ? 5 : 2);
    if (e.pts) say(e.x, e.y - .02, e.perfect ? `Perfect! +${e.pts}` : `+${e.pts}`, c, gold ? 1.6 : e.perfect ? 1.15 : .95); else if (e.perfect) say(e.x, e.y - .02, 'Perfect!', c, 1.15); if (gold) snd.play('sparkle');
  }
  if (e.type === 'chain') { say(e.x, e.y - .1, `${e.n} in one go!`, c, 1.4); snd.play('ding'); }
  if (e.type === 'lit') { snd.lit(); say(f.px || e.x || 0, (f.py || 0) - .12, e.n >= f.need ? '' : f.need - e.n === 1 ? 'One more!' : `${f.need - e.n} more!`, c, 1.1); }
  if (e.type === 'duo') { const L = e.pids.map((k) => (P[k] || {}).color || '#fff'); e.pids.forEach((k) => { if (P[k]) P[k].glad = sec() + .5; }); bloom(e.x, e.y, L, .4, 'peony'); bloom(e.x, e.y, L.slice().reverse(), .25, 'ring'); flashed = { t: sec(), c: L[0] }; L.forEach((k) => light(k, 6)); snd.burst(1.8); snd.play('sparkle'); const who = e.pids.map((k) => (P[k] || {}).name).filter(Boolean); say(e.x, e.y - .04, `${who.length > 3 ? `${who.length} people` : who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who[who.length - 1]}` : who[0] || ''}${e.pts ? ` +${e.pts} each` : ''}`, '#FFFFFF', 1.35); e.pids.forEach((k) => tellOne(k)); }
  if (e.type === 'duoUp') { note(inNow().length >= 6 ? 'Three people, one firework!' : 'Two people, one firework!'); snd.play('climb'); }
  if (e.type === 'spark') { bloom(e.x, e.y, [c], .09 + Math.random() * .05, Math.random() < .3 ? SHAPES[Math.floor(Math.random() * 4)] : 'small'); snd.burst(.5); light(c, 1); }
  if (e.type === 'lantern') { gone.push({ f, x: e.x, y: e.y, t: sec() }); snd.lantern(); say(e.x, e.y - .05, `Leave the lanterns!${e.pts ? ` −${-e.pts}` : ''}`, '#FFE3A8', 1.2); }
  if (e.type === 'miss') { puffs.push({ x: e.x, y: e.y, t: sec(), c, n: 5, s: .03 }); snd.miss(); }
  if (e.type === 'fizz') puffs.push({ x: e.x, y: e.y, t: sec(), c: '#E9A7D6', n: 7, s: .045 });
  if (e.type === 'big') { mode = 'big'; snd.play('climb'); snd.band(3, 'party'); note('Grand finale! Tap, tap, tap!'); }
  if (e.type === 'over') setTimeout(finish, 1500);
  if (e.pid) tellOne(e.pid);
}
const puffs = [], game = makeGame({ emit });

/* ---------- who points where ---------- */
const ours = (p, x, y) => { const k = (p.how === 'f' ? SEATS.middle : SEATS[seats]), w = W / H / 2; return [w + x / k * w, .5 + y / k * w]; };
const LOOKED = .1; // a projector shows things this much later, and a tap answers what somebody saw
function hear(pid, text, straight) {
  const u = unpack(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.rtt = u.rtt;
  if (u.list.length) {
    if (u.no + 100 < p.no) { p.no = 0; p.tap = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
    for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; [p.x, p.y] = ours(p, s.x, s.y); }
  }
  for (const a of u.taps) {
    if (a.no <= p.tap && a.no + 100 > p.tap) continue; p.tap = a.no; p.tapAt = sec(); if (u.how !== 'p' && u.how !== 'f') continue; const [x, y] = ours(p, a.x, a.y);
    if (mode === 'over') { bloom(Math.max(0, Math.min(W / H, x)), Math.max(.05, Math.min(.75, y)), [p.color], .1, 'small'); snd.burst(.4); continue; } if (mode === 'count') continue;
    const at = a.t === null || p.clock.at(a.t) === null ? sec() : Math.min(sec(), p.clock.at(a.t) / 1000); game.tap(pid, x, y, sec(), at - (straight ? u.rtt / 2000 : .12) - LOOKED);
  }
}
function fresh(pid) { const used = Object.values(P).map((p) => p.color), color = COLORS.find((c) => !used.includes(c)) || COLORS[Object.keys(P).length % COLORS.length]; return { pid, color, name: '', no: 0, tap: 0, tapAt: -9, x: 0, y: 0, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0, glad: -9 }; }
let link = null; const here = (p) => now() - p.heard < 4000;
function tellOne(pid, again) { const p = P[pid]; if (!p || !link || !p.name) return; const L = game.table(), q = L.find((x) => x.pid === pid) || { pts: 0, cuts: 0, bad: 0, place: 0 }, text = tellPack({ phase: mode, pts: q.pts, cuts: q.cuts, bad: q.bad, place: q.place, of: inNow().length, color: p.color }); if (text === p.told && !again) return; p.told = text; p.toldAt = now(); link.tell(pid, text); }

/* ---------- drawing ---------- */
const FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif';
function text(x, X, Y, s, px, color, a = 1, weight = 800, edge = .22) { if (!s) return; x.save(); x.globalAlpha = a; x.font = `${weight} ${px}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (edge) { const w = x.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); x.lineWidth = px * edge; x.strokeStyle = '#2E0631'; x.strokeText(s, X, Y); } x.fillStyle = color; x.fillText(s, X, Y); x.restore(); }
const short = (x, s, px, most, weight) => { x.font = `${weight} ${px}px ${FONT}`; if (x.measureText(s).width <= most) return s; while (s.length > 1 && x.measureText(`${s}…`).width > most) s = s.slice(0, -1); return `${s.trim()}…`; };
// Everybody on the boardwalk, with their points. They jump when they burst something.
let table = {}, lead = 0;
function crowd(t) {
  const L = inNow(), n = L.length; if (!n || mode === 'over') return; const wide = W - aside, slot = Math.min(wide / n, H * .24), tall = Math.min(H * .125, slot * 1.05), many = n > 8, x0 = wide / 2 - slot * (n - 1) / 2, F = H * (many ? .938 : .95);
  L.forEach((pid, i) => {
    const p = P[pid], X = x0 + slot * i, up = here(p), glad = t - p.glad < .7, jump = glad ? Math.abs(Math.sin((t - p.glad) / .7 * Math.PI)) * H * .016 : 0, pts = (table[pid] || {}).pts || 0, top = mode !== 'warm' && lead > 0 && pts === lead;
    bobs.draw(fx, pid, X, F - jump, tall, { t, pose: glad ? 'cheer' : 'stand', speed: 0, shirt: p.color, alpha: up ? 1 : .4 }); const s = mode === 'warm' ? (!up ? 'Away' : p.how === 'a' || p.how === 'z' ? (many ? 'Aim' : 'Lining up') : 'Ready') : up ? String(pts) : 'Away', px = Math.min(H * (n > 14 ? .0185 : many ? .021 : .025), mode !== 'warm' ? 1e9 : slot * (many ? .27 : .135));
    if (many) { text(fx, X, H * .954, short(fx, p.name, px, slot * .96, 600), px, '#FFFFFF', up ? 1 : .5, 600, 0); text(fx, X, H * .981, s, px * 1.12, top ? art.RAMP.gold : p.color, up ? 1 : .5, 800, 0); } else { const a = short(fx, p.name, px, slot * .62, 600), w = fx.measureText(a).width; fx.font = `800 ${px}px ${FONT}`; const w2 = fx.measureText(s).width, g = px * .4, l = X - (w + g + w2) / 2; text(fx, l + w / 2, H * .976, a, px, '#FFFFFF', up ? 1 : .5, 600, 0); text(fx, l + w + g + w2 / 2, H * .976, s, px, top ? art.RAMP.gold : p.color, up ? 1 : .5, 800, 0); }
  });
}
function paint(t) {
  fx.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); const fl = t - flashed.t; if (fl < .5) { fx.globalAlpha = .16 * (1 - fl / .5); fx.fillStyle = flashed.c; fx.fillRect(0, 0, W, H); fx.globalAlpha = 1; }
  for (let i = blooms.length - 1; i >= 0; i--) { const b = blooms[i], k = t - b.t; if (k > art.lifeOf(b)) { blooms.splice(i, 1); continue; } art.burst(fx, b, k, blooms.length > 32 && b.size < 1); }
  fx.save(); fx.beginPath(); fx.rect(0, 0, W, H * art.WATER); fx.clip(); // nothing shows in the bay that's still behind the city
  for (const f of game.things) {
    if (t < f.t0) continue; const q = where(f, t); f.px = q.x; f.py = q.y; if (f.kind === 'lantern') { art.lantern(fx, q.x * H, q.y * H, f.r * H, t, f.a); continue; }
    const s = t - f.t0, off = s - f.up, pop = f.kind === 'shell' && Math.abs(off) < R.sweet ? 1 : 0, old = off > R.sweet ? Math.max(.25, 1 - (off - R.sweet) / (f.hang - R.sweet)) : 1, tail = []; if (off < 0) for (let i = 0; i < 12; i++) { const b = where(f, t - i * .022); tail.push([(b.x + Math.sin(i * 1.9 + t * 30) * .0016 * i * .5) * H, b.y * H + f.r * H * .7]); }
    fx.save(); fx.globalAlpha = old; if (f.kind === 'duo') { const L = Object.keys(f.lit).filter((k) => t - f.lit[k] < R.together).map((k) => (P[k] || {}).color || '#fff'); if (tail.length) art.rising(fx, f, q.x * H, q.y * H, f.r * H * .6, 0, 0, tail, 0); art.together(fx, f, q.x * H, q.y * H, f.r * H, L, t); } else art.rising(fx, f, q.x * H, q.y * H, f.r * H, Math.max(0, Math.min(1, s / f.up)), pop, tail, f.a * Math.sin(s * 2)); fx.restore();
    if (!f.heard) { f.heard = true; snd.rise(); }
  }
  fx.restore();
  for (let i = gone.length - 1; i >= 0; i--) { const g = gone[i], k = t - g.t; if (k > 1.6) { gone.splice(i, 1); continue; } art.lantern(fx, g.x * H, (g.y + .12 * k * k) * H, g.f.r * H, t, g.f.a, Math.min(1, k / 1.5)); }
  for (let i = puffs.length - 1; i >= 0; i--) { const b = puffs[i], k = (t - b.t) / .5; if (k >= 1) { puffs.splice(i, 1); continue; } fx.fillStyle = b.c; fx.globalAlpha = .6 * (1 - k); for (let j = 0; j < b.n; j++) { const a = j / b.n * 6.283, d = b.s * (1 - (1 - k) ** 2); fx.beginPath(); fx.arc((b.x + Math.cos(a) * d) * H, (b.y + Math.sin(a) * d) * H, H * .004 * (1 - k * .6), 0, 7); fx.fill(); } } fx.globalAlpha = 1;
  // The city in front of it, and the bay that shows every burst once more.
  const y = Math.floor(H * .6); fx.drawImage(lit, 0, y, W, Math.ceil(H * .205), 0, y, W, Math.ceil(H * .205)); for (const b of blooms) { const k = 1 - (t - b.t) / art.lifeOf(b); fx.save(); fx.beginPath(); fx.rect(0, H * art.WATER, W, H * (art.SHORE - art.WATER)); fx.clip(); fx.translate(b.x, H * (art.WATER + .03)); fx.scale(1, .34); art.shine(fx, b.colors[0], 0, 0, b.r * 1.15, .6 * k); fx.restore(); }
  fx.drawImage(walk, 0, H - walk.height); crowd(t);
  if (mode === 'warm' || mode === 'count') ring(t); const L = inNow(), r = H * (L.length > 10 ? .0095 : .012);
  if (mode !== 'over') for (const pid of L) {
    const p = P[pid]; if (!here(p) || p.how === 'z' || p.how === 'a') continue; const g = game.people[pid] || {}, out = g.out > t, m = .02, X = Math.max(m, Math.min(W / H - m, p.x)), Y = Math.max(m, Math.min(1 - m, p.y)), off = X !== p.x || Y !== p.y; // outside the screen it waits at the edge, so nobody loses theirs
    art.pointer(sx, X * H, Y * H, r, p.color, { off, out, wait: out ? 1 : Math.max(0, Math.min(1, ((g.next || 0) - t) / R.again)), tap: Math.min(1, (t - p.tapAt) * 6) }); if (L.length > 1) text(sx, X * H, (Y + (L.length > 10 ? .032 : .04)) * H, p.name, H * (L.length > 10 ? .0185 : .022), '#FFFFFF', out ? .5 : .92, 700, .2);
  }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.2) { words.splice(i, 1); continue; } text(sx, w.x * H, Math.max(.05, w.y - .06 * (1 - (1 - k / 1.2) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.2 - k) * 3)); }
}
// Where to point while lining up: the middle of the whole screen.
function ring(t) { const x = sx, L = inNow().map((p) => P[p]).filter((p) => here(p) && p.how === 'a'); if (!L.length && mode !== 'count') return; const X = W / 2, Y = H / 2, r = H * (mode === 'count' ? .24 : .085); x.save(); x.translate(X, Y); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; x.globalAlpha = (1 - k) * .8; x.strokeStyle = '#fff'; x.lineWidth = H * .006; x.beginPath(); x.arc(0, 0, r * (.6 + k), 0, 7); x.stroke(); } if (mode === 'count') { x.restore(); return; } x.globalAlpha = 1; for (const [q, c] of [[.5, '#fff'], [.3, '#A01C8A'], [.12, '#fff']]) { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r * q, 0, 7); x.fill(); } x.restore(); text(x, X, Y + r * 1.75, 'Point here', H * .04, '#FFFFFF'); }

let party = 0;
// Before anybody can play, the sky plays by itself. While the first ones line up it's quiet, so nothing is in front of the spot they point at.
function idle(t) {
  const L = inNow().map((p) => P[p]).filter(here); if (L.some((p) => ['p', 'f'].includes(p.how))) return; if (L.some((p) => p.how === 'a')) game.rest(t);
  for (const f of game.things.slice()) if (f.kind === 'shell' && t > f.t0 + f.up) { const q = where(f, t); game.things.splice(game.things.indexOf(f), 1); bloom(q.x, q.y, [COLORS[f.id % COLORS.length]], .2, f.shape); snd.burst(.6); }
}
function loop() {
  const t = sec(); if (mode !== 'count' && mode !== 'over') game.step(t); if (mode === 'warm') idle(t);
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else begin(t); } }
  // The sky belongs to the winner afterwards.
  if (mode === 'over' && winner && t > party) { party = t + .5 + Math.random() * .6; bloom(Math.random() * W / H, .1 + Math.random() * .4, [Math.random() < .75 ? winner : '#FFD76A'], .13 + Math.random() * .12, SHAPES[Math.floor(Math.random() * SHAPES.length)]); }
  const left = game.remain(t), s = mode === 'play' || mode === 'big' ? Math.ceil(left) : ''; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= R.rush); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); if (mode === 'play' && s === R.rush) { note('Faster!'); snd.band(2, 'party'); } }
  if (now() - keptAt > 120) keep(); paint(t); inNow().forEach((p) => { if (now() - P[p].toldAt > 400) tellOne(p, true); }); requestAnimationFrame(loop);
}
const LINES = ['Aim. Tap. Boom!', 'Wait for the top!', 'Two people, one firework!', 'Leave the lanterns alone.']; let said = 0; setInterval(() => { const e = $('play'); if (mode !== 'warm') return; e.style.opacity = 0; setTimeout(() => { e.textContent = LINES[said = (said + 1) % LINES.length]; e.style.opacity = 1; }, 360); }, 3600);
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
let keptAt = 0;
function keep() {
  keptAt = now(); const L = inNow(); table = Object.fromEntries(game.table().map((r) => [r.pid, r])); lead = Math.max(0, ...L.map((p) => (table[p] || {}).pts || 0)); if (mode === 'warm') L.forEach((p) => { if (here(P[p]) && ['p', 'f'].includes(P[p].how)) game.person(p); });
  const n = L.filter((p) => here(P[p]) && ['p', 'f'].includes(P[p].how)).length; $('start').disabled = !n; $('start').textContent = n ? 'Start' : L.length ? 'Waiting for somebody to line up' : 'Scan to join first';
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('join').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; room(); }
function start() { if (mode === 'play' || mode === 'big' || mode === 'count' || $('start').disabled) return; snd.start(); mode = 'count'; $('aim').classList.add('on'); count = 9; from = sec() + 3; game.go('over', sec()); [blooms, puffs, words, gone].forEach((L) => { L.length = 0; }); lamps = {}; turned = 0; relight(); snd.band(1, 'party'); show(); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); show(); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); inNow().filter((p) => here(P[p])).forEach((p) => game.person(p)); game.go('play', t); inNow().forEach((p) => Object.assign(P[p], { all: 0, lost: 0 })); snd.play('go'); inNow().forEach((p) => tellOne(p)); }
function lobby() { mode = 'warm'; game.go('warm', sec()); snd.band(.5, 'party'); show(); }
function finish() {
  if (mode !== 'big') return; mode = 'over'; const T = game.table().filter((r) => P[r.pid] && P[r.pid].name), top = T.slice(0, 3); winner = top[0] ? P[top[0].pid].color : ''; snd.play('fanfare'); snd.band(.5, 'party');
  const order = [top[1], top[0], top[2]].filter(Boolean), best = T.slice().sort((a, b) => b.best - a.best)[0], sharp = T.slice().sort((a, b) => b.perfect - a.perfect)[0];
  $('podium').innerHTML = order.map((r) => `<figure class="p${r.place}"><div class="who" data-p="${esc(r.pid)}"></div><figcaption style="--c:${P[r.pid].color}"><small>${r.place === 1 ? 'Winner' : r.place === 2 ? '2nd' : '3rd'}</small><b>${esc(P[r.pid].name)}</b><i>${r.pts}</i></figcaption></figure>`).join(''); $('podium').querySelectorAll('.who').forEach((e) => { const r = T.find((x) => x.pid === e.dataset.p), c = document.createElement('canvas'); c.width = 440; c.height = 480; e.append(c); dance(c, r); });
  $('rest').innerHTML = T.slice(3).map((r) => `<li style="--c:${P[r.pid].color}"><em>${r.place}</em>${av({ pid: r.pid, av: P[r.pid].av })}<b>${esc(P[r.pid].name)}</b><i>${r.pts}</i></li>`).join(''); $('best').textContent = [sharp && sharp.perfect > 1 && `Most perfect: ${P[sharp.pid].name}, ${sharp.perfect}`, best && best.best > 2 && `Longest chain: ${P[best.pid].name}, ${best.best} in one go`].filter(Boolean).join('. ');
  // For Justin: how the aim did, in numbers, to send back after trying it. "Just missed" = taps that landed right beside one.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Taps<th>Hit<th>Just missed<th>Perfect<th>Lanterns</tr>${T.map((r) => { const p = P[r.pid]; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${r.taps}<td>${r.taps ? Math.round(r.hits / r.taps * 100) : 0}%<td>${r.close}<td>${r.perfect}<td>${r.bad}</tr>`; }).join('')}</table><p>Seats: ${seats}. Screen ${innerWidth} × ${innerHeight}. The projector’s own delay isn’t in here.</p>`;
  inNow().forEach((p) => tellOne(p)); show();
}
function dance(c, r) { const x = c.getContext('2d'), go = () => { if (!c.isConnected || mode !== 'over') return; x.clearRect(0, 0, 440, 480); bobs.draw(x, r.pid, 220, 462, 430, { t: sec(), pose: r.place === 1 ? 'trophy' : r.place === 2 ? 'cheer' : 'stand', speed: 0, shirt: P[r.pid] && P[r.pid].color }); requestAnimationFrame(go); }; go(); }

const seat = (s) => { seats = s; try { localStorage.setItem('fireworks-seats', s); } catch { /* until this page closes */ } document.querySelectorAll('[data-seat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.seat === s)); };
document.querySelectorAll('[data-seat]').forEach((b) => { b.onclick = () => seat(b.dataset.seat); }); seat(seats);
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = false; start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else start(); } });
addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('fireworks-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => {});
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), was = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av; if (!was && now() > 2500) snd.joins(inNow().length); }); Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; game.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between rounds) makes room.
  const opened = now(); setInterval(() => { if (mode === 'play' || mode === 'big') return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.SPARK = { game, P, where, get mode() { return mode; }, start };
