// The big screen of Fathom: who's in, the ocean, every diver and their light, the air, the scores. The game's rules are in rules.js, the drawings in art.js.
/* global FATHOM_VERSION */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { esc, keepAwake, watchConnection } from '../pointer/common.js';
import { av, tag, watchFaces, bobs } from '../gameshow/faces.js';
import { qrOf } from '../gameshow/invite.js';
import { answerPhones } from '../gameshow/tide-link.js';
import { openRoom, roomCode } from '../pointer/room.js';
import { makeGame, makeSwimmer, sides, boat, DIVES, R } from './rules.js';
import { unpack, makeClock } from '../pointer/wire.js';
import { tellPack, bitRead, ROUND } from './say.js';
import * as A from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.5), now = () => performance.now(), sec = () => now() / 1000, TEAMS = A.TEAMS, store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* until this page closes */ } } };
// How far people sit: the nearer, the wider the same screen looks. Degrees from the middle to the side.
const SEATS = { near: 27, middle: 20, far: 14 };
let seats = SEATS[store.get('fathom-seats')] ? store.get('fathom-seats') : 'middle', mode = 'warm', from = 0, count = 0, cardTill = 0, overAt = 0, mates = {}; try { mates = JSON.parse(store.get('fathom-teams')) || {}; } catch { /* none yet */ }
const P = {}, seals = {}, view = {}, back = $('back'), stage = $('stage'), front = $('front'), bx = back.getContext('2d'), x = stage.getContext('2d'), sx = front.getContext('2d');
const inNow = () => Object.keys(P).filter((p) => P[p].name), here = (p) => now() - p.heard < 4000, active = (p) => here(p) && ['p', 'f'].includes(p.how);
basics({ outside: false, newest: { version: FATHOM_VERSION, ready: (calm) => mode === 'warm' && !inNow().length && calm() } }); keepAwake(); A.drawReady();

/* ---------- what happens, and what it looks and sounds like ---------- */
const words = [], bits = []; const teamOf = (pid) => (game.people[pid] || {}).team || 0, nameOf = (pid) => (P[pid] ? P[pid].name : 'A seal');
const say = (X, Y, text, color, big = 1) => { words.push({ x: X, y: Y, text, color, big, t: sec() }); if (words.length > 20) words.shift(); };
const foam = (X, Y, n, s = 1, up = 1) => { for (let i = 0; i < n; i++) bits.push({ x: X + (Math.random() - .5) * .04 * s, y: Y + (Math.random() - .5) * .03 * s, vx: (Math.random() - .5) * .08 * s, vy: -(.05 + Math.random() * .1) * up, r: (.003 + Math.random() * .006) * s, t: sec(), l: .7 + Math.random() * .9 }); if (bits.length > 260) bits.splice(0, bits.length - 260); };
const told = {}; const once = (k, s) => { if (told[k] || mode !== 'play') return; told[k] = 1; note(s); };
function emit(e) {
  const c = e.pid ? TEAMS[teamOf(e.pid)].color : e.team >= 0 ? TEAMS[e.team].color : '#fff';
  if (e.type === 'grab') { if (e.f.kind === 'crown' && !e.f.seen) { e.f.seen = true; note(`${nameOf(e.pid)} has the crown. Get it!`); } snd.grab(); foam(e.f.x, e.f.y, 5); if (e.f.need > 1 && e.f.by.length < e.f.need) once('heavy', `That one takes ${e.f.need}. Swim over and help!`); if (e.f.need > 1 && e.f.by.length === e.f.need) say(e.f.x, e.f.y - e.f.r - .05, 'Everybody tap!', c, .8); }
  if (e.type === 'lunge' || e.type === 'throw') { snd.swoosh(); foam(e.x || e.f.x, e.y || e.f.y, 6); } if (e.type === 'kick') { snd.kick(); foam(e.x, e.y, 3); }
  if (e.type === 'catch') say(e.f.x, e.f.y - .08, e.good ? 'Nice pass!' : 'Intercepted!', c, .85); if (e.type === 'bonk') { snd.steal(); foam(e.x, e.y, 14, 1.4); say(e.x, e.y - .06, 'Bonk!', c, 1.1); }
  if (e.type === 'steal') { snd.steal(); foam(e.x, e.y, 12, 1.4); say(e.x, e.y - .08, e.heavy ? `${nameOf(e.pid)} knocks ${nameOf(e.from)} off!` : `${nameOf(e.pid)} robs ${nameOf(e.from)}!`, c, .85); if (e.f.kind === 'crown') note(`${nameOf(e.pid)} stole the crown!`); if (P[e.from]) tellOne(e.from); }
  if (e.type === 'crown') { snd.crown(); note(`A crown! ${e.f.pts} points, and anybody can steal it`); }
  if (e.type === 'home') { snd.splash(); snd.home(e.pts); foam(e.f.x, R.top, 14, 1.6, 1.4); if (e.pts) say(e.f.x, R.top + .07, `+${e.pts}`, TEAMS[e.team].color, e.pts > 180 ? 2 : e.pts > 70 ? 1.5 : 1.1); hops.push({ kind: e.f.kind, x: e.f.x, r: e.f.r, team: e.team, t: sec() }); }
  if (e.type === 'knock') { if (e.f) snd.lose(); else snd.bubbles(4); foam(e.x, e.y, 16, 1.5); say(e.x, e.y - .07, e.f ? 'Dropped it!' : { jelly: 'Ouch!', eel: 'Ouch!', angler: 'Gotcha!' }[e.why], c, .85); if (e.f) once('drop', 'Dropped treasure sinks. First one there gets it!'); }
  if (e.type === 'hunt') { snd.chase(); once('eel', 'An eel! Teammates, lunge at it!'); }
  if (e.type === 'tow') { snd.play('sparkle'); say(e.f.x, e.f.y - .1, 'Turtle ride!', c); }
  if (e.type === 'ink') { snd.ink(); note(`Ink! ${TEAMS[e.team].name}’s side goes dark`); }
  if (e.type === 'whale') { snd.whale(); once('whale', 'A whale shark! Catch its bubbles for more air'); }
  if (e.type === 'air') { snd.bubbles(6); say(e.x, e.y, '+ air', '#D8F6F4', .9); }
  if (e.type === 'snap') { snd.chase(); } if (e.type === 'shy') foam(e.x, e.y, 10, 1.5);
  if (e.type === 'low') { snd.heart(); note(`${TEAMS[e.team].name}, come up!`); }
  if (e.type === 'out') { snd.gasp(); if (e.n) say(boat(e.team, game.w), R.top + .1, 'Out of air!', c, 1.2); }
  if (e.type === 'up') ended(e.last);
  (e.pids || (e.pid ? [e.pid] : [])).forEach((p) => P[p] && tellOne(p));
}
const game = makeGame({ emit }), hops = [], glow = []; let link = null;

/* ---------- the pictures: what stands still, everything that moves, and what lies over it ---------- */
let W = 0, H = 0, sea = null, seaFor = '';
function size() { const w = innerWidth, h = innerHeight, K = Math.min(devicePixelRatio || 1, 2, 2560 / w); W = Math.round(w * K); H = Math.round(h * K); [back, stage, front].forEach((c) => { c.width = W; c.height = H; }); seaFor = ''; room(); }
// While the card with the code is up, people swim beside it.
const room = () => { const c = $('join'), r = mode === 'warm' && !c.hidden ? c.getBoundingClientRect().left / innerWidth * W : W; game.wide(Math.max(.8, (r > W * .3 ? r : W) / H)); };
function paintBack() { const k = `${W}x${H}|${game.dive}`; if (k === seaFor) return; seaFor = k; sea = A.ocean(W, H, W / H, game.dive); bx.drawImage(sea, 0, 0); }

/* ---------- the phones ---------- */
const ours = (p, X, Y) => { const k = p.how === 'f' ? SEATS.middle : SEATS[seats], w = W / H / 2; return [w + X / k * w, .5 + Y / k * w]; };
function hear(pid, raw, straight) {
  const b = bitRead(raw), u = unpack(b.text); if (!u) return; const t = now(), p = P[pid] || (P[pid] = fresh()); p.heard = t; p.straight = straight; p.how = u.how; p.rtt = u.rtt;
  if (p.wish === null) p.wish = b.wish; else if (b.wish !== p.wish) { p.wish = b.wish; if (mode === 'warm' || mode === 'over') join(pid, 1 - p.team); } if (p.taps === null) p.taps = b.taps; else { const n = (b.taps - p.taps + ROUND) % ROUND; p.taps = b.taps; if (n < 30 && active(p)) for (let i = 0; i < Math.min(3, n); i++) { game.tap(pid); p.tapAt = t; } } if (!u.list.length) return;
  if (u.no + 100 < p.no) { p.no = 0; p.clock = makeClock(); } const last = u.list[u.list.length - 1]; p.clock.hear(last.t, t); if (u.no > p.no) p.late += (t - p.clock.at(last.t) - p.late) * .05;
  for (const s of u.list) { if (s.no <= p.no) continue; if (p.no && s.no > p.no + 1) p.lost += s.no - p.no - 1; p.no = s.no; p.all++; [p.x, p.y] = ours(p, s.x, s.y); } if (active(p)) { if (!game.people[pid] && p.name) enter(pid); game.point(pid, Math.max(-.2, Math.min(game.w + .2, p.x)), Math.max(-.2, Math.min(1.2, p.y))); }
}
const fresh = () => ({ name: '', team: -1, no: 0, x: 0, y: 0, how: 'z', heard: 0, clock: makeClock(), late: 0, lost: 0, all: 0, rtt: 0, straight: false, told: '', toldAt: 0, wish: null, taps: null, tapAt: -9e9 });
const many = (g) => inNow().filter((p) => P[p].team === g && here(P[p])).length;
function join(pid, g) { const p = P[pid]; p.team = g; mates[pid] = g; store.set('fathom-teams', JSON.stringify(mates)); if (game.people[pid]) game.person(pid, g); crewWas = ''; tellOne(pid); }
const enter = (pid) => { const q = game.person(pid, P[pid].team), g = P[pid].team; if (mode !== 'warm') { q.x = boat(g, game.w) + (g ? .1 : -.1); } };
function mix() { const L = inNow().map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]), k = Math.random() < .5 ? 1 : 0; L.forEach(([, p], i) => join(p, (i + k) % 2)); snd.play('step'); }
function tellOne(pid, again) { const p = P[pid]; if (!p || !link) return; if (!p.name || p.team < 0) { if (now() - p.toldAt > 1500) { p.toldAt = now(); link.tell(pid, 'who'); } return; } const q = game.people[pid], g = p.team, [mood, n] = game.mood(pid), s = game.score, text = tellPack({ phase: mode, team: g, us: s[g], them: s[1 - g], air: game.teams[g].air, mood, n, deep: q ? Math.round(Math.max(0, (q.y - R.top) / (.95 - R.top)) * 100) : 0, dive: Math.max(0, game.dive), won: Math.sign(s[g] - s[1 - g]) }); if (text === p.told && !again) return; if (!again && now() - p.toldAt < 90) return; p.told = text; p.toldAt = now(); link.tell(pid, text); }
// Seals join the side that's short of people, and leave again when somebody takes the place.
let sealNo = 0; function even() {
  const n = [0, 1].map((g) => inNow().filter((p) => active(P[p]) && P[p].team === g).length), s = sides(n[0], n[1]); if (mode === 'count' && !game.dive) game.size = s.size; const size = Math.max(game.size, n[0], n[1]);
  inNow().forEach((p) => { if (active(P[p])) { if (!game.people[p]) enter(p); } else if (game.people[p] && !here(P[p])) game.drop(p); });
  [0, 1].forEach((g) => { const L = Object.keys(seals).filter((k) => seals[k].team === g), want = Math.max(0, size - n[g]); while (L.length > want) { const k = L.pop(); delete seals[k]; game.drop(k); } while (L.length < want) { const k = `seal${++sealNo}`; seals[k] = { team: g, mind: makeSwimmer() }; L.push(k); const q = game.person(k, g); q.x = boat(g, game.w) + (g ? 1 : -1) * (.1 + Math.random() * .3); } });
}
const noSeals = () => Object.keys(seals).forEach((k) => { delete seals[k]; game.drop(k); });

/* ---------- drawing ---------- */
const pale = (c) => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 165; }; // on these the edge is dark
function text(X, Y, s, px, color, a = 1, edge = '') { sx.save(); sx.globalAlpha = a; sx.font = `700 ${px}px -apple-system,BlinkMacSystemFont,"Game Inter",Roboto,sans-serif`; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.lineJoin = 'round'; sx.lineWidth = px * .26; const w = sx.measureText(s).width / 2 + px * .3; X = Math.max(w, Math.min(W - w, X)); sx.strokeStyle = edge || (pale(color) ? '#0A1B4A' : '#fff'); sx.strokeText(s, X, Y); sx.fillStyle = color; sx.fillText(s, X, Y); sx.restore(); }
// How many it takes: that many heads, filled in as people take hold.
function heads(f, t) { const n = f.by.length, r = H * .0105, w = f.need * r * 2.7 + r * 1.6, X = f.x * H, Y = (f.y - f.r - .032) * H, c = n ? TEAMS[f.by[0].team] : null; sx.save(); sx.translate(X, Y); if (n && n < f.need) { const k = 1 + Math.sin(t * 7) * .07; sx.scale(k, k); } sx.fillStyle = '#fff'; sx.beginPath(); sx.roundRect(-w / 2, -r * 1.75, w, r * 3.5, r * 1.75); sx.fill(); for (let i = 0; i < f.need; i++) { const a = (i - (f.need - 1) / 2) * r * 2.7; sx.fillStyle = i < n ? c.color : '#B9C6DA'; if (i < n && f.by[0].team) sx.fillStyle = '#6DB321'; sx.beginPath(); sx.arc(a, -r * .5, r * .62, 0, 7); sx.fill(); sx.beginPath(); sx.arc(a, r * 1.25, r * 1.05, Math.PI, 0); sx.fill(); } sx.restore(); }
const SWIM = () => (Object.keys(game.people).length > 12 ? .105 : .125);
function lean(pid, p, t, dt) {
  const v = view[pid] || (view[pid] = { a: 0, n: Math.random() * 6, puff: 0, trail: [] }), fast = Math.hypot(p.vx, p.vy), up = p.y < R.top + .015, to = up && fast < .12 ? 0 : t < p.stun ? v.a + 9 * dt : fast > .05 || p.item ? Math.atan2(Math.sin(p.dir + Math.PI / 2), Math.cos(p.dir + Math.PI / 2)) : Math.sin(t * 1.3 + v.n) * .12;
  let d = Math.atan2(Math.sin(to - v.a), Math.cos(to - v.a)); v.a += d * (t < p.stun ? 1 : 1 - Math.exp(-dt * 7)); v.fast = fast > .1; v.up = up; if (!up && t > v.puff) { v.puff = t + .5 + Math.random() * .8; foam(p.x + Math.sin(v.a) * .05, p.y - Math.cos(v.a) * .05, 2, .8); } return v;
}
let was = sec(); function paint(t) {
  const dt = Math.min(.05, t - was); was = t; const all = Object.values(game.people), D = DIVES[game.dive], dark = D ? D.dark : .25, h = SWIM(), size = H, px = (q) => q * H; x.clearRect(0, 0, W, H); sx.clearRect(0, 0, W, H); glow.length = 0;
  [0, 1].forEach((g) => A.boatArt(x, px(boat(g, game.w)), px(R.top - .012), px(.085), g, t));
  for (let i = hops.length - 1; i >= 0; i--) { const o = hops[i], k = (t - o.t) / .7; if (k > 1) { hops.splice(i, 1); continue; } A.treasure(x, o.kind, px(o.x + (boat(o.team, game.w) - o.x) * k), px(R.top - .02 - Math.sin(k * Math.PI) * .1), px(o.r * (1 - k * .5)), k * 5); }
  const B = game.beasts; B.filter((b) => b.kind === 'whale').forEach((b) => { A.whale(x, px(b.x), px(b.y), px(.3), t, b.go); glow.push({ x: b.x, y: b.y, r: .34, a: .75 }); });
  for (const f of game.things) { if (t < f.t0) continue; if (f.kind === 'crown') { glow.push({ x: f.x, y: f.y, r: .15, a: 1 }); if (f.by.length) continue; } const k = Math.min(1, (t - f.t0) * 3); A.treasure(x, f.kind, px(f.x), px(f.y), px(f.r * k), f.by.length ? Math.sin(t * 3 + f.id) * .08 : f.a * (f.need > 1 ? .3 : 1)); }
  for (const b of B) {
    if (b.kind === 'jelly') { A.jelly(x, px(b.x), px(b.y), px(.036), t + b.w, t < (b.off || 0)); glow.push({ x: b.x, y: b.y + .01, r: .1, a: t < (b.off || 0) ? .35 : .85 }); }
    if (b.kind === 'turtle') { A.turtle(x, px(b.x), px(b.y), px(.05), t, b.load ? 1 : b.go, !!b.load, t < b.off); glow.push({ x: b.x, y: b.y, r: .12, a: t < b.off ? .4 : .8 }); }
    if (b.kind === 'angler' && b.state !== 'gone') { const q = A.lure(px(b.x), px(b.y), px(.06), b.face, t); A.angler(x, px(b.x), px(b.y), px(.06), t, b.face, b.state === 'snap'); A.rod(x, px(b.x), px(b.y), px(.06), b.face, q); b.q = q; if (b.state === 'snap') glow.push({ x: b.x, y: b.y, r: .2, a: 1 }); }
    if (b.kind === 'eel') { const L = (view[b.id] || (view[b.id] = { trail: [] })).trail, l = L[0]; if (!l || Math.hypot(l.x - px(b.x), l.y - px(b.y)) > px(.011)) L.unshift({ x: px(b.x), y: px(b.y) }); if (L.length > 20) L.pop(); b.trail = L; A.eel(x, L, px(.016), t, b.slow); if (b.state === 'hunt') glow.push({ x: b.x, y: b.y, r: .09, a: .55 }); }
  }
  const people = all.map((p) => ({ p, v: lean(p.pid, p, t, dt) })).sort((a, b) => a.p.y - b.p.y);
  for (const { p, v } of people) A.diver(x, p.pid, px(p.x), px(p.y + (v.up && Math.abs(v.a) < .3 ? .012 : 0)), px(h), { t, n: v.n, team: p.team, lean: v.a, fast: v.fast, seal: !!seals[p.pid], pose: v.up && !v.fast ? 'stand' : 'lift' });
  // Whoever has the crown wears it.
  for (const f of game.things) if (f.kind === 'crown' && f.by.length) { const p = f.by[0], v = view[p.pid]; A.treasure(x, 'crown', px(p.x + Math.sin(v.a) * h * .5), px(p.y - Math.cos(v.a) * h * .5), px(h * .27), v.a); }
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = t - b.t, Y = b.y + b.vy * k; if (k > b.l || Y < R.top) { bits.splice(i, 1); continue; } x.globalAlpha = Math.min(1, (b.l - k) * 3) * .8; x.strokeStyle = '#D8F6F4'; x.lineWidth = Math.max(1, px(.0014)); x.beginPath(); x.arc(px(b.x + b.vx * k), px(Y), px(b.r), 0, 7); x.stroke(); } x.globalAlpha = 1;
  if (mode !== 'over') { const L = all.filter((p) => p.y > R.top + .02).map((p) => ({ x: p.x, y: p.y, dir: p.dir })); A.darkness(x, W, H, dark, L, glow); x.globalCompositeOperation = 'lighter'; all.forEach((p) => { if (p.y > R.top + .02 && p.seen) { x.globalAlpha = .55 * Math.min(1, dark + .15); A.beam(x, px(p.x), px(p.y), px(R.beam), p.dir, TEAMS[p.team].color); } }); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  // What shines by itself: bubbles, the twinkle of treasure, and the light of the anglerfish, which looks the same.
  for (const o of game.bubbles) A.bubble(x, px(o.x), px(o.y), px(.034), t + o.w); for (const f of game.things) if (!f.by.length && t > f.t0 + .3) A.glint(x, px(f.x), px(f.y - f.r * .2), px(.02), t, f.id); for (const b of B) { if (b.kind === 'angler' && b.q && b.state !== 'gone') { A.glint(x, b.q.x, b.q.y, px(.02), t, b.id); x.globalAlpha = .5; x.fillStyle = '#FFF6CF'; x.beginPath(); x.arc(b.q.x, b.q.y, px(.005), 0, 7); x.fill(); x.globalAlpha = 1; } if (b.kind === 'eel' && b.trail && b.state === 'hunt') A.eelEyes(x, b.trail, px(.016)); }
  A.surface(x, W, H, t, game.dive);
  for (const k of game.inks) { const p = (t - k.t0) / R.ink; A.inkCloud(sx, W, H, k.team, p, t); const o = Math.min(1, p * 9) * Math.min(1, (1 - p) * 6); A.octopus(sx, k.team ? W - px(.07) : px(.07), px(.66), px(.1), t, k.team ? -1 : 1, o); }
  for (const f of game.things) if (f.need > 1 && t > f.t0 + .4 && (f.by.length || game.lit(f.x, f.y))) heads(f, t);
  const crowd = inNow().length; for (const { p, v } of people) { const q = P[p.pid]; if (t < p.dash + .15 && !p.item) for (let i = -1; i < 2; i++) { const a = p.dir + Math.PI, X = px(p.x + Math.cos(a) * .05 - Math.sin(a) * i * .03), Y = px(p.y + Math.sin(a) * .05 + Math.cos(a) * i * .03), l = px(i ? .05 : .08); sx.strokeStyle = TEAMS[p.team].pale; sx.lineCap = 'round'; sx.lineWidth = px(.005); sx.beginPath(); sx.moveTo(X, Y); sx.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); sx.stroke(); } if (!q) continue; if (mode !== 'over' && mode !== 'rest') text(px(p.x), px(p.y + (v.up ? -h * .62 : h * .62)), q.name, H * (crowd > 12 ? .018 : .022), '#FFFFFF', .96, pale(TEAMS[p.team].color) ? TEAMS[p.team].deep : TEAMS[p.team].deep);
    // Where they point. Outside the screen it waits at the edge.
    if (active(q) && ['warm', 'play', 'count'].includes(mode)) { const m = .015, X = px(Math.max(m, Math.min(W / H - m, q.x))), Y = px(Math.max(m, Math.min(1 - m, q.y))), r = H * .0095 * (1 + Math.max(0, 1 - (now() - q.tapAt) / 250)); sx.strokeStyle = '#fff'; sx.lineWidth = r * .95; sx.beginPath(); sx.arc(X, Y, r, 0, 7); sx.stroke(); sx.strokeStyle = TEAMS[p.team].color; sx.lineWidth = r * .5; sx.beginPath(); sx.arc(X, Y, r, 0, 7); sx.stroke(); } }
  if (mode === 'warm' || mode === 'count') ring(t);
  for (let i = words.length - 1; i >= 0; i--) { const w = words[i], k = t - w.t; if (k > 1.5) { words.splice(i, 1); continue; } text(px(w.x), px(w.y - .05 * (1 - (1 - k / 1.5) ** 2)), w.text, H * .034 * w.big * Math.min(1, .5 + k * 6), w.color, Math.min(1, (1.5 - k) * 3)); }
}
// Where to point while lining up: the middle of the whole screen.
function ring(t) { const L = inNow().map((p) => P[p]).filter((p) => here(p) && p.how === 'a'); if (!L.length && mode !== 'count') return; const X = W / 2, Y = H / 2, r = H * (mode === 'count' ? .24 : .085), q = sx; q.save(); q.translate(X, Y); for (let i = 0; i < 2; i++) { const k = (t * .6 + i / 2) % 1; q.globalAlpha = (1 - k) * .8; q.strokeStyle = '#fff'; q.lineWidth = H * .006; q.beginPath(); q.arc(0, 0, r * (.6 + k), 0, 7); q.stroke(); } if (mode === 'count') { q.restore(); return; } q.globalAlpha = 1; [['#fff', .5], ['#1A6C9C', .3], ['#fff', .12]].forEach(([c, k]) => { q.fillStyle = c; q.beginPath(); q.arc(0, 0, r * k, 0, 7); q.fill(); }); q.restore(); text(X, Y + r * 1.75, 'Point here', H * .04, '#FFFFFF'); }

/* ---------- the clock of it all ---------- */
let evenAt = 0, heartAt = 0; function loop() {
  const t = sec(), dt = Math.min(.05, t - was); if (mode === 'rest' && t > cardTill) { mode = 'count'; count = 9; from = t + 3; $('aim').classList.add('on'); show(); }
  if (mode === 'count') { const k = Math.ceil(from - t); if (k !== count) { count = k; if (k > 0) { $('count').textContent = k; $('count').classList.remove('on'); void $('count').offsetWidth; $('count').classList.add('on'); snd.play('beep'); } else plunge(t); } }
  if (t > evenAt && mode !== 'over' && mode !== 'warm') { evenAt = t + .5; even(); } if (t > evenAt && mode === 'warm') { evenAt = t + .5; inNow().forEach((p) => { if (active(P[p]) && !game.people[p]) enter(p); else if (!here(P[p]) && game.people[p]) game.drop(p); }); }
  if (mode === 'play') { Object.keys(seals).forEach((k) => { const q = game.people[k]; if (q) seals[k].mind.think(game, q, t, dt, .9); }); const low = [0, 1].some((g) => game.teams[g].air < R.low && !game.teams[g].out && game.under(g)); if (low && t > heartAt) { heartAt = t + .95; snd.heart(); } }
  if (mode === 'warm' || mode === 'play') game.step(t); paintBack(); paint(t); if (now() - crewAt > 120) crew(); Object.keys(P).forEach((p) => { if (here(P[p])) tellOne(p, now() - P[p].toldAt > 400); }); requestAnimationFrame(loop);
}
let noteT = 0; function note(s) { const n = $('note'); n.textContent = s; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('on'), 3000); }

/* ---------- the page around it ---------- */
let crewAt = 0, crewWas = '';
function crew() {
  crewAt = now(); const L = inNow(); if (mode === 'warm') { const html = [0, 1].map((g) => `<li style="--c:${TEAMS[g].color}"><b>${TEAMS[g].name}</b><div>${L.filter((p) => P[p].team === g).map((pid) => `<span class="${here(P[pid]) ? '' : 'gone'}">${av({ pid, av: P[pid].av }, '', TEAMS[g].color)}${esc(P[pid].name)}</span>`).join('') || '<em>Nobody yet</em>'}</div></li>`).join(''); if (html !== crewWas) { crewWas = html; $('crew').innerHTML = html; $('crew').hidden = !L.length; $('crew').className = L.length > 10 ? 'many' : ''; document.body.classList.toggle('full', L.length > 0); room(); } }
  document.querySelectorAll('.team').forEach((e, g) => { const T = game.teams[g], s = String(game.score[g].toLocaleString('en')); if (e.children[1].textContent !== s) { e.children[1].textContent = s; e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); } e.querySelector('.air span').style.transform = `scaleX(${T.air.toFixed(3)})`; e.classList.toggle('low', mode === 'play' && T.air < R.low && !T.out); e.classList.toggle('out', T.out); e.querySelector('em').textContent = T.out ? 'Out of air' : 'Air'; });
  const n = L.filter((p) => active(P[p])).length; $('start').disabled = !n; $('start').textContent = n ? 'Start the dive' : L.length ? 'Waiting for somebody to line up' : 'Scan to join first'; $('mix').hidden = L.length < 2;
}
const LINES = ['Bring treasure to your own boat. Tap to lunge at a rival and take theirs, or to throw yours to a teammate.', 'Everything’s worth half more. Heavy treasure needs all of you tapping together.', 'Everything’s worth double. Don’t trust every little light down there.'];
function show() { document.body.dataset.mode = mode; $('title').hidden = $('join').hidden = mode !== 'warm'; $('top').hidden = mode === 'warm' || mode === 'over'; $('end').hidden = mode !== 'over'; $('card').hidden = mode !== 'rest'; room(); }
function rest(k) { const t = sec(); mode = 'rest'; cardTill = t + 5.5; if (!k) { const n = [0, 1].map((g) => inNow().filter((p) => active(P[p]) && P[p].team === g).length); game.size = sides(n[0], n[1]).size; noSeals(); } show(); even(); game.go('ready', t, k); $('where').textContent = `Dive ${k + 1} of ${DIVES.length}`; const c = $('card').children, D = DIVES[k]; c[0].textContent = `Dive ${k + 1} · ${D.deep} meters`; c[1].textContent = D.name; c[2].textContent = LINES[k]; [words, bits, hops].forEach((L) => { L.length = 0; }); snd.band(.5, 'party'); snd.splash(); inNow().forEach((p) => tellOne(p)); }
function start() { if (!['warm', 'over'].includes(mode) || $('start').disabled) return; snd.start(); Object.keys(told).forEach((k) => delete told[k]); inNow().forEach((p) => Object.assign(P[p], { all: 0, lost: 0 })); rest(0); }
function plunge(t) { mode = 'play'; $('count').classList.remove('on'); $('aim').classList.remove('on'); show(); game.go('play', t); snd.play('go'); snd.splash(); snd.band(game.dive ? 2 : 1, 'party'); inNow().forEach((p) => tellOne(p)); }
function ended(last) { snd.play('good'); mode = 'up'; show(); setTimeout(() => { if (mode !== 'up') return; if (last) finish(); else rest(game.dive + 1); }, 2200); }
function lobby() { mode = 'warm'; noSeals(); game.go('warm', sec()); snd.band(.5, 'party'); crewWas = ''; show(); }
function finish() {
  mode = 'over'; overAt = sec(); game.go('over', overAt); const s = game.score, g = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1, T = game.table().filter((r) => P[r.pid] || seals[r.pid]), real = T.filter((r) => P[r.pid]); snd.play('fanfare'); snd.band(.5, 'party'); document.body.style.setProperty('--w', g < 0 ? '#fff' : TEAMS[g].color);
  $('winner').textContent = g < 0 ? 'It’s a tie!' : `${TEAMS[g].name} wins!`; $('result').innerHTML = [0, 1].map((k) => `<div style="--c:${TEAMS[k].color}" class="${k === g ? 'first' : ''}"><b>${TEAMS[k].name}</b><i>${s[k].toLocaleString('en')}</i></div>`).join('');
  const c = document.createElement('canvas'), L = T.filter((r) => g < 0 || r.team === g); $('stand').replaceChildren(c); cheer(c, L);
  const top = (f, n) => { const q = real.slice().sort((a, b) => f(b) - f(a))[0]; return q && f(q) >= n ? q : null; }, a = top((r) => Math.round(r.pts), 1), b = top((r) => r.stole, 1), e = b ? null : top((r) => r.deep, 5), f = top((r) => r.saves, 1), d = top((r) => r.lost, 2), row = (r, h, v) => (r ? `<li>${av({ pid: r.pid, av: P[r.pid].av }, '', TEAMS[r.team].color)}<div><small>${h}</small><b>${esc(P[r.pid].name)}</b> ${v(r)}</div></li>` : '');
  $('best').innerHTML = row(a, 'Most treasure', (r) => `${Math.round(r.pts).toLocaleString('en')}`) + row(b, 'Biggest thief', (r) => `stole ${r.stole}`) + row(e, 'Deepest diver', (r) => `${r.deep} meters`) + row(f, 'Best teammate', (r) => `helped ${r.saves === 1 ? 'once' : `${r.saves} times`}`) + row(d, 'Butterfingers', (r) => `lost ${r.lost}`);
  // For Justin: how the aim did, in numbers, to send back after trying it.
  $('numbers').innerHTML = `<table><tr><th>Player<th>Link<th>Delay<th>Lost<th>Brought up<th>Stole<th>Lost it</tr>${real.map((r) => { const p = P[r.pid]; return `<tr><td>${esc(p.name)}<td>${p.how === 'f' ? 'finger' : p.straight ? 'direct' : 'internet'}<td>${Math.round(p.rtt / 2 + p.late)} ms<td>${Math.round(p.lost / Math.max(1, p.lost + p.all) * 100)}%<td>${r.got}<td>${r.stole}<td>${r.lost}</tr>`; }).join('')}</table><p>Seats: ${seats}. Screen ${innerWidth} × ${innerHeight}. The projector’s own delay isn’t in here.</p>`; $('numbers').hidden = true;
  inNow().forEach((p) => tellOne(p)); show();
}
// The winners, side by side, cheering.
function cheer(c, L) { const n = L.length, w = c.width = Math.round(Math.min(1700, 190 + n * 170)), h = c.height = 400, q = c.getContext('2d'), step = n > 1 ? Math.min(190, (w - 210) / (n - 1)) : 0, tall = Math.min(330, 150 + step * 1.25 + (n < 2 ? 200 : 0)), go = () => { if (!c.isConnected || mode !== 'over') return; const t = sec(); q.clearRect(0, 0, w, h); L.forEach((r, i) => { const X = w / 2 + (i - (n - 1) / 2) * step; if (seals[r.pid]) A.diver(q, r.pid, X, h - 20 - tall * .42 - Math.abs(Math.sin(t * 4 + i)) * 18, tall * .8, { t, n: i, team: r.team, lean: 0, seal: true }); else bobs.draw(q, r.pid, X, h - 14, tall, { t: t + i * .17, pose: i ? 'cheer' : 'trophy', speed: 0, shirt: TEAMS[r.team].color }); }); requestAnimationFrame(go); }; go(); }

const seat = (s) => { seats = s; store.set('fathom-seats', s); document.querySelectorAll('[data-seat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.seat === s)); };
document.querySelectorAll('[data-seat]').forEach((b) => { b.onclick = () => seat(b.dataset.seat); }); seat(seats); document.querySelectorAll('.team').forEach((e, g) => { e.style.setProperty('--c', TEAMS[g].color); e.firstElementChild.textContent = TEAMS[g].name; });
$('start').onclick = start; $('again').onclick = () => { $('start').disabled = !inNow().some((p) => active(P[p])); if ($('start').disabled) lobby(); else start(); }; $('more').onclick = lobby; $('mix').onclick = mix; $('figures').onclick = () => { $('numbers').hidden = !$('numbers').hidden; };
const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else if (e.requestFullscreen || e.webkitRequestFullscreen) (e.requestFullscreen || e.webkitRequestFullscreen).call(e); }, quiet = () => { snd.mute(!snd.off); $('sound').textContent = snd.off ? 'Sound off' : 'Sound on'; };
$('full').onclick = full; $('sound').onclick = quiet; $('full').hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; if (e.key === 'f') full(); if (e.key === 'm') quiet(); if ((e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A)$/.test((document.activeElement || {}).tagName)) { e.preventDefault(); if (mode === 'over') $('again').click(); else start(); } });
addEventListener('resize', size); size(); lobby(); requestAnimationFrame(loop); watchConnection(net);
if (/iPhone|Android.*Mobile/.test(navigator.userAgent)) $('small').hidden = false;

(async () => {
  try { await openRoom('fathom-room'); } catch (e) { console.error(e); $('code').innerHTML = '<p>No connection. Check the internet, then reload this page.</p>'; return; }
  const u = new URL('phone.html', location.href); u.search = rehearsal ? '?demo' : `?c=${roomCode()}`; $('code').innerHTML = qrOf(u.href); $('letters').textContent = roomCode();
  link = answerPhones(net, hear); net.on('ans', (v) => link.read(v || {})); watchFaces(net, () => { crewWas = ''; });
  net.on('players', (v) => {
    const all = tag(v || {}); Object.keys(all).forEach((pid) => { const r = all[pid]; if (!r || !r.name) return; const p = P[pid] || (P[pid] = fresh()), had = p.name; p.name = String(r.name).slice(0, 24); p.av = r.av; if (p.team < 0) { const a = many(0), b = many(1); join(pid, mates[pid] === 0 || mates[pid] === 1 ? mates[pid] : a === b ? (inNow().length % 2 ? 0 : 1) : a < b ? 0 : 1); } if (!had && now() > 2500) snd.joins(inNow().length); });
    Object.keys(P).forEach((pid) => { if (P[pid].name && !all[pid]) { delete P[pid]; delete mates[pid]; game.drop(pid); } }); crewWas = '';
  });
  // Somebody who left (no word for two minutes, between games) makes room.
  const opened = now(); setInterval(() => { if (!['warm', 'over'].includes(mode)) return; inNow().forEach((pid) => { if (now() - Math.max(opened, P[pid].heard) > 120e3) { net.remove(`players/${pid}`); net.remove(`pics/${pid}`); } }); }, 10e3);
})();
if (rehearsal) window.FATHOM = { game, P, seals, get mode() { return mode; }, start, skip: () => { cardTill = 0; }, air: (g, v) => { game.teams[g].air = v; } };
