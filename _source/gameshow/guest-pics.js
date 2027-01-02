// What stands for the game on the page that says how to play, and on phones. Drawn like the others in art.js. GUEST_SHAPES float behind the lobby, 100 by 100 (SHAPES in host.js).
// People are the family's drawn ones (cast.js). Bobbleheads are only for real players.
import { headOf, WHO } from './cast.js';
const swim = (x, y, who) => `<g transform="translate(${x} ${y}) scale(.4)">${headOf({ ...who, tone: ['#FF6257', '#C93A32', '#E04A40'], mark: '<circle cy="-32" r="10.500" fill="none" stroke="#fff" stroke-width="5"/>' })}</g>`;
const ROPE = `<svg class="guest-fathom" viewBox="-110 -130 220 250" aria-hidden="true"><path d="M0 62L-96 190H96z" fill="#D8F6F4" opacity=".34"/><path d="M-4-128Q14-60 0 60" fill="none" stroke="#fff" stroke-width="7"/><path d="M-4-128Q14-60 0 60" fill="none" stroke="#FF6257" stroke-width="3.500"/>${swim(4, -92, WHO[0][0])}${swim(8, -18, WHO[0][1])}${swim(0, 56, WHO[1][1])}<g fill="none" stroke="#fff" stroke-width="5"><circle cx="58" cy="-30" r="13"/><circle cx="74" cy="-74" r="8"/><circle cx="-58" cy="-64" r="10"/></g></svg>`;
export const GUEST_ART = { fathom: ROPE };
export const GUEST_SHAPES = { fathom: ['M50 6A44 44 0 1 0 50.100 6zM50 18A32 32 0 1 1 49.900 18z', 'M14 46Q14 8 50 8 86 8 86 46V54H78Q80 74 74 94 66 82 66 54H58Q60 78 50 98 40 78 42 54H34Q34 82 26 94 20 74 22 54H14z', 'M4 50Q30 18 66 42L94 22V78L66 58Q30 82 4 50z'] };
