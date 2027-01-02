// The phone in Gust. It asks for the motion sensors once, lines up with the big screen, and then says where it points and when it's tapped. The whole glass is the button, so nobody has to look down.
// It says which job its player has on the plane (jobs.js) and what to do right now. When the plane has crashed, everybody taps. Before a wall with two holes the troublemaker's phone, and nobody else's, says which one is good.
// Somebody whose phone won't share its sensors taps right where they want it on the glass, so nobody is left out.
/* global PAGE_VERSION, GAME_NAME */
import { basics } from '../basics/basics.js';
import { net, rehearsal } from '../gameshow/net.js';
import { familyPhone } from '../family/phone.js';
import { phoneCard } from '../family/card.js';
import { keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { aimedAt, HOLD } from '../pointer/tap.js';
import { makeTick } from '../pointer/tick.js';
import { makeBack } from '../pointer/back.js';
import { pack } from '../pointer/tap-wire.js';
import { tellRead } from '../pointer/wire.js';
import { makeSound } from './sound.js';
import { TIP, TITLE, mine, tells, LINES, HIGH, LOW, AWAY } from './words.js';
import { JOB, pic } from './jobs.js';
import { JOBS, T } from './rules.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1);
let page = '', known = false, line = null, no = 0, sent = [], taps = [], tapNo = 0, word = { mode: 'warm', team: 0, gone: 0, job: 0, won: 0, pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '' }, heardAt = 0;
basics({ outside: { title: GAME_NAME, keep: ['c', 'demo', 'as'], card: 'linear-gradient(#43083F,#A01C8A 55%,#F58AD0)' }, newest: { version: PAGE_VERSION, ready: () => page === 'hi' } }); keepAwake();
// How they aim (setup.js): two corners and the middle the first time, and after that only the middle.
const setup = makeSetup({ root: $('line'), ink: '#43083F', aim: { lean: Infinity }, sound: (k) => snd.play(k), fresh: () => { sent = []; path = []; held = null; }, done: () => { go('play'); tip(); }, silent: () => { if (aim.heard) noSensor('stopped'); else if (!family.full()) noSensor('silent'); } }), aim = setup.aim, how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

const PAGES = ['hi', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (p === 'play') fit(); if (known) { brief(); tellBar(); } }
// What somebody's job looks like, in the color of their team: every tap makes it jump.
let painted = ''; const job = () => JOBS[word.job - 1] || '';
function paint() { if (painted && !word.job && word.hint === AWAY) return; const c = word.color || '#FFC93C', k = c + job(); if (painted === k) return; painted = k; document.body.style.setProperty('--c', c); $('wheel').innerHTML = pic(job() || 'wind', c); $('wheel').dataset.job = job(); }
function jump() { const e = $('wheel'); e.classList.remove('hop', 'fill'); void e.offsetWidth; e.classList.add('hop'); }

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'gust', paint: 'linear-gradient(#43083F,#A01C8A 55%,#F58AD0)', joined: () => ['line', 'play'].includes(page), skip: () => { enough = true; ready(); tellBar(); }, known: (p) => { const first = !line; known = true; $('hello').textContent = `Hi ${p.name}!`; if (first) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t point yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and you can point with it.</p>' : why === 'stopped' ? '<h1>Your phone went quiet</h1><p>It doesn’t say how it moves any more. Try again, or play with your finger.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied', 'stopped'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; tip(); snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; const [mode, team, gone, work, won, kind, hint] = w.phase.split('.'); Object.assign(w, { mode, team: +team || 0, gone: +gone || 0, job: +work || 0, won: +won || 0, kind: +kind || 0, hint: +hint || 0 }); heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- pointing ---------- */
let listening = false, finger = false, sentAt = 0, path = [], held = null; // where they pointed, in degrees, and where a tap holds the pointer for a moment
function listen() {
  if (listening) return; listening = true; sense((a, b, c, t) => {
    if (finger) return; const w = setup.feed(a, b, c, t); if ((w === 'lost' && page === 'play') || (page === 'help' && aim.ready && a !== null)) relock(); if (!['line', 'play'].includes(page) || !setup.live) return; if (page === 'line') { say(aim.x, aim.y, t); return; }
    path.push({ x: aim.across, y: aim.down, t }); if (path.length > 40) path.shift(); if (held && t < held.until) say(held.x, held.y, t); else { held = null; say(aim.x, aim.y, t); }
  });
}
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > 8) sent.shift(); send(t); }
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(pack(how(), no, line.rtt, sent, taps, t)); }
// The card before a round: everybody reads it and taps "I'm ready". The big screen hears that as a tap of a kind of its own. enough = they've had enough of the practice.
let enough = false, read = -1; const nth = () => Math.floor(word.hint / 2), ready = () => tapped(0, 0, performance.now(), 3);
const card = phoneCard({ ink: '#2E0631', tint: '#FBEFF8', paint: 'linear-gradient(#43083F,#A01C8A)', sound: () => snd.play('turn'), ready: () => { read = nth(); snd.play('send'); ready(); tellBar(); } });
function brief() {
  if (word.mode !== 'how' || page !== 'play') { if (word.mode !== 'how') read = -1; card.hide(); return; } if (read === nth()) return;
  const j = job(); card.show({ key: `${nth()}|${word.job}|${word.team}`, small: `Round ${nth()}. You’re ${NAMES[word.team]}`, name: TITLE, you: j ? mine(j, word.color) : null, tells: [...(j ? [[true, ...TIP[j]]] : []), ...tells(j)] }); card.last(word.hint % 2 === 1);
}
// The bar at the bottom always says what to do now, like in every game (../gameshow/guide.js). '' = the page itself says it in big letters.
const LOOK = ['look', 'Look at the big screen'];
const bar = () => (page === 'line' ? ['do', 'Hold it like a remote. Point and tap'] : page !== 'play' || word.gone ? null : { warm: ['do', LINES[word.hint]], how: read === nth() ? ['wait', 'Wait for the others'] : null, count: ['next', finger ? 'Get ready!' : 'Point at the number'], play: ['do', LINES[word.hint]] }[word.mode]);
const tellBar = () => { const trying = page === 'play' && word.mode === 'warm', g = bar(); family.tell({ practice: trying, skipped: trying && enough, guide: g === undefined ? LOOK : g }); };
const tip = () => { $('tip').textContent = ''; };
const clock = (e) => { const n = performance.now(); return e && Math.abs(n - e.timeStamp) < 1000 ? e.timeStamp : n; };
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };

/* ---------- tapping ---------- */
// The wind's breath: after a tap the picture is small, and it grows until the next breath is full.
let puffed = -9e3; function breathe() { const e = $('wheel'); e.classList.remove('hop', 'fill'); void e.offsetWidth; e.style.setProperty('--full', `${T.full}s`); e.classList.add('fill'); }
const pad = $('play'); let down = null, spotAt = null;
function tapped(x, y, t, kind = 0) { taps.push({ no: ++tapNo, x, y, t, kind }); if (taps.length > 3) taps.shift(); send(); }
const glass = (e) => [(e.clientX / innerWidth - .5) * 42, (e.clientY / innerHeight - .5) * 24], button = (e) => e.target.closest && e.target.closest('button');
const aimed = (t) => { if (finger) return spotAt && { x: spotAt[0], y: spotAt[1] }; const a = aimedAt(path, t); return a && aim.place(a); };
makeBack({ pad, setup, on: () => page === 'play' && !finger, up: true }); makeTick(pad); // a second thumb taps as well: two thumbs in turns are quicker than one
pad.addEventListener('pointerdown', (e) => {
  if (button(e)) return; down = e.pointerId; const t = clock(e); if (finger) { spotAt = glass(e); say(...spotAt, t); } const a = aimed(t); if (!a) return;
  if (!finger) { held = { ...a, until: performance.now() + HOLD }; say(a.x, a.y, performance.now()); } tapped(a.x, a.y, t); if (navigator.vibrate) navigator.vibrate(word.gone ? 18 : 12);
  if (word.gone < 0) { snd.play('pop'); jump(); spray(e.clientX, e.clientY, 10, 1.2, '#A01C8A'); return; }
  if (word.gone) { snd.play('pop'); spray(e.clientX, e.clientY, 10, 1.2, '#FFE3F4'); word.gone = Math.max(1, word.gone - 1); lost(); return; }
  if (job() === 'trouble') snd.play('pop'); else if (job() === 'pilot') snd.dodge(); let k = 1; if (job() === 'wind') { k = Math.min(1, (t - puffed) / 1000 / T.full); puffed = t; snd.puff(k); breathe(); } else jump(); spray(e.clientX, e.clientY, k < .6 ? 3 : 9, .4 + .6 * k);
});
pad.addEventListener('pointermove', (e) => { if (finger && down === e.pointerId) { spotAt = glass(e); say(...spotAt, clock(e)); } });
const up = (e) => { if (down === e.pointerId) down = null; };
pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- wind on the glass ---------- */
const cv = $('sparks'), cx = cv.getContext('2d'), bits = []; let running = false, K = 1;
function fit() { K = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * K; cv.height = innerHeight * K; } addEventListener('resize', () => page === 'play' && fit());
function spray(x, y, n, size, c) { const t = performance.now(); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .6) / n * 6.283, v = (90 + Math.random() * 130) * size; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t, l: 380 + size * 240, c: i % 3 ? c || word.color || '#FFC93C' : '#FFFFFF', w: 2.5 + size * 1.6 }); } if (bits.length > 220) bits.splice(0, bits.length - 220); if (!running) { running = true; requestAnimationFrame(draw); } }
function draw() {
  const t = performance.now(); cx.setTransform(K, 0, 0, K, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); cx.lineCap = 'round'; for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = (t - b.t) / b.l; if (k >= 1) { bits.splice(i, 1); continue; } const at = (s) => { const g = (1 - Math.exp(-4 * s)) / 1.6; return [b.x + b.vx * g, b.y + b.vy * g + 60 * s * s]; }, A = at(Math.max(0, k - .16)), B = at(k); cx.globalAlpha = Math.min(1, (1 - k) * 2); cx.strokeStyle = b.c; cx.lineWidth = b.w; cx.beginPath(); cx.moveTo(...A); cx.lineTo(...B); cx.stroke(); }
  if (bits.length) requestAnimationFrame(draw); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------- what the big screen says ---------- */
const NAMES = ['Huff', 'Puff'];
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
let cheer = 0; function shout(s) { const e = $('tip'); e.textContent = s; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); clearTimeout(cheer); cheer = setTimeout(() => { e.classList.remove('pop'); tip(); }, 1300); }
function lost() { document.body.classList.toggle('blown', word.gone > 0); $('left').textContent = word.gone || ''; document.body.classList.toggle('swallowed', word.gone < 0); $('stuck').querySelector('b').textContent = word.gone === -2 ? 'Not together! Again' : 'Swallowed by a cloud!'; }
/** Before a wall with two holes: only the troublemaker's phone says it, as big as it gets. */
function secret() { const on = page === 'play' && ['warm', 'play'].includes(word.mode) && !word.gone && (word.hint === HIGH || word.hint === LOW), e = $('secret'); if (on === !e.hidden) return; e.hidden = !on; if (!on) return; e.dataset.way = word.hint === HIGH ? 'high' : 'low'; $('way').textContent = word.hint === HIGH ? 'high!' : 'low!'; snd.spring(); if (navigator.vibrate) navigator.vibrate([70, 50, 70]); }
function news(w) {
  const o = word; word = w; paint(); brief(); tellBar(); secret(); const playing = page === 'play', j = job(), live = ['warm', 'play'].includes(w.mode); $('team').textContent = NAMES[w.team]; $('team').hidden = !w.color;
  if (w.gone < 0 && o.gone !== w.gone && playing) { snd.gulp(.8); if (navigator.vibrate) navigator.vibrate([60, 60, 60]); } if (w.gone > 0 && o.gone <= 0 && playing) { snd.play('crash'); if (navigator.vibrate) navigator.vibrate([80, 40, 160]); } if (!w.gone && o.gone && playing) { snd.spring(); shout(o.gone < 0 ? 'Free!' : 'Up again!'); } lost();
  if (playing && live && !w.gone) {
    if (w.job !== o.job && w.job && w.mode === 'warm' && o.mode === 'warm') { flash(w.color); shout(`Now you’re the ${JOB[j].name.toLowerCase()}!`); snd.play('turn'); }
    else if (w.cuts > o.cuts) { flash(w.color); shout('Saved!'); snd.both(); } else if (w.bad > o.bad) { flash('#BFE9FF'); shout('You soaked them!'); snd.steal(); if (navigator.vibrate) navigator.vibrate(40); }
  }
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and really points there: one on a lap stays as it was.
  if (o.mode === 'count' && w.mode === 'play' && !finger && playing && setup.number()) path = [];
  if (w.mode !== o.mode) { tip(); if (w.mode === 'play') snd.play('go'); if (w.mode === 'over') snd.play(w.won === 1 ? 'fanfare' : 'good'); }
  const unit = { pilot: 'Gaps you flew through:', wind: 'Good puffs from you:', trouble: 'Clouds you threw:' }[j] || '', late = !w.job && live, away = late && w.hint === AWAY;
  if (o.hint === AWAY && o.mode === 'play' && w.job && playing && live && !w.gone) { flash(w.color); shout('You’re back!'); snd.both(); }
  $('pts').textContent = late ? '' : w.mode === 'play' ? `${w.place} m` : ['sum', 'over'].includes(w.mode) ? w.pts : '';
  $('what').textContent = { warm: late ? 'One moment' : j && `You’re the ${JOB[j].name.toLowerCase()}`, how: 'Next flight', count: finger ? 'Get ready' : 'Point at the number', play: away ? 'The computer’s helping' : !j ? 'You fly in the next round' : w.place <= w.of ? `${JOB[j].name}. You’re ahead!` : `${JOB[j].name}. Catch them!`, end: w.won === 1 ? 'You’re home first!' : w.won === 2 ? 'They were first!' : 'That’s it!', sum: unit, over: w.won === 1 ? 'You won it all!' : w.won === 2 ? 'They won it all' : 'A draw!' }[w.mode] || '';
}
setInterval(() => { $('away').hidden = !line || page === 'hi' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(pack('z', no, 0, [])); });

paint(); tip(); watchConnection(net);
if (rehearsal) window.PHONE = { get aim() { return aim; }, get taps() { return tapNo; } };
