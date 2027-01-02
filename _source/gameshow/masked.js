// Ruse's guests: the family's people (cast.js) in evening colors, behind a mask from art.js. They're on the card of the home page, behind "How do you want to play?" and in the walkthrough.
import { who, WHO } from './cast.js';
import { maskArt } from './art.js';
// What each of the eight wears to the party: the shirt and the hat, their dark side, the brim.
const DRESS = [
  [['#F3E3CF', '#CDB396', '#D9C0A2'], ['#C2264F', '#8C1238', '#9C1A42'], ['#138A70', '#0B5C4B', '#0E6B57'], ['#3F6BD8', '#274A9E', '#2F56B4']],
  [['#7C4DDB', '#5630A6', '#6239BA'], ['#F0572E', '#B83A18', '#CC4722'], ['#C22E6A', '#8A1B49', '#9E2355'], ['#2E62B8', '#1B3F80', '#234D96']]
];
// What's on the hats: a little diamond, like on a playing card.
const GEM = '<path d="M0-46L10-32 0-18-10-32Z" fill="#fff"/>';
const person = (t, n, i, o = {}) => who(t, n, { tone: DRESS[t][n % 4], mark: GEM, wear: t === 0 && n === 1 ? '' : WHO[t][n % 4].wear, mood: [0, 1, 0, 2][(t * 4 + n) % 4], shut: 0, ...o, over: `<g transform="translate(0 16) scale(1.27)"><g class="slip">${maskArt(i, i === 4 ? 5 : i)}</g></g>` });
// t, n = who it is, i = which mask (the fifth is blue here, because orange is lost on a face). Anything else is an option of person() in cast.js. The feet are at 0,0. The mask sits in a group of its own, so it can slip.
export const masked = (t, n, i, o) => `<g class="bob">${person(t, n, i, o)}</g>`;
