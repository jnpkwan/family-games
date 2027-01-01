// The players' lobby: gameshow/lobby.html, the small Players card on the home page. It shows the code to join and who is in, without opening a game.
// It's the same room the games on this device use (room.js), so whoever comes in here is in every game after it. The list and its buttons are the dashboard's (desk-view.js).
// It never touches a game that was left open: it only tells the phones to wait when there's nothing on.
import { net, roomCode, rehearsal } from './net.js';
import { G, uid, esc, keepAwake, watchConnection } from './common.js';
import { stayFresh, noZoom, VERSION } from './fresh.js';
import { sureTaps } from './sure.js';
import { openRoom, stayOpen, closeRoom } from './room.js';
import { tag, watchFaces, initial, dropFace } from './faces.js';
import { qr, qrOf, typeIt, share } from './invite.js';
import { makeDesk, quietOnes, phoneCard } from './desk-view.js';
import { makeEar, makeSeats } from './desk-wire.js';
import { bank, takeOut, restore, merge, roster, slim, fit, pastGame } from './ledger.js';
import { PLAYED } from './quick-rules.js';

const $ = (id) => document.getElementById(id), HOME = `../${rehearsal ? '?demo' : ''}`, TAB = uid(), D = { players: null, points: null, meta: null, here: {}, st: undefined };
const mem = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
let tookOut = null, kept = null, wiping = false, phoneCode = false;
const KEPT = 'gameshow-kept', keep = (v) => { kept = v; try { if (v) sessionStorage.setItem(KEPT, JSON.stringify(v)); else sessionStorage.removeItem(KEPT); } catch { /* only until this page closes, then */ } };
try { kept = JSON.parse(sessionStorage.getItem(KEPT) || 'null'); } catch { /* nothing kept */ }
const ready = () => !!D.players && !!D.points && !!D.meta && D.st !== undefined, any = () => Object.values(D.points || {}).some((r) => r && Object.values(r).some(Boolean));
const book = (b) => { const x = slim(b, ''); D.points = x.points; D.meta = fit(x.meta, ''); net.set('points', D.points); net.set('meta', D.meta); desk.render(); };
const wait = () => { const t = net.now(); D.st = { key: 'menu', run: (D.st && D.st.run) || `r${Date.now().toString(36)}`, phase: 'show', t0: t, at: t, limit: 0, ref: TAB, v: VERSION }; return net.set('state', D.st); };
const drop = (p) => { net.remove(`players/${p}`); dropFace(net, p); };

// The phones that may run the night (desk-wire.js). One that comes in puts the code away by itself.
const seats = makeSeats({ room: roomCode, demo: rehearsal, now: () => net.now(), tell: (k, text) => net.set(`ans/desk/${k}`, { text, t: net.now() }), changed: (n) => { if (n) { phoneCode = false; seats.shut(); desk.say(`${esc(n)} can run the game now.`); } desk.render(); } });
const showCode = (on) => { if (on === phoneCode) return; phoneCode = on; if (on) seats.open(); else seats.shut(); };
const desk = makeDesk({ root: $('desk'), lobby: true, act: run,
  data: () => (ready() ? { players: D.players, points: D.points, meta: D.meta, here: D.here, st: D.st, N: G.night, now: () => net.now(), teams: [], back: tookOut && tookOut.name, wiped: !!kept && !any(), scored: any() } : null),
  extra: (d, btn) => phoneCard({ seats, up: phoneCode, qrOf, btn, line: 'The same list on your own phone. It works while this page or a game is open here.' }),
  last: (d, btn) => `${d.scored ? btn('unscore', 'Clear the scores', 'Clear everybody’s points?<small>Everybody stays in</small>', 'red') : ''}${btn('close', 'End the night', 'Delete the names, scores and photos?<small>This can’t be undone</small>', 'red')}` });

// away = it came from the host's phone. Whatever wipes something only works here.
function run(op, a = [], away) {
  if (!ready() || wiping) return; const [x, y] = a, { players, points, meta } = D;
  if (op === 'phone' && !away) showCode(!phoneCode); if (op === 'kick') seats.kick(x);
  if (op === 'name' && players[x] && y) { const n = a.slice(1).join(' ').trim().slice(0, 24), same = Object.keys(players).some((p) => p !== x && players[p] && String(players[p].name).toLowerCase() === n.toLowerCase()); if (n && !same) net.update(`players/${x}`, { name: n, av: initial(n) }); }
  if (op === 'out' && players[x]) drop(x);
  if (op === 'free' && players[x]) { net.update(`players/${x}`, { team: 'free' }); net.remove(`here/${x}`); }
  if (op === 'sweep') quietOnes({ players, here: D.here, now: () => net.now() }).forEach(drop);
  if (op === 'same' && x !== y && players[y] && (players[x] || (meta.who || {})[x])) same(x, y);
  if (op === 'drop') { const t = takeOut({ points, meta }, x); tookOut = Object.assign(t.back, { name: pastGame(x) || x }); book(t); }
  if (op === 'undrop' && tookOut) { const t = tookOut; tookOut = null; book(restore({ points, meta }, t)); }
  if (op === 'unscore' && !away && any()) { const all = PLAYED.reduce((o, g) => bank(o, g), { points, meta }); keep({ points: all.points, meta: { win: all.meta.win, who: meta.who } }); tookOut = null; book({ points: {}, meta: Object.assign({}, meta, { win: {}, done: {}, log: {}, who: {} }) }); }
  if (op === 'unfresh' && !away && kept) back(); if (op === 'close' && !away) shut();
  desk.render();
}
function same(from, to) { book(merge({ points: D.points, meta: D.meta }, from, to)); if (D.players[from]) drop(from); }
function back() {
  const o = kept; keep(null); if (any()) return;
  book({ points: o.points, meta: Object.assign({}, D.meta, { win: Object.assign({}, D.meta.win, o.meta.win), who: Object.assign({}, o.meta.who, D.meta.who) }) }); desk.say('Everybody has their points back.');
}
async function shut() { desk.say('Closing…', 0); wiping = true; keep(null); try { await closeRoom(); location.href = HOME; } catch { wiping = false; desk.say('Not closed. Check the internet and try again.'); } }
// Somebody who comes back under the same name gets their points, here too (ledger.js).
let rosterT = 0; const names = () => { clearTimeout(rosterT); rosterT = setTimeout(() => { if (!ready() || wiping || !(D.st && D.st.key === 'menu')) return; const r = roster(D, D.players); if (r.who) { D.meta = Object.assign({}, D.meta, { who: r.who }); net.set('meta', D.meta); } r.back.forEach(([old, now]) => same(old, now)); }, 80); };
// The host's phone sends its orders here while no game is open. A game that's running answers them itself.
const hear = makeEar({ seats, room: () => (net.live ? roomCode() : 'DEMO'), now: () => net.now(), mine: () => ready() && !!D.st && ['menu', 'lobby'].includes(D.st.key), remove: (who) => net.remove(`ans/ctl/${who}`), reply: (who, text) => net.set(`ans/desk/${who}`, { text, t: net.now() }), run: (op, a) => run(op, a, true) });

function open() {
  $('way').innerHTML = '<h1>Players</h1><p id="msg">Opening your room…</p>';
  openRoom().then(() => {
    $('way').innerHTML = `<h1>Scan to join</h1><div class="lb-qr">${qr()}</div><p>${typeIt()}</p><button type="button" id="send">Send the link</button>`; $('send').onclick = () => share();
    const on = (p, k, or, f = (v) => v) => net.on(p, (v) => { D[k] = f(v || or); if (['players', 'points', 'meta', 'st'].includes(k)) names(); desk.render(); });
    on('players', 'players', {}, tag); on('points', 'points', {}); on('meta', 'meta', {}); on('here', 'here', {}); seats.start(); net.on('ans/ctl', hear);
    net.on('state', (v) => { D.st = v || null; if (!v && !wiping) wait(); names(); desk.render(); }); watchFaces(net, desk.render);
    stayOpen(() => location.reload());
  }).catch((e) => { console.warn(e); $('way').innerHTML = '<h1>Players</h1><p>The room couldn’t open. Check the internet.</p><button type="button" id="again">Try again</button>'; $('again').onclick = open; });
}
$('up').href = HOME; keepAwake(); noZoom(); sureTaps(); watchConnection(net); stayFresh(() => wiping);
// Two devices with a room each would split the family. So the host's own phone goes to its dashboard, and a phone that only ever joined is asked first.
const far = (() => { try { return JSON.parse(mem('gameshow-remote') || 'null'); } catch { return null; } })();
if (net.live && !mem('gameshow-room') && far && far.c && far.k) location.replace(`desk.html?c=${far.c}#${far.k}`);
else if (net.live && !mem('gameshow-room') && mem('gameshow-name')) {
  $('way').innerHTML = '<h1>Is this the device that runs the games?</h1><p>One device keeps the room, such as the laptop on the TV. Everybody else joins it.</p><button type="button" id="yes">Yes, open a room here</button><a class="b quiet" href="./">No, I have a code to join</a>'; $('yes').onclick = open;
} else open();
