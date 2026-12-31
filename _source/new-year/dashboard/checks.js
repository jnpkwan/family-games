// What a saved try says about itself. No screens here, so it can be tested on its own.
import { STEAL, PANTRY, HUNT } from '../content.js';
import { stealPoints, pantryTime, pantryPoints, huntPoints } from '../score.js';
export const AGAIN = 5 * 60000; // this long after a try was started, the player can start it again themselves
const num = (d) => String(d || '').split(',').map(Number);
const time = (s) => (s < 60 ? `${(+s).toFixed(1)} s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
// In words, what they did in it.
export function did(g, t) {
  const v = num(t.d);
  if (g === 'steal') return `${v[0]} of ${STEAL.goal} Cokes home${v[0] >= STEAL.goal ? ` in ${time(v[2] || 0)}` : ''}${v[1] ? `, caught ${v[1] === 1 ? 'once' : `${v[1]} times`}` : ''}`;
  if (g === 'pantry') return `${v[0]} of ${PANTRY.all} put away in ${time(v[2] || 0)}${v[1] ? `, dropped ${v[1]}` : ''}`;
  return `${v[0] + v[1]} of 10 Cokes${v[1] ? ' with the golden one' : ''}${v[2] !== undefined ? ` in ${time(v[2])}` : ''}`;
}
// i = which try it was (0, 1 or 2), because every place and every kitchen has its own points. kind: done, playing, lost (started a while ago, no score), odd (doesn't add up)
export function check(g, t, now, i = 0) {
  if (t.p === undefined) return now - t.s < AGAIN ? { kind: 'playing', say: 'Playing now' } : { kind: 'lost', say: 'Started, but no score came in' };
  const odd = (say) => ({ kind: 'odd', say }), v = num(t.d), took = t.f ? (t.f - t.s) / 1000 : 0, off = (a, b, by = 1) => Math.abs(a - b) > by;
  if (v.some(Number.isNaN)) return odd('The details don’t read right');
  if (g === 'steal') {
    if (v.length !== 3 || v[0] > STEAL.goal || off(t.p, stealPoints(v[0], v[2]), 3)) return odd('The points don’t match the Cokes');
    if (v[0] >= STEAL.goal && v[2] < 20) return odd('Faster than anybody can run');
  }
  if (g === 'pantry') {
    if (v.length !== 3 || v[0] > PANTRY.all || off(t.p, pantryPoints(pantryTime(v[0], v[2]), i), 3)) return odd('The points don’t match the time');
    if (v[0] >= PANTRY.all && v[2] < PANTRY.fast[i] * .6) return odd('Faster than anybody can walk');
  }
  if ((g === 'steal' || g === 'pantry') && took && v[2] > took + 5) return odd('The time is longer than the try itself');
  if (g === 'hunt') {
    if (v[0] > 9 || v[1] > 1 || (v[2] !== undefined && off(t.p, huntPoints(v[0], v[1], v[2], HUNT.maps[i]), 3))) return odd('The points don’t match the Cokes');
    if (v[2] !== undefined && v[0] + v[1] > 9 && v[2] < 18) return odd(`All 10 Cokes in ${time(v[2])} is very quick. Worth asking about`);
  }
  return { kind: 'done', say: '' };
}
