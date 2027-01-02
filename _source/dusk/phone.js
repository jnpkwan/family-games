// The phone in Dusk. It asks for the motion sensors once, lines up with the big screen, and then says where it points and when it's tapped. The whole glass is the button, so nobody has to look down.
// What a tap does is up to the kind of round. A thumb that stays down fills a water balloon, and letting go throws it, or it takes hold of something and lets go of it again. Somebody who's soaked or zapped taps it off.
// Somebody whose phone won't share its sensors taps and holds right where they want it on the glass, so nobody is left out.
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
import { pack } from '../pointer/tap-wire.js';
import { tellRead } from '../pointer/wire.js';
import { makeSound } from './sound.js';
import { WORDS, boxes } from './rounds/words.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1);
let page = '', known = false, line = null, no = 0, sent = [], taps = [], tapNo = 0, word = { mode: 'warm', team: 0, wet: 0, ready: 0, won: 0, pts: 0, cuts: 0, bad: 0, place: 0, of: 0, color: '' }, heardAt = 0;
basics({ outside: { title: GAME_NAME, keep: ['c', 'demo', 'as'], card: 'linear-gradient(#43083F,#A01C8A 55%,#F58AD0)' }, newest: { version: PAGE_VERSION, ready: () => page === 'hi' } }); keepAwake();
// How they aim (setup.js): two corners and the middle the first time, and after that only the middle.
const setup = makeSetup({ root: $('line'), ink: '#43083F', sound: (k) => snd.play(k), fresh: () => { sent = []; path = []; held = null; }, done: () => { go('play'); tip(); }, silent: () => { if (!family.full()) noSensor('silent'); } }), aim = setup.aim, how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

const PAGES = ['hi', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (p === 'play') fit(); if (known) { brief(); tellBar(); } }
// A sparkler in the player's color.
const WAND = (c) => { const ray = (n, a, b, w, o, tw) => Array.from({ length: n }, (_, i) => { const r = (i / n + tw) * Math.PI * 2, k = b * (i % 2 ? .78 : 1); return `<path d="M${(110 + Math.cos(r) * a).toFixed(1)} ${(110 + Math.sin(r) * a).toFixed(1)}L${(110 + Math.cos(r) * k).toFixed(1)} ${(110 + Math.sin(r) * k).toFixed(1)}" stroke="${o}" stroke-width="${w}"/>`; }).join(''); return `<svg viewBox="0 0 220 380"><path d="M110 110V372" stroke="#fff" stroke-width="9" stroke-linecap="round"/><g class="rays" stroke-linecap="round">${ray(14, 34, 102, 9, c, 0)}${ray(14, 30, 64, 6, '#fff', .036)}</g><circle cx="110" cy="110" r="23" fill="#fff"/></svg>`; };
let painted = ''; function paint() { const c = word.color || '#FFD23F'; if (painted !== c) { painted = c; document.body.style.setProperty('--c', c); $('wand').innerHTML = WAND(c); } }

/* ---------- coming in ---------- */
// They registered on the family's page already (../family/phone.js). All that's left is the motion sensor. A phone that said yes before doesn't ask again, so then this page isn't even seen.
const family = familyPhone({ game: 'dusk', paint: 'linear-gradient(#43083F,#A01C8A 55%,#F58AD0)', joined: () => ['line', 'play'].includes(page), skip: () => { enough = true; ready(); tellBar(); }, known: (p) => { const first = !line; known = true; $('hello').textContent = `Hi ${p.name}!`; if (first) { connect(); allow().then((r) => { if (r === 'granted') armed(r); else go('hi'); }); } } }), me = family.me;
$('go').onclick = async () => { const a = allow(); $('go').disabled = true; const r = await a; $('go').disabled = false; armed(r); };
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger && !family.full()) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t point yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and you can point with it.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still play with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); document.body.classList.add('touch'); $('again').hidden = true; tip(); snd.play('step'); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; const [mode, team, wet, ready, won, kind, holds, hint] = w.phase.split('.'); Object.assign(w, { mode, team: +team || 0, wet: +wet || 0, ready: +ready || 0, won: +won || 0, kind: +kind || 0, holds: +holds || 0, hint: +hint || 0 }); heardAt = performance.now(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && performance.now() - sentAt > 250) send(); }, 250);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = performance.now(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- pointing ---------- */
let listening = false, finger = false, sentAt = 0, path = [], held = null; // where they pointed, in degrees, and where a tap holds the pointer for a moment
function listen() {
  if (listening) return; listening = true; sense((a, b, c, t) => {
    if (finger) return; const w = setup.feed(a, b, c, t); if (w === 'lost' && page === 'play') relock(); if (!['line', 'play'].includes(page) || !setup.live) return; if (page === 'line') { say(aim.x, aim.y, t); return; }
    path.push({ x: aim.across, y: aim.down, t }); if (path.length > 40) path.shift(); if (held && t < held.until) say(held.x, held.y, t); else { held = null; say(aim.x, aim.y, t); }
  });
}
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > 8) sent.shift(); send(t); }
function send(t = performance.now()) { if (!line) return; sentAt = t; line.send(pack(how(), no, line.rtt, sent, taps, t)); }
const grip = () => says().hold === 'grip';
// The card before a round: everybody reads it and taps "I'm ready". The big screen hears that as a tap of a kind of its own. enough = they've had enough of the practice.
let enough = false, read = -1; const nth = () => Math.floor(word.hint / 2), ready = () => tapped(0, 0, performance.now(), 3);
const card = phoneCard({ ink: '#2E0631', tint: '#FBEFF8', paint: 'linear-gradient(#43083F,#A01C8A)', sound: () => snd.play('turn'), ready: () => { read = nth(); snd.play('send'); ready(); tellBar(); } });
function brief() {
  if (word.mode !== 'how' || page !== 'play') { if (word.mode !== 'how') read = -1; card.hide(); return; } if (read === nth()) return;
  card.show({ key: `${nth()}|${word.kind}|${word.team}`, small: `Round ${nth()}`, name: says().name, you: { pic: `<svg viewBox="-60 -60 120 120"><circle r="52" fill="${word.color}"/><path d="M0-36L9-12 35-11 14 5 22 30 0 15-22 30-14 5-35-11-9-12z" fill="#fff"/></svg>`, text: `<b>${NAMES[word.team]}</b>Your team stands on the ${word.team ? 'right' : 'left'} of the big screen.` }, boxes: boxes(Object.keys(WORDS)[word.kind]) }); card.last(word.hint % 2 === 1);
}
// The bar at the bottom always says what to do now, like in every game (../gameshow/guide.js). '' = the page itself says it in big letters.
const LOOK = ['look', 'Look at the big screen'], bar = () => (page === 'line' ? ['do', 'Hold it like a remote. Point and tap'] : page !== 'play' || word.wet ? null : loading && grip() ? ['do', says().guide[word.hint] || says().guide[0]] : loading ? ['do', performance.now() - loading < FULL ? 'Keep holding' : 'Aim at a rival and let go!'] : { warm: ['do', 'Tap something to try it out'], how: read === nth() ? ['wait', 'Wait for the others'] : null, count: ['next', finger ? 'Get ready!' : 'Point at the number'], play: ['do', word.hint === 9 ? 'Your teammate is stuck. Tap them!' : says().guide[word.hint] || says().guide[0]] }[word.mode]);
const tellBar = () => { const trying = page === 'play' && word.mode === 'warm', g = bar(); family.tell({ practice: trying, skipped: trying && enough, guide: g === undefined ? LOOK : g }); };
const tip = () => { $('tip').textContent = ''; }, says = () => WORDS[Object.keys(WORDS)[word.kind || 0]] || WORDS.valley;
const clock = (e) => { const n = performance.now(); return e && Math.abs(n - e.timeStamp) < 1000 ? e.timeStamp : n; };
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };

/* ---------- tapping and holding ---------- */
const pad = $('play'), HELD = 260, FULL = 620; let down = null, loading = 0, timer = 0, spotAt = null; // HELD = from here on it's not a tap any more, FULL = this much later the balloon can be thrown
function tapped(x, y, t, kind = 0) { taps.push({ no: ++tapNo, x, y, t, kind }); if (taps.length > 3) taps.shift(); send(); }
const glass = (e) => [(e.clientX / innerWidth - .5) * 42, (e.clientY / innerHeight - .5) * 24], button = (e) => e.target.closest && e.target.closest('button');
const aimed = (t) => { if (finger) return spotAt && { x: spotAt[0], y: spotAt[1] }; const a = aimedAt(path, t); return a && aim.place(a); };
function gripped(on) { document.body.classList.toggle('gripping', on); $('tip').textContent = on ? 'Holding on' : ''; if (!on) tip(); tellBar(); }
function fill(on) { document.body.classList.toggle('filling', on); $('tip').textContent = on ? 'Filling up' : ''; if (!on) tip(); tellBar(); }
makeTick(pad); // a second thumb taps as well: two thumbs in turns are quicker than one
pad.addEventListener('pointerdown', (e) => {
  if (button(e)) return; const second = down !== null; if (second && loading) return; down = e.pointerId; const t = clock(e); if (finger) { spotAt = glass(e); say(...spotAt, t); } const a = aimed(t); if (!a) return;
  if (!finger) { held = { ...a, until: performance.now() + HOLD }; say(a.x, a.y, performance.now()); } tapped(a.x, a.y, t); clearTimeout(timer);
  if (word.wet) { snd.splash(); spray(e.clientX, e.clientY, 12, 1.3, '#BFF3FF'); word.wet = Math.max(1, word.wet - 1); soak(); if (navigator.vibrate) navigator.vibrate(18); return; }
  snd.strike(); spray(e.clientX, e.clientY, 10, 1); if (navigator.vibrate) navigator.vibrate(12);
  timer = setTimeout(() => { if (down === null || word.wet || (grip() ? !['warm', 'play'].includes(word.mode) : !word.ready)) return; loading = performance.now(); const b = aimed(loading); if (b) tapped(b.x, b.y, loading, 1); snd.fill(); if (grip()) { gripped(true); if (navigator.vibrate) navigator.vibrate(30); return; } fill(true); timer = setTimeout(() => { if (loading) { $('tip').textContent = 'Let go!'; tellBar(); if (navigator.vibrate) navigator.vibrate(30); } }, FULL); }, HELD);
});
pad.addEventListener('pointermove', (e) => { if (finger && down === e.pointerId) { spotAt = glass(e); say(...spotAt, clock(e)); } });
function up(e) {
  if (down !== e.pointerId) return; down = null; clearTimeout(timer); if (!loading) return; const t = clock(e), full = performance.now() - loading >= FULL; loading = 0; if (document.body.classList.contains('gripping')) { gripped(false); const a = aimed(t) || spotAt && { x: spotAt[0], y: spotAt[1] } || { x: aim.x, y: aim.y }; tapped(a.x, a.y, t, 2); return; } fill(false); if (!full || e.type !== 'pointerup' || word.wet) { shout('Hold a little longer'); return; }
  const a = aimed(t); if (a) { tapped(a.x, a.y, t, 2); word.ready = 0; snd.toss(); shout('Splash!'); if (navigator.vibrate) navigator.vibrate(40); }
}
pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- sparks on the glass ---------- */
const cv = $('sparks'), cx = cv.getContext('2d'), bits = []; let running = false, K = 1;
function fit() { K = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * K; cv.height = innerHeight * K; } addEventListener('resize', () => page === 'play' && fit());
function spray(x, y, n, size, c) { const t = performance.now(); for (let i = 0; i < n; i++) { const a = (i + Math.random() * .6) / n * 6.283, v = (90 + Math.random() * 130) * size; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t, l: 380 + size * 240, c: i % 3 ? c || painted : '#FFFFFF', w: 2.5 + size * 1.6 }); } if (bits.length > 220) bits.splice(0, bits.length - 220); if (!running) { running = true; requestAnimationFrame(draw); } }
function draw() {
  const t = performance.now(); cx.setTransform(K, 0, 0, K, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight); cx.lineCap = 'round'; for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i], k = (t - b.t) / b.l; if (k >= 1) { bits.splice(i, 1); continue; } const at = (s) => { const g = (1 - Math.exp(-4 * s)) / 1.6; return [b.x + b.vx * g, b.y + b.vy * g + 60 * s * s]; }, A = at(Math.max(0, k - .16)), B = at(k); cx.globalAlpha = Math.min(1, (1 - k) * 2); cx.strokeStyle = b.c; cx.lineWidth = b.w; cx.beginPath(); cx.moveTo(...A); cx.lineTo(...B); cx.stroke(); }
  if (bits.length) requestAnimationFrame(draw); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------- what the big screen says ---------- */
const NAMES = ['Gold', 'Blue'];
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
let cheer = 0; function shout(s) { const e = $('tip'); e.textContent = s; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); clearTimeout(cheer); cheer = setTimeout(() => { e.classList.remove('pop'); if (!loading) tip(); }, 1100); }
function soak() { const s = says().wet || ['Soaked!', 'Tap, tap, tap to dry off']; if (word.wet && $('soaked').firstElementChild.textContent !== s[0]) { $('soaked').firstElementChild.textContent = s[0]; $('soaked').lastElementChild.textContent = s[1]; } document.body.dataset.kind = word.kind; document.body.classList.toggle('wet', word.wet > 0); $('left').textContent = word.wet || ''; }
function news(w) {
  const o = word; word = w; paint(); brief(); tellBar(); const on = w.mode === 'play' || w.mode === 'warm', playing = page === 'play'; $('team').textContent = NAMES[w.team]; $('team').hidden = !w.color;
  if (w.wet && !o.wet && playing) { snd.splash(); clearTimeout(timer); if (loading) { loading = 0; fill(false); gripped(false); } if (navigator.vibrate) navigator.vibrate([80, 40, 160]); } if (!w.wet && o.wet && playing) { snd.play('good'); shout(says().wet ? 'Back again!' : 'Dry again!'); } soak();
  if (playing && on && !w.wet) {
    if (w.pts > o.pts) { const n = w.pts - o.pts, big = n >= 25; flash(painted); snd.burst(big ? 1.1 : .6); spray(innerWidth / 2, innerHeight * .5, big ? 34 : 18, big ? 2.4 : 1.6); if (navigator.vibrate) navigator.vibrate(big ? 40 : 20); if (!loading) shout(w.cuts > o.cuts ? `Stole ${w.cuts - o.cuts}!` : `+${n} lights`); }
    if (w.bad > o.bad) { shout('You got them!'); flash('#BFF3FF'); } if (!loading && w.ready !== o.ready && !$('tip').classList.contains('pop')) tip();
  }
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.mode === 'count' && w.mode === 'play' && !finger && playing && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 16 && Math.abs(aim.down) < 12) { aim.center(); path = []; }
  if (w.mode !== o.mode) { if (loading && grip() && w.mode !== 'play') { loading = 0; gripped(false); } if (!loading) tip(); if (w.mode === 'play') snd.play('go'); if (w.mode === 'over') snd.play(w.won === 1 ? 'fanfare' : 'good'); }
  $('pts').textContent = ['play', 'end'].includes(w.mode) ? `${w.place}%` : ['sum', 'over'].includes(w.mode) ? w.pts : ''; $('what').textContent = { warm: 'Try it out', how: `Next: ${says().name}`, count: finger ? 'Get ready' : 'Point at the number', play: w.place === w.of ? 'Go!' : w.place > w.of ? 'You’re ahead' : 'Catch up!', end: 'That’s it!', sum: 'Your lights so far:', over: w.won === 1 ? 'You won! Your lights:' : w.won === 2 ? 'They got it. Your lights:' : 'A draw! Your lights:' }[w.mode] || '';
}
setInterval(() => { $('away').hidden = !line || page === 'hi' || performance.now() - heardAt < 5000 || performance.now() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) line.send(pack('z', no, 0, [])); });

paint(); tip(); watchConnection(net);
if (rehearsal) window.PHONE = { get aim() { return aim; }, get taps() { return tapNo; } };
