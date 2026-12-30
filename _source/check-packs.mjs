// Checks every pack before it goes in: node _source/check-packs.mjs
// It looks for what goes wrong in a game: puzzles that don't fit the board, answers the game would refuse or put in the wrong place, bonus puzzles that give themselves away, too few
// rounds for a full game, Petal answers that don't fit a square, a pack that's missing from packs.js or doodle-words.js.
// With BIBLE=<file> it also compares every verse with the text. The file is JSON: { "Psalm 23:1": ["one translation", "another"], ... }.
import { build } from 'esbuild';
import { readFileSync, readdirSync } from 'node:fs';
const here = (p) => new URL(p, import.meta.url).pathname;
globalThis.window = Object.assign(Object.create(globalThis), { matchMedia: () => ({ matches: false }), requestAnimationFrame: setTimeout, cancelAnimationFrame: clearTimeout, setTimeout, clearTimeout, setInterval, clearInterval }); new Function('window', readFileSync(here('../gameshow/content.js'), 'utf8'))(window);
const out = await build({ stdin: { contents: "export * as P from './packs.js'; export { WORDS } from './doodle-words.js'; export { G, puzzleIssue, questionIssue, readBoard, match, norm, bare } from './common.js'; export { judgeGuess } from './doodle-rules.js';", resolveDir: here('./gameshow') }, bundle: true, write: false, format: 'esm' });
const { P, WORDS, G, puzzleIssue, questionIssue, readBoard, match, norm, bare, judgeGuess } = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
let bad = 0; const no = (...a) => { bad++; console.log('  FIX', ...a); }, ids = Object.keys(P.PACKS).filter(Boolean), twice = (L) => L.filter((x, i) => L.indexOf(x) !== i);
readdirSync(here('./gameshow')).map((f) => (/^pack-(\w+)\.js$/.exec(f) || [])[1]).filter(Boolean).forEach((id) => { if (!ids.includes(id)) no(`pack-${id}.js isn't in packs.js`); });
const bible = process.env.BIBLE ? JSON.parse(readFileSync(process.env.BIBLE, 'utf8')) : null;
for (const id of ids) {
  const Z = P.PUZZLES.filter((x) => x.pack === id), Q = P.QUESTIONS.filter((x) => x.pack === id), B = P.BONUS.filter((x) => x.pack === id), W = WORDS.filter((x) => x.pack === id);
  const lv = Object.fromEntries(['easy', 'medium', 'hard'].map((l) => [l, W.filter((w) => w.level === l).length]));
  console.log(`${P.PACKS[id].name}: ${Z.length} puzzles, ${B.length} bonus puzzles, ${Q.length} questions, ${Object.entries(lv).map((e) => e.join(' ')).join(', ')} words`);
  if (Z.length < G.rounds * 2) no('too few puzzles for two games'); if (Q.length < (G.rounds + G.feud.finalQuestions) * 2) no('too few questions for two games'); if (!B.length) no('no bonus puzzles');
  Object.entries(lv).forEach(([l, n]) => { if (n < G.doodle.rounds * 3) no(`too few ${l} words for one game of Easel`); });
  twice(Z.map((x) => bare(x.text))).forEach((x) => no('puzzle twice:', x)); twice(Q.map((x) => bare(x.q))).forEach((x) => no('question twice:', x)); twice(W.map((x) => `${x.level} ${norm(x.text)}`)).forEach((x) => no('word twice:', x));
  for (const x of Z) {
    if (puzzleIssue(x)) no(x.text, puzzleIssue(x)); if (x.hint.length > 42) no('long clue:', x.hint); if (/[^A-Za-z ’'-]/.test(x.text)) no('a sign the board can’t hide:', x.text);
    if (bare(x.hint).includes(bare(x.text))) no('the clue gives it away:', x.text);
    if (x.ref && bible) { const T = bible[x.ref]; if (!T) no('no such verse:', x.ref); else if (!T.some((t) => bare(t).includes(bare(x.text)))) no(x.ref, `“${x.text}” isn't what it says:`, T.join(' / ')); }
  }
  for (const x of B) { const hid = [...x.text.toUpperCase()].filter((c) => /[A-Z]/.test(c) && !G.wheel.bonus.given.includes(c)), n = {}; hid.forEach((c) => { n[c] = (n[c] || 0) + 1; }); const best = (v, k) => Object.entries(n).filter(([c]) => 'AEIOU'.includes(c) === v).map((e) => e[1]).sort((a, b) => b - a).slice(0, k).reduce((a, b) => a + b, 0); const left = hid.length - best(false, G.wheel.bonus.consonants) - best(true, G.wheel.bonus.vowels); if (left < 2) no('bonus puzzle too easy:', x.text, `${left} left`); if (puzzleIssue(x)) no(x.text, puzzleIssue(x)); }
  for (const x of Q) {
    if (questionIssue(x)) no(x.q, questionIssue(x)); if (x.q.length > 62) no('long question:', x.q); const S = readBoard(x.answers); if (S.length < G.feud.fewest || S.length > G.feud.points.length) no(x.q, `${S.length} answers`);
    S.forEach((s, i) => { if (s.text.length > 32) no('long answer:', s.text); [s.text, ...s.also].forEach((t) => { const at = match(t, S); if (at !== i) no(`${x.q}: “${t}” counts as “${(S[at] || {}).text}” instead of “${s.text}”`); }); });
  }
  const C = P.CLUES[id] || [], low = (t) => norm(t); if (C.length !== 150) no(`Petal needs 150 clues, ten columns of 15. There are ${C.length}`); C.forEach((x, i) => { if (x.col !== C[i - i % 15].col) no('Petal column without 15 lines:', x.col); }); if (new Set(C.map((x) => x.col)).size !== 10) no('Petal needs ten columns with different names'); twice(C.map((x) => low(x.a))).forEach((x) => no('Petal answer twice:', x)); twice(C.map((x) => low(x.q))).forEach((x) => no('Petal clue twice:', x));
  for (const x of C) {
    if (x.a.split(/[ -]/).some((t) => t.length > 9) || x.a.length > 13) no('too long for a square in Petal:', x.a); if (!x.q || x.q.length > 56) no('Petal clue missing or too long:', x.a, x.q); if (x.col.length > 18) no('long column name:', x.col);
    C.filter((y) => y.col === x.col && ` ${low(x.q)} `.includes(` ${low(y.a)} `)).forEach((y) => no('Petal clue names an answer of its own column:', `${x.a}: ${x.q}`, y === x ? '' : `(${y.a})`));
  }
  for (const w of W) { if (/[^A-Za-z0-9 .,’'&-]/.test(w.text)) no('odd sign:', w.text); if (w.text.split(/[ -]/).some((t) => t.length > 14) || w.text.length > 36) no('long word:', w.text); [w.text, ...w.also].forEach((t) => { if (judgeGuess(t, w) !== 2) no('Easel refuses', t); }); }
}
const packed = new Set(WORDS.map((w) => w.pack)); ids.forEach((id) => { if (!packed.has(id)) no(`${id} isn't in doodle-words.js`); });
console.log(bad ? `${bad} to fix` : 'All good'); process.exit(bad ? 1 : 0);
