// Seek's world, behind its opening screen and on its home page card: the fair on a sunny hill, packed with everybody from the scenes, and the glass going from one to the next.
import { p, c, l, at, rng, person0, penguin } from './seek-kit.js';
import { thing, THINGS, DYES, glass } from './seek-art.js';
import { folk } from './seek-folk.js';
import { FINDS } from './seek-finds.js';
import { toned, few } from './seek-tones.js';

const lay = (cls, art) => `<svg class="lay ${cls}" viewBox="0 0 400 420">${art}</svg>`, LFT = -1800, RGT = 1100, D7 = Object.keys(DYES).slice(0, 7);
// What the glass can go and find: which find of the scenes, where it stands on the stage, and how big.
const HERE = [['penguin', 74, 270, .84], ['ghost', 330, 250, .58], ['robot', 246, 318, .7], ['monkey', 120, 332, .8], ['astro', 366, 336, .74], ['pirate', 30, 344, .74], ['cool', 190, 274, .86], ['teddy', 306, 402, .8]].map(([id, x, y, s]) => { const it = {}; FINDS[id].put(it); it.a = toned('fair', it.a, true); return { x, y, s, it, say: FINDS[id].say }; });
const big = () => { const rim = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, x = Math.cos(a) * 74, y = Math.sin(a) * 74; return [x.toFixed(1), y.toFixed(1), D7[i % 7]]; });
  return l('M0-92L-34 0M0-92L34 0', '#fff', 6) + `<g transform="translate(0 -92)"><g class="turn">${rim.map(([x, y]) => l(`M0 0L${x} ${y}`, '#fff', 1.8, 'opacity=".8"')).join('')}<circle r="74" fill="none" stroke="#fff" stroke-width="5"/><circle r="60" fill="none" stroke="#fff" stroke-width="2"/>${rim.map(([x, y, d]) => c(x, y, 10.5, DYES[d][0]) + c(x, y, 4.5, '#fff')).join('')}</g>${c(0, 0, 9, '#FFD333')}</g>`; };
const SPY = `<svg class="spyer" viewBox="-110 -246 220 260"><g class="gb">${toned('fair', glass('<g class="under"></g>', 'lens2'))}</g></svg>`;
const shown = (id, x, y, s) => { const { a, w, h, say } = (() => { const it = {}; FINDS[id].put(it); return Object.assign(it, { say: FINDS[id].say }); })(); return `<g transform="translate(${x} ${y}) scale(${s})"><g class="who find" data-n="${say}" data-x="${x}" data-y="${(y - h * s / 2).toFixed(0)}" data-h="${h}" data-s="${Math.min(1.7, 88 / h, 92 / w).toFixed(2)}">${toned('fair', a, true)}</g></g>`; };
// The card on the home page is small, so it has one thing on it: a huddle of penguins, a few that don't belong there, and the glass that goes and finds them.
export function seekCard() {
  const r = rng(11), HIDE = { '0|3': 'ghost', '1|1': 'penguin', '1|3': 'monkey', '2|2': 'cool' };
  const row = (n, y, s, x0, step, many) => Array.from({ length: many }, (_, i) => { const x = Math.round(x0 + i * step + (r() - .5) * 8), v = Math.round(y + (r() - .5) * 10), id = HIDE[`${n}|${i}`], f = r() < .5 ? -1 : 1, scarf = r() < .16 && (r() < .5 ? 'blue' : 'orange'); return id ? shown(id, x, v, id === 'ghost' ? s * .74 : id === 'cool' ? s * 1.1 : id === 'monkey' ? s * .78 : s) : `<g transform="translate(${x} ${v}) scale(${s * f} ${s})"><g class="who j${Math.floor(r() * 9)}">${toned('fair', penguin(scarf), true)}</g></g>`; }).join('');
  return { back: lay('', c(262, 268, 150, '#fff', 'opacity=".16"') + c(262, 268, 104, '#fff', 'opacity=".16"') + p('M-400 420Q-120 372 60 330T420 262H760V760H-400Z', '#8CC063') + row(0, 288, 1.15, 168, 50, 7)), mid: lay('', row(1, 350, 1.45, 112, 60, 7)), front: lay('', row(2, 424, 1.8, 62, 74, 7)), spy: SPY };
}
// from and to = how far the crowd goes. cx = where the hill is highest, and flat = how flat it is.
export function seekWorld({ from = -760, to = 1160, cx = 200, flat = 9000, wheel = .94 } = {}) {
  const r = rng(20261), pick = (L) => L[Math.floor(r() * L.length)], KIN = ['hen', 'monkey', 'flamingo', 'cat', 'dog', 'sheep', 'gift', 'fox', 'zebra', 'drum'], up = (x, k = 1) => (x - cx) * (x - cx) / flat / k;
  const stand = (x, y, s, cls, art, more = '', f = 1) => `<g transform="translate(${x.toFixed(0)} ${(y + up(x)).toFixed(0)}) scale(${s * f} ${s})"><g class="who ${cls}"${more}>${art}</g></g>`;
  // One line of people. A find is never hidden here, so whoever would stand in front of one stays away.
  const row = (y, s, step, n) => { let out = ''; for (let x = -760 + n * 17; x < 1160; x += step * (.84 + r() * .32)) { const kin = r() < .16, k = pick(KIN), o = person0(r), t = Math.floor(r() * 3), i = Math.floor(r() * 9), dy = r() * 9, f = r() < .5 && !kin ? -1 : 1, near = HERE.some((h) => y >= h.y - 14 && y - h.y < 78 && Math.abs(h.x - x) < (y - h.y > 40 ? 20 : 34) * s + h.it.w * h.s * .3); if (x >= from && x <= to && !near) out += stand(x, y + dy, s, `j${i}`, kin ? few('fair', thing(k, (THINGS[k][4] || [])[t])) : few('fair', folk(o)), '', f); } return out; };
  const find = (lo, hi) => HERE.map(({ x, y, s, it, say }) => (y > lo && y <= hi && x > from ? stand(x, y, s, 'find', it.a, ` data-n="${say}" data-x="${x}" data-y="${(y + up(x) - it.h * s / 2).toFixed(0)}" data-h="${it.h}" data-s="${Math.min(1.7, 88 / it.h, 92 / it.w).toFixed(2)}"`) : '')).join('');
  const grass = (y, f, k) => { const g = (x) => Math.min(740, y + up(x, k)).toFixed(0); return p(`M${LFT} ${g(-900)}L${Array.from({ length: 48 }, (_, i) => `${-900 + i * 50} ${g(-900 + i * 50)}`).join('L')}L${RGT + 900} ${g(1450)}V760H${LFT}Z`, f); };
  const fair = [[-420, .62, 'tent', 'purple'], [-330, .6, 'tree'], [-250, .5, 'stall', 'blue'], [-170, .62, 'tent', 'green'], [-82, .56, 'tree'], [-20, .52, 'stall', 'orange'], [58, .62, 'tent', 'red'], [142, .5, 'stall', 'blue'], [205, .56, 'tree'], [388, .56, 'tent', 'yellow'], [462, .52, 'stall', 'pink'], [540, .66, 'tree'], [620, .62, 'tent', 'blue'], [710, .52, 'stall', 'red'], [800, .6, 'tree'], [900, .62, 'tent', 'purple'], [1000, .52, 'stall', 'green']];
  return {
    top: `<svg class="top" viewBox="-460 0 460 200"><g class="bal b0">${at(-62, 168, .86, toned('fair', thing('hotair', 'red')))}</g><g class="bal b1">${at(-214, 104, .5, toned('fair', thing('hotair', 'blue')))}</g><g class="bal b2">${at(-330, 60, .66, toned('fair', thing('kite', 'orange')))}</g></svg>`,
    far: lay('', grass(196, '#B5D98A', .6) + at(298, (206 + up(298, .6)).toFixed(0), wheel, toned('fair', big())) + fair.map(([x, s, k, d]) => (x < from || x > to + 60 ? '' : `<g>${at(x, (208 + up(x, .6)).toFixed(0), s, toned('fair', thing(k, d)))}</g>`)).join('')),
    hill: lay('', grass(222, '#8CC063')), back: lay('', row(240, .5, 25, 1) + row(268, .59, 30, 2) + find(0, 275)),
    mid: lay('low', row(302, .69, 36, 3) + row(340, .8, 42, 4) + find(275, 345)), front: lay('low', row(394, .92, 50, 5) + find(345, 420)),
    spy: SPY
  };
}
