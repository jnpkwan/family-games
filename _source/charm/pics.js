// The little pictures on the card before a round, on the big screen and on the phone, out of the game's own drawings (art.js), and the two teams on the family's "Pick your team".
import { broom, grip, hat, riderSvg, skinOf, panda, bubble, star, whirl, zap, TEAM } from './art.js';
// A canvas drawing as a picture in an <svg>, 200 by 120 with 0,0 in the middle.
const draw = (f) => { const c = document.createElement('canvas'); c.width = 600; c.height = 360; const x = c.getContext('2d'); x.scale(3, 3); x.translate(100, 60); f(x); return c.toDataURL(); };
const svg = (h) => `<svg viewBox="-100 -60 200 120" aria-hidden="true">${h}</svg>`, img = (f) => `<image href="${draw(f)}" x="-100" y="-60" width="200" height="120"/>`;
const at = (x, X, Y, k, f) => { x.save(); x.translate(X, Y); x.scale(k, k); f(x); x.restore(); };
/** Somebody on a broom, as SVG with their feet at 0,0. */
const fly = (n, team, X, Y, k, dir = 1) => `<g transform="translate(${X} ${Y}) scale(${k * dir} ${k}) rotate(-6)">${riderSvg(n, team)}<image href="${over(n, team)}" x="-150" y="-280" width="300" height="300"/></g>`;
// The hat, the broom and the hands go in front of them.
const kept = {}, over = (n, team) => kept[n + team * 8] || (kept[n + team * 8] = (() => { const c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d'); x.scale(2, 2); x.translate(150, 280); hat(x, 6, -151, .86, team, .03); broom(x, team, 1); grip(x, skinOf(n, team), 1); return c.toDataURL(); })());
const caught = (x, X, Y, k, left = 1) => { panda(x, X, Y + 50 * k, 100 * k, 0, null, 1); bubble(x, X, Y, 64 * k, .3, left); };
export const PICS = {
  fly: () => svg(`<path d="M-84 34Q-20 46 56-30" fill="none" stroke="#7A59B5" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/><circle cx="66" cy="-38" r="10" fill="none" stroke="#FF5A4D" stroke-width="5"/>${fly(0, 0, -16, 50, .46)}`),
  zap: () => svg(`${fly(0, 0, -60, 42, .38)}${img((x) => { zap(x, Array.from({ length: 9 }, (_, i) => [12 - i * 5, 2 - i * .6]), 7, 0, .1); caught(x, 62, 2, .82); })}`),
  free: () => svg(`${img((x) => caught(x, 42, 4, .84, .6))}<g fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"><path d="M42-58A62 62 0 0 1 96 34"/></g>${fly(1, 0, -46, 46, .4)}`),
  tap: () => svg(img((x) => { caught(x, 0, 2, .9); x.strokeStyle = '#7A59B5'; x.lineWidth = 4; x.lineCap = 'round'; for (const s of [-1, 1]) for (const k of [0, 1]) { x.beginPath(); x.arc(0, 2, 68 + k * 12, s > 0 ? -.35 : Math.PI - .35, s > 0 ? .35 : Math.PI + .35); x.stroke(); } })),
  star: () => svg(img((x) => star(x, 0, 2, 26, .2))), wind: () => svg(img((x) => whirl(x, 0, 4, 46, .4)))
};
/** Three of a side on their brooms, for "Pick your team" (../gameshow/sides.js). Plain SVG: that page draws it while it's being put together. */
export const riders = (t) => `<svg class="crew" viewBox="-166 -262 332 272" aria-hidden="true">${[[-84, -96, .62, 1], [84, -70, .62, 2], [0, 4, .86, 0]].map(([x, y, k, n]) => fly(n, t, x, y, k, t ? -1 : 1)).join('')}</svg>`;
export const COLORS = TEAM;
