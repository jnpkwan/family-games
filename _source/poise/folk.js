// The computer's helpers in Flinch, who fill up the crews. All of them are from the cast that every game shares (gameshow/cast.js). Only somebody who really plays is a bobblehead.
import { person, WHO } from '../gameshow/cast.js';
import { TEAM } from './art.js';
const TAU = Math.PI * 2, path = (d, c) => `<path d="${d}" fill="${c}"/>`, BOX = [-112, -238, 224, 254];
// A picture of somebody is drawn once, and kept. (A canvas, because Safari draws those faster than an svg.)
const pics = {}; function pic(key, size, body) {
  key += `|${size}`; if (pics[key]) return pics[key]; const c = pics[key] = document.createElement('canvas'), h = 320 * size, w = Math.round(h * BOX[2] / BOX[3]), im = new Image(); c.width = w; c.height = h; im.onload = () => c.getContext('2d').drawImage(im, 0, 0, w, h);
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX.join(' ')}" width="${w}" height="${h}">${body()}</svg>`)}`; return c;
}
const put = (x, c, k) => x.drawImage(c, BOX[0] * k, BOX[1] * k, BOX[2] * k, BOX[3] * k);

/* ---------- the computer's helpers ---------- */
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
