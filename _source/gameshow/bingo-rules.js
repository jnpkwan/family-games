// Petal in the shared room: bingo with a card on every phone. What the big screen and the phones both need to know: the cards, the shapes, and who has one.
// In the code it's called bingo. The five columns carry the letters of its name, so a new name needs five letters.
/* global GAME_NAMES */
import { flower, bouquet } from './quint-flowers.js';
const NAME = (typeof GAME_NAMES === 'undefined' ? {} : GAME_NAMES).bingo || 'Petal';
export const COLS5 = [...(NAME.length === 5 ? NAME : 'Bingo').toUpperCase()], HUES = ['#0F8C9A', '#F2503C', '#E89A00', '#6C4BEA', '#E33A86'];
const R = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (L, rnd = Math.random) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const colOf = (n) => Math.floor((n - 1) / 15), FREE = 12;

/* ---------- the shapes to fill ---------- */
// Squares count from the top left, 0 to 24. A shape with more than one way in counts as soon as one of them is full.
// open = how many numbers drop at the start, so the wait for the first Petal is about the same for every shape. two = numbers come in pairs.
export const SHAPES = {
  line: { name: 'Five in a row', how: 'Across, down or corner to corner', open: 8, ways: [...R(5).map((r) => R(5).map((c) => r * 5 + c)), ...R(5).map((c) => R(5).map((r) => r * 5 + c)), R(5).map((i) => i * 6), R(5).map((i) => 4 + i * 4)] },
  corners: { name: 'Four corners', how: 'The four corner squares', open: 20, ways: [[0, 4, 20, 24]] },
  stamp: { name: 'Postage stamp', how: 'Two by two, in any corner', open: 12, ways: [[3, 4, 8, 9], [0, 1, 5, 6], [15, 16, 20, 21], [18, 19, 23, 24]] },
  cross: { name: 'Big X', how: 'Both diagonals', open: 30, ways: [[0, 6, 12, 18, 24, 4, 8, 16, 20]] },
  plus: { name: 'Big plus', how: 'The middle row and the middle column', open: 30, ways: [[2, 7, 12, 17, 22, 10, 11, 13, 14]] },
  tee: { name: 'Big T', how: 'The top row and the middle column', open: 30, ways: [[0, 1, 2, 3, 4, 7, 12, 17, 22]] },
  gem: { name: 'Diamond', how: 'The eight squares of the diamond', open: 30, ways: [[2, 6, 8, 10, 14, 16, 18, 22]] },
  full: { name: 'Full house', how: 'Every square on the card', open: 30, two: true, ways: [R(25)] }
};
// The easy one first, a shape in the middle, and the whole card to finish.
export function drawBingo(G) {
  const seed = () => Math.floor(Math.random() * 1e9), rounds = ['line', mix(Object.keys(SHAPES).filter((k) => k !== 'line' && k !== 'full'))[0], 'full'].map((k) => ({ k, seed: seed() }));
  if (G.twists) rounds[1 + Math.floor(Math.random() * 2)].tw = mix(Object.keys(G.bingo.twists))[0];
  return { rounds };
}

/* ---------- the cards ---------- */
const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (t) => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
// Nobody sends a card anywhere: it follows from the round and the player, so the phone and the big screen always agree on it. 0 is the free square.
export function cardFor(seed, pid) {
  const r = rng((seed ^ hash(pid)) >>> 0), c = []; R(5).forEach((k) => mix(R(15), r).slice(0, 5).forEach((v, row) => { c[row * 5 + k] = k * 15 + v + 1; })); c[FREE] = 0; return c;
}
// How close a card is: how many squares are missing from its best way in, and which way that is. has(square) says if a square is marked.
export function best(k, has) { let b = null; SHAPES[k].ways.forEach((w) => { const need = w.filter((i) => i !== FREE && !has(i)).length; if (!b || need < b.need) b = { need, way: w }; }); return b; }
// The same, from the numbers that were called. wild = the square this player marked for free, if that's the twist and they used it.
export const cardState = (st, pid, wild) => { const c = cardFor(st.r.seed, pid), called = new Set(st.balls); return Object.assign(best(st.r.k, (i) => called.has(c[i]) || i === wild), { card: c, called }); };
// What a phone sends when somebody calls it: 'Q', or 'Q7' with the square they marked for free.
export const wildOf = (text, st) => { const m = /^Q(\d{1,2})$/.exec(String(text || '')); return st.tw === 'wild' && m && +m[1] < 25 ? +m[1] : -1; };
export const callText = (wild) => (wild >= 0 ? `Q${wild}` : 'Q');
export const step = (st) => (SHAPES[st.r.k].two ? 2 : 1);
export const lastDraw = (st) => (st.balls.length > st.open ? st.balls.slice(-(Math.min(step(st), st.balls.length - st.open))) : []);
export const winnersOf = (st) => (st.wins || []).flatMap((g) => g.p.map((x) => x.pid));
// Up to three prizes, and always somebody left who didn't get one. Alone, there's one.
export const prizes = (st, B) => Math.max(1, Math.min(B.prizes.length, (st.cards || []).length - 1));
export const prizeFor = (st, B, i) => (B.prizes[i] || 0) * (st.tw === 'double' ? 2 : 1), firstFor = (st, B) => ((st.cards || []).length > 1 ? B.first * (st.tw === 'double' ? 2 : 1) : 0);

/* ---------- the pictures ---------- */
export const bloom = (n, cls = '', letter = false) => flower(colOf(n), letter ? `<small>${COLS5[colOf(n)]}</small>${n}` : n, cls, `--r:${n * 47 % 360}deg`);
export const shapeSVG = (k) => { const on = new Set(SHAPES[k].ways[0]); return `<svg class="shp" data-k="${k}" viewBox="0 0 58 58" aria-hidden="true">${R(25).map((i) => `<rect x="${(i % 5) * 12}" y="${Math.floor(i / 5) * 12}" width="10" height="10" rx="3" class="${on.has(i) ? 'on' : ''}"/>`).join('')}</svg>`; };
// A shape with more than one way in shows them one after another.
let turn = 0, turning = 0;
export const turnShapes = () => { if (turning) return; turning = setInterval(() => { turn++; document.querySelectorAll('.shp').forEach((e) => { const W = SHAPES[e.dataset.k].ways; if (W.length > 1) [...e.children].forEach((q, i) => q.classList.toggle('on', W[turn % W.length].includes(i))); }); }, 1100); };
// Five flowers that spell the name.
export const FIVE = `<span class="five">${COLS5.map((l, i) => flower(i, l, '', `--i:${i}`)).join('')}</span>`;
// The flowers of a winning card as a bouquet. way = the squares that made it.
export const bunch = (card, way) => bouquet(way.filter((i) => i !== FREE).sort((a, b) => a % 5 - b % 5).map((i) => [i % 5, card[i]]), way.includes(FREE));
