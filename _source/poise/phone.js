// The phone in Poise: a pair of tongs. It asks for the motion sensors once, lines up with the big screen, and then only says where it points (aim.js, wire.js) and whether a thumb holds the tongs closed.
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global POISE_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeAim } from '../pointer/aim.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { pack, tellRead, MOST } from '../pointer/wire.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('poise-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('poise-me', me); }
// Less smoothing than the other pointer games: a real wobble has to show. And the middle doesn't follow by itself, or a ball held still at the side would creep. Every round lines up again instead.
let page = '', aim = makeAim({ hz: 6, lean: Infinity }), line = null, how = 'z', no = 0, sent = [], word = { phase: 'warm', pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '', st: '', round: 0, steady: 0 }, heardAt = 0, name = '', grip = false;
basics({ outside: { title: 'Poise', keep: ['c', 'demo'], card: 'linear-gradient(#1B3247,#4E7896 55%,#B7D5E6)' }, newest: { version: POISE_VERSION, ready: () => page === 'name' } }); keepAwake();

const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; }
const arm = (k, d) => `<g class="${k}"><path d="${d}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--c)" stroke-width="11" stroke-linecap="round"/></g>`;
$('tongs').innerHTML = `<svg viewBox="0 0 120 300" aria-hidden="true"><g class="b"><circle cx="60" cy="262" r="30" fill="#DCEEF7" stroke="#fff" stroke-width="5"/><ellipse cx="50" cy="248" rx="9" ry="5" fill="#fff" transform="rotate(-30 50 248)"/></g>${arm('l', 'M60 24C34 90 30 180 54 254')}${arm('r', 'M60 24C86 90 90 180 66 254')}<circle cx="60" cy="24" r="17" fill="#fff"/><circle cx="60" cy="24" r="10" fill="var(--c)"/></svg>`;
let painted = ''; function paint() { const c = word.color || '#FFC400'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); } }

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
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); go('line'); how = 'a'; setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be the tongs yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your tongs.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); how = 'z'; go('help');
}
$('finger').onclick = () => { finger = true; how = 'f'; go('play'); document.body.classList.add('touch'); $('again').hidden = true; calm(); snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; const x = String(t).split('|'); w.st = x[7] || ''; w.round = +x[8] || 0; w.steady = +x[9] || 0; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the tongs ---------- */
let listening = false, finger = false, sentAt = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = aim.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (page !== 'play' || !aim.ready) return; say(aim.across, aim.down, t); }); }
// Where the tongs are now, in degrees from the middle.
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
const calm = () => { $('tip').textContent = finger ? 'Slide your finger onto a ball, then out' : 'Hold your thumb anywhere to grab. Let go to drop'; };
// With a straight line the last few are enough. Through the database everything since the last message has to fit.
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send((grip && page === 'play' ? '+' : '-') + pack(page === 'play' ? how : page === 'line' ? 'a' : 'z', no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
function lock() { if (!aim.center()) return noSensor('silent'); sent = []; how = 'p'; go('play'); calm(); snd.play('good'); if (navigator.vibrate) navigator.vibrate(30); }
function relock() { squeeze(false); how = 'a'; sent = []; $('lineTitle').textContent = 'Line up again'; go('line'); }
$('lock').onclick = lock; $('again').onclick = relock;
// A thumb anywhere on the glass closes the tongs. The finger of somebody without sensors does both: the whole glass is the whole big screen.
const pad = $('play'); let down = null; const squeeze = (v) => { if (grip === v) return; grip = v; document.body.classList.toggle('shut', v); if (line) send(); };
const touch = (e) => { say((e.clientX / innerWidth - .5) * 40, (e.clientY / innerHeight - .5) * 22.5, performance.now()); };
pad.addEventListener('pointerdown', (e) => { if (down !== null || (e.target.closest && e.target.closest('button'))) return; down = e.pointerId; try { pad.setPointerCapture(down); } catch { /* gone already */ } squeeze(true); if (finger) { sent = []; touch(e); } });
pad.addEventListener('pointermove', (e) => { if (finger && e.pointerId === down) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, (e) => { if (e.pointerId !== down) return; down = null; squeeze(false); }));
// No magnifying glass, no menu and no selected text under a thumb that stays.
pad.addEventListener('touchstart', (e) => { if (!(e.target.closest && e.target.closest('button'))) e.preventDefault(); }, { passive: false }); pad.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- what the big screen says ---------- */
const nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
const buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); };
function news(w) {
  const o = word; word = w; paint(); const frozen = w.phase === 'stir' || w.phase === 'look', B = document.body.classList;
  if (w.cuts > o.cuts) { snd.out(); flash('#fff'); buzz([20, 40, 20]); } if (w.bad > o.bad) { snd.crack(); flash('#FFC93C'); buzz(160); } if (w.st === 'h' && !['h', 's'].includes(o.st)) { snd.grab(); buzz(15); } if (w.st === 's') { snd.scrape(); buzz(12); } if (w.steady > o.steady) snd.play('good');
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && how === 'p' && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) aim.center();
  if (w.phase !== o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'stir') snd.stir(); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
  B.toggle('freeze', frozen); B.toggle('has', ['h', 's'].includes(w.st)); B.toggle('scrape', w.st === 's' && !frozen); $('pts').textContent = ['play', 'rest', 'over', 'count'].includes(w.phase) && (w.round > 1 || w.phase !== 'count') ? w.pts : '';
  $('tip').style.visibility = ['over', 'rest', 'count'].includes(w.phase) ? 'hidden' : '';
  $('what').textContent = frozen ? 'Don’t move!' : w.st === 's' ? 'Careful! You’re touching' : w.phase === 'count' ? (finger ? 'Get ready' : 'Point at the number') : w.phase === 'rest' ? 'Time!' : w.phase === 'over' ? (w.of > 1 ? w.place === 1 ? 'You won!' : `You came ${nth(w.place)}` : 'Steady hand!') : w.st === 'h' ? 'Got it. Now slowly, up and out' : w.st === 'k' ? 'Oops! Let go, then try again' : w.phase === 'warm' ? 'Try it. Lift one out' : 'Lift one out. Don’t touch the ice';
}
setInterval(() => { $('away').hidden = !line || page === 'name' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(`-${pack('z', no, 0, [])}`); });

paint(); calm(); go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
