// The database, over plain web requests: no open connections, so any number of cousins can play at once.
// ?demo&end shows the ending with a made-up family (mock.js). Everybody else, whatever is in the address, plays the real thing.
// On a computer that runs its own copy of the site, ?demo is a pretend database with the same rules, for the tests.
import { DB, OPENS, CLOSE } from './content.js';
import { proper } from './score.js';
import { mock } from './mock.js';
const STAMP = { '.sv': 'timestamp' };
const asks = (r) => r.test(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const preview = asks(/[?&]demo\b/) && asks(/[?&]end(&|$)/), demo = !DB || preview || (local && asks(/[?&]demo\b/));
const ended = /[?&]end\b/.test(location.search);
const base = (typeof window !== 'undefined' && window.NY_DB) || DB; // the tests point it at a database of their own
let offset = 0;
export const now = () => Date.now() + offset;
const learn = (t) => { if (typeof t === 'number') offset = t - Date.now(); };

// A phone's own clock can be hours off, and then the games would open or close at the wrong time on it. The site's server says what time it really is.
// It never holds anything up for long: without an answer, the phone's own clock has to do.
let checked = 0;
const setClock = () => {
  if (demo || Date.now() - checked < 6e5 && checked <= Date.now()) return null; checked = Date.now();
  return Promise.race([new Promise((ok) => setTimeout(ok, 2500)), fetch(`${location.pathname}?t=${Date.now()}`, { method: 'HEAD', cache: 'no-store' }).then((r) => { const d = Date.parse(r.headers.get('date')) + 500 - Date.now(); if (d) offset = Math.abs(d) < 5000 ? 0 : d; }).catch(() => { checked = 0; })]);
};

class Refused extends Error {}
async function ask(path, opt = {}, more = '') {
  const c = window.AbortController ? new AbortController() : null, t = c && setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(`${base}/${path}.json${window.NY_NS || ''}${more && (window.NY_NS ? '&' : '?') + more}`, Object.assign({ cache: 'no-store' }, c ? { signal: c.signal } : {}, opt));
    if (r.status === 401 || r.status === 403 || r.status === 400) throw new Refused();
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}
const real = { get: (p) => ask(p), keys: async (p) => Object.keys(await ask(p, {}, 'shallow=true') || {}), put: (p, v) => ask(p, { method: 'PUT', body: JSON.stringify(v) }) };

/* ---------- the pretend one ---------- */
let mem = null;
const read = () => { if (mem) return mem; if (preview) { mem = { players: {}, plays: {}, faces: {} }; mock(mem); return mem; } try { mem = JSON.parse(localStorage.getItem('ny-demo2')); } catch { /* fine */ } if (!mem) { mem = { players: {}, plays: {}, faces: {} }; seed(mem); } return mem; };
function seed(t) {
  // Made-up players, so there's somebody to beat.
  [['Tita Baby', 3, 830, 640, 720], ['Tito Boy', 3, 760, 590, 800], ['Tita Marissa', 3, 690, 700, 650], ['Kuya Jun', 4, 790, 830, 870], ['Ate Trina', 4, 850, 760, 760], ['Migs', 4, 620, 890, 640], ['Bea', 5, 540, 840, 790], ['Paolo', 5, 610, 870, 700], ['Sofia', 5, 480, 910, 860]].forEach(([name, gen, a, b, c], i) => {
    const p = `pdemo0000${i}`, s = Date.now() - 9e6 + i * 9e5; t.players[p] = { name, gen, at: s }; t.plays[p] = {}; const put = (k, v, m) => { t.plays[p][k] = { s, k: 'x', p: v, d: '', f: s + m * 6e4 }; };
    put('t1', a, 3); put('h1', b - 60, 6); put('h2', b, 9); if (i % 5 !== 4) put('k1', c, 14);
  });
}
const walk = (p) => p.split('/').reduce((n, k) => (n == null ? null : n[k]), read());
const pretend = {
  keys: async (p) => Object.keys(walk(p) || {}),
  get: async (p) => JSON.parse(JSON.stringify(walk(p) === undefined ? null : walk(p))),
  put: async (p, v) => {
    const ks = p.split('/'), last = ks.pop(); v = JSON.parse(JSON.stringify(v), (k, x) => (x && x['.sv'] ? Date.now() : x)); const old = walk(p);
    if (ks[0] === 'plays' && old && (old.p !== undefined || (v.p === undefined && Date.now() < old.s + 300000))) throw new Refused();
    let n = read(); ks.forEach((k) => { n = n[k] = n[k] || {}; }); n[last] = v; try { localStorage.setItem('ny-demo2', JSON.stringify(mem)); } catch { /* fine */ } return v;
  }
};
const db = demo ? pretend : real;

// `settings/open` opens all the games at once, for testing. The rules follow it too, and without it each game waits for its day.
export async function load() {
  const [players, plays, settings, out, faced, here] = await Promise.all([db.get('players'), db.get('plays'), db.get('settings'), db.get('out'), db.keys('faces'), db.get('here').catch(() => null), setClock()]), S = settings || {}, gone = out || {}, P = {};
  Object.keys(players || {}).forEach((p) => { if (players[p] && players[p].name && !gone[p]) P[p] = { ...players[p], name: proper(players[p].name) }; });
  return { players: P, plays: plays || {}, here: plain(here), out: gone, faced, opens: demo ? {} : +S.open ? Object.fromEntries(Object.keys(OPENS).map((g) => [g, +S.open])) : OPENS, close: demo ? Date.now() + (ended ? -36e5 : 9e8) : +S.close || CLOSE };
}
export async function join(pid, name, gen) { const v = await db.put(`players/${pid}`, { name, gen: +gen, at: STAMP }); learn(v.at); return v; }
// A selfie: 20 KB at most, and a new one takes the place of the old one. The database only lets players start a game once theirs is there.
// Who has the game open right now, and what they're doing: every phone says so now and then. It's a nicety, so nothing waits for it and nothing is ever said when it fails.
// A database with the older rules refuses it. Those rules don't let anybody change their selfie either, so `able` is also how the page knows that it can.
// (The database knows two of the games by the names of the ones that were there before them.)
const WIRE = { steal: 'tempo', pantry: 'shade' }, BACK = { tempo: 'steal', shade: 'pantry' }, plain = (h) => Object.fromEntries(Object.entries(h || {}).filter(([, v]) => v).map(([p, v]) => [p, { ...v, on: BACK[v.on] || v.on }]));
let ok = false, no = 0;
export const able = () => ok;
export async function here(pid, on) { if (Date.now() - no < 3e5) return; try { const v = await db.put(`here/${pid}`, { at: STAMP, on: WIRE[on] || on }); ok = true; if (v) learn(v.at); } catch (e) { if (refused(e)) { ok = false; no = Date.now(); } } }
export const others = () => db.get('here').then(plain);
export const saveFace = (pid, d) => db.put(`faces/${pid}`, d);
export const face = (pid) => db.get(`faces/${pid}`);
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
const KEY = preview ? 'ny-end-unsent' : demo ? 'ny-demo-unsent' : 'ny-unsent'; let queue = [];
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
