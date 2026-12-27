// Set pieces for the three pictures, on top of the ones Seek already has. Everything stands on 0 0 unless it says otherwise.
import { p, c, e, q, l, at, n1, rng, stage, thing, boxOf, W, H, D7, cake, gift, cat, CATS } from './kit.js';
import { COKES, FAKES } from './coke.js';
import { DYES } from '../../gameshow/seek-art.js';
import { folk } from '../../gameshow/seek-folk.js';

/* ---------- food ---------- */
const plate = (w, h = 6) => e(0, -2, w, h, '#D7DEE8') + e(0, -4, w, h, '#fff');
const leaf = (w) => p(`M${-w}-3Q0-16 ${w}-3Q0 10 ${-w}-3Z`, '#3E9A48') + l(`M${-w}-3H${w}`, '#2C7A38', 1.500);
export const FOOD = {
  lechon: () => leaf(66) + p('M-52-10C-56-30-30-36 0-35C24-35 34-34 40-28L54-26Q60-20 54-14L40-10Q0-2-52-10Z', '#B5561F') + p('M-52-10C-54-18-50-24-44-27Q-10-14 40-18L54-14L40-10Q0-2-52-10Z', '#8E3D12') + p('M34-30L36-42L46-30Z', '#8E3D12') + c(46, -24, 1.800, '#2B1810') + l('M-52-22q-10-2-8-10', '#8E3D12', 3) + l('M-30-29Q-10-33 10-31', '#E08A45', 3) + [-34, -16, 16, 28].map((x) => l(`M${x}-10l-5 6`, '#8E3D12', 6)).join(''),
  pancit: () => e(0, -3, 30, 8, '#A86E3E') + e(0, -5, 27, 6.500, '#3E9A48') + e(0, -8, 22, 6, '#EFC04A') + [-14, -6, 3, 11].map((x, i) => l(`M${x}-11q4 5 8 0`, i % 2 ? '#C98A1E' : '#FFE08A', 1.800)).join('') + c(-6, -12, 2.500, '#E5532B') + c(8, -11, 2.500, '#3E9A48') + c(1, -13, 2.200, '#fff'),
  lumpia: () => plate(24) + [-12, -4, 4, 12].map((x) => q(x - 3.500, -13, 7, 10, 3, '#D98E3A')).join('') + [-8, 0, 8].map((x) => q(x - 3.500, -19, 7, 9, 3, '#C77926')).join(''),
  rice: () => plate(22) + p('M-15-5Q-14-22 0-22T15-5Q0 0-15-5Z', '#fff') + p('M4-21Q14-18 15-5Q8-3 3-3Q10-12 4-21Z', '#E3E9F0'),
  bbq: () => plate(26) + [-14, -5, 4, 13].map((x, i) => l(`M${x - 4}-2L${x + 4}-26`, '#D9A05B', 2) + l(`M${x - 2.500}-7L${x + 2.500}-20`, i % 2 ? '#9C3D17' : '#B5491D', 6)).join(''),
  prawns: () => plate(24) + [-12, 0, 12].map((x, i) => l(`M${x - 5}-7q5-${10 + i} 10 0`, '#F0703C', 5) + l(`M${x + 5}-7l5-4`, '#F0703C', 1.500)).join(''),
  crab: () => plate(25) + e(0, -12, 14, 8, '#E5532B') + [-1, 1].map((k) => l(`M${k * 12}-14Q${k * 22}-20 ${k * 19}-26`, '#E5532B', 4) + c(k * 19, -27, 4.500, '#F0703C')).join('') + c(-4, -18, 1.800, '#26202B') + c(4, -18, 1.800, '#26202B'),
  flan: () => plate(20) + p('M-14-5L-11-16H11L14-5Z', '#F2B13C') + e(0, -16, 11, 3, '#B5651D'),
  melon: () => plate(24) + [-13, 0, 13].map((x) => p(`M${x - 10}-6A10 12 0 0 1 ${x + 10}-6Z`, '#23914A') + p(`M${x - 8}-6A8 10 0 0 1 ${x + 8}-6Z`, '#F2545B')).join(''),
  mango: () => plate(23) + [[-11, -9], [0, -9], [11, -9], [-5, -17], [6, -17]].map(([x, y]) => e(x, y, 7, 5, '#FFC02E') + e(x - 2, y - 1.500, 2, 1.500, '#FFE58A')).join(''),
  halo: () => p('M-9-32H9L6-6H-6Z', '#E9F4FB') + p('M-8-24H8L6-6H-6Z', '#B98AD6') + q(-7, -15, 14, 4, 0, '#F2545B') + p('M-10-32Q0-46 10-32Z', '#fff') + c(3, -38, 4.500, '#8E5DBF') + e(0, -5, 9, 2.500, '#D7DEE8'),
  buko: () => c(0, -14, 14, '#5FAE3C') + p('M4-27A14 14 0 0 1 4-1Q12-14 4-27Z', '#3F8A2C') + e(0, -26, 9, 3.500, '#FFF6E3') + l('M2-26L9-42', '#F2545B', 2.500),
  ham: () => plate(28) + e(0, -14, 21, 12, '#D9673E') + e(-13, -14, 8, 10, '#F6B9A0') + c(-13, -14, 2.500, '#FFF1E0') + l('M-2-24L6-8M8-24L16-10M4-25Q12-18 18-20', '#A83F1E', 1.800),
  keso: () => plate(20) + c(0, -15, 14, '#E0202B') + p('M0-15L14-15A14 14 0 0 1 4-1Z', '#FFD25A') + e(-5, -21, 3, 2.500, '#fff', 'opacity=".5"'),
  spag: () => plate(26) + e(0, -9, 20, 7, '#E9B44C') + e(0, -13, 13, 6, '#C9331D') + [-8, 0, 8].map((x) => c(x, -15, 2.500, '#F08A6A')).join(''),
  cake: () => cake(4, '#FFF1D2', '#E9CF9A'), grapes: () => plate(20) + [[-8, -7], [0, -7], [8, -7], [-4, -13], [4, -13], [0, -19]].map(([x, y]) => c(x, y, 5, '#7A3FC4') + c(x - 1.500, y - 1.500, 1.300, '#C9A8EE')).join(''), oranges: () => plate(22) + [[-10, -9], [2, -9], [12, -8], [-4, -18], [7, -18]].map(([x, y]) => c(x, y, 6.500, '#FF8F1F') + c(x - 2, y - 2, 1.800, '#FFC98A')).join('')
};
const boxes = { lechon: [134, 44] };
export const foodBox = (k) => boxes[k] || [62, 60];

/* ---------- the things of a picture that can be tapped ---------- */
// A stage with cokes and look-alikes on it. x and y are where one stands, r turns it, z puts it behind or in front of things.
export function set(seed, o) {
  const K = stage(seed, o); K.cokes = []; K.fakes = [];
  const spot = (list, kind, [art, w, h, say], x, y, m) => { const s = m.s || .62, r = (m.r || 0) * Math.PI / 180, it = K.add(`<g transform="rotate(${m.r || 0})">${art}</g>${m.top || ''}`, x, y, [w, h], { z: m.z === undefined ? y : m.z, s, f: 1 }); it.own = 1; it[list] = 1; K[list === 'coke' ? 'cokes' : 'fakes'].push({ it, kind, say, x: n1(x + Math.sin(r) * h * s / 2), y: n1(y - Math.cos(r) * h * s / 2), h: n1(h * s), r: m.r || 0 }); return it; };
  K.coke = (kind, x, y, m = {}) => spot('coke', kind, COKES[kind], x, y, m);
  K.fake = (kind, x, y, m = {}) => spot('fake', kind, FAKES[kind], x, y, m);

  // A long table with a cloth, food all along it, and people on both sides.
  K.feast = ({ X, Y, w, foods, cloth = ['#FFFDF8', '#E3E9F0'], area = 'the long table', leafy = 0, kids = 1 }) => {
    const n = Math.floor(w / 46); for (let i = 0; i < n; i++) K.slot(X - w / 2 + (i + .5) * w / n + (K.r() - .5) * 8, Y - 14 - K.r() * 6, .62, Y - 12 + K.r() * .5, area);
    K.add(p(`M${-w / 2}-52H${w / 2}L${w / 2 + 10} 0H${-w / 2 - 10}Z`, cloth[1]) + p(`M${-w / 2 + 8}-54H${w / 2 - 8}L${w / 2 + 6}-28H${-w / 2 - 6}Z`, cloth[0]) + Array.from({ length: Math.floor(w / 34) }, (_, i) => l(`M${n1(-w / 2 + 12 + i * 34)}-26q-3 14 2 25`, cloth[2] || '#CFD8E3', 2)).join('') + (leafy ? p(`M${-w / 2 + 14}-51H${w / 2 - 14}L${w / 2 - 6}-31H${-w / 2 + 6}Z`, '#3E9A48') + Array.from({ length: Math.floor(w / 60) }, (_, i) => l(`M${n1(-w / 2 + 30 + i * 60)}-50l8 18`, '#2C7A38', 1.800)).join('') : ''), X, Y, [w + 24, 60], { z: Y });
    let x = X - w / 2 + 34, i = 0; while (x < X + w / 2 - 30) { const k = foods[i++ % foods.length], [bw] = foodBox(k); if (k === 'lechon' && x + 110 > X + w / 2) break; K.add(FOOD[k](), x + (bw - 62) / 2, Y - 32 - (i % 2) * 9, foodBox(k), { z: Y + .1 + (i % 2 ? 0 : .02), s: .9 }); x += bw * .78; }
    for (let j = 0; j < n - 1; j++) if (K.r() < .82) K.slot(X - w / 2 + (j + 1) * w / n + (K.r() - .5) * 12, Y + 24 + K.r() * 8, kids && K.r() < .3 ? .46 : .6, Y + 24 + K.r() * 8, area, 'folk', { want: 'back' });
  };
  // Small flags on a string, from one point to another.
  K.bunting = (list, cols = ['#E5342B', '#FFD333', '#2C74E8', '#23914A', '#FF8DBF', '#FF8F1F']) => list.forEach(([x0, y0, x1, y1, z = 1990, sag = 50]) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 27), P = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; let g = l(`M${Array.from({ length: 21 }, (_, i) => P(i / 20).map(n1).join(' ')).join('L')}`, '#fff', 2); for (let i = 0; i < n; i++) { const [x, y] = P((i + .5) / n); g += p(`M${n1(x - 10)} ${n1(y)}H${n1(x + 10)}L${n1(x)} ${n1(y + 24)}Z`, cols[i % cols.length]); } K.add(`<g transform="translate(${-(x0 + x1) / 2} -1000)">${g}</g>`, (x0 + x1) / 2, 1000, [10, 10], { z, own: 1 }); });
  // Somebody made to measure, standing where they're put.
  K.one = (o, x, y, s = .6, m = {}) => K.add(folk(Object.assign({ skin: 1, hair: 0, cut: 0, top: 'white', pants: '#2B3A67' }, o)), x, y, [108, 124], Object.assign({ s, z: y }, m));
  return K;
}

/* ---------- the beach ---------- */
export const palm = (R) => { const k = (R() - .5) * 40, h = 150 + R() * 40, X = n1(k), Y = -n1(h); return l(`M6 0Q${n1(-10 + k * .2)} ${n1(-h * .5)} ${X} ${Y}`, '#A8794C', 13) + l(`M6 0Q${n1(-10 + k * .2)} ${n1(-h * .5)} ${X} ${Y}`, '#8A5F38', 13, 'stroke-dasharray="2 11" stroke-linecap="butt"') + `<g transform="translate(${X} ${Y})">${[[-172, .95], [-140, 1.1], [-104, .95], [-66, 1], [-34, 1.1], [-4, .95], [28, .8], [158, .8]].map(([a, s], i) => `<path transform="rotate(${a}) scale(${s})" d="M0 0Q34-26 84-6Q70-4 72 4Q56-4 54 8Q42-4 36 8Q26-4 20 6Q10-2 0 0Z" fill="${['#2F9E57', '#4BAF4A', '#23824A'][i % 3]}"/>`).join('')}${c(-7, 6, 8, '#8A5A33')}${c(8, 7, 8, '#74461F')}${c(1, 12, 8, '#9C6433')}</g>`; };
const nipa = (w, h, over = 26) => p(`M${-w / 2 - over} 0L${-w * .16} ${-h}H${w * .16}L${w / 2 + over} 0Z`, '#B98A4E') + p(`M${w * .16} ${-h}L${w / 2 + over} 0H${w * .3}L${w * .06} ${-h}Z`, '#96692F') + [0.22, .44, .66, .88].map((t) => l(`M${n1(-w * .16 - (w / 2 + over - w * .16) * t)} ${n1(-h * (1 - t))}H${n1(w * .16 + (w / 2 + over - w * .16) * t)}`, '#8A5F2A', 2.500, 'stroke-dasharray="9 7"')).join('') + q(-w * .16 - 6, -h - 7, w * .32 + 12, 10, 4, '#7A4F22');
export { nipa };
// A house on stilts over the water, the way they stand at Pearl Farm: bright woven panels under a thatched roof, with a balcony.
export function stilts(K, X, Y, w, cols, area) {
  const h = 96, [a, b, d] = cols; let g = ''; for (let i = 0; i <= 5; i++) g += l(`M${-w / 2 + 8 + i * (w - 16) / 5}-40V26`, '#6E4A2A', 8) + e(-w / 2 + 8 + i * (w - 16) / 5, 26, 12, 4, '#fff', 'opacity=".6"'); g += l(`M${-w / 2 + 8} 10L${w / 2 - 8}-26M${w / 2 - 8} 10L${-w / 2 + 8}-26`, '#5A3A20', 4);
  g += q(-w / 2, -48 - h, w, h, 0, '#C98F57'); const n = Math.round(w / 44); for (let i = 0; i < n; i++) { const x = -w / 2 + 6 + i * (w - 12) / n, W2 = (w - 12) / n - 6; g += i % 3 === 1 ? q(x, -44 - h, W2, h - 6, 0, '#5B3B22') : q(x, -44 - h, W2, h - 6, 0, i % 2 ? a : b) + Array.from({ length: 4 }, (_, j) => p(`M${n1(x + W2 / 2)} ${-42 - h + j * 22}L${n1(x + W2 - 3)} ${-31 - h + j * 22}L${n1(x + W2 / 2)} ${-20 - h + j * 22}L${n1(x + 3)} ${-31 - h + j * 22}Z`, j % 2 ? d : '#FFF6E3')).join(''); }
  K.add(g, X, Y, [w, 160, 30], { z: Y - 1 }); const m = Math.floor(w / 40); for (let i = 0; i < m; i++) K.slot(X - w / 2 + 20 + i * (w - 40) / Math.max(1, m - 1) + (K.r() - .5) * 10, Y - 46, .56, Y - .8 + K.r() * .1, area);
  K.add(q(-w / 2 - 14, -50, w + 28, 11, 2, '#A8733F') + l(`M${-w / 2 - 10}-72H${w / 2 + 10}`, '#8A5A2E', 6) + Array.from({ length: Math.floor(w / 18) }, (_, i) => l(`M${n1(-w / 2 - 6 + i * 18.500)}-70V-50`, '#A8733F', 3.500)).join(''), X, Y, [w + 40, 80], { z: Y - .5 }); K.add(`<g transform="translate(0 ${-46 - h})">${nipa(w, 92)}</g>`, X, Y, [w + 60, 250], { z: Y - .4 });
}
// A pump boat, with its long outriggers.
export function banca(K, X, Y, dye, area, s = 1, n = 4) {
  const [a, b] = DYES[dye]; K.add(e(0, 4, 150, 12, '#fff', 'opacity=".35"') + l('M-120-2Q0-14 120-2', '#EAD9B4', 6), X, Y - 16, [320, 30], { z: Y - 16, s }); for (let i = 0; i < n; i++) K.slot(X + (-52 + i * 104 / Math.max(1, n - 1)) * s, Y - 4 * s, .54 * s, Y - .5 + i * .01, area);
  K.add(p('M-128-34Q-104-12-70-10H74Q112-14 134-40Q118 8 74 10H-72Q-112 6-128-34Z', '#fff') + p('M-124-26Q-104-6-70-4H74Q108-8 130-30Q116 8 74 10H-72Q-108 6-124-26Z', a) + p('M20-4H74Q108-8 130-30Q116 8 74 10H20Z', b) + l('M-78-8L-96 26M78-8L96 26', '#C9A66B', 5) + l('M-138 24Q0 38 142 22', '#F4E6C4', 7), X, Y, [290, 60, 36], { z: Y, s });
}
export const parasol = (d, d2 = 'white') => { const [a, b] = DYES[d], [m, n] = DYES[d2]; return l('M0 0L8-116', '#EDE3D0', 5) + p('M-62-86Q-46-134 10-134T78-78Q58-94 40-84Q22-98 2-88Q-18-100-34-88Q-50-96-62-86Z', a) + p('M10-134Q-22-126-34-88Q-18-100 2-88Q4-122 10-134Z', m) + p('M10-134Q34-120 40-84Q58-94 78-78Q66-126 10-134Z', b) + c(10, -136, 4, n); };
export const lounger = (d) => p('M-46-12L-20-14L30-14L44-34L50-32L36-8H-46Z', DYES[d][0]) + l('M-40-10V2M30-10V2M-44-10H34L50-34', '#C98A4B', 5);
export const castle = () => p('M-46 0V-30H-20V-46H20V-30H46V0Z', '#E8C27C') + p('M20-46V-30H46V0H26Z', '#C99B50') + [-46, -34, -22, 14, 26, 38].map((x) => q(x, -38, 8, 10, 0, '#E8C27C')).join('') + [-20, -5, 11].map((x) => q(x, -54, 9, 10, 0, '#F0CF92')).join('') + p('M-8 0V-16Q0-24 8-16V0Z', '#8A6530') + l('M0-52V-74', '#8A5A33', 2.500) + p('M1-74L18-68L1-62Z', '#E5342B');
export const clam = (d = '#7FD0F0') => p('M-34-6Q-40-34-18-30Q-14-42 0-34Q14-42 18-30Q40-34 34-6Q0 6-34-6Z', '#EDE6DA') + p('M-34-8Q-22-20-14-10Q-6-22 0-10Q8-22 14-10Q24-20 34-8Q0 10-34-8Z', d) + p('M-32-2Q-20 6-12-2Q-4 8 4-2Q12 8 20-2Q28 4 34-6Q26 14 0 14T-32-2Z', '#D6CBB8');
export const kayak = (d) => p('M-64-10Q-30-22 0-20T64-10Q30 6 0 6T-64-10Z', DYES[d][0]) + p('M-64-10Q0 0 64-10Q30 6 0 6T-64-10Z', DYES[d][1]) + e(0, -13, 17, 5, '#26202B');
export const hammock = (d) => l('M-90-104Q0-20 90-104', '#fff', 2.500) + p('M-64-82Q0-14 64-82Q0-50-64-82Z', DYES[d][0]) + p('M-64-82Q0-14 64-82Q0-26-64-82Z', DYES[d][1]);

/* ---------- Christmas ---------- */
const star5 = (R, r, k = 5, a0 = -90) => 'M' + Array.from({ length: k * 2 }, (_, i) => { const a = (a0 + i * 180 / k) * Math.PI / 180, z = i % 2 ? r : R; return `${n1(Math.cos(a) * z)} ${n1(Math.sin(a) * z)}`; }).join('L') + 'Z';
export { star5 };
// A star lantern, hanging from 0 0.
export const parol = (d, d2, R = 30) => { const [a, b] = DYES[d], [m, n] = DYES[d2]; return l(`M0 0V${R * .5}`, '#C9A66B', 2.500) + `<g transform="translate(0 ${R * 1.5})">${`<circle r="${R * 1.02}" fill="none" stroke="${m}" stroke-width="${n1(R * .14)}" stroke-dasharray="${n1(R * .12)} ${n1(R * .1)}"/>`}${p(star5(R, R * .42), a)}${Array.from({ length: 5 }, (_, i) => `<path transform="rotate(${i * 72})" d="M0 0L0 ${n1(-R)}L${n1(R * .247)} ${n1(-R * .34)}Z" fill="${b}"/>`).join('')}${p(star5(R * .5, R * .2), m)}${c(0, 0, n1(R * .13), '#FFF8E0')}${[-1, 1].map((k) => l(`M${n1(k * R * .55)} ${n1(R * .85)}v${n1(R * .55)}`, n, 3) + l(`M${n1(k * R * .55 - 4)} ${n1(R * 1.4)}v${n1(R * .35)}M${n1(k * R * .55)} ${n1(R * 1.4)}v${n1(R * .42)}M${n1(k * R * .55 + 4)} ${n1(R * 1.4)}v${n1(R * .35)}`, m, 2)).join('')}</g>`; };
export const bauble = (x, y, R, d) => c(x, y, R, DYES[d][0]) + p(`M${x + R * .35} ${y - R * .93}A${R} ${R} 0 0 1 ${x} ${y + R}Q${x + R * .8} ${y} ${x + R * .35} ${y - R * .93}Z`, DYES[d][1]) + c(x - R * .35, y - R * .35, n1(R * .22), '#fff', 'opacity=".75"') + q(x - 3, y - R - 4, 6, 5, 1, '#FFC93C');
export const candy = () => l('M-6 0V-40Q-6-54 6-54T16-42', '#fff', 8) + l('M-6 0V-40Q-6-54 6-54T16-42', '#E5342B', 8, 'stroke-dasharray="7 8" stroke-linecap="butt"');
export const firLit = (R) => { const cols = ['#FFD333', '#E5342B', '#2C74E8', '#FF8DBF', '#fff']; return p('M-8 0V-24H8V0Z', '#7A4A24') + [[0, 50, 62], [-36, 42, 56], [-70, 33, 52]].map(([y, w, h]) => p(`M${-w} ${y - 18}Q0 ${y - 4} ${w} ${y - 18}L0 ${y - 18 - h}Z`, '#1E7A55') + p(`M8 ${y - 11}Q${w * .6} ${y - 11} ${w} ${y - 18}L0 ${y - 18 - h}Z`, '#155F41')).join('') + Array.from({ length: 15 }, () => { const y = -20 - R() * 105, w = 44 * (1 + (y + 20) / 135); return c(n1((R() - .5) * 2 * w), n1(y), 3.600, cols[Math.floor(R() * 5)]); }).join('') + `<path transform="translate(0 -140)" d="${star5(12, 5)}" fill="#FFD333"/>`; };

/* ---------- the hardware store ---------- */
export const cement = () => p('M-34-22Q-36-2-30 0H30Q36-2 34-22Q0-28-34-22Z', '#CFC7B8') + p('M10-24Q30-24 34-22Q36-2 30 0H14Q20-12 10-24Z', '#A99F8D') + q(-16, -18, 30, 11, 2, '#E5342B') + l('M-10-12.500H8', '#fff', 3);
export const drill = (d) => q(-24, -34, 34, 16, 6, DYES[d][0]) + q(-34, -29, 12, 6, 2, '#5B6472') + p('M-4-20H10L14 0H-2Z', DYES[d][1]) + q(-8, -4, 28, 9, 3, '#2B2833');
export const toilet = (a = '#fff', b = '#D7DEE8') => q(-30, -62, 26, 34, 5, a) + q(-32, -66, 30, 7, 3, b) + p('M-26-34H26Q30-14 8-10L10 0H-16L-14-12Q-28-18-26-34Z', a) + p('M8-34H26Q30-14 8-10L10 0H0Q2-20 8-34Z', b) + e(4, -35, 25, 5, b) + e(4, -36, 17, 3, '#9AD8F2');
export const tub = (d) => p('M-70-42H70Q70-4 44-4H-44Q-70-4-70-42Z', DYES[d][0]) + p('M20-42H70Q70-4 44-4H20Q42-20 20-42Z', DYES[d][1]) + q(-76, -48, 152, 10, 5, '#fff') + l('M-46-4v8M46-4v8', '#C98A2E', 7) + l('M58-48V-70Q58-80 46-78', '#8D97A8', 5);
export const bulb = (on = '#FFE38A') => c(0, -22, 12, on) + p('M-6-12H6V-4H-6Z', '#8D97A8') + l('M-5-9H5M-5-6H5', '#5B6472', 1.500) + c(-4, -26, 3, '#fff', 'opacity=".8"');
export const bucket = (d) => p('M-18-34H18L13 0H-13Z', DYES[d][0]) + p('M8-34H18L13 0H4Z', DYES[d][1]) + e(0, -34, 18, 5, DYES[d][1]) + l('M-18-34Q0-62 18-34', '#8D97A8', 2.500);
export const paintCan = (d) => q(-15, -30, 30, 30, 3, '#DDE3EB') + q(-15, -25, 30, 19, 0, DYES[d][0]) + q(6, -25, 9, 19, 0, DYES[d][1]) + e(0, -30, 15, 4, '#EDF1F6') + e(0, -30, 11, 2.500, DYES[d][0]);
export const cart = () => l('M-34-58H-24L-14-16H26', '#8D97A8', 4) + p('M-24-50H34L26-22H-16Z', '#C9D3DF', 'opacity=".75"') + l('M-20-40H31M-18-31H29M-8-50L-4-22M8-50V-22M22-50L18-22', '#7E8A9A', 2) + c(-8, -6, 6, '#33303B') + c(20, -6, 6, '#33303B') + q(-40, -62, 14, 6, 3, '#E5342B');
export const barrow = (d) => p('M-34-44H30L16-16H-18Z', DYES[d][0]) + p('M10-44H30L16-16H4Z', DYES[d][1]) + l('M-18-18L-30 0M12-16L40-4M24-36L52-40', '#5B6472', 4) + c(-30, -9, 10, '#33303B') + c(-30, -9, 4, '#D9DEE8');
export const ladder = (h = 150) => l(`M-22 0L-8 ${-h}M22 0L8 ${-h}`, '#FFC233', 6) + Array.from({ length: Math.floor(h / 22) }, (_, i) => { const t = (i + .6) * 22 / h, w = 22 - 14 * t; return l(`M${n1(-w)} ${n1(-h * t)}H${n1(w)}`, '#D9930F', 5); }).join('');
export const door = (d) => q(-24, -112, 48, 112, 2, DYES[d][1]) + q(-20, -108, 40, 108, 1, DYES[d][0]) + q(-14, -100, 28, 36, 2, DYES[d][1]) + q(-14, -54, 28, 42, 2, DYES[d][1]) + c(14, -58, 3, '#FFD333');
export const chandelier = (R) => l('M0 0V34', '#C98A2E', 3) + p('M-34 58Q0 76 34 58', 'none') + l('M-34 52Q0 80 34 52M-20 44Q0 60 20 44M0 34V70', '#E5A70E', 3.500) + [-34, -18, 0, 18, 34].map((x, i) => p(`M${x - 5} ${[52, 62, 66, 62, 52][i]}Q${x} ${[36, 46, 50, 46, 36][i]} ${x + 5} ${[52, 62, 66, 62, 52][i]}Z`, '#FFF1B8') + c(x, [56, 66, 72, 66, 56][i], 3, '#CDEBFA')).join('');
export const tileSlab = (i, w = 46, h = 58) => { const [a, b] = [['#fff', '#2C74E8'], ['#F4E3C1', '#C8703A'], ['#E9F4F0', '#23914A'], ['#2B2833', '#fff'], ['#FBDCE8', '#E5599A'], ['#EDEFF3', '#8D97A8'], ['#FFF1B8', '#D9930F']][i % 7]; let g = q(-w / 2, -h, w, h, 2, a); for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) { const X = -w / 2 + (x + .5) * w / 2, Y = -h + (y + .5) * h / 3; g += [p(`M${X}-${n1(-Y + 7)}L${X + 7} ${n1(Y)}L${X} ${n1(Y + 7)}L${X - 7} ${n1(Y)}Z`.replace(`-${n1(-Y + 7)}`, ` ${n1(Y - 7)}`), b), c(X, Y, 6, b), l(`M${X - 9} ${n1(Y)}H${X + 9}M${X} ${n1(Y - 8)}V${n1(Y + 8)}`, b, 3)][(i + x * y) % 3]; } return g + `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="2" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`; };
export const forklift = () => p('M-40-14V-46H16V-14Z', '#FFB52E') + p('M-4-46H16V-14H-14Z', '#D9930F') + l('M-34-46V-100H14V-46', '#33303B', 5) + q(-40, -104, 60, 7, 3, '#33303B') + l('M30-6V-118M40-6V-118', '#5B6472', 5) + l('M36-20H84', '#33303B', 7) + c(-24, -10, 13, '#33303B') + c(-24, -10, 5, '#D9DEE8') + c(12, -10, 13, '#33303B') + c(12, -10, 5, '#D9DEE8');
