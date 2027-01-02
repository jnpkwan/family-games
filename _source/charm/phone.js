// The phone in Conjure: a broom that draws. Where it points is where its tip is, and the whole page is one button: thumb down to follow a line, a tap to catch a star and to throw it. The big screen decides what comes of it (rules.js).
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
import { packBroom, tellRead, nextTap } from './wire.js';
import { SIDES } from './rules.js';
import { TEAM, GOLD } from './art.js';
import { cardOf } from './pics.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), ms = () => performance.now();
let page = '', line = null, finger = false, no = 0, sent = [], word = null, heardAt = 0, wish = 0, tap = 0, down = false, awake = false;
basics({ outside: { title: 'Conjure', keep: ['c', 'demo', 'as'], card: 'linear-gradient(#33205A,#7A59B5 55%,#CDB2F0)' }, newest: { version: CHARM_VERSION, ready: () => page === 'hi' } }); keepAwake();

const PAGES = ['hi', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (awake) tellAll(); }

// How they aim: ../pointer/setup.js. The middle doesn't follow the hand here: the lines are all over the screen. Every countdown sets it again instead.
const setup = makeSetup({ root: $('line'), ink: '#33205A', aim: { lean: Infinity }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); show(); }, silent: () => { if (aim.heard) noSensor('stopped'); else if (!family.full()) noSensor('silent'); } }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'charm', paint: 'linear-gradient(#33205A,#5D4292 60%,#7A59B5)', joined: () => ['line', 'play'].includes(page), skip: () => { wish = 9; send(); tellAll(); }, known: () => { if (!line) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
// The card before a round: everybody reads it and taps "I'm ready". wish tells the big screen which round they're ready for.
const card = phoneCard({ ink: '#241548', tint: '#F3ECFC', paint: 'linear-gradient(#33205A,#5D4292 60%,#7A59B5)', sound: () => snd.play('turn'), ready: () => { wish = word ? word.round : 1; snd.play('send'); send(); tellAll(); } });
function brief(w) { if (w.phase !== 'rest' || page !== 'play') { card.hide(); return; } const C = cardOf(w.kind, w.round === 1); card.show({ key: `${w.round}.${w.kind}`, small: `Round ${w.round} of 3`, name: C.name, boxes: C.boxes, tells: C.tells.slice(0, 1) }); card.last(w.wait); }
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be your broom yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your broom.</p>' : why === 'stopped' ? '<h1>Your phone went quiet</h1><p>It doesn’t say how it moves any more. Try again, or play with your finger.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied', 'stopped'].includes(why); go('help');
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
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
function send(t = ms()) { if (!line) return; sentAt = t; line.send(packBroom(wish, down, tap, how(), no, line.rtt, line.up() ? sent.slice(-4) : sent)); }
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };

/* ---------- the thumb ---------- */
// The whole pad is one button, and it counts as the thumb lands. The phone answers right away, whatever the connection does. thumb = the finger that's on it.
const pad = $('pad'), buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); }; let thumb = null;
const spot = (e) => { const b = pad.getBoundingClientRect(); say(((e.clientX - b.left) / b.width - .5) * 42, ((e.clientY - b.top) / b.height - .5) * 24, ms()); };
function tapped() { tap = nextTap(tap); pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); buzz(12); const w = word; if (w && ['play', 'warm'].includes(w.phase) && w.me === 's') snd.throw(true); }
pad.addEventListener('pointerdown', (e) => { e.preventDefault(); snd.start(); thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, t: ms() }; down = true; if (finger) spot(e); else tapped(); send(); pad.classList.add('down'); });
// With a finger instead of the sensors: sliding draws, a quick touch is a tap.
pad.addEventListener('pointermove', (e) => { if (finger && thumb && thumb.id === e.pointerId) spot(e); });
function lift(e) { if (!thumb || (e && thumb.id !== e.pointerId)) return; if (finger && e && e.type === 'pointerup' && ms() - thumb.t < 220 && Math.hypot(e.clientX - thumb.x, e.clientY - thumb.y) < 16) tapped(); thumb = null; down = false; send(); pad.classList.remove('down'); }
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, lift)); addEventListener('blur', () => lift());
pad.addEventListener('contextmenu', (e) => e.preventDefault()); makeBack({ pad: $('play'), setup, on: () => page === 'play' && !finger, up: true }); makeTick(pad); // on an iPhone every tap ticks in the hand

/* ---------- what the big screen says ---------- */
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
// What it says in big letters, and on the button. What to do right now is also on the line at the bottom, as in every game (../gameshow/guide.js). There's always one, except where a yellow button says it already.
// What they can do now comes from the big screen, as one letter (state in rules.js).
const mate = (w) => w.friend || 'a friend', SAYS = {
  s: () => ['You have a star!', 'Point at their drawing', 'THROW!'], c: () => ['A falling star!', 'Catch it', 'TAP!'], b: () => ['A star is coming!', 'Burst it before it lands', 'TAP!'],
  h: () => ['Hold on!', 'Call a friend to the golden ring', 'HOLD'], t: (w) => (w.friend ? [`With ${w.friend}!`, 'Meet in the middle', 'HOLD'] : ['Follow the line', 'Keep your thumb down', 'HOLD']),
  n: (w) => [w.friend ? `Help ${w.friend}!` : 'You’re at the star', 'Put your thumb down and follow the line', 'HOLD'], g: (w) => [`Help ${mate(w)}!`, 'Point at the ring on the golden line', ''], f: () => ['Find your star', 'Follow the dots to the white ring', '']
}, says = (w) => (SAYS[w.me] || SAYS.f)(w);
const DO = { s: 'Point at their side, then tap', c: 'Tap to catch the star', b: 'Tap to burst the star', h: 'Thumb down, and call a friend', t: 'Thumb down, and follow the dots', n: 'Put your thumb down', g: 'Go to the golden ring', f: 'Point at the white ring' };
function guideFor(w) {
  if (page === 'line') return ['do', 'Hold it like a remote. Point and tap']; if (page !== 'play' || !w) return null;
  if (w.phase === 'rest') return wish !== w.round ? null : ['wait', 'Wait for the others']; if (w.phase === 'count') return ['next', 'Get ready! Point at the number']; if (w.phase === 'over') return ['look', 'Look at the big screen'];
  return ['do', finger && w.me === 'f' ? 'Slide to the white ring' : DO[w.me] || DO.f];
}
function tellAll() { const trying = page === 'play' && !!word && word.phase === 'warm'; family.tell({ practice: trying, skipped: trying && wish === 9, guide: guideFor(word) }); }
awake = true; let brokeAt = -9e9;
function news(w) {
  const o = word || { ...w, phase: '' }; word = w; const game = ['play', 'warm'].includes(w.phase), again = game && o.phase === w.phase;
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play') setup.number();
  if (again && w.lines > o.lines) { snd.line(w.lines, w.friend || o.friend, true); flash(o.friend ? GOLD : '#fff'); buzz([20, 30, 40]); } else if (again && w.caught > o.caught) { snd.play('ding'); flash(GOLD); buzz(40); }
  if (again && w.me !== o.me) { if (w.me === 'c' || w.me === 'b') buzz(25); if (w.me === 't' && o.me !== 'h') snd.grip(); if (w.me === 'g') { snd.play('ding'); buzz([30, 30, 30]); } }
  if (again && w.broke !== o.broke) { snd.crash(1); flash(TEAM[1 - w.side].c); buzz([60, 40, 120]); brokeAt = ms(); setTimeout(show, 1700); } if (w.last && !o.last && game) { snd.play('alarm'); buzz(200); }
  if (w.phase !== o.phase && o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'over') snd.play(w.won === w.side ? 'fanfare' : 'good'); } show();
}
function show() {
  const w = word; if (!w || page !== 'play') return; const T = TEAM[w.side] || TEAM[0], B = document.body, game = ['play', 'warm'].includes(w.phase), set = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }; B.style.setProperty('--c', T.c); B.style.setProperty('--d', T.d); set('side', SIDES[w.side]); $('again').hidden = finger || !['warm', 'rest', 'over'].includes(w.phase);
  const won = SIDES[w.won], [a, b, c] = w.phase === 'over' ? [w.all ? `${won} wins it all!` : `${won} takes it!`, `You traced ${w.lines} ${w.lines === 1 ? 'line' : 'lines'} and caught ${w.caught} ${w.caught === 1 ? 'star' : 'stars'}`, ''] : w.phase === 'count' ? [finger ? 'Get ready!' : 'Point at the number', '', ''] : says(w); const hurt = game && ms() - brokeAt < 1600;
  set('what', hurt ? 'They broke your lines!' : a); set('sub', hurt ? 'Trace them again' : b); set('hold', c); set('pts', w.phase === 'play' && w.last ? 'Nearly sunrise!' : ''); B.dataset.me = game ? w.me : 'wait'; pad.hidden = !game; if (!game && down) lift(); brief(w); tellAll();
}
setInterval(() => { $('away').hidden = !line || page === 'hi' || ms() - heardAt < 5000 || ms() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(packBroom(wish, false, tap, 'z', no, 0, [])); });

watchConnection(net);
