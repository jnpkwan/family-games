// How the places of Brink look: the floor (shove-floors.js) and what moves on it (shove-moves.js), together.
import { dice } from './shove-shapes.js';
import { FLOORS, paintTop as top, paintBack as back } from './shove-floors.js';
import { MOVES } from './shove-moves.js';
export const LOOKS = Object.fromEntries(Object.keys(FLOORS).map((m) => [m, { ...FLOORS[m], ...MOVES[m] }]));
export const paintTop = (W, q) => top(W, q, dice(W.pieces.length * 31 + 7)), paintBack = (W, w, h) => back(W, w, h, dice(77));
