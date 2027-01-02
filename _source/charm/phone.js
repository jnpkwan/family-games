// The phone in Charm: a broom. Where it points is where you fly, and the whole page is one button: zap, or wriggle out of a bubble. The big screen decides what comes of it (rules.js).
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
import { SIDES, R } from './rules.js';
import { cardOf } from './places.js';
import { TEAM, GOLD } from './art.js';
import { PICS } from './pics.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), ms = () => performance.now();
let page = '', line = null, finger = false, no = 0, sent = [], word = null, heardAt = 0, wish = 0, tap = 0, awake = false;
basics({ outside: { title: 'Charm', keep: ['c', 'demo', 'as'], card: 'linear-gradient(#33205A,#7A59B5 55%,#CDB2F0)' }, newest: { version: CHARM_VERSION, ready: () => page === 'hi' } }); keepAwake();

const PAGES = ['hi', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (awake) tellAll(); }

// How they aim: ../pointer/setup.js. The middle doesn't follow the hand here: people fly along the edges all the time. Every countdown sets it again instead.
const setup = makeSetup({ root: $('line'), ink: '#33205A', aim: { lean: Infinity }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); show(); }, silent: () => { if (!family.full()) noSensor('silent'); } }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'charm', paint: 'linear-gradient(#33205A,#5D4292 60%,#7A59B5)', joined: () => ['line', 'play'].includes(page), skip: () => { wish = 9; send(); tellAll(); }, known: () => { if (!line) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
// The card before a round: everybody reads it and taps "I'm ready". wish tells the big screen which round they're ready for.
const card = phoneCard({ ink: '#241548', tint: '#F3ECFC', paint: 'linear-gradient(#33205A,#5D4292 60%,#7A59B5)', sound: () => snd.play('turn'), ready: () => { wish = word ? word.round : 1; snd.play('send'); send(); tellAll(); } });
function brief(w) { if (w.phase !== 'rest' || page !== 'play') { card.hide(); return; } const C = cardOf(w.kind); card.show({ key: `${w.round}.${w.kind}`, small: `Round ${w.round} of 3`, name: C.name, boxes: C.boxes.map(([pic, text]) => ({ pic: PICS[pic](), text })), tells: w.kind ? [] : C.tells.slice(0, 1) }); card.last(w.wait); }
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be your broom yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your broom.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); go('help');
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
function send(t = ms()) { if (!line) return; sentAt = t; line.send(packBroom(wish, tap, how(), no, line.rtt, line.up() ? sent.slice(-4) : sent)); }
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };

/* ---------- the thumb ---------- */
// The whole pad is one button, and a tap counts as the thumb lands. The phone answers right away, whatever the connection does.
const pad = $('pad'), buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); }; let zapAt = -9e9, held = null;
const spot = (e) => { const b = pad.getBoundingClientRect(); say(((e.clientX - b.left) / b.width - .5) * 42, ((e.clientY - b.top) / b.height - .5) * 24, ms()); };
function tapped() {
  tap = nextTap(tap); send(); const w = word, p = w && w.me === 'p'; pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit'); buzz(p ? 18 : 12); if (!w || !['play', 'warm'].includes(w.phase)) return;
  if (p) { snd.tap(.6); return; } if (ms() - zapAt < (R.again - R.early) * 1000) return; zapAt = ms(); snd.zap(true); const c = $('load'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
}
pad.addEventListener('pointerdown', (e) => { e.preventDefault(); snd.start(); if (finger) { held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: ms() }; spot(e); return; } tapped(); });
// With a finger instead of the sensors: sliding flies, a quick touch zaps.
pad.addEventListener('pointermove', (e) => { if (held && held.id === e.pointerId) spot(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, (e) => { if (!held || held.id !== e.pointerId) return; if (n === 'pointerup' && ms() - held.t < 220 && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 16) tapped(); held = null; }));
pad.addEventListener('contextmenu', (e) => e.preventDefault()); makeBack({ pad: $('play'), setup, on: () => page === 'play' && !finger, up: true }); makeTick(pad); // on an iPhone every tap ticks in the hand

/* ---------- what the big screen says ---------- */
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
// What it says in big letters, and on the button. What to do right now is also on the line at the bottom, as in every game (../gameshow/guide.js). There's always one, except where a yellow button says it already.
const says = (w) => (w.me === 'p' ? ['You’re a frog!', w.is & 8 ? 'The giant frog can free you' : w.sick ? 'Friends can free you' : 'A friend nearby frees you', 'TAP!'] : (w.is & 1) ? ['Big zap ready!', 'It gets everybody near you', 'BIG ZAP!'] : w.aim ? [`Zap ${w.aim}!`, w.is & 2 ? 'You’re the captain. Stay safe' : w.is & 4 ? 'You’re hidden, until you zap' : '', 'ZAP!'] : w.is & 2 ? ['You’re the captain!', 'You’re worth 5 points. Stay safe', 'ZAP!'] : w.is & 4 ? ['You’re hidden', 'Nobody can aim at you', 'ZAP!'] : w.sick ? [`Free ${w.sick}!`, 'Stay close until the bubble pops', 'ZAP!'] : ['You’re flying', 'Get near a rival', 'ZAP!']);
function guideFor(w) {
  if (page === 'line') return ['do', 'Hold it like a remote. Point and tap']; if (page !== 'play' || !w) return null;
  if (w.phase === 'rest') return wish !== w.round ? null : ['wait', 'Wait for the others']; if (w.phase === 'count') return ['next', 'Get ready! Point at the number']; if (w.phase === 'over') return ['look', 'Look at the big screen'];
  if (w.is & 8 && w.me !== 'p') return ['do', 'Get away from the giant frog']; return w.me === 'p' ? ['do', `${finger ? 'Touch' : 'Tap'}, tap, tap! Float to a friend`] : (w.is & 1) ? ['do', 'Get close to them, then tap'] : w.aim ? ['do', 'Tap to zap'] : w.sick ? ['do', 'Fly to your friend and stay close'] : ['do', finger ? 'Slide to fly, touch to zap' : 'Point to fly, tap to zap'];
}
function tellAll() { const trying = page === 'play' && !!word && word.phase === 'warm'; family.tell({ practice: trying, skipped: trying && wish === 9, guide: guideFor(word) }); }
awake = true;
function news(w) {
  const o = word || { ...w, phase: '' }; word = w; const game = ['play', 'warm'].includes(w.phase), again = game && o.phase === w.phase;
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play') setup.number();
  if (again && w.me !== o.me) { if (w.me === 'p') { snd.frog(true); flash(TEAM[1 - w.side].c); buzz([60, 40, 120]); } else { snd.play('ding'); flash(GOLD); buzz(40); } } else if (again && w.hits > o.hits) { snd.play('good'); flash('#fff'); buzz([20, 30, 40]); } else if (again && w.frees > o.frees) { snd.play('ding'); flash(GOLD); }
  if (again && (w.is & 1) && !(o.is & 1)) { snd.play('sparkle'); flash(GOLD); } if (again && w.is & 2 && !(o.is & 2)) { snd.play('ding'); flash(GOLD); buzz([30, 30, 30]); } if (again && w.is & 8 && !(o.is & 8)) buzz([80, 60, 80]); if (w.last && !o.last && game) { snd.play('alarm'); buzz(200); }
  if (w.phase !== o.phase && o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'over') snd.play(w.won === w.side ? 'fanfare' : 'good'); } show();
}
function show() {
  const w = word; if (!w || page !== 'play') return; const T = TEAM[w.side] || TEAM[0], B = document.body, game = ['play', 'warm'].includes(w.phase), set = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }; B.style.setProperty('--c', T.c); B.style.setProperty('--d', T.d); set('side', SIDES[w.side]); $('again').hidden = finger || !['warm', 'rest', 'over'].includes(w.phase);
  const [a, b, c] = w.phase === 'over' ? [w.all ? `${SIDES[w.won]} wins it all!` : `${SIDES[w.won]} takes it!`, `You zapped ${w.hits} and freed ${w.frees}`, ''] : w.phase === 'count' ? [finger ? 'Get ready!' : 'Point at the number', '', ''] : says(w); set('what', a); set('sub', w.phase === 'play' && w.last ? (w.last > 1 ? 'A tie! The next zap wins' : 'Every zap is 2 points!') : b); set('hold', c); set('pts', w.phase === 'play' ? `${w.us} to ${w.them}` : '');
  B.dataset.me = game ? (w.me === 'p' ? 'frog' : (w.is & 1) ? 'star' : w.aim ? 'aim' : '') : 'wait'; pad.hidden = !game; brief(w); tellAll();
}
setInterval(() => { $('away').hidden = !line || page === 'hi' || ms() - heardAt < 5000 || ms() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(packBroom(wish, tap, 'z', no, 0, [])); });

watchConnection(net);
