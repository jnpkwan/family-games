// A pointer game that's still a test opens a room of its own and never touches the one a game night uses on this computer (gameshow/room.js, same rules in the database). key = a name of its own for each game, or two games would end up in the same room.
// A room nobody has used for six hours is deleted by the next big screen of any game.
import { initializeAuth, signInAnonymously, browserLocalPersistence, indexedDBLocalPersistence } from 'firebase/auth';
import { net, useRoom, roomCode } from '../gameshow/net.js';
const QUIET = 6 * 3600e3, LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const memory = (KEY) => ({ get: () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, set: (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode: a new room each time */ } } });
const pick = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % LETTERS.length]).join('');
const touch = (c) => { const t = net.real(); return net.raw({ [`g/rooms/${c}/at`]: t, [`g/when/${c}`]: t }); };
export async function openRoom(key) {
  if (!/^[a-z]+-room$/.test(key || '') || key === 'gameshow-room') throw new Error('openRoom needs a key of its own, like spark-room'); const mem = memory(key);
  if (!net.live) { useRoom('DEMO'); return 'DEMO'; }
  const a = initializeAuth(net.app, { persistence: [browserLocalPersistence, indexedDBLocalPersistence] }); await a.authStateReady(); if (!a.currentUser) await signInAnonymously(a);
  const me = a.currentUser.uid, old = mem.get(), stay = (c) => { setInterval(() => touch(c).catch(() => {}), 600e3); return c; };
  if (old) { useRoom(old); const [host, at] = await Promise.all([net.get('host'), net.get('at')]); if (host === me && net.real() - at < QUIET) { await touch(old); return stay(old); } }
  for (let i = 0; ; i++) { const c = pick(); useRoom(c); const t = net.real(); try { await net.raw({ [`g/rooms/${c}`]: { host: me, at: t }, [`g/when/${c}`]: t }); mem.set(c); return stay(c); } catch (e) { if (i > 5) throw e; } }
}
export { roomCode };
