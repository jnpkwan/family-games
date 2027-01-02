// The big screen of Poise: who's in, the mountain, everybody's tongs, the yeti, the scores. The game's rules are in rules.js, the drawings in art.js.
/* global POISE_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { unpack, makeClock, tellPack } from '../pointer/wire.js';
import { makeGame, surface, ROUNDS, EASE, R } from './rules.js';
import { mountain, ball, tongs, yeti, beams, fresh as redraw } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.4), now = () => performance.now(), sec = () => now() / 1000;
// Clean colors that stand out on dark ice and from each other. After twelve players they come around again.
const COLORS = ['#FF3D63', '#FFC400', '#2F8BFF', '#3DDC84', '#FF8A1F', '#B45CFF', '#00C9C8', '#FF6FC4', '#C6F03C', '#FFFFFF', '#E0162B', '#8F9BFF'];
// How far people sit: the nearer, the wider the same screen looks. Degrees from the middle to the side.
const SEATS = { near: 27, middle: 20, far: 14 }, keep = (k, L, or) => { try { const v = localStorage.getItem(`poise-${k}`); return L[v] ? v : or; } catch { return or; } }, store = (k, v) => { try { localStorage.setItem(`poise-${k}`, v); } catch { /* until this page closes */ } };
let seats = keep('seats', SEATS, 'middle'), ease = keep('ease', EASE, 'normal'), mode = 'warm', round = 0, from = 0, count = 0;
const P = {}, front = $('stage'), back = $('back'), fx = front.getContext('2d'), bx = back.getContext('2d'), inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: { version: POISE_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake();

/* ---------- the mountain ---------- */
let W = 0, H = 0, lair = { x: 0, s: .2 };
const where = () => {
  const wide = W / H, k = (wide / 2 / SEATS[seats]) / (16 / 9 / 2 / 20), e = EASE[ease]; if (round) return { wide, full: wide, left: 0, top: .3, bottom: .875, k, ease: e };
  const c = $('join').getBoundingClientRect(), right = mode === 'warm' && c.left > innerWidth * .4 ? c.left * (W / innerWidth) / H - .02 : wide; return { wide: right, full: wide, left: .03, top: .61, bottom: .885, k, ease: e };
};
function build() { const w = where(); game.build(round, w, sec()); lair = round ? { x: w.wide / 2, s: .215 } : { x: w.wide - .24, s: .2 }; paintBack(); if (!round) game.go(sec(), 'warm'); }
function paintBack() { redraw(); bx.drawImage(mountain(W, H, game.tunnels, game.top), 0, 0); }
// Another size in the middle of a round: the tunnels stay as they are, only the picture is made again.
let wasWide = 0; function size() { const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [front, back].forEach((c) => { c.width = W; c.height = H; }); if (mode === 'play' && Math.abs(W / H - wasWide) < .02) paintBack(); else if (mode === 'play') { paintBack(); note('Keep this window as it is while you play'); } else build(); wasWide = W / H; }

/* ---------- what happens ---------- */
const bits = [], words = []; let shake = -9, noteT = 0;
const note = (s, long) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), long || 2400); };
const say = (x, y, text, color, big = 1) => { words.push({ x, y, text, color, big, t: sec() }); if (words.length > 24) words.shift(); };
const chips2 = (x, y, n, c, v = .7) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - .25, r: .004 + Math.random() * .009, c: c[i % c.length], a: Math.random() * 6, t: sec(), l: .4 + Math.random() * .5 }); } if (bits.length > 300) bits.splice(0, bits.length - 300); };
function emit(e) {
  const p = P[e.pid], c = p ? p.color : '#fff';
  if (e.type === 'grab') { snd.grab(); p.st = 'h'; }
  if (e.type === 'scrape') p.scraped = sec();
  if (e.type === 'crack') { snd.crack(); chips2(e.x, e.y, 22, ['#fff', '#CFE5F1', '#8FB8D0', c]); say(e.x, e.y - .05, 'Crack!', '#fff', 1.15); p.cracked = sec(); shake = sec(); }
  if (e.type === 'out') { snd.out(e.o.gold); chips2(e.x, e.y, e.o.gold ? 40 : 18, e.o.gold ? ['#FFC93C', '#FFF0B8', '#fff'] : ['#fff', c], .5); if (e.pts) say(e.x, e.y - .05, `+${e.pts}`, c, e.o.gold ? 1.9 : 1.35); else say(e.x, e.y - .05, 'Out!', c, 1.3); }
  if (e.type === 'stir') { snd.stir(); document.body.dataset.yeti = 'stir'; note('Don’t move!', R.settle * 1000); }
  if (e.type === 'look') { snd.look(); snd.band(0, 'heist'); document.body.dataset.yeti = 'look'; }
  if (e.type === 'caught') { say(e.x, e.y - .06, `You moved!${e.pts ? ` −${-e.pts}` : ''}`, '#FFC93C', 1.3); p.cracked = sec(); snd.play('nope'); }
  if (e.type === 'steady') { say(e.x, e.y - .06, `Steady! +${e.pts}`, c, 1.3); }
  if (e.type === 'asleep') { delete document.body.dataset.yeti; $('note').classList.remove('on'); snd.band(round > 2 ? 2 : 1, 'heist'); snd.play('ding'); }
  if (e.type === 'over') { delete document.body.dataset.yeti; $('note').classList.remove('on'); endRound(); }
  if (e.pid) tellOne(e.pid); else if (['stir', 'look', 'asleep'].includes(e.type)) inNow().forEach((x) => tellOne(x));
}
const game = makeGame({ emit });

/* ---------- the hands ---------- */
const ours = (p, x, y) => { const k = p.how === 'f' ? SEATS.middle : SEATS[seats], w = W / H / 2; return [w + x / k * w, .5 + y / k * w]; };
// A message is what every pointer game sends (wire.js), with one sign in front: + the thumb is down, - it isn't.
function hear(pid, text, straight) {
  const s0 = String(text), grip = s0[0] === '+', u = unpack(s0.slice(1)); if (!u || !/^[+-]/.test(s0)) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.rtt = u.rtt; if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05; if (!p.name) return; let any = false;
  for (const s of u.list) {
    if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const at = Math.min(t, p.clock.at(s.t)) / 1000; [p.x, p.y] = ours(p, s.x, s.y); if (u.how !== 'p' && u.how !== 'f') continue; any = true;
    if (u.how === 'p' && ((mode === 'count' && count > 0 && count < 3) || game.yeti === 'look')) { p.wob.push(s.x, s.y); if (p.wob.length > 120) wobble(p); } else if (p.wob.length) wobble(p);
    game.hand(pid, p.x, p.y, at, grip);
  }
  if (!any && grip !== p.grip && ['p', 'f'].includes(u.how)) game.hand(pid, p.x, p.y, sec(), grip); p.grip = grip;
}
// How much a hand moved while it was told to hold still, in degrees.
function wobble(p) { const L = p.wob; p.wob = []; if (L.length < 60) return; const n = L.length / 2, m = [0, 0]; L.forEach((v, i) => { m[i % 2] += v / n; }); p.sway.push(Math.sqrt(L.reduce((s, v, i) => s + (v - m[i % 2]) ** 2, 0) / n)); }
function fresh(pid) { const used = Object.values(P).map((p) => p.color), color = COLORS.find((c) => !used.includes(c)) || COLORS[Object.keys(P).length % COLORS.length]; return { pid, color, name: '', no: 0, x: -1, y: -1, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, grip: false, wob: [], sway: [], told: '', toldAt: 0, cracked: -9, scraped: -9 }; }
let link = null; const here = (p) => now() - p.heard < 4000, works = (p) => here(p) && ['p', 'f'].includes(p.how);
// To a phone: the usual line (wire.js), and what its tongs are doing: h holding, s scraping, k cracked or caught.
function tellOne(pid, again) {
  const p = P[pid]; if (!p || !link || !p.name) return; const q = game.table().find((x) => x.pid === pid) || { pts: 0, out: 0, cracks: 0, caught: 0, place: 0 }, st = q.hold ? (q.scr ? 's' : 'h') : q.stun > sec() ? 'k' : '';
  const text = `${tellPack({ phase: mode === 'play' && game.yeti !== 'sleep' ? game.yeti : mode, pts: q.pts, cuts: q.out, bad: q.cracks + q.caught, place: q.place, of: inNow().length, color: p.color })}|${st}|${round}|${q.steady || 0}`; if (text === p.told && !again) return; p.told = text; p.toldAt = now(); link.tell(pid, text);
}

/* ---------- drawing ---------- */
const pale = (c) => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 165; };
function text(x, y, s, px, color, a = 1) { fx.save(); fx.globalAlpha = a; fx.font = `800 ${px}px -apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.lineJoin = 'round'; fx.lineWidth = px * .26; const w = fx.measureText(s).width / 2 + px * .3; x = Math.max(w, Math.min(W - w, x)); fx.strokeStyle = pale(color) ? '#102231' : '#fff'; fx.strokeText(s, x, y); fx.fillStyle = color; fx.fillText(s, x, y); fx.restore(); }
let snored = 0;
function paint(t) {
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); if (mode === 'over') return; const sh = t - shake; if (sh < .25) fx.translate(Math.sin(sh * 80) * H * .005 * (1 - sh / .25), 0);
  const ly = surface(lair.x, W / H, game.top), calm = mode !== 'play' || game.yeti === 'sleep', hush = game.yeti === 'look';
  // He lies behind the ridge, so he never covers a way out. While somebody lines up in the lobby he ducks: the middle of the screen is where they point.
  const duck = mode === 'warm' && inNow().some((p) => here(P[p]) && P[p].how === 'a'); lair.up = Math.max(0, Math.min(1, (lair.up === undefined ? 1 : lair.up) + (duck ? -.07 : .05))); const sunk = (1 - lair.up) ** 2 * 1.5 * lair.s;
  fx.save(); fx.beginPath(); fx.moveTo(0, -H); for (let i = 0; i <= 60; i++) { const X = lair.x + (i / 60 - .5) * lair.s * 3; fx.lineTo(X * H, (surface(X, W / H, game.top) + .004) * H); } fx.lineTo(W, -H); fx.closePath(); fx.clip(); if (lair.up > .02) yeti(fx, lair.x * H, (ly - .1 * lair.s + sunk) * H, lair.s * H * 1.02, t, calm ? 'sleep' : game.yeti, t - game.yetiAt); fx.restore(); if (calm && mode !== 'count' && t - snored > 3.7) { snored = t; snd.snore(); }
  if (hush && mode === 'play') beams(fx, lair.x * H, (ly - .6 * lair.s) * H, H, W, t - game.yetiAt, R.look);
  if (mode === 'warm' || mode === 'count') ring(t);
  const held = [];
  for (const o of game.things) { if (o.by && P[o.by]) { held.push(o); continue; } const k = Math.min(1, (t - o.born) * 3); if (o.gold) glow(o, t); ball(fx, o, H, { a: o.a, s: k < 1 ? 1 - (1 - k) ** 3 : 1 }); }
  for (const pid of inNow()) {
    const p = P[pid]; if (!works(p)) continue; const g = game.person(pid), o = g.hold, out = g.stun > t, m = .015, X = Math.max(m, Math.min(W / H - m, p.x)), Y = Math.max(m, Math.min(1 - m, p.y)), edge = pale(p.color) ? '#102231' : '#fff';
    if (o) { const bad = g.scr > 0; if (o.gold) glow(o, t); ball(fx, o, H, { a: o.a, ring: p.color }); if (bad && o.wall) { chips2(o.wall.x, o.wall.y, 1, ['#FFC93C', '#fff'], .35); snd.scrape(); fx.save(); fx.globalAlpha = .5 + .5 * Math.sin(t * 50); fx.fillStyle = '#FFC93C'; fx.beginPath(); fx.arc(o.wall.x * H, o.wall.y * H, H * .011, 0, 7); fx.fill(); fx.restore(); } tongs(fx, o.x, o.y, H, p.color, o.r * .96, { edge }); text(o.x * H, (o.y + o.r + .02) * H, p.name, H * .02, '#FFFFFF', .9); }
    else { tongs(fx, X, Y, H, p.color, p.grip && !out ? .004 : .019, { dim: out ? .5 : 1, tilt: out ? Math.sin(t * 40) * .18 * Math.max(0, g.stun - t) : 0, edge }); text(X * H, (Y + .03) * H, out && mode === 'play' ? 'Oops' : p.name, H * .022, '#FFFFFF', out ? .7 : .95); }
  }
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } const r = b.r * H * (1 - k / b.l); fx.save(); fx.translate((b.x + b.vx * k) * H, (b.y + b.vy * k + .8 * k * k) * H); fx.rotate(b.a + k * 6); fx.fillStyle = b.c; fx.beginPath(); fx.moveTo(-r, -r * .6); fx.lineTo(r, -r * .2); fx.lineTo(r * .1, r); fx.fill(); fx.restore(); }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.3) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .05 * (1 - (1 - k / 1.3) ** 2)) * H, w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.3 - k) * 3)); }
}
const glow = (o, t) => { fx.save(); fx.translate(o.x * H, o.y * H); fx.rotate(t * .7); fx.globalAlpha = .35; fx.fillStyle = '#FFE9A8'; for (let i = 0; i < 8; i++) { fx.rotate(Math.PI / 4); fx.beginPath(); fx.moveTo(0, 0); fx.lineTo(-o.r * H * .3, -o.r * H * 1.9); fx.lineTo(o.r * H * .3, -o.r * H * 1.9); fx.fill(); } fx.restore(); };
// Where to point while lining up: the middle of the whole screen.
function ring(t) { const L = inNow().filter((p) => here(P[p]) && P[p].how === 'a'); if (!L.length || mode === 'count') return; const X = W / 2, Y = H / 2, r = H * .075; fx.save(); fx.translate(X, Y); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; fx.globalAlpha = 1 - k; fx.strokeStyle = '#FFC93C'; fx.lineWidth = H * .007; fx.beginPath(); fx.arc(0, 0, r * (.6 + k), 0, 7); fx.stroke(); } fx.globalAlpha = 1; for (const [q, c] of [[.55, '#fff'], [.38, '#102231'], [.16, '#FFC93C']]) { fx.fillStyle = c; fx.beginPath(); fx.arc(0, 0, r * q, 0, 7); fx.fill(); } fx.restore(); text(X, Y + r * 1.5, 'Point here', H * .04, '#FFFFFF'); }

/* ---------- the run of a game ---------- */
function loop() {
  const t = sec(); game.step(t);
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; $('card').classList.toggle('on', k > 3); $('aim').classList.toggle('on', k <= 3 && k > 0); if (k > 0 && k <= 3) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else if (k <= 0) begin(t); } }
  const left = game.remain(t), s = mode === 'play' ? Math.ceil(left) : ''; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= 10); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); }
  paint(t); if (now() - chipsAt > 120) chips(); inNow().forEach((p) => tellOne(p, now() - P[p].toldAt > 400)); requestAnimationFrame(loop);
}
let chipsAt = 0, chipsWere = '';
function chips() {
  chipsAt = now(); const L = inNow(), T = Object.fromEntries(game.table().map((r) => [r.pid, r])), lead = Math.max(0, ...L.map((p) => (T[p] || {}).pts || 0));
  const html = L.map((pid) => { const p = P[pid], q = T[pid] || {}, pts = q.pts || 0, st = !here(p) ? 'Away' : p.how === 'a' ? 'Lining up' : ''; return `<li class="${here(p) ? '' : 'gone'}${lead && pts === lead && mode !== 'warm' ? ' lead' : ''}" style="--c:${p.color}">${av({ pid, av: p.av })}<b>${esc(p.name)}</b>${mode === 'warm' ? (st ? `<i>${st}</i>` : '') : `<i>${pts}</i>`}</li>`; }).join('');
  if (html !== chipsWere) { chipsWere = html; $('chips').innerHTML = html; $('chips').className = L.length > 9 ? 'many' : L.length > 6 ? 'some' : ''; }
  const n = L.filter((p) => works(P[p])).length; $('start').disabled = !n; $('start').textContent = n ? 'Start' : L.length ? 'Waiting for somebody to line up' : 'Scan to join first';
  $('noise').style.setProperty('--n', game.noise.toFixed(3)); $('noise').classList.toggle('loud', game.noise > .6); $('round').textContent = round ? `Round ${round} of ${ROUNDS.length}` : '';
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('join').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; }
function start() { if (['play', 'count', 'rest'].includes(mode) || $('start').disabled) return; snd.start(); Object.keys(game.people).forEach((p) => { if (!P[p] || !here(P[p])) game.drop(p); }); inNow().forEach((p) => { game.person(p); Object.assign(P[p], { all: 0, lost: 0, sway: [], wob: [] }); }); game.clear(); ready(1); }
// The next mountain: its name first, then the countdown, and everybody points at the number.
function ready(n) { round = n; mode = 'count'; count = 99; from = sec() + 6.4; [bits, words].forEach((L) => { L.length = 0; }); show(); build(); const L = ROUNDS[n - 1]; $('card').innerHTML = `<small>Round ${n} of ${ROUNDS.length}</small><b>${L.name}</b><p>${L.say}</p>`; snd.band(.5, 'heist'); snd.play('open'); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); show(); inNow().forEach((p) => { game.person(p).on = here(P[p]); wobble(P[p]); }); game.go(t); snd.band(round > 2 ? 2 : 1, 'heist'); snd.play('start'); inNow().forEach((p) => tellOne(p)); }
function endRound() { mode = 'rest'; show(); snd.play('hit'); note('Time!', 1700); snd.band(.5, 'heist'); inNow().forEach((p) => tellOne(p)); setTimeout(() => { if (mode !== 'rest') return; if (round < ROUNDS.length) ready(round + 1); else finish(); }, 2000); }
function lobby() { mode = 'warm'; round = 0; show(); snd.band(.5, 'heist'); build(); }
function finish() {
  mode = 'over'; const T = game.table().filter((r) => P[r.pid] && P[r.pid].name), top = T.slice(0, 3), order = [top[1], top[0], top[2]].filter(Boolean); snd.play('fanfare');
  $('podium').innerHTML = order.map((r) => `<figure class="p${r.place}"><div class="who" data-p="${esc(r.pid)}"></div><figcaption style="--c:${P[r.pid].color}"><small>${r.place === 1 ? 'Winner' : r.place === 2 ? '2nd' : '3rd'}</small><b>${esc(P[r.pid].name)}</b><i>${r.pts}</i></figcaption></figure>`).join(''); $('podium').querySelectorAll('.who').forEach((e) => { const r = T.find((x) => x.pid === e.dataset.p), c = document.createElement('canvas'); c.width = 440; c.height = 480; e.append(c); dance(c, r); });
  $('rest').innerHTML = T.slice(3).map((r) => `<li style="--c:${P[r.pid].color}"><em>${r.place}</em>${av({ pid: r.pid, av: P[r.pid].av })}<b>${esc(P[r.pid].name)}</b><i>${r.pts}</i></li>`).join('');
  const calm = T.filter((r) => r.out > 2).sort((a, b) => a.cracks / a.out - b.cracks / b.out || b.out - a.out)[0]; $('best').textContent = calm ? `Steadiest hand: ${P[calm.pid].name}, ${calm.out} out and ${calm.cracks ? `only ${calm.cracks} ${calm.cracks === 1 ? 'crack' : 'cracks'}` : 'not one crack'}` : '';
  // For Justin: how the aim and the tunnels did, in numbers, to send back after trying it.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Wobble<th>Taken<th>Out<th>Cracks<th>Scrapes<th>Each<th>Caught</tr>${T.map((r) => { const p = P[r.pid], s = p.sway; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${s.length ? `${(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2)}°` : ''}<td>${r.grabs}<td>${r.out}<td>${r.cracks}<td>${r.scrapes}<td>${r.grabs ? (r.secs / r.grabs).toFixed(1) : 0} s<td>${r.caught}</tr>`; }).join('')}</table><p>Seats: ${seats}. Tunnels: ${ease}. Screen ${innerWidth} × ${innerHeight}. The projector’s own delay isn’t in here.</p>`; $('numbers').hidden = true;
  inNow().forEach((p) => tellOne(p)); show();
}
function dance(c, r) { const x = c.getContext('2d'), go = () => { if (!c.isConnected || mode !== 'over') return; x.clearRect(0, 0, 440, 480); bobs.draw(x, r.pid, 220, 462, 430, { t: sec(), pose: r.place === 1 ? 'trophy' : r.place === 2 ? 'cheer' : 'stand', speed: 0, shirt: P[r.pid] && P[r.pid].color }); requestAnimationFrame(go); }; go(); }

const mark = (k, v) => document.querySelectorAll(`[data-${k}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[k] === v));
document.querySelectorAll('[data-seat]').forEach((b) => { b.onclick = () => { seats = b.dataset.seat; store('seats', seats); mark('seat', seats); if (mode === 'warm') build(); }; }); document.querySelectorAll('[data-ease]').forEach((b) => { b.onclick = () => { ease = b.dataset.ease; store('ease', ease); mark('ease', ease); if (mode === 'warm') build(); }; }); mark('seat', seats); mark('ease', ease);
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = !inNow().some((p) => works(P[p])); if ($('start').disabled) lobby(); else start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else if (mode === 'warm') start(); } });
addEventListener('resize', size); show(); size(); snd.band(.5, 'heist'); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('poise-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode(); if (mode === 'warm') build();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => { chipsWere = ''; });
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), was = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av; if (!was) { game.person(pid); if (now() > 2500) snd.joins(inNow().length); } }); Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; game.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between games) makes room.
  const opened = now(); setInterval(() => { if (!['warm', 'over'].includes(mode)) return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.POISE = { game, P, SEATS, get mode() { return mode; }, get round() { return round; }, get seats() { return seats; }, start };
