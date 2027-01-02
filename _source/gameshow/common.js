// Shared by the projector, the phones and the edit page: the run of show, scoring, and how answers are matched.
import { isQuick, quickSteps, KEY } from './quick-rules.js';
import { SIDES } from './sides.js';
export { SIDES };
import { sameMeaning, learn } from './tagalog.js';
import { heard } from './heard.js';
export * from './art.js';
export { face, crew, who, person, headOf, palm } from './cast.js';
export * from './quick-rules.js';
export * from './night.js';
export * from './guests.js';
export const G = window.SHOW;
/* global GAME_NAMES */
export const NAMES = typeof GAME_NAMES === 'undefined' ? {} : GAME_NAMES; // from _source/names.json, put in by the build
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const fmt = (n) => (+n || 0).toLocaleString('en-US');

/* ---------- parties ---------- */
// A party is { name, title, teams, puzzles: [{ id, hint, text }], questions: [{ id, q, answers }] }. answers is plain text, one line per answer.
const list = (v) => (Array.isArray(v) ? v : Object.values(v || {})).filter(Boolean); // the database hands lists back as objects when there's a gap
export const LONGEST = 14; // letters in one word that still fit the big screen
export function readBoard(answers) {
  return String(answers || '').split('\n').map((l) => l.split(',').map((t) => t.trim()).filter(Boolean)).filter((l) => l.length).map(([text, ...also]) => ({ text, also }));
}
// What's wrong with a puzzle or a question, in words, or '' when it's ready to play.
export const puzzleIssue = (p) => { const t = String(p.text || '').trim(); return !/[a-z]/i.test(t) ? 'Add the answer' : t.split(/\s+/).some((w) => w.length > LONGEST) ? `One word is over ${LONGEST} letters` : t.length > 60 ? 'Too long: keep it under 60 letters' : ''; };
export const questionIssue = (q) => { const n = readBoard(q.answers).length; return !String(q.q || '').trim() ? 'Add the question' : n < 3 ? 'Add at least 3 answers' : ''; };
// The two teams. Their people are drawn in art.js, and a party can give them other names. Names that came with the old fruit teams are swapped for these.
export const TEAMS0 = ['Team Kanta', 'Team Sayaw'], OLD_NAMES = ['Team Mangga', 'Team Pakwan'];
export function readDeck(d) {
  const x = d || {}, t = list(x.teams);
  return { name: x.name || 'Party', title: x.title || x.name || 'Game Night', teams: [0, 1].map((i) => { const name = String((t[i] || {}).name || '').trim(); return { name: !name || name === OLD_NAMES[i] ? TEAMS0[i] : name }; }), puzzles: list(x.puzzles), questions: list(x.questions) };
}
// Their ids never change, so a screen can play them straight away, before anybody has saved a party.
export const starters = () => Object.fromEntries((window.STARTERS || []).map((s, i) => [`start${i + 1}`, { name: s.name, title: s.title, teams: s.teams || [], at: i + 1, puzzles: s.puzzles.map(([hint, text], n) => ({ id: `s${i}p${n}`, hint, text })), questions: s.questions.map(([q, answers], n) => ({ id: `s${i}q${n}`, q, answers })) }]));

// The whole night as a list of steps, from the party that's switched on. Each round is known by its own id, so editing never mixes up scores.
// With a game, only that game's steps: each game has its own card on the home page, and opens on its own.
// draw = the ids picked for this game, in order: { wheel: [...], feud: [...] }.
export function buildSteps(deck, game, draw = {}) {
  const drawn = (L, ids) => (ids || []).map((id) => L.find((x) => x.id === id)).filter(Boolean);
  const s = [{ type: 'lobby', key: 'lobby', game }, { type: 'board', key: 'now' }, { type: 'rule', key: 'rule', game }];
  const TRY = { tide: (G) => ({ m: G.practice.floor }), shove: () => ({ m: 'pizza', s: 1 }), snatch: () => ({ m: 'school', g: 'two' }) }; // where the practice battle is
  const go = (g) => (!(G.practice || {}).on || !(G.practice.games.includes(g) || G.practice.seconds[g]) ? [] : G.practice.seconds[g] ? { type: g, key: `${KEY[g]}-try`, game: g, try: 1, n: 0, of: 0, r: TRY[g](G) } : { type: 'try', key: `y-${g}`, game: g, try: 1 }); // the practice round (practice.js)
  if (isQuick(game)) return s.concat({ type: 'intro', key: `i-${game}`, game }, SIDES[game] ? { type: 'teams', key: 'teams', game } : [], go(game), quickSteps(game, draw[game]), game === 'doodle' ? { type: 'ending', key: 'e-doodle', game } : [], { type: 'board', key: `b-${game}`, game }, { type: 'final', key: 'final' });
  const P = drawn(deck.puzzles, draw.wheel).filter((p) => !puzzleIssue(p)), Q = drawn(deck.questions, draw.feud).filter((q) => !questionIssue(q));
  s.push(...[].concat({ type: 'intro', key: 'i-wheel', game: 'wheel' }, go('wheel')));
  P.forEach((p, i) => s.push({ type: 'wheel', key: `w-${p.id}`, n: i + 1, of: P.length, game: 'wheel', p, x: climbAt(i, P.length).x, sh: climbAt(i, P.length).shakes || 0 }));
  // The bonus round counts as one of Carat's rounds, so a game that stops before it carries on there. Its puzzle is picked when it starts (bonus.js).
  if (P.length) s.push({ type: 'wheel', key: 'w-bonus', bonus: true, game: 'wheel' }, { type: 'ending', key: 'e-wheel', game: 'wheel' });
  s.push({ type: 'board', key: 'b-wheel', game: 'wheel' });
  s.push({ type: 'intro', key: 'i-feud', game: 'feud' }, { type: 'teams', key: 'teams', game: 'feud' }, ...[].concat(go('feud')));
  Q.forEach((q, i) => s.push({ type: 'feud', key: `f-${q.id}`, n: i + 1, of: Q.length, game: 'feud', q }));
  const last = drawn(deck.questions, draw.fast).filter((q) => !questionIssue(q)); if (last.length >= 3) s.push({ type: 'feud', key: 'f-fast', game: 'feud', fast: true, qs: last });
  s.push({ type: 'board', key: 'b-feud', game: 'feud' }, { type: 'final', key: 'final' });
  return game ? s.filter((x) => !x.game || x.game === game) : s;
}
export const themeOf = (s) => (!['board', 'rule'].includes(s.type) && lookOf(s.game)) || 'home';
// Glint (toss in the code, because it grew out of Carat's Toss-up) lives inside Carat: it has rounds and a score of its own, and Carat's colors, pictures and music. It's picked on Carat's own page (seat.js) and in the command center (desk-view.js), so it has no card on the home page.
export const lookOf = (g) => (g === 'toss' ? 'wheel' : g), INSIDE = { wheel: [['wheel', 'Carat', 'The whole show: the wheel, the gems and the bonus round.'], ['toss', 'Glint', 'No wheel. Letters trickle in, and the first to guess it wins.']] };
export const FINALE = 7600; // how long the finale holds the winner back. Phones wait too

/* ---------- scores ---------- */
export function ranking(players, points) {
  const tot = {};
  Object.values(points || {}).forEach((by) => Object.entries(by || {}).forEach(([pid, v]) => { tot[pid] = (tot[pid] || 0) + (+v || 0); }));
  const rows = Object.entries(players || {}).filter(([, p]) => p && p.name).map(([pid, p]) => ({ pid, p, score: tot[pid] || 0 })).sort((a, b) => b.score - a.score || (a.p.at || 0) - (b.p.at || 0));
  rows.forEach((r, i) => { r.place = i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1; });
  return rows;
}

/* ---------- the wheel game ---------- */
// The plan for puzzle i of n. A party with fewer puzzles than the plan still starts plain and ends big.
export const climbAt = (i, n) => { const L = G.wheel.climb; return L[n > 1 ? Math.round(i * (L.length - 1) / (n - 1)) : 0] || L[L.length - 1]; };
export const xText = (x) => ({ 2: 'Double', 3: 'Triple', 4: 'Quadruple' }[x] || `${x}×`);
// What a Toss-up pays right now: the more that's still hidden, the more it's worth.
export const tossWorth = (st) => { const W = G.wheel, all = st.mask.replace(/[^A-Z_]/g, '').length || 1, hid = (st.mask.match(/_/g) || []).length; return Math.round((W.tossLeast + (W.tossMost - W.tossLeast) * hid / all) / 50) * 50 * (st.x || 1); };
// In Glint second and third get a share of what the first one got. i = 0 for the first.
export const tossShare = (st, i) => Math.round(tossWorth(st) * (i ? (G.toss.shares || [])[i - 1] || 0 : 1) / 50) * 50;
export const VOWELS = 'AEIOU';
// What a letter costs in this round (st). Vowels are free once only vowels are left, or when that's the twist.
export const costOf = (l, st) => (VOWELS.includes(l) && !st.free && st.tw !== 'free' ? G.wheel.vowelCost : 0);
// What everybody sees of a puzzle. In Backwards it runs the wrong way, and in Lights out the letters that were found go dark (•) between turns. Once it's solved everything is back to normal.
export function boardOf(st) {
  const m = st.mask || ''; if (st.phase === 'done') return m; if (st.tw === 'back') return [...m].reverse().join('');
  return st.tw === 'dark' && !(st.phase === 'said' && ['hit', 'shook'].includes((st.msg || {}).k)) ? m.replace(/[A-Z]/g, '•') : m;
}
export const hide = (text, used = '') => text.toUpperCase().replace(/[A-Z]/g, (c) => (used.includes(c) ? c : '_'));
export const bare = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/&/g, 'AND').replace(/[^A-Z0-9]/g, '');
// A typo or two in a long answer is forgiven.
// Some answers in the packs end with whose song or book it is: "Hello by Adele". In Glint "Hello" is enough. '' = there's nothing to leave out.
export const titleOf = (p) => { const m = p && p.pack && /^(.+?) (?:by|from) (?:the )?[A-Z]/.exec(p.text); return m ? m[1] : ''; };
export const solves = (guess, text) => { const a = bare(guess), b = bare(text); return !!a && lev(a, b) <= (b.length >= 16 ? 2 : b.length >= 8 ? 1 : 0); };

// Nearly right: a typo or two more than what's forgiven. Short words don't get this, because there it would give too much away.
export const nearly = (guess, text) => { const a = bare(guess), b = bare(text), d = b.length < 6 ? 9 : lev(a, b); return !solves(guess, text) && d <= (b.length >= 16 ? 4 : b.length >= 8 ? 3 : 1); };

/* ---------- the answers game: which answers count as the same ---------- */
export function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return p[b.length];
}
const VAGUE = new Set('getting something someone somebody thing stuff people'.split(' ')); // too little to go on, when it's the whole answer
const SMALL = new Set('a an the to of in on at for and or my your our their his her some is are it its i we you they be ang ng sa mga na ay si ni yung ung'.split(' '));
export function norm(t) {
  const w = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const k = w.filter((x) => !SMALL.has(x)), one = (x) => (x.length > 3 && /[^s]s$/.test(x) ? x.slice(0, -1) : x);
  return (k.length ? k : w).map(one).join(' ').slice(0, 60);
}
learn(norm);
// The same word in another form: sleeping and sleep, candies and candy, dressed and dressing.
const forms = (w) => { const L = [w.replace(/ies?$/, 'y')], m = /^(.*[aeiouy].*)(?:ing|ed)$/.exec(w); if (m && m[1].length >= 3) L.push(m[1], `${m[1]}e`, m[1].replace(/([bdgmnprt])\1$/, '$1')); return L.concat(w); };
const sameWord = (a, b) => a.length > 2 && b.length > 2 && !/ /.test(a + b) && forms(a).some((x) => forms(b).includes(x));
const near = (a, b) => a === b || sameMeaning(a, b) || sameWord(a, b) || (Math.min(a.length, b.length) >= 5 && lev(a, b) <= (Math.min(a.length, b.length) >= 9 ? 2 : 1));
// The slot a typed answer belongs to, or -1. An exact match beats a close one, and a close one beats a shared word.
export function match(text, slots) {
  const g = norm(text); if (!g) return -1;
  const gw = g.split(' '); let best = -1, top = 0;
  slots.forEach((s, i) => (s.also || []).concat(s.text).map(norm).filter(Boolean).forEach((a) => {
    const aw = a.split(' '), has = (small, big) => small.every((x) => big.some((y) => near(x, y)));
    const v = a === g ? 4 : near(a, g) ? 3 : has(aw, gw) ? 2 : has(gw, aw) && gw.some((x) => x.length >= 4 && !VAGUE.has(x)) ? 1 : 0;
    if (v > top) { top = v; best = i; }
  }));
  return best;
}
// The board for one question, best answer first. Some twists change what the answers are worth.
export const boardFor = (q, tw, n = G.feud.points.length) => {
  const B = readBoard(q.answers).slice(0, n), pts = G.feud.points.slice(0, B.length); if (q.even) pts.fill(Math.round(pts.reduce((a, b) => a + b, 0) / pts.length / 25) * 25); if (tw === 'flip') pts.reverse(); if (tw === 'lucky') pts.sort(() => Math.random() - .5);
  return B.map((a, i) => Object.assign(a, { also: a.also.concat(heard(q.q, a.text)), pts: pts[i] * (['double', 'chaos'].includes(tw) ? 2 : 1) }));
};
// This round's surprise rule, as [name, line], or null.
export const twistOf = (game, tw) => ((G[game] || {}).twists || {})[tw] || null;

// Springs, for animations started from code. Older browsers can't read linear() and would throw, so they get a plain curve.
const can = (v, or) => (window.CSS && CSS.supports && CSS.supports('transition-timing-function', v) ? v : or);
export const SETTLE = can('linear(0,.034,.114,.22,.334,.446,.55,.642,.722,.789,.843,.887,.921,.947,.967,.981,.991,.998,1.002,1.004,1.006,1.006,1.006,1.006,1.005,1.004,1.004,1.003,1)', 'cubic-bezier(.22,1,.36,1)');
export const POP = can('linear(0,.049,.167,.319,.479,.629,.76,.867,.947,1.004,1.041,1.06,1.068,1.066,1.059,1.049,1.039,1.028,1.019,1.011,1.005,1.001,.998,.996,.995,.995,.996,.996,1)', 'cubic-bezier(.3,1.4,.5,1)');

/* ---------- little helpers for every page ---------- */
// Keep the screen on during the game (browsers want a tap first, and drop it when the tab is hidden).
export function keepAwake() {
  let lock = null, busy = false;
  const ask = async () => {
    if (busy || !navigator.wakeLock || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
    busy = true; try { lock = await navigator.wakeLock.request('screen'); } catch { /* low battery or unsupported */ } busy = false;
  };
  document.addEventListener('click', ask); document.addEventListener('visibilitychange', ask);
}
export function watchConnection(net) {
  const el = document.createElement('div'); el.className = 'offline'; el.hidden = true; el.setAttribute('role', 'status'); el.textContent = 'No connection. Check the Wi-Fi…'; document.body.appendChild(el);
  let t = 0; net.onConn((ok) => { clearTimeout(t); if (ok) el.hidden = true; else t = setTimeout(() => { el.hidden = false; }, 4000); });
}
// What kind of device this is, for the host's dashboard.
export const kind = () => { const ua = navigator.userAgent; return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'PC' : ''; };
