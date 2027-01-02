// The phone in Conjure: a wand. On top it shows the spell its owner has to yell, and under that is one big button: hold it, draw in the air, let go. The phone knows what was drawn (spells.js), and the big screen decides what comes of it (rules.js).
// It sits in a frame on the family's page, which has the line on top and the guide at the bottom (../family/phone.js).
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global CHARM_VERSION */
import { basics } from '../basics/basics.js';
import { net } from '../gameshow/net.js';
import { familyPhone } from '../family/phone.js';
import { phoneCard } from '../family/card.js';
import { keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { MOST } from '../pointer/wire.js';
import { makeBack } from '../pointer/back.js';
import { makeTick } from '../pointer/tick.js';
import { packWand, tellRead, nextCast } from './wire.js';
import { SPELLS, read, best } from './spells.js';
import { SIDES, R } from './rules.js';
import { TEAM, GOLD, trail } from './art.js';
import { cardOf } from './pics.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), ms = () => performance.now();
let page = '', line = null, finger = false, no = 0, sent = [], word = null, heardAt = 0, wish = 0, cast = 0, guess = [], awake = false;
basics({ outside: { title: 'Conjure', keep: ['c', 'demo', 'as'], card: 'linear-gradient(#33205A,#7A59B5 55%,#CDB2F0)' }, newest: { version: CHARM_VERSION, ready: () => page === 'hi' } }); keepAwake();

const PAGES = ['hi', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (awake) tellAll(); }

// How they aim: ../pointer/setup.js. The middle doesn't follow the hand here, or a drawing would bend. Every countdown sets it again instead.
const setup = makeSetup({ root: $('line'), ink: '#33205A', aim: { lean: Infinity }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); show(); }, silent: () => { if (aim.heard) noSensor('stopped'); else if (!family.full()) noSensor('silent'); } }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'charm', paint: 'linear-gradient(#33205A,#5D4292 60%,#7A59B5)', joined: () => ['line', 'play'].includes(page), skip: () => { wish = 9; send(); tellAll(); }, known: () => { if (!line) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
// The card before a round: everybody reads it and taps "I'm ready". wish tells the big screen which round they're ready for.
const card = phoneCard({ ink: '#241548', tint: '#F3ECFC', paint: 'linear-gradient(#33205A,#5D4292 60%,#7A59B5)', sound: () => snd.play('turn'), ready: () => { wish = word ? word.round : 1; snd.play('send'); send(); tellAll(); } });
function brief(w) { if (w.phase !== 'rest' || page !== 'play') { card.hide(); return; } const C = cardOf(w.round); card.show({ key: `${w.round}`, small: `Round ${w.round} of 3`, name: C.name, boxes: C.boxes, tells: C.tells.slice(0, 1) }); card.last(w.wait); }
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be your wand yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your wand.</p>' : why === 'stopped' ? '<h1>Your phone went quiet</h1><p>It doesn’t say how it moves any more. Try again, or play with your finger.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied', 'stopped'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); document.body.classList.add('touch'); snd.play('step'); show(); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; heardAt = ms(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && ms() - sentAt > 200) send(); }, 200);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = ms(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- where it points ---------- */
let listening = false, sentAt = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (!['line', 'play'].includes(page) || !setup.live) return; say(aim.x, aim.y, t); }); }
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); if (pen) { const o = stroke[stroke.length - 1]; stroke.push([x, y, t]); if (o && inking()) snd.draw(Math.hypot(x - o[0], y - o[1]) / Math.max(1, t - o[2]) * 8); if (stroke.length > 1200 || t - stroke[0][2] > 9000) letGo(); } send(t); }
function send(t = ms()) { if (!line) return; sentAt = t; line.send(packWand(wish, inking() || ms() < hereTill, cast, guess, how(), no, line.rtt, line.up() ? sent.slice(-4) : sent)); }
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };

/* ---------- the thumb ---------- */
// Thumb down, draw in the air, thumb up. The phone works out what it was, because it has every place the hand went, whatever the connection does.
const SHORT = 180, pad = $('pad'), ink = $('ink'), x2 = ink.getContext('2d'), buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); }; let pen = false, thumb = null, downAt = 0, stroke = [], inkAt = 0, mine = 0, coldTill = 0, row = 0, hereTill = 0; // mine = the number of the drawing we wait to hear about
const inking = () => pen && ms() - downAt > 70;
const spot = (e) => { const b = pad.getBoundingClientRect(), k = 42 / innerWidth; say((e.clientX - b.left - b.width / 2) * k, (e.clientY - b.top - b.height / 2) * k, ms()); };
pad.addEventListener('pointerdown', (e) => { e.preventDefault(); if (thumb !== null) return; snd.start(); if (ms() < coldTill) { buzz(40); return; } thumb = e.pointerId; try { pad.setPointerCapture(thumb); } catch { /* gone already */ } pen = true; downAt = ms(); stroke = []; if (finger) { sent = []; spot(e); } buzz(10); pad.classList.add('down'); tip(''); if (word && word.wait) hereTill = ms() + 700; inkAt = ms(); requestAnimationFrame(paint); send(); });
pad.addEventListener('pointermove', (e) => { if (finger && pen && thumb === e.pointerId) spot(e); });
function lift(e) { if (thumb === null || (e && e.pointerId !== undefined && e.pointerId !== thumb)) return; thumb = null; letGo(); }
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, lift)); addEventListener('blur', () => lift());
// Safari's loupe and its menu, which come when a thumb stays down.
['touchstart', 'contextmenu'].forEach((n) => pad.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
function letGo(drop) {
  if (!pen) return; const long = ms() - downAt; pen = false; inkAt = ms(); pad.classList.remove('down'); if (drop) { stroke = []; send(); return; }
  if (long < SHORT) { stroke = []; tip('Keep your thumb down while you draw'); send(); return; }
  // A thumb tips the phone when it lands and when it leaves.
  let L = stroke; if (!finger && L.length > 14) { const a = L[0][2] + 50, b = L[L.length - 1][2] - 45; L = L.filter((p) => p[2] >= a && p[2] <= b); } const S = read(L); stroke = L;
  if (!S) { tip('Draw bigger, with your whole arm'); snd.poof(); send(); return; } guess = best(S); cast = nextCast(cast); mine = cast; send();
}
function paint() {
  const t = ms(), k = Math.min(3, devicePixelRatio || 1), w = Math.round(pad.clientWidth * k), h = Math.round(pad.clientHeight * k); if (w && (ink.width !== w || ink.height !== h)) { ink.width = w; ink.height = h; } x2.clearRect(0, 0, ink.width, ink.height);
  if (stroke.length > 1) { const X = stroke.map((p) => p[0]), Y = stroke.map((p) => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), z = Math.min(w * .78 / Math.max(14, b - a), h * .74 / Math.max(10, d - c)), fade = pen ? 1 : Math.max(0, 1 - (t - inkAt) / 800); if (fade > 0) trail(x2, stroke.map((p) => [w / 2 + (p[0] - (a + b) / 2) * z, h / 2 + (p[1] - (c + d) / 2) * z]), w * .014, GOLD, fade); }
  if (pen || t - inkAt < 850) requestAnimationFrame(paint);
}
makeBack({ pad: $('play'), setup, on: () => page === 'play' && !finger, up: true }); makeTick(pad); // on an iPhone every touch ticks in the hand

/* ---------- what the big screen says ---------- */
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
// What came of something, for a moment, where the spell's name is not: in the line above the button.
let tipT = 0; function tip(t, gold) { const e = $('tip'); e.textContent = t; e.className = gold ? 'gold' : ''; clearTimeout(tipT); if (t) tipT = setTimeout(() => tip(''), 2200); }
const aOr = (k) => `${/^[AEIOU]/.test(SPELLS[k].name) ? 'an' : 'a'} ${SPELLS[k].name.toLowerCase()}`, shape = (k) => `<svg viewBox="-1.5 -1.45 3 2.9" aria-hidden="true"><path d="M${SPELLS[k].line.map((p) => p.map((v) => +v.toFixed(3)).join(' ')).join('L')}"/></svg>`;
// What to do right now is also on the line at the bottom, as in every game (../gameshow/guide.js). There's always one, except where a yellow button says it already.
function guideFor(w) {
  if (page === 'line') return ['do', 'Hold it like a remote. Point and tap']; if (page !== 'play' || !w) return null;
  if (w.phase === 'rest') return wish !== w.round ? null : ['wait', 'Wait for the others']; if (w.phase === 'count') return ['next', 'Get ready! Point at the number']; if (w.phase === 'over') return ['look', 'Look at the big screen'];
  return w.wait ? null : ['do', w.dare > 199 ? (w.dare > 299 ? 'Your spell jumped! Look again' : 'Cheer your side on!') : w.dare ? 'Draw it, quick!' : !w.ask ? 'Listen, and draw theirs' : w.round > 2 ? 'Describe yours. Draw theirs' : 'Yell yours. Draw theirs'];
}
function tellAll() { const trying = page === 'play' && !!word && word.phase === 'warm'; family.tell({ practice: trying, skipped: trying && wish === 9, guide: guideFor(word) }); }
awake = true; let doneAt = -9e9, doneSays = ''; // for a moment the card says who cast their spell
const SAID = { hit: (k) => [`You cast ${aOr(k)}!`, true], double: (k, w) => [`${w.who || 'Somebody'} beat you to it! Yours helps, too`, true], after: (k, w) => [`${w.who || 'Somebody'} beat you to it!`], late: () => ['Just too late! Listen for the next one'], dare: () => ['You won the dare!', true], moon: () => ['Your moon is up!', true], again: () => ['One moon each!'], own: () => ['That’s yours. Yell it, and draw theirs'], nobody: (k) => [`${aOr(k).replace(/^a/, 'A')}? Nobody asked for that`], cold: () => ['Your wand is still cold'], poof: () => ['Poof! Once more, and bigger'] };
// Guessing costs time: after something nobody asked for, the wand is cold for a moment (the same seconds as in rules.js), and the button says so.
let coldT = 0; function freeze() { const s = R.cold[Math.min(row++, R.cold.length - 1)]; coldTill = ms() + s * 1000; pad.style.setProperty('--for', `${s}s`); pad.classList.remove('cold'); void pad.offsetWidth; pad.classList.add('cold'); $('hold').innerHTML = 'Cold wand!<br><small>Listen first</small>'; clearTimeout(coldT); coldT = setTimeout(thaw, s * 1000); }
function thaw() { clearTimeout(coldT); coldTill = 0; pad.classList.remove('cold'); $('hold').innerHTML = HOLD; }
const HOLD = $('hold').innerHTML;
function news(w) {
  const o = word || { ...w, phase: '' }; word = w; const game = ['play', 'warm'].includes(w.phase), again = game && o.phase === w.phase;
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play') setup.number();
  if (mine && w.no === mine) { mine = 0; const f = SAID[w.how]; if (f && game) { const [t, good] = f(Math.max(0, w.what - 1), w); tip(t, good); if (w.how === 'nobody' && !w.dare) freeze(); else if (!['poof', 'own', 'cold', 'nobody'].includes(w.how)) row = 0; if (good) { snd.cast(true, w.how === 'dare'); flash('#FFC93C'); buzz([20, 30, 60]); } else if (w.how === 'after' || w.how === 'late') snd.play('good'); else { snd.poof(); buzz(60); } } }
  if (again && w.helped > o.helped) { doneAt = ms(); doneSays = `${w.who || 'Somebody'} cast it!`; snd.play('ding'); flash('#fff'); buzz([30, 30, 30]); setTimeout(show, 1000); }
  else if (again && w.missed > o.missed) { doneAt = ms(); doneSays = 'Too late!'; snd.stomp(); flash('#D42A1E'); buzz([80, 40, 160]); setTimeout(show, 1000); }
  else if (again && w.ask && w.ask !== o.ask) { snd.ask(); buzz(25); } if (again && w.dare && w.dare !== o.dare && w.dare !== 200) { if (w.dare === 300) snd.sneeze(); else if (w.dare === 100) snd.howl(); else snd.roar(); buzz([100, 50, 100]); } if (again && w.ask && !w.dare && w.left === 4 && o.left === 5) { snd.play('tick'); buzz(40); }
  if (w.phase !== o.phase) { row = 0; thaw(); } if (w.phase !== o.phase && o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'over') snd.play(w.won === w.side ? 'fanfare' : 'good'); } show();
}
const MOON = SPELLS.findIndex((q) => q.id === 'moon'); let bookWas = '';
function show() {
  const w = word; if (!w || page !== 'play') return; const T = TEAM[w.side] || TEAM[0], B = document.body, game = ['play', 'warm'].includes(w.phase), set = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }; B.style.setProperty('--c', T.c); B.style.setProperty('--d', T.d); set('side', SIDES[w.side]); $('again').hidden = finger || !['warm', 'rest', 'over'].includes(w.phase);
  const won = SIDES[w.won], just = game && !w.dare && ms() - doneAt < 950, gone = game && !!w.wait, full = game && w.dare > 99, k = gone || w.dare > 199 ? -1 : full ? MOON : game && !just ? (w.dare || w.ask) - 1 : -1, quiet = w.round > 2 && w.phase === 'play';
  const [a, b] = w.phase === 'over' ? [w.all ? `${won} wins it all!` : `${won} takes it!`, `You cast ${w.casts} ${w.casts === 1 ? 'spell' : 'spells'}, and ${w.helped} of yours got through`] : w.phase === 'count' ? [finger ? 'Get ready!' : 'Point at the number', ''] : gone ? ['Still there?', 'Tap the big button, and you’re back'] : w.dare === 300 ? ['Achoo!', 'The dragon sneezed, and your spell jumped to somebody else'] : w.dare === 200 ? ['Your moon is up!', 'Now yell at the others'] : full ? ['Draw a moon!', 'Everybody, all at once'] : just ? [doneSays, ''] : k < 0 ? ['Listen!', 'Draw what your side yells'] : w.dare ? [quiet ? 'Draw this!' : `Draw ${aOr(k)}!`, SPELLS[k].how] : quiet ? ['It has no name!', 'Tell them what it looks like'] : [`${SPELLS[k].name}!`, SPELLS[k].how];
  set('small', !game || just || k < 0 ? '' : full ? 'Full moon' : w.dare ? 'The dragon dares you' : quiet ? 'Describe this' : 'Yell this'); set('what', a); set('sub', b); const key = `${k}`; if (key !== bookWas) { bookWas = key; $('shape').innerHTML = k < 0 ? '' : shape(k); const e = $('yell'); e.classList.remove('new'); void e.offsetWidth; if (k >= 0) e.classList.add('new'); }
  const left = k >= 0 && !w.dare && w.left < 99, all = R.fuse[Math.min(3, w.round || 1) - 1]; $('fuse').hidden = !left; if (left) { $('fuse').firstElementChild.style.width = `${Math.min(100, w.left / all * 100)}%`; } B.classList.toggle('hurry', left && w.left <= 4); B.dataset.me = !game ? 'wait' : gone || w.dare > 199 ? 'news' : w.dare ? 'dare' : just ? 'just' : k < 0 ? 'hear' : 'yell'; pad.hidden = !game; if (!game && pen) { thumb = null; letGo(true); } brief(w); tellAll();
}
setInterval(() => { $('away').hidden = !line || page === 'hi' || ms() - heardAt < 5000 || ms() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(packWand(wish, false, cast, guess, 'z', no, 0, [])); });

watchConnection(net);
