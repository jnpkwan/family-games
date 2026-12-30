// One tiny data layer with two backends:
//  - Firebase Realtime Database, when gameshow/config.js is filled in
//  - a local demo store (localStorage + BroadcastChannel) that syncs tabs in one browser
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, query, orderByValue, endAt, limitToFirst, get, set, update, remove } from 'firebase/database';
import { gameTime, realClock } from './pause.js';

// The game shows share a Firebase project with other games. They only touch their own data:
//  - g/show holds the saved parties. Everybody can read them, only the owner's account can change them (edit.html)
//  - g/rooms/<CODE> is one group's game: its state, scores, players and photos. Only the device that opened the room writes the host's part
let code = '';
export const roomCode = () => code;
export const useRoom = (c) => { code = c; };
export const isCode = (c) => /^[A-Z]{4}$/.test(c);
const at = (p) => (['decks', 'active', 'hostCheck'].includes(p.split('/')[0]) ? `g/show/${p}` : `g/rooms/${code}/${p}`);
// ?demo plays on this browser only, so a rehearsal never reaches the real game.
export const rehearsal = /[?&]demo\b/.test(location.search);
const cfg = window.FIREBASE_CONFIG || {};
export const live = !rehearsal && !!(cfg.apiKey && !/PASTE/.test(cfg.apiKey) && cfg.databaseURL && !/PASTE/.test(cfg.databaseURL));

// The big screen, Passage's included (party.js), signs itself in without asking (room.js). It does that apart from the edit page, so the owner's own sign-in stays put.
const big = !!document.getElementById('stage') || !!window.PARTY_SCREEN;
function firebaseNet() {
  const app = big ? initializeApp(cfg, 'screen') : initializeApp(cfg);
  const db = getDatabase(app);
  let offset = 0;
  onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  const r = (p) => ref(db, at(p));
  return {
    live: true,
    now: () => Date.now() + offset,
    on: (p, cb) => onValue(r(p), (s) => cb(s.val()), (e) => console.error(p, e)),
    // For fast-moving data: the latest value, at most once every ms.
    slow(p, cb, ms) {
      let snap = null, t = 0;
      const off = onValue(r(p), (s) => { snap = s; if (!t) t = setTimeout(() => { t = 0; cb(snap.val()); }, ms); }, (e) => console.error(p, e));
      return () => { off(); clearTimeout(t); };
    },
    set: (p, v) => set(r(p), v),
    update: (p, v) => update(r(p), v),
    remove: (p) => remove(r(p)),
    get: (p) => get(r(p)).then((s) => s.val()),
    raw: (o) => update(ref(db), o),
    all: (p) => get(ref(db, p)).then((s) => s.val() || {}),
    // Rooms where nothing has happened since t, twenty at a time.
    quiet: (t) => get(query(ref(db, 'g/when'), orderByValue(), endAt(t), limitToFirst(20))).then((s) => Object.keys(s.val() || {})),
    onConn: (cb) => onValue(ref(db, '.info/connected'), (s) => cb(!!s.val())),
    app
  };
}

// The host's part goes up as text, so the database rules can cap its size.
const PACK = ['state', 'points', 'meta', 'info'];
function packed(n) {
  const read = (p, cb) => (PACK.includes(p) ? (v) => { let x = null; try { x = typeof v === 'string' ? JSON.parse(v) : null; } catch { /* not ours */ } cb(x); } : cb);
  return Object.assign({}, n, { on: (p, cb) => n.on(p, read(p, cb)), set: (p, v) => n.set(p, PACK.includes(p) && v != null ? JSON.stringify(v) : v) });
}

function localNet() {
  const KEY = 'gameshow-demo';
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;
  let tree = read();
  const subs = new Set();
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } }
  const parts = (p) => (p ? p.split('/').filter(Boolean) : []);
  function get(p) { let n = tree; for (const k of parts(p)) { if (n == null || typeof n !== 'object') return null; n = n[k]; } return n === undefined ? null : n; }
  function put(p, v) {
    const ks = parts(p);
    if (!ks.length) { tree = v || {}; return; }
    let n = tree;
    ks.slice(0, -1).forEach((k) => { if (n[k] == null || typeof n[k] !== 'object') n[k] = {}; n = n[k]; });
    if (v === null || v === undefined) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v));
  }
  function fire() { subs.forEach((s) => { const j = JSON.stringify(get(s.p)); if (j !== s.last) { s.last = j; s.cb(j === undefined ? null : JSON.parse(j)); } }); }
  // Each write re-reads the shared copy first, so tabs never overwrite each other's changes.
  function commit(apply) {
    tree = read(); apply(); 
    try { localStorage.setItem(KEY, JSON.stringify(tree)); } catch {}
    if (bc) bc.postMessage(1);
    fire();
  }
  const reload = () => { tree = read(); fire(); };
  if (bc) bc.onmessage = reload;
  window.addEventListener('storage', (e) => { if (e.key === KEY) reload(); });
  return {
    live: false,
    now: () => Date.now(),
    on(p, cb) { const s = { p, cb, last: undefined }; subs.add(s); const j = JSON.stringify(get(p)); s.last = j; cb(j === undefined ? null : JSON.parse(j)); return () => subs.delete(s); },
    slow(p, cb) { return this.on(p, cb); },
    set(p, v) { commit(() => put(p, v)); return Promise.resolve(); },
    update(p, obj) { commit(() => Object.entries(obj).forEach(([k, v]) => put(p ? `${p}/${k}` : k, v))); return Promise.resolve(); },
    get(p) { return Promise.resolve(get(p)); },
    remove(p) { commit(() => put(p, null)); return Promise.resolve(); },
    onConn: (cb) => cb(true),
    app: null
  };
}

const base = live ? packed(firebaseNet()) : localNet();
// real = what time it is. now = the game's own clock, which stands still while it's paused (pause.js).
base.real = base.now; base.now = () => gameTime(base.real()); realClock(base.real);
// Somebody else's board, shown on a player's phone (host.html?watch=<CODE>, see phone.js), only looks. It never writes anything.
export const watching = big ? new URLSearchParams(location.search).get('watch') || '' : '';
if (watching) ['set', 'update', 'remove', 'raw'].forEach((k) => { base[k] = () => Promise.resolve(); });
// A new game night in the same room: names, photos and scores go, the room and the saved parties stay.
export const net = Object.assign(base, { clear: () => Promise.all(['pics', 'here', 'players', 'ans', 'points', 'meta', 'state'].map((p) => base.remove(p))) });
