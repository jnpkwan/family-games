// Seek's world, behind its opening screen and on its home page card: a huddle of penguins on a hill, a few that don't belong there, and the glass going from one to the next.
import { p, c, at, rng, penguin } from './seek-kit.js';
import { thing, glass } from './seek-art.js';
import { FINDS } from './seek-finds.js';
import { toned } from './seek-tones.js';

const lay = (cls, art) => `<svg class="lay ${cls}" viewBox="0 0 400 420">${art}</svg>`;
const SPY = `<svg class="spyer" viewBox="-110 -246 220 260"><g class="gb">${toned('fair', glass('<g class="under"></g>', 'lens2'))}</g></svg>`;
const shown = (id, x, y, s) => { const { a, w, h, say } = (() => { const it = {}; FINDS[id].put(it); return Object.assign(it, { say: FINDS[id].say }); })(); return `<g transform="translate(${x} ${y}) scale(${s})"><g class="who find" data-n="${say}" data-x="${x}" data-y="${(y - h * s / 2).toFixed(0)}" data-h="${h}" data-s="${Math.min(1.7, 88 / h, 92 / w).toFixed(2)}">${toned('fair', a, true)}</g></g>`; };
const SIZE = { ghost: .74, cool: 1.1, monkey: .78, robot: .74, astro: .74, pirate: .72, teddy: .82 }, one = (r) => [r() < .5 ? -1 : 1, r() < .16 && (r() < .5 ? 'blue' : 'orange')]; // which way it faces, and its scarf
// A line of penguins from x0 on. who(i, x) = the find that stands there instead of a penguin, if any. up = how much lower the ground is at x.
const line = (r, y, s, x0, step, many, who, up = () => 0) => Array.from({ length: many }, (_, i) => { const x = Math.round(x0 + i * step + (r() - .5) * 8), v = Math.round(y + up(x) + (r() - .5) * 10), id = who(i, x), [f, scarf] = one(r); return id ? shown(id, x, v, s * (SIZE[id] || 1)) : `<g transform="translate(${x} ${v}) scale(${(s * f).toFixed(2)} ${s})"><g class="who j${Math.floor(r() * 9)}">${toned('fair', penguin(scarf), true)}</g></g>`; }).join('');
const glow = (x, y, a, b) => c(x, y, a, '#fff', 'opacity=".16"') + c(x, y, b, '#fff', 'opacity=".16"');
// The card on the home page: a huddle of penguins, a few that don't belong there, and the glass that goes and finds them.
export function seekCard() {
  const r = rng(11), HIDE = { '0|3': 'ghost', '1|1': 'penguin', '1|3': 'monkey', '2|2': 'cool' }, row = (n, ...a) => line(r, ...a, (i) => HIDE[`${n}|${i}`]);
  return { back: lay('', glow(262, 268, 150, 104) + p('M-400 420Q-120 372 60 330T420 262H760V760H-400Z', '#8CC063') + row(0, 288, 1.15, 168, 50, 7)), mid: lay('', row(1, 350, 1.45, 112, 60, 7)), front: lay('', row(2, 424, 1.8, 62, 74, 7)), spy: SPY };
}
// Behind the opening screen it's the same huddle, all the way across the hill, with more hiding in it. Everybody who can be found stands in the middle, where a phone shows them too.
export function seekWorld() {
  const r = rng(4), up = (x) => (x - 200) * (x - 200) / 9000, row = (y, s, step, n, HIDE) => line(r, y, s, 200 - step * n, step, n * 2 + 1, (i) => HIDE[i - n], up);
  const grass = (y, f) => { const g = (x) => Math.min(740, y + up(x)).toFixed(0); return p(`M-1800 ${g(-900)}L${Array.from({ length: 48 }, (_, i) => `${-900 + i * 50} ${g(-900 + i * 50)}`).join('L')}L2000 ${g(1450)}V760H-1800Z`, f); };
  return {
    top: `<svg class="top" viewBox="-460 0 460 200"><g class="bal b0">${at(-62, 168, .86, toned('fair', thing('hotair', 'red')))}</g><g class="bal b1">${at(-214, 104, .5, toned('fair', thing('hotair', 'blue')))}</g><g class="bal b2">${at(-330, 60, .66, toned('fair', thing('kite', 'orange')))}</g></svg>`,
    far: lay('', glow(200, 236, 186, 126)), hill: lay('', grass(222, '#8CC063')),
    back: lay('', row(262, 1, 46, 20, { '-2': 'robot', 3: 'ghost' })), mid: lay('', row(326, 1.3, 58, 16, { '-2': 'pirate', 0: 'penguin', 2: 'monkey' })), front: lay('', row(402, 1.65, 74, 13, { '-1': 'cool', 1: 'teddy' })), spy: SPY
  };
}
