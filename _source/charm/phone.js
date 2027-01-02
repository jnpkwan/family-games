// The phone in Charm: a wand. Hold a thumb on it and draw a shape in the air, or tap. The phone itself works out which shape it was (runes.js), from every reading it has,
// so a slow connection never spoils a spell. The big screen decides what comes of it (rules.js).
// Somebody whose phone won't share its sensors draws with a finger on the glass instead, so nobody is left out.
/* global CHARM_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeSetup } from '../pointer/setup.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { MOST } from '../pointer/wire.js';
import { packWand, tellRead, nextCast } from './wire.js';
import { aimedAt } from '../pointer/tap.js';
import { RUNES, MAY, read, which, FINE } from './runes.js';
import { SIDES } from './rules.js';
import { TEAM, GOLD, runeSvg, trail } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase(), ms = () => performance.now();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('charm-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('charm-me', me); }
let page = '', line = null, finger = false, no = 0, sent = [], word = null, heardAt = 0, name = '';
basics({ outside: { title: 'Charm', keep: ['c', 'demo'], card: 'linear-gradient(#33205A,#7A59B5 55%,#CDB2F0)' }, newest: { version: CHARM_VERSION, ready: () => page === 'name' } }); keepAwake();

const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (p !== 'play') letGo(true); else size(); }

// How they aim (setup.js). The middle doesn't follow the hand here: people draw beside it all the time. Every countdown sets it again instead.
const setup = makeSetup({ root: $('line'), ink: '#33205A', aim: { lean: Infinity }, sound: (k) => snd.play(k), fresh: () => { sent = []; hist.length = 0; }, done: () => { go('play'); show(); }, silent: () => noSensor('silent') }), aim = setup.aim;
const how = () => (finger ? 'f' : ['line', 'play'].includes(page) ? setup.how : 'z');

/* ---------- joining ---------- */
$('nameIn').value = mem.get('gameshow-name') || mem.get('charm-name');
async function joined() {
  const d = mem.get('gameshow-face'), t = net.real(); mem.set('charm-name', name); await net.update(`players/${me}`, { name, av: initial(name), at: t, v: 'charm' });
  if (/^data:image\/jpeg;base64,/.test(d) && d.length <= 20000) net.set(`pics/${me}`, { d }).catch(() => {});
}
$('nameForm').onsubmit = async (e) => {
  e.preventDefault(); name = $('nameIn').value.trim().slice(0, 24); if (!name) { $('nameIn').focus(); return; } const a = allow(); $('nameIn').blur(); $('go').disabled = true; const r = await a;
  try { await Promise.race([joined(), new Promise((_, n) => { setTimeout(() => n(new Error('slow')), 9000); })]); } catch (x) { console.warn(x); $('say').textContent = 'Can’t reach the big screen. Check the Wi-Fi and tap again.'; $('go').disabled = false; return; }
  $('go').disabled = false; connect(); armed(r);
};
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); setup.start(); go('line'); setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be the wand yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your wand.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still draw with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); go('help');
}
$('finger').onclick = () => { finger = true; go('play'); $('again').hidden = true; $('hold').textContent = 'Draw here with your finger'; snd.play('step'); show(); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; heardAt = ms(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && ms() - sentAt > 200) send(); }, 200);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = ms(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- where it points ---------- */
let listening = false, sentAt = 0; const hist = []; // where it pointed lately, for taps
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = setup.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (!['line', 'play'].includes(page) || !setup.live) return; say(aim.across, aim.down, t); }); }
// A shape is as big as the wrist makes it, in degrees. Where it lands on the big screen depends on where somebody sits.
const onScreen = (p) => (finger ? p : aim.place(p));
function say(x, y, t) { no++; sent.push({ ...onScreen({ x, y }), t }); if (sent.length > MOST) sent.shift(); hist.push({ x, y, t: ms() }); if (hist.length > 60) hist.shift(); if (pen) { const o = stroke[stroke.length - 1]; stroke.push([x, y, t]); if (o && inking()) snd.spark(Math.hypot(x - o[0], y - o[1]) / Math.max(1, t - o[2]) * 4); if (stroke.length > 900 || t - stroke[0][2] > 6500) letGo(); } send(t); }
function send(t = ms()) { if (!line) return; sentAt = t; line.send(packWand(inking(), cast, rune, tap, how(), no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
function relock() { setup.lost(); go('line'); }
$('again').onclick = () => { setup.again(); go('line'); };

/* ---------- the thumb ---------- */
// Down and up again right away is a tap. Staying down is drawing. While there's only tapping to do, every finger counts, and it counts as it lands.
const SHORT = 230, pad = $('pad'), ink = $('ink'), x2 = ink.getContext('2d'); let pen = false, downAt = 0, stroke = [], cast = 0, rune = -1, tap = { no: 0, x: 0, y: 0 }, inkAt = 0, good = 0, finId = null, off = { x: 0, y: 0 };
const inking = () => pen && ms() - downAt > SHORT - 50, mash = () => word && (word.phase === 'tug' || word.pop > 0) && word.phase !== 'over';
function size() { const k = Math.min(3, devicePixelRatio || 1), w = Math.round(pad.clientWidth * k), h = Math.round(pad.clientHeight * k); if (w && (ink.width !== w || ink.height !== h)) { ink.width = w; ink.height = h; } }
const spot = (e) => { const b = pad.getBoundingClientRect(), k = 42 / innerWidth; say((e.clientX - b.left - b.width / 2) * k, (e.clientY - b.top - b.height / 2) * k, ms()); };
let hitT = 0; function tapped(at) { const a = finger ? sent[sent.length - 1] : aim.place(aimedAt(hist, at)); tap = { no: nextCast(tap.no), x: a ? a.x : 0, y: a ? a.y : 0 }; pad.classList.add('hit'); clearTimeout(hitT); hitT = setTimeout(() => pad.classList.remove('hit'), 80); snd.tap(mash() ? .8 : .35); if (navigator.vibrate) navigator.vibrate(12); send(); }
pad.addEventListener('pointerdown', (e) => {
  e.preventDefault(); if (mash()) { tapped(ms()); return; } if (finId !== null) return; finId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch { /* gone already */ } pen = true; downAt = ms(); stroke = []; good = 0; snd.start(); if (finger) { sent = []; spot(e); } send();
  setTimeout(() => { if (inking()) { inkAt = ms(); pad.classList.add('on'); send(); requestAnimationFrame(paint); } }, SHORT - 45);
});
pad.addEventListener('pointermove', (e) => { if (finger && pen && e.pointerId === finId) spot(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => pad.addEventListener(n, (e) => { if (e.pointerId === finId) { finId = null; letGo(); } }));
// Safari's loupe and its menu, which come when a thumb stays down.
['touchstart', 'contextmenu'].forEach((n) => pad.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
function letGo(drop) {
  if (!pen) return; const long = ms() - downAt; pen = false; pad.classList.remove('on'); inkAt = ms(); if (drop) { stroke = []; return; }
  if (long < SHORT) { stroke = []; tapped(downAt); return; }
  // A thumb tips the phone when it lands and when it leaves.
  let L = stroke; if (!finger && L.length > 14) { const a = L[0][2] + 50, b = L[L.length - 1][2] - 45; L = L.filter((p) => p[2] >= a && p[2] <= b); }
  const S = read(L), k = which(S, -1, MAY); stroke = L; good = k >= 0 ? 1 : 0;
  // Slow taps and a thumb that rests are no spells, and no mistakes either.
  if (!S) { if (long < 500) tapped(downAt); else { say2('Bigger! Use your whole wrist'); send(); } return; }
  rune = k; cast = nextCast(cast); send(); if (k < 0) { wrong++; const b = S.indexOf(Math.max(...S.slice(0, MAY))); snd.miss(); say2(wrong > 1 && RUNES[b] ? RUNES[b].how : 'Fizzled. Draw it bigger'); } else wrong = 0;
}
let wrong = 0;
function paint() {
  const t = ms(), w = ink.width, h = ink.height; x2.clearRect(0, 0, w, h); if (stroke.length > 1) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of stroke) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } const k = Math.min(w * .78 / Math.max(14, b - a), h * .74 / Math.max(10, d - c)), X = (a + b) / 2, Y = (c + d) / 2, fade = pen ? 1 : Math.max(0, 1 - (t - inkAt) / 700);
    if (fade > 0) trail(x2, stroke.map((p) => [w / 2 + (p[0] - X) * k, h / 2 + (p[1] - Y) * k]), w * .016, pen ? TEAM[(word || {}).side || 0].c : good ? GOLD : '#8E7BB8', fade); }
  if (pen || t - inkAt < 750) requestAnimationFrame(paint);
}

/* ---------- what the big screen says ---------- */
const GOT = ['You’re in a bubble!', 'You’re upside down!', 'You’re a panda!', 'You’re tiny!'], THEM = (w) => SIDES[1 - w.side], STICKS = ['stuckin', 's-flip', 's-panda', 's-tiny'];
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
let tipT = 0; function say2(t, gold) { const e = $('tip'); e.textContent = t; e.className = gold ? 'gold' : ''; clearTimeout(tipT); if (t) tipT = setTimeout(() => say2(''), 1900); }
let deckWas = '';
function news(w) {
  const o = word || { phase: '', cast: -1, on: 0, want: -1, frees: w.frees, hits: w.hits, swats: w.swats }; word = w;
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && w.phase === 'play' && !finger && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 18 && Math.abs(aim.down) < 13) aim.center();
  const more = w.on & ~o.on, less = o.on & ~w.on; if (more) { const k = Math.round(Math.log2(more & -more)); snd.hit(RUNES[k].id); flash(TEAM[1 - w.side].c); say2(GOT[k]); if (navigator.vibrate) navigator.vibrate([60, 40, 120]); if (!k) letGo(true); } else if (less && w.phase !== 'ready' && w.phase !== 'count') { snd.play('ding'); flash('#FFC93C'); say2(w.on ? 'One off!' : 'You’re yourself again!', true); }
  if (w.load >= 0 && w.cast === cast && o.cast !== w.cast) snd.cast(true); if (w.frees > o.frees) { flash('#FFC93C'); say2('You freed them!', true); } else if (w.swats > o.swats) say2('Swatted it back!', true); else if (w.hits > o.hits) say2('Got them!', true);
  if (w.phase !== o.phase && o.phase) { if (w.phase === 'play' && o.phase === 'count') snd.play('go'); if (w.phase === 'tug') { snd.play('alarm'); letGo(true); if (navigator.vibrate) navigator.vibrate(200); } if (w.phase === 'over') snd.play(w.won === w.side ? 'fanfare' : 'good'); } show();
}
function show() {
  const w = word; if (!w || page !== 'play') return; const T = TEAM[w.side], B = document.body, game = ['play', 'warm', 'grow', 'tug'].includes(w.phase), on = (k) => game && !!(w.on & 1 << k); B.style.setProperty('--c', T.c); B.style.setProperty('--d', T.d); B.style.setProperty('--a', TEAM[1 - w.side].d); $('side').textContent = SIDES[w.side]; $('again').hidden = finger || !['warm', 'ready', 'over'].includes(w.phase);
  let head = '', sub = '', deck = '', key = '', hold = 'Hold and draw', cls = ''; const book = (gold = -1) => { key = `b${gold}`; deck = `<div class="book">${RUNES.slice(0, MAY).map((r, i) => `<span class="${i === gold ? 'gold' : ''}">${runeSvg(i)}<b>${r.name}</b></span>`).join('')}</div>`; }, orb = (k, big) => { key = `o${k}${big}`; deck = `<div class="orb ${big ? 'big' : ''}">${runeSvg(k)}</div>`; };
  if (w.phase === 'over') { head = w.left ? `${SIDES[w.won]} takes it` : w.won === w.side ? `${SIDES[w.side]} wins!` : `${THEM(w)} wins`; sub = w.left ? 'Next round in a moment' : ''; key = `over${w.hits}|${w.swats}|${w.frees}`; deck = `<div class="sum"><span><b>${w.hits}</b>landed</span><span><b>${w.swats}</b>swatted</span><span><b>${w.frees}</b>freed</span></div>`; }
  else if (w.phase === 'count') { head = finger ? 'Get ready' : 'Point at the number'; book(); }
  else if (w.phase === 'ready') { head = `You’re with ${SIDES[w.side]}`; sub = 'Look at the big screen'; book(); }
  else if (w.phase === 'tug') { head = 'Push the giant!'; sub = `Before it lands on ${SIDES[w.side]}`; hold = 'TAP!'; cls = 'tugs'; key = 'tug'; deck = '<div class="rope"><i id="ropeAt">★</i></div>'; }
  else if (on(0)) { head = 'Pop your bubble!'; sub = 'Or shout for a friend'; hold = 'TAP!'; cls = 'stuckin'; key = `p${w.pop}`; deck = `<div class="count">${w.pop}</div>`; }
  else if (w.phase === 'grow') { head = w.load >= 0 ? `Giant ${RUNES[w.load].name}!` : 'One last giant!'; sub = 'Get your thumb ready'; if (w.load >= 0) orb(w.load, true); else { key = 'last'; deck = ''; } hold = 'Wait for it…'; }
  else if (w.aim === 's') { head = 'Swat it!'; sub = 'A spell is coming'; hold = 'TAP!'; cls = 'helps'; key = 'swat'; deck = ''; }
  else if (w.aim === 'h') { head = `Free ${w.name}!`; sub = 'Tap, tap, tap'; hold = 'TAP!'; cls = 'helps'; if (w.load >= 0) orb(w.load); else book(w.mate); }
  else if (w.load >= 0) { head = w.name ? `Tap to get ${w.name}` : 'Point at a rival'; sub = 'Or wait for a friend to draw the same'; orb(w.load); hold = 'TAP!'; cls = 'aims'; }
  else if (w.mate >= 0) { head = `Draw a ${RUNES[w.mate].name} too!`; sub = 'Together it’s giant'; book(w.mate); cls = 'hot'; }
  else { head = w.phase === 'warm' ? 'Practice. Draw one' : 'Draw a spell'; sub = w.on ? 'Shout for a friend to free you' : 'Then tap to throw it'; book(); }
  if ($('what').textContent !== head) $('what').textContent = head; if ($('sub').textContent !== sub) $('sub').textContent = sub; if ($('hold').textContent !== hold) $('hold').textContent = hold; if (key !== deckWas) { deckWas = key; $('deck').innerHTML = deck; } const r = $('ropeAt'); if (r) r.style.left = `${50 + w.g * .38}%`;
  ['tugs', 'stuckin', 'helps', 'aims', 'hot'].forEach((c) => B.classList.toggle(c, c === cls)); STICKS.slice(1).forEach((c, i) => B.classList.toggle(c, on(i + 1)));
  const shut = !game; pad.hidden = w.phase === 'over'; pad.classList.toggle('off', shut); if (shut || pad.hidden) { letGo(true); finId = null; } else size();
}
setInterval(() => { $('away').hidden = !line || page === 'name' || ms() - heardAt < 5000 || ms() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) { letGo(true); line.send(packWand(false, cast, rune, tap, 'z', no, 0, [])); } }); addEventListener('resize', size);

go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
