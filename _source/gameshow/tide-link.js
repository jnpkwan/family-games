// How a phone steers without lag: a straight line from the phone to the big screen (WebRTC). On the same Wi-Fi it never leaves the room.
// The two find each other through the room in the database, at ans/rtc-<player>: the phone's offer in o0, o1…, the big screen's reply in r0, r1… The rules
// allow 80 characters a piece, so both travel in pieces. When no straight line can be made, the same messages go through the database: slower, but it plays.
//   j = the phone's stick, m = word from the big screen. Both only exist without a straight line.
// There are two lines side by side: 'pad' is quick and may lose a word, 'sure' never does. With no big screen the phone that leads answers instead, and uses both (tide-wire.js).
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }, PIECE = 76;
export const spot = (pid) => `ans/rtc-${pid}`;
const cut = (sdp, pre, id) => { const L = sdp.match(new RegExp(`[\\s\\S]{1,${PIECE}}`, 'g')) || [], o = {}; L.forEach((text, i) => { o[`${pre}${i}`] = { tk: `${id}.${L.length}`, text }; }); return o; };
// The whole text, once every piece of the same one is there.
function glue(v, pre) { const [id, n] = String(((v || {})[`${pre}0`] || {}).tk || '').split('.'); if (!(n > 0 && n < 80)) return null; let sdp = ''; for (let i = 0; i < n; i++) { const p = v[`${pre}${i}`]; if (!p || p.tk !== `${id}.${n}`) return null; sdp += p.text; } return { id, sdp }; }
// Every address is found first, so one message each way is enough.
const gathered = (pc, ms) => new Promise((yes) => { if (pc.iceGatheringState === 'complete') return yes(); const t = setTimeout(yes, ms); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); yes(); } }); });
const can = () => typeof RTCPeerConnection === 'function' && !/[?&]relay\b/.test(location.search); // ?relay tries it without

/* ---------- the phone's end ---------- */
// net = { on(path, f), update(path, v) }. hear(text) gets what the big screen says.
export function callScreen(net, me, hear) {
  let pc = null, ch = null, sure = null, lines = 0, id = '', off = null, dead = false, tries = 0, retry = 0, last = '', next = '', sentAt = 0, rtt = 0, wait = null, lastHeard = 0, took = '';
  const up = () => !!ch && ch.readyState === 'open' && performance.now() - lastHeard < 3000;
  const drop = () => { if (pc) { pc.onconnectionstatechange = null; pc.close(); } pc = ch = sure = null; };
  const again = (ms) => { clearTimeout(retry); if (!dead) retry = setTimeout(call, ms); };
  async function call() {
    if (!can() || dead) return; drop(); id = Math.random().toString(36).slice(2, 7); const mine = id, c = pc = new RTCPeerConnection(ICE), d = ch = c.createDataChannel('pad', { ordered: false, maxRetransmits: 0 });
    d.binaryType = 'arraybuffer'; const s = sure = c.createDataChannel('sure'); s.binaryType = 'arraybuffer'; s.onopen = () => { lines++; }; s.onmessage = (e) => { lastHeard = performance.now(); hear(e.data); };
    d.onopen = () => { tries = 0; lastHeard = performance.now(); clearTimeout(retry); };
    d.onmessage = (e) => { lastHeard = performance.now(); const t = e.data; if (t[0] === '!') rtt = rtt ? rtt * .8 + (performance.now() - t.slice(1)) * .2 : performance.now() - t.slice(1); else hear(t); };
    c.onconnectionstatechange = () => { if (c === pc && ['failed', 'closed'].includes(c.connectionState)) again(600); };
    try { await c.setLocalDescription(await c.createOffer()); await gathered(c, 1500); if (mine !== id || dead) return; await net.update(spot(me), cut(c.localDescription.sdp, 'o', id)); } catch (e) { console.warn('No straight line', e); }
    if (++tries < 6) again(6000 + tries * 3000); // no reply: ask again, a few times
  }
  off = net.on(spot(me), (v) => { const r = glue(v, 'r'); if (r && r.id === id && r.id !== took && pc) { took = r.id; pc.setRemoteDescription({ type: 'answer', sdp: r.sdp }).catch((e) => console.warn(e)); } if (!up() && v && v.m && v.m.text) hear(v.m.text); });
  call();
  // The line can go quiet without saying so: a locked phone, or a big screen that was reloaded.
  const watch = setInterval(() => { if (ch && ch.readyState === 'open') { if (performance.now() - lastHeard > 3000) { tries = 0; lastHeard = performance.now(); call(); } else ch.send(`!${performance.now().toFixed(1)}`); } }, 500);
  return {
    up, get rtt() { return up() ? rtt : 0; }, get lines() { return lines; }, ask(text) { if (sure && sure.readyState === 'open') sure.send(text); }, call() { tries = 0; call(); },
    // Straight: every time. Through the database: ten times a second, and only what changed.
    send(text) {
      if (up()) { try { ch.send(text); return; } catch { /* closing */ } }
      const now = performance.now(), go = () => { wait = null; if (dead || up()) return; sentAt = performance.now(); if (next !== last) { last = next; net.update(`${spot(me)}/j`, { text: next, t: Date.now() }); } }; next = text; if (wait) return; wait = setTimeout(go, Math.max(0, 100 - (now - sentAt)));
    },
    close() { dead = true; clearTimeout(retry); clearInterval(watch); clearTimeout(wait); if (off) off(); drop(); }
  };
}

/* ---------- the big screen's end ---------- */
// hear(pid, text, straight) gets every message from a phone. net = { update(path, v), remove(path) }.
// ask(pid, text) = something a phone wants to know for sure.
export function answerPhones(net, hear, ask = () => {}) {
  const L = {}, told = {}, near = {};
  const up = (pid) => !!(L[pid] && L[pid].ch && L[pid].ch.readyState === 'open');
  async function answer(pid, o) {
    if (L[pid]) L[pid].pc.close(); const pc = new RTCPeerConnection(ICE), l = L[pid] = { id: o.id, pc, ch: null, sure: null };
    pc.ondatachannel = (e) => { if (e.channel.label === 'sure') { l.sure = e.channel; l.sure.onmessage = (x) => ask(pid, String(x.data)); return; } l.ch = e.channel; l.ch.onopen = () => net.remove(spot(pid)); l.ch.onmessage = (x) => { near[pid] = performance.now(); const t = String(x.data); if (t[0] === '!') { try { l.ch.send(t); } catch { /* closing */ } } else hear(pid, t, true); }; };
    try { await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc, 1500); if (L[pid] === l) await net.update(spot(pid), cut(pc.localDescription.sdp, 'r', o.id)); } catch (e) { console.warn('No straight line', pid, e); }
  }
  return {
    // ans = everything the phones have written in the room.
    read(ans) { Object.keys(ans).forEach((k) => { if (!k.startsWith('rtc-')) return; const pid = k.slice(4), v = ans[k] || {}, o = can() && glue(v, 'o'); if (o && (!L[pid] || L[pid].id !== o.id)) answer(pid, o); if (v.j && v.j.text && !up(pid) && (told[pid] || {}).j !== v.j.text) { told[pid] = Object.assign({}, told[pid], { j: v.j.text }); near[pid] = 0; hear(pid, v.j.text, false); } }); },
    // Through the database only when it changed, and at most three times a second.
    tell(pid, text) { if (up(pid)) { try { L[pid].ch.send(text); return; } catch { /* closing */ } } const o = told[pid] = told[pid] || {}, now = performance.now(); if (o.m === text || now - (o.at || 0) < 330) return; o.m = text; o.at = now; net.update(`${spot(pid)}/m`, { text }); },
    // Bytes or text, only over a straight line. A phone that can't keep up misses a few of the quick ones.
    give(pid, data, sure) { const c = (L[pid] || {})[sure ? 'sure' : 'ch']; if (!c || c.readyState !== 'open' || (!sure && c.bufferedAmount > 6e4)) return; try { c.send(data); } catch { /* closing */ } },
    // Gone: it had a straight line, and nothing has come from it for five seconds, not even its heartbeat. A closed or locked phone. One that plays through the database only writes when something changes, so there silence says nothing.
    alive: (pid) => near[pid] > 0 && performance.now() - near[pid] < 5000, // its line is talking, whatever the list of who's here says
    gone: (pid) => near[pid] > 0 && performance.now() - near[pid] > 5000,
    up, close() { Object.values(L).forEach((l) => l.pc.close()); }
  };
}
