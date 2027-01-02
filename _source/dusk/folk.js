// The computer's players. They're people from the cast that every game shares (gameshow/cast.js), in the color of their team. Only somebody who really plays is a bobblehead.
import { person, headOf, WHO } from '../gameshow/cast.js';
import { TEAMS } from './art.js';
const LOOK = { Pip: [0, 2], Lulu: [0, 0], Tito: [0, 3], Nena: [1, 0], Bobo: [1, 1], Mimi: [1, 3] };
export const NAMES = Object.keys(LOOK);
const POSES = { stand: {}, lift: { hand: [[-42, -192], [42, -192]], mood: 3 }, cheer: { hand: [[-74, -176], [74, -176]], mood: 2 }, sulk: { hand: [[-15, -42], [15, -42]], mood: 3, tilt: 7 } };
const look = (name, team) => { const [a, b] = LOOK[name] || LOOK.Pip, T = TEAMS[team]; return { ...WHO[a][b], tone: [T.color, T.band, T.band], mark: `<path d="M0-44L3.900-35.500 13-34.500 6.200-28.300 8.100-19.300 0-23.800-8.100-19.300-6.200-28.300-13-34.500-3.900-35.500z" fill="#fff"/>` }; };
const svg = (box, [w, h], body) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}">${body}</svg>`)}`;
// A picture of each of them in each pose, drawn once at the size it's needed.
const pics = {}; function pic(name, team, pose, tall) {
  const size = tall > 200 ? 2 : 1, key = `${name}|${team}|${pose}|${size}`; if (pics[key]) return pics[key]; const c = pics[key] = document.createElement('canvas'), h = 300 * size, im = new Image(); c.width = h * .84; c.height = h; im.onload = () => c.getContext('2d').drawImage(im, 0, 0, c.width, h); im.src = svg('-105 -235 210 250', [c.width, h], person({ ...look(name, team), ...POSES[pose] })); return c;
}
/** Everybody's pictures ahead of time, so nobody blinks in. */
export const ready = (name, team, tall) => Object.keys(POSES).forEach((p) => pic(name, team, p, tall));
/** One of them, with the middle of the feet at X, Y, about `tall` high. */
export function draw(x, name, team, X, Y, tall, { t = 0, pose = 'stand', alpha = 1 } = {}) { const k = tall / 212, b = 1 + .012 * Math.sin(t * 2.6 + name.charCodeAt(1)), c = pic(name, team, POSES[pose] ? pose : 'stand', tall); x.save(); x.globalAlpha *= alpha; x.translate(X, Y); x.scale(k / b, k * b); x.drawImage(c, -105, -235, 210, 250); x.restore(); }
export const head = (name, team) => `<span class="av"><img alt="" src="${svg('-76 -84 152 168', [152, 168], headOf(look(name, team)))}"></span>`;
