// The card before a round with its little pictures, on the big screen and on the phone, out of the game's own drawings (art.js, alive.js), and the two teams on the family's "Pick your team".
import { hat, riderSvg, wand, trail, grump, pot, TEAM, GOLD } from './art.js';
import { SPELLS } from './spells.js';
import { alive } from './alive.js';
// A canvas drawing as a picture in an <svg>, 200 by 120 with 0,0 in the middle, in front of a bit of night.
const draw = (f) => { const c = document.createElement('canvas'); c.width = 600; c.height = 360; const x = c.getContext('2d'); x.scale(3, 3); x.translate(100, 60); f(x); return c.toDataURL(); };
const night = (h) => `<svg viewBox="-100 -60 200 120" aria-hidden="true"><rect x="-100" y="-60" width="200" height="120" rx="16" fill="#33205A"/>${h}</svg>`, img = (f) => `<image href="${draw(f)}" x="-100" y="-60" width="200" height="120"/>`;
/** Somebody in their hat, as SVG with their feet at 0,0. */
const who = (n, team, X, Y, k, dir = 1, pose = 'yell') => `<g transform="translate(${X} ${Y}) scale(${k * dir} ${k})">${riderSvg(n, team, pose)}<image href="${over(team)}" x="-150" y="-280" width="300" height="300"/></g>`;
const kept = {}, over = (team) => kept[team] || (kept[team] = (() => { const c = document.createElement('canvas'); c.width = c.height = 600; const x = c.getContext('2d'); x.scale(2, 2); x.translate(150, 280); hat(x, 0, -151, .86, team, .03); return c.toDataURL(); })());
const K = (id) => SPELLS.findIndex((s) => s.id === id), one = (x, id, X, Y, r, t = .3) => { x.save(); x.translate(X, Y); x.scale(r, r); alive(x, K(id), t, false); x.restore(); };
const inked = (x, id, X, Y, r, w, c = TEAM[0].c) => trail(x, SPELLS[K(id)].line.map(([a, b]) => [X + a * r, Y + b * r]), w, c);
const talk = (x, X, Y, s, w) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X - w / 2, Y - 15, w, 30, 15); x.fill(); x.beginPath(); x.moveTo(X - w / 2 + 12, Y + 10); x.lineTo(X - w / 2 + 28, Y + 12); x.lineTo(X - w / 2 + 8, Y + 26); x.fill(); x.fillStyle = '#241548'; x.font = '700 19px -apple-system,BlinkMacSystemFont,Roboto,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y + 1, w - 20); };
const PICS = {
  yell: () => night(`${who(0, 0, -52, 56, .5)}${img((x) => talk(x, 36, -22, 'Draw a fish!', 122))}`),
  draw: () => night(`${img((x) => { inked(x, 'fish', -38, -4, 38, 3.4); wand(x, 0, 16, .62, 1, TEAM[0].c, true, .3); one(x, 'fish', 62, -18, 27); })}`),
  shove: () => night(img((x) => { grump(x, 32, 54, 104, -1, .2, 1); one(x, 'pumpkin', -58, 12, 22); one(x, 'bat', -72, -32, 17); one(x, 'star', -28, -34, 13); })),
  nameless: () => night(`${who(3, 1, -56, 56, .5)}${img((x) => talk(x, 30, -24, 'Like a banana!', 132))}`),
  moon: () => night(img((x) => { x.fillStyle = '#FFF0C4'; x.beginPath(); x.arc(0, 4, 34, 0, Math.PI * 2); x.fill(); [[-70, -18, 17], [-54, 30, 13], [66, -26, 18], [70, 24, 13], [0, 4, 20]].forEach(([a, b, r]) => one(x, 'moon', a, b, r)); })),
  dare: () => night(img((x) => { grump(x, -30, 54, 104, 1, .2, 1); talk(x, 56, -34, 'A star!', 78); one(x, 'star', 66, 24, 17); }))
};
/** What the card before a round says. k = the round. */
export const cardOf = (k) => ({
  name: ['Yell your spell. Draw theirs.', 'The whole spell book', 'The spells lost their names'][k - 1] || 'Conjure',
  boxes: [{ pic: k > 2 ? PICS.nameless() : PICS.yell(), text: k > 2 ? '<b>No names now.</b> Tell your side what it looks like' : '<b>Yell the spell on your phone.</b> Only your side can cast it' }, { pic: PICS.draw(), text: '<b>Hold, and draw theirs in the air.</b> Then let go' }, k > 2 ? { pic: PICS.moon(), text: '<b>Full moon?</b> Everybody draws one, and every moon counts' } : k > 1 ? { pic: PICS.dare(), text: '<b>The dragon dares you.</b> The first side to draw it wins a big shove' } : { pic: PICS.shove(), text: '<b>Every spell shoves the dragon.</b> Too late, and it stomps closer' }],
  tells: k > 1 ? [[true, 'They drew it wrong?', 'Yell what it looks like. It’s on your phone.'], [false, k > 2 ? 'It sneezes and dares, too' : 'Achoo!', k > 2 ? 'And the last ten seconds count double.' : 'When the dragon sneezes, your spell jumps to somebody else. Look again.']] : [[true, 'Crooked is fine', 'Draw big, in one line, with your whole arm.'], [false, 'Don’t guess', 'Draw something nobody asked for, and your wand goes cold.']]
});
/** Three of a side around their cauldron, for "Pick your team" (../gameshow/sides.js). Plain SVG: that page draws it while it's being put together. */
export const riders = (t) => `<svg class="crew" viewBox="-166 -262 332 272" aria-hidden="true">${[[-98, -14, .84, 1], [98, -14, .84, 2], [0, -34, .98, 0]].map(([x, y, k, n]) => who(n, t, x, y, k, t ? -1 : 1, n ? 'yell' : 'cast')).join('')}<image href="${boil(t)}" x="-90" y="-130" width="180" height="140"/></svg>`;
const pots = {}, boil = (t) => pots[t] || (pots[t] = (() => { const c = document.createElement('canvas'); c.width = 540; c.height = 420; const x = c.getContext('2d'); x.scale(3, 3); pot(x, 90, 136, 92, t, .4); return c.toDataURL(); })());
