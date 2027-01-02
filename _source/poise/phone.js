// The phone in Poise: a waiter's tray. It asks for the motion sensors once, lines up with the big screen, and then only says where it points (aim.js, wire.js), whether a thumb is down, and how often it went down.
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global POISE_VERSION */
import { basics } from '../basics/basics.js';
import { net } from '../gameshow/net.js';
import { familyPhone } from '../family/phone.js';
import { keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { pack, tellRead, MOST } from '../pointer/wire.js';
import { cake, cream, TEAM } from './art.js';
import { couple } from './folk.js';
import { makeSound } from './sound.js';
import { lesson, scene, NAMES as ROUND, STEPS, NEWS } from './brief.js';
import { bobs, tag, watchFaces } from '../gameshow/faces.js';
import { guideHTML } from '../gameshow/guide.js';
import { urge, urgent } from '../gameshow/urge.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1);
// Less smoothing than the other pointer games: a real wobble has to show. And the middle doesn't follow by itself, or a cake held still at the side would creep. Every round lines up again instead.
let page = '', finger = false, line = null, no = 0, sent = [], word = { phase: 'warm', pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '', st: '', lean: 0, kind: -1, crew: '', final: false, no: 0, wait: '' }, yes = false, enough = false, ready = false, heardAt = 0, grip = false;
basics({ outside: { title: 'Poise', keep: ['c', 'demo', 'as'], card: 'linear-gradient(#1B3247,#4E7896 55%,#B7D5E6)' }, newest: { version: POISE_VERSION, ready: () => page === 'hi' } }); keepAwake();

const PAGES = ['hi', 'line', 'brief', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (ready) tellAll(); }
// What's in your hands, or what a tap would do: drawn with the same cakes and guests as on the big screen.
const KIND = ['cupcakes', 'layers', 'tower', 'wedding', 'royal'], art = $('art'), ax = art.getContext('2d'); let tapped = -9, lean = 0;
function draw(ms) {
  requestAnimationFrame(draw); if (page !== 'play') return; const w = art.clientWidth, h = art.clientHeight, K = Math.min(2, devicePixelRatio || 1), t = ms / 1000; if (!w || !h) return; if (art.width !== Math.round(w * K) || art.height !== Math.round(h * K)) { art.width = Math.round(w * K); art.height = Math.round(h * K); } lean += (word.lean / 9 - lean) * .2;
  if (!['play', 'warm'].includes(word.phase)) { const over = word.phase === 'over', H = Math.min(h * .9, w * .9); ax.setTransform(K, 0, 0, K, 0, 0); ax.clearRect(0, 0, w, h); ax.globalAlpha = 1; bobs.draw(ax, me, w / 2, h * .97, H, { t, pose: over ? (word.place === 2 ? 'wave' : 'cheer') : 'wave', shirt: word.color }); return; } // between the rounds it's you, in your crew's colors
  const s = word.st, u = Math.min(w / .24, h / .23) * (['m', 'g'].includes(s) ? .82 : 1), pop = Math.exp(-(t - tapped) * 9), wait = .5 + .5 * Math.sin(t * 5); ax.setTransform(K, 0, 0, K, 0, 0); ax.clearRect(0, 0, w, h); ax.translate(w / 2, h * .86); ax.scale(u, u); const z = 1 + pop * .12; ax.scale(z, z); ax.globalAlpha = 1;
  if (s === 'm') { ax.translate(0, -.1); cream(ax, 0, 0, .1, Math.min(1, .25 + word.lean / 9), t); } else if (s === 'h' || s === 'w') cake(ax, KIND[word.kind] || 'layers', 0, Math.sin(t * 5) * lean); else if (s === 'k') { ax.translate(0, -.03 - wait * .03); ax.rotate(Math.sin(t * 9) * .2); cake(ax, KIND[word.kind] || 'layers', 0); } else if (s === 't') { ax.translate(0, -wait * .012); cake(ax, KIND[word.kind] || 'layers', 0); } else if (s === 'b') cake(ax, 'layers', 1, Math.sin(t * 9) * (.35 + pop * .5)); else if (s === 's') cake(ax, 'layers', 0, Math.sin(t * 9) * .5 * (1 - pop)); else if (s === 'c') { ax.translate(0, -.09); cream(ax, 0, 0, .085, 1 - pop * .5, t); } else if (s === 'g') { ax.scale(1.5, 1.5); couple(ax, { x: 0, y: 0, a: t * (pop > .1 ? 9 : 1.9), look: 1 }, t, pop > .1); } else { ax.globalAlpha = .28; cake(ax, 'layers', 0); }
}
requestAnimationFrame(draw);
let painted = ''; function paint() { const c = word.color || '#4E7896'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); document.body.classList.toggle('lemon', c === '#FFCF3F'); } }

// How they aim: ../pointer/setup.js.
const setup = makeSetup({ root: $('line'), ink: '#1B3247', aim: { hz: 6, lean: Infinity, lead: 0 }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); }, silent: () => { if (!family.full()) noSensor('silent'); } }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'brief', 'play'].includes(page) ? setup.how : 'z');

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'poise', paint: 'linear-gradient(#1B3247,#345972 60%,#4E7896)', joined: () => ['line', 'brief', 'play'].includes(page), skip: () => { enough = true; send(); tellAll(); }, known: (p) => { const first = !line; tag({ [me]: p }); if (first) watchFaces(net); $('hello').textContent = `Hi ${p.name}!`; if (first) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  quiet = why === 'silent';
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t carry cakes yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and open the game again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your tray.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); go('help');
}
$('finger').onclick = () => { quiet = false; finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { if (t === 'who') { heardAt = performance.now(); return; } const w = tellRead(t); if (!w) return; const x = String(t).split('|'); w.st = x[7] || ''; w.lean = +x[8] || 0; w.kind = x[9] === '' ? -1 : +x[9]; w.crew = x[10] || ''; w.final = x[11] === '1'; w.no = +x[12] || 0; w.wait = x[13] || ''; w.last = x[14] === '1'; w.toss = x[15] === '1'; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the tray ---------- */
let quiet = false, listening = false, sentAt = 0, downs = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if (quiet && page === 'help') { quiet = false; go('line'); } /* it only needed a moment */ if (w === 'lost' && ['play', 'brief'].includes(page)) relock(); if (!['line', 'brief', 'play'].includes(page) || !setup.live) return; say(aim.x, aim.y, t); }); }
// Where the tray is now, as a place on the big screen (../pointer/fit.js).
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
// With a straight line the last few are enough. Through the database everything since the last message has to fit.
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send((yes ? '*' : enough && word.phase === 'warm' ? '_' : grip && page === 'play' ? '+' : '-') + downs.toString(36) + pack(how(), no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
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
// The phone is every player's guide: the bar at the bottom always says what to do now, like in every game (../gameshow/guide.js).
const DO = { k: ['do', 'It’s coming to you! Hold to catch it'], w: ['next', 'Wait here. You need a partner'], m: ['do', 'Cake in your face! Tap, tap, tap!'], t: ['do', 'Hold to pick it up'], b: ['do', 'Tap to tip it over!'], s: ['do', 'Tap to steady it'], c: ['do', 'Tap to clean them up'], g: ['do', 'Tap to send them flying'] };
const LINE = (w, risky) => w.phase === 'count' ? (w.wait && w.wait !== 'go' ? ['wait', 'Wait for the others'] : finger ? ['next', 'Get ready!'] : ['look', 'Point at the number']) : !['play', 'warm'].includes(w.phase) ? ['look', 'Look at the big screen']
  : w.st === 'h' ? (risky ? ['do', 'Careful! Slow down'] : w.toss ? ['do', 'To your table, or flick and let go to toss it to a friend'] : ['do', w.phase === 'warm' ? 'Hold on, and go slowly to the table' : 'Hold on, and go slowly to your table']) : DO[w.st] || ['do', finger ? 'Slide your finger to a cake, then hold' : 'Point at a cake, then hold'];
// It's the family page's own bar, with its practice line on top (family.tell). Only a phone that shows this page without the family's around it draws one itself.
let said = '';
function tellAll() {
  const trying = page === 'play' && word.phase === 'warm', x = page === 'line' ? ['do', 'Hold it like a remote. Point and tap'] : page === 'play' && word.phase ? LINE(word, word.st === 'h' && word.lean >= 5) : null; if (family.framed) { family.tell({ practice: trying, skipped: trying && enough, guide: x }); return; }
  const k = String(x), e = $('say'); if (k === said) return; said = k; e.hidden = !x; if (x) { e.innerHTML = guideHTML(x); e.className = `gd g-${x[0]}`; }
}
ready = true;
// What's in the round, like on the big screen, and the button that everybody has to press before it starts.
function brief(w) {
  const e = $('ready'); if (w.wait === '?' && page === 'play' && !yes) { const no = w.no, live = () => page === 'brief' && word.no === no, how = { live, sec: () => performance.now() / 1000 }, left = w.crew === 'Cherry'; go('brief'); $('bNo').textContent = `Round ${no + 1}`; $('bName').textContent = ROUND[no]; $('bCrew').textContent = w.crew; $('bFrom').textContent = left ? 'left' : 'right';
    const y = $('bYou'), q = y.getContext('2d'), shirt = TEAM[left ? 0 : 1].c, wave = () => { if (!live()) return; q.clearRect(0, 0, 192, 168); bobs.draw(q, me, 96, 158, 142, { t: how.sec(), pose: 'cheer', shirt }); requestAnimationFrame(wave); }; y.width = 192; y.height = 168; wave();
    $('bList').innerHTML = (no ? [NEWS[no]] : STEPS).map((h) => `<li>${no ? '' : '<canvas></canvas>'}<p>${h}</p></li>`).join(''); $('bScene').hidden = !no; if (no) scene($('bScene'), no, how); else $('bList').querySelectorAll('canvas').forEach((c, i) => lesson(c, i, how));
    e.className = ''; e.innerHTML = urgent(); urge(e, { only: () => word.wait === '?' && word.last, sound: () => snd.play('good') }); }
  if (page === 'brief' && yes && w.wait !== '?') { const t = w.wait && w.wait !== 'go' ? `Waiting for ${w.wait.split(', ').length > 2 ? `${w.wait.split(', ').length} more` : w.wait.replace(', ', ' and ')}` : 'Here we go'; if (e.textContent !== t) e.textContent = t; }
  if (page === 'brief' && (w.phase !== 'count' || !w.wait)) { yes = false; go('play'); } if (w.phase !== 'count') yes = false;
}
$('ready').onclick = () => { if (yes) return; yes = true; $('ready').classList.add('off'); snd.play('step'); buzz(15); send(); };
const VERB = { k: 'Hold!', h: 'Hold', w: 'Hold', t: 'Hold', b: 'Tap', s: 'Tap', c: 'Tap', g: 'Tap', m: 'Tap!' };
function news(w) {
  const o = word; word = w; paint(); brief(w); const B = document.body.classList, on = ['play', 'warm'].includes(w.phase), risky = w.st === 'h' && w.lean >= 5;
  if (w.cuts > o.cuts) { snd.served(); flash('#fff'); buzz([20, 40, 20]); } if (w.bad > o.bad) { snd.splat(); buzz(200); } if (w.st === 'k' && o.st !== 'k') { snd.tick(); buzz([30, 30, 30]); } if (w.st === 'h' && o.st !== 'h') { snd.take(); buzz(15); } if (risky && !(o.st === 'h' && o.lean >= 5)) { snd.wobble(); buzz(40); }
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) aim.center();
  if (w.phase !== o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
  B.toggle('risky', risky && on); B.toggle('messy', w.st === 'm' && on); B.toggle('act', ['b', 's', 'c', 'g'].includes(w.st) && on); $('btn').textContent = on ? VERB[w.st] || 'Hold' : ''; $('btn').hidden = !on; B.toggle('can', !!w.st && on); $('pts').textContent = ['play', 'rest', 'over'].includes(w.phase) ? w.pts.toLocaleString('en-US') : '';
  $('what').textContent = w.phase === 'rest' ? 'Time!' : w.phase === 'over' ? (w.place === 1 ? 'You won!' : w.place === 3 ? 'A tie!' : `${w.crew === 'Cherry' ? 'Lemon' : 'Cherry'} won`) : ['play', 'warm'].includes(w.phase) ? w.crew || '' : '';
  tellAll();
}
setInterval(() => { $('away').hidden = !line || ['hi', 'brief'].includes(page) || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(`-${downs.toString(36)}${pack('z', no, 0, [])}`); });

paint(); watchConnection(net);
