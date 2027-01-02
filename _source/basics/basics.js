// What every page of every game has in common. A fix here reaches all of them, so it's made once.
// Each page calls basics() once, and a page with nothing special about it needs no more than basics({ newest: { version } }).
// BASICS_STAMP is made from the files in this folder (put.mjs). A page that lacks it, or still has an older one, isn't published (check.mjs).
/* global BASICS_STAMP */
import { noZoom } from './zoom.js';
import { sureTaps } from './taps.js';
import { goOutside } from './outside.js';
import { keepNewest } from './newest.js';
import { holdStill } from './screen.js';
import { letRemoteIn } from './remote.js';
import { fullScreen } from './full.js';

// taps: false      = a page that's only looked at
// still: false      = a page that may be pulled down to reload it, because it isn't a game
// outside: {…}     = what outside.js can be told. false = a page inside another page, which takes care of it
// newest: {…}      = what newest.js needs to know: this page's version, and when it's a good moment. false = a page inside another page
// full: {…}        = what full.js can be told
// root = where the site begins, seen from this page
export function basics({ taps = true, still = true, outside = {}, full, newest, root }) {
  document.documentElement.dataset.basics = BASICS_STAMP;
  noZoom();
  if (still) holdStill();
  if (taps) sureTaps();
  if (outside) goOutside(outside);
  letRemoteIn(root);
  fullScreen(full);
  return newest ? keepNewest(newest) : undefined; // asks for a newer version right now
}
