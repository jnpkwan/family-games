// The host's dashboard on their own phone: gameshow/desk.html?c=<CODE>#<key>. The QR code on the big screen's dashboard opens it.
// It shows what everybody in the room can see anyway. What it asks for is signed with the key (desk-wire.js), and the big screen does the work.
import { net, isCode, useRoom } from './net.js';
import { G, uid, keepAwake, watchConnection } from './common.js';
import { stayFresh, noZoom } from './fresh.js';
import { tag, watchFaces } from './faces.js';
import { makeDesk } from './desk-view.js';
import { qr, typeIt, share } from './invite.js';
import { sign, isKey, FRESH } from './desk-wire.js';

const root = document.getElementById('desk'), box = root.querySelector('.dk-body'), code = (new URLSearchParams(location.search).get('c') || '').toUpperCase(), key = location.hash.slice(1), from = `d${uid()}`, room = net.live ? code : 'DEMO', MINE = `ans/ctl/${from}`;
const D = { players: null, points: null, meta: null, here: {}, st: null, info: null }; let there = true;
const ready = () => D.players && D.points && D.meta;
const desk = makeDesk({
  root, remote: true, act: order,
  data: () => (there && ready() ? { run: D.run, players: D.players, points: D.points, meta: D.meta, here: D.here, st: D.st, N: G.night, now: () => net.now(), teams: ((D.info || {}).teams || []).map((t) => t.name), few: (D.info || {}).few } : null),
  join: () => ({ qr: qr(), typed: typeIt(), send: share }),
  extra: () => '<section><p class="dk-end">Clearing the scores and ending the night are only on the big screen.</p></section>'
});
let waiting = 0;
async function order(op, a) {
  const text = [op, ...a].join('|').slice(0, 80), t = net.now(); clearTimeout(waiting);
  const lost = () => { net.remove(MINE); desk.say('The big screen didn’t answer. Is the game open there, and is it awake?', 9000); };
  waiting = setTimeout(lost, FRESH - 3000);
  try { await net.set(MINE, { text, t, tk: await sign(key, room, from, t, text) }); } catch { clearTimeout(waiting); lost(); }
}
const stop = (h, p) => { there = false; box._h = ''; box.innerHTML = `<section class="dk-stop"><h3>${h}</h3><p>${p}</p></section>`; };
keepAwake(); noZoom(); watchConnection(net); stayFresh(() => false);
if ((net.live && !isCode(code)) || !isKey(key)) stop('Scan the code again', 'On the big screen, open Command center and tap “Use my phone for this”.');
else {
  useRoom(room); const mine = (v) => { try { if (net.live) localStorage.setItem('gameshow-remote', v); } catch { /* private mode */ } }; mine(JSON.stringify({ c: room, k: key })); // so the Players card on this phone's home page comes back here (lobby.js)
  root.querySelector('.dk-code').textContent = room;
  const on = (p, k, or, f = (v) => v) => net.on(p, (v) => { D[k] = f(v || or); if (there) desk.render(); });
  if (net.live) net.on('host', (v) => { if (!v) mine(''); if (!v) stop('This game is closed', 'Open a new one on the big screen, then scan its command center code.'); });
  on('players', 'players', {}, tag); on('points', 'points', {}); on('meta', 'meta', {}); on('here', 'here', {}); on('state', 'st', null); on('info', 'info', null);
  // What the big screen is doing, in its own words (brief in host.js).
  net.on('ans/desk/now', (v) => { const t = v && typeof v.text === 'string' ? v.text.split('|') : null; D.run = t && t.length > 4 ? { pips: t[0].replace(/[^01c]/g, ''), mid: !!t[1], hold: t[2], go: t[3], now: t[4], next: t[5] || '' } : null; if (there) desk.render(); });
  net.on(MINE, (v) => { if (!v) clearTimeout(waiting); }); watchFaces(net, desk.render); desk.render();
}

