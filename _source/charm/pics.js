// The little pictures on the card before a round, on the big screen and on the phone, out of the game's own drawings (art.js), and the two teams on the family's "Pick your team".
import { broom, grip, hat, riderSvg, skinOf, frog, bubble, star, whirl, zap, hollow, bouncer, cloud, crown, giant, TEAM } from './art.js';
// A canvas drawing as a picture in an <svg>, 200 by 120 with 0,0 in the middle.
const draw = (f) => { const c = document.createElement('canvas'); c.width = 600; c.height = 360; const x = c.getContext('2d'); x.scale(3, 3); x.translate(100, 60); f(x); return c.toDataURL(); };
const svg = (h) => `<svg viewBox="-100 -60 200 120" aria-hidden="true">${h}</svg>`, img = (f) => `<image href="${draw(f)}" x="-100" y="-60" width="200" height="120"/>`;
const at = (x, X, Y, k, f) => { x.save(); x.translate(X, Y); x.scale(k, k); f(x); x.restore(); };
/** Somebody on a broom, as SVG with their feet at 0,0. */
const fly = (n, team, X, Y, k, dir = 1) => `<g transform="translate(${X} ${Y}) scale(${k * dir} ${k}) rotate(-6)">${riderSvg(n, team)}<image href="${over(n, team)}" x="-150" y="-280" width="300" height="300"/></g>`;
// The hat, the broom and the hands go in front of them.
const kept = {}, over = (n, team) => kept[n + team * 8] || (kept[n + team * 8] = (() => { const c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d'); x.scale(2, 2); x.translate(150, 280); hat(x, 6, -151, .86, team, .03); broom(x, team, 1); grip(x, skinOf(n, team), 1); return c.toDataURL(); })());
const caught = (x, X, Y, k, left = 1) => { frog(x, X, Y + 50 * k, 100 * k, 0, null, 1); bubble(x, X, Y, 64 * k, .3, left); };
export const PICS = {
  fly: () => svg(`<path d="M-84 34Q-20 46 56-30" fill="none" stroke="#7A59B5" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/><circle cx="66" cy="-38" r="10" fill="none" stroke="#FF5A4D" stroke-width="5"/>${fly(0, 0, -16, 50, .46)}`),
  zap: () => svg(`${fly(0, 0, -66, 42, .38)}${img((x) => { zap(x, Array.from({ length: 9 }, (_, i) => [2 - i * 5, 2 - i * .6]), 7, 0, .1); caught(x, 45, 2, .82); })}`),
  free: () => svg(`${img((x) => caught(x, 42, 4, .84, .6))}<g fill="none" stroke="#FFC93C" stroke-width="6" stroke-linecap="round"><path d="M42-58A62 62 0 0 1 96 34"/></g>${fly(1, 0, -46, 46, .4)}`),
  tap: () => svg(img((x) => { caught(x, 0, 2, .9); x.strokeStyle = '#7A59B5'; x.lineWidth = 4; x.lineCap = 'round'; for (const s of [-1, 1]) for (const k of [0, 1]) { x.beginPath(); x.arc(0, 2, 68 + k * 12, s > 0 ? -.35 : Math.PI - .35, s > 0 ? .35 : Math.PI + .35); x.stroke(); } })),
  star: () => svg(img((x) => star(x, 0, 2, 26, .2))), wind: () => svg(img((x) => whirl(x, 0, 4, 46, .4))),
  trees: () => svg(`${img((x) => { x.save(); x.beginPath(); x.roundRect(-100, -60, 200, 120, 16); x.clip(); x.fillStyle = '#8163BC'; x.fillRect(-100, -60, 200, 120); x.translate(0, -60); hollow(x, -58, 52, 20, 124, .4); hollow(x, 58, 52, 20, 124, .9); x.restore(); })}<g fill="none" stroke="#FFC93C" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"><path d="M-34-22Q0-46 34-22"/></g>${fly(0, 0, 4, 40, .34)}`),
  fog: () => svg(`<rect x="-100" y="-60" width="200" height="120" rx="16" fill="#8163BC"/>${fly(0, 0, 0, 52, .42)}${img((x) => cloud(x, 0, 8, 50, .2, .78))}`),
  dark: () => svg(`<rect x="-100" y="-60" width="200" height="120" rx="16" fill="#160B36"/><circle r="56" fill="#33205A"/><circle r="44" fill="#7A59B5"/>${fly(0, 0, 0, 44, .38)}<g fill="#22C7B8"><circle cx="78" cy="-28" r="4"/><circle cx="-82" cy="20" r="4"/></g>`),
  shrooms: () => svg(`${img((x) => { x.save(); x.beginPath(); x.roundRect(-100, -60, 200, 120, 16); x.clip(); x.fillStyle = '#8163BC'; x.fillRect(-100, -60, 200, 120); bouncer(x, -36, 14, 32, 70, .1, 0); x.restore(); })}<path d="M-6-14Q16-50 40-30" fill="none" stroke="#FFC93C" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"/>${fly(1, 1, 58, 30, .36)}`),
  giant: () => svg(`${img((x) => giant(x, -34, 2, 42, -.35, 0))}<g fill="none" stroke="#7A59B5" stroke-width="5" stroke-linecap="round"><path d="M-96-20h-10M-98 4h-14M-94 28h-10"/></g>${fly(1, 0, 62, 36, .36)}`),
  crown: () => svg(`${fly(0, 0, 0, 58, .46)}${img((x) => crown(x, 4, -38, .42, 0))}`),
  stars: () => svg(img((x) => { star(x, -56, 14, 15, .2); star(x, 4, -16, 21, .5); star(x, 62, 20, 14, .9); }))
};
/** Three of a side on their brooms, for "Pick your team" (../gameshow/sides.js). Plain SVG: that page draws it while it's being put together. */
export const riders = (t) => `<svg class="crew" viewBox="-166 -262 332 272" aria-hidden="true">${[[-84, -96, .62, 1], [84, -70, .62, 2], [0, 4, .86, 0]].map(([x, y, k, n]) => fly(n, t, x, y, k, t ? -1 : 1)).join('')}</svg>`;
export const COLORS = TEAM;
