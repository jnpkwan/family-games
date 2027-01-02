// The people in Poise who aren't real players: the computer's waiters and the couples that waltz. All of them are from the cast that every game shares (gameshow/cast.js). Only somebody who really plays is a bobblehead.
import { person, WHO } from '../gameshow/cast.js';
import { TEAM } from './art.js';
const TAU = Math.PI * 2, path = (d, c) => `<path d="${d}" fill="${c}"/>`, BOX = [-112, -238, 224, 254];
// A picture of somebody is drawn once, and kept. (A canvas, because Safari draws those faster than an svg.)
const pics = {}; function pic(key, size, body) {
  key += `|${size}`; if (pics[key]) return pics[key]; const c = pics[key] = document.createElement('canvas'), h = 320 * size, w = Math.round(h * BOX[2] / BOX[3]), im = new Image(); c.width = w; c.height = h; im.onload = () => c.getContext('2d').drawImage(im, 0, 0, w, h);
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX.join(' ')}" width="${w}" height="${h}">${body()}</svg>`)}`; return c;
}
const put = (x, c, k) => x.drawImage(c, BOX[0] * k, BOX[1] * k, BOX[2] * k, BOX[3] * k);

/* ---------- the computer's waiters ---------- */
// A white shirt front, a waistcoat and a bow tie in the crew's color. Four people to a crew, always the same ones.
const POSES = { stand: {}, walk: { hand: [[-34, -46], [34, -46]] }, lift: { hand: [[-42, -204], [42, -204]], mood: 3, shut: 0 }, cheer: { hand: [[-74, -178], [74, -178]], mood: 2 }, sulk: { hand: [[-15, -42], [15, -42]], mood: 3, shut: 0, tilt: 7 } }, STEPS = [0, .55, 1, .55, 0, -.55, -1, -.55];
const dress = (T) => path('M-11-82H11L0-46z', '#fff') + path('M0-76L-13-84V-68zM0-76L13-84V-68z', T.d) + `<circle cy="-76" r="3.500" fill="${T.d}"/><circle cy="-38" r="2.600" fill="#fff"/>`;
export const waiterSvg = (team, n, pose = 'stand', step = 0) => { const T = TEAM[team], P = POSES[pose], s = step, h = P.hand || [[-33, -40], [33, -40]]; return person({ ...WHO[team][n], tone: [T.c, T.d, T.d], ...P, pants: '#1B3247', chest: dress(T), hand: pose === 'walk' ? [[h[0][0] + 8 * s, h[0][1] - 6 * Math.abs(s)], [h[1][0] + 8 * s, h[1][1] - 6 * Math.abs(s)]] : h, foot: [[-13 - 9 * s, -14 * Math.max(0, s)], [13 - 9 * s, -14 * Math.max(0, -s)]], tilt: (P.tilt || WHO[team][n].tilt || 0) + 2 * s }); };
const waiterPic = (team, n, pose, step, size) => pic(`${team}${n}${pose}${step}`, size, () => waiterSvg(team, n, pose, step));
// X, Y = the middle of the feet, h = as tall as a bobblehead's h. pose = stand, walk, lift, sulk, cheer.
export function waiter(x, X, Y, h, { t = 0, pose = 'stand', team = 0, dir = 0, speed = 1, n = 0 } = {}) {
  const going = pose === 'walk' || (pose === 'lift' && speed > .15), i = going ? Math.floor(t * 12 * Math.min(1.4, .6 + speed * .4) + n * 3) % 8 : 0, hop = pose === 'cheer' ? Math.abs(Math.sin(t * 6 + n)) * .07 * h : going ? Math.abs(STEPS[i]) * .012 * h : 0, b = going ? 1 : 1 + .01 * Math.sin(t * 2.6 + n);
  x.save(); x.translate(X, Y - hop); x.rotate(going ? dir * .035 * Math.min(1, speed) : 0); x.scale((going && dir < 0 ? -1 : 1) / b, b); put(x, waiterPic(team, n % 4, pose, STEPS[i], h > 260 ? 2 : 1), h / 212); x.restore();
}
// All of their pictures ahead of time, so nobody blinks in.
export const ready = (team, n) => { for (const p of Object.keys(POSES)) for (const s of p === 'walk' || p === 'lift' ? [0, .55, 1, -.55, -1] : [0]) { waiterPic(team, n % 4, p, s, 1); if (p === 'cheer' || p === 'sulk') waiterPic(team, n % 4, p, s, 2); } };

/* ---------- the couples ---------- */
// They wear the blues of the room, so they never look like somebody who plays.
const SUIT = ['#1F3A52', '#16293B'], GOWN = [['#9DBCD1', '#7FA3BD'], ['#C6DAE7', '#A4C0D3'], ['#86A9C6', '#6B8FAE'], ['#B3B9DC', '#949BC6'], ['#A9CFCF', '#86B2B4']];
const crop = (c) => path('M-54 0C-56-70 56-70 54 0 46-14 30-24 8-26-14-26-42-20-54 0z', c), part = (c) => path('M-54 2C-58-70 58-70 54 2 50-18 26-30 4-34-20-28-48-16-54 2z', c);
// Without the headphones, hats and sunglasses: it's a ball.
const SIRS = [WHO[0][3], WHO[1][1], WHO[0][2]].map((w, i) => ({ skin: w.skin, hair: w.hair, mood: [0, 1, 5][i], shut: i === 2, wear: i === 1 ? w.wear.slice(0, w.wear.indexOf('/>') + 2) + `<path d="M-23 27Q0 21 23 27Q21 58 0 58T-23 27z" fill="${w.skin}"/>` : i ? '' : w.wear, hat: crop(w.hair) }));
const LADIES = [WHO[0][0], WHO[1][3], WHO[0][1], WHO[1][0], WHO[1][2]].map((w, i) => ({ ...w, tilt: 0, mood: i === 1 ? 0 : w.mood, ...(w.cap === false ? {} : { hat: part(w.hair) }) })); LADIES[3] = { ...LADIES[3], back: [LADIES[3].back[0], ['M-56-20a6 6 0 1 0 12 0a6 6 0 1 0 -12 0zM44-20a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z', '#fff']] }; LADIES[4] = { ...LADIES[4], back: [[LADIES[4].back[0][0], '#6B8FAE']], wear: LADIES[4].wear.replace('#F47BAB', '#DCE9F1') };
export const sirSvg = (i) => person({ ...SIRS[i % 3], tone: SUIT, hands: true, pants: '#16293B', shoes: '#DCE9F1', chest: path('M-10-82H10L0-48z', '#fff') + path('M0-76L-12-83V-69zM0-76L12-83V-69z', '#4E7896'), hand: [[-30, -52], [64, -84]] });
export const ladySvg = (i) => { const [a, b] = GOWN[i % 5], skirt = 'M-16-52C-24-36-58-22-62-4Q-50 8-40-2-28 10-16 0 0 12 16 0 28 10 40-2 50 8 62-4C58-22 24-36 16-52z'; return `<path d="${skirt}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>` + person({ ...LADIES[i % 5], tone: [a, b], legs: false, hand: [[-52, -92], [30, -66]], chest: path(skirt, a) + `<path d="M-9-44Q-22-24-32-8M0-44V0M9-44Q22-24 32-8" fill="none" stroke="${b}" stroke-width="5"/>` + path('M-20-58H20L18-46H-18z', b) }); };
const sir = (i) => pic(`sir${i}`, 1, () => sirSvg(i)), lady = (i) => pic(`lady${i}`, 1, () => ladySvg(i));
// A couple that waltzes. a = how far they've turned, go = they've been sent flying. They turn like cut-outs: whoever is behind goes past behind.
export function couple(x, g, t, go) {
  const c = Math.cos(g.a), d = Math.sin(g.a), hop = Math.abs(Math.sin(g.a * 1.5)) * .004, k = .128 / 212, side = (c < 0 ? -1 : 1) * Math.max(.72, Math.min(1, Math.abs(c) * 2.2)); x.save(); x.translate(g.x, g.y); x.fillStyle = 'rgba(16,34,49,.25)'; x.beginPath(); x.ellipse(0, .004, .056, .018, 0, 0, TAU); x.fill(); x.translate(0, -hop); if (go) x.rotate(Math.sin(t * 22) * .1);
  const one = (who, e) => { x.save(); x.translate(e * c * .025, -e * d * .006); x.scale(-e * side * -1, 1); put(x, who, k); x.restore(); }, he = () => one(sir(g.look % 3), -1), she = () => { x.save(); x.scale(go ? 1.08 : 1, 1); one(lady(g.look % 5), 1); x.restore(); }; if (d > 0) { he(); she(); } else { she(); he(); } x.restore();
  if (go) { x.save(); x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = .004; for (let i = 0; i < 3; i++) { x.globalAlpha = .7 - i * .2; x.beginPath(); x.ellipse(g.x, g.y - .035 - i * .03, .068 - i * .008, .02, 0, g.a * 2 + i, g.a * 2 + i + 2); x.stroke(); } x.restore(); }
}
export const guestsReady = () => { for (let i = 0; i < 15; i++) { sir(i % 3); lady(i % 5); } };
