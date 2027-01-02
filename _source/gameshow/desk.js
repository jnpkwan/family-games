// The host's dashboard on their own phone: gameshow/desk.html?c=<CODE>#<key>. The QR code on the big screen's dashboard opens it.
// It shows what everybody in the room can see anyway. What it asks for is signed with the key (desk-wire.js), and the big screen does the work.
import { net, isCode, useRoom } from './net.js';
import { G, uid, kind, keepAwake, watchConnection } from './common.js';
import { start as basics } from './fresh.js';
import { tag, watchFaces } from './faces.js';
import { makeDesk, phoneList } from './desk-view.js';
import { qr, typeIt, share } from './invite.js';
import { sign, isKey, readPhones, FRESH } from './desk-wire.js';
import { makeRemote } from './desk-remote.js';

const root = document.getElementById('desk'), box = root.querySelector('.dk-body'), code = (new URLSearchParams(location.search).get('c') || '').toUpperCase(), hash = location.hash.slice(1), room = net.live ? code : 'DEMO';
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { /* private mode */ } return ''; }, FAR = net.live ? 'gameshow-remote' : 'gameshow-remote-demo';
// This phone keeps its number, so a reload doesn't take a second place. And the key that worked last, for a tab that still has an older one in its address.
const from = keep('gameshow-desk-id') || `d${uid()}`, MINE = `ans/ctl/${from}`; keep('gameshow-desk-id', from);
const kept = () => { try { const o = JSON.parse(keep(FAR) || 'null'); return o && o.c === room && isKey(o.k) ? o.k : ''; } catch { return ''; } };
let far = null; // this phone as the remote (desk-remote.js)
let key = hash, on = null, linked = false, greeted = false, hiT = 0;
const D = { players: null, points: null, meta: null, here: {}, st: null, info: null }; let there = true;
const ready = () => D.players && D.points && D.meta;
const desk = makeDesk({
  root, remote: true, act: (op, a) => (far && far.act(op)) || order(op, a), first: (d, btn) => (far ? far.section(btn) : ''),
  data: () => (there && linked && ready() ? { run: D.run, players: D.players, points: D.points, meta: D.meta, here: D.here, st: D.st, N: G.night, now: () => net.now(), teams: ((D.info || {}).teams || []).map((t) => t.name), few: (D.info || {}).few } : null),
  join: () => ({ qr: qr(), typed: typeIt(), send: share }),
  extra: (d, btn) => `<section><h3>Phones that run the night</h3>${(on || []).length > 1 ? '' : '<p>Only this one. Two is the most.</p>'}${phoneList(on || [], btn, from)}</section><section><p class="dk-end">Clearing the scores and ending the night are only on the big screen.</p></section>`
});
let waiting = 0;
async function order(op, a) {
  key = kept() || key;
  const text = [op, ...a].join('|').slice(0, 80), t = net.now(); clearTimeout(waiting);
  const lost = () => { net.remove(MINE); desk.say('The big screen didn’t answer. Is the game open there, and is it awake?', 9000); };
  waiting = setTimeout(lost, FRESH - 3000);
  try { await net.set(MINE, { text, t, tk: await sign(key, room, from, t, text) }); } catch { clearTimeout(waiting); lost(); }
}
const stop = (h, p) => { there = false; if (far) far.shut(); far = null; clearTimeout(hiT); if (kept() === key) keep(FAR, ''); box._h = ''; box.innerHTML = `<section class="dk-stop"><h3>${h}</h3><p>${p}</p></section>`; };
keepAwake(); basics({ title: 'Command center', hash: true, ready: () => true }); watchConnection(net);
if ((net.live && !isCode(code)) || !isKey(key)) stop('Scan the code again', 'On the big screen, open Command center and tap “Use my phone for this”.');
else {
  useRoom(room); addEventListener('hashchange', () => location.reload()); // another code, scanned into the same tab
  root.querySelector('.dk-code').textContent = room; far = makeRemote({ room, from, key: () => kept() || key, linked: () => linked, draw: () => desk.render() });
  const watch = (p, k, or, f = (v) => v) => net.on(p, (v) => { D[k] = f(v || or); if (there) desk.render(); });
  if (net.live) net.on('host', (v) => { if (!v) stop('This game is closed', 'Open a new one on the big screen, then scan its command center code.'); });
  watch('players', 'players', {}, tag); watch('points', 'points', {}); watch('meta', 'meta', {}); watch('here', 'here', {}); watch('state', 'st', null); watch('info', 'info', null);
  // Two phones at most (desk-wire.js). This one says hi until the big screen answers, and it's in as long as it's on the list.
  const hi = async () => { clearTimeout(hiT); if (!there || greeted) return; hiT = setTimeout(hi, 6000); const text = ['hi', kind(), keep('gameshow-name').replace(/\|/g, ' ')].join('|').slice(0, 80), t = net.now(); try { await net.set(MINE, { text, t, tk: await sign(key, room, from, t, text) }); } catch { /* it tries again */ } };
  net.on('ans/desk/on', (v) => { if (!there) return; const was = linked; on = readPhones(v); linked = !!on && on.some((p) => p.i === from); if (was && !linked && on) return stop('This phone was taken off', 'It can’t run the game any more. To use it again, open Command center on the big screen and scan the new code.'); desk.render(); });
  net.on(`ans/desk/${from}`, (v) => {
    if (!v || !there || greeted) return; net.remove(`ans/desk/${from}`);
    if (v.text === 'ok') { greeted = true; clearTimeout(hiT); keep(FAR, JSON.stringify({ c: room, k: key })); return; } // so the Players card on this phone's home page comes back here (lobby.js)
    if (v.text === 'old' && kept() && kept() !== key) { key = kept(); return hi(); }
    if (v.text === 'full') stop('Two phones already run this', 'On the big screen, open Command center and take one off. Then scan the new code there.'); else if (v.text === 'old') stop('Scan the code again', 'This code doesn’t work any more. On the big screen, open Command center and tap “Use my phone for this”.');
  });
  net.onConn((up) => { if (up) hi(); }); // by then it knows what time the others have
  // What the big screen is doing, in its own words (brief in host.js).
  net.on('ans/desk/now', (v) => { const t = v && typeof v.text === 'string' ? v.text.split('|') : null; D.run = t && t.length > 4 ? { pips: t[0].replace(/[^01c]/g, ''), mid: !!t[1], hold: t[2], go: t[3], now: t[4], next: t[5] || '' } : null; if (there) desk.render(); });
  net.on(MINE, (v) => { if (!v) clearTimeout(waiting); }); watchFaces(net, desk.render); desk.render();
}

