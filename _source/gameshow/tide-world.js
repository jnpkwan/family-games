// Tide's world, behind its opening screen (opening.js) and on its card on the home page (build-home.mjs): two waves of paint about to crash into each other, with one of the family on top of each (tide-art.js).
// It's drawn on the same 400 by 420 stage as the others, with the ground at 0.
import { painter } from './tide-art.js';
const RED = ['#FF5340', '#D5301F', '#FF8B79'], BLUE = ['#3A66FF', '#1D41D6', '#86A3FF'];
// One wave, coming from the left. Behind it is a darker one, along its back runs the light, and its lip drips.
const wave = ([c, d, l]) => `<path d="M-2600 40V-96C-1500-150-700-70-470-140-330-184-250-262-150-268-86-272-44-240-34-206-70-222-104-206-108-170-112-120-60-60 20 40z" fill="${d}"/>
<path d="M-2600 40V-60C-1500-110-760-30-520-92-380-128-300-214-196-222-130-227-88-198-74-160-72-150-66-146-62-152-56-160-46-152-50-140-56-124-72-126-84-132-112-146-138-134-138-104-138-60-70-10 0 40z" fill="${c}"/>
<path d="M-2600-60C-1500-110-760-30-520-92-380-128-300-214-196-222-150-225-118-212-98-192-124-206-160-208-196-200-296-178-370-92-510-62-760-10-1500-86-2600-34z" fill="${l}"/>
<path d="M-250-150C-222-176-196-184-172-182" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/><circle cx="-272" cy="-126" r="5.5" fill="#fff" opacity=".9"/><path d="M-138-104C-138-134-112-146-84-132-100-128-112-114-108-92-102-54-50-6 0 40-70-10-138-60-138-104z" fill="${d}"/>`;
const drop = (x, y, r, c, t, d) => `<g class="fly" style="--t:${t}s;--d:-${d}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .25}" fill="#fff" opacity=".9"/></g>`;
export function tideWorld() {
  // They stand on a board, and the one with the brush up is about to strike.
  const board = (T) => `<path d="M-74-2C-40 12 50 14 84-16 92-22 98-10 88-2 58 24-50 24-78 8-88 2-82-6-74-2z" fill="#fff"/><path d="M-58 6C-20 15 40 14 72-4" fill="none" stroke="${T[0]}" stroke-width="5" stroke-linecap="round"/>`;
  const side = (T, t) => `<g class="swell${t ? ' b' : ''}">${wave(T)}<g class="rider"><g transform="translate(-196 -240) rotate(-7) scale(.75)">${board(T)}${painter(t, 0, { lean: 8, foot: [[-28, 4], [26, 2]], at: [66, -106], turn: 26, free: [-62, -78], blinks: true, look: 3 })}</g></g></g>`;
  return { top: '', far: `<div class="lay tidal"><svg viewBox="-200 -400 400 420" width="100%" height="100%" style="overflow:visible"><path d="M-300 40V-14C-120-30-60-4 6-16 22-18 34 0 30 40z" fill="${RED[1]}"/><path d="M400 40V-10C160-34 80-10 30-20 12-22-4-6 4 40z" fill="${BLUE[1]}"/><g transform="translate(-26 28)">${side(RED, 0)}</g><g transform="translate(26 38) scale(-.94 .94)">${side(BLUE, 1)}</g>${drop(-28, -246, 11, RED[0], 2.6, .4)}${drop(4, -286, 7, BLUE[2], 3.1, 1.2)}${drop(26, -236, 9, BLUE[0], 2.3, .9)}${drop(-6, -200, 6, RED[2], 2.9, 2)}${drop(50, -300, 5, RED[0], 3.4, 1.7)}${drop(-60, -300, 5, BLUE[0], 2.8, .2)}</svg></div>` };
}
