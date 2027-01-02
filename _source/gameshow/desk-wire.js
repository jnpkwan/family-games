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


/* Which phones may run the night: two at most. This device keeps the list, with the key each of them came in with: { c: room, k: the code that's up, u: when it stops, on: [{ i: phone, k: its key, n: its name, t: since }] }.
   A phone scans, says hi, and takes a place. The code only works while it's up, and a minute longer for a phone that's still opening the page. Every time it's put up it's a new one.
   So whoever is taken off can't come back with the old code. What the phones need to know goes to ans/desk/on, without any key: the names, and who is on. */
export const MOST = 2, GRACE = 60000;
const tidy = (s, n) => String(s || '').replace(/[|~]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const readPhones = (v) => (v && typeof v.text === 'string' ? v.text.split('|').filter(Boolean).map((x) => { const [i, n] = x.split('~'); return { i, n: n || 'A phone' }; }) : null);
export function makeSeats({ room, demo, now, tell, changed = () => {} }) {
  const SLOT = `gameshow-desk${demo ? '-demo' : ''}`; let told = null;
  const read = () => { try { const o = JSON.parse(localStorage.getItem(SLOT) || '{}'); return o.c === room() ? Object.assign({ on: [] }, o) : { c: room(), on: [] }; } catch { return { c: room(), on: [] }; } };
  const save = (o) => { try { localStorage.setItem(SLOT, JSON.stringify(o)); dispatchEvent(new Event('seats')); /* ../basics/remote.js */ return true; } catch { return false; } };
  const works = (o) => (o.k && (!o.u || now() < o.u) ? o.k : '');
  const publish = (o = read()) => { const t = o.on.map((p) => `${p.i}~${p.n}`).join('|').slice(0, 80); if (t !== told) { told = t; tell('on', t); } };
  const shut = () => { const o = read(); if (o.k && !o.u) { o.u = now() + GRACE; save(o); } };
  return {
    phones: () => read().on, full: () => read().on.length >= MOST, any: () => { const o = read(); return !!(o.on.length || works(o)); },
    code: () => works(read()), keyOf: (i) => (read().on.find((p) => p.i === i) || {}).k || '',
    open() { const o = read(); o.k = makeKey(); o.u = 0; return save(o); }, shut,
    url() { const k = works(read()); if (!k) return ''; const u = new URL('desk.html', location.href); u.search = demo ? '?demo' : `?c=${room()}`; u.hash = k; return u.href; },
    // A page that just opened shows no code yet, so one that was still up stops soon. A phone from before there was a list gets ten minutes to say hi.
    start() { let o = {}; try { o = JSON.parse(localStorage.getItem(SLOT) || '{}'); } catch { /* nothing kept */ } if (o.c === room() && o.k && !o.on) save(Object.assign(o, { on: [], u: now() + GRACE * 10 })); else shut(); if (read().on.length) publish(); },
    take(i, k, kind, name) {
      const o = read(), was = o.on.find((p) => p.i === i), who = tidy(name, 18), n = tidy(who ? `${who}’s ${kind || 'phone'}` : kind || 'A phone', 30); if (!was && o.on.length >= MOST) return false;
      if (was) Object.assign(was, { k, n }); else o.on.push({ i, k, n, t: now() }); if (o.on.length >= MOST) o.k = ''; save(o); publish(o); changed(was ? '' : n); return true;
    },
    kick(i) { const o = read(), p = o.on.find((x) => x.i === i); if (!p) return; o.on = o.on.filter((x) => x !== p); o.k = o.k && !o.u ? makeKey() : ''; /* a code that's up turns into a new one */ save(o); publish(o); changed(''); }
  };
}

// The big screen's end. run(op, args) does it. mine() = this is the screen that runs the game. reply(who, word) answers a phone that says hi: ok, full (two others are on) or old (the code doesn't work any more).
export function makeEar({ seats, room, now, mine, remove, reply, run }) {
  const seen = {}, last = {};
  return (orders) => Object.entries(orders || {}).forEach(async ([from, v]) => {
    if (!v || !mine() || seen[from] === v.tk) return; seen[from] = v.tk;
    const { t, tk, text } = v, timely = typeof text === 'string' && typeof t === 'number' && Math.abs(now() - t) < FRESH && t > (last[from] || 0), [op, ...a] = timely ? text.split('|') : [], hi = op === 'hi'; let key = '';
    if (timely) for (const k of new Set([seats.keyOf(from), hi ? seats.code() : ''])) if (k && !key && (await sign(k, room(), from, t, text)) === tk) key = k;
    remove(from); if (key) last[from] = t;
    if (hi) return reply(from, key && seats.take(from, key, a[0], a[1]) ? 'ok' : seats.full() && !seats.keyOf(from) ? 'full' : 'old');
    if (!key || !seats.keyOf(from)) return; if (op === 'kick') return seats.kick(a[0]); run(op, a);
  });
}
