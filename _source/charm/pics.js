// The card before a round with its little pictures, on the big screen and on the phone, out of the game's own drawings (art.js), and the two teams on the family's "Pick your team".
import { broom, grip, hat, riderSvg, skinOf, light, dotted, glint, comet, TEAM, GOLD } from './art.js';
import { CREATURES } from './creatures.js';
// A canvas drawing as a picture in an <svg>, 200 by 120 with 0,0 in the middle, in front of a bit of night.
const draw = (f) => { const c = document.createElement('canvas'); c.width = 600; c.height = 360; const x = c.getContext('2d'); x.scale(3, 3); x.translate(100, 60); f(x); return c.toDataURL(); };
const night = (h) => `<svg viewBox="-100 -60 200 120" aria-hidden="true"><rect x="-100" y="-60" width="200" height="120" rx="16" fill="#33205A"/>${h}</svg>`, img = (f) => `<image href="${draw(f)}" x="-100" y="-60" width="200" height="120"/>`;
/** Somebody on a broom, as SVG with their feet at 0,0. */
const fly = (n, team, X, Y, k, dir = 1) => `<g transform="translate(${X} ${Y}) scale(${k * dir} ${k}) rotate(-6)">${riderSvg(n, team)}<image href="${over(n, team)}" x="-150" y="-280" width="300" height="300"/></g>`;
// The hat, the broom and the hands go in front of them.
const kept = {}, over = (n, team) => kept[n + team * 8] || (kept[n + team * 8] = (() => { const c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d'); x.scale(2, 2); x.translate(150, 280); hat(x, 6, -151, .86, team, .03); broom(x, team, 1); grip(x, skinOf(n, team), 1); return c.toDataURL(); })());
// A bend from a to b, b as high as it is, in steps.
const bend = (a, b, up, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * up]; });
const PICS = {
  line: () => { const L = bend([-76, 26], [78, 4], 52); return night(`${img((x) => { dotted(x, L, 3.4, TEAM[0].l, .9); light(x, [L.slice(0, 18)], 3, TEAM[0].c); [0, 30].forEach((i) => glint(x, ...L[i], 13)); glint(x, ...L[17], 15, '#fff', 1, .6); })}${fly(0, 0, -24, 32, .36)}`); },
  gold: () => { const L = bend([-58, -14], [58, -14], 24); return night(`${img((x) => { dotted(x, L, 3.4, GOLD, .9); light(x, [L.slice(0, 11), L.slice(20)], 3, GOLD); [0, 30].forEach((i) => glint(x, ...L[i], 13, GOLD)); [10, 20].forEach((i) => glint(x, ...L[i], 13, '#fff', 1, .6)); })}${fly(0, 0, -62, 48, .36)}${fly(2, 0, 62, 48, .36, -1)}`); },
  star: () => night(img((x) => { const L = bend([-72, 30], [18, -12], 30, 14).reverse(); dotted(x, bend([24, -12], [66, 22], 8), 3, '#fff', .7); light(x, [bend([44, 44], [92, -8], 12)], 3, TEAM[1].c); comet(x, 20, -14, 17, L, .2); }))
};
/** What the card before a round says. kind = which creature is asleep, as its number. The card never says which one it is, only a clue. */
export const cardOf = (kind, first) => ({
  name: 'Who’s asleep up there?', boxes: [{ pic: PICS.line(), text: '<b>Thumb down</b>, and follow the dotted line' }, { pic: PICS.gold(), text: '<b>Golden lines need two,</b> one at each end' }, { pic: PICS.star(), text: '<b>Tap a falling star.</b> Tap again to throw it at their drawing' }],
  tells: [[true, 'A clue', Object.values(CREATURES)[kind % Object.keys(CREATURES).length].clue], first ? [false, 'The sun comes up', 'Wake yours before dawn, and before they wake theirs.'] : [false, 'A surprise in the sky', 'It happens halfway. Nobody knows which one.']]
});
/** Three of a side on their brooms, for "Pick your team" (../gameshow/sides.js). Plain SVG: that page draws it while it's being put together. */
export const riders = (t) => `<svg class="crew" viewBox="-166 -262 332 272" aria-hidden="true">${[[-84, -96, .62, 1], [84, -70, .62, 2], [0, 4, .86, 0]].map(([x, y, k, n]) => fly(n, t, x, y, k, t ? -1 : 1)).join('')}</svg>`;
