// The packs: a whole game of Carat, Chorus or Easel about one thing. Each one is a file of its own (how it's put together is in pack-trivia.js).
// A new pack gets a line here and one in doodle-words.js. The order here is the order on the page where the host picks.
// Only the big screen loads this: the phones know Easel's words by number, and nothing else.
import * as trivia from './pack-trivia.js';
import * as songs from './pack-songs.js';
import * as church from './pack-church.js';
import { BONUS as USUAL } from './bonus-rules.js';
const FILES = { trivia, songs, church };

// '' is what the games play without a pack: the party's own rounds and the big pool (bank.js).
export const PACKS = Object.assign({ '': { name: 'The usual', note: 'Family life, food and everyday things' } }, ...Object.entries(FILES).map(([id, f]) => ({ [id]: f.ABOUT })));
export const GAMES_WITH = ['wheel', 'feud', 'doodle']; // the games that can play one
export const packName = (id) => (id && PACKS[id] ? PACKS[id].name : '');
// Every round knows its pack by its id. ours = the board may show fewer answers (host.js), unless the pack says it has them all.
export const PUZZLES = Object.entries(FILES).flatMap(([pack, f]) => f.PUZZLES.map(([hint, text, ref], i) => Object.assign({ id: `${pack}${i}`, pack, hint, text }, ref ? { ref } : {})));
export const QUESTIONS = Object.entries(FILES).flatMap(([pack, f]) => f.QUESTIONS.map(([q, answers, all], i) => Object.assign({ id: `${pack}${i}`, pack, q, answers }, all ? {} : { ours: true })));
// Carat's bonus puzzles, the usual ones first. A game remembers its own by its place in this list.
export const BONUS = USUAL.map((x) => Object.assign({ pack: '' }, x)).concat(Object.entries(FILES).flatMap(([pack, f]) => f.BONUS.map(([hint, text]) => ({ pack, hint, text }))));
