// The phone in Zest: a sword. It asks for the motion sensors once, lines up with the big screen, and then only says where its tip points (aim.js, wire.js).
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global ZEST_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { initial, keepAwake, watchConnection } from './common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeAim } from './aim.js';
import { pack, tellRead, MOST } from './wire.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('zest-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('zest-me', me); }
let page = '', aim = makeAim(), line = null, how = 'z', no = 0, sent = [], word = { phase: 'warm', pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '' }, heardAt = 0, name = '', wild = 0;
basics({ outside: { title: 'Zest', keep: ['c', 'demo'], card: 'linear-gradient(#34500A,#6B9413 55%,#B9D24E)' }, newest: { version: ZEST_VERSION, ready: () => page === 'name' } }); keepAwake();

const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; }
const SWORD = (c) => `<svg viewBox="0 0 120 300" aria-hidden="true"><path d="M60 6C74 30 78 52 78 84V196H42V84C42 52 46 30 60 6Z" fill="#fff"/><path d="M60 24C69 44 72 62 72 86V196H60Z" fill="${c}"/><path d="M60 24C51 44 48 62 48 86V196H60Z" fill="${c}" opacity=".72"/><rect x="22" y="194" width="76" height="16" rx="8" fill="#fff"/><rect x="48" y="210" width="24" height="62" rx="10" fill="#1F3205"/><path d="M48 226H72M48 240H72M48 254H72" stroke="#B9D24E" stroke-width="5"/><circle cx="60" cy="280" r="13" fill="#fff"/></svg>`;
let painted = ''; function paint() { const c = word.color || '#FFC400'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); $('sword').innerHTML = SWORD(c); } }

/* ---------- joining ---------- */
$('nameIn').value = mem.get('gameshow-name') || mem.get('zest-name');
async function joined() {
  const d = mem.get('gameshow-face'), t = net.real(); mem.set('zest-name', name); await net.update(`players/${me}`, { name, av: initial(name), at: t, v: 'zest' });
  if (/^data:image\/jpeg;base64,/.test(d) && d.length <= 20000) net.set(`pics/${me}`, { d }).catch(() => {});
}
const motion = typeof DeviceOrientationEvent !== 'undefined';
// Safari only shows its question during a tap, so this is the first thing the tap does.
async function allow() {
  if (!motion) return 'none'; const ask = DeviceOrientationEvent.requestPermission; if (typeof ask !== 'function') return 'granted';
  try { return await ask.call(DeviceOrientationEvent); } catch (e) { console.warn(e); return 'tap'; } // it wants a tap of its own, for instance after the keyboard's Go
}
$('nameForm').onsubmit = async (e) => {
  e.preventDefault(); name = $('nameIn').value.trim().slice(0, 24); if (!name) { $('nameIn').focus(); return; } const a = allow(); $('nameIn').blur(); $('go').disabled = true; const r = await a;
  try { await Promise.race([joined(), new Promise((_, n) => { setTimeout(() => n(new Error('slow')), 9000); })]); } catch (x) { console.warn(x); $('say').textContent = 'Can’t reach the big screen. Check the Wi-Fi and tap again.'; $('go').disabled = false; return; }
  $('go').disabled = false; connect(); armed(r);
};
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); go('line'); how = 'a'; setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be the sword yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your sword.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); how = 'z'; go('help');
}
$('finger').onclick = () => { finger = true; how = 'f'; go('play'); document.body.classList.add('touch'); $('again').hidden = true; calm(); snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the sword ---------- */
let listening = false, finger = false, sentAt = 0;
function listen() { if (listening) return; listening = true; addEventListener('deviceorientation', (e) => { if (finger) return; const n = performance.now(), t = Math.abs(n - e.timeStamp) < 1000 ? e.timeStamp : n, w = aim.feed(e.alpha, e.beta, e.gamma, t); if (w === 'lost' && page === 'play') relock(); if (page !== 'play' || !aim.ready) return; say(aim.across, aim.down, t, aim.speed); }); }
// Where the tip is now, in degrees from the middle. speed in degrees a second.
function say(x, y, t, speed) {
  no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t);
  if (speed > 110) { snd.swing((speed - 110) / 500); if (speed > 900) { if (!wild) wild = t; if (t - wild > 120) { $('tip').textContent = 'Easy! A flick of the wrist is enough.'; $('tip').classList.add('warn'); clearTimeout(calmT); calmT = setTimeout(calm, 4000); } } else wild = 0; }
}
let calmT = 0; const calm = () => { $('tip').textContent = finger ? 'Slide your finger to slice' : 'Hold tight. Flick your wrist to slice'; $('tip').classList.remove('warn'); };
// With a straight line the last three are enough. Through the database everything since the last message has to fit.
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(pack(page === 'play' ? how : page === 'line' ? 'a' : 'z', no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
function lock() { if (!aim.center()) return noSensor('silent'); sent = []; how = 'p'; go('play'); calm(); snd.play('good'); if (navigator.vibrate) navigator.vibrate(30); }
function relock() { how = 'a'; sent = []; $('lineTitle').textContent = 'Line up again'; go('line'); }
$('lock').onclick = lock; $('again').onclick = relock;
// The finger: the whole glass is the whole big screen.
const pad = $('play'); let fp = null, held = false; const touch = (e) => { if (!finger || (e.target.closest && e.target.closest('button'))) return; const t = performance.now(), x = (e.clientX / innerWidth - .5) * 42, y = (e.clientY / innerHeight - .5) * 24, v = fp && t > fp.t ? Math.hypot(x - fp.x, y - fp.y) / (t - fp.t) * 1000 : 0; fp = { x, y, t }; say(x, y, t, v); };
pad.addEventListener('pointerdown', (e) => { held = true; fp = null; if (finger) sent = []; touch(e); }); pad.addEventListener('pointermove', (e) => { if (held) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, () => { held = false; }));

/* ---------- what the big screen says ---------- */
const nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function news(w) {
  const o = word; word = w; paint(); if (w.cuts > o.cuts) { snd.cut(false); flash('#fff'); if (navigator.vibrate) navigator.vibrate(18); } if (w.bad > o.bad) { snd.durian(); flash('#8E6BD8'); if (navigator.vibrate) navigator.vibrate([60, 40, 120]); }
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && how === 'p' && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) aim.center();
  if (w.phase !== o.phase) { if (w.phase === 'play') snd.play('go'); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
  const on = ['play', 'big'].includes(w.phase); $('pts').textContent = on || w.phase === 'over' ? w.pts : ''; $('what').textContent = w.phase === 'warm' ? 'Try it. Slice a few!' : w.phase === 'count' ? (finger ? 'Get ready' : 'Point at the number') : w.phase === 'big' ? 'Slash the pakwan!' : w.phase === 'over' ? (w.of > 1 ? w.place === 1 ? 'You won!' : `You came ${nth(w.place)}` : 'Nice slicing!') : 'Slice! Not the durian';
}
setInterval(() => { $('away').hidden = !line || page === 'name' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(pack('z', no, 0, [])); });

paint(); calm(); go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
