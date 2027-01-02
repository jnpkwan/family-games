// The phone in Flinch: your tweezers. It asks for the motion sensors once, lines up with the big screen, and then only says where it points (aim.js, wire.js), whether a thumb is down, and how often it went down.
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
import { TEAM, bolt, risk, tool, tray } from './art.js';
import { JOBS, ORDER, NUMBER, WORD, about, pic } from './jobs.js';
import * as pat from './patients.js';
import { thing, ready as thingsReady } from './things.js';
import { ROUNDS } from './rounds.js';
import { makeTick } from '../pointer/tick.js';
import { makeBack } from '../pointer/back.js';
import { makeSound } from './sound.js';
import { lesson, scene, KINDS, isPlain } from './brief.js';
import { SIDES } from './rules.js';
import { bobs, tag, watchFaces } from '../gameshow/faces.js';
import { guideHTML } from '../gameshow/guide.js';
import { urge, urgent } from '../gameshow/urge.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1);
// Less smoothing than the other pointer games: a steady hand has to show. And the middle doesn't follow by itself, or a hand held still at the side would creep. Every round lines up again instead.
let page = '', finger = false, line = null, no = 0, sent = [], word = { phase: 'warm', pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '', st: '', lean: 0, kind: -1, crew: '', final: false, no: 0, wait: '', id: '', on: '', me: false }, yes = false, enough = false, ready = false, heardAt = 0, grip = false;
basics({ outside: { title: 'Flinch', keep: ['c', 'demo', 'as'], card: 'linear-gradient(#1B3247,#4E7896 55%,#B7D5E6)' }, newest: { version: POISE_VERSION, ready: () => page === 'hi' } }); keepAwake();

const PAGES = ['hi', 'line', 'brief', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (ready) tellAll(); }
// What's in your hand, or what a tap would do: drawn with the same things and patients as on the big screen.
const art = $('art'), ax = art.getContext('2d'); let tapped = -9, lean = 0; const roundOf = (w) => ROUNDS.find((r) => r.id === w.id) || ROUNDS[0];
function draw(ms) {
  requestAnimationFrame(draw); if (page !== 'play') return; const w = art.clientWidth, h = art.clientHeight, K = Math.min(2, devicePixelRatio || 1), t = ms / 1000; if (!w || !h) return; if (art.width !== Math.round(w * K) || art.height !== Math.round(h * K)) { art.width = Math.round(w * K); art.height = Math.round(h * K); } lean += (word.lean / 9 - lean) * .25;
  ax.setTransform(K, 0, 0, K, 0, 0); ax.clearRect(0, 0, w, h); ax.globalAlpha = 1; if (!['play', 'warm'].includes(word.phase)) { const over = word.phase === 'over', H = Math.min(h * .9, w * .9); bobs.draw(ax, me, w / 2, h * .97, H, { t, pose: over ? (word.place === 2 ? 'wave' : 'cheer') : 'wave', shirt: word.color }); return; } // between the rounds it's you, in your crew's colors
  const s = word.st, kind = KINDS[word.kind] || 'duck', long = ['sword', 'flute', 'umbrella'].includes(kind), u = Math.min(w, h) * .5, pop = Math.exp(-(t - tapped) * 9), wait = .5 + .5 * Math.sin(t * 5), head = (o, turn = 0) => { ax.rotate(turn); pat.head(ax, u * .62, { who: roundOf(word).who, t, ...o }); }; ax.translate(w / 2, h * .5); const z = 1 + pop * .1; ax.scale(z, z);
  if (s === 'z') { ax.translate(Math.sin(t * 60) * 3, 0); bolt(ax, 0, 0, u * 1.5, Math.sin(t * 14) * .12); } else if (['h', 'w', 'x', 'f', 'g', 'v', 's', 'e'].includes(s)) { if (s === 'e') { ax.fillStyle = `rgba(255,225,77,${.35 + .25 * wait})`; ax.beginPath(); ax.arc(0, 0, u * .95, 0, 7); ax.fill(); } risk(ax, 0, 0, u * .84, 'hgs'.includes(s) ? lean : 0, '#fff'); if (s === 'w') ax.globalAlpha = .5 + .5 * wait; if (s !== 'f') ax.translate(Math.sin(t * 40) * lean * 4, s === 'x' ? -wait * 14 : 0); thing(ax, kind, 0, 0, u * (long ? .66 : 1.05), long ? -.6 : 0, 360); } else if (s === 't' || s === 'k' || s === 'b') thing(ax, kind, 0, -wait * u * .07, u * (long ? .66 : 1.05), long ? -.6 : 0, 360); else if (s === 'a') thing(ax, 'tart', 0, -wait * u * .12, u * 1.15, Math.sin(t * 9) * .25, 360); else if (['i', 'j', 'y'].includes(s)) { if (s !== 'j') { ax.fillStyle = `rgba(255,225,77,${.3 + .15 * wait})`; ax.beginPath(); ax.arc(-u * .3, -u * .3, u * .62, 0, 7); ax.fill(); } if (s === 'y') ax.rotate(Math.sin(t * 30) * .05); tool(ax, 'lamp', -u * .36, -u * .36, .8, u * 1.1, word.color || TEAM[0].c, true); } else if (s === 'q') head({ face: 'laugh' }, Math.sin(t * 24) * .05); else if (s === 'c') head({ face: pop > .15 ? 'well' : 'laugh' }); else if (s === 'l') head({ face: 'laugh' }, Math.sin(t * 17) * .09); else if (word.job === 'joke') { ax.globalAlpha = s === 'n' ? .45 : 1; tray(ax, 0, 0, u * 9, null, s === 'n' ? [] : ['duck', 'bell', 'teacup'], -1, (k, X, Y, z, r) => thing(ax, k, X, Y, z, r, 360)); } else { ax.globalAlpha = .3; thing(ax, 'duck', 0, 0, u, 0, 360); }
}
requestAnimationFrame(draw);
let painted = ''; function paint() { const c = word.color || '#4E7896'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); document.body.classList.toggle('lemon', c === '#FFCF3F'); } }

// How they aim: ../pointer/setup.js.
const setup = makeSetup({ root: $('line'), ink: '#1B3247', aim: { hz: 6, lean: Infinity, lead: 20 }, sound: (k) => snd.play(k), fresh: () => { sent = []; }, done: () => { go('play'); }, silent: () => { if (aim.heard) noSensor('stopped'); else if (!family.full()) noSensor('silent'); } }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'brief', 'play'].includes(page) ? setup.how : 'z');

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'poise', paint: 'linear-gradient(#1B3247,#345972 60%,#4E7896)', joined: () => ['line', 'brief', 'play'].includes(page), skip: () => { enough = true; send(); tellAll(); }, known: (p) => { const first = !line; tag({ [me]: p }); if (first) watchFaces(net); $('hello').textContent = `Hi ${p.name}!`; if (first) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  quiet = why === 'silent';
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t point yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and open the game again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your tweezers.</p>' : why === 'stopped' ? '<h1>Your phone went quiet</h1><p>It doesn’t say how it moves any more. Try again, or play with your finger.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied', 'stopped'].includes(why); go('help');
}
$('finger').onclick = () => { quiet = false; finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { if (t === 'who') { heardAt = performance.now(); return; } const w = tellRead(t); if (!w) return; const x = String(t).split('|'); w.st = x[7] || ''; w.lean = +x[8] || 0; w.kind = x[9] === '' ? -1 : +x[9]; w.crew = x[10] || ''; w.final = x[11] === '1'; w.no = +x[12] || 0; w.wait = x[13] || ''; w.last = x[14] === '1'; w.id = x[15] || ''; w.job = x[16] || ''; w.yell = x[17] || ''; w.alone = x[18] === '1'; heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- the tweezers ---------- */
let quiet = false, listening = false, sentAt = 0, downs = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if (quiet && page === 'help') { quiet = false; go('line'); } /* it only needed a moment */ if (w === 'lost' && ['play', 'brief'].includes(page)) relock(); if (alpha === null || !['line', 'brief', 'play'].includes(page) || !setup.live) return; /* (a browser that's asked anew says null once) */ say(aim.x, aim.y, t); }); }
// Where it points now, as a place on the big screen (../pointer/fit.js).
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); send(t); }
// With a straight line the last few are enough. Through the database everything since the last message has to fit.
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send((yes ? '*' : enough && word.phase === 'warm' ? '_' : grip && page === 'play' ? '+' : '-') + downs.toString(36) + pack(how(), no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
function relock() { squeeze(false); setup.lost(); go('line'); }
$('again').onclick = () => { squeeze(false); setup.again(); go('line'); };
// A thumb anywhere on the glass holds or taps. How often it came down is counted, so a tap still counts when a message is lost. The finger of somebody without sensors does both: the whole glass is the whole big screen.
const pad = $('play'); let down = null; const squeeze = (v) => { if (grip === v) return; grip = v; document.body.classList.toggle('shut', v); if (line) send(); };
const spot = (e) => ({ x: (e.clientX / innerWidth - .5) * 40, y: (e.clientY / innerHeight - .5) * 22.5, t: performance.now() }), touch = (e) => { const q = spot(e); say(q.x, q.y, q.t); };
// (A second thumb while the first is still down counts, too: two thumbs tap faster than one.)
pad.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('button')) return; if (finger && down !== null) return; down = e.pointerId; try { pad.setPointerCapture(down); } catch { /* gone already */ } downs = (downs + 1) % 36; tapped = performance.now() / 1000; if (finger) { sent = []; no++; sent.push(spot(e)); } if (grip) send(); squeeze(true); if (word.st === 'z') { snd.wipe(); buzz(12); } else if (['a', 'c', 'b', 'q'].includes(word.st)) { snd.tick(); buzz(12); } });
pad.addEventListener('pointermove', (e) => { if (finger && e.pointerId === down) touch(e); }); ['pointerup', 'pointercancel'].forEach((n) => pad.addEventListener(n, (e) => { if (e.pointerId !== down) return; down = null; squeeze(false); }));
// No menu and no selected text under a thumb that stays, and a tick in the hand with every tap (../pointer/tick.js).
pad.addEventListener('contextmenu', (e) => e.preventDefault()); makeBack({ pad, setup, on: () => page === 'play' && !finger, up: true }); makeTick(pad);

/* ---------- what the big screen says ---------- */
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
const buzz = (v) => { if (navigator.vibrate) navigator.vibrate(v); };
// The phone is every player's guide: the bar at the bottom always says what to do now, like in every game (../gameshow/guide.js).
// i = the nurse's lamp is on somebody who pulls, j = it isn't, q = their patient laughs, y = a smuggler is in there, b = somebody who can catch one with taps.
// k = a smuggler's tray, n = it's empty, v = they carry something over, s = they're in a channel, e = the others' light is on them.
// f = the patient looks, so nobody may move, g = the tweezers get too hot, o = they're cooling down.
// h = pulling, w = something long that needs a second person, x = a hiccup is coming, z = they've had a buzz, t = they could grab something, a = a tart, c = their own patient, l = who's laughing.
const DO = { i: ['do', 'Good light! Now yell what’s on your phone'], j: ['do', 'Yell! And shine your light on your surgeon'], q: ['do', 'Tap your patient’s head to calm them'], y: ['do', 'A smuggler! Put your light on them'], b: ['do', 'Tap, tap, tap to catch the smuggler'], f: ['do', 'Freeze! Hold still, or let go'], g: ['do', 'Hot! Let go, and a friend goes on'], o: ['wait', 'Too hot. They’re cooling down'], w: ['next', 'Hold on. You need a partner at the other end'], x: ['do', 'Hiccup! Let go!'], z: ['do', 'Bzzt! Tap, tap, tap!'], t: ['do', 'Is that what they yell? Hold, and pull'], a: ['do', 'Tap the tart away!'], k: ['do', 'Hold, and take it with you'], n: ['wait', 'Wait for something on your tray'], v: ['do', 'Listen! Go in at the number they yell'], s: ['do', 'Sneak it in, and don’t touch the sides'], e: ['do', 'They see you! Get out of the light'], c: ['do', 'Tap, tap, tap to calm yours down'], l: ['wait', 'Wait until the laughing stops'] };
// Somebody who's the only person in their crew has nobody to yell at, and their helpers' bubbles on the big screen say what the others would.
const ALONE = { i: ['do', 'Good light! Stay on your surgeon'], j: ['do', 'Shine your light on your surgeon'], t: ['do', 'Is that in a bubble? Hold, and pull'], v: ['do', 'Look for the number in a bubble. Go in there'], cut: ['do', 'Look up! A bubble shows what to pull out'] };
const LINE = (w, risky) => w.phase === 'count' ? (w.wait && w.wait !== 'go' ? ['wait', 'Wait for the others'] : finger ? ['next', 'Get ready!'] : ['look', 'Point at the number']) : !['play', 'warm'].includes(w.phase) ? ['look', 'Look at the big screen']
  : w.st === 'h' ? (risky ? ['do', 'Careful! You’re at the side'] : ['do', 'Pull it out, and don’t touch the sides']) : (w.st === 's' && risky ? ['do', 'Careful! You’re at the side'] : w.alone && ALONE[w.st || w.job] ? ALONE[w.st || w.job] : w.job === 'joke' && !w.st ? ['do', 'Point at your tray, then hold'] : w.job === 'cut' && !w.st ? ['do', 'Listen! They yell what to pull out'] : DO[w.st]) || ['do', finger ? 'Slide your finger to something, then hold' : 'Point at something inside, then hold'];
// It's the family page's own bar, with its practice line on top (family.tell). Only a phone that shows this page without the family's around it draws one itself.
let said = '';
function tellAll() {
  const trying = page === 'play' && word.phase === 'warm', x = page === 'line' ? ['do', 'Hold it like a remote. Point and tap'] : page === 'play' && word.phase ? LINE(word, ['h', 's'].includes(word.st) && word.lean >= 7) : null; if (family.framed) { family.tell({ practice: trying, skipped: trying && enough, guide: x }); return; }
  const k = String(x), e = $('say'); if (k === said) return; said = k; e.hidden = !x; if (x) { e.innerHTML = guideHTML(x); e.className = `gd g-${x[0]}`; }
}
ready = true;
// What's in the round, like on the big screen, and the button that everybody has to press before it starts.
function brief(w) {
  const e = $('ready'); if (w.wait === '?' && page === 'play' && !yes) { const no = w.no, live = () => page === 'brief' && word.no === no, how = { live, sec: () => performance.now() / 1000 }, left = w.crew === SIDES[0]; go('brief'); const r = roundOf(w); pat.ready(r.who); $('bNo').textContent = `Round ${no + 1}`; $('bName').textContent = r.name; $('bCrew').textContent = w.crew; $('bFrom').textContent = left ? 'left' : 'right';
    const y = $('bYou'), q = y.getContext('2d'), shirt = TEAM[left ? 0 : 1].c, wave = () => { if (!live()) return; q.clearRect(0, 0, 192, 168); bobs.draw(q, me, 96, 158, 142, { t: how.sec(), pose: 'cheer', shirt }); requestAnimationFrame(wave); }; y.width = 192; y.height = 168; wave();
    const plain = !no && isPlain(r); J = about(w.job, r, w.alone); $('bJob').textContent = `You’re the ${J.name.toLowerCase()}`; $('bPic').innerHTML = pic(w.job in JOBS ? w.job : 'cut', shirt); $('bList').innerHTML = [J.how, ...(plain ? [] : [r.news])].map((h) => `<li><p>${h}</p></li>`).join(''); if (plain) lesson($('bScene'), Math.max(0, ORDER.indexOf(w.job)), how); else scene($('bScene'), r, how);
    e.className = ''; e.innerHTML = urgent(); urge(e, { only: () => word.wait === '?' && word.last, sound: () => snd.play('good') }); }
  if (page === 'brief' && yes && w.wait !== '?') { const t = w.wait && w.wait !== 'go' ? `Waiting for ${w.wait.split(', ').length > 2 ? `${w.wait.split(', ').length} more` : w.wait.replace(', ', ' and ')}` : 'Here we go'; if (e.textContent !== t) e.textContent = t; }
  if (page === 'brief' && (w.phase !== 'count' || !w.wait)) { yes = false; go('play'); } if (w.phase !== 'count') yes = false;
}
$('ready').onclick = () => { if (yes) return; yes = true; $('ready').classList.add('off'); snd.play('step'); buzz(15); send(); };
const VERB = { i: 'Shine', j: 'Shine', q: 'Calm!', y: 'Shine', b: 'Tap!', f: 'Freeze!', g: 'Let go!', o: 'Wait', h: 'Hold', w: 'Hold', x: 'Let go!', t: 'Hold', a: 'Tap!', k: 'Hold', v: 'Hold', s: 'Hold', e: 'Hold', c: 'Tap', z: 'Tap!', l: 'Wait', n: 'Wait' };
function news(w) {
  const o = word; word = w; paint(); brief(w); shout(w); const B = document.body.classList, on = ['play', 'warm'].includes(w.phase), near = (z) => ['h', 's'].includes(z.st) && z.lean >= 7, risky = w.st === 'g' || near(w);
  if (w.phase === 'warm' && o.phase === 'warm' && o.job && w.job !== o.job) { snd.play('good'); flash('#FFE14D'); buzz([40, 40, 40]); }
  if (w.cuts > o.cuts) { snd.served(); flash('#fff'); buzz([20, 40, 20]); } if (w.bad > o.bad) { snd.zap(); flash('#FF3B30'); buzz([60, 30, 60, 30, 120]); } if (w.st === 'e' && o.st !== 'e') { snd.scrape(); flash('#FFE14D'); buzz([30, 30, 30]); } if (w.st === 'y' && o.st !== 'y') { snd.tick(); buzz([30, 30, 30]); } if (w.st === 'q' && o.st !== 'q') { snd.tick(); buzz([30, 30, 30]); } if (['x', 'f', 'g'].includes(w.st) && o.st !== w.st) { snd.tick(); buzz([30, 30, 30]); } if (['h', 'w', 'v'].includes(w.st) && !['h', 'w', 'x', 'f', 'g', 's', 'e', 'v'].includes(o.st)) { snd.take(); buzz(15); } if (risky && !near(o)) { snd.scrape(); buzz(30); }
  // Whoever points at the number while it counts down is lined up again by that (../pointer/setup.js).
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play') setup.number();
  if (w.phase !== o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'over') snd.play(w.place === 1 ? 'fanfare' : 'good'); }
  B.toggle('risky', risky && on); B.toggle('messy', w.st === 'z' && on); B.toggle('act', ['a', 'c', 'b', 'q'].includes(w.st) && on); $('btn').textContent = on ? VERB[w.st] || 'Hold' : ''; $('btn').hidden = !on; B.toggle('can', !!w.st && !['l', 'n', 'o', 'j'].includes(w.st) && on); $('pts').textContent = ['play', 'rest', 'over'].includes(w.phase) ? w.pts.toLocaleString('en-US') : '';
  $('what').textContent = w.phase === 'rest' ? 'Time!' : w.phase === 'over' ? (w.place === 1 ? 'You won!' : w.place === 3 ? 'A tie!' : `${SIDES[w.crew === SIDES[0] ? 1 : 0]} won`) : ['play', 'warm'].includes(w.phase) ? (JOBS[w.job] ? JOBS[w.job].name : w.crew || '') : '';
  tellAll();
}
// What to yell, for somebody whose own phone doesn't show it. Every new one rings.
let yelled = '';
function shout(w) {
  const v = ['play', 'warm'].includes(w.phase) ? w.yell : ''; if (v === yelled) return; const was = yelled.split(';'), L = v ? v.split(';').map((s) => s.split(':')) : []; yelled = v; const e = $('yell'); e.hidden = !L.length; document.body.classList.toggle('loud', !!L.length); if (!L.length) return; let fresh1 = false;
  e.innerHTML = L.map(([k, n, to]) => `<div>${k === 'd' ? '<canvas width="150" height="150"></canvas>' : `<i>${+n}</i>`}<p><small></small><b>${k === 'd' ? WORD[KINDS[+n]] || '' : NUMBER[+n] || ''}!</b></p></div>`).join('');
  [...e.children].forEach((d, i) => { const [k, n, to] = L[i]; d.querySelector('small').textContent = `Yell to ${to}`; if (!was.includes(L[i].join(':'))) { d.className = 'new'; fresh1 = true; } const c = d.querySelector('canvas'); if (c && k === 'd') { const x = c.getContext('2d'), kind = KINDS[+n], big = ['sword', 'flute', 'umbrella'].includes(kind); thing(x, kind, 75, 75, big ? 62 : 96, big ? -.6 : 0, 360); } });
  if (fresh1) { snd.call(); buzz([40, 40, 40]); }
}
setInterval(() => { $('away').hidden = !line || ['hi', 'brief'].includes(page) || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(`-${downs.toString(36)}${pack('z', no, 0, [])}`); });

thingsReady(360); pat.ready(); paint(); watchConnection(net);
