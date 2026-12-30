// The rules of Seek: which scene, where things are hidden in it, what's asked for, and what a find is worth.
// Every phone lays out the same scene from the same number, so nothing but that number goes over the network.
import { PLACES } from './seek-scenes.js';
import { rng, wear } from './seek-kit.js';
import { FINDS } from './seek-finds.js';
import { dress, toned } from './seek-tones.js';
import { SPOTS, RUNS, SHOWS } from './seek-spots.js';
import { keep, leastSeen } from './seen.js';
export { PLACES };
export const WORLDS6 = Object.keys(PLACES);
const mixBy = (L, r) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- a scene, with everything hidden in it ---------- */
// Which kinds of thing can go in which kind of hiding place.
export const goesIn = (who, k) => (who === 'duck' ? k !== 'shelf' : k === 'water' ? false : ['teddy', 'gift', 'cake'].includes(who) ? true : k === 'shelf' ? false : ['folk', 'ghost', 'astro', 'clown'].includes(who) ? k === 'folk' || k === 'tree' : true);
const kindOf = (put) => { const s = {}; put(s); return s.who; };
// Scene number n of a place. spots = where each find goes, by hiding place. seek-tools/hide.html works those out once, because only a picture can tell how much of something shows.
// miss = the find that's left out, in the round where something isn't there.
export function layout(w, n, spots = [], miss = '') {
  const P = PLACES[w], K = P.make(n), r = rng(n ^ 0x51ED), pool = mixBy(K.slots, r), used = new Set();
  // Nobody in the crowd passes for the referee: the same shirt with the same flag gets a red one.
  if (P.finds.includes('referee')) K.slots.forEach((s) => { const o = s.o; if (o && o.top === 'white' && o.stripe === 'black' && o.hold && o.hold[0] === 'flag' && o.hold[1] === 'yellow') wear(s, Object.assign({}, o, { hold: ['flag', 'red'] })); });
  P.finds.forEach((id) => FINDS[id].like.forEach(([many, make]) => { for (let k = 0; k < many; k++) { const put = make(r), who = kindOf(put), s = pool.find((q) => !used.has(q) && !q.want && goesIn(who, q.slot.kind)); if (!s) continue; used.add(s); put(s); s.near = id; } }));
  spots.forEach((at, i) => { if (at >= 0 && P.finds[i] !== miss) { const s = K.slots[at], id = P.finds[i]; FINDS[id].put(s); s.find = id; } });
  K.slots.forEach((s, i) => { s.no = i; }); K.L.sort((a, b) => a.z - b.z); K.L.forEach((it, i) => { it.i = i; }); return K;
}
// Lookalikes take the place of others in the crowd, well away from everything that's asked for, so they never stand in front of it.
function copycats(K, n, ids) {
  const r = rng(n ^ 0x2C0B), F = K.slots.filter((s) => s.find), pool = mixBy(K.slots.filter((s) => !s.find && !s.near && !s.want && !s.make && F.every((f) => Math.abs(f.x - s.x) > 130 || Math.abs(f.y - s.y) > 170)), r), used = new Set();
  ids.forEach((id) => { const like = FINDS[id].like; for (let k = 0; k < COPIES; k++) { const put = like[k % like.length][1](r), who = kindOf(put), s = pool.find((q) => !used.has(q) && goesIn(who, q.slot.kind)); if (!s) return; used.add(s); put(s); s.near = id; } });
}
const COPIES = 18, kept = new Map(), numberOf = (seed) => Math.floor(seed / 1000);
// more = the finds that dozens of lookalikes come in for, in Copycats.
export function sceneFor(w, seed, miss = '', more = []) { const n = numberOf(seed), id = `${w}|${n}|${miss}|${more}`; if (!kept.has(id)) { if (kept.size > 1) kept.clear(); const K = layout(w, n, (SPOTS[w] || [])[n], miss); if (more.length) copycats(K, n, more); K.place = w; K.no = n; dress(w, K.L); kept.set(id, K); } return kept.get(id); }

/* ---------- what's asked for ---------- */
// Only its color gives it away, so it isn't asked for while the color is gone.
const tinted = (c) => !!FINDS[c].tint;
export const fits = (it, c) => it.find === c, clueText = (c) => FINDS[c].say;
// What it looks like, for the round where you get one look.
export const pictureOf = (c, w) => { const s = {}; FINDS[c].put(s); return `<svg viewBox="${-s.w / 2} ${-s.h} ${s.w} ${s.h + s.d}" aria-hidden="true">${toned(w, s.a, true)}</svg>`; };
// Five of the things hidden in this scene. Each one is a good way from the one before.
// In Runaway, to = where it hides once it has run off. In No-show, one of them has gone: it's nowhere, and never the first.
const asked = new Map();
export function cluesFor(w, seed, n = 5, tw = '', ask = '') { const id = `${w}|${seed}|${n}|${tw}|${ask}`; if (!asked.has(id)) { if (asked.size > 4) asked.clear(); asked.set(id, pickClues(w, seed, n, tw, ask)); } return asked.get(id); }
// On easy it's five of the half that shows the most, and on hard five of the half that shows the least.
function pickClues(w, seed, n, tw, ask) {
  const S = sceneFor(w, seed), r = rng(seed * 7 + 3), much = (it) => SHOWS[w][numberOf(seed)][PLACES[w].finds.indexOf(it.find)], all = S.L.filter((it) => it.find && !(tw === 'grey' && tinted(it.find))), half = Math.max(n + 1, Math.ceil(all.length / 2));
  if (ask) all.sort((a, b) => (much(b) - much(a)) * (ask === 'most' ? 1 : -1)).splice(half); const left = mixBy(all, r), out = []; let last = null;
  while (out.length < n && left.length) { const far = left.findIndex((it) => !last || (it.x - last.x) ** 2 + (it.y - last.y) ** 2 > 640000), it = left.splice(far < 0 ? 0 : far, 1)[0]; out.push({ c: it.find, at: it.i }); last = it; }
  if (tw === 'run') { const to = RUNS[w][numberOf(seed)] || []; out.forEach((q) => { const s = to[PLACES[w].finds.indexOf(q.c)]; if (s >= 0) q.to = S.slots[s].i; }); }
  if (tw === 'gone' && out.length > 1) { const g = 1 + Math.floor(r() * (out.length - 1)), T = sceneFor(w, seed, out[g].c); out.forEach((q, i) => { if (i === g) Object.assign(q, { gone: 1, at: -1 }); else q.at = T.L.findIndex((it) => it.find === q.c); }); }
  return out;
}
// The scene as this round has it.
export const sceneOf = (w, seed, n, tw, ask) => { const C = ['gone', 'copy'].includes(tw) ? cluesFor(w, seed, n, tw, ask) : []; return sceneFor(w, seed, tw === 'gone' ? (C.find((q) => q.gone) || {}).c : '', tw === 'copy' ? C.map((q) => q.c) : []); };
// Where to look, for when nobody has it: 'Try the maze, top left'.
export function hintFor(S, at, flip) { const it = S.L[at], y = it.y < 900 ? 'top' : it.y < 1400 ? '' : 'bottom', x = it.x < 930 ? 'left' : it.x < 1870 ? 'middle' : 'right', where = !y && x === 'middle' ? 'right in the middle' : !y ? `on the ${x}` : `${y} ${x}`; return `Try ${it.slot.area}${flip ? '' : `, ${where}`}`; }

/* ---------- the rounds and the points ---------- */
// The numbers for this round's level. Medium is what's in content.js, and easy and hard change some of it.
const byLevel = {};
export const rulesAt = (T, st) => { const lv = (st && T.levels[st.lv] && st.lv) || 'medium'; return byLevel[lv] || (byLevel[lv] = Object.assign({}, T, T.levels[lv])); };
const mix = (L) => mixBy(L, Math.random), SEEN = 'gameshow-seek-worlds', DONE = 'gameshow-seek-scenes', TRICKS = 'gameshow-seek-twists', read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
// Every round but the first has a surprise. No surprise comes back before the others have had a turn, and the ones at the top of the list come up sooner.
function trick(all) { let had = read(TRICKS).filter((t) => all.includes(t)); if (had.length >= all.length) had = had.slice(-1); const t = mix(all.filter((x) => !had.includes(x)).slice(0, 3))[0]; write(TRICKS, had.concat(t)); return t; }
// Every place, each with its pictures behind it. Phones send what they've seen by the place in this list, so new places only ever go at the end of PLACES.
// What was asked for is remembered too, as 'c-' and its name, in the order of FINDS. So new ones go at the end there as well.
const PICS = WORLDS6.flatMap((w) => [w, ...(SPOTS[w] || []).map((_, i) => w + i)]).concat(Object.keys(FINDS).map((c) => `c-${c}`));
keep('seek', { all: PICS, of: (st) => (st.r && PLACES[st.r.w] && ['look', 'show', 'done'].includes(st.phase) ? [st.r.w, st.r.w + numberOf(st.r.seed), ...(st.r.q || []).map((c) => `c-${c}`)] : []), before: (demo) => (demo ? {} : Object.fromEntries([SEEN, DONE].flatMap((k) => read(k).reverse().map((x, i) => [x, Date.now() - (i + 1) * 36e5])))) });
// Three places a game: the ones that the fewest people here have seen, and of each the picture that the fewest have seen.
// Which five things a round asks for comes with the last three digits of its seed. This tries a lot of them and keeps the five that the people here had least, or longest ago, and never one from had.
export function freshSeed(w, n, had, rank, tw = '', ask = '') {
  let best = null; const from = Math.floor(Math.random() * 1000);
  for (let k = 0; k < 240; k++) { const seed = n * 1000 + (from + k * 7) % 1000, q = pickClues(w, seed, 5, tw === 'grey' ? tw : '', ask).map((x) => x.c), cost = q.reduce((a, c) => a + (had.includes(c) ? 1000 : 0) + (rank.get(c) || 0), 0); if (!best || cost < best.cost) best = { seed, q, cost }; }
  return best;
}
export function drawSeek(G, saw, lv) {
  const rounds = mix(leastSeen(WORLDS6, saw).slice(0, G.seek.rounds)).map((w) => { const n = Number(leastSeen(SPOTS[w].map((_, i) => w + i), saw)[0].slice(w.length)); return { w, seed: n * 1000 + Math.floor(Math.random() * 1000) }; });
  if (G.twists) rounds.slice(1).forEach((x) => { x.tw = trick(Object.keys(G.seek.twists)); });
  const had = [], rank = new Map(leastSeen(Object.keys(FINDS).map((c) => `c-${c}`), saw).map((c, i, L) => [c.slice(2), i / L.length])), ask = rulesAt(G.seek, { lv }).ask || '';
  rounds.forEach((x) => { let f = freshSeed(x.w, numberOf(x.seed), had, rank, x.tw, ask);
    // Every set from this picture repeats something: try the place's other pictures until one doesn't.
    for (const n of mix(SPOTS[x.w].map((_, i) => i))) { if (f.cost < 1000) break; const g = freshSeed(x.w, n, had, rank, x.tw, ask); if (g.cost < f.cost) f = g; }
    x.seed = f.seed; x.q = f.q; had.push(...f.q); });
  return { rounds };
}
// What a phone sent: the seconds each clue took, with - for one it didn't find. '3.4,-,7.1'. An x behind one is a wrong call in No-show: '3.4,-x,7.1x'
export const foundIn = (text) => String(text || '').split(',').filter(Boolean).map((x) => { const s = parseFloat(x); return s >= 0 && s < 200 ? s : null; });
// Every second counts, and the first ones the most: 120 at two seconds, 100 at five, 88 at eight, 50 at thirty.
export const seekPoints = (s, T) => (s === null || s === undefined ? 0 : Math.round(T.least + (T.best - T.least) / (1 + Math.max(0, s - 2) / T.half)));
// Who found clue n first: the big screen writes it down when the answer comes up.
export const wasFirst = (st, n, pid) => String((st.won || {})[`c${n}`] || '').split(',').includes(pid);
export const wrongIn = (text) => String(text || '').split(',').map((x) => x.endsWith('x'));
export const packed = (F, X) => Array.from({ length: Math.max(F.length, X.lastIndexOf(true) + 1) }, (_, i) => `${typeof F[i] === 'number' ? F[i].toFixed(1) : '-'}${X[i] ? 'x' : ''}`).join(',');
