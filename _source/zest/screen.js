// The big screen of Zest: who's in, the fruit, every sword, the scores. The game's rules are in rules.js, the drawings in art.js.
/* global ZEST_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeGame, where, R } from './rules.js';
import { unpack, makeClock, tellPack } from '../pointer/wire.js';
import { fruit, half, splat, blade, garden, leaves, ready, LOOK } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.5), now = () => performance.now(), sec = () => now() / 1000;
// Clean colors that stand out on green and from each other. After twelve players they come around again.
const COLORS = ['#FF3D63', '#2F80FF', '#FFC400', '#A646FF', '#00C2C7', '#FF8A1F', '#FF6FC4', '#FFFFFF', '#5B4BFF', '#E0162B', '#7FE8FF', '#1B2A8C'];
// How far people sit: the nearer, the wider the same screen looks. Degrees from the middle to the side.
const SEATS = { near: 27, middle: 20, far: 14 };
let seats = 'middle', mode = 'warm', from = 0, count = 0, bigAt = 0; try { seats = SEATS[localStorage.getItem('zest-seats')] ? localStorage.getItem('zest-seats') : 'middle'; } catch { /* private mode */ }
const P = {}, front = $('stage'), back = $('back'), fx = front.getContext('2d'), swords = $('swords'), sx = swords.getContext('2d'), bx = back.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name);
basics({ outside: false, newest: { version: ZEST_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake(); ready();

/* ---------- the two pictures: the garden with the splashes, and everything that moves ---------- */
let W = 0, H = 0, K = 1, green = null, bush = null, stale = true;
function size() { const w = innerWidth, h = innerHeight; K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [front, back, swords].forEach((c) => { c.width = W; c.height = H; }); green = garden(W, H); bush = leaves(W, H); stale = true; room(); }
// While the card with the code is up, the fruit stay beside it.
const room = () => { const c = $('join'), r = mode === 'warm' && !c.hidden ? c.getBoundingClientRect().left * K : W; game.wide(Math.max(.9, (r > 200 ? r : W) / H)); };

const bits = [], halves = [], walls = [], words = []; let shake = 0;
const say = (x, y, text, color, big) => { words.push({ x, y, text, color, big, t: sec() }); if (words.length > 24) words.shift(); };
function juice(x, y, ang, kind, r, n = 14) { const c = LOOK[kind].juice; for (let i = 0; i < n; i++) { const a = ang + (Math.random() - .5) * 1.5 + (Math.random() < .3 ? Math.PI : 0), v = .25 + Math.random() * 1.1; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .25, r: r * (.05 + Math.random() * .13), c, t: sec(), l: .5 + Math.random() * .5 }); } if (bits.length > 420) bits.splice(0, bits.length - 420); }
const wall = (x, y, kind, s) => { walls.push({ x, y, c: splat(LOOK[kind].juice, Math.floor(Math.random() * 4)), a: Math.random() * 6, s, t: sec() }); if (walls.length > 26) walls.shift(); stale = true; };
function emit(e) {
  const p = P[e.pid], c = p ? p.color : '#fff';
  if (e.type === 'cut') {
    const t = sec(), f = e.f, turn = f.a + f.spin * (t - f.t0), vy = f.vy + .95 * (t - f.t0); for (const s of [1, -1]) halves.push({ kind: f.kind, r: f.r, x: e.x, y: e.y, ang: e.ang, a: turn, s, vx: f.vx * .5 - Math.sin(e.ang) * s * .22 + Math.cos(e.ang) * .1, vy: Math.min(.1, vy * .5) + Math.cos(e.ang) * s * .22 - .12, w: s * (1 + Math.random() * 1.6), t });
    juice(e.x, e.y, e.ang, f.kind, f.r); wall(e.x, e.y, f.kind, f.r * 2.6); snd.cut(f.kind === 'pakwan' || f.kind === 'niyog'); if (e.pts) say(e.x, e.y - .03, `+${e.pts}`, c, f.kind === 'gold' ? 1.6 : 1); if (f.kind === 'gold') snd.play('sparkle');
  }
  if (e.type === 'many') { say(e.x, e.y - .1, `${e.n} in one swing!${e.pts ? ` +${e.pts}` : ''}`, c, 1.35); snd.play('ding'); }
  if (e.type === 'durian') { shake = sec(); juice(e.x, e.y, e.ang, 'durian', .12, 30); wall(e.x, e.y, 'durian', .42); snd.durian(); say(e.x, e.y - .05, `Durian!${e.pts ? ` −${-e.pts}` : ''}`, '#fff', 1.5); }
  if (e.type === 'slash') { juice(e.x + (Math.random() - .5) * .3, e.y + (Math.random() - .5) * .3, e.ang, 'big', .13, 9); snd.cut(true); bigAt = sec(); say(e.x + (Math.random() - .5) * .5, e.y - .12 - Math.random() * .2, `+${e.pts}`, c, .9); if (Math.random() < .4) wall(e.x + (Math.random() - .5) * .9, e.y + (Math.random() - .5) * .5, 'big', .3); }
  if (e.type === 'big') { snd.play('climb'); snd.band(2, 'party'); note('Everybody, slash the pakwan!'); }
  if (e.type === 'burst') { const f = e.f; for (let i = 0; i < 7; i++) { juice(f.x, f.y, i * .9, 'big', .2, 26); wall(f.x + (Math.random() - .5) * 1.1, f.y + (Math.random() - .5) * .6, 'big', .5); } for (const s of [1, -1]) halves.push({ kind: 'pakwan', r: f.r, x: f.x, y: f.y, ang: -.3, a: 0, s, vx: s * .3, vy: -.35, w: s * 1.2, t: sec() }); snd.cut(true); snd.play('hit'); shake = sec(); }
  if (e.type === 'over') setTimeout(finish, 1300);
  if (e.pid) tellOne(e.pid);
}
const game = makeGame({ emit });

/* ---------- the swords ---------- */
const TRAIL = .17;
const ours = (p, x, y) => { const k = (p.how === 'f' ? SEATS.middle : SEATS[seats]), w = W / H / 2; return [w + x / k * w, .5 + y / k * w]; };
function hear(pid, text, straight) {
  const u = unpack(text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh(pid)); p.heard = t; p.straight = straight; p.how = u.how; p.rtt = u.rtt; if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) { p.late += (t - p.clock.at(last.t) - p.late) * .05; }
  for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; const at = p.clock.at(s.t) / 1000, [x, y] = ours(p, s.x, s.y); p.x = x; p.y = y; if (u.how !== 'p' && u.how !== 'f') continue; p.trail.push({ x, y, t: at }); if (p.trail.length > 30) p.trail.shift(); if (mode === 'count' || mode === 'over') continue; p.v = game.tip(pid, x, y, at, at - (straight ? u.rtt / 2000 : .12) - .1, s.t / 1000); if (p.v > 4) snd.swing((p.v - 4) / 14); }
}
function fresh(pid) { const used = Object.values(P).map((p) => p.color), color = COLORS.find((c) => !used.includes(c)) || COLORS[Object.keys(P).length % COLORS.length]; return { pid, color, name: '', no: 0, x: 0, y: 0, v: 0, trail: [], how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0 }; }
let link = null; const here = (p) => now() - p.heard < 4000;
function tellOne(pid, again) { const p = P[pid]; if (!p || !link || !p.name) return; const L = game.table(), q = L.find((x) => x.pid === pid) || { pts: 0, cuts: 0, bad: 0, place: 0 }, text = tellPack({ phase: mode, pts: q.pts, cuts: q.cuts, bad: q.bad, place: q.place, of: inNow().length, color: p.color }); if (text === p.told && !again) return; p.told = text; p.toldAt = now(); link.tell(pid, text); }

/* ---------- drawing ---------- */
function paintBack(t) {
  for (let i = walls.length - 1; i >= 0; i--) if (t - walls[i].t > 7) walls.splice(i, 1); if (!stale && !walls.length) return; stale = walls.length > 0;
  bx.drawImage(green, 0, 0); for (const w of walls) { const k = t - w.t, s = w.s * H * Math.min(1, .6 + k * 5); bx.save(); bx.globalAlpha = .5 * Math.min(1, (7 - k) / 3); bx.translate(w.x * H, w.y * H + k * k * H * .0012); bx.rotate(w.a); bx.drawImage(w.c, -s / 2, -s / 2, s, s); bx.restore(); }
}
const pale = (c) => { const n = parseInt(c.length < 5 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 165; }; // on these the edge is dark
function text(x, y, s, px, color, a = 1) { const fx = sx; fx.save(); fx.globalAlpha = a; fx.font = `800 ${px}px -apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif`; fx.textAlign = 'center'; fx.textBaseline = 'middle'; fx.lineJoin = 'round'; fx.lineWidth = px * .24; const w = fx.measureText(s).width / 2 + px * .3; x = Math.max(w, Math.min(W - w, x)); fx.strokeStyle = pale(color) ? '#1F3205' : '#fff'; fx.strokeText(s, x, y); fx.fillStyle = color; fx.fillText(s, x, y); fx.restore(); }
function paint(t) {
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); const sh = t - shake; if (sh < .4) fx.translate(Math.sin(sh * 70) * H * .012 * (1 - sh / .4), Math.cos(sh * 58) * H * .01 * (1 - sh / .4));
  if (mode === 'warm' || mode === 'count') ring(t);
  for (const f of game.things) {
    if (t < f.t0) continue; const q = where(f, t), a = f.a + f.spin * (t - f.t0);
    if (f.kind === 'big') { const k = Math.min(1, (t - f.t0) * 2.5), hit = Math.max(0, 1 - (t - bigAt) * 7), s = (1 - (1 - k) ** 3) * (1 + hit * .07); fx.save(); fx.globalAlpha = .16; fx.fillStyle = '#fff'; for (const z of [1.35, 1.75]) { fx.beginPath(); fx.arc(q.x * H, q.y * H, f.r * H * z * s, 0, 7); fx.fill(); } fx.restore(); fruit(fx, 'big', q.x * H + Math.sin(t * 60) * hit * H * .006, q.y * H, f.r * H * s, Math.sin(t * 2.2) * .07); continue; }
    if (f.kind === 'durian') { fx.save(); fx.fillStyle = '#6A3FC4'; for (const z of [1.5, 1.95]) { fx.globalAlpha = .3 + .08 * Math.sin(t * 9); fx.beginPath(); fx.arc(q.x * H, q.y * H, f.r * H * z, 0, 7); fx.fill(); } fx.lineCap = 'round'; fx.lineWidth = H * .008; fx.strokeStyle = '#D9C6FF'; for (let i = -1; i < 2; i++) { const X = q.x * H + i * f.r * H * .62, Y = q.y * H - f.r * H * 1.35; fx.globalAlpha = .75; fx.beginPath(); for (let k = 0; k <= 8; k++) fx[k ? 'lineTo' : 'moveTo'](X + Math.sin(k * .9 + t * 7 + i) * H * .009, Y - k * H * .0085); fx.stroke(); } fx.restore(); }
    if (f.kind === 'gold') { fx.save(); fx.translate(q.x * H, q.y * H); fx.rotate(t * .8); fx.globalAlpha = .4; fx.fillStyle = '#FFF3B8'; for (let i = 0; i < 10; i++) { fx.rotate(Math.PI / 5); fx.beginPath(); fx.moveTo(0, 0); fx.lineTo(-f.r * H * .25, -f.r * H * 2); fx.lineTo(f.r * H * .25, -f.r * H * 2); fx.fill(); } fx.restore(); }
    fruit(fx, f.kind, q.x * H, q.y * H, f.r * H, f.kind === 'durian' ? a * .4 : a);
  }
  for (let i = halves.length - 1; i >= 0; i--) { const h = halves[i], k = t - h.t, y = h.y + h.vy * k + .8 * k * k; if (y > 1.4) { halves.splice(i, 1); continue; } half(fx, h.kind, (h.x + h.vx * k) * H, y * H, h.r * H, h.ang, h.a, h.s, h.w * k); }
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t; if (k > b.l) { bits.splice(i, 1); continue; } fx.fillStyle = b.c; fx.beginPath(); fx.arc((b.x + b.vx * k) * H, (b.y + b.vy * k + .7 * k * k) * H, Math.max(.5, b.r * H * (1 - k / b.l)), 0, 7); fx.fill(); }
  fx.drawImage(bush, 0, 0);
  for (const pid of inNow()) {
    const fx = sx, p = P[pid]; if (!here(p) || p.how === 'z' || p.how === 'a') continue; const out = (game.people[pid] || {}).out > t, L = p.trail.filter((q) => t - q.t < TRAIL + .05).map((q) => ({ x: q.x * H, y: q.y * H, age: Math.max(0, Math.min(1, (t - q.t) / (TRAIL + .05))) }));
    if ((game.people[pid] || {}).cutting) blade(fx, L, H * .011, p.color, out);
    // The tip, and who it is. Outside the screen it waits at the edge, so nobody loses theirs.
    const m = .02, X = Math.max(m, Math.min(W / H - m, p.x)), Y = Math.max(m, Math.min(1 - m, p.y)), off = X !== p.x || Y !== p.y, r = H * (off ? .009 : .0125); fx.save(); fx.globalAlpha = out ? .5 : 1; fx.fillStyle = 'rgba(31,50,5,.35)'; fx.beginPath(); fx.arc(X * H, Y * H + H * .004, r * 1.5, 0, 7); fx.fill(); fx.fillStyle = p.color === '#FFFFFF' ? '#34500A' : '#fff'; fx.beginPath(); fx.arc(X * H, Y * H, r * 1.42, 0, 7); fx.fill(); fx.fillStyle = p.color; fx.beginPath(); fx.arc(X * H, Y * H, r, 0, 7); fx.fill(); fx.restore();
    if (out) text(X * H, (Y - .05) * H, 'Pee-yew!', H * .026, '#8E6BD8'); else if (mode !== 'over' && p.v < 3 && inNow().length > 1) text(X * H, (Y + .043) * H, p.name, H * .024, '#FFFFFF', .95);
  }
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.15) { words.splice(i, 1); continue; } text(w.x * H, (w.y - .06 * (1 - (1 - k / 1.15) ** 2)) * H, w.text, H * .038 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.15 - k) * 3)); }
}
// Where to point while lining up: the middle of the whole screen.
function ring(t) { const fx = sx, L = inNow().map((p) => P[p]).filter((p) => here(p) && p.how === 'a'); if (!L.length && mode !== 'count') return; const X = W / 2, Y = H / 2, r = H * (mode === 'count' ? .24 : .085); fx.save(); fx.translate(X, Y); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; fx.globalAlpha = (1 - k) * .8; fx.strokeStyle = '#fff'; fx.lineWidth = H * .006; fx.beginPath(); fx.arc(0, 0, r * (.6 + k), 0, 7); fx.stroke(); } if (mode === 'count') { fx.restore(); return; } fx.globalAlpha = 1; fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(0, 0, r * .5, 0, 7); fx.fill(); fx.fillStyle = '#6B9413'; fx.beginPath(); fx.arc(0, 0, r * .3, 0, 7); fx.fill(); fx.fillStyle = '#fff'; fx.beginPath(); fx.arc(0, 0, r * .12, 0, 7); fx.fill(); fx.restore(); text(X, Y + r * 1.75, 'Point here', H * .04, '#FFFFFF'); }

function loop() {
  const t = sec(); if (mode !== 'count' && mode !== 'over') { game.step(t); if (game.phase === 'big' && mode === 'play') mode = 'big'; }
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else begin(t); } }
  const left = game.remain(t), s = mode === 'play' || mode === 'big' ? Math.ceil(left) : ''; if ($('time').textContent !== String(s)) { $('time').textContent = s; $('time').classList.toggle('hot', mode === 'play' && left <= R.rush); if (mode === 'play' && left <= 5 && left > 0) snd.play('tick'); if (mode === 'play' && s === R.rush) { note('Fruit rush!'); snd.band(2, 'party'); } }
  paintBack(t); paint(t); if (now() - chipsAt > 120) chips(); inNow().forEach((p) => { if (now() - P[p].toldAt > 400) tellOne(p, true); }); requestAnimationFrame(loop);
}
let noteT = 0; const note = (s) => { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 2400); };

/* ---------- the page around it ---------- */
let chipsAt = 0, chipsWere = '';
function chips() {
  chipsAt = now(); const L = inNow(), T = Object.fromEntries(game.table().map((r) => [r.pid, r])), lead = Math.max(0, ...L.map((p) => (T[p] || {}).pts || 0));
  const html = L.map((pid) => { const p = P[pid], pts = (T[pid] || {}).pts || 0, st = !here(p) ? 'Away' : p.how === 'a' ? 'Lining up' : mode === 'warm' ? 'Ready' : ''; return `<li class="${here(p) ? '' : 'gone'}${lead && pts === lead && mode !== 'warm' ? ' lead' : ''}" style="--c:${p.color}">${av({ pid, av: p.av })}<b>${esc(p.name)}</b><i>${mode === 'warm' ? st : pts}</i></li>`; }).join('');
  if (html !== chipsWere) { chipsWere = html; $('chips').innerHTML = html; $('chips').className = L.length > 12 ? 'many' : L.length > 7 ? 'some' : ''; }
  const n = L.filter((p) => here(P[p]) && ['p', 'f'].includes(P[p].how)).length; $('start').disabled = !n; $('start').textContent = n ? 'Start' : L.length ? 'Waiting for somebody to line up' : 'Scan to join first';
}
function show() { document.body.dataset.mode = mode; $('title').hidden = mode !== 'warm'; $('join').hidden = mode !== 'warm'; $('end').hidden = mode !== 'over'; room(); }
function start() { if (mode === 'play' || mode === 'big' || mode === 'count' || $('start').disabled) return; snd.start(); mode = 'count'; $('aim').classList.add('on'); count = 9; from = sec() + 3; game.go('over', sec()); [bits, halves, words].forEach((L) => { L.length = 0; }); snd.band(1, 'party'); show(); inNow().forEach((p) => tellOne(p)); }
function begin(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); show(); inNow().filter((p) => !here(P[p])).forEach((p) => game.drop(p)); game.go('play', t); inNow().forEach((p) => { game.person(p); Object.assign(P[p], { all: 0, lost: 0 }); }); snd.play('go'); inNow().forEach((p) => tellOne(p)); }
function lobby() { mode = 'warm'; game.go('warm', sec()); snd.band(.5, 'party'); show(); }
function finish() {
  mode = 'over'; const T = game.table().filter((r) => P[r.pid] && P[r.pid].name), top = T.slice(0, 3); snd.play('fanfare'); snd.band(.5, 'party');
  const order = [top[1], top[0], top[2]].filter(Boolean), best = T.slice().sort((a, b) => b.best - a.best)[0];
  $('podium').innerHTML = order.map((r) => `<figure class="p${r.place}"><div class="who" data-p="${esc(r.pid)}"></div><figcaption style="--c:${P[r.pid].color}"><small>${r.place === 1 ? 'Winner' : r.place === 2 ? '2nd' : '3rd'}</small><b>${esc(P[r.pid].name)}</b><i>${r.pts}</i></figcaption></figure>`).join(''); $('podium').querySelectorAll('.who').forEach((e) => { const r = T.find((x) => x.pid === e.dataset.p), c = document.createElement('canvas'); c.width = 440; c.height = 480; e.append(c); dance(c, r); });
  $('rest').innerHTML = T.slice(3).map((r) => `<li style="--c:${P[r.pid].color}"><em>${r.place}</em>${av({ pid: r.pid, av: P[r.pid].av })}<b>${esc(P[r.pid].name)}</b><i>${r.pts}</i></li>`).join(''); $('best').textContent = best && best.best >= R.many ? `Best swing: ${P[best.pid].name}, ${best.best} in one go` : '';
  // For Justin: how the aim did, in numbers, to send back after trying it.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Swings<th>That cut<th>Fruit<th>Durians</tr>${T.map((r) => { const p = P[r.pid]; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${r.swings}<td>${r.swings ? Math.round(r.hits / r.swings * 100) : 0}%<td>${r.cuts}<td>${r.bad}</tr>`; }).join('')}</table><p>Seats: ${seats}. Screen ${innerWidth} × ${innerHeight}. The projector’s own delay isn’t in here.</p>`;
  inNow().forEach((p) => tellOne(p)); show();
}
function dance(c, r) { const x = c.getContext('2d'), go = () => { if (!c.isConnected || mode !== 'over') return; x.clearRect(0, 0, 440, 480); bobs.draw(x, r.pid, 220, 462, 430, { t: sec(), pose: r.place === 1 ? 'trophy' : r.place === 2 ? 'cheer' : 'stand', speed: 0, shirt: P[r.pid] && P[r.pid].color }); requestAnimationFrame(go); }; go(); }

const seat = (s) => { seats = s; try { localStorage.setItem('zest-seats', s); } catch { /* until this page closes */ } document.querySelectorAll('[data-seat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.seat === s)); };
document.querySelectorAll('[data-seat]').forEach((b) => { b.onclick = () => seat(b.dataset.seat); }); seat(seats);
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = false; start(); }; $('more').onclick = lobby; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else start(); } });
addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('zest-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => { chipsWere = ''; });
  net.on('players', (v) => { const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh(pid)), was = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av; if (!was && now() > 2500) snd.joins(inNow().length); }); Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; game.drop(pid); } }); });
  // Somebody who left (no word for two minutes, between rounds) makes room.
  const opened = now(); setInterval(() => { if (mode === 'play' || mode === 'big') return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.ZEST = { game, P, get mode() { return mode; }, start };
