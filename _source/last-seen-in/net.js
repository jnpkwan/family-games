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

async function send(method, code, path, value, leaving) {
  const r = await fetch(url(code, path), { method, body: value === undefined ? undefined : JSON.stringify(value), keepalive: !!leaving });
  if (!r.ok) throw new Error(`Database said ${r.status}`);
}
/** leaving: finish sending even if the page is being put away. */
export const put = (code, path, value, leaving) => send('PUT', code, path, value, leaving);
export const del = (code, path) => send('DELETE', code, path);

// A room only lives while somebody has it open. seen/CODE holds the last sign of life; six quiet hours later the next person to open the game clears it away.
const QUIET = 6 * 3600e3, BEAT = 10 * 60e3;
const seenAt = (code, method, body) => fetch(`${DB}/seen/${code}.json`, { method, body }).then(r => { if (!r.ok) throw new Error(`Database said ${r.status}`); });
const beat = code => seenAt(code, 'PUT', '{".sv":"timestamp"}').catch(e => console.warn('Could not mark the room as open', e));
/** The game is over for everybody: nothing of it stays behind. */
export async function wipe(code, paths) {
  await Promise.all(paths.map(p => del(code, p)));
  await seenAt(code, 'DELETE');
}
/** Clear away rooms nobody has had open for six hours. The rules check the time again, so a room that is in use is safe. */
export async function sweep() {
  if (!canPair) return;
  try {
    // Nobody may list rooms that are in use: the database only answers this one question, asked on the hour.
    const now = Date.now(), r = await fetch(`${DB}/seen.json?orderBy="$value"&endAt=${now - now % 3600e3 - QUIET}&limitToFirst=50`);
    if (!r.ok) throw new Error(`Database said ${r.status}`);
    for (const code of Object.keys((await r.json()) || {})) if (cleanCode(code) === code) { await del(code); await seenAt(code, 'DELETE'); }
  } catch (e) { console.warn('Old rooms were not cleared this time', e); }
}

/** Keep a live copy of one spot in the room. cb(value) runs on every change; state(ok) says if we are connected. */
export const listen = (code, path, cb, state) => stream(url(code, path), cb, state, () => beat(code));
/** What the big screen is showing, when it shares one code with Carat and Chorus (gameshow/party.js). Their rooms are kept alive by the big screen. */
export const followParty = (code, cb) => stream(shared(code, 'state'), cb);
export const shared = (code, path) => `${DB}/g/rooms/${code}/${path}.json`;
/** The most people in one game, the lead included. Carat and Chorus hold as many. */
export const MOST = 20;
export function stream(address, cb, state = () => {}, sign = () => {}) {
  let es, tree = null, seen = Date.now(), over = false, beaten = 0;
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
    es = new EventSource(address);
    const got = merge => e => { seen = Date.now(); const d = JSON.parse(e.data); apply(d.path, d.data, merge); state(true); cb(tree); };
    es.addEventListener('put', got(false)); es.addEventListener('patch', got(true));
    es.addEventListener('keep-alive', () => { seen = Date.now(); state(true); });
    es.onerror = () => state(false);
  };
  // Phones drop the line when they lock. Check on it, and pick it up again.
  const alive = () => { if (!document.hidden && Date.now() - beaten > BEAT) { beaten = Date.now(); sign(); } };
  const check = () => { alive(); if (!document.hidden && (es.readyState === 2 || Date.now() - seen > 45000)) open(); };
  const t = setInterval(check, 4000);
  document.addEventListener('visibilitychange', check); addEventListener('online', open);
  open(); alive();
  return () => { over = true; clearInterval(t); es.close(); document.removeEventListener('visibilitychange', check); removeEventListener('online', open); };
}

/** Stop the screen going to sleep while a game is on. */
export function stayAwake() {
  const on = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
  on(); document.addEventListener('visibilitychange', on);
}
