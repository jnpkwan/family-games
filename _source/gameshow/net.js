// One tiny data layer with two backends:
//  - Firebase Realtime Database, when gameshow/config.js is filled in
//  - a local demo store (localStorage + BroadcastChannel) that syncs tabs in one browser
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, update, remove } from 'firebase/database';

// The game shows can share a Firebase project with other games. They only touch their own data:
//  - what the host writes lives in g/show (only the host account may write there)
//  - what phones write lives in g/ans/show and g/draw/show-*, where the published rules already let phones write
const at = (p) => { const [a, ...rest] = p.split('/'); return a === 'draw' ? `g/draw/show-${rest.join('/')}` : ['players', 'ans'].includes(a) ? `g/ans/show/${p}` : `g/show/${p}`; };
// ?demo plays on this browser only, so a rehearsal never reaches the real game.
export const rehearsal = /[?&]demo\b/.test(location.search);
const cfg = window.FIREBASE_CONFIG || {};
export const live = !rehearsal && !!(cfg.apiKey && !/PASTE/.test(cfg.apiKey) && cfg.databaseURL && !/PASTE/.test(cfg.databaseURL));

function firebaseNet() {
  const app = initializeApp(cfg);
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
    // A new game night. Saved parties stay, and so do any other games in the project.
    clear: () => Promise.all(['g/draw/show-pics', 'g/draw/show-here', 'g/ans/show/players', 'g/ans/show/ans', 'g/show/points', 'g/show/meta', 'g/show/state'].map((p) => remove(ref(db, p)))),
    onConn: (cb) => onValue(ref(db, '.info/connected'), (s) => cb(!!s.val())),
    app
  };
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
    clear() { commit(() => ['draw', 'players', 'ans', 'points', 'meta', 'state'].forEach((p) => put(p, null))); return Promise.resolve(); },
    remove(p) { commit(() => put(p, null)); return Promise.resolve(); },
    onConn: (cb) => cb(true),
    app: null
  };
}

export const net = live ? firebaseNet() : localNet();
