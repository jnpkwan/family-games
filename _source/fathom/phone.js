// The phone in Fathom. It asks for the motion sensors once, lines up with the big screen, and then says where it points and when it's tapped. What that does depends on the job, which is another one every dive.
// Only the phone of whoever has the air says how much of it is left.
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global FATHOM_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { esc, initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { pack, MOST } from '../pointer/wire.js';
import { tellRead, bitPack } from './say.js';
import { makeSound } from './sound.js';
import { LOOK, CREWS, pic } from './jobs.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('fathom-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('fathom-me', me); }
let page = '', finger = false, line = null, no = 0, sent = [], word = null, heardAt = 0, name = '', wish = 0, taps = 0;
basics({ outside: { title: 'Fathom', keep: ['c', 'demo'], card: 'linear-gradient(#2FA3BE,#1A6C9C 45%,#123F73)' }, newest: { version: FATHOM_VERSION, ready: () => page === 'name' } }); keepAwake();
const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((k) => { $(k).hidden = k !== p; }); document.body.dataset.page = p; }

// How they aim: ../pointer/setup.js.
const setup = makeSetup({ root: $('line'), ink: '#123F73', sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); news(word); }, silent: () => noSensor('silent') }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- joining ---------- */
$('nameIn').value = mem.get('gameshow-name') || mem.get('fathom-name');
async function joined() {
  const d = mem.get('gameshow-face'), t = net.real(); mem.set('fathom-name', name); await net.update(`players/${me}`, { name, av: initial(name), at: t, v: 'fathom' });
  if (/^data:image\/jpeg;base64,/.test(d) && d.length <= 20000) net.set(`pics/${me}`, { d }).catch(() => {});
}
$('nameForm').onsubmit = async (e) => {
  e.preventDefault(); name = $('nameIn').value.trim().slice(0, 24); if (!name) { $('nameIn').focus(); return; } const a = allow(); $('nameIn').blur(); $('go').disabled = true; const r = await a;
  try { await Promise.race([joined(), new Promise((_, n) => { setTimeout(() => n(new Error('slow')), 9000); })]); } catch (err) { console.warn(err); $('say').textContent = 'Can’t reach the big screen. Check the Wi-Fi and tap again.'; $('go').disabled = false; return; }
  $('go').disabled = false; connect(); armed(r);
};
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t point yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and you can point with it.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; snd.play('step'); news(word); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { if (t === 'who') { heardAt = performance.now(); joined().catch(() => {}); return; } // it was away for so long that the big screen forgot it
    const w = tellRead(t); if (!w) return; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet, or holds still.
  setInterval(() => { const t = performance.now(); if (document.hidden) return; if (page === 'play' && sent.length && t - saidAt > 400) { const l = sent[sent.length - 1]; say(l.x, l.y, t); } else if (t - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the light ---------- */
let listening = false, sentAt = 0, saidAt = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (!['line', 'play'].includes(page) || !setup.live) return; say(aim.x, aim.y, t); }); }
// Where it points now, as a place on the big screen (../pointer/fit.js).
function say(x, y, t) { no++; saidAt = performance.now(); sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(bitPack(pack(how(), no, line.rtt, line.up() ? sent.slice(-4) : sent.slice(-7)), wish, taps)); }
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); }; $('swap').onclick = () => { wish = (wish + 1) % 10; snd.play('step'); send(); };
// The finger: the whole glass is the whole big screen.
// A tap anywhere on the glass. With a finger instead of the sensors it's a quick touch that stays where it is.
function tapped() { taps++; send(); snd[{ gun: 'shoot', air: 'bubbles', light: word && word.mood === 'ready' ? 'flash' : 'kick' }[word && word.phase === 'play' && word.job] || 'swoosh'](); buzz(12); const o = $('torch'); o.classList.remove('hit'); void o.offsetWidth; o.classList.add('hit'); }
const pad = $('play'); let held = false, downAt = null; const touch = (e) => { if (!finger || (e.target.closest && e.target.closest('button'))) return; say((e.clientX / innerWidth - .5) * 42, (e.clientY / innerHeight - .5) * 24, performance.now()); };
['touchstart', 'contextmenu'].forEach((n) => pad.addEventListener(n, (e) => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false }));
pad.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; held = true; downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; if (!finger) tapped(); if (finger) sent = []; touch(e); }); pad.addEventListener('pointerup', (e) => { if (finger && downAt && performance.now() - downAt.t < 220 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 14) tapped(); downAt = null; }); pad.addEventListener('pointermove', (e) => { if (held) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, () => { held = false; }));

/* ---------- what the big screen says ---------- */
const buzz = (...a) => { if (navigator.vibrate) navigator.vibrate(...a); };
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
// What it says, by job and by how it's going: a big line and a small one.
const SAY = {
  dive: { down: ['You’re the diver', 'Point where to swim. Tap to kick'], up: ['Up you go!', 'Tap to kick, it costs a little air'], hurt: ['Ouch!', 'That cost air'], ride: ['Turtle ride!', 'Point where to go'] },
  light: { ready: ['You’re the light', 'Show the way. Tap to flash'], wait: ['You’re the light', (w) => `Flash again in ${w.wait}`], ink: ['Tap, tap, tap!', 'Wipe off the ink'] },
  gun: { aim: ['You’re the harpoon', 'Point at a creature and tap'] },
  air: { ok: [(w) => `${w.air}`, (w) => (w.deep < 6 ? 'seconds of air. Only you can see this' : `seconds of air. It takes ${w.up} to get up`)], turn: [(w) => `${w.air}`, (w) => `Tell them: go up now! It takes ${w.up}`], late: [(w) => `${w.air}`, (w) => `Hurry! It takes ${w.up} to get up`] }
}, TIPS = { dive: '', light: 'Eels hate light', gun: 'What you hit goes to another crew', air: 'Tap white bubbles, not purple ones' }, EVERY = { safe: ['You made it!', 'The points are yours'], out: ['Out of air', 'No points this time'] }, PLACE = ['', 'You won!', 'Second place', 'Third place', 'Fourth place', 'Fifth place'];
let shown = '';
function news(w) {
  if (!w) return; const o = word || w; word = w; const C = CREWS[w.team] || CREWS[0], job = LOOK[w.job] ? w.job : '', play = w.phase === 'play', show = job && ['play', 'rest', 'count'].includes(w.phase), b = document.body, get = (v) => (typeof v === 'function' ? v(w) : v), set = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
  b.style.setProperty('--c', C.color); b.style.setProperty('--air', Math.min(1, w.air / 50)); b.style.setProperty('--deep', play ? Math.min(1, w.deep / 90) : 0); b.dataset.dive = play && !EVERY[w.mood] ? 1 : 0; b.dataset.job = show ? job : ''; b.dataset.mood = play ? w.mood : '';
  const T = play ? (!job ? ['You’re in the next dive', 'Cheer for your crew'] : EVERY[w.mood] || SAY[job][w.mood] || SAY[job][Object.keys(SAY[job])[0]]) : w.phase === 'count' ? ['Point at the number', job ? `You’re the ${LOOK[job].name.toLowerCase()}` : ''] : w.phase === 'rest' ? (job ? [job === 'air' ? 'You have the air' : `You’re the ${LOOK[job].name.toLowerCase()}`, `${LOOK[job].does}. ${LOOK[job].tap}`] : [`Dive ${w.dive + 1} is next`, '']) : w.phase === 'up' ? ['Back in the boat', `${w.pts.toLocaleString('en')} points so far`] : w.phase === 'over' ? [PLACE[w.place] || 'Good diving!', `${w.pts.toLocaleString('en')} points`] : ['Swim around!', 'Point and tap to try it'];
  set('what', get(T[0])); set('sub', get(T[1])); set('crew', `Crew ${C.name}`); $('swap').hidden = !['warm', 'over'].includes(w.phase); set('tip', play && job && !EVERY[w.mood] ? TIPS[job] : ''); const k = show ? job : 'dive'; if (k !== shown) { shown = k; $('torch').innerHTML = pic(k); if (show) flash(C.color); }
  if (w.mood !== o.mood && play) { if (['hurt', 'ink'].includes(w.mood)) { snd.lose(); flash('#F48BE0'); buzz([60, 40, 120]); } if (w.mood === 'ride') snd.play('sparkle'); if (['turn', 'late'].includes(w.mood)) { snd.heart(); flash('#FFC93C'); buzz([80, 80, 80]); } if (w.mood === 'out') snd.gasp(); if (w.mood === 'safe') { snd.home(200); flash('#fff'); } }
  if (w.team !== o.team) flash(C.color);
  // Everybody points at the number while it counts down, so each dive starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && play && !finger && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) aim.center();
  if (w.phase !== o.phase) { if (play) snd.splash(); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
}
setInterval(() => { $('away').hidden = !line || page === 'name' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(bitPack(pack('z', no, 0, []), wish, taps)); });

go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
