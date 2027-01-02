// The phone in Abyss. It asks for the motion sensors once, lines up with the big screen, and then says where it points and when it's tapped. What that does depends on the job, which is another one every dive.
// The phone of whoever has the air also says how much of it is left, in seconds.
// Somebody whose phone won't share its sensors slides a finger over the glass instead, so nobody is left out.
/* global FATHOM_VERSION */
import { basics } from '../basics/basics.js';
import { net } from '../gameshow/net.js';
import { familyPhone } from '../family/phone.js';
import { phoneCard } from '../family/card.js';
import { keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { makeBack } from '../pointer/back.js';
import { HALF } from '../pointer/fit.js';
import { makeTick } from '../pointer/tick.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { pack, MOST } from '../pointer/wire.js';
import { tellRead, bitPack } from './say.js';
import { makeSound } from './sound.js';
import { LOOK, CREWS, pic } from './jobs.js';
import { SITES, GROUPS } from './sites.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1);
let ready = false, page = '', finger = false, line = null, no = 0, sent = [], word = null, heardAt = 0, wish = 0, taps = 0;
basics({ outside: { title: 'Abyss', keep: ['c', 'demo', 'as'], card: 'linear-gradient(#2FA3BE,#1A6C9C 45%,#123F73)' }, newest: { version: FATHOM_VERSION, ready: () => page === 'hi' } }); keepAwake();
const PAGES = ['hi', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((k) => { $(k).hidden = k !== p; }); document.body.dataset.page = p; if (ready) tellAll(); }

// How they aim: ../pointer/setup.js.
const setup = makeSetup({ root: $('line'), ink: '#123F73', aim: { lean: 150 }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); news(word); }, silent: () => { if (aim.heard) noSensor('stopped'); else if (!family.full()) noSensor('silent'); } }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'fathom', paint: 'linear-gradient(#0A4A68,#1A6C9C 50%,#123F73)', joined: () => ['line', 'play'].includes(page), skip: () => { wish = 9; send(); news(word); }, known: () => { const first = !line; if (first) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
// The card before a dive: everybody reads it and taps "I'm ready". wish tells the big screen: which dive they're ready for, or 9 = they've had enough of the practice.
const card = phoneCard({ ink: '#101F3C', tint: '#EAF4F8', paint: 'linear-gradient(#1A6C9C,#123F73 60%,#0A1B4A)', sound: () => snd.play('turn'), ready: () => { wish = ((word && word.dive) || 0) + 1; snd.play('send'); send(); tellAll(); } });
function brief(w) {
  if (w.phase !== 'rest' || page !== 'play') { card.hide(); return; } const job = LOOK[w.job] ? w.job : ''; if (!job) return; const L = LOOK[job];
  card.show({ key: `${w.dive}${job}`, small: `Dive ${w.dive + 1}`, name: (SITES[w.site] || SITES[0]).name, you: { pic: pic(job).replace('<svg', '<svg class="tool"'), text: `<b>You’re the ${L.name.toLowerCase()}</b>${L.does}. ${L.tap}.` }, tells: [...(SITES[w.site] || SITES[0]).tells, ...(w.dive === GROUPS - 1 ? [[true, 'Everything counts double', 'It’s the last dive.']] : [])], boxes: [] }); card.last(w.wait);
}
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t point yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and you can point with it.</p>' : why === 'stopped' ? '<h1>Your phone went quiet</h1><p>It doesn’t say how it moves any more. Try again, or play with your finger.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied', 'stopped'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; snd.play('step'); news(word); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { if (t === 'who') { heardAt = performance.now(); return; } // it's still looking up who this is
    const w = tellRead(t); if (!w) return; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet, or holds still.
  setInterval(() => { const t = performance.now(); if (document.hidden) return; if (page === 'play' && sent.length && t - saidAt > 400) { const l = sent[sent.length - 1]; say(l.x, l.y, t); } else if (t - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- where it points ---------- */
let listening = false, sentAt = 0, saidAt = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if ((w === 'lost' && page === 'play') || (page === 'help' && aim.ready && alpha !== null)) relock(); if (!['line', 'play'].includes(page) || !setup.live) return; say(aim.x, aim.y, t); }); }
// Where it points now, as a place on the big screen (../pointer/fit.js).
function say(x, y, t) { no++; saidAt = performance.now(); sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(bitPack(pack(how(), no, line.rtt, line.up() ? sent.slice(-4) : sent.slice(-7)), wish, taps)); }
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };
// The finger: the whole glass is the whole big screen.
// A tap anywhere on the glass. With a finger instead of the sensors it's a quick touch that stays where it is.
function tapped() { taps++; send(); snd[{ gun: 'shoot', air: 'bubbles', ink: 'kick' }[word && word.phase === 'play' && (word.mood === 'ink' ? 'ink' : word.job)] || 'swoosh'](); buzz(12); const o = $('torch'); o.classList.remove('hit'); void o.offsetWidth; o.classList.add('hit'); }
const pad = $('play'); let held = false, downAt = null; const touch = (e) => { if (!finger || (e.target.closest && e.target.closest('button'))) return; say((e.clientX / innerWidth - .5) * 42, (e.clientY / innerHeight - .5) * 24, performance.now()); };
pad.addEventListener('contextmenu', (e) => { if (!e.target.closest('button')) e.preventDefault(); }); makeBack({ pad, setup, on: () => page === 'play' && !finger, up: true }); makeTick(pad); // it needs touchstart, so nothing stops that here
pad.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; held = true; downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; if (!finger) tapped(); if (finger) sent = []; touch(e); }); pad.addEventListener('pointerup', (e) => { if (finger && downAt && performance.now() - downAt.t < 220 && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 14) tapped(); downAt = null; }); pad.addEventListener('pointermove', (e) => { if (held) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, () => { held = false; }));

/* ---------- what the big screen says ---------- */
const buzz = (...a) => { if (navigator.vibrate) navigator.vibrate(...a); };
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
// What it says in big letters, by job and by how it's going: what you are, and what that's good for. What to do right now is on the line at the bottom (GUIDE), as in every game.
const SAY = {
  dive: { down: ['You’re the rescuer', 'You set animals free'], help: ['The net is open!', 'Get there and set it free'], tear: ['A little one!', 'You can open this net yourself'], shut: ['A big one!', 'Only the harpoon can cut this net'], up: ['Up for air!', 'Only then does it count'], rock: ['Rocks in the way!', 'They have to break first'], whale: ['The great net!', 'Every cut is worth points'] },
  gun: { aim: ['You’re the harpoon', 'You cut nets, and shoot creatures'], cut: ['Cut the net!', 'Somebody’s stuck in it'], both: ['A big one!', 'It needs a hit from both harpoons'], half: ['You got it!', 'Now the other harpoon has to hit it'], foe: ['Shoot it!', 'It swims over to the other team'], rock: ['Rocks in the way!', 'They have to break first'], whale: ['The great net!', 'Every cut is worth points'] },
  air: { ok: [(w) => `${w.air}`, 'seconds until you all have to swim up'], home: ['Up, now!', 'Only you can see this. Shout it!'] }
}, ALL = { holdd: ['They’re waiting for you!', 'Your team wants to go down'], holdu: ['They’re waiting for you!', 'Your team wants to go up'], home: ['Go up, now!', 'Or this breath counts for nothing'], ice: ['Find the hole!', 'The sun shines down through it'], hurt: ['Ouch!', 'That cost air'], ride: ['Turtle ride!', 'All of you are faster now'], ink: ['Ink!', 'Nobody can see a thing'] }, LEARN = { dive: ['You’re the rescuer', 'Swim into the open net'], gun: ['You’re the harpoon', 'You cut the nets'], air: ['You’re the air diver', 'Keep your team breathing'] }, TURN = { go: null, dip: ['Swim down!', 'Everybody, to the yellow line'], rise: ['Swim up!', 'It counts when all of you are there'], did: ['Well done!', 'Look at the big screen'], look: [(w) => `You’re the ${LOOK[w.job].name.toLowerCase()}`, 'Your turn comes in a moment'] }, EVERY = { safe: ['In the boat!', 'The dive is over'], out: ['Out of air', 'New air in the boat, next try'] }, PLACE = ['', '', 'Dead even!', 'They won this time'];
// The line at the bottom: [kind, words], as in ../gameshow/guide.js. There's always one, except where a button says it already.
const UP = ['look', 'Look at the big screen'], GUIDE = {
  dive: { down: ['do', 'Point where you want to swim'], help: ['do', 'Swim into the open net'], tear: ['do', 'Swim to the net. Tap, tap!'], shut: ['look', 'Call the harpoon over'], up: ['do', 'Point up to breathe, or free one more'], rock: ['do', 'Tap, tap, tap! Ram the rocks'], whale: ['do', 'Swim to the great net. Tap, tap!'] },
  gun: { aim: ['do', 'Point at creatures and tap'], cut: ['do', 'Point at the net and tap'], both: ['do', 'Both of you: point at it and tap'], half: ['look', 'Call the other harpoon over'], foe: ['do', 'Point at the creature and tap'], rock: ['do', 'Point at the rocks. Tap, tap, tap!'], whale: ['do', 'Point at the great net. Tap, tap!'] },
  air: { ok: ['do', 'Point at white bubbles and tap'], home: ['do', 'Shout: everybody, swim up!'] },
  all: { holdd: ['do', 'Point down and go with them'], holdu: ['do', 'Point up and go with them'], home: ['do', 'Point up! All of you!'], ice: ['do', 'Point at the hole in the ice'], hurt: ['do', 'Point away from it'], ride: ['do', 'Point where you all want to go'], ink: ['do', 'Tap, tap, tap! All of you'], dip: ['do', 'Point down to swim'], rise: ['do', 'Point up to swim'] }
}, TRY = { dive: ['do', 'Swim into the open net'], gun: ['do', 'Point at the net and tap'], air: ['do', 'Point at white bubbles and tap'] };
function guideFor(w) {
  if (page === 'line') return ['do', 'Hold it like a remote. Point and tap']; if (page !== 'play') return null; const job = LOOK[w.job] ? w.job : '';
  if (w.phase === 'rest') return job && wish !== (w.dive + 1) % 9 ? null : ['wait', 'Wait for the others']; if (w.phase === 'count') return ['next', 'Get ready! Point at the number'];
  if (w.phase !== 'play') return w.phase === 'warm' ? ['do', 'Try it: point and tap'] : UP; if (!job) return ['look', 'Watch the big screen. You’re in the next one'];
  return w.mood === 'go' ? TRY[job] : (w.mood === 'home' && GUIDE[job].home) || GUIDE.all[w.mood] || GUIDE[job][w.mood] || UP;
}
const tellAll = () => { const trying = page === 'play' && !!word && word.phase === 'play' && (word.mood in TURN); family.tell({ practice: trying, skipped: trying && wish === 9, guide: word || page === 'line' ? guideFor(word || {}) : null }); };
ready = true; let shown = '';
function news(w) {
  if (!w) return; const o = word || w; word = w; const C = CREWS[w.team] || CREWS[0], job = LOOK[w.job] ? w.job : '', play = w.phase === 'play', show = job && ['play', 'rest', 'count'].includes(w.phase), b = document.body, get = (v) => (typeof v === 'function' ? v(w) : v), set = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
  aim.rest = play && w.lane ? (w.lane / 50 - 1) * HALF : 0; // people look at their own crew's part of the screen, not at the middle of it
  b.style.setProperty('--c', C.color); b.style.setProperty('--air', Math.min(1, w.air / 25)); b.style.setProperty('--deep', play ? Math.min(1, w.deep / 90) : 0); b.dataset.dive = play && !EVERY[w.mood] ? 1 : 0; b.dataset.job = show ? job : ''; b.dataset.mood = play ? w.mood : '';
  const T = play ? (!job ? ['You’re in the next dive', 'Cheer for your team'] : EVERY[w.mood] || TURN[w.mood] || (w.mood === 'home' && SAY[job].home) || ALL[w.mood] || (w.mood === 'go' && LEARN[job]) || SAY[job][w.mood] || SAY[job][Object.keys(SAY[job])[0]]) : w.phase === 'count' ? ['Point at the number', job ? `You’re the ${LOOK[job].name.toLowerCase()}` : ''] : w.phase === 'rest' ? (job ? [`You’re the ${LOOK[job].name.toLowerCase()}`, `${LOOK[job].does}. ${LOOK[job].tap}`] : [`Dive ${w.dive + 1} is next`, '']) : w.phase === 'up' ? ['Back in the boat', `${w.pts.toLocaleString('en')} points so far`] : w.phase === 'over' ? [w.place === 1 ? `${C.name} wins it all!` : PLACE[w.place] || 'Good diving!', `${w.pts.toLocaleString('en')} points`] : ['Swim around!', 'Point and tap to try it'];
  set('what', get(T[0])); set('sub', get(T[1])); set('crew', C.name); const k = show ? job : 'dive'; if (k !== shown) { shown = k; $('torch').innerHTML = pic(k); if (show) flash(C.color); }
  if (w.mood !== o.mood && play) { if (['hurt', 'ink'].includes(w.mood)) { snd.lose(); flash('#F48BE0'); buzz([60, 40, 120]); } if (['ride', 'did'].includes(w.mood)) snd.play('sparkle'); if (['go', 'rise', 'dip', 'holdd', 'holdu'].includes(w.mood)) { flash(C.color); buzz(60); } if (w.mood === 'home') { snd.heart(); flash('#FFC93C'); buzz([80, 80, 80]); } if (w.mood === 'out') snd.gasp(); if (w.mood === 'safe') { snd.home(200); flash('#fff'); } }
  brief(w); tellAll();
  if (w.team !== o.team) flash(C.color);
  // Everybody points at the number while it counts down, so each dive starts lined up. Only for a phone that's held still and really points there: one on a lap, or on its own diver already, stays as it was.
  if (o.phase === 'count' && play && !finger && page === 'play') setup.number();
  if (w.phase !== o.phase) { if (play) snd.splash(); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
}
setInterval(() => { $('away').hidden = !line || page === 'hi' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(bitPack(pack('z', no, 0, []), wish, taps)); });

watchConnection(net);
