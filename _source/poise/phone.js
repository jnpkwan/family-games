// The phone in Poise: a waiter's tray. It asks for the motion sensors once, lines up with the big screen, and then only says where it points (aim.js, wire.js), whether a thumb is down, and how often it went down.
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global POISE_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { pack, tellRead, MOST } from '../pointer/wire.js';
import { cake, cream, couple } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('poise-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('poise-me', me); }
// Less smoothing than the other pointer games: a real wobble has to show. And the middle doesn't follow by itself, or a cake held still at the side would creep. Every round lines up again instead.
let page = '', finger = false, line = null, no = 0, sent = [], word = { phase: 'warm', pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '', st: '', lean: 0, kind: -1, crew: '', final: false }, heardAt = 0, name = '', grip = false;
basics({ outside: { title: 'Poise', keep: ['c', 'demo'], card: 'linear-gradient(#1B3247,#4E7896 55%,#B7D5E6)' }, newest: { version: POISE_VERSION, ready: () => page === 'name' } }); keepAwake();

const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; }
// What's in your hands, or what a tap would do: drawn with the same cakes and guests as on the big screen.
const KIND = ['cupcakes', 'layers', 'tower', 'wedding', 'royal'], art = $('art'), ax = art.getContext('2d'); let tapped = -9, lean = 0;
function draw(ms) {
  requestAnimationFrame(draw); if (page !== 'play') return; const w = art.clientWidth, h = art.clientHeight, K = Math.min(2, devicePixelRatio || 1), t = ms / 1000; if (!w || !h) return; if (art.width !== Math.round(w * K) || art.height !== Math.round(h * K)) { art.width = Math.round(w * K); art.height = Math.round(h * K); } lean += (word.lean / 9 - lean) * .2;
  const s = word.st, u = Math.min(w / .24, h / .23), pop = Math.exp(-(t - tapped) * 9), wait = .5 + .5 * Math.sin(t * 5); ax.setTransform(K, 0, 0, K, 0, 0); ax.clearRect(0, 0, w, h); ax.translate(w / 2, h * .86); ax.scale(u, u); const z = 1 + pop * .12; ax.scale(z, z);
  if (s === 'm') { ax.translate(0, -.1); cream(ax, 0, 0, .1, Math.min(1, .25 + word.lean / 9), t); } else if (s === 'h' || s === 'w') cake(ax, KIND[word.kind] || 'layers', 0, Math.sin(t * 5) * lean); else if (s === 't') { ax.translate(0, -wait * .012); cake(ax, KIND[word.kind] || 'layers', 0); } else if (s === 'b') cake(ax, 'layers', 1, Math.sin(t * 9) * (.35 + pop * .5)); else if (s === 's') cake(ax, 'layers', 0, Math.sin(t * 9) * .5 * (1 - pop)); else if (s === 'c') { ax.translate(0, -.09); cream(ax, 0, 0, .085, 1 - pop * .5, t); } else if (s === 'g') { ax.scale(1.5, 1.5); couple(ax, { x: 0, y: 0, a: t * (pop > .1 ? 9 : 1.9), look: 1 }, t, pop > .1); } else { ax.globalAlpha = .28; cake(ax, 'layers', 0); }
}
requestAnimationFrame(draw);
let painted = ''; function paint() { const c = word.color || '#4E7896'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); document.body.classList.toggle('lemon', c === '#FFCF3F'); } }

// How they aim: ../pointer/setup.js.
const setup = makeSetup({ root: $('line'), ink: '#1B3247', aim: { hz: 6, lean: Infinity }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); calm(); }, silent: () => noSensor('silent') }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- joining ---------- */
$('nameIn').value = mem.get('gameshow-name') || mem.get('poise-name');
async function joined() {
  const d = mem.get('gameshow-face'), t = net.real(); mem.set('poise-name', name); await net.update(`players/${me}`, { name, av: initial(name), at: t, v: 'poise' });
  if (/^data:image\/jpeg;base64,/.test(d) && d.length <= 20000) net.set(`pics/${me}`, { d }).catch(() => {});
}
$('nameForm').onsubmit = async (e) => {
  e.preventDefault(); name = $('nameIn').value.trim().slice(0, 24); if (!name) { $('nameIn').focus(); return; } const a = allow(); $('nameIn').blur(); $('go').disabled = true; const r = await a;
  try { await Promise.race([joined(), new Promise((_, n) => { setTimeout(() => n(new Error('slow')), 9000); })]); } catch (x) { console.warn(x); $('say').textContent = 'Can’t reach the big screen. Check the Wi-Fi and tap again.'; $('go').disabled = false; return; }
  $('go').disabled = false; connect(); armed(r);
};
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t carry cakes yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your tray.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; calm(); snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; const x = String(t).split('|'); w.st = x[7] || ''; w.lean = +x[8] || 0; w.kind = x[9] === '' ? -1 : +x[9]; w.crew = x[10] || ''; w.final = x[11] === '1'; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the tray ---------- */
let listening = false, sentAt = 0, downs = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (!['line', 'play'].includes(page) || !setup.live) return; say(aim.x, aim.y, t); }); }
// Where the tray is now, as a place on the big screen (../pointer/fit.js).
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
const calm = () => { $('tip').textContent = finger ? 'Slide your finger over the glass to move. Hold a cake, tap everything else' : 'Hold to carry a cake. Tap everything else'; };
// With a straight line the last few are enough. Through the database everything since the last message has to fit.
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send((grip && page === 'play' ? '+' : '-') + downs.toString(36) + pack(how(), no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
function relock() { squeeze(false); setup.lost(); go('line'); }
$('again').onclick = () => { squeeze(false); setup.again(); go('line'); };
// A thumb anywhere on the glass holds or taps. How often it came down is counted, so a tap still counts when a message is lost. The finger of somebody without sensors does both: the whole glass is the whole big screen.
const pad = $('play'); let down = null; const squeeze = (v) => { if (grip === v) return; grip = v; document.body.classList.toggle('shut', v); if (line) send(); };
const spot = (e) => ({ x: (e.clientX / innerWidth - .5) * 40, y: (e.clientY / innerHeight - .5) * 22.5, t: performance.now() }), touch = (e) => { const q = spot(e); say(q.x, q.y, q.t); };
pad.addEventListener('pointerdown', (e) => { if (down !== null || (e.target.closest && e.target.closest('button'))) return; down = e.pointerId; try { pad.setPointerCapture(down); } catch { /* gone already */ } downs = (downs + 1) % 36; tapped = performance.now() / 1000; if (finger) { sent = []; no++; sent.push(spot(e)); } squeeze(true); if (word.st === 'm') snd.wipe(); else if (['b', 's', 'c', 'g'].includes(word.st)) { snd.tick(); buzz(12); } });
pad.addEventListener('pointermove', (e) => { if (finger && e.pointerId === down) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, (e) => { if (e.pointerId !== down) return; down = null; squeeze(false); }));
// No magnifying glass, no menu and no selected text under a thumb that stays.
pad.addEventListener('touchstart', (e) => { if (!(e.target.closest && e.target.closest('button'))) e.preventDefault(); }, { passive: false }); pad.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- what the big screen says ---------- */
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
const buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); };
const SAY = { w: 'Wait here! You need a partner', m: 'Cake in your face! Tap, tap, tap!', t: 'Hold to carry it', b: 'Tap to tip it over!', s: 'Tap to steady it', c: 'Tap to clean them up', g: 'Tap to send them flying' };
function news(w) {
  const o = word; word = w; paint(); const B = document.body.classList, on = ['play', 'warm'].includes(w.phase), risky = w.st === 'h' && w.lean >= 5;
  if (w.cuts > o.cuts) { snd.served(); flash('#fff'); buzz([20, 40, 20]); } if (w.bad > o.bad) { snd.splat(); buzz(200); } if (w.st === 'h' && o.st !== 'h') { snd.take(); buzz(15); } if (risky && !(o.st === 'h' && o.lean >= 5)) { snd.wobble(); buzz(40); }
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) aim.center();
  if (w.phase !== o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
  B.toggle('risky', risky && on); B.toggle('messy', w.st === 'm' && on); B.toggle('act', ['b', 's', 'c', 'g'].includes(w.st) && on); $('crew').textContent = w.crew ? `${w.crew} crew` : ''; $('pts').textContent = ['play', 'rest', 'over'].includes(w.phase) ? w.pts.toLocaleString('en-US') : '';
  $('tip').style.visibility = ['over', 'rest', 'count'].includes(w.phase) ? 'hidden' : ''; art.style.visibility = on ? '' : 'hidden';
  $('what').textContent = w.phase === 'count' ? (finger ? 'Get ready' : 'Point at the number') : w.phase === 'rest' ? 'Time!' : w.phase === 'over' ? (w.place === 1 ? 'You won!' : w.place === 3 ? 'A tie!' : `They had ${w.of.toLocaleString('en-US')}`) : w.st === 'h' ? (risky ? 'Careful!' : w.phase === 'warm' ? 'Slowly, to the table' : `Slowly, to the ${w.crew} table`) : SAY[w.st] || 'Find a cake, or make trouble';
}
setInterval(() => { $('away').hidden = !line || page === 'name' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(`-${downs.toString(36)}${pack('z', no, 0, [])}`); });

paint(); calm(); go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
