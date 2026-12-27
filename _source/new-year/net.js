// The database, over plain web requests: no open connections, so any number of cousins can play at once.
// With ?demo in the address it's a pretend one on this phone, with the same rules.
import { DB, OPEN, CLOSE } from './content.js';
const STAMP = { '.sv': 'timestamp' };
export const demo = !DB || /[?&]demo\b/.test(location.search);
const base = (typeof window !== 'undefined' && window.NY_DB) || DB; // the tests point it at a database of their own
let offset = 0;
export const now = () => Date.now() + offset;
const learn = (t) => { if (typeof t === 'number') offset = t - Date.now(); };

class Refused extends Error {}
async function ask(path, opt = {}) {
  const c = window.AbortController ? new AbortController() : null, t = c && setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(`${base}/${path}.json${window.NY_NS || ''}`, Object.assign({ cache: 'no-store' }, c ? { signal: c.signal } : {}, opt));
    if (r.status === 401 || r.status === 403 || r.status === 400) throw new Refused();
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}
const real = { get: (p) => ask(p), put: (p, v) => ask(p, { method: 'PUT', body: JSON.stringify(v) }) };

/* ---------- the pretend one ---------- */
let mem = null;
const read = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem('ny-demo')); } catch { /* fine */ } if (!mem) { mem = { players: {}, plays: {} }; seed(mem); } return mem; };
function seed(t) {
  // Made-up players, so there's somebody to beat.
  [['Lola Remy', 2, 700, 420, 610], ['Lolo Ben', 2, 640, 380, 700], ['Tita Baby', 3, 820, 640, 720], ['Tito Boy', 3, 760, 590, 800], ['Tita Marissa', 3, 690, 700, 650], ['Kuya Jun', 4, 790, 830, 870], ['Ate Trina', 4, 850, 860, 760], ['Migs', 4, 620, 890, 840], ['Bea', 5, 540, 840, 790], ['Paolo', 5, 610, 870, 700]].forEach(([name, gen, a, b, c], i) => {
    const p = `pdemo0000${i}`, s = Date.now() - 9e6 + i * 4e5; t.players[p] = { name, gen, at: s }; t.plays[p] = {}; const put = (k, v) => { t.plays[p][k] = { s, k: 'x', p: v, d: '', f: s + 2e5 }; };
    put('t1', a); [-20, 5, 15].forEach((d, j) => put(`h${j + 1}`, b + d)); if (i % 5 !== 4) [-30, 10, 20].forEach((d, j) => put(`k${j + 1}`, c + d));
  });
}
const walk = (p) => p.split('/').reduce((n, k) => (n == null ? null : n[k]), read());
const pretend = {
  get: async (p) => JSON.parse(JSON.stringify(walk(p) === undefined ? null : walk(p))),
  put: async (p, v) => {
    const ks = p.split('/'), last = ks.pop(); v = JSON.parse(JSON.stringify(v), (k, x) => (x && x['.sv'] ? Date.now() : x)); const old = walk(p);
    if (ks[0] === 'plays' && old && (old.p !== undefined || (v.p === undefined && Date.now() < old.s + 300000))) throw new Refused();
    let n = read(); ks.forEach((k) => { n = n[k] = n[k] || {}; }); n[last] = v; try { localStorage.setItem('ny-demo', JSON.stringify(mem)); } catch { /* fine */ } return v;
  }
};
const db = demo ? pretend : real;

export async function load() {
  const [players, plays, settings, out] = await Promise.all([db.get('players'), db.get('plays'), db.get('settings'), db.get('out')]), S = settings || {}, gone = out || {}, P = {};
  Object.keys(players || {}).forEach((p) => { if (players[p] && players[p].name && !gone[p]) P[p] = players[p]; });
  return { players: P, plays: plays || {}, out: gone, open: demo ? 0 : +S.open || OPEN, close: demo ? Date.now() + 9e8 : +S.close || CLOSE };
}
export async function join(pid, name, gen) { const v = await db.put(`players/${pid}`, { name, gen: +gen, at: STAMP }); learn(v.at); return v; }
export const refused = (e) => e instanceof Refused;

// Using up a try happens before the game starts, so leaving a bad one halfway doesn't give it back.
export async function start(pid, slot) {
  const path = `plays/${pid}/${slot}`, k = Math.random().toString(36).slice(2, 12);
  try { const v = await db.put(path, { s: STAMP, k }); learn(v.s); return v; }
  catch (e) {
    // The answer can get lost on a bad signal after it was saved. Then it's ours: play on.
    const v = await db.get(path).catch(() => null); if (v && v.k === k && v.p === undefined) return v;
    throw e;
  }
}
// A finished score waits on this phone until the database has it, through dead spots and reloads.
const KEY = demo ? 'ny-demo-unsent' : 'ny-unsent'; let queue = [];
try { queue = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* fine */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(queue)); } catch { /* fine */ } };
export const unsent = () => queue.length;
export const waiting = () => queue.map((q) => ({ path: q.path, v: q.v }));
let sending = null;
export function finish(pid, slot, was, p, d) { queue.push({ path: `plays/${pid}/${slot}`, v: { s: was.s, k: was.k, p, d, f: STAMP } }); keep(); return flush(); }
export function flush() {
  if (!sending) sending = (async () => {
    while (queue.length) {
      const q = queue[0];
      try { await db.put(q.path, q.v); }
      catch (e) { if (!refused(e)) return false; } // no signal: try again later. Refused: it's already there, or far too late
      queue.shift(); keep();
    }
    return true;
  })().finally(() => { sending = null; });
  return sending;
}
