// The little world behind "How do you want to play?" for the games with pages of their own (guests.js). It's the same drawing as on their card of the home page (home/cards/draw.mjs).
import fathom from '../home/cards/fathom.svg';
const world = (svg) => [{ far: `<div class="lay">${svg.trim()}</div>`, top: '' }, (w) => w.far];
export const GUEST_WORLDS = { fathom: world(fathom) };
