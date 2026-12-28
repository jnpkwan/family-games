// What a saved try says about itself. No screens here, so it can be tested on its own.
import { TEMPO, SHADE, HUNT } from '../content.js';
import { tempoRound, raceTime, racePoints, huntPoints } from '../score.js';
export const AGAIN = 5 * 60000; // this long after a try was started, the player can start it again themselves
const num = (d) => String(d || '').split(',').map(Number);
const time = (s) => (s < 60 ? `${(+s).toFixed(1)} s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
// In words, what they did in it.
export function did(g, t) {
  const v = num(t.d);
  if (g === 'tempo') return v.length === 5 ? `${v.reduce((n, x) => n + x, 0).toFixed(2)} s off over 5 rounds` : '';
  if (g === 'shade') return `${v[0]} of ${SHADE.find} in ${time(v[2] || 0)}${v[1] ? `, ${v[1]} wrong` : ''}`;
  return `${v[0] + v[1]} of 10 Cokes${v[1] ? ' with the golden one' : ''}${v[2] !== undefined ? ` in ${time(v[2])}` : ''}`;
}
// i = which try it was (0, 1 or 2), because every Coke map has its own points. kind: done, playing, lost (started a while ago, no score), odd (doesn't add up)
export function check(g, t, now, i = 0) {
  if (t.p === undefined) return now - t.s < AGAIN ? { kind: 'playing', say: 'Playing now' } : { kind: 'lost', say: 'Started, but no score came in' };
  const odd = (say) => ({ kind: 'odd', say }), v = num(t.d), took = t.f ? (t.f - t.s) / 1000 : 0, off = (a, b, by = 1) => Math.abs(a - b) > by;
  if (v.some(Number.isNaN)) return odd('The details don’t read right');
  if (g === 'tempo') {
    if (v.length !== 5 || off(t.p, v.reduce((n, x) => n + tempoRound(x), 0), 22)) return odd('The points don’t match the five rounds');
    const sum = (L) => L.reduce((n, x) => n + x, 0); if (took && took + 3 < sum(TEMPO.sets[0].s) - sum(v)) return odd('Faster than five rounds can take'); // the three sets add up to the same
    if (v.reduce((n, x) => n + x, 0) < .1) return odd('All five rounds almost perfect. Worth asking about');
  }
  if (g === 'shade') {
    if (v[0] > SHADE.find || off(t.p, racePoints(raceTime(v[0], v[2])), 3)) return odd('The points don’t match the race');
    if (v[0] >= SHADE.find && v[2] < SHADE.find * .5) return odd('Faster than anybody can tap');
    if (took && v[2] - v[1] * 3 > took + 5) return odd('The time is longer than the try itself');
  }
  if (g === 'hunt') {
    if (v[0] > 9 || v[1] > 1 || (v[2] !== undefined && off(t.p, huntPoints(v[0], v[1], v[2], HUNT.maps[i]), 3))) return odd('The points don’t match the Cokes');
    if (v[2] !== undefined && v[0] + v[1] > 9 && v[2] < 8) return odd(`All 10 Cokes in ${time(v[2])} is very quick. Worth asking about`);
  }
  return { kind: 'done', say: '' };
}
