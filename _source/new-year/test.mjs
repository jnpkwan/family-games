// Checks the scoring, and the database rules against the Firebase emulator:
//   java -jar firebase-database-emulator.jar --port 9000 &  node test.mjs
import { readFileSync } from 'node:fs';
import { tempoRound, raceTime, racePoints, huntPoints, tally, standings, ranked } from './score.js';
import { GENS, OPENS, CLOSE } from './content.js';
import { SPOTS } from './spots.js';
const U = 'http://127.0.0.1:9000', NS = '?ns=ny-test', raw = readFileSync(new URL('../../database.rules.json', import.meta.url), 'utf8'); let bad = 0, n = 0;
const is = (what, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`✗ ${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); } };
const put = async (p, v, own) => (await fetch(`${U}/${p}.json${NS}`, { method: 'PUT', body: JSON.stringify(v), headers: own ? { Authorization: 'Bearer owner' } : {} })).status === 200, get = async (p) => (await fetch(`${U}/${p}.json${NS}`)).json(), NOW = { '.sv': 'timestamp' };

is('dead on', tempoRound(.05), 200); is('four seconds off', tempoRound(4), 0); is('fast race', racePoints(raceTime(30, 40)), 1000); is('nothing found', racePoints(raceTime(0, 180)), 0); is('all Cokes, quick', huntPoints(9, 1, 40), 1000); is('all Cokes, slow', huntPoints(9, 1, 150), 800); is('no gold, no speed', huntPoints(9, 0, 40), 675);
const P = (t, h, k) => ({ t1: { p: t - 50 }, t2: { p: t }, h1: { p: h }, h2: { p: h - 90 }, k1: { p: k - 200 }, k3: { p: k } });
is('total', tally(P(800, 600, 500)).total, 1900); is('half done', tally({ t1: { p: 5 }, h1: { p: 900 } }).all, false);
const R = standings({ a: { name: 'A', gen: 3 }, b: { name: 'B', gen: 4 }, c: { name: 'C', gen: 4 }, d: { name: 'D', gen: 4 } }, { a: P(800, 600, 500), b: P(900, 900, 900), c: P(500, 500, 500), d: { t1: { p: 1 } } }, GENS);
is('the average in each game, added up', [R[0].gen, R[0].score, R[0].played, R[1].gen, R[1].score, R[2].place], ['3', 1900, 1, '4', (900 + 500 + 1) / 3 + 700 + 700, 0]); is('ranking', ranked(R).map((x) => x.name + x.place), ['B1', 'A2', 'C3', 'D4']);
Object.keys(SPOTS).forEach((id) => { is(`${id}: 10 Cokes`, [SPOTS[id].cokes.length, SPOTS[id].cokes.filter((c) => c.k.startsWith('gold')).length, SPOTS[id].cokes[9].k.startsWith('gold')], [10, 1, true]); });
is('same dates in the rules', [raw.includes(`$s.beginsWith('t') ? ${OPENS.tempo} : $s.beginsWith('h') ? ${OPENS.shade} : ${OPENS.hunt})`), raw.includes(`: ${CLOSE})`)], [true, true]);

const up = await fetch(`${U}/.settings/rules.json${NS}`, { method: 'PUT', body: raw, headers: { Authorization: 'Bearer owner' } }); is('rules accepted', up.status, 200); if (up.status !== 200) console.log(await up.text());
await put('ny', null, 1); await put('ny/settings', { open: 1, close: Date.now() + 9e6 }, 1);
const A = 'pabcdefghij12', me = (x) => ({ name: 'Ana', gen: 4, at: NOW, ...x });
is('join', await put(`ny/players/${A}`, me()), true); is('change generation before playing', await put(`ny/players/${A}`, me({ gen: 5 })), true); is('6th generation', await put('ny/players/pzzzzzzzzz1', me({ gen: 6 })), false); is('2nd generation', await put('ny/players/pzzzzzzzzz1', me({ gen: 2 })), false); is('long name', await put('ny/players/pzzzzzzzzz1', me({ name: 'x'.repeat(25) })), false); is('no name', await put('ny/players/pzzzzzzzzz1', me({ name: '' })), false); is('extra field', await put('ny/players/pzzzzzzzzz1', me({ x: 1 })), false);
is('remove a player', await put(`ny/players/${A}`, null), false); is('wipe everything', await put('ny', null), false); is('change the closing time', await put('ny/settings/close', 1), false); is('elsewhere in the database', await put('other', 1), false);
is('start', await put(`ny/plays/${A}/t1`, { s: NOW, k: 'key' }), true); const s = (await get(`ny/plays/${A}/t1`)).s, fin = (x) => ({ s, k: 'key', p: 700, d: '1,2', f: NOW, ...x });
is('start it again right away', await put(`ny/plays/${A}/t1`, { s: NOW, k: 'k2' }), false); is('change generation after starting', await put(`ny/players/${A}`, me({ gen: 3 })), false); is('too many points', await put(`ny/plays/${A}/t1`, fin({ p: 1001 })), false); is('wrong key', await put(`ny/plays/${A}/t1`, fin({ k: 'zzz' })), false); is('a score without starting', await put(`ny/plays/${A}/t2`, fin()), false); is('no such game', await put(`ny/plays/${A}/t4`, { s: NOW, k: 'k' }), false); is('a fourth hunt', await put(`ny/plays/${A}/k4`, { s: NOW, k: 'k' }), false); is('somebody who isn’t in', await put('ny/plays/pnobodyhere1/t1', { s: NOW, k: 'k' }), false);
is('finish', await put(`ny/plays/${A}/t1`, fin()), true); is('finish twice', await put(`ny/plays/${A}/t1`, fin({ p: 900 })), false); is('erase a score', await put(`ny/plays/${A}/t1`, null), false);
await put(`ny/plays/${A}/h1`, { s: Date.now() - 301000, k: 'old' }, 1); is('start again after five minutes', await put(`ny/plays/${A}/h1`, { s: NOW, k: 'new' }), true); const s2 = (await get(`ny/plays/${A}/h1`)).s;
await put('ny/settings/close', Date.now() - 6e4, 1); is('start after closing', await put(`ny/plays/${A}/h2`, { s: NOW, k: 'k' }), false); is('join after closing', await put('ny/players/pzzzzzzzzz1', me()), false); is('finish just after closing', await put(`ny/plays/${A}/h1`, { s: s2, k: 'new', p: 5, d: '', f: NOW }), true);
await put('ny/settings', { open: Date.now() + 9e6, close: Date.now() + 9e7 }, 1); is('join before it opens', await put('ny/players/pzzzzzzzzz1', me()), false);
// One game a day, with the clock where it is now: each game opens on its own date. Without settings, the dates in the rules count.
await put('ny/settings', { close: Date.now() + 9e7 }, 1); for (const [slot, g] of [['t2', 'tempo'], ['h3', 'shade'], ['k1', 'hunt']]) is(`${g} opens on its day`, await put(`ny/plays/${A}/${slot}`, { s: NOW, k: 'k' }), Date.now() >= OPENS[g]);
for (const days of [0, 1, 2]) { // the same rules, with the dates moved so that today is each of the three days
  const by = Math.floor(Date.now() / 1000) * 1000 - 5000 - Object.values(OPENS)[days], moved = Object.values(OPENS).reduce((q, x) => q.split(String(x)).join(String(x + by)), raw); await fetch(`${U}/.settings/rules.json${NS}`, { method: 'PUT', body: moved, headers: { Authorization: 'Bearer owner' } }); await put(`ny/plays/${A}`, { t1: { s: 1, k: 'k', p: 1, d: '', f: 1 } }, 1);
  is(`day ${days + 1}`, await Promise.all(['t2', 'h2', 'k2'].map((x) => put(`ny/plays/${A}/${x}`, { s: NOW, k: 'k' }))), [true, days > 0, days > 1]);
}
await fetch(`${U}/.settings/rules.json${NS}`, { method: 'PUT', body: raw, headers: { Authorization: 'Bearer owner' } });
// Sixty cousins, all at once.
await put('ny', { settings: { open: 1, close: Date.now() + 9e6 } }, 1); const t0 = Date.now();
const all = await Promise.all(Array.from({ length: 60 }, async (_, i) => { const p = `pcousin${String(i).padStart(4, '0')}`; if (!await put(`ny/players/${p}`, me({ name: `Cousin ${i}`, gen: 3 + i % 3 }))) return false; for (const x of ['t1', 't2', 't3', 'h1', 'h2', 'h3', 'k1', 'k2', 'k3']) { if (!await put(`ny/plays/${p}/${x}`, { s: NOW, k: 'k' })) return false; const v = await get(`ny/plays/${p}/${x}`); if (!await put(`ny/plays/${p}/${x}`, { s: v.s, k: 'k', p: (i * 37) % 1000, d: '1', f: NOW })) return false; } return true; }));
is('sixty at once', all.filter(Boolean).length, 60); const D = await get('ny'); is('all of them counted', standings(D.players, D.plays, GENS).reduce((q, r) => q + r.played, 0), 60); console.log(`Sixty players, ${60 * 19} writes, in ${((Date.now() - t0) / 1000).toFixed(1)} s. The whole board is ${Math.round(JSON.stringify(D).length / 1024)} KB.`);
console.log(bad ? `${bad} of ${n} failed` : `All ${n} checks passed`); process.exit(bad ? 1 : 0);
