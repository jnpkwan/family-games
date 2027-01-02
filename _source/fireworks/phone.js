// The phone in Spark. It asks for the motion sensors once, lines up with the big screen, and then says where it points and when it's tapped. The whole glass is the button, so nobody has to look down.
// Somebody whose phone won't share its sensors slides a finger over the glass and lets go to burst, so nobody is left out.
/* global PAGE_VERSION, GAME_NAME */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeAim } from '../pointer/aim.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { aimedAt, BEFORE, HOLD } from '../pointer/tap.js';
import { pack } from '../pointer/tap-wire.js';
import { tellRead } from '../pointer/wire.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('fireworks-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('fireworks-me', me); }
let page = '', aim = makeAim(), line = null, how = 'z', no = 0, sent = [], taps = [], tapNo = 0, word = { phase: 'warm', pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '' }, heardAt = 0, name = '';
basics({ outside: { title: GAME_NAME, keep: ['c', 'demo'], card: 'linear-gradient(#43083F,#A01C8A 55%,#F58AD0)' }, newest: { version: PAGE_VERSION, ready: () => page === 'name' } }); keepAwake();

const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (p === 'play') fit(); }
// A sparkler in the player's color.
const WAND = (c) => { const ray = (n, a, b, w, o, tw) => Array.from({ length: n }, (_, i) => { const r = (i / n + tw) * Math.PI * 2, k = b * (i % 2 ? .78 : 1); return `<path d="M${(110 + Math.cos(r) * a).toFixed(1)} ${(110 + Math.sin(r) * a).toFixed(1)}L${(110 + Math.cos(r) * k).toFixed(1)} ${(110 + Math.sin(r) * k).toFixed(1)}" stroke="${o}" stroke-width="${w}"/>`; }).join(''); return `<svg viewBox="0 0 220 380"><path d="M110 110V372" stroke="#fff" stroke-width="9" stroke-linecap="round"/><g class="rays" stroke-linecap="round">${ray(14, 34, 102, 9, c, 0)}${ray(14, 30, 64, 6, '#fff', .036)}</g><circle cx="110" cy="110" r="23" fill="#fff"/></svg>`; };
let painted = ''; function paint() { const c = word.color || '#FFD23F'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); $('wand').innerHTML = WAND(c); } }

/* ---------- joining ---------- */
$('nameIn').value = mem.get('gameshow-name') || mem.get('fireworks-name');
async function joined() {
  const d = mem.get('gameshow-face'), t = net.real(); mem.set('fireworks-name', name); await net.update(`players/${me}`, { name, av: initial(name), at: t, v: 'fireworks' });
  if (/^data:image\/jpeg;base64,/.test(d) && d.length <= 20000) net.set(`pics/${me}`, { d }).catch(() => {});
}
$('nameForm').onsubmit = async (e) => {
  e.preventDefault(); name = $('nameIn').value.trim().slice(0, 24); if (!name) { $('nameIn').focus(); return; } const a = allow(); $('nameIn').blur(); $('go').disabled = true; const r = await a;
  try { await Promise.race([joined(), new Promise((_, n) => { setTimeout(() => n(new Error('slow')), 9000); })]); } catch (x) { console.warn(x); $('say').textContent = 'Can’t reach the big screen. Check the Wi-Fi and tap again.'; $('go').disabled = false; return; }
  $('go').disabled = false; connect(); armed(r);
};
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); go('line'); how = 'a'; setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t point yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and you can point with it.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); how = 'z'; go('help');
}
$('finger').onclick = () => { finger = true; how = 'f'; go('play'); document.body.classList.add('touch'); $('again').hidden = true; tip(); snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- pointing ---------- */
let listening = false, finger = false, sentAt = 0, rawest = [], path = [], held = null; // the last readings, where they pointed, and where a tap holds the pointer for a moment
function listen() {
  if (listening) return; listening = true; sense((a, b, c, t) => {
    if (finger) return; rawest.push([a, b, c, t]); if (rawest.length > 40) rawest.shift(); const w = aim.feed(a, b, c, t); if (w === 'lost' && page === 'play') relock(); if (page !== 'play' || !aim.ready) return;
    path.push({ x: aim.across, y: aim.down, t }); if (path.length > 40) path.shift(); if (held && t < held.until) say(held.x, held.y, t); else { held = null; say(aim.across, aim.down, t); }
  });
}
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > 8) sent.shift(); send(t); }
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(pack(page === 'play' ? how : page === 'line' ? 'a' : 'z', no, line.rtt, sent, taps, t)); }
const tip = () => { $('tip').textContent = finger ? 'Slide to aim. Let go to burst.' : 'Tap anywhere'; };
// The tap that says "this is the middle" tips the phone as well. So the middle is where it pointed just before: a new aim starts from that reading and goes through the ones since.
function lock(e) {
  const t = clock(e), i = rawest.reduce((m, r, k) => (r[3] <= t - BEFORE ? k : m), 0), L = rawest.slice(i); if (!L.length || !aim.heard) { noSensor('silent'); return; }
  const a = makeAim(); a.feed(...L[0]); if (!a.center()) { noSensor('silent'); return; } L.slice(1).forEach((r) => a.feed(...r)); aim = a; sent = []; path = []; held = null; how = 'p'; go('play'); tip(); snd.play('good');
}
const clock = (e) => { const n = performance.now(); return e && Math.abs(n - e.timeStamp) < 1000 ? e.timeStamp : n; };
function relock() { how = 'a'; sent = []; path = []; $('lineTitle').textContent = 'Line up again'; go('line'); }
// The line-up counts from the touch, not from letting go.
let lockAt = null; $('lock').addEventListener('pointerdown', (e) => { lockAt = { timeStamp: e.timeStamp }; }); $('lock').onclick = (e) => { const from = lockAt && performance.now() - lockAt.timeStamp < 900 ? lockAt : e; lockAt = null; lock(from); }; $('again').onclick = relock;

/* ---------- tapping ---------- */
const pad = $('play'); let down = null;
function tapped(x, y, t) { taps.push({ no: ++tapNo, x, y, t }); if (taps.length > 3) taps.shift(); send(); }
const glass = (e) => [(e.clientX / innerWidth - .5) * 42, (e.clientY / innerHeight - .5) * 24], button = (e) => e.target.closest && e.target.closest('button');
pad.addEventListener('pointerdown', (e) => {
  if (button(e)) return; if (finger) { down = e.pointerId; say(...glass(e), clock(e)); return; } const t = clock(e), a = aimedAt(path, t); if (!a) return;
  held = { ...a, until: performance.now() + HOLD }; say(a.x, a.y, performance.now()); tapped(a.x, a.y, t); snd.strike(); spray(e.clientX, e.clientY, 10, 1); if (navigator.vibrate) navigator.vibrate(12);
});
pad.addEventListener('pointermove', (e) => { if (finger && down === e.pointerId) say(...glass(e), clock(e)); });
pad.addEventListener('pointerup', (e) => { if (!finger || down !== e.pointerId) return; down = null; const t = clock(e); say(...glass(e), t); tapped(...glass(e), t); snd.strike(); spray(e.clientX, e.clientY, 10, 1); }); pad.addEventListener('pointercancel', () => { down = null; });
pad.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- sparks on the glass ---------- */
const cv = $('sparks'), cx = cv.getContext('2d'), bits = []; let running = false, K = 1;
function fit() { K = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * K; cv.height = innerHeight * K; } addEventListener('resize', () => page === 'play' && fit());
function spray(x, y, n, size) { const t = performance.now(); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .6) / n * 6.283, v = (90 + Math.random() * 130) * size; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t, l: 380 + size * 240, c: i % 3 ? painted : '#FFFFFF', w: 2.5 + size * 1.6 }); } if (bits.length > 220) bits.splice(0, bits.length - 220); if (!running) { running = true; requestAnimationFrame(draw); } }
function draw() {
  const t = performance.now(); cx.setTransform(K, 0, 0, K, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); cx.lineCap = 'round'; for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = (t - b.t) / b.l; if (k >= 1) { bits.splice(i, 1); continue; } const at = (s) => { const g = (1 - Math.exp(-4 * s)) / 1.6; return [b.x + b.vx * g, b.y + b.vy * g + 60 * s * s]; }, A = at(Math.max(0, k - .16)), B = at(k); cx.globalAlpha = Math.min(1, (1 - k) * 2); cx.strokeStyle = b.c; cx.lineWidth = b.w; cx.beginPath(); cx.moveTo(...A); cx.lineTo(...B); cx.stroke(); }
  if (bits.length) requestAnimationFrame(draw); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------- what the big screen says ---------- */
const nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
let cheer = 0; function shout(s, warn) { const e = $('tip'); e.textContent = s; e.classList.toggle('warn', !!warn); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); clearTimeout(cheer); cheer = setTimeout(() => { e.classList.remove('warn', 'pop'); tip(); }, 1300); }
function news(w) {
  const o = word; word = w; paint(); const more = w.pts - o.pts;
  if (w.cuts > o.cuts && page === 'play') { const big = more >= 30; flash(painted); snd.burst(big ? 1.1 : .6); spray(innerWidth / 2, innerHeight * .52, big ? 34 : 18, big ? 2.4 : 1.6); if (navigator.vibrate) navigator.vibrate(big ? 40 : 20); if (more >= 50) shout('Gold!'); else if (more >= 40) shout('Together!'); else if (more >= 30) shout('Perfect!'); }
  if (w.bad > o.bad) { snd.lantern(); flash('#FFD98A'); shout('That was a lantern', true); if (navigator.vibrate) navigator.vibrate([60, 40, 120]); }
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && how === 'p' && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) { aim.center(); path = []; }
  if (w.phase !== o.phase) { if (w.phase === 'play') snd.play('go'); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
  const on = ['play', 'big'].includes(w.phase); $('pts').textContent = on || w.phase === 'over' ? w.pts : ''; $('what').textContent = w.phase === 'warm' ? 'Try it. Burst a few!' : w.phase === 'count' ? (finger ? 'Get ready' : 'Point at the number') : w.phase === 'big' ? 'Tap, tap, tap!' : w.phase === 'over' ? (w.of > 1 ? w.place === 1 ? 'You won!' : `You came ${nth(w.place)}` : 'What a sky!') : 'Burst them at the top';
}
setInterval(() => { $('away').hidden = !line || page === 'name' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(pack('z', no, 0, [])); });

paint(); tip(); go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
if (rehearsal) window.PHONE = { get aim() { return aim; }, get taps() { return tapNo; } };
