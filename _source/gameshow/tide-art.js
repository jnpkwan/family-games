// The people of Tide, for the card on the home page, the opening, the team pages and the small pictures: the family's cast (cast.js) in coral and marine, with a drop of paint on the cap and a brush in hand.
// Players are never drawn here. They're bobbleheads with their own face.
import { person, headOf, palm, WHO } from './cast.js';
export const TONES = [['#FF5340', '#B81E17', '#D5301F'], ['#3A66FF', '#1226A3', '#1D41D6']];
const DROP = '<path d="M0-47C7-38 11-33 11-27A11 11 0 0 1-11-27C-11-33-7-38 0-47z" fill="#fff"/>';
// Who paints for which team. The first two are the rivals on the waves.
const CREW = [[WHO[1][0], WHO[0][2], WHO[0][3], WHO[0][0]], [WHO[1][1], WHO[1][3], WHO[1][2], WHO[0][1]]];
const look = (t, n) => ({ ...CREW[t][n % 4], tone: TONES[t], mark: DROP });
// A brush full of paint, held at 0,0, the bristles up. It has the same white edge as the people.
export const brush = (t) => { const all = '<path d="M-5 22V-46H5V22q-5 5-10 0z"/><path d="M-20-66h40v22h-40z"/><path d="M-20-64C-21-82-9-88-5-104 3-91 19-84 20-64z"/>'; return `<g fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round">${all}</g><path d="M-5 22V-46H5V22q-5 5-10 0z" fill="#8A4B22"/><rect x="-20" y="-64" width="40" height="19" rx="5" fill="#FFCF4D"/><path d="M-20-64C-21-82-9-88-5-104 3-91 19-84 20-64z" fill="${TONES[t][0]}"/><path d="M-11-69q0-8 5-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`; };
// Somebody with a brush. at = the hand that holds it, turn = how far the brush leans. The other hand is free.
export function painter(t, n, { at = [64, -112], turn = 22, free = [-50, -84], ...o } = {}) {
  const me = look(t, n); return `${person({ ...me, hand: [free, at], ...o })}<g transform="translate(${at[0]} ${at[1]}) rotate(${turn})"><g class="arm">${brush(t)}</g></g>${palm(at[0], at[1], me.skin)}`;
}
// Who the computer plays with, for the canvas the floor is drawn from: a round picture, so nobody takes them for a player. Null until it's ready.
// A browser that won't let go of a drawing (it happens with SVG on a canvas) never gets one, because the graphics would refuse the whole picture.
const FACES = {};
export function cpuFace(t, n) {
  const k = `${t}${n % 4}`; if (k in FACES) return FACES[k]; FACES[k] = null;
  const i = new Image(); i.onload = () => { try { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 192; x.drawImage(i, 0, 0, 192, 192); x.getImageData(0, 0, 1, 1); FACES[k] = c; } catch (e) { /* the plain face stays */ } };
  i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-70 -65 140 140"><path d="M-70-65H70V75H-70z" fill="${t ? '#CFE0FF' : '#FFE0D6'}"/>${headOf(look(t, n))}</svg>`)}`; return null;
}
// Three from one team, for the page where everybody picks a side.
export const squad = (t) => `<svg class="crew" viewBox="-172 -238 344 248" aria-hidden="true">${[[-104, 1], [104, 2]].map(([x, n]) => `<g transform="translate(${x} -6) scale(.84)"><g class="bob">${person(look(t, n))}</g></g>`).join('')}<g transform="translate(0 2) scale(.92)"><g class="bob">${painter(t, 0, { free: [-33, -40], at: [74, -138], turn: 6 })}</g></g></svg>`;
// The two rivals, each on a puddle of their own color.
export const CLASH = `<svg class="clash" viewBox="-150 -110 300 220" aria-hidden="true"><path d="M-140-20C-150-90-80-108-40-92-10-120 40-100 34-60 60-40 40-14 12-10 34 22 10 60-22 58-40 100-110 96-116 56-150 50-152 8-140-20z" fill="${TONES[0][0]}"/><path d="M140 14C152 84 84 108 44 90 8 114-34 92-22 56-46 30-24 2 0 4-16-30 14-62 44-54 62-92 124-84 122-44 148-36 150-10 140 14z" fill="#2F5BFF"/><circle cx="-6" cy="-84" r="9" fill="#2F5BFF"/><circle cx="8" cy="84" r="8" fill="${TONES[0][0]}"/><g transform="translate(-82 74) scale(.8)">${painter(0, 0, { lean: 5, foot: [[-20, 0], [16, 0]], at: [58, -98], turn: 10 })}</g><g transform="translate(84 92) scale(-.8 .8)">${painter(1, 0, { lean: 5, foot: [[-20, 0], [16, 0]], at: [58, -98], turn: 10 })}</g></svg>`;
