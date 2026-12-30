// Every big screen gets a room of its own, with a four-letter code, so two groups never meet. Nobody signs in: the device quietly
// gets an id from Firebase, and the database rules let only that id change the room. Players just need the code (it's in the QR).
import { initializeAuth, onAuthStateChanged, signInAnonymously, browserLocalPersistence, indexedDBLocalPersistence } from 'firebase/auth';
import { net, useRoom, roomCode } from './net.js';
const KEY = 'gameshow-room', HOUR = 3600e3, QUIET = 6 * HOUR; // a room left idle this long is deleted, names, scores and photos included. database.rules.json holds the same time (21600000)
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so no words
// Every tab keeps the id in the same place. Left to itself, Firebase moves it when a second tab opens, and the first tab, with the game on it, is signed out and can't save anything any more.
let auth = null; const signIn = () => auth || (auth = initializeAuth(net.app, { persistence: [browserLocalPersistence, indexedDBLocalPersistence] }));
const mem = { get: () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, set: (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode: a new room each time */ } } };
const pick = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % LETTERS.length]).join('');
const touch = (c) => { const t = net.real(); return net.raw({ [`g/rooms/${c}/at`]: t, [`g/when/${c}`]: t }); };
const close = (c) => net.raw({ [`g/rooms/${c}`]: null, [`g/when/${c}`]: null });
// The free Firebase plan has no timed jobs, so every big screen sweeps: when it opens, and every ten minutes after that.
// The rules only show, and only let go of, rooms that have been idle that long, and only for a time on the full hour. The saved parties aren't in a room.
async function sweep() { try { for (const c of await net.quiet(Math.floor((net.real() - 60e3) / HOUR) * HOUR - QUIET)) await close(c).catch(() => {}); } catch (e) { console.warn(e); } }
// While the big screen is open, the room stays. If it was swept away (a laptop asleep for hours), start again with a new one.
let closing = false;
export function stayOpen(lost = () => location.reload()) {
  if (!net.live) return; const c = roomCode();
  net.on('host', (v) => { if (!v && !closing) lost(); });
  if (auth) onAuthStateChanged(auth, (u) => { if (!u && !closing) lost(); }); // signed out after all: the page starts again and carries on
  sweep(); setInterval(() => { touch(c).catch(() => {}); sweep(); }, 600e3);
}
// The party's over: everything in the room goes, right now.
export async function closeRoom() { closing = true; if (!net.live) return net.clear(); await close(roomCode()); mem.set(''); }
export async function openRoom() {
  if (!net.live) { useRoom('DEMO'); return 'DEMO'; }
  const a = signIn(); await a.authStateReady();
  if (!a.currentUser) await signInAnonymously(a);
  const me = a.currentUser.uid, old = mem.get();
  if (old) {
    useRoom(old); const [host, at] = await Promise.all([net.get('host'), net.get('at')]);
    if (host === me && net.real() - at < QUIET) { await touch(old); return old; }
    if (host === me) await close(old).catch(() => {});
  }
  for (let i = 0; ; i++) {
    const c = pick(); useRoom(c);
    // The rules refuse a code that somebody else is using.
    const t = net.real(); try { await net.raw({ [`g/rooms/${c}`]: { host: me, at: t }, [`g/when/${c}`]: t }); mem.set(c); return c; } catch (e) { if (i > 5) throw e; }
  }
}
