// The dashboard on the host's own phone (desk.js) tells the big screen what to do. Anybody with the room's code can write in the room, so every order is signed
// with a key that only sits in the QR code on the dashboard of the big screen. It's in the part of the address after the #, which is never sent to any server.
// An order travels as an answer nobody else uses: ans/ctl/<who> = { text: what to do, t: when, tk: the signature }. So it needs no database rule of its own.
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const makeKey = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export const isKey = (k) => /^[0-9a-f]{32}$/.test(k);
export async function sign(key, room, from, t, text) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(`${room}|${from}|${t}|${text}`))).slice(0, 16);
}
export const FRESH = 10000; // an order older than this is dropped, so nothing happens long after somebody pressed

// The big screen's end. run(op, args) does it. mine() = this is the screen that runs the game.
export function makeEar({ key, room, now, mine, remove, run }) {
  const seen = {}, last = {};
  return (orders) => Object.entries(orders || {}).forEach(async ([from, v]) => {
    if (!v || !mine() || seen[from] === v.tk) return; seen[from] = v.tk;
    const { t, tk, text } = v, good = key() && typeof text === 'string' && typeof t === 'number' && Math.abs(now() - t) < FRESH && t > (last[from] || 0) && (await sign(key(), room(), from, t, text)) === tk;
    remove(from); if (!good) return; last[from] = t; const [op, ...a] = text.split('|'); run(op, a);
  });
}

// The key belongs to the room, and this device keeps it. deskURL is what the QR code for the host's phone says.
export const deskKey = (code, demo) => { try { const o = JSON.parse(localStorage.getItem(`gameshow-desk${demo ? '-demo' : ''}`) || '{}'); return o.c === code ? o.k : ''; } catch { return ''; } };
export function deskURL(code, demo) {
  let k = deskKey(code, demo); if (!k) { k = makeKey(); try { localStorage.setItem(`gameshow-desk${demo ? '-demo' : ''}`, JSON.stringify({ c: code, k })); } catch { return ''; } }
  const u = new URL('desk.html', location.href); u.search = demo ? '?demo' : `?c=${code}`; u.hash = k; return u.href;
}
