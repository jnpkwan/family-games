// The packs: a whole game of Carat, Chorus, Easel or Petal about one thing. Each one is a file of its own (how it's put together is in pack-trivia.js).
// A new pack gets a line here and one in doodle-words.js. The order here is the order on the page where the host picks.
// Only the big screen loads this: the phones know Easel's words by number, and nothing else.
import * as trivia from './pack-trivia.js';
import * as songs from './pack-songs.js';
import * as church from './pack-church.js';
import * as nineties from './pack-nineties.js';
import { BONUS as USUAL } from './bonus-rules.js';
const FILES = { trivia, songs, church, nineties };

// '' is what the games play without a pack: the party's own rounds and the big pool (bank.js).
export const PACKS = Object.assign({ '': { name: 'The usual', note: 'Family life, food and everyday things' } }, ...Object.entries(FILES).map(([id, f]) => ({ [id]: f.ABOUT })));
export const GAMES_WITH = ['wheel', 'feud', 'doodle', 'bingo']; // the games that can play one
export const NUMBERS = { name: 'Numbers', note: 'The usual one, from 1 to 75' }; // what Petal calls it when there's no pack
export const packName = (id) => (id && PACKS[id] ? PACKS[id].name : '');
// Every round knows its pack by its id. ours = the board may show fewer answers (host.js), unless the pack says it has them all.
export const PUZZLES = Object.entries(FILES).flatMap(([pack, f]) => f.PUZZLES.map(([hint, text, ref], i) => Object.assign({ id: `${pack}${i}`, pack, hint, text }, ref ? { ref } : {})));
export const QUESTIONS = Object.entries(FILES).flatMap(([pack, f]) => f.QUESTIONS.map(([q, answers, all], i) => Object.assign({ id: `${pack}${i}`, pack, q, answers }, all ? {} : { ours: true })));
// Carat's bonus puzzles, the usual ones first. A game remembers its own by its place in this list.
export const BONUS = USUAL.map((x) => Object.assign({ pack: '' }, x)).concat(Object.entries(FILES).flatMap(([pack, f]) => f.BONUS.map(([hint, text]) => ({ pack, hint, text }))));
// Petal's 75 clues, in the order of its numbers: col = the name of the column, a = the answer, q = the clue, text = what the draw remembers it by.
export const CLUES = Object.fromEntries(Object.entries(FILES).map(([pack, f]) => [pack, f.CLUES.flatMap(([col, L]) => L.split('\n').map((x) => { const i = x.indexOf(': '); return { col, a: x.slice(0, i), q: x.slice(i + 2), text: x.slice(i + 2) }; }))]));
