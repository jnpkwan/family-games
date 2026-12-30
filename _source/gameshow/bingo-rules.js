// Petal in the shared room: bingo with a card on every phone. What the big screen and the phones both need to know: the cards, the shapes, and who has one.
// In the code it's called bingo. The five columns carry the letters of its name, so a new name needs five letters.
/* global GAME_NAMES */
import { setInterval } from './pause.js';
import { flower, bouquet, BUTTERFLY } from './quint-flowers.js';
const NAME = (typeof GAME_NAMES === 'undefined' ? {} : GAME_NAMES).bingo || 'Petal';
export const COLS5 = [...(NAME.length === 5 ? NAME : 'Bingo').toUpperCase()], HUES = ['#0F8C9A', '#F2503C', '#A86F00', '#6C4BEA', '#E33A86'];
const R = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (L, rnd = Math.random) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const colOf = (n) => Math.floor((n - 1) / 15), FREE = 12;

/* ---------- the shapes to fill ---------- */
// Squares count from the top left, 0 to 24. A shape counts as soon as one of its ways in is full. Every shape here has several, so there's always something to choose between.
// (Shapes with one way in needed a pile of free numbers at the start, or nobody ever finished. That gave the game away.)
const LINES = [...R(5).map((r) => R(5).map((c) => r * 5 + c)), ...R(5).map((c) => R(5).map((r) => r * 5 + c)), R(5).map((i) => i * 6), R(5).map((i) => 4 + i * 4)];
const inside = (...L) => R(9).flatMap((n) => L.map((w) => w.map((i) => i + Math.floor(n / 3) * 5 + n % 3))); // the same little shape, everywhere it fits. It's drawn in the top left corner, three by three
export const SHAPES = {
  line: { name: 'Five in a row', how: 'Across, down or corner to corner', ways: LINES },
  stamp: { name: 'Postage stamp', how: 'Two by two, in any corner', ways: [[3, 4, 8, 9], [0, 1, 5, 6], [15, 16, 20, 21], [18, 19, 23, 24]] },
  plus: { name: 'Little plus', how: 'Five squares, anywhere on the card', ways: inside([1, 5, 6, 7, 11]) },
tee: { name: 'Big T', how: 'From one side to the middle, any way up', long: true, ways: [[0, 1, 2, 3, 4, 7, 12], [4, 9, 14, 19, 24, 13, 12], [20, 21, 22, 23, 24, 17, 12], [0, 5, 10, 15, 20, 11, 12]] },
  vee: { name: 'Big V', how: 'From two corners to the middle, any way up', ways: [[0, 6, 12, 8, 4], [4, 8, 12, 18, 24], [20, 16, 12, 18, 24], [0, 6, 12, 16, 20]] },
  two: { name: 'Two rows', how: 'Any two rows of five. They may cross', long: true, ways: LINES.flatMap((a, i) => LINES.slice(i + 1).map((b) => [...new Set([...a, ...b])])) }
};
// Five numbers are out when the cards are dealt, so there's something to pick from. After that everything is earned: a few come up at a time, and everybody keeps one of them.
export const OPEN = 5, PER = 10, WORDS = 7; // PER = how many of the 15 in a column are in the bag this round. WORDS = the same with a pack: fewer, so more people have the answer to every clue
// The easy one first, a shape in the middle, and two rows to finish.
export function drawBingo(G) {
  const seed = () => Math.floor(Math.random() * 1e9), rounds = ['line', mix(Object.keys(SHAPES).filter((k) => k !== 'line' && k !== 'two'))[0], 'two'].map((k) => ({ k, seed: seed() }));
  if (G.twists) rounds[1 + Math.floor(Math.random() * 2)].tw = mix(Object.keys(G.bingo.twists))[0];
  return { rounds };
}

/* ---------- the cards ---------- */
const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (t) => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
// Underneath, a column always has 15 numbers, because a pack has 15 answers for each. st.pool = the ones in the bag, when it's a pack. Without one it's the first ten, and they read 1 to 50.
export const numberOf = (n) => colOf(n) * PER + (n - 1) % 15 + 1;
export const plain = R(75).map((i) => i + 1).filter((n) => (n - 1) % 15 < PER), bagOf = (st) => st.pool || plain;
// Nobody sends a card anywhere: it follows from the round and the player, so the phone and the big screen always agree on it. 0 is the free square.
function cardFor(st, pid, which) {
  const seed = st.r.seed, bag = bagOf(st), r = rng((seed ^ hash(which ? `${pid}/${which}` : pid)) >>> 0), c = []; R(5).forEach((k) => mix(bag.filter((n) => colOf(n) === k), r).slice(0, 5).forEach((n, row) => { c[row * 5 + k] = n; })); c[FREE] = 0; return c;
}
// The card somebody kept. The host writes them down when the picking is over. Whoever didn't pick, or came in later, has the first one.
export const pickOf = (st, pid) => (st.picks || {})[pid] || 0;
// What a phone sends to pick one: 'C0', 'C1' or 'C2'. -1 = nothing picked.
export const pickText = (which) => `C${which}`, picked = (text) => { const m = /^C([0-2])$/.exec(String(text || '')); return m ? +m[1] : -1; };
// What a phone sends after every tap: 'M' and the squares it has marked, as one number. 'Q' instead of 'M' = this is the winning card, please check. '.7' = square 7 was marked for free. '!4' at the end = the one try for the fourth clue is gone.
export const markText = (kind, marks, wild, out) => `${kind}${marks.reduce((n, i) => n + 2 ** i, 0).toString(36)}${wild >= 0 ? `.${wild}` : ''}${out ? `!${out}` : ''}`;
export function marksIn(text) { const m = /^[MQ]([0-9a-z]{1,6})(?:\.(\d{1,2}))?(?:!(\d{1,2}))?$/.exec(String(text || '')), n = m ? parseInt(m[1], 36) : 0; return { d: R(25).filter((i) => Math.floor(n / 2 ** i) % 2), w: m && m[2] ? +m[2] : -1, out: m && m[3] ? +m[3] : 0 }; }
export const isCall = (text) => /^Q/.test(String(text || ''));
// The three to pick from. One is closer to done than another after the first numbers, so there's something to see: up to a dozen are dealt, and the first three that differ stay.
const dealt = new Map();
export function cardsFor(st, pid) {
  const id = `${st.r.seed}|${pid}|${st.balls.slice(0, st.open)}|${st.pool || ''}`; if (dealt.has(id)) return dealt.get(id); if (dealt.size > 200) dealt.clear();
  const first = new Set(st.balls.slice(0, st.open)), L = R(12).map((i) => { const card = cardFor(st, pid, i); return { i, card, need: best(st.r.k, (q) => first.has(card[q])).need }; });
  const keep = []; L.forEach((c) => { if (keep.length < 3 && !keep.some((x) => x.need === c.need)) keep.push(c); }); L.forEach((c) => { if (keep.length < 3 && !keep.includes(c)) keep.push(c); });
  const three = keep.sort((a, b) => a.i - b.i).map((c) => c.card); dealt.set(id, three); return three;
}
// How close a card is: how many squares are missing from its best way in, and which way that is. has(square) says if a square is marked.
export function best(k, has) { let b = null; SHAPES[k].ways.forEach((w) => { const need = w.filter((i) => i !== FREE && !has(i)).length; if (!b || need < b.need) b = { need, way: w }; }); return b; }
// How far somebody is, from what their phone sent. Only what they marked counts, and only what they could have marked: it was called, and it's no more than one from every call.
export function cardState(st, pid, text) {
  const c = cardsFor(st, pid)[pickOf(st, pid)], called = new Set(st.balls), first = new Set(st.balls.slice(0, st.open)), m = marksIn(text), w = st.tw === 'wild' ? m.w : -1, got = m.d.filter((i) => i !== w && called.has(c[i]));
  const free = got.filter((i) => first.has(c[i])), kept = got.filter((i) => !first.has(c[i])).slice(0, calls(st)), on = new Set([...free, ...kept, w]); return Object.assign(best(st.r.k, (i) => on.has(i)), { card: c, marks: on });
}
// How many come up at a time, and how many times they have.
export const step = (st) => (st.a ? 1 : 3), calls = (st) => Math.ceil((st.balls.length - st.open) / step(st));
export const lastDraw = (st) => (st.balls.length > st.open ? st.balls.slice(-step(st)) : []);
export const winnersOf = (st) => (st.wins || []).flatMap((g) => g.p.map((x) => x.pid));
// Up to three prizes, two with a pack (or the first one waits for minutes), and always somebody left who didn't get one. Alone, there's one, and it gets smaller with every call.
export const prizes = (st, B) => Math.max(1, Math.min(st.a ? 2 : B.prizes.length, (st.cards || []).length - 1));
const alone = (st) => (st.cards || []).length < 2, solo = (st, B) => Math.max(B.solo.least, B.solo.most - B.solo.less * Math.max(0, ((st.wins || [])[0] || { n: calls(st) }).n - B.solo.from));
export const prizeFor = (st, B, i) => (alone(st) ? solo(st, B) : B.prizes[i] || 0) * (st.tw === 'double' ? 2 : 1), firstFor = (st, B) => ((st.cards || []).length > 1 ? B.first * (st.tw === 'double' ? 2 : 1) : 0);

/* ---------- with a pack (packs.js): clues instead of numbers ---------- */
// The host puts the pack's 75 answers in the round (st.a), the 50 that are in the bag (st.pool), and the clues that are up (st.q). A number is still a number underneath, it only looks like a word.
// What comes up next. With a pack it's one clue: one time something somebody needs, everybody with the same chance to be that somebody, the next time an answer that many people still have open, and best of all need. Otherwise half the clues would be no use to half the room. A number nobody kept can come back, so no card is ever dead.
// L = the bag, with the ones that waited longest first. state(pid) = cardState.
// isNew(n) = its clue hasn't been up tonight. Those come first, so a clue only comes back when a card needs it and there's no other way.
export function nextCall(st, people, L, state, isNew = () => true) {
  const wanted = (B) => { const C = people.map(state), n = (x) => C.reduce((s, c) => { const i = c.card.indexOf(x); return s + (i < 0 || c.marks.has(i) ? 0 : c.way.includes(i) ? 3 : 1); }, 0); return B.sort((a, b) => n(b) - n(a))[0]; };
  const got = [], last = lastDraw(st), left = L.filter((n) => !st.balls.includes(n));
  // Without a pack that only starts when a round has gone on for a while: nobody gets it handed to them.
  const help = st.a ? (SHAPES[st.r.k].long || calls(st) % 2 ? 1 : 0) : calls(st) >= 9 ? 1 : 0;
  // Late in a round with a pack it's for one of those who are closest, so the round finds its winners.
  const who = mix(people); if (st.a && calls(st) >= 11) { const need = new Map(who.map((p) => [p, state(p).need])); who.sort((a, b) => need.get(a) - need.get(b)); }
  who.slice(0, help).forEach((p) => { const c = state(p), miss = c.way.filter((i) => i !== FREE && !c.marks.has(i)).map((i) => c.card[i]).filter((n) => !last.includes(n) && !got.includes(n)); const M = miss.some(isNew) ? miss.filter(isNew) : miss; if (M.length) got.push(M[Math.floor(Math.random() * M.length)]); });
  while (got.length < step(st)) { const A0 = left.filter((n) => !got.includes(n)), A = A0.some(isNew) ? A0.filter(isNew) : A0, B = A.length ? A.slice(0, 20) : L.filter((n) => !got.includes(n) && !last.includes(n)); got.push(st.a ? wanted(mix(B).slice(0, SHAPES[st.r.k].long ? 8 : 3)) : B[Math.floor(Math.random() * B.length)]); }
  return mix(got);
}
const safe = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// How wide a word is, in average letters: an m takes the place of three i's.
const wide = (t) => [...t].reduce((n, c) => n + (/[mwMW]/.test(c) ? 1.55 : /[iljI’-]/.test(c) ? .55 : /[frt ]/.test(c) ? .7 : /[A-Z]/.test(c) ? 1.25 : 1.06), 0);
// An answer as it stands on a flower: one line, or two where that makes it bigger. --n = the longest line, so it always fits (bingo.css).
export function wordOf(t) {
  const L = String(t).split(/(?<=-)| /); let two = [t]; for (let i = 1; i < L.length; i++) { const x = [L.slice(0, i).join(' '), L.slice(i).join(' ')]; if (Math.max(...x.map(wide)) < Math.max(...two.map(wide))) two = x; }
  return `<span class="wd" style="--n:${Math.max(3, ...two.map(wide)).toFixed(1)}">${two.map(safe).join('<br>')}</span>`;
}
// What's in the middle of a flower: its number, or its answer.
export const midOf = (st, n) => (st.a ? wordOf(st.a[n - 1]) : numberOf(n));

/* ---------- the pictures ---------- */
export const bloom = (n, cls = '', letter = false) => flower(colOf(n), letter ? `<small>${COLS5[colOf(n)]}</small>${numberOf(n)}` : numberOf(n), cls, `--r:${n * 47 % 360}deg`);
export const shapeSVG = (k) => { const on = new Set(SHAPES[k].ways[0]); return `<svg class="shp" data-k="${k}" viewBox="0 0 58 58" aria-hidden="true">${R(25).map((i) => `<rect x="${(i % 5) * 12}" y="${Math.floor(i / 5) * 12}" width="10" height="10" rx="3" class="${on.has(i) ? 'on' : ''}"/>`).join('')}</svg>`; };
// One of the three cards to pick from: only which squares are called, no numbers. The squares that count are marked when the shape sits in one place.
export function miniCard(card, k, balls) {
  const on = new Set(balls), use = new Set(SHAPES[k].ways.flat()), some = use.size < 25;
  return card.map((n, i) => `<span class="${some ? (use.has(i) ? 'use' : 'off') : ''}">${i === FREE ? BUTTERFLY : on.has(n) ? flower(i % 5, '', '', `--r:${i * 23}deg`) : ''}</span>`).join('');
}
// A shape with more than one way in shows them one after another.
let turn = 0, turning = 0;
export const turnShapes = () => { if (turning) return; turning = setInterval(() => { turn++; document.querySelectorAll('.shp').forEach((e) => { const W = SHAPES[e.dataset.k].ways; if (W.length > 1) [...e.children].forEach((q, i) => q.classList.toggle('on', W[turn % W.length].includes(i))); }); }, 1100); };
// A line that runs out with the time. It starts again only when the time changes.
export function timeLeft(e, st, now) {
  const run = `${st.t0}|${st.limit}|${st.phase}`; if (e._r === run) return; e._r = run; e.classList.remove('run'); if (!st.limit) return;
  e.style.setProperty('--wait', `${st.limit}ms`); e.style.setProperty('--gone', `${Math.min(0, st.t0 - now)}ms`); void e.offsetWidth; e.classList.add('run');
}
// Five flowers that spell the name.
export const FIVE = `<span class="five">${COLS5.map((l, i) => flower(i, l, '', `--i:${i}`)).join('')}</span>`;
// The flowers of a winning card as a bouquet. way = the squares that made it.
export const bunch = (card, way, st) => bouquet(way.filter((i) => i !== FREE).sort((a, b) => a % 5 - b % 5).map((i, x, L) => [i % 5, st && st.a ? (L.length > 8 ? '' : midOf(st, card[i])) : numberOf(card[i])]), way.includes(FREE));
