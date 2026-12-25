import { DATABASE } from './config.js';
// Phones and projector talk through a small Firebase database (see config.js), using plain web requests and no sign-in.
// Each game has a four-letter room at rooms/CODE. database.rules.json lets anyone with the code use that room and nothing else.
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const DB = ((local && new URLSearchParams(location.search).get('db')) || DATABASE).replace(/\/+$/, '');
const url = (code, path) => `${DB}/rooms/${code}${path ? '/' + path : ''}.json`;
/** Phones need a database and the real website: the private preview and a saved file cannot reach one. */
export const canPair = !!DB && (local || (location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)));
export const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
export const newCode = () => Array.from({ length: 4 }, () => 'BCDFGHJKLMNPQRSTVWXZ'[Math.floor(Math.random() * 20)]).join('');

async function send(method, code, path, value) {
  const r = await fetch(url(code, path), { method, body: value === undefined ? undefined : JSON.stringify(value) });
  if (!r.ok) throw new Error(`Database said ${r.status}`);
}
export const put = (code, path, value) => send('PUT', code, path, value);
export const del = (code, path) => send('DELETE', code, path);

/** Keep a live copy of one spot in the room. cb(value) runs on every change; state(ok) says if we are connected. */
export function listen(code, path, cb, state = () => {}) {
  let es, tree = null, seen = Date.now(), over = false;
  const apply = (p, v, merge) => {
    const ks = p.split('/').filter(Boolean);
    if (!ks.length) { tree = merge ? { ...(tree || {}), ...v } : v; return; }
    if (tree === null || typeof tree !== 'object') tree = {};
    let n = tree;
    for (const k of ks.slice(0, -1)) n = n[k] = n[k] && typeof n[k] === 'object' ? n[k] : {};
    const k = ks.at(-1);
    if (merge) n[k] = { ...(n[k] || {}), ...v }; else if (v === null) delete n[k]; else n[k] = v;
  };
  const open = () => {
    if (over) return;
    es?.close(); seen = Date.now();
    es = new EventSource(url(code, path));
    const got = merge => e => { seen = Date.now(); const d = JSON.parse(e.data); apply(d.path, d.data, merge); state(true); cb(tree); };
    es.addEventListener('put', got(false)); es.addEventListener('patch', got(true));
    es.addEventListener('keep-alive', () => { seen = Date.now(); state(true); });
    es.onerror = () => state(false);
  };
  // Phones drop the line when they lock. Check on it, and pick it up again.
  const check = () => { if (!document.hidden && (es.readyState === 2 || Date.now() - seen > 45000)) open(); };
  const t = setInterval(check, 4000);
  document.addEventListener('visibilitychange', check); addEventListener('online', open);
  open();
  return () => { over = true; clearInterval(t); es.close(); document.removeEventListener('visibilitychange', check); removeEventListener('online', open); };
}

/** Stop the screen going to sleep while a game is on. */
export function stayAwake() {
  const on = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
  on(); document.addEventListener('visibilitychange', on);
}
