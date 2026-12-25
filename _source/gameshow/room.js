// Every big screen gets a room of its own, with a four-letter code, so two groups never meet. Nobody signs in: the device quietly
// gets an id from Firebase, and the database rules let only that id change the room. Players just need the code (it's in the QR).
import { getAuth, signInAnonymously, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { net, useRoom } from './net.js';
const KEY = 'gameshow-room', FRESH = 12 * 3600e3; // a room is for one party: half a day later the same device starts a new one
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so no words
const mem = { get: () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, set: (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode: a new room each time */ } } };
const pick = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % LETTERS.length]).join('');
export async function openRoom() {
  if (!net.live) { useRoom('DEMO'); return 'DEMO'; }
  const a = getAuth(net.app); await a.authStateReady();
  if (!a.currentUser) { await setPersistence(a, browserLocalPersistence).catch(() => {}); await signInAnonymously(a); }
  const me = a.currentUser.uid, old = mem.get();
  if (old) {
    useRoom(old); const [host, at] = await Promise.all([net.get('host'), net.get('at')]);
    if (host === me && net.now() - at < FRESH) { await net.raw({ [`g/rooms/${old}/at`]: net.now(), [`g/when/${old}`]: net.now() }); return old; }
    if (host === me) await net.raw({ [`g/rooms/${old}`]: null, [`g/when/${old}`]: null }).catch(() => {});
  }
  for (let i = 0; ; i++) {
    const c = pick(); useRoom(c);
    // The rules refuse a code that somebody else is using.
    try { await net.raw({ [`g/rooms/${c}`]: { host: me, at: net.now() }, [`g/when/${c}`]: net.now() }); mem.set(c); return c; } catch (e) { if (i > 5) throw e; }
  }
}
