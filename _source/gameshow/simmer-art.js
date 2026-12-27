// Everything in Simmer that's drawn: food, plates, stations, the computer's cooks. All of it is SVG, made here, so it's sharp at any size.
// The kitchen turns these into pictures once per size (simmer-view.js). The order tickets, the opening and the home page card use them as they are.
import { COOKED, FOOD } from './simmer-rules.js';
const g = (x, y, s, h, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${h}</g>`, c = (x, y, r, f, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`, e = (x, y, a, b, f, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${more}/>`, p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`, l = (d, s, w, more = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`, box = (x, y, w, h, r, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${more}/>`;

/* ---------- food. Every piece sits around 0,0, about 80 across ---------- */
const slice = (x, y, r, a, b, seeds) => c(x, y, r, a) + c(x, y, r * .8, b) + seeds(x, y, r);
const tomatoSlice = (x, y, r = 21) => slice(x, y, r, '#D92B1C', '#FF6A4D', (X, Y, R) => [0, 1, 2].map((i) => { const a = i * 2.094 + .5; return e(X + Math.cos(a) * R * .42, Y + Math.sin(a) * R * .42, R * .24, R * .17, '#FFB38A', `transform="rotate(${a * 57.3 + 90} ${X + Math.cos(a) * R * .42} ${Y + Math.sin(a) * R * .42})"`); }).join(''));
const cucSlice = (x, y, r = 19) => slice(x, y, r, '#2E8B3D', '#C9F0A0', (X, Y, R) => [0, 1, 2, 3, 4].map((i) => c(X + Math.cos(i * 1.257) * R * .38, Y + Math.sin(i * 1.257) * R * .38, R * .09, '#7FC65B')).join(''));
const shrimpBody = (a, b) => l('M-22 20C-34-8-14-32 12-28 32-25 36-4 24 8', a, 21) + l('M-15 4l-13-3M-9-12l-9-10M6-19l1-13M21-10l12-7', b, 4.5) + p('M-24 14c-14 4-18 16-14 24 8 0 12-4 14-8 3 6 8 8 15 7 2-9-3-20-15-23z', b);
const leaf = (x, y, s, r, f, v) => g(x, y, s, p('M0 24C-20 14-20-10 0-28 20-10 20 14 0 24z', f) + l('M0 22V-14', v, 3), r);
const PIECE = {
  lettuce: p('M-38 4c-6-14 4-24 12-25 0-14 14-20 24-15 10-8 26-2 27 11 12 4 17 18 9 28 4 14-8 25-20 23-9 10-24 10-31 1-13 3-25-9-21-23z', '#4FA82F') + p('M-28 4c-3-11 6-18 13-18 2-11 15-14 21-8 9-4 20 2 19 12 8 5 8 16 1 21-1 11-13 15-21 10-8 7-20 4-23-4-7 0-12-6-10-13z', '#82CF45') + p('M-14 6c-1-9 7-14 14-12 8-4 16 3 14 11 3 8-5 14-12 11-7 4-16-1-16-10z', '#C5EE86') + l('M-2 14C0 4 4-6 12-16M-6 12C-12 4-16-2-22-6', '#EAFBC4', 3),
  tomato: e(0, 5, 36, 33, '#E03A24') + p('M-30-8C-24-24-8-28 4-27-14-22-26-8-27 12c-5-6-6-13-3-20z', '#FF7A5C') + p('M0-23l-7-15 7 8 8-11-1 12 14-3-10 9 12 8-15-3-8 9-8-9-15 4 11-10-14-7z', '#3E9A35'),
  cucumber: g(0, 0, 1, box(-42, -15, 84, 30, 15, '#2E8B3D') + box(-36, -11, 70, 8, 4, '#5DBB55') + [-24, -4, 16].map((x) => c(x, 6, 2.6, '#1F6B2D')).join('') + e(39, 0, 5, 11, '#A9DB7C'), -35),
  mushroom: p('M-13 0h26c-3 12 6 24 4 32-6 6-28 6-34 0-2-8 7-20 4-32z', '#F4E3CB') + p('M4 0h9c-3 12 6 24 4 32-3 3-9 4-14 4 4-10 0-22 1-36z', '#DCC3A0') + p('M-38 6C-40-20-20-36 0-36S40-20 38 6C26 14-26 14-38 6z', '#B9763F') + p('M-32-4C-30-20-14-30 0-30-14-24-22-14-24 2z', '#D9995F') + c(12, -16, 6, '#EBC79B') + c(24, -2, 4, '#EBC79B') + c(-6, -8, 4.5, '#EBC79B'),
  onion: p('M0-24C10-14 36-10 36 10 36 26 18 34 0 34S-36 26-36 10C-36-10-10-14 0-24z', '#A33D7E') + p('M-28 8C-28-8-10-10-2-20-6-4-16 10-10 32-22 28-28 20-28 8z', '#CC6AA6') + l('M4-14C18-6 22 14 14 30M0-12C6 4 4 20 0 32', '#7E2560', 3) + l('M0-22c-4-8-2-12-6-18M1-22c2-8 6-10 6-16', '#C9A35B', 4) + l('M-5 34l-3 6M1 35v6M6 34l4 5', '#C9A35B', 3),
  bun: p('M-38 0C-38-26-18-34 0-34S38-26 38 0z', '#E79A3C') + p('M-32-4C-30-22-14-29 2-29-14-22-22-14-24-4z', '#F8BD68') + [[-12, -20], [6, -24], [20, -14], [-2, -11], [-24, -10], [10, -8]].map(([x, y], i) => e(x, y, 3.8, 2.4, '#FFF0CC', `transform="rotate(${i * 37} ${x} ${y})"`)).join('') + box(-36, 0, 72, 7, 3, '#FFE3AE') + p('M-37 11h74c2 14-8 20-18 20h-38c-10 0-20-6-18-20z', '#D98529') + box(-37, 9, 74, 6, 3, '#FFE3AE'),
  beef: p('M-36 6C-42-18-18-34 6-30 30-28 42-10 36 8 32 24 14 22 4 28-12 36-32 28-36 6z', '#FFDCCB') + p('M-29 5C-33-14-14-26 6-23 25-21 34-8 29 6 25 17 11 15 0 21-13 27-26 22-29 5z', '#C9313B') + p('M-20-4C-14-16 4-18 12-14-2-14-10-6-14 8c-5-2-8-6-6-12z', '#E85A5C') + l('M2-6c8-3 14 0 18 5M-8 12c6 0 10-3 14-7', '#FFC3B5', 4) + c(-18, 13, 5.5, '#FFF3EA'),
  rice: p('M-28-14C-34 6-36 24-28 34h56c8-10 6-28 0-48z', '#E8D3A8') + p('M12-14c4 16 4 34-2 48h18c8-10 6-28 0-48z', '#D0B682') + p('M-30-14c8 8 52 8 60 0-6-14-16-18-30-18s-24 4-30 18z', '#fff') + [[-14, -20], [0, -24], [12, -19], [-4, -15], [18, -14]].map(([x, y], i) => e(x, y, 4, 2, '#D9E1EA', `transform="rotate(${i * 50} ${x} ${y})"`)).join('') + l('M-30-13c8 8 52 8 60 0', '#B98B45', 5) + p('M0 4c8 6 8 16 0 22-8-6-8-16 0-22z', '#4FA82F'),
  egg: p('M0-34C18-34 30-6 30 8 30 25 17 34 0 34S-30 25-30 8C-30-6-18-34 0-34z', '#F6D3AE') + p('M-20 4C-20-8-10-26 0-28-8-14-12 4-8 22-16 20-20 12-20 4z', '#FFEBD3') + c(10, -4, 2, '#DFA878') + c(16, 10, 2.4, '#DFA878') + c(4, 18, 1.8, '#DFA878'),
  sausage: [[-15, -13], [13, 13]].map(([x, y]) => g(x, y, 1, box(-27, -14, 54, 28, 14, '#C23B2A') + box(-20, -10, 34, 7, 3.5, '#EC7458') + c(12, 4, 2.4, '#8E2015') + c(-8, 6, 2, '#8E2015') + c(2, 2, 1.6, '#8E2015'), -24)).join('') + l('M-38-8l-5 5M38 8l5-5M-1 1l0-3', '#F6D7A6', 5),
  shrimp: shrimpBody('#FF9466', '#E0592F') + c(24, -6, 3.2, '#2B1420') + l('M29-12C38-20 44-18 46-28M31-7c9-3 13 1 17-4', '#E0592F', 2.6),
  greens: l('M-8 36C-6 16-14 4-16-8M0 36C0 14 2 0 2-10M8 36C8 18 14 8 18-4', '#8ED063', 6) + leaf(-20, -14, .9, -28, '#2E8B3D', '#74C26A') + leaf(20, -10, .85, 30, '#2E8B3D', '#74C26A') + leaf(1, -18, 1, 0, '#48AA4C', '#A5E08F') + box(-13, 17, 26, 8, 4, '#E8483A'),
  nori: g(0, 0, 1, box(-30, -30, 60, 60, 6, '#12382E') + p('M-30-8L-8-30h14L-30 6zM-30 18L18-30h8L-30 26z', '#1F5545') + l('M-20 20L20-20', '#2C6B57', 2), 8),
  salmon: p('M-38 10C-36-14-8-26 34-22c8 10 4 32-8 40-24 8-54 8-64-8z', '#FF8A5B') + p('M-38 10c10 16 40 16 64 8l3 8c-24 10-62 8-67-16z', '#C9D3DB') + l('M-18-7c6 6 8 14 6 22M-2-14c8 8 10 18 8 28M15-17c8 8 9 18 6 29', '#FFD2B8', 4.5),
  noodles: [-24, -14, -4, 6, 16, 26].map((x, i) => l(`M${x - 6}-32C${x + 6}-10 ${x - 8} 10 ${x + 4} 32`, ['#F2C14B', '#FFDC82'][i % 2], 8)).join('') + box(-34, -7, 68, 14, 7, '#E8483A') + box(-34, -5, 68, 4, 2, '#FF8371'),
  'lettuce.': [[-22, 8, -40, '#4FA82F'], [18, 10, 35, '#4FA82F'], [-6, -12, 10, '#6DBE3A'], [22, -10, 70, '#82CF45'], [-22, -12, -75, '#82CF45'], [0, 12, -8, '#A5E066']].map(([x, y, r, f]) => g(x, y, .8, p('M-24 2c4-12 12-6 16-13 6-5 10 3 17-1 8 0 6 10 15 13-6 11-14 4-20 10-8 4-12-4-18-1-6-1-6-6-10-8z', f) + l('M-16 2C-4-2 6 0 16 3', '#D7F5A0', 2.6), r)).join(''),
  'tomato.': tomatoSlice(-17, 8) + tomatoSlice(17, 10) + tomatoSlice(0, -12),
  'cucumber.': cucSlice(-19, 10) + cucSlice(16, 13) + cucSlice(-4, -13) + cucSlice(26, -9, 16),
  'mushroom.': [[-18, 6, -14], [16, 10, 12], [0, -14, 0]].map(([x, y, r]) => g(x, y, .62, p('M-32 4C-34-22-14-32 0-32S34-22 32 4C24 10 12 8 10 4 8 14 14 24 10 30-4 34-12 32-12 28-8 20-8 12-10 4-14 8-26 10-32 4z', '#F7E8D2') + l('M-32 2C-32-20-14-30 0-30S32-20 32 2', '#A8662F', 7) + l('M-14-6C-8-12 8-12 14-6', '#D9BE97', 4), r)).join(''),
  'onion.': [[-15, 6, 22], [17, 9, 19], [2, -14, 17]].map(([x, y, r]) => c(x, y, r, 'none', 'stroke="#C05A97" stroke-width="5"') + c(x, y, r - 5, 'none', 'stroke="#F7DDEC" stroke-width="6"') + c(x, y, r - 11, 'none', 'stroke="#E3A6CB" stroke-width="3"')).join(''),
  'beef.': [[-20, 8, -18], [16, 12, 14], [-3, -10, 5], [24, -8, 60], [-24, -10, 40]].map(([x, y, r]) => g(x, y, .75, box(-23, -12, 46, 24, 9, '#C9313B') + box(-19, -9, 36, 7, 3, '#EC6A68') + l('M-10 6c6 3 14 0 20-3', '#FFC3B5', 3), r)).join(''),
  'shrimp.': [[-17, 4, 0], [17, 8, 25], [2, -14, -20]].map(([x, y, r]) => g(x, y, .62, l('M-16 18C-28-8-6-26 14-20 28-14 24 2 14 6', '#FFB694', 20) + l('M-13 2l-10-3M-4-9l-7-10M9-11l3-12', '#FF7D4F', 4), r)).join(''),
  'greens.': [[-20, 10, 40], [16, 12, -30], [0, -12, 90], [24, -10, 10], [-24, -10, -60]].map(([x, y, r], i) => leaf(x, y, .62, r, ['#2E8B3D', '#48AA4C'][i % 2], '#A5E08F')).join('') + box(-8, 6, 20, 7, 3, '#9FDB74') + box(-2, 18, 16, 6, 3, '#9FDB74'),
  'salmon.': [[-19, 6, -12], [17, 9, 10], [0, -13, -4]].map(([x, y, r]) => g(x, y, .7, box(-27, -17, 54, 34, 10, '#FF8A5B') + l('M-14-13c6 8 6 18 2 26M0-14c6 8 6 18 2 28M14-14c6 8 6 18 2 27', '#FFD2B8', 4), r)).join(''),
  '@rice': p('M-34 18C-38-6-20-26 0-26S38-6 34 18C22 28-22 28-34 18z', '#fff') + p('M34 18C22 28-22 28-34 18c-1-4-1-8 0-12 8 12 60 12 68 0 1 4 1 8 0 12z', '#DDE4EE') + [[-14, -8], [2, -16], [14, -4], [-4, 2], [20, 6], [-22, 6]].map(([x, y], i) => e(x, y, 4.5, 2.2, '#E9EEF5', `transform="rotate(${i * 47} ${x} ${y})"`)).join(''),
  '@egg': p('M-36 4C-42-14-22-18-14-28 0-38 14-26 24-24 40-18 40 0 32 10 30 26 10 22 2 30-14 36-34 24-36 4z', '#fff') + p('M-36 4c2 20 22 32 38 26 8-8 28-4 30-20 4-5 6-11 6-16C32 14 14 10 4 20-10 26-30 18-36 4z', '#E6EAF2') + c(1, -2, 15, '#FFB21E') + e(-4, -8, 6, 4, '#FFE08A'),
  '@patty': e(0, 5, 37, 24, '#5B2A17') + e(0, -2, 37, 24, '#8A4526') + l('M-20-8L-6 8M-6-14L12 8M10-15l14 15', '#5B2A17', 5),
  '@sausage': [[-6, -9], [6, 11]].map(([x, y]) => g(x, y, 1, box(-31, -12, 62, 24, 12, '#8F2418') + box(-24, -8.5, 44, 6, 3, '#D8553B') + l('M-14 8L-8-2M2 8L8-2M17 6l4-8', '#5F130B', 3), -12)).join(''),
  '@shrimp': [[-15, 3, 0], [16, 6, 30], [2, -13, -25]].map(([x, y, r]) => g(x, y, .62, l('M-16 18C-28-8-6-26 14-20 28-14 24 2 14 6', '#FF7D45', 20) + l('M-13 2l-10-3M-4-9l-7-10M9-11l3-12', '#C9431C', 4) + p('M12 4c8 4 12 12 6 20-6-2-12-8-14-14z', '#C9431C'), r)).join(''),
  '@noodles': e(0, 6, 36, 23, '#E0A32E') + [[0, 0, 32, 20], [-4, -3, 24, 14], [3, -5, 15, 8]].map(([x, y, a, b], i) => e(x, y, a, b, 'none', `stroke="${['#F7CB5C', '#FFE08C', '#F7CB5C'][i]}" stroke-width="6"`)).join('') + l('M-30 12C-16 24 14 22 28 12M-18-14C-4-24 14-22 24-12', '#FFE08C', 5)
};
export const SOUP = { '@tomato': ['#E5432B', '#FF7A58', 'tomato.'], '@mushroom': ['#B98A5C', '#DDB98C', 'mushroom.'], '@onion': ['#D8A03C', '#F1C972', 'onion.'], '@shrimpsour': ['#DDA94B', '#F1CD85', 'shrimp.'], '@beefsour': ['#C98C46', '#E6B878', 'beef.'], '@rice': ['#E4EAF2', '#fff', ''], '@noodles': ['#EFC35A', '#FFE08C', ''] };

/* ---------- a plate, with whatever is on it so far ---------- */
const PLATE = e(0, 17, 47, 27, '#C4CCDA') + e(0, 13, 47, 27, '#fff') + e(0, 13, 35, 19, '#E7ECF4');
const bowl = (id) => { const [a, b, bit] = SOUP[id], sour = id.includes('sour'); return e(0, 34, 26, 8, '#B9C2D2') + p('M-44-2C-42 26-22 36 0 36S42 26 44-2z', '#fff') + p('M14 35C32 32 42 20 44-2h-8C32 16 26 28 14 35z', '#D9E0EB') + e(0, -3, 45, 22, '#EDF1F7') + e(0, -2, 39, 18, a) + p('M-34-2C-28-14-8-18 8-17-10-12-20-4-22 8c-8-2-12-6-12-10z', b, 'opacity=".8"') + (sour ? g(-14, -5, .42, PIECE[bit]) + g(16, -3, .36, PIECE['tomato.']) + leaf(4, -8, .42, 65, '#2E8B3D', '#74C26A') + leaf(0, 5, .36, -70, '#48AA4C', '#A5E08F') : g(-8, -4, .4, PIECE[bit]) + leaf(16, -3, .4, 50, '#48AA4C', '#A5E08F')); };
export function plate(parts = []) {
  const has = (x) => parts.includes(x), soup = parts.find((x) => SOUP[x] && COOKED[x].of.length > 1); if (soup) return bowl(soup); let h = PLATE;
  if (has('nori')) {
    const fill = has('cucumber.') ? '#5DBB55' : has('salmon.') ? '#FF8A5B' : ''; if (!fill) return h + g(0, 4, .72, PIECE.nori) + (has('@rice') ? g(0, 2, .5, PIECE['@rice']) : '');
    if (!has('@rice')) return h + g(-10, 4, .62, PIECE.nori) + g(14, 6, .5, PIECE[has('cucumber.') ? 'cucumber.' : 'salmon.']);
    return h + [[-22, 8], [22, 8], [0, -6], [0, 19]].map(([x, y]) => p(`M${x - 17} ${y}v9a17 11 0 0 0 34 0v-9z`, '#0F2F27') + e(x, y, 17, 11.5, '#17453A') + e(x, y, 13.5, 8.6, '#fff') + e(x, y, 6, 4, fill)).join('');
  }
  if (has('bun')) {
    const st = []; let y = 14; const put = (s, up) => { st.push(g(0, y, 1, s)); y -= up; };
    if (parts.length === 1) return h + g(0, 2, .72, PIECE.bun);
    put(p('M-33-4h66c2 13-8 17-17 17h-32c-9 0-19-4-17-17z', '#D98529') + box(-33, -6, 66, 5, 2.5, '#FFE3AE'), 8);
    if (has('lettuce.')) put(p('M-38 0c4-7 9-1 13-6 5-3 8 3 13-1 5-4 9 3 14 0 6-4 9 2 14 0 6-2 9 2 13-1 5-2 8 3 9 8-6 6-10 0-15 5-5 3-9-3-14 1-5 3-9-2-14 1-6 3-10-3-15 0-7 2-16 1-18-7z', '#6DBE3A'), 7);
    if (has('@patty')) put(box(-34, -8, 68, 14, 7, '#6E341C') + box(-30, -7, 60, 5, 2.5, '#9A5230'), 10);
    if (has('tomato.')) put(box(-31, -4, 62, 8, 4, '#E03A24') + box(-26, -3, 44, 3, 1.5, '#FF8A6B'), 7);
    put(p('M-35 3C-35-20-18-28 0-28S35-20 35 3z', '#E79A3C') + p('M-29 0C-27-16-12-23 2-23-12-18-20-10-22 0z', '#F8BD68') + [[-10, -17], [6, -20], [18, -11], [-1, -9]].map(([x, z], i) => e(x, z, 3.4, 2.1, '#FFF0CC', `transform="rotate(${i * 37} ${x} ${z})"`)).join(''), 0); return h + st.join('');
  }
  // Everything else shares the plate, side by side: the big things behind, the small ones in front.
  const order = ['@noodles', '@rice', 'lettuce.', '@egg', '@patty', '@sausage', '@shrimp', 'greens.', 'tomato.', 'cucumber.'], L = order.filter((x) => parts.includes(x)), n = L.length;
  const at = n === 1 ? [[0, 4, .78]] : L[0] === '@noodles' || L[0] === 'lettuce.' ? [[0, 5, .86], n === 2 ? [2, 1, .52] : [-13, 2, .48], [14, 6, .48]] : n === 2 ? [[-17, 3, .56], [18, 8, .56]] : [[-17, 0, .52], [17, 1, .52], [1, 18, .5]];
  return h + L.map((x, i) => g(at[i][0], at[i][1], at[i][2], PIECE[x])).join('');
}
export const EXT = p('M-7-26h16v10H-7z', '#3A3F4C') + l('M9-24C24-26 30-14 26 2', '#3A3F4C', 6) + box(-18, -17, 34, 54, 12, '#E5372B') + box(-13, -11, 8, 40, 4, '#FF8371') + box(-18, 6, 34, 14, 0, '#fff') + l('M-14-30h26', '#22252E', 6);
const DIRTY = e(0, 17, 47, 27, '#AEB6C4') + e(0, 13, 47, 27, '#EFEDE6') + e(0, 13, 35, 19, '#DCD6C8') + e(-10, 10, 12, 6, '#B9763F', 'opacity=".55"') + e(14, 17, 9, 4, '#4FA82F', 'opacity=".5"') + e(8, 6, 5, 3, '#E03A24', 'opacity=".5"');
// Any food or plate by its code, in the middle of a 100 by 100 square: 'tomato', 'tomato.', '@rice', 'p:bun,@patty', 'x' (the extinguisher), 'dirty'.
export const inner = (code) => (code === 'x' ? EXT : code === 'dirty' ? DIRTY : code.startsWith('p:') ? plate(code.slice(2).split(',').filter(Boolean)) : SOUP[code] && !PIECE[code] ? bowl(code) : PIECE[code] || '');
export const pic = (code, cls = '') => `<svg class="${cls}" viewBox="-50 -50 100 100" aria-hidden="true">${inner(code)}</svg>`;

/* ---------- pots and pans, for the tickets ---------- */
export const POT = p('M-34-10h68v26c0 12-8 18-18 18h-32c-10 0-18-6-18-18z', '#4A5262') + box(-38, -16, 76, 10, 5, '#717C90') + l('M-40-2h-6M40-2h6', '#717C90', 9), PAN = e(-8, 8, 34, 15, '#2C313D') + e(-8, 3, 34, 15, '#4A5262') + e(-8, 3, 26, 10, '#363C49') + l('M26 3h18', '#8A5A35', 9);

/* ---------- the stations. 100 wide; the top is 0 to 88, the front goes on to 130 ---------- */
const top = (f, edge) => box(0, 0, 100, 90, 0, f) + box(0, 81, 100, 9, 0, edge) + l('M1.5 0V88', edge, 3) + box(10, 7, 80, 5, 2.5, '#fff', 'opacity=".75"');
export const STYLE = [{ top: '#FFF6E0', edge: '#EDCF95', front: '#F0A021', low: '#C97708', line: '#FFC861' }, { top: '#F8F4FF', edge: '#CDB8F3', front: '#8450DD', low: '#5D2FB3', line: '#A87CF2' }];
const base = (S, plain) => box(0, 88, 100, 42, 0, S.front) + box(0, 118, 100, 12, 0, S.low) + (plain ? '' : box(9, 95, 82, 19, 5, S.line, 'opacity=".45"') + box(40, 98, 20, 4, 2, '#fff', 'opacity=".75"')) + top(S.top, S.edge);
const STATION = {
  c: () => '', b: () => box(9, 14, 82, 62, 9, '#B06A2C') + box(9, 10, 82, 60, 9, '#E5A65B') + l('M18 24h50M18 40h64M18 56h40', '#D08F43', 3) + g(80, 42, 1, box(-4, 4, 8, 24, 4, '#3A2A22') + p('M-5 4V-22c6 0 10 6 10 14v12z', '#E4E9F0')),
  k: () => box(8, 10, 84, 66, 14, '#9BA6B8') + box(13, 16, 74, 55, 10, '#4F9FD6') + box(13, 16, 74, 14, 10, '#377FB4') + l('M24 50c6-5 12 5 18 0s12 5 18 0 10 3 14 0', '#A5DAF7', 4) + l('M50 14V-4c0-10 18-10 18 0v8', '#D3DAE5', 9) + l('M50 12V-4c0-8 14-9 17-2', '#F5F8FC', 3),
  r: () => box(8, 20, 84, 54, 10, '#C9D2E0') + box(12, 16, 76, 52, 8, '#E6EBF3') + l('M24 28v30M37 28v30M50 28v30M63 28v30M76 28v30', '#B4BFD0', 4),
  t: () => box(10, 10, 80, 66, 16, '#5C6675') + e(50, 43, 32, 24, '#262B35') + e(50, 38, 32, 20, '#39404D') + e(50, 43, 26, 15, '#171A21') + g(50, 43, .38, l('M-20-14h40M-14-12l4 30h20l4-30M-6-20h12', '#8894A8', 7)),
  s: () => box(5, 8, 90, 70, 10, '#2B303C') + c(50, 43, 31, '#1A1E27') + c(50, 43, 31, 'none', 'stroke="#4B5466" stroke-width="5"') + box(26, 97, 12, 12, 6, '#fff', 'opacity=".9"') + box(62, 97, 12, 12, 6, '#fff', 'opacity=".9"')
};
export function station(t, team, more = '') {
  const S = STYLE[team]; if (t === 'p') return box(0, 88, 100, 42, 0, S.low) + top('#FFFFFF', '#E3E7EF') + box(0, 24, 100, 40, 0, S.front) + l('M22 36l14 8-14 8M46 36l14 8-14 8M70 36l14 8-14 8', '#fff', 6) + more;
  if (t === 'i') return box(0, 88, 100, 42, 0, '#8A5124') + top('#C98544', '#A7662C') + box(0, 92, 100, 15, 0, '#B87436') + box(0, 111, 100, 15, 0, '#B87436') + box(8, 9, 84, 68, 8, '#7A431A') + box(8, 16, 84, 61, 8, '#93561F') + more;
  return base(S, t === 's') + (STATION[t] ? STATION[t]() : '') + more;
}
// What stands on a stove: a pot or a pan, with what's in it. 0,0 is the middle of the burner.
export function vessel(kind, L, done, burnt) {
  const black = burnt ? '#1C1512' : '';
  if (kind === 'pot') { const s = L.length && SOUP[done] ? SOUP[done] : null; return e(0, 16, 40, 24, '#2F3542') + p('M-38-16V14C-38 28-22 36 0 36S38 28 38 14V-16z', '#606B80') + p('M18 33C30 29 38 23 38 14V-16H28V12c0 10-4 16-10 21z', '#48515F') + l('M-40-2h-7M40-2h7', '#39404D', 9) + e(0, -16, 39, 22, '#A6B1C4') + e(0, -15, 33, 17, '#2B303B') + (L.length ? e(0, -12, 32, 15, black || (s ? s[0] : '#8CC5E8')) : '') + (burnt ? '' : L.map((x, i) => g([-13, 13, 0][i % 3], [-15, -12, -7][i % 3], L.length === 1 ? .56 : .36, PIECE[x === 'rice' && done ? '@rice' : x === 'noodles' ? '@noodles' : x] || '')).join('')); }
  return l('M30 6L62 20', '#3A2A22', 11) + l('M32 5L60 17', '#7A5136', 5) + e(0, 8, 41, 27, '#1E222B') + e(0, 2, 41, 27, '#5A6477') + e(0, 3, 34, 21, '#39404D') + (L.length ? (burnt ? e(0, 2, 25, 14, black) : g(0, 0, .68, PIECE[done || L[0]] || PIECE[L[0]])) : '');
}

/* ---------- the computer's cooks, and anybody without a photo ---------- */
const eyes = (y = 0, d = 13, r = 5) => c(-d, y, r, '#241A22') + c(d, y, r, '#241A22') + c(-d + 1.6, y - 1.8, r * .34, '#fff') + c(d + 1.6, y - 1.8, r * .34, '#fff'), smile = (y, w = 7) => l(`M${-w} ${y}q${w} ${w} ${w * 2} 0`, '#241A22', 3.4);
export const FOLK = [
  p('M-34-10L-32-44-10-30zM34-10L32-44 10-30z', '#E98A2E') + p('M-28-20l-1-15 11 8zM28-20l1-15-11 8z', '#FFD0B0') + e(0, 2, 39, 35, '#F9A347') + p('M-8-32h16l-4 13h-8zM-39-4l13 3-13 5zM39-4l-13 3 13 5z', '#D9731B') + e(0, 14, 17, 12, '#FFF1DC') + eyes(-1, 16) + p('M-5 8h10l-5 6z', '#D9546B') + smile(16, 6) + l('M-30 12l-14-2M-30 18l-13 4M30 12l14-2M30 18l13 4', '#fff', 2.4),
  c(-27, -27, 13, '#8A5A3A') + c(27, -27, 13, '#8A5A3A') + c(-27, -27, 7, '#D9A37C') + c(27, -27, 7, '#D9A37C') + e(0, 2, 39, 35, '#A87148') + e(0, 14, 19, 14, '#F0D2B0') + eyes(-3, 16) + e(0, 9, 7, 5, '#3B2418') + smile(17, 6),
  p('M-36-14C-42-34-34-40-16-30zM36-14C42-34 34-40 16-30z', '#EF7F97') + e(0, 2, 39, 35, '#FFABBC') + e(0, 12, 17, 12, '#F27F98') + e(-6, 12, 3.4, 5, '#A93E5B') + e(6, 12, 3.4, 5, '#A93E5B') + eyes(-5, 18) + l('M-9 29q9 5 18 0', '#A93E5B', 3.4) + e(-28, 10, 6, 4, '#FF8AA2') + e(28, 10, 6, 4, '#FF8AA2'),
  c(-18, -26, 15, '#4FAE46') + c(18, -26, 15, '#4FAE46') + e(0, 4, 40, 33, '#63C657') + c(-18, -27, 10, '#fff') + c(18, -27, 10, '#fff') + c(-16, -26, 5.5, '#241A22') + c(16, -26, 5.5, '#241A22') + l('M-22 10Q0 28 22 10', '#1F6B2D', 4) + e(-27, 6, 6, 4, '#9BE58B') + e(27, 6, 6, 4, '#9BE58B') + c(-5, -1, 2, '#1F6B2D') + c(5, -1, 2, '#1F6B2D'),
  p('M-34-14C-62-16-60-42-46-46-50-30-38-26-26-24zM34-14C62-16 60-42 46-46 50-30 38-26 26-24z', '#D9CDB4') + e(-38, -2, 12, 7, '#4A5062', 'transform="rotate(-18 -38 -2)"') + e(38, -2, 12, 7, '#4A5062', 'transform="rotate(18 38 -2)"') + e(0, 0, 33, 35, '#69718A') + e(0, 20, 24, 15, '#98A0B8') + eyes(-4, 15) + e(-8, 18, 3.6, 4.6, '#4A5062') + e(8, 18, 3.6, 4.6, '#4A5062') + smile(27, 6),
  e(-14, -40, 9, 23, '#F1EDF6') + e(14, -40, 9, 23, '#F1EDF6') + e(-14, -38, 4.5, 16, '#FFB6C8') + e(14, -38, 4.5, 16, '#FFB6C8') + e(0, 4, 37, 33, '#fff') + p('M37 4C37 22 20 37 0 37S-37 22-37 4C-30 26 30 26 37 4z', '#E3DDEC') + eyes(0, 15) + p('M-5 9h10l-5 5z', '#F27F98') + smile(15, 5) + e(-25, 11, 6, 4, '#FFCBD8') + e(25, 11, 6, 4, '#FFCBD8')
];
export const HAT = p('M-26 4C-44 2-46-24-26-26-22-44 22-44 26-26 46-24 44 2 26 4z', '#fff') + p('M8-39C24-38 25-32 26-26 46-24 44 2 26 4H14C24-8 22-28 8-39z', '#E2E7F0') + box(-26, 0, 52, 15, 5, '#F4F6FA') + box(-26, 9, 52, 6, 3, '#D5DCE8');
export const HATS = [-52, -52, -52, -62, -52, -56]; // where each one's hat sits
export const folkOf = (id) => [...String(id)].reduce((n, x) => (n * 31 + x.charCodeAt(0)) >>> 0, 7) % FOLK.length;
// A whole cook, standing, for the opening and the card.
export const SCARF = ['#E5372B', '#1E88E5', '#1FA35A', '#FF7AB6', '#FFD02E'], scarf = (i) => `<path d="M-21 8Q0 20 21 8L17 2H-17z" fill="${SCARF[i]}"/><path d="M-6 13L0 27L7 13z" fill="${SCARF[i]}"/>`; // everybody's neckerchief has a colour of its own
export const cook = (n, team, arms = '', i = -1) => `<g>${e(0, 62, 34, 8, '#000', 'opacity=".18"')}${e(-13, 58, 11, 7, '#2B2230')}${e(13, 58, 11, 7, '#2B2230')}${p('M-29 56C-32 24-22 6 0 6S32 24 29 56z', '#fff')}${p('M-20 57V26h40v31z', STYLE[team].front)}${box(-20, 50, 40, 7, 0, STYLE[team].low)}${l('M-14 26V12M14 26V12', STYLE[team].front, 5)}${i < 0 ? '' : scarf(i)}${arms}${g(0, -22, .92, FOLK[n])}${g(0, HATS[n], .8, HAT)}</g>`;
// The tricycle on Street Food: a motorbike with a roofed sidecar, seen from the side. It goes to the right.
export const TRIKE = e(0, 62, 118, 12, '#000', 'opacity=".25"') + c(-72, 44, 20, '#1D2029') + c(-72, 44, 9, '#B8C2D2') + c(72, 44, 20, '#1D2029') + c(72, 44, 9, '#B8C2D2') + c(-14, 46, 17, '#1D2029') + c(-14, 46, 7, '#B8C2D2') + p('M-104 36V-46C-104-60-92-66-80-66H8C22-66 30-56 32-44L38 0V36z', '#1C9BB5') + p('M-104 14H38v22h-142z', '#E8453A') + p('M-94-50h42v44h-42zM-42-50H6C14-50 18-46 20-38L24-6H-42z', '#FFE9B8') + box(-104, 8, 142, 7, 0, '#FFC93C') + box(-110, -72, 146, 12, 6, '#FFC93C') + l('M44 36C50 8 62 0 82-2M82-2l-6-26 16-6', '#2B303C', 9) + p('M38 18c12-10 32-10 42-2v16H38z', '#E8453A') + c(96, -18, 9, '#FFF2B8') + g(56, -44, .62, FOLK[1]) + p('M33-49C32-74 78-76 80-50L84-46H33z', '#FFC93C') + l('M56-14L78-24', '#A87148', 10);
export const FLAME = (k) => p(['M0 0C-30 0-34-26-20-44-18-32-10-32-10-44-10-64 4-72 8-88 24-66 34-46 30-24 28-8 18 0 0 0z', 'M0 0C-30 0-36-24-26-40-20-30-14-34-14-50-8-66-2-70-4-90 14-74 34-50 30-26 28-8 18 0 0 0z'][k], '#FF6A1E') + p(['M0 0C-20 0-22-18-12-30-8-22-4-26-2-40 10-30 22-18 18-8 14-2 8 0 0 0z', 'M0 0C-20 0-24-16-16-28-10-22-8-28-8-42 8-32 22-20 18-8 14-2 8 0 0 0z'][k], '#FFC93C') + p('M0 0C-9 0-11-8-6-15 0-10 10-10 8-4 7-1 4 0 0 0z', '#FFF6D0');
// A whole cook as a picture of its own.
export const who = (id, team = 0, i = -1) => `<svg class="cook" viewBox="-62 -118 124 192" aria-hidden="true">${cook(folkOf(id), team, '', i)}</svg>`;
// The game's own mark: a pot with its lid dancing.
export const STEAM = `<svg class="simmerpot" viewBox="-90 -110 180 190" aria-hidden="true"><g class="puffs" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"><path d="M-26-66c-9-10 9-16 0-28"/><path d="M4-72c-9-10 9-16 0-28"/><path d="M34-66c-9-10 9-16 0-28"/></g>${p('M-62-14v46C-62 60-36 70 0 70S62 60 62 32v-46z', '#E8763A')}${p('M30 66C50 60 62 50 62 32v-46H46v44c0 18-6 28-16 36z', '#C4551F')}${p('M-52-8h12v40c0 12 4 20 8 26-12-4-20-12-20-26z', '#FFA76B')}${l('M-66 4h-12M66 4h12', '#8E3A12', 13)}${e(0, -14, 62, 17, '#8E3A12')}${e(0, -12, 54, 12, '#FFC93C')}<g class="lid">${p('M-60-20C-58-46-30-54 0-54S58-46 60-20C40-8-40-8-60-20z', '#F48C4E')}${p('M-50-22C-46-40-24-47-2-48-24-42-34-32-36-18-42-19-47-20-50-22z', '#FFB98A')}${box(-11, -66, 22, 14, 7, '#8E3A12')}</g><g fill="#3A1408"><circle cx="-19" cy="22" r="6.4"/><circle cx="19" cy="22" r="6.4"/></g><circle cx="-17" cy="20" r="2.2" fill="#fff"/><circle cx="21" cy="20" r="2.2" fill="#fff"/>${l('M-9 34q9 9 18 0', '#3A1408', 4.6)}</svg>`;
export { FOOD };
