// The phone in Fathom: a dive light. It asks for the motion sensors once, lines up with the big screen, and then only says where it points. There's nothing to press while you dive.
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global FATHOM_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { esc, initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeAim } from '../pointer/aim.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { pack, MOST } from '../pointer/wire.js';
import { tellRead, bitPack } from './say.js';
import { makeSound } from './sound.js';

const TEAMS = [['Coral', '#FF6257'], ['Kelp', '#A6E34B']];
const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('fathom-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('fathom-me', me); }
let page = '', line = null, how = 'z', no = 0, sent = [], word = null, heardAt = 0, name = '', wish = 0, taps = 0; const aim = makeAim();
basics({ outside: { title: 'Fathom', keep: ['c', 'demo'], card: 'linear-gradient(#2FA3BE,#1A6C9C 45%,#123F73)' }, newest: { version: FATHOM_VERSION, ready: () => page === 'name' } }); keepAwake();
const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((k) => { $(k).hidden = k !== p; }); document.body.dataset.page = p; }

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
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); go('line'); how = 'a'; setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be the light yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your dive light.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); how = 'z'; go('help');
}
$('finger').onclick = () => { finger = true; how = 'f'; go('play'); document.body.classList.add('touch'); $('again').hidden = true; snd.play('step'); news(word); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { if (t === 'who') { heardAt = performance.now(); joined().catch(() => {}); return; } // it was away for so long that the big screen forgot it
    const w = tellRead(t); if (!w) return; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet, or holds still.
  setInterval(() => { const t = performance.now(); if (document.hidden) return; if (page === 'play' && sent.length && t - saidAt > 400) { const l = sent[sent.length - 1]; say(l.x, l.y, t); } else if (t - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the light ---------- */
let listening = false, finger = false, sentAt = 0, saidAt = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = aim.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (page !== 'play' || !aim.ready) return; say(aim.across, aim.down, t); }); }
// Where it points now, in degrees from the middle.
function say(x, y, t) { no++; saidAt = performance.now(); sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(bitPack(pack(page === 'play' ? how : page === 'line' ? 'a' : 'z', no, line.rtt, line.up() ? sent.slice(-4) : sent.slice(-7)), wish, taps)); }
function lock() { if (!aim.center()) return noSensor('silent'); sent = []; how = 'p'; go('play'); snd.play('good'); if (navigator.vibrate) navigator.vibrate(30); news(word); }
function relock() { how = 'a'; sent = []; $('lineTitle').textContent = 'Line up again'; go('line'); }
$('lock').onclick = lock; $('again').onclick = relock; $('swap').onclick = () => { wish = (wish + 1) % 10; snd.play('step'); send(); };
// The finger: the whole glass is the whole big screen.
// A tap anywhere on the glass: lunge, throw or kick. With a finger instead of the sensors it's a quick touch that stays where it is.
function tapped() { taps++; send(); snd[word && word.mood === 'lift' ? 'kick' : 'swoosh'](); buzz(12); const o = $('torch'); o.classList.remove('hit'); void o.offsetWidth; o.classList.add('hit'); }
const pad = $('play'); let held = false, downAt = null; const touch = (e) => { if (!finger || (e.target.closest && e.target.closest('button'))) return; say((e.clientX / innerWidth - .5) * 42, (e.clientY / innerHeight - .5) * 24, performance.now()); };
['touchstart', 'contextmenu'].forEach((n) => pad.addEventListener(n, (e) => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false }));
pad.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; held = true; downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; if (!finger) tapped(); if (finger) sent = []; touch(e); }); pad.addEventListener('pointerup', (e) => { if (finger && downAt && performance.now() - downAt.t < 220 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 14) tapped(); downAt = null; }); pad.addEventListener('pointermove', (e) => { if (held) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, () => { held = false; }));

/* ---------- what the big screen says ---------- */
const buzz = (...a) => { if (navigator.vibrate) navigator.vibrate(...a); };
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
const MOODS = { swim: ['Swim to the treasure', 'Tap to lunge at a rival'], have: ['Got it! To your boat', (w) => `${w.n} points. Tap to throw it`], lift: ['Tap, tap, tap!', 'All of you, and point at your boat'], crown: ['You have the crown!', (w) => `${w.n} points. Tap to throw it`], robbed: ['Stolen!', 'Go and take it back'], more: [(w) => `Too heavy. ${w.n} more!`, 'Keep pointing at it'], tow: ['Turtle ride!', 'Hold on'], stun: ['Oops!', 'Anybody can grab it now'], hunt: ['Eel behind you!', 'Swim, or throw it to a teammate'], up: ['Come up!', 'The air’s nearly gone'], out: ['Out of air', 'Wait for the next dive'] };
function news(w) {
  if (!w) return; const o = word || w; word = w; const [team, color] = TEAMS[w.team], under = w.phase === 'play', say2 = (v) => (typeof v === 'function' ? v(w) : v); document.body.style.setProperty('--c', color); document.body.style.setProperty('--air', w.phase === 'play' ? w.air : 1); document.body.style.setProperty('--dive', under ? 1 : 0); document.body.dataset.dive = under ? 1 : 0; document.body.style.setProperty('--deep', under ? w.deep / 100 : 0); document.body.classList.toggle('low', under && w.air < .28 && w.air > 0);
  const m = MOODS[w.mood] || MOODS.swim, T = under ? [say2(m[0]), say2(m[1])] : w.phase === 'count' ? ['Point at the number', 'Then down you go'] : w.phase === 'rest' ? [`Dive ${w.dive + 1} is next`, `${w.us.toLocaleString('en')} to ${w.them.toLocaleString('en')}`] : w.phase === 'up' ? ['Back in the boat', ''] : w.phase === 'over' ? [w.won > 0 ? 'You won!' : w.won < 0 ? 'So close!' : 'A tie!', `${w.us.toLocaleString('en')} to ${w.them.toLocaleString('en')}`] : ['Swim around!', 'Tap to lunge. Carrying something? Tap to throw'];
  if ($('what').textContent !== T[0]) $('what').textContent = T[0]; if ($('sub').textContent !== T[1]) $('sub').textContent = T[1]; $('crew').innerHTML = `Team ${esc(team)}`; $('swap').hidden = !['warm', 'over'].includes(w.phase); $('tip').textContent = under ? `${team} ${w.us.toLocaleString('en')}` : ''; document.body.dataset.mood = under ? w.mood : '';
  if (w.mood !== o.mood && under) { if (w.mood === 'crown') { snd.crown(); flash('#FFC93C'); } if (w.mood === 'robbed') { snd.lose(); flash(TEAMS[1 - w.team][1]); buzz([60, 40, 120]); } if (w.mood === 'have') { snd.grab(); flash('#FFC93C'); buzz(25); } if (w.mood === 'stun') { snd.lose(); flash('#F48BE0'); buzz([60, 40, 120]); } if (w.mood === 'hunt') { snd.chase(); buzz([40, 60, 40]); } if (w.mood === 'up') { snd.heart(); buzz([80, 80, 80]); } if (w.mood === 'more') snd.play('step'); if (w.mood === 'lift') { snd.grab(); flash('#FFC93C'); } if (w.mood === 'tow') snd.play('sparkle'); if (w.mood === 'out') snd.gasp(); if (w.mood === 'swim' && ['have', 'crown', 'lift', 'tow', 'hunt'].includes(o.mood) && w.us > o.us) { snd.home(50); flash('#fff'); } }
  if (w.team !== o.team) flash(color);
  // Everybody points at the number while it counts down, so each dive starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && how === 'p' && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) aim.center();
  if (w.phase !== o.phase) { if (w.phase === 'play') snd.splash(); if (w.phase === 'over') snd.play(w.won > 0 ? 'fanfare' : 'good'); }
}
setInterval(() => { $('away').hidden = !line || page === 'name' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(bitPack(pack('z', no, 0, []), wish, taps)); });

go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
