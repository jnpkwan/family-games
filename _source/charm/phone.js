// The phone in Charm: a wand. Hold a thumb on it, draw a shape in the air, let go. The phone itself works out which shape it was (runes.js), from every reading it has,
// so a slow connection never spoils a spell. The big screen decides what comes of it (rules.js).
// Somebody whose phone won't share its sensors draws with a finger on the glass instead, so nobody is left out.
/* global CHARM_VERSION */
import { basics } from '../basics/basics.js';
import { net, useRoom, isCode, rehearsal } from '../gameshow/net.js';
import { initial, keepAwake, watchConnection } from '../pointer/common.js';
import { callScreen } from '../gameshow/tide-link.js';
import { makeAim } from '../pointer/aim.js';
import { allow, listen as sense } from '../pointer/sensor.js';
import { MOST } from '../pointer/wire.js';
import { packWand, tellRead, nextCast } from './wire.js';
import { RUNES, read, FINE, GREAT } from './runes.js';
import { SIDES } from './rules.js';
import { TEAM, runeSvg, trail } from './art.js';
import { makeSound } from './sound.js';

const $ = (id) => document.getElementById(id), snd = makeSound(1.1), q = new URLSearchParams(location.search), code = rehearsal ? 'DEMO' : String(q.get('c') || '').toUpperCase(), ms = () => performance.now();
const mem = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
// Two phones in one browser only happen in the tests (?me=).
let me = rehearsal && q.get('me') ? `p${q.get('me')}` : mem.get('charm-me'); if (!/^p[a-z0-9]{1,12}$/.test(me)) { me = `p${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => (n % 36).toString(36)).join('')}`; mem.set('charm-me', me); }
// The middle doesn't follow the hand here: people draw beside it all the time. Every countdown sets it again instead.
const aim = makeAim({ lean: Infinity }); let page = '', line = null, how = 'z', no = 0, sent = [], word = null, heardAt = 0, name = '';
basics({ outside: { title: 'Charm', keep: ['c', 'demo'], card: 'linear-gradient(#33205A,#7A59B5 55%,#CDB2F0)' }, newest: { version: CHARM_VERSION, ready: () => page === 'name' } }); keepAwake();

const PAGES = ['name', 'line', 'play', 'help'];
function go(p) { page = p; PAGES.forEach((x) => { $(x).hidden = x !== p; }); document.body.dataset.page = p; if (p !== 'play') letGo(true); else size(); }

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
function armed(r) { if (r !== 'granted') { noSensor(r); return; } listen(); go('line'); how = 'a'; setTimeout(() => { if (!aim.heard && !finger) noSensor('silent'); }, 2500); }
$('retry').onclick = async () => { armed(await allow()); };
function noSensor(why) {
  $('why').innerHTML = why === 'denied' ? '<h1>Motion is off</h1><p>Your phone said no, so it can’t be the wand yet. Try again and tap <b>Allow</b>. If it doesn’t ask, close Safari completely and scan the code again.</p>' : why === 'tap' ? '<h1>One more tap</h1><p>Your phone asks to use motion. Tap <b>Allow</b>, and it’s your wand.</p>' : '<h1>No motion sensor</h1><p>This device doesn’t say how it moves. You can still draw with your finger.</p>'; $('retry').textContent = why === 'tap' ? 'Turn on motion' : 'Try again'; $('retry').hidden = !['tap', 'denied'].includes(why); how = 'z'; go('help');
}
$('finger').onclick = () => { finger = true; how = 'f'; go('play'); $('again').hidden = true; $('hold').textContent = 'Draw here with your finger'; snd.play('step'); show(); };
function connect() {
  if (line) return; line = callScreen(net, me, (t) => { const w = tellRead(t); if (!w) return; heardAt = ms(); news(w); });
  // Something has to be said now and then, also by somebody who isn't lined up yet.
  setInterval(() => { if (!document.hidden && ms() - sentAt > 200) send(); }, 200);
  // The big screen was reloaded: the line is gone without a word. Ask for a new one right away; until it's there the database does it.
  let was = false, asked = 0; setInterval(() => { const t = ms(); if (line.up()) { was = true; asked = t; } else if (was && !document.hidden && t - asked > 2500) { asked = t + 4000; line.call(); } }, 500);
}

/* ---------- where it points ---------- */
let listening = false, finger = false, sentAt = 0;
function listen() { if (listening) return; listening = true; sense((alpha, beta, gamma, t) => { if (finger) return; const w = aim.feed(alpha, beta, gamma, t); if (w === 'lost' && page === 'play') relock(); if (page !== 'play' || !aim.ready) return; say(aim.across, aim.down, t); }); }
function say(x, y, t) { no++; sent.push({ x, y, t }); if (sent.length > MOST) sent.shift(); if (pen) { const o = stroke[stroke.length - 1]; stroke.push([x, y, t]); if (o) snd.spark(Math.hypot(x - o[0], y - o[1]) / Math.max(1, t - o[2]) * 4); if (stroke.length > 900 || t - stroke[0][2] > 6500) letGo(); } send(t); }
function send(t = ms()) { if (!line) return; sentAt = t; line.send(packWand(pen, cast, scores, page === 'play' ? how : page === 'line' ? 'a' : 'z', no, line.rtt, line.up() ? sent.slice(-5) : sent)); }
function lock() { if (!aim.center()) { noSensor('silent'); return; } sent = []; how = 'p'; go('play'); snd.play('good'); show(); }
function relock() { how = 'a'; sent = []; $('lineTitle').textContent = 'Line up again'; go('line'); }
$('lock').onclick = lock; $('again').onclick = relock;

/* ---------- drawing ---------- */
const pad = $('pad'), ink = $('ink'), x2 = ink.getContext('2d'); let pen = false, stroke = [], cast = 0, scores = null, inkAt = 0, good = 0;
function size() { const k = Math.min(3, devicePixelRatio || 1), w = Math.round(pad.clientWidth * k), h = Math.round(pad.clientHeight * k); if (w && (ink.width !== w || ink.height !== h)) { ink.width = w; ink.height = h; } }
const spot = (e) => { const b = pad.getBoundingClientRect(), k = 42 / innerWidth; say((e.clientX - b.left - b.width / 2) * k, (e.clientY - b.top - b.height / 2) * k, ms()); };
let finId = null;
pad.addEventListener('pointerdown', (e) => { if (finId !== null) return; e.preventDefault(); finId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch { /* gone already */ } pen = true; stroke = []; good = 0; inkAt = ms(); pad.classList.add('on'); snd.start(); if (finger) { sent = []; spot(e); } send(); requestAnimationFrame(paint); });
pad.addEventListener('pointermove', (e) => { if (finger && pen && e.pointerId === finId) spot(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => pad.addEventListener(n, (e) => { if (e.pointerId === finId) { finId = null; letGo(); } }));
// Safari's loupe and its menu, which come when a thumb stays down.
['touchstart', 'contextmenu'].forEach((n) => pad.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
function letGo(drop) {
  if (!pen) return; pen = false; pad.classList.remove('on'); inkAt = ms(); if (drop) { stroke = []; return; }
  // A thumb tips the phone when it lands and when it leaves.
  let L = stroke; if (!finger && L.length > 14) { const a = L[0][2] + 50, b = L[L.length - 1][2] - 45; L = L.filter((p) => p[2] >= a && p[2] <= b); }
  const S = read(L); stroke = L; good = S ? Math.max(...S) : 0; if (!S && L.length < 5) return; scores = S || [0, 0, 0, 0, 0, 0]; if (good < .03) scores[5] = .03; // all zeros would mean: nothing drawn yet
  cast = nextCast(cast); send(); if (!S) say2('Bigger! Use your whole wrist');
}
function paint() {
  const t = ms(), w = ink.width, h = ink.height; x2.clearRect(0, 0, w, h); if (stroke.length > 1) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of stroke) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } const k = Math.min(w * .78 / Math.max(14, b - a), h * .74 / Math.max(10, d - c)), X = (a + b) / 2, Y = (c + d) / 2, fade = pen ? 1 : Math.max(0, 1 - (t - inkAt) / 900);
    if (fade > 0) trail(x2, stroke.map((p) => [w / 2 + (p[0] - X) * k, h / 2 + (p[1] - Y) * k]), w * .016, !pen && good < FINE ? '#8E7BB8' : !pen && good >= GREAT ? '#FFC93C' : TEAM[(word || {}).side || 0].c, fade); }
  if (pen || t - inkAt < 950) requestAnimationFrame(paint);
}

/* ---------- what the big screen says ---------- */
const HOW = { bubble: 'You’re in a bubble!', zap: 'Zapped!', frog: 'You’re a frog!', freeze: 'Frozen!', spin: 'So dizzy!', shrink: 'You shrank!' };
function flash(c) { const f = $('flash'); f.style.background = c; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
let tipT = 0; function say2(t, gold) { const e = $('tip'); e.textContent = t; e.className = gold ? 'gold' : ''; clearTimeout(tipT); if (t) tipT = setTimeout(() => say2(''), 1900); }
let cardWas = '', endAt = 0;
function news(w) {
  const o = word || { phase: '', cast: -1, out: 0, want: -1 }; word = w;
  // Everybody points at the number while it counts down, so each round starts lined up. Only for a phone that's held still and about there: one on a lap stays as it was.
  if (o.phase === 'count' && ['play', 'clash'].includes(w.phase) && how === 'p' && page === 'play' && aim.ready && aim.speed < 45 && Math.abs(aim.across) < 18 && Math.abs(aim.down) < 13) aim.center();
  if (w.cast !== o.cast && o.cast >= 0 && w.cast === cast) {
    const n = (RUNES[w.rune] || {}).name, great = good >= GREAT; if (w.what === 'cast') { snd.cast(great); say2(great ? `Steady hand! ${n} flies faster` : `${n}!`, great); } if (w.what === 'block') { snd.block(false); flash('#fff'); say2('Blocked!'); } if (w.what === 'back') { snd.block(true); flash('#FFC93C'); say2('Steady hand! Sent it back', true); } if (w.what === 'miss') { snd.miss(); say2('Fizzled. Draw it bigger'); } if (w.what === 'rest') say2('Too quick'); if (w.what === 'puff') say2('Nobody to aim at');
  }
  if (w.out > 0 && !(o.out > 0)) { snd.hit(w.how); flash(TEAM[1 - w.side].c); if (navigator.vibrate) navigator.vibrate([60, 40, 120]); } if (w.want >= 0 && o.want < 0) snd.play('touch');
  if (w.phase !== o.phase && o.phase) { if (w.phase === 'play' || w.phase === 'clash') snd.play('go'); if (w.phase === 'over') snd.play(w.won === w.side ? 'fanfare' : 'good'); } endAt = ms() + w.left; show();
}
function show() {
  const w = word; if (!w || page !== 'play') return; const T = TEAM[w.side]; document.body.style.setProperty('--c', T.c); document.body.style.setProperty('--d', T.d); document.body.style.setProperty('--a', TEAM[1 - w.side].d); document.body.dataset.side = w.side; $('side').textContent = SIDES[w.side];
  const calm = !['play', 'clash', 'count'].includes(w.phase); $('again').hidden = finger || !calm; let head = '', card = '', key = '';
  const book = () => `<div class="book n${w.may}">${RUNES.slice(0, w.may).map((r, i) => `<span>${runeSvg(i)}<b>${r.name}</b></span>`).join('')}</div>`;
  if (w.phase === 'over') { head = w.won === w.side ? `${SIDES[w.side]} wins!` : `${SIDES[1 - w.side]} wins`; key = `over${w.hits}|${w.blocks}`; card = `<div class="sum"><span><b>${w.hits}</b>damage</span><span><b>${w.blocks}</b>blocked</span></div>`; }
  else if (w.phase === 'count') { head = finger ? 'Get ready' : 'Point at the number'; key = `b${w.may}`; card = book(); }
  else if (w.phase === 'clash') { head = 'Hold it on your star'; key = 'clash'; card = '<div class="star"><svg viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><path d="M0-1 .24-.32.95-.31.38.12.59.81 0 .4-.59.81-.38.12-.95-.31-.24-.32Z" fill="#FFC93C" stroke="#fff" stroke-width=".14" stroke-linejoin="round"/></svg></div>'; }
  else if (w.phase === 'pause') { head = w.won === w.side ? 'You took that round!' : 'They took that round'; key = `b${w.may}`; card = book(); }
  else if (w.out > 0) { head = HOW[w.how] || 'Hit!'; key = `out${w.how}`; card = `<div class="out">${runeSvg(Math.max(0, RUNES.findIndex((r) => r.id === w.how)))}</div>`; }
  else if (w.want >= 0) { head = 'Block it! Draw this'; key = `want${w.want}|${w.of}`; card = `<div class="want"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle id="ringIn" cx="50" cy="50" r="46" pathLength="100"/></svg>${runeSvg(w.want)}</div>`; }
  else { head = w.phase === 'warm' ? 'Practice. Draw one' : 'Cast a spell'; key = `b${w.may}`; card = book(); }
  if ($('what').textContent !== head) $('what').textContent = head; if (key !== cardWas) { cardWas = key; $('card').innerHTML = card; } document.body.classList.toggle('danger', w.phase !== 'over' && w.want >= 0 && !(w.out > 0)); document.body.classList.toggle('charmed', w.out > 0); pad.hidden = w.phase === 'over' || (w.phase === 'clash' && !finger); const shut = w.phase === 'pause' || w.phase === 'count'; pad.classList.toggle('off', shut); if (shut || pad.hidden) { letGo(true); finId = null; } else size();
}
(function tick() { const r = $('ringIn'); if (r && word) r.style.strokeDashoffset = 100 - Math.max(0, Math.min(1, (endAt - ms()) / Math.max(1, word.of))) * 100; requestAnimationFrame(tick); })();
setInterval(() => { $('away').hidden = !line || page === 'name' || ms() - heardAt < 5000 || ms() - sentAt > 5000; }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && line) { letGo(true); line.send(packWand(false, cast, scores, 'z', no, 0, [])); } }); addEventListener('resize', size);

go('name'); watchConnection(net);
if (!rehearsal && !isCode(code)) { $('nameForm').hidden = true; $('lost').hidden = false; } else { useRoom(code); net.get('host').then((h) => { if (!rehearsal && !h) { $('nameForm').hidden = true; $('lost').hidden = false; } }).catch(() => {}); }
$('codeForm').onsubmit = (e) => { e.preventDefault(); const c = $('codeIn').value.trim().toUpperCase(); if (isCode(c)) { const u = new URL(location.href); u.search = `?c=${c}`; location.href = u.href; } };
