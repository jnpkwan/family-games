// What a game plays: a new draw every time, from the party's own puzzles or questions and the big pool (bank.js).
// This device remembers what it has shown, and shows nothing twice until everything has had a turn.
import { G, climbAt, bare, puzzleIssue, questionIssue } from './common.js';
import { rehearsal } from './net.js';
import { PUZZLES, QUESTIONS } from './bank.js';
import { BONUS, CLUES, packsOf, PUZZLES as PACK_PUZZLES, QUESTIONS as PACK_QUESTIONS } from './packs.js';
import { WORDS } from './doodle-words.js';
import { roundsFor } from './doodle-rules.js';
import { ruseRounds } from './ruse-rules.js';
import { differRounds } from './differ-rules.js';

// The answers a question came with, by its words. A party that was saved before a question got more answers gets the new ones too, unless somebody changed them.
const BANK = { puzzles: PUZZLES.map(([hint, text], i) => ({ id: `bank${i}`, hint, text })), questions: QUESTIONS.map(([q, answers], i) => ({ id: `bank${i}`, q, answers })) };
const starter = (window.STARTERS || []).flatMap((s) => s.questions), full = new Map(QUESTIONS.concat(starter).map(([q, a]) => [bare(q), a]));
// ours = it came with the game and nobody changed it, so the board may show fewer of its answers (host.js).
const fresh = (x) => { const a = full.get(bare(x.q || '')), had = String(x.answers || '').trim(); return a && had.split('\n').length >= 6 && a.startsWith(had) ? Object.assign({}, x, { answers: a, ours: true }) : x; };
const LIST = { wheel: 'puzzles', feud: 'questions' }, words = (x) => bare(x.text || x.q || '');
// The party with the pool behind it. Its own version wins when both have the same one.
export function withBank(deck) {
  const add = (k) => { const have = new Set(deck[k].map(words)); return deck[k].concat(BANK[k].filter((x) => !have.has(words(x)))); };
  return Object.assign({}, deck, { puzzles: add('puzzles'), questions: add('questions').map(fresh) });
}

// The rounds of the packs (packs.js) on top, so any round can be found by its id. They only get played when the host picks a pack.
export const withPacks = (deck) => Object.assign({}, deck, { puzzles: deck.puzzles.concat(PACK_PUZZLES), questions: deck.questions.concat(PACK_QUESTIONS) });

/* ---------- what this device has shown ---------- */
const KEY = rehearsal ? 'gameshow-past-demo' : 'gameshow-past';
let past = {}; try { past = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* private mode: it remembers until the page closes */ }
const mark = (x) => [...words(x)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36); // a short stand-in for the words, so an edited round counts as new
const seen = (k) => (past[k] = past[k] || {});
export function remember(game, x, tw) { seen(game)[mark(x)] = Date.now(); if (tw) seen(`${game}-twists`)[tw] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(past)); } catch { /* same */ } }

export const shown = (game, x) => seen(game)[mark(x)] || 0; // when it was shown last, 0 = never
// Nothing comes up twice on the same night, whatever game or pack it's from. A night = the last 14 hours, so tomorrow's party starts with everything again.
const NIGHT = 14 * 36e5; export const tonight = (game, x) => Date.now() - shown(game, x) < NIGHT;
// How many of a pack are still new tonight, and how many one game takes. Easel counts the level with the fewest left, because nobody has picked one yet.
export const NEEDS = { wheel: G.rounds, feud: G.rounds + G.feud.finalQuestions, doodle: G.doodle.rounds * 3, bingo: 80, toss: G.toss.rounds };
export function newLeft(game, pack) {
  if (game === 'toss') return newLeft('wheel', pack); // the same puzzles, so what was up in one is gone in the other
  const new1 = (L) => L.filter((x) => x.pack === pack && !tonight(game, x)).length;
  if (game === 'doodle') return Math.min(...['easy', 'medium', 'hard'].map((l) => new1(WORDS.filter((w) => w.level === l))));
  return game === 'bingo' ? CLUES[pack].filter((x) => !tonight(game, x)).length : new1(game === 'wheel' ? PACK_PUZZLES : PACK_QUESTIONS);
}

// What a pack says about itself when a whole game of it would no longer be new tonight, or ''. n = newLeft(…)
export const leftNote = (game, n) => (n >= NEEDS[game] ? '' : game === 'bingo' ? 'Played tonight. Clues may repeat' : n > 0 ? `${n} new left, then The usual` : 'All played. You’d get The usual');

/* ---------- the draw ---------- */
// Easel (doodle in the code): how many drawings (rounds, or by how many are playing), three words a round to pick from, all of the level and the pack somebody chose, and the twists: every round after the first has one, never the same twice, and the last one is always Total mayhem.
const doodleWords = (level, pack) => { const had = new Set(), at = (i) => shown('doodle', WORDS[i]), of = (test) => oldest(WORDS.map((w, i) => i).filter((i) => WORDS[i].level === level && test(WORDS[i])), at); return line('doodle', of((w) => about(pack, w)), of((w) => pack && !w.pack), (i) => WORDS[i]).filter((i) => { const m = mark(WORDS[i]); return !had.has(m) && had.add(m); }); }; // two packs can have the same word
/** Three other words, for whoever draws instead. not = the ones this game has already dealt. */
export const moreWords = (level = 'medium', pack = '', not = []) => { const had = new Set(not.map((i) => mark(WORDS[i]))); return doodleWords(level, pack).filter((i) => !had.has(mark(WORDS[i]))).slice(0, 3); };
export function drawDoodle(players, level = 'medium', rounds = 0, pack = '') {
  const D = G.doodle, many = roundsFor(players, D), n = rounds || many || Math.max(D.fewest, Math.min(D.rounds, players > 4 ? players : players * 2)), L = doodleWords(level, pack);
  const list = Array.from({ length: n }, (_, i) => ({ w: L.slice(i * 3, i * 3 + 3) })); if (G.twists) { const kinds = oldest(Object.keys(D.twists).filter((t) => t !== 'mayhem' && (t !== 'relay' || (players > 3 && !many))), (t) => seen('doodle-twists')[t]); list.slice(1).forEach((r, i) => { r.tw = i === n - 2 && D.twists.mayhem ? 'mayhem' : kinds[i % kinds.length]; seen('doodle-twists')[r.tw] = Date.now() + i; }); }
  return { rounds: list };
}
export const drawRuse = (players) => ruseRounds(G, oldest(Object.keys(G.ruse.twists), (t) => seen('ruse-twists')[t]), players);
// Differ: which places, and which twist each round has. saw = which places the people in the room know (seen.js).
export function drawDiffer(people, saw) { const P = seen('differ'), d = differRounds(G, oldest, (k) => P[k], people, saw); d.rounds.forEach((r) => { if (r.tw) P[r.tw] = Date.now(); }); try { localStorage.setItem(KEY, JSON.stringify(past)); } catch { /* same */ } return d; }
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const oldest = (L, when) => mix(L).sort((a, b) => (when(a) || 0) - (when(b) || 0)); // never shown comes first, in random order
// Is this round from what was picked? Without a pack that's the ones that belong to none.
const about = (pick, x) => (packsOf(pick).length ? packsOf(pick).includes(x.pack) : !x.pack);
// With more than one pack they take turns, so each gets its share of the game. The order inside a pack stays.
const turns = (L, of) => { const by = {}; L.forEach((x) => { (by[of(x) || ''] = by[of(x) || ''] || []).push(x); }); const P = mix(Object.values(by)), out = []; for (let i = 0; out.length < L.length; i++) P.forEach((p) => { if (i < p.length) out.push(p[i]); }); return out; };
// L in the order to play it: what's new tonight, then the usual ones to fill up (spare), and only then what was up tonight already, the longest ago first. it(x) = the round itself.
const line = (game, L, spare = [], it = (x) => x) => { const now = (x) => tonight(game, it(x)); return turns(L.filter((x) => !now(x)), (x) => it(x).pack).concat(spare.filter((x) => !now(x)), L.filter(now)); };
// The rounds somebody wrote for this party go first, while they're new. The ones that came with the starter parties are part of the pool.
// pack = one or more of the packs (packs.js), and then the game plays nothing else, unless they run out for tonight: the usual ones fill up.
// not = twists that make no sense right now.
export function makeDraw(deck, game, pack = '', many = G.rounds, not = []) {
  const k = LIST[game], issue = game === 'wheel' ? puzzleIssue : questionIssue, when = (x) => seen(game)[mark(x)];
  const stock = new Set((window.STARTERS || []).flatMap((s) => s[k].map((r) => bare(game === 'wheel' ? r[1] : r[0]))).concat(BANK[k].map(words)));
  const good = (L) => L.filter((x) => !issue(x)), all = good(pack ? withPacks({ puzzles: [], questions: [] })[k].filter((x) => about(pack, x)) : withBank(deck)[k]), had = new Set(all.map(words)), extra = pack ? oldest(good(withBank(deck)[k]), when).filter((x) => !had.has(words(x))) : [], own = pack ? [] : mix(all.filter((x) => !stock.has(words(x)) && !when(x)));
  const rest = (not) => line(game, oldest(all.filter((x) => !not.includes(x)), when), extra.filter((x) => !not.some((y) => words(y) === words(x)))), L = mix(own.concat(rest(own)).slice(0, many));
  // Twists stay out of the first two rounds, so newcomers learn the plain game first.
  const kinds = oldest(Object.keys(G[game].twists).filter((t) => !not.includes(t) && (!G[game].climb || !G[game].climb.some((c) => c.kind === t))), (t) => seen(`${game}-twists`)[t]), tw = {};
  // Carat builds up: every puzzle has its place in the plan (climb in content.js).
  if (game === 'wheel') { let n = 0; if (G.twists) L.forEach((x, i) => { const { kind } = climbAt(i, L.length); if (kind) tw[x.id] = kind === 'any' ? kinds[n++ % kinds.length] : kind; }); }
  // Chorus has one in every round but the first, and always ends in Total chaos.
  else if (game === 'feud' && G.twists) { const K = kinds.filter((k) => k !== 'chaos'); L.slice(1).forEach((x, i, all) => { tw[x.id] = i === all.length - 1 ? 'chaos' : K[i % K.length]; });
    // Upside down and Lucky draw need answers that pay differently, so they trade places with another round's twist.
    const P = L.slice(1, -1), odd = (x) => ['flip', 'lucky'].includes(tw[x.id]); P.filter((x) => x.even && odd(x)).forEach((x) => { const y = P.find((z) => !z.even && !odd(z)); if (y) [tw[x.id], tw[y.id]] = [tw[y.id], tw[x.id]]; }); }
  else mix(L.slice(2)).slice(0, G.twists).forEach((x, i) => { tw[x.id] = kinds[i % kinds.length]; });
  // The questions of Chorus's final round: others than the ones on the boards.
  const fast = game === 'feud' ? rest(L).slice(0, G.feud.finalQuestions).map((x) => x.id) : undefined;
  return Object.assign({ ids: L.map((x) => x.id), tw }, fast ? { fast } : {}, game === 'wheel' ? { bonus: BONUS.indexOf(line('wheel-bonus', ...[about, (p, x) => pack && !x.pack].map((test) => oldest(BONUS.filter((x) => test(pack, x)), (x) => seen('wheel-bonus')[mark(x)])))[0]) } : {});
}
// Glint plays Carat's puzzles, out of the same memory, so a night with both never has one twice.
export const drawToss = (deck, pack) => ({ rounds: makeDraw(deck, 'wheel', pack, G.toss.rounds).ids.map((id) => ({ id })) });
