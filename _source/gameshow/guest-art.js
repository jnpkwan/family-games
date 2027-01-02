// The little world behind "How do you want to play?" for the games with pages of their own (guests.js). It's the same drawing as on their card of the home page (home/cards/draw.mjs).
import charm from '../home/cards/charm.svg';
import dusk from '../home/cards/dusk.svg';
import fathom from '../home/cards/fathom.svg';
import poise from '../home/cards/poise.svg';
const world = (svg) => [{ far: `<div class="lay">${svg.trim()}</div>`, top: '' }, (w) => w.far];
export const GUEST_WORLDS = { charm: world(charm), dusk: world(dusk), fathom: world(fathom), poise: world(poise) };
