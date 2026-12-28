// Another seven packed places for Echo, with the same ink and the same rules as differ-places.js: a changing thing gives its id and its name, and measure.mjs finds out where it is.
import { B, C, E, GOODS, INK, P, at, b, c, catty, clip, dk, e, flag, hen, l, limb, lt, many, p, person, potted, row, word } from './differ-ink.js';
import { CRAB, CUP, GIFT, TOYS, any, base, eyes, ink, smile, starP, two, wash } from './differ-places.js';

// Shirts that dots and stripes always show on.
export const WEAR = ['#DE4B3B', '#F2B233', '#2E9C8F', '#3F7FCB', '#8A5BB5', '#EC7FA5', '#6FA83F'];
export const cloud = (x, y, k, a = .85) => at(x, y, k, P('M-44 8Q-50-6-34-8Q-32-24-14-20Q-4-32 12-22Q32-24 32-8Q48-6 42 8Z', '#fff', a));
// Bunting along a string that hangs from x0 to x1.
export const bunting = (o, id, n, x0, x1, y, sag) => l(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}`, INK, 1.2) + many(n, (i) => { const t = (i + .5) / n, ch = o.s(`${id}${i}`, 'A little flag'); return flag(x0 + (x1 - x0) * t, y + 4 * sag * t * (1 - t), two(o, `${id}c${i}`, ch), (t - .5) * -18); });
export const sign = (o, id, name, x, y, w, h, s, words, f = '#FFF6DF', ink2 = '#B4313F') => { const ch = o.s(id, name); return b(x, y, w, h, f, 3) + b(x + 2.5, y + 2.5, w - 5, h - 5, 'none', 2, `stroke="${ink2}" stroke-width=".8"`) + word(x + w / 2, y + h / 2 + s * .36, s, words[ch ? 1 : 0], ink2); };

/* ---------- the palengke ---------- */
const leaf = (d, f = '#4E9A4A') => p(d, f, 'stroke-width=".8"');
export const VEG = [
  (f) => p('M-7-6Q-9-15 0-16Q9-15 7-6Q4 1-3 0Q-7-1-7-6Z', '#7A4A9E') + leaf('M-6-14Q0-22 6-14Q0-11-6-14Z') + P('M-4-11Q-5-6-3-3Q-6-6-4-11Z', '#fff', .5),
  (f) => c(0, -8, 8, '#DE4B3B') + leaf('M-6-14L0-13L6-15L2-11L0-8L-2-11Z') + C(-3, -9, 1.6, '#fff', .6),
  (f) => p('M-5-15H5L1 0H-1Z', '#F28C38') + leaf('M-5-15L-6-23L-1-17L0-25L2-17L6-22L5-15Z') + l('M-3-11h4M-1-6h3', '#B85E1C', .9),
  (f) => c(0, -9, 9, '#9CC95A') + l('M0-1V-17M0-6Q-7-8-6-14M0-6Q7-8 6-14', '#5E8F35', 1.2) + p('M-9-8Q-12-1 0 0Q12-1 9-8Q5-2 0-3Q-5-2-9-8Z', '#7FB548'),
  (f) => e(0, -8, 6.5, 8.500, '#F2B233') + l('M-5-12L4-3M-6-7L1-1M5-12L-4-3M6-7L-1-1', '#B97A1C', .8) + leaf('M-6-15L-8-24L-2-18L0-27L2-18L8-24L6-15Z'),
  (f) => p('M-10-12Q-8 0 6-1Q10-2 9-5Q-1-3-5-13Z', '#F7D548') + p('M-6-14Q-1-4 9-6Q11-8 9-10Q1-9-2-15Z', '#F2C22E') + b(-9, -17, 6, 4, '#7A5A2E', 1),
  (f) => p('M-8-6Q-8-14 1-15Q9-14 8-7Q6 0-1 0Q-7 0-8-6Z', '#F6A83A') + P('M1-14Q8-13 7-7Q6-2 2-1Q5-8 1-14Z', '#DE5B3B', .7) + leaf('M0-15Q4-21 9-18Q5-14 0-15Z'),
  (f) => c(0, -7, 7.500, '#C2487A') + l('M0-14V-20M-1-14Q-6-7-3-1M1-14Q6-7 3-1', '#7E2A50', 1)
];
export const SEA = [
  (f) => p('M-12-7Q-3-16 7-8L13-13V-1L7-6Q-3 2-12-7Z', '#8FB6CF') + P('M-11-7Q-3 0 7-6Q-2-5-11-7Z', '#EAF2F4') + C(-7, -8.4, 1.1, INK) + l('M-3-11v7M1-11v6', '#5F86A5', .9),
  (f) => p('M-12-7Q-3-18 7-8L13-14V0L7-6Q-3 4-12-7Z', '#E87A5B') + P('M-11-7Q-3 1 7-6Q-2-5-11-7Z', '#F9C9A4') + C(-7, -8.4, 1.1, INK) + l('M-3-12v8M1-12v7', '#B5432F', .9),
  (f) => p('M-9-14Q-15-8-9-2L3-4V-12Z', '#F3C9D6') + l('M3-11Q9-14 12-11M3-9H13M3-7Q9-5 13-6M3-5Q8-1 12-2', '#D98AA6', 1.8) + C(0, -10, 1.2, INK) + C(0, -6, 1.2, INK),
  (f) => CRAB('#DE4B3B'),
  (f) => p('M-9-3Q-13-14-2-15Q8-15 8-7L12-3L6-4Q4-10-1-9Q-5-8-4-3Z', '#F5A07A') + l('M-7-10L-3-9M-5-13L-2-10M0-15V-10M5-13L2-9', '#C75B3E', .9) + C(-7, -5, .9, INK) + l('M-8-3Q-13 0-14-6', '#C75B3E', .9),
  (f) => p('M-10-3Q-9-13 0-13Q9-13 10-3Q0 3-10-3Z', '#5E5B8C') + l('M-7-4Q-5-10 0-11Q5-10 7-4', '#A9A6D0', 1.2) + E(0, -2, 6, 1.6, '#F2A03A')
];
const PALENGKE = {
  key: 'palengke', name: 'Palengke', flips: 1, moods: [{ wall: '#4F9E7B', wash: '#FFE09A', floor: '#B9AFA6', roof: '#7A4458' }, { wall: '#4C78A8', wash: '#FFBE7A', floor: '#A79CB0', roof: '#5E3A66' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, lt(m.wall, .12)], [1, m.wall]]) + many(20, (i) => l(`M${i * 31} 30V230`, dk(m.wall, .1), 1.2)) + b(-4, -4, 608, 18, m.roof) + many(25, (i) => B(i * 25, 0, 11, 13, lt(m.roof, .14)));
    g += bunting(o, 'pf', 11, -6, 304, 14, 8) + bunting(o, 'pg', 11, 296, 606, 14, 8);
    // what hangs above the stalls
    g += l('M0 60H600', '#8E5727', 3) + row(o, 'ph', 'Something hanging above a stall', 16, 22, 37, 62, [
      (f) => l('M0 0V5') + p('M-8 6Q-11 22-2 27Q-5 16 0 7Z', '#F7D548') + p('M0 6Q-5 22 3 28Q5 16 4 7Z', '#F2C22E') + p('M4 6Q9 18 10 24Q13 12 8 6Z', '#F7D548') + b(-6, 3, 13, 5, '#7A5A2E', 1),
      (f) => l('M0 0V24', '#C9A66B', 1.6) + [[-4, 7], [4, 9], [-4, 14], [4, 16], [0, 22]].map(([x, y]) => c(x, y, 4.2, '#F6EDE2') + l(`M${x} ${y - 4}v3`, '#9A7BA5', .9)).join(''),
      (f) => l('M0 0V4') + many(3, (i) => c(0, 8 + i * 8, 4.4, '#B5452F') + l(`M-2 ${12 + i * 8}h4`, INK, 1.1)),
      (f) => l('M-5 8Q0-6 5 8', INK, 1.1) + p('M-8 8H8L6 27H-6Z', f) + B(-6, 14, 12, 5, '#FFF6DF')
    ], { pal: ['#DE4B3B', '#F2B233', '#3F7FCB', '#EC7FA5'] });
    // three stalls: a sign, an awning, whoever sells there, and two rows of goods
    const ST = [['ISDA', 'ISAD', '#3F7FCB', 'fish'], ['GULAY', 'GULYA', '#6FA83F', 'veg'], ['PRUTAS', 'PRUTSA', '#DE4B3B', 'fruit']];
    ST.forEach(([w1, w2, f, kind], k) => {
      const x = 8 + k * 198; g += b(x, 98, 188, 134, dk(m.wall, .45), 2) + B(x + 4, 102, 180, 126, '#2C2148', .35);
      g += row(o, `sh${k}_`, 'Something on the shelf behind a stall', 8, x + 14, 23, 144, [GOODS[k % 5], GOODS[(k + 2) % 5], CUP[1], GOODS[(k + 3) % 5]], {}) + b(x + 2, 144, 184, 4, '#C98548', 1);
      const v = S(`ven${k}`, 'Whoever runs the stall'), ap = S(`apr${k}`, 'An apron'); g += person(o, `v${k}`, x + 56 + k * 16, 238, 1.02, { shirt: ['#F2B233', '#EC7FA5', '#2E9C8F'][k], print: v ? 2 : 1, ink: ['#DE4B3B', '#fff', '#FFF6DF'][k], apron: two(o, `apc${k}`, ap, ['#FFF6DF', '#8A5BB5', '#DE4B3B']), hair: [3, 2, 6][k], cap: '#DE4B3B', mouth: k === 1 ? 0 : 1, tache: k === 2, a1: 'M-10-47Q-21-42-20-32', a2: ['M10-47Q21-46 20-58', 'M10-47Q19-40 16-30', 'M10-47Q22-50 19-61'][k] });
      { const sc = S(`scale${k}`, 'The needle of a scale'); g += at(x + 140, 198, 1, `${l('M0-50V-22')}${c(0, -14, 11, '#DCE3E8')}${c(0, -14, 7.500, '#FFF6DF')}${l(sc ? 'M0-14L-5-10' : 'M0-14L4-19', '#DE4B3B', 2)}${l('M-14 12L0-3L14 12')}${p('M-17 11H17Q13 20 0 20T-17 11Z', '#B9C3CC')}${at(0, 13, .8, [SEA[1], VEG[0], VEG[6]][k]('#fff'))}`); }
      g += p(`M${x - 6} 118L${x + 6} 92H${x + 182}L${x + 194} 118Z`, f) + many(4, (i) => P(`M${x + 19 + i * 47} 118L${x + 28 + i * 44} 92.600h21L${x + 42 + i * 47} 118Z`, '#FFF6DF')) + many(8, (i) => { const ch = S(`aw${k}_${i}`, 'The edge of an awning'); return p(`M${x - 6 + i * 25} 118h25q-1 11-12.500 11t-12.500-11Z`, (i % 2 === 0) !== ch ? f : '#FFF6DF'); });
      g += sign(o, `sg${k}`, 'The sign of a stall', x + 54, 82, 80, 18, 12, [w1, w2]);
      const K = kind === 'fish' ? SEA : kind === 'veg' ? [VEG[0], VEG[1], VEG[2], VEG[3], VEG[7]] : [VEG[4], VEG[5], VEG[6], (q) => c(0, -8, 8, '#E9573F') + leaf('M0-16Q4-22 9-19Q5-15 0-16Z') + C(-3, -10, 1.8, '#fff', .6), (q) => c(0, -8, 8, '#8FBF45') + l('M0-16V-20', '#7A5A2E', 1.6) + C(-3, -10, 1.8, '#fff', .6)];
      g += p(`M${x - 2} 228H${x + 190}L${x + 194} 276H${x - 6}Z`, kind === 'fish' ? '#D9ECF2' : '#B5733F') + (kind === 'fish' ? many(30, (i) => C(x + 6 + (i * 43) % 180, 236 + (i * 17) % 36, 2.4, '#fff', .8)) : many(3, (i) => l(`M${x - 4} ${240 + i * 13}H${x + 192}`, '#8E5727', 1.2)));
      g += row(o, `ga${k}_`, `Something on the ${kind === 'fish' ? 'fish' : kind === 'veg' ? 'vegetable' : 'fruit'} stall`, 7, x + 14, 27, 250, K, { s: 1.02, way: kind === 'fish' ? 1 : 0 }) + row(o, `gb${k}_`, `Something on the ${kind === 'fish' ? 'fish' : kind === 'veg' ? 'vegetable' : 'fruit'} stall`, 7, x + 14, 27, 272, K, { s: 1.08, way: kind === 'fish' ? 1 : 0 });
      g += b(x - 6, 275, 200, 26, dk(f, .25), 1) + many(4, (i) => { const n = 20 + o.r(`pr${k}${i}`, 7) * 10, ch = S(`tag${k}_${i}`, 'A price'); return b(x + 6 + i * 47, 279, 34, 17, '#FFF6DF', 2) + word(x + 23 + i * 47, 291.800, 12, String(ch ? n + 5 : n), '#2B4F86'); });
    });
    // the floor, and everybody doing the shopping
    g += B(0, 300, 600, 100, m.floor) + many(6, (i) => l(`M0 ${304 + i * 18}H600`, dk(m.floor, .13), 1)) + many(30, (i) => l(`M${(i * 79) % 600} ${304 + (i % 5) * 18}v18`, dk(m.floor, .13), 1)) + E(420, 382, 50, 6, '#CFE9EE', .5);
    const BAYONG = (f) => p('M-11-20H11L9 0H-9Z', f) + many(3, (i) => l(`M${-10 + i} ${-15 + i * 5}H${10 - i}`, lt(f, .5), 1.3)) + l('M-6-20Q0-32 6-20', dk(f, .3), 2);
    [[40, 392, 1, 1], [116, 372, 6, 0], [196, 390, 2, 1], [300, 378, 4, 0], [384, 392, 5, 1], [470, 374, 0, 0], [556, 392, 3, 0]].forEach(([x, y, h, sk], i) => { const ch = S(`shop${i}`, 'Somebody doing the shopping'), t = o.r(`st${i}`, 3), k = ch ? t : -1, bg = S(`bay${i}`, 'A shopping bag'); g += person(o, `sp${i}`, x, y, 1.02, { shirt: k === 0 ? two(o, `sc${i}`, 1, WEAR) : any(o, `sc${i}`, WEAR), print: k === 1 ? 2 : i % 2, ink: '#FFF6DF', leg: ['#4B5B8C', '#6A5A78', '#7A5A46'][i % 3], skirt: sk ? ['#5E3A66', '#2E7A70', '#C93A63'][i % 3] : '', hair: k === 2 ? (h === 3 ? 0 : 3) : h, gray: h === 4, cap: '#3F7FCB', glasses: i === 3, mouth: i % 3 === 0 ? 1 : 0, a1: 'M-10-47Q-20-38-18-27', a2: i % 2 ? 'M10-47Q19-38 15-28' : 'M10-47Q21-44 19-55', front: at(-20, -6, .95, BAYONG(two(o, `by${i}`, bg, ['#D9A05B', '#6FA83F', '#EC7FA5', '#3F7FCB']))) }); });
    g += row(o, 'sack', 'A sack or a crate', 5, 78, 88, 344, [(f) => p('M-13 0Q-17-20-10-26H10Q17-20 13 0Z', '#E8D3A4') + E(0, -26, 10, 3.6, '#FFFBEF') + p('M-7-16H7V-6H-7Z', f), (f) => b(-15, -17, 30, 17, '#C98548', 1) + l('M-15-11H15M-15-6H15', '#8E5727', 1.4) + [-9, 0, 9].map((x) => c(x, -19, 5, f)).join(''), (f) => p('M-13-14H13L10 0H-10Z', f) + e(0, -14, 13, 4, dk(f, .25)) + [-6, 1, 7].map((x) => C(x, -15, 3.4, '#9CC95A')).join('')], {});
    g += catty(250, 396, .95, any(o, 'pcat', ['#E8893B', '#6B5A70', '#F4E9D2']), S('pcat', 'The cat') ? -1 : 1, 1) + hen(150, 396, 1, '#F4E9D2', S('phen', 'The hen'), 1) + hen(340, 398, .9, '#C9763F', S('phen2', 'The hen'), -1) + row(o, 'drop', 'Something that fell on the floor', 7, 72, 74, 398, [VEG[1], VEG[2], VEG[7], VEG[5]], { s: .8 });
    return ink(g + wash(o));
  }
};

/* ---------- the library ---------- */
export const BOOK = [
  (f) => b(-5.5, -27, 11, 27, f, .8) + B(-4.900, -22, 9.8, 2.4, '#FFF6DF') + B(-4.900, -7, 9.8, 2.4, '#FFF6DF'),
  (f) => b(-5.5, -23, 11, 23, f, .8) + C(0, -14, 3, '#F2D27A') + B(-4.9, -4, 9.800, 1.8, dk(f, .35)),
  (f) => b(-5.5, -29, 11, 29, f, .8) + B(-3, -24, 6, 11, '#FFF6DF') + l('M-1.500-21v5M1.500-21v5', dk(f, .3), .8),
  (f) => b(-5.5, -25, 11, 25, f, .8) + many(4, (i) => B(-4.9, -21 + i * 5, 9.800, 2.2, dk(f, .3))),
  (f) => `<g transform="rotate(-9)">${b(-5, -26, 10, 26, f, .8)}${B(-4.4, -20, 8.800, 6, '#F2D27A')}</g>`
];
export const TOMES = ['#B4413A', '#D99A2E', '#2E7F78', '#3B6DAE', '#7C529F', '#D87A9C', '#5F8F3C', '#E9DDC2'];
const LIBRARY = {
  key: 'books', name: 'Library', flips: 1, moods: [{ wall: '#31506B', wash: '#FFCF86', floor: '#9A6650', sky: [[0, '#1F2A5E'], [1, '#6F6BB5']], glow: '#FFF1C4' }, { wall: '#7B3F4C', wash: '#FFE0A0', floor: '#A87554', sky: [[0, '#6EC2E8'], [1, '#F9E7B8']], glow: '#FFFBEA' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, m.wall], [1, m.wall]]) + many(40, (i) => P('M0-6Q4 0 0 6Q-4 0 0-6Z', lt(m.wall, .14)).replace('<path', `<path transform="translate(${(i % 10) * 62 + (Math.floor(i / 10) % 2) * 31} ${40 + Math.floor(i / 10) * 60})"`)) + b(-4, -4, 608, 14, '#5E3A2E') + B(0, 10, 600, 3, '#D9A05B');
    // two walls of books, five shelves each
    [[8, 14, 'l'], [398, 14, 'r']].forEach(([x, n, k]) => { g += b(x, 18, 194, 254, '#7A4630', 2) + B(x + 6, 24, 182, 244, '#43241F') + p(`M${x - 4} 20H${x + 198}L${x + 190} 10H${x + 4}Z`, '#8E5727'); [66, 114, 162, 210, 258].forEach((y, r) => { g += row(o, `bk${k}${r}_`, 'A book on the shelves', n, x + 14, 12.800, y, BOOK, { pal: TOMES, s: 1.02 }) + b(x + 3, y, 188, 6, '#B5733F', 1) + B(x + 6, y + 6, 182, 3, '#1F1012', .4); }); });
    // the tall window in the middle
    g += clip(`${o.id}lw`, '<path d="M224 196V84Q224 26 300 26T376 84V196Z"/>', `${B(220, 20, 160, 180, m.sky[0][1])}${B(220, 110, 160, 90, m.sky[1][1], .7)}${C(342, 66, 15, m.glow)}${many(14, (i) => C(228 + (i * 41) % 144, 36 + (i * 23) % 80, 1.1, '#fff', .9))}${many(6, (i) => { const ch = S(`tw${i}`, 'A window across the road'), on = o.r(`tl${i}`, 2) === 1; return b(222 + i * 27, 140 + (i * 13) % 18, 24, 70, ['#4B3B6E', '#5E4A80', '#3F3B66'][i % 3]) + b(229 + i * 27, 152 + (i * 13) % 18, 10, 12, on !== ch ? '#FFE39A' : '#2A2148', 1); })}`) + p('M224 196V84Q224 26 300 26T376 84V196Z', 'none', 'stroke="#D9A05B" stroke-width="5"') + l('M300 28V194M226 84H374M226 138H374', '#D9A05B', 3) + b(214, 194, 172, 8, '#8E5727', 1);
    g += row(o, 'sill', 'Something on the window sill', 7, 230, 23.500, 194, [(f) => at(0, 0, .62, potted(0, 0, 1, f, '#5F9A4A', '#EC7FA5')), (f) => l('M0 0V-4') + c(0, -13, 8.500, '#5FA8CF') + P('M-6-17Q0-21 3-15Q-1-10-6-11ZM2-9Q7-11 6-7Q2-5 2-9Z', '#6FA83F') + l('M-6-4H6', '#8E5727', 3), (f) => GOODS[4](f), (f) => b(-7, -7, 14, 7, f, 1) + b(-6, -13, 12, 6, lt(f, .35), 1) + b(-7, -18, 14, 5, dk(f, .2), 1)], {});
    // lamps, the clock and the sign
    g += [244, 300, 356].map((x, i) => { const ch = S(`lp${i}`, 'A lamp'); return l(`M${x} 10V${18 + (i % 2) * 6}`, INK, 1.4) + at(x, 18 + (i % 2) * 6, 1, p('M-12 12Q-10 0 0 0T12 12Z', two(o, `lc${i}`, ch, ['#2E9C8F', '#DE4B3B', '#F2B233'])) + C(0, 13, 3.6, '#FFF1B8')); }).join('');
    g += sign(o, 'quiet', 'The sign', 252, 210, 96, 20, 12, ['QUIET', 'QUITE'], '#FFF6DF', '#2B4F86');
    // the floor and the long table with readers
    g += B(0, 272, 600, 128, m.floor) + many(10, (i) => l(`M0 ${280 + i * 12.500}H600`, dk(m.floor, .15), 1)) + many(26, (i) => l(`M${(i * 71) % 600} ${280 + (i % 8) * 12.500}v12.500`, dk(m.floor, .15), 1)) + e(300, 362, 270, 34, two(o, 'lr', S('lrug', 'The rug'), ['#8C3B52', '#2E6F73', '#5E4A80'])) + e(300, 362, 250, 28, 'none', 'stroke="#F2D27A" stroke-width="1.800" stroke-dasharray="6 5"');
    [[168, 1, '#EC7FA5'], [222, 4, '#6FA83F'], [276, 2, '#F2B233'], [330, 0, '#3F7FCB'], [384, 5, '#8A5BB5'], [436, 3, '#DE4B3B']].forEach(([x, h, f], i) => { const ch = S(`rd${i}`, 'Somebody reading'), gl = o.r(`rg${i}`, 2) === 1, t = o.r(`rt${i}`, 2); g += person(o, `r${i}`, x, 312 + (h === 5 ? 6 : 0), 1, { shirt: f, print: ch && t ? (i % 2 ? 2 : 0) : (i % 2 ? 1 : 3), ink: '#FFF6DF', hair: h, gray: h === 4, cap: '#2E9C8F', glasses: ch && !t ? !gl : gl, mouth: i % 3 === 2 ? 2 : 0, a1: 'M-10-47Q-19-38-9-30', a2: 'M10-47Q19-38 9-30', front: at(0, -23, 1, p('M-14-11Q-7-14 0-10Q7-14 14-11V3Q7 0 0 4Q-7 0-14 3Z', two(o, `rb${i}`, S(`rbk${i}`, 'An open book'), TOMES)) + l('M0-10V4', '#fff', 1.4)) }); });
    g += b(136, 298, 334, 12, '#B5733F', 2) + B(140, 310, 326, 5, '#5E2F22') + b(150, 314, 10, 44, '#8E5727') + b(446, 314, 10, 44, '#8E5727') + row(o, 'tb', 'Something on the table', 12, 150, 27.500, 298, [(f) => b(-9, -5, 18, 5, f, 1) + b(-8, -9.500, 16, 4.500, lt(f, .35), 1), CUP[0], (f) => p('M-8-12L-5-21H5L8-12Z', f) + l('M0-12V-1M-6-.6H6', '#B97A1C', 2), (f) => p('M-4 0L-5-9H5L4 0Z', f) + l('M-2-9L-4-18M1-9L1-20M3-9L6-17', '#8E5727', 1.6)], { s: .98 });
    // the ladder, the librarian's trolley, the armchair, the piles
    g += l('M212 272L186 40M236 272L208 40', '#D9A05B', 4) + many(9, (i) => l(`M${209 - i * 2.8} ${250 - i * 25}h23`, '#D9A05B', 3)) + person(o, 'cl', 206, 160, .92, { shirt: '#2E9C8F', print: S('climb', 'Whoever is on the ladder') ? 2 : 0, leg: '#5E3A66', hair: 5, glasses: 1, a1: 'M-9-47Q-19-52-20-60', a2: 'M9-47Q18-44 14-34' });
    g += b(24, 330, 92, 6, '#8E5727', 1) + b(24, 358, 92, 6, '#8E5727', 1) + l('M26 310V372M114 310V372', '#5E3A2E', 3.4) + row(o, 'tr', 'A book on the trolley', 7, 35, 12.200, 330, BOOK, { pal: TOMES, s: .95 }) + row(o, 'ts', 'A book on the trolley', 7, 35, 12.200, 358, BOOK, { pal: TOMES, s: .86 }) + c(32, 376, 6, '#4B3B52') + c(108, 376, 6, '#4B3B52') + C(32, 376, 2, '#fff') + C(108, 376, 2, '#fff');
    g += person(o, 'lib', 140, 386, 1, { shirt: '#8A5BB5', print: S('lib', 'The librarian’s blouse') ? 1 : 3, skirt: '#3B2F52', gray: 1, hair: 2, glasses: 1, a1: 'M-10-47Q-20-42-24-40', a2: 'M10-47Q14-50 4-55' });
    { const f = two(o, 'ach', S('chair', 'The armchair'), ['#DE4B3B', '#2E9C8F', '#D99A2E']); g += at(524, 384, 1.06, `${E(0, 1, 38, 5, '#4A2346', .28)}${p('M-28-10Q-32-62 0-62T28-10Z', f)}${person(o, 'gp', 0, -2, .92, { sit: 1, shirt: '#F4E9D2', print: 1, ink: '#3B6DAE', gray: 1, hair: 4, tache: 1, glasses: !S('gpg', 'Grandpa’s glasses'), a1: 'M-10-47Q-18-38-6-32', a2: 'M10-47Q18-38 8-32', front: p('M-13-42Q-6-45 0-41Q6-45 13-42V-28Q6-31 0-27Q-6-31-13-28Z', '#B4413A') })}${p('M-38-30Q-40-38-32-38T-24-30V0H-36ZM38-30Q40-38 32-38T24-30V0H36Z', lt(f, .12))}`); }
    g += row(o, 'fp', 'A pile of books on the floor', 9, 178, 36, 396, [(f) => many(3, (i) => b(-12 + (i % 2) * 2, -6 - i * 6, 22, 6, i === 1 ? lt(f, .4) : i ? dk(f, .2) : f, 1)), (f) => many(5, (i) => b(-11 + (i * 3) % 5, -5 - i * 5, 20, 5, i % 2 ? f : lt(f, .4), 1)), (f) => p('M-14-3Q-7-12 0-6Q7-12 14-3L0 1Z', '#FFF6DF') + p('M-15-1Q-7-6 0 0Q7-6 15-1L15 1H-15Z', f)], { pal: TOMES, dy: (i) => (i % 2) * -9 }) + catty(394, 372, 1, any(o, 'lcat', ['#6B5A70', '#E8893B', '#F4E9D2']), S('lcat', 'The cat') ? -1 : 1, 0);
    return ink(g + wash(o));
  }
};

/* ---------- the bakery ---------- */
export const BAKE = [
  (f) => p('M-10-2Q-11-13 0-14Q11-13 10-2Q0 2-10-2Z', '#E9B45E') + l('M-6-4Q-7-10 0-10.500T6-5Q3-2-1-4Q-2-7 2-7', '#B9772A', 1.3) + B(-5, -13, 3, 1.6, '#fff', .8) + B(2, -12, 3, 1.6, '#fff', .8),
  (f) => c(0, -9, 9, f) + c(0, -9, 3.2, '#FFF6DF') + [[-5, -13], [3, -15], [6, -8], [-6, -6], [1, -3]].map(([x, y], i) => B(x - 1, y - .6, 2.4, 1.2, ['#fff', '#F2D27A', '#2E9C8F'][i % 3])).join(''),
  (f) => p('M-7-9H7L5 0H-5Z', '#C98548') + l('M-3-8L-2-1M0-8V-1M3-8L2-1', '#8E5727', .9) + p('M-8-9Q-8-15-3-15Q-1-20 3-16Q9-15 8-9Z', f) + c(1, -19, 2, '#DE4B3B', 'stroke-width=".8"'),
  (f) => p('M-13 0Q-16-9-8-14Q0-18 8-14Q16-9 13 0Q9 1 7-4Q0-9-7-4Q-9 1-13 0Z', '#E3A04A') + l('M-3.500-15.500L-3-7M3.500-15.500L3-7M-9-13L-6.500-5M9-13L6.500-5M-13.500-7L-9-3M13.500-7L9-3', '#A8652A', 1.3),
  (f) => p('M-12 0V-9Q-14-16-6-16H6Q14-16 12-9V0Z', '#D48E3E') + l('M-6-14L-4-8M0-15L2-8M6-14L8-8', '#8E5727', 1.4),
  (f) => c(0, -9, 9, '#C98A4B') + [[-4, -12], [3, -13], [5, -7], [-1, -7], [-5, -5], [1, -3]].map(([x, y]) => C(x, y, 1.5, '#5E2F22')).join(''),
  (f) => p('M-8-2V-6H8V-2Q8 0 6 0H-6Q-8 0-8-2Z', f) + B(-8, -9, 16, 3, '#FFF6DF') + p('M-8-9Q-8-16 0-16T8-9Z', f),
  (f) => p('M-11 0V-9L11-13V0Z', '#FFF1CF') + B(-10.500, -6, 21, 2, f) + p('M-11-9L11-13L9-16L-9-12Z', f) + c(5, -17, 2.4, '#DE4B3B', 'stroke-width=".8"')
];
export const LAYERS = [(f) => b(-15, -4, 30, 3, '#DCE3E8', 1) + b(-12, -17, 24, 13, f, 1.5) + p('M-12-17H12V-13q-3 4-6 0q-3 4-6 0q-3 4-6 0q-3 4-6 0Z', '#FFF6DF') + b(-8, -27, 16, 10, lt(f, .35), 1.5) + c(0, -30, 3, '#DE4B3B'), (f) => b(-15, -4, 30, 3, '#DCE3E8', 1) + p('M-13-4Q-13-22 0-22T13-4Z', f) + many(3, (i) => C(-7 + i * 7, -12 - (i % 2) * 5, 2, '#FFF6DF')) + c(0, -24, 2.6, '#F2B233'), (f) => b(-15, -4, 30, 3, '#DCE3E8', 1) + b(-12, -20, 24, 16, '#6B3A2E', 1.5) + p('M-12-20H12V-14q-2 5-4 0q-2 6-5 1q-2 5-5 0q-3 6-5 0q-2 3-3-1Z', f) + many(3, (i) => b(-7 + i * 6, -28, 2, 8, '#FFF6DF', 0, 'stroke-width=".6"') + C(-6 + i * 6, -30, 1.7, '#F2B233'))];
const BAKERY = {
  key: 'bake', name: 'Bakery', flips: 1, moods: [{ wall: '#E9A3B1', wash: '#FFE6A8', floor: ['#FFF3DF', '#C97A8A'], low: '#B65C78' }, { wall: '#8FC6BD', wash: '#FFD48A', floor: ['#FFF3DF', '#4F9E98'], low: '#3F8A86' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, m.wall], [1, lt(m.wall, .15)]]) + many(24, (i) => B(i * 26, 0, 12, 240, lt(m.wall, .22))) + b(-4, -4, 608, 13, m.low);
    g += bunting(o, 'bf', 20, -6, 606, 9, 9);
    // the wall of bread, the menu, the oven
    [[12, 'a'], [404, 'b']].forEach(([x, k]) => { g += b(x, 44, 184, 146, '#A9673F', 3) + B(x + 6, 50, 172, 134, '#5E2F22'); [84, 120, 156, 184].forEach((y, r) => { g += row(o, `br${k}${r}_`, 'Something on the bakery shelves', 7, x + 18, 24.800, y, [BAKE[0], BAKE[3], BAKE[4], BAKE[1], BAKE[2], BAKE[5]], { per: 1, s: 1.04 }) + b(x + 3, y, 178, 5, '#D9A05B', 1); }); });
    g += b(208, 44, 88, 92, '#3B3A4E', 3) + b(208, 44, 88, 92, 'none', 3, 'stroke="#D9A05B" stroke-width="4"') + word(252, 64, 12, S('menu', 'The top line of the menu') ? 'TODAE' : 'TODAY', '#FFF6DF') + many(4, (i) => { const n = 15 + o.r(`mn${i}`, 8) * 5, ch = S(`price${i}`, 'A price on the menu'); return at(224, 83 + i * 14, .56, BAKE[[4, 1, 2, 5][i]](['#EC7FA5', '#EC7FA5', '#F2B233', '#fff'][i])) + l(`M236 ${79 + i * 14}h22`, '#A9A6C0', 1.4) + word(278, 83.500 + i * 14, 11, String(ch ? n + 3 : n), '#F2D27A'); });
    { const fi = S('oven', 'The fire in the oven'); g += b(304, 44, 92, 146, '#B4553F', 3) + many(18, (i) => l(`M${309 + (i % 3) * 25 + (Math.floor(i / 3) % 2) * 12} ${56 + Math.floor(i / 3) * 24}h16`, '#8C3A2E', 1.3)) + p('M318 172V122Q318 94 350 94T382 122V172Z', '#3A1C22') + (fi ? E(350, 166, 26, 6, '#8C3A2E') : p('M328 170Q326 150 336 142Q336 152 342 148Q344 130 354 124Q352 140 360 142Q366 146 364 134Q376 150 372 170Z', '#F28C38') + P('M338 170Q338 156 348 148Q350 158 356 154Q364 160 362 170Z', '#FFD95C')) + b(312, 170, 76, 7, '#D9A05B', 1) + sign(o, 'hot', 'The sign on the oven', 322, 62, 56, 18, 11, ['MAINIT', 'MAINTI']); }
    g += row(o, 'hook', 'Something hanging in the bakery', 4, 220, 21.500, 142, [(f) => l('M0 0V14', '#8E5727', 2.4) + p('M-7 14H7Q8 30 0 30T-7 14Z', f), (f) => l('M0 0V10', INK, 1.6) + c(0, 20, 9.500, f) + c(0, 20, 5.500, dk(f, .3)), (f) => l('M0 0V16', '#8E5727', 3) + p('M-6 16H6L4 34H-4Z', '#DCE3E8'), (f) => l('M-4 0V6M4 0V6', INK, 1.2) + p('M-9 5H9L11 32H-11Z', f) + many(3, (i) => B(-7 + i * 5.500, 6, 2.2, 25, '#FFF6DF', .8))], {});
    // the people behind the counter
    [[70, 3, 0], [168, 2, 1], [262, 0, 1], [352, 4, 0], [450, 1, 1], [540, 5, 1]].forEach(([x, h, mo], i) => { const ch = S(`bak${i}`, 'Somebody behind the counter'), t = o.r(`bt${i}`, 3), toque = p('M-10-68V-76Q-18-80-12-88Q-6-94 0-89Q6-94 12-88Q18-80 10-76V-68Q0-65-10-68Z', '#fff') + l('M-10-73Q0-70 10-73', '#C9C3D0', 1); g += person(o, `bp${i}`, x, 268, 1.02, { shirt: any(o, `bs${i}`, WEAR), print: 1, ink: '#FFF6DF', apron: ch && t < 2 ? ['#EC7FA5', '#F2B233'][t] : '#FFF6DF', hair: h, gray: h === 4, cap: '#DE4B3B', tache: i === 3, mouth: mo, a1: 'M-10-47Q-19-38-14-30', a2: i % 2 ? 'M10-47Q21-46 18-58' : 'M10-47Q19-38 14-30', front: (ch && t === 2) !== (i % 2 === 0) ? toque : '' }); });
    // cakes on the counter, and the glass case with three rows
    g += b(-4, 226, 608, 9, '#D9A05B', 1) + row(o, 'ck', 'A cake on the counter', 6, 22, 98, 228, LAYERS, { s: 1.05 }) + row(o, 'cs', 'Something on the counter', 5, 118, 98, 226, [GOODS[4], CUP[1], (f) => b(-13, -20, 26, 18, f, 2) + b(-8, -28, 16, 9, '#FFF6DF', 1) + many(6, (i) => B(-9 + (i % 3) * 7, -16 + (i > 2 ? 6 : 0), 4.4, 3.8, '#FFF6DF'))], {});
    g += B(0, 234, 600, 92, '#F9E9CF') + B(0, 234, 600, 92, '#BFE3E8', .35); [262, 291, 320].forEach((y, r) => { g += row(o, `cs${'xyz'[r]}`, 'Something in the glass case', 22, 16, 27, y, r === 1 ? [BAKE[2], BAKE[1], BAKE[6], BAKE[7]] : r ? [BAKE[0], BAKE[7], BAKE[5], BAKE[3]] : [BAKE[1], BAKE[6], BAKE[2], BAKE[5]], { per: r === 1 ? 1 : 2, s: 1.02 }) + b(-4, y, 608, 4, '#D9A05B'); });
    g += many(5, (i) => P(`M${20 + i * 124} 325L${62 + i * 124} 235H${76 + i * 124}L${34 + i * 124} 325Z`, '#fff', .22)) + b(-4, 324, 608, 8, m.low, 1);
    // the checkered floor, and the queue in front
    g += B(0, 332, 600, 68, m.floor[0]) + many(60, (i) => { const r = Math.floor(i / 20); return (i + r) % 2 ? '' : P(`M${(i % 20) * 34 - 30 - r * 8} ${332 + r * 23}h34l-8 23h-34Z`, m.floor[1], .75); });
    [[36, 1, 1], [128, 0, 0], [226, 6, 0], [322, 5, 1], [418, 4, 0], [508, 2, 1]].forEach(([x, h, sk], i) => { const ch = S(`cu${i}`, 'Somebody in the queue'), t = o.r(`ct${i}`, 2), hb = S(`hb${i}`, 'What somebody is holding'); g += person(o, `cq${i}`, x, 396, .98, { shirt: ch && t ? two(o, `cc${i}`, 1, WEAR) : any(o, `cc${i}`, WEAR), print: ch && !t ? 0 : 1 + i % 3, ink: '#FFF6DF', leg: '#4B5B8C', skirt: sk ? '#5E3A66' : '', hair: h, gray: h === 4, cap: '#2E9C8F', glasses: i % 3 === 1, mouth: i % 2, a1: 'M-10-47Q-18-38-6-32', a2: 'M10-47Q18-38 6-32', front: at(0, -26, .9, hb ? BAKE[4]('#fff') : [GIFT[0], GIFT[2], BAKE[2]][i % 3](['#EC7FA5', '#3F7FCB', '#F2B233'][i % 3])) }); });
    g += row(o, 'st', 'Something on the floor', 6, 82, 94, 396, [(f) => b(-12, -20, 24, 4, f, 2) + l('M-8-16L-11 0M8-16L11 0M-9-7H9', '#8E5727', 2.4), (f) => potted(0, 0, 1, f, '#5F9A4A', '#EC7FA5'), (f) => p('M-11 0Q-14-20-8-24H8Q14-20 11 0Z', '#F4E3BC') + p('M-6-15H6V-5H-6Z', f) + l('M-6-24Q0-20 6-24', '#B97A1C', 1.6)], { s: 1.05 });
    return ink(g + wash(o));
  }
};

/* ---------- the liga: a basketball final on the covered court ---------- */
// Somebody in the stands, from the waist up. The bench in front hides the rest.
const FANS = [
  (f, i) => limb('M-7-13L-12-27', '#B57349', 3.4) + limb('M7-13L12-27', '#C98A5E', 3.4) + p('M-8 0V-13Q0-19 8-13V0Z', f) + c(0, -21, 6.4, '#C98A5E') + p('M-6.500-21Q-6-30 0-30T6.500-21Q0-26-6.500-21Z', INK) + eyes(0, -20.500, 2.3, .8) + E(0, -17.3, 1.8, 1.4, '#8C2430'),
  (f, i) => p('M-8 0V-13Q0-19 8-13V0Z', f) + B(-7.4, -10, 14.800, 3, '#FFF6DF') + c(0, -21, 6.4, '#A9673F') + p('M-7-22Q-7-31 0-31T7-22Z', dk(f, .2)) + p('M5-24Q12-24 12-21.500L5-22Z', dk(f, .35)) + eyes(0, -20, 2.3, .8) + smile(0, -18, 2),
  (f, i) => p('M-8-20Q-10-31 0-31T8-20L9-8H-9Z', INK) + p('M-8 0V-12Q0-18 8-12V0Z', f) + C(-3, -7, 1.4, '#fff') + C(3, -5, 1.4, '#fff') + c(0, -21, 6, '#DBA173') + p('M-6-22Q-2-28 6-23Q4-30 0-30T-6-22Z', INK) + eyes(0, -20.500, 2.3, .8) + smile(0, -18, 2),
  (f, i) => p('M-8 0V-13Q0-19 8-13V0Z', '#FFF6DF') + c(0, -21, 6.4, '#B57349') + p('M-6.500-21Q-6-30 0-30T6.500-21Q0-26-6.500-21Z', '#D9D3DA') + eyes(0, -20.500, 2.3, .8) + b(-11, -15, 22, 12, f, 1) + l('M-7-11H7M-7-7H3', '#fff', 1.6),
  (f, i) => p('M-8 0V-13Q0-19 8-13V0Z', f) + c(0, -21, 6.4, '#C98A5E') + p('M-6.500-21Q-6-30 0-30T6.500-21Q0-26-6.500-21Z', '#3E2622') + eyes(0, -20.500, 2.3, .8) + E(0, -17.5, 1.5, 1.3, '#8C2430') + many(5, (k) => l(`M-9-14L${-15 + k * 3} ${-26 - (k % 2) * 3}`, k % 2 ? '#fff' : dk(f, .2), 2.2)) + C(-9, -14, 2.4, '#B57349')
];
const player = (o, i, x, y, s, f, n, way, q, name) => { const ch = o.s(`pl${i}`, name), t = o.r(`plt${i}`, 2); return person(o, `pl${i}`, x, y, s, Object.assign({ shirt: f, leg: ch && t ? '#FFF6DF' : SKINS[i % 4], shoe: '#FFF6DF', hair: [0, 4, 0, 3, 0, 1][i % 6], cap: '#FFF6DF' }, q, { front: `${p('M-12-30H12L13-14H1L0-19L-1-14H-13Z', dk(f, .12))}${ch && !t ? P('M-12-27H12L12.500-19H3L0-20L-3-19H-12.500Z', '#FFF6DF') : ''}${word(0, -35, 12, String(n), '#fff')}${q.front || ''}` }), way); };
const SKINS = ['#C98A5E', '#A9673F', '#DBA173', '#B57349'];
const hoop = (x, y, way, net) => at(x, y, 1, `${b(-34, -40, 9, 230, '#5B6A8C', 2)}${l('M-26-6H0', '#5B6A8C', 7)}${b(-4, -36, 8, 48, '#FFF6DF', 1)}${b(-2, -14, 5, 18, 'none', 0, 'stroke="#DE4B3B" stroke-width="2"')}${l('M4 4H32', '#DE4B3B', 4)}${net ? l('M8 5L11 26M16 5L16 26M24 5L21 26M31 5L26 26M9 12L30 12M10 19H27', '#fff', 1.4) : l('M8 5L13 26M16 5L18 26M24 5L20 26M31 5L25 26M8 6L26 25M31 6L13 25', '#fff', 1.4)}`, way);
const LIGA = {
  key: 'liga', name: 'The big game', moods: [{ wall: '#36507E', wash: '#FFD890', court: '#D98E4A', line: '#FFF6DF', key2: '#B4413A' }, { wall: '#5E3F70', wash: '#FFC27A', court: '#C77F55', line: '#FFF6DF', key2: '#2E7F78' }],
  draw(o) {
    const { s: S, m } = o, RED = '#DE4B3B', BLUE = '#3F7FCB'; let g = base(o, [[0, dk(m.wall, .3)], [1, m.wall]]);
    g += many(7, (i) => l(`M${i * 100} 0L${i * 100 + 50} 26L${i * 100 + 100} 0`, lt(m.wall, .22), 2.4)) + l('M0 27H600', lt(m.wall, .3), 3);
    g += row(o, 'fl', 'A floodlight', 7, 45, 85, 26, [(f) => b(-15, 0, 30, 9, '#4B3B52', 2) + many(3, (i) => C(-9 + i * 9, 7, 3.4, '#FFF1B8')), (f) => p('M-12 12Q-10 0 0 0T12 12Z', '#DCE3E8') + E(0, 12, 9, 3, '#FFF1B8'), (f) => b(-9, 0, 18, 13, f, 2) + C(0, 7, 4.6, '#FFF1B8')], {});
    // pennants of the teams, and the scoreboard
    g += row(o, 'bn', 'A banner', 10, 28, 29.500, 46, [(f) => p('M-11 0H11V24L0 32L-11 24Z', f) + p(starP(6.4), '#FFF6DF').replace('<path', '<path transform="translate(0 13)"'), (f) => p('M-11 0H11V30L0 22L-11 30Z', f) + B(-10.4, 6, 20.800, 5, '#FFF6DF'), (f) => p('M-11 0H11L0 34Z', f) + C(0, 10, 4.6, '#FFF6DF')], { skip: [] }) + row(o, 'bo', 'A banner', 5, 454, 30, 46, [(f) => p('M-11 0H11V24L0 32L-11 24Z', f) + p(starP(6.4), '#FFF6DF').replace('<path', '<path transform="translate(0 13)"'), (f) => p('M-11 0H11V30L0 22L-11 30Z', f) + B(-10.4, 6, 20.800, 5, '#FFF6DF'), (f) => p('M-11 0H11L0 34Z', f) + C(0, 10, 4.6, '#FFF6DF')], {});
    { const a = 60 + o.r('sa', 30), z = 60 + o.r('sz', 30); g += b(322, 36, 112, 48, '#2A2440', 4) + b(327, 41, 102, 38, 'none', 2, 'stroke="#F2B233" stroke-width="1.400"') + word(350, 52, 8, 'PULA', '#F58A7A') + word(406, 52, 8, 'ASUL', '#8FBFF2') + word(350, 72, 19, S('sca', 'The score') ? a + 1 : a, '#FFE39A') + word(406, 72, 19, S('scz', 'The score') ? z + 3 : z, '#FFE39A') + word(378, 70, 10, S('qtr', 'The quarter on the scoreboard') ? 'Q3' : 'Q4', '#fff'); }
    // the stands: four rows of people
    [126, 160, 194].forEach((y, r) => { g += b(-4, y - 6, 608, 40, dk(m.wall, .1 + r * .04)) + row(o, `cr${'abc'[r]}`, 'Somebody in the crowd', 23, 14 + (r % 2) * 6, 25.800, y + 4, FANS, { s: 1.04 }) + b(-4, y + 2, 608, 7, ['#D9A05B', '#C98548', '#B5733F'][r], 1); });
    // the boards along the court
    g += b(-4, 203, 608, 24, '#FFF6DF') + many(5, (i) => { const w = [['MERIENDA', 'MERINEDA'], ['ALING NENA', 'ALING NINA'], ['HALO-HALO', 'HALA-HALA'], ['PANADERYA', 'PANADERIA'], ['TRICYCLE CO', 'TRICYCLO CO']][i]; return b(i * 121 - 2, 205, 118, 20, ['#F2B233', '#2E9C8F', '#EC7FA5', '#8A5BB5', '#6FA83F'][i], 2) + word(57 + i * 121, 219.500, 12.5, w[S(`ad${i}`, 'A sign along the court') ? 1 : 0], i ? '#fff' : '#7E3140'); });
    // the court
    g += B(0, 227, 600, 173, m.court) + many(16, (i) => l(`M0 ${236 + i * 11}H600`, dk(m.court, .09), 1)) + p('M-4 262H92L116 352H-4Z', m.key2, 'opacity=".85"') + p('M604 262H508L484 352H604Z', m.key2, 'opacity=".85"') + l('M-4 240H604M-4 392H604M300 240V392M92 262H0M92 262L116 352H0M508 262H600M508 262L484 352H600', m.line, 2.6) + e(300, 312, 62, 34, 'none', `stroke="${m.line}" stroke-width="2.600"`) + e(300, 312, 24, 13, two(o, 'cc', S('spot', 'The middle of the court'), ['#DE4B3B', '#3F7FCB', '#F2B233']), `style="stroke:${m.line}" stroke-width="2"`);
    g += hoop(34, 164, 1, S('net0', 'The net')) + hoop(566, 164, -1, S('net1', 'The net'));
    // the bench on the far side: a drum, bottles, bags
    g += row(o, 'sd', 'Something beside the court', 13, 116, 30.500, 244, [(f) => p('M-4 0V-10L-2-13V-16H2V-13L4-10V0Z', f) + B(-3.4, -8, 6.800, 3.4, '#fff'), (f) => b(-10, -9, 20, 9, f, 4) + l('M-5-9Q0-16 5-9', INK, 1.8), TOYS.drum, (f) => c(0, -8, 8, '#E8743B') + l('M-8-8H8M0-16V0M-5.500-14Q-1-8-5.500-2M5.500-14Q1-8 5.500-2', INK, 1), (f) => p('M-8 0L-5-13H5L8 0Z', f) + l('M-6-9H6M-7-4H7', '#fff', 1.6)], { s: .96 });
    // ten players, the referee and the ball
    const A = [['M-9-47Q-20-56-18-68', 'M9-47Q20-56 18-68'], ['M-10-47Q-22-44-26-52', 'M10-47Q22-44 26-36'], ['M-10-47Q-20-40-18-28', 'M10-47Q18-58 14-70']];
    [[86, 306, .92, RED, 7], [150, 350, 1, BLUE, 3], [206, 296, .9, RED, 4], [246, 362, 1.04, BLUE, 8], [342, 296, .9, BLUE, 1], [392, 356, 1.02, RED, 9], [440, 302, .92, BLUE, 5], [506, 352, 1, RED, 2]].forEach(([x, y, s, f, n], i) => { const [a1, a2] = A[(i * 2 + (i > 3 ? 1 : 0)) % 3]; g += player(o, i, x, y, s, f, n, 1, { a1, a2, mouth: i % 3 }, 'A player'); });
    { const w = S('ball', 'The ball'); g += at(w ? 330 : 296, w ? 252 : 262, 1.1, c(0, 0, 9, '#E8743B') + l('M-9 0H9M0-9V9M-6-6.500Q-1 0-6 6.500M6-6.500Q1 0 6 6.500', INK, 1.1)); }
    g += person(o, 'ref', 312, 352, .98, { shirt: '#FFF6DF', print: 1, ink: S('ref', 'The referee’s stripes') ? '#DE4B3B' : '#2A2440', leg: '#2A2440', hair: 0, a1: 'M-10-47Q-19-38-16-28', a2: 'M10-47Q16-56 4-54', front: C(4, -54, 2.4, '#F2B233') });
    // in front: the mascot, cheerleaders, the drummer, cameras
    { const f = two(o, 'mas', S('mascot', 'The mascot'), ['#F2B233', '#8A5BB5', '#6FA83F']); g += at(56, 396, 1.16, `${E(0, 1, 24, 4, '#4A2346', .28)}${p('M-16-2Q-22-34 0-38Q22-34 16-2Z', f)}${E(0, -16, 10, 12, lt(f, .5))}${p('M-18-60L-20-76L-8-68ZM18-60L20-76L8-68Z', f)}${c(0, -52, 19, f)}${c(-7, -56, 4.6, '#fff')}${c(7, -56, 4.6, '#fff')}${C(-6, -55, 2, INK)}${C(8, -55, 2, INK)}${E(0, -44, 8, 6, lt(f, .5))}${p('M-3-48H3L0-44Z', '#5E3A66')}${limb('M-15-28Q-28-34-28-48', f, 7)}${limb('M15-28Q28-28 30-20', f, 7)}`); }
    [[178, 5], [300, 1], [446, 2]].forEach(([x, h], i) => { const ch = S(`ch${i}`, 'A pompom'), f = two(o, `pc${i}`, ch, ['#F2B233', '#EC7FA5', '#2E9C8F']), pom = (a, d) => at(a, d, 1, many(9, (k) => l(`M0 0L${(Math.cos(k * .7) * 10).toFixed(1)} ${(Math.sin(k * .7) * 10).toFixed(1)}`, k % 2 ? f : dk(f, .2), 3.4))); g += person(o, `cg${i}`, x, 397, .84, { shirt: '#FFF6DF', print: 1, ink: '#DE4B3B', skirt: S(`cs${i}`, 'A cheerleader’s skirt') ? BLUE : RED, hair: h, mouth: 1, a1: 'M-10-47Q-20-56-19-68', a2: i % 2 ? 'M10-47Q22-46 26-36' : 'M10-47Q20-56 19-68', front: pom(-19, -70) + (i % 2 ? pom(27, -34) : pom(19, -70)) }); });
    g += row(o, 'fr', 'Something in front', 5, 112, 126, 397, [TOYS.drum, (f) => b(-10, -14, 20, 13, '#4B3B52', 2) + c(0, -7.500, 5, '#8FBFE0') + b(-4, -18, 8, 4, '#4B3B52', 1) + C(7, -11, 1.4, f), (f) => b(-13, -13, 26, 13, f, 2) + b(-14, -16, 28, 5, '#FFF6DF', 2), (f) => p('M-10-4L8-13V5L-10-1Z', f) + b(-14, -7, 5, 7, '#FFF6DF', 1) + e(8, -4, 3, 9, lt(f, .4))], { s: 1.15 });
    return ink(g + wash(o));
  }
};

/* ---------- the airport ---------- */
export const BAGS = [
  (f) => b(-9, -24, 18, 23, f, 3) + l('M-4-24V-31H4V-24', INK, 1.8) + l('M-4-20V-5M0-20V-5M4-20V-5', dk(f, .3), 1.2) + C(-6, -.5, 1.8, INK) + C(6, -.5, 1.8, INK),
  (f) => p('M-9 0V-15Q-9-25 0-25T9-15V0Z', f) + b(-6, -11, 12, 9, lt(f, .35), 2) + l('M-3-25Q0-31 3-25', INK, 1.6) + l('M-6-17H6', dk(f, .3), 1.4),
  (f) => b(-14, -14, 28, 14, f, 6) + l('M-7-14Q0-24 7-14', INK, 1.8) + B(-9, -13.500, 3, 13, lt(f, .5)) + B(6, -13.500, 3, 13, lt(f, .5)),
  (f) => b(-13, -20, 26, 20, '#D9A05B', 1) + B(-2, -19.500, 4, 19, '#C9BFA0') + B(-12.500, -12, 25, 3.4, f) + l('M7-17v3M10-17v3', '#7A4630', 1.2),
  (f) => p('M-3-33H3V-20Q9-19 7-13Q12-7 6-1Q0 2-6-1Q-12-7-7-13Q-9-19-3-20Z', f) + c(0, -9, 2.8, INK) + l('M0-32V-3', '#fff', .9)
];
const plane = (o, i, x, y, s, way) => { const t = o.s(`tail${i}`, 'The tail of a plane'), st = o.s(`pst${i}`, 'The stripe on a plane'), f = two(o, `pc${i}`, t, ['#DE4B3B', '#F2B233', '#2E9C8F', '#8A5BB5']); return at(x, y, s, `${p('M-62-12L-80-44H-64L-42-18Z', f)}${p('M-66-8Q-60-22-40-22H42Q66-22 72-8Q66 4 44 4H-34Q-58 4-66-8Z', '#FFFBF2')}${st ? P('M-64-5Q0-10 71-6Q66 3 44 3.400H-34Q-56 3-64-5Z', '#3F7FCB') : P('M-65-6H71Q70-4 68-2H-61Z', f)}${many(9, (k) => C(-38 + k * 10, -12, 2.6, '#3F4E86'))}${p('M54-19Q64-17 68-11H54Z', '#5B6E9E')}${p('M-10-2H18L-12 26H-24Z', '#DCE3E8')}${b(-10, 8, 16, 8, f, 4)}${p('M-60-12H-44L-58 2H-68Z', '#DCE3E8')}`, way); };
const AIRPORT = {
  key: 'fly', name: 'Airport', flips: 1, moods: [{ sky: [[0, '#58B4E4'], [.6, '#E6F4EC']], wall: '#3F7E92', wash: '#FFE6A0', floor: '#C9D3D6', tar: '#8A8FA6' }, { sky: [[0, '#4A3F8C'], [.35, '#E07A8E'], [.6, '#FFD08A']], wall: '#6A5490', wash: '#FFB87A', floor: '#C4B5C6', tar: '#6B6488' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, m.sky) + cloud(70, 74, .8) + cloud(300, 58, .9) + cloud(520, 84, .7);
    // outside: far planes, the tower, two big planes and the little cars
    g += row(o, 'far', 'Something in the sky', 8, 40, 74, 78, [(f) => p('M-14 0Q-8-5 6-4L13-1Q8 3-8 3Z', '#FFFBF2') + p('M-14 0L-18-8H-13L-8-2Z', f) + p('M-3 0H4L-5 9H-9Z', f), (f) => p('M-8-3Q-8-15 0-15T8-3Q5 2 0 2T-8-3Z', f) + P('M-3-14Q-5-4-2 1.500H2Q5-4 3-14Z', '#FFF6DF') + b(-3, 5, 6, 5, '#B5733F', 1) + l('M-4 1L-3 5M4 1L3 5', INK, .9), (f) => e(0, -4, 8, 5, f) + p('M7-4L15-9V1Z', lt(f, .35)) + l('M-12-12H12M0-12V-9M-6 3H6', INK, 1.5)], { dy: (i) => [0, 22, 16, 30, 8, 24, -6, 16][i] });
    { const f = two(o, 'twr', S('tower', 'The control tower'), ['#F2B233', '#DE4B3B', '#2E9C8F']); g += b(288, 100, 22, 72, '#F4E9D2') + p('M272 78H326L318 100H280Z', '#5B6E9E') + P('M280 81L286 97H292L288 81ZM306 81L304 97H310L316 81Z', '#CFE9EE') + b(268, 72, 62, 7, f, 2)  + many(3, (i) => b(294, 108 + i * 18, 10, 9, S(`tww${i}`, 'A window of the tower') ? '#4B3B6E' : '#FFE39A', 1)); }
    g += B(0, 160, 600, 62, m.tar) + many(12, (i) => B(i * 52 + 8, 208, 26, 3, '#fff', .8)) + plane(o, 0, 128, 178, 1.12, 1) + plane(o, 1, 458, 176, 1.1, -1);
    g += row(o, 'car', 'Something on the runway', 9, 34, 66, 216, [(f) => b(-13, -11, 18, 8, f, 1) + p('M5-3V-13H11L14-8V-3Z', lt(f, .3)) + c(-8, -3, 3, '#4B3B52') + c(8, -3, 3, '#4B3B52'), (f) => p('M-6 0L-2-14H2L6 0Z', f) + B(-3.500, -8, 7, 3, '#fff'), (f) => l('M-12-2L10-15', '#5B6A8C', 3) + b(-14, -6, 18, 5, f, 1) + c(-9, -1, 2.6, '#4B3B52') + c(1, -1, 2.6, '#4B3B52')], {});
    g += row(o, 'rl', 'A runway light', 18, 14, 33.700, 200, [(f) => p('M-5 0Q-5-9 0-9T5 0Z', f) + b(-7, -1.500, 14, 3.500, '#4B3B52', 1), (f) => b(-1.500, -7, 3, 8, '#4B3B52', .5) + c(0, -8, 4.600, f), (f) => b(-5, -9, 10, 9, f, 1) + B(-4.400, -5.500, 8.800, 2, '#fff')], { pal: WEAR });
    // the frame of the big window, and what hangs from the ceiling
    g += b(-4, -4, 608, 46, m.wall) + b(-4, 220, 608, 10, m.wall) + [148, 398].map((x) => b(x, 40, 7, 182, m.wall)).join('');
    { const D = [['MANILA', 'MANLIA'], ['CEBU', 'CEBO'], ['DAVAO', 'DAVOA'], ['TOKYO', 'TOYKO'], ['PARIS', 'PARSI'], ['ROMA', 'ROME']]; g += b(138, 3, 324, 56, '#2A2440', 4) + many(6, (i) => { const x = 146 + Math.floor(i / 3) * 160, y = 19 + (i % 3) * 16.500, ch = S(`dep${i}`, 'A line on the departures board'), h = 6 + o.r(`dh${i}`, 14), t2 = S(`tm${i}`, 'A time on the departures board'); return word(x + 32, y, 13, D[i][ch ? 1 : 0], '#FFE39A') + word(x + 96, y, 13, `${h}:${(o.r(`tq${i}`, 2) === 1) !== t2 ? '40' : '15'}`, '#fff') + C(x + 134, y - 4.500, 5, (o.r(`gl${i}`, 2) === 1) !== S(`gt${i}`, 'A light on the departures board') ? '#DE4B3B' : '#6FD08A'); }); }
    g += row(o, 'fg', 'A flag', 4, 15, 31, 8, [(f) => l('M-9-4V22', INK, 1.4) + b(-9, -2, 21, 14, f, .5) + B(-8.400, 3, 20, 4, '#FFF6DF'), (f) => l('M-9-4V22', INK, 1.4) + b(-9, -2, 21, 14, '#FFF6DF', .5) + C(1.500, 5, 4.4, f), (f) => l('M-9-4V22', INK, 1.4) + b(-9, -2, 21, 14, f, .5) + P('M-8.400-1.400L2 5L-8.400 11.400Z', '#FFF6DF')], { pal: WEAR, s: 1.1 }) + row(o, 'fh', 'A flag', 4, 480, 31, 8, [(f) => l('M-9-4V22', INK, 1.4) + b(-9, -2, 21, 14, f, .5) + B(-8.400, 3, 20, 4, '#FFF6DF'), (f) => l('M-9-4V22', INK, 1.4) + b(-9, -2, 21, 14, '#FFF6DF', .5) + C(1.500, 5, 4.4, f), (f) => l('M-9-4V22', INK, 1.4) + b(-9, -2, 21, 14, f, .5) + P('M-8.400-1.400L2 5L-8.400 11.400Z', '#FFF6DF')], { pal: WEAR, s: 1.1 });
    // inside: the floor, the check-in desks, the queue
    g += B(0, 230, 600, 170, m.floor) + many(8, (i) => l(`M0 ${250 + i * 20}H600`, dk(m.floor, .08), 1)) + many(14, (i) => l(`M${i * 60 - 60} 400L${i * 46} 230`, dk(m.floor, .08), 1));
    [[60, 2], [156, 0], [252, 1]].forEach(([x, h], i) => { const ch = S(`crew${i}`, 'Somebody at check-in'), t = o.r(`cwt${i}`, 2); g += person(o, `cw${i}`, x, 290, .98, { shirt: ch && t ? '#DE4B3B' : '#2B4F86', hair: h, print: 0, mouth: i % 2, a1: 'M-10-47Q-18-38-10-30', a2: 'M10-47Q18-38 10-30', front: p(ch && !t ? 'M-4-49H4L7-31L0-26L-7-31Z' : 'M-7-50Q0-44 7-50L3-40L0-44L-3-40Z', '#F2B233') }) + b(x - 40, 266, 80, 34, ['#2E9C8F', '#F2B233', '#DE4B3B'][i], 2) + b(x - 44, 262, 88, 7, '#FFF6DF', 2) + word(x, 290, 17, `${S(`desk${i}`, 'The number of a desk') ? i + 5 : i + 1}`, '#fff') + b(x + 20, 246, 18, 15, '#4B3B52', 1.5) + B(x + 22, 248, 14, 10, '#8FD8E0'); });
    g += b(318, 240, 88, 60, '#4B3B52', 3) + b(326, 250, 72, 50, '#2A2440') + b(314, 236, 96, 16, '#F2B233', 2) + word(362, 248, 11, S('scan', 'The sign over the scanner') ? 'SACN' : 'SCAN', '#4B3B52');
    // people at the windows and with their luggage
    [[438, 4], [480, 1], [524, 6], [568, 5]].forEach(([x, h], i) => { const ch = S(`wt${i}`, 'Somebody waiting'), t = o.r(`wtt${i}`, 2); g += person(o, `wt${i}`, x, 300, .96, { shirt: ch && t ? two(o, `wc${i}`, 1, WEAR) : any(o, `wc${i}`, WEAR), print: ch && !t ? 0 : 1 + (i % 2), ink: '#fff', leg: '#4B5B8C', skirt: i % 2 ? '#5E3A66' : '', hair: h, gray: h === 4, cap: '#DE4B3B', mouth: i % 2, a1: 'M-10-47Q-19-38-15-28', a2: i % 2 ? 'M10-47Q20-52 17-62' : 'M10-47Q19-38 15-28' }); });
    // the belt with everybody's bags
    g += b(-4, 326, 608, 20, '#4B3B52', 3) + many(20, (i) => l(`M${i * 31} 328l-8 16`, '#6E5C78', 2)) + b(-4, 344, 608, 10, '#8A8FA6', 1) + row(o, 'bl', 'A bag on the belt', 17, 20, 35, 338, BAGS, { s: 1.02 });
    [[40, 1, 1], [128, 0, 0], [214, 2, 1], [306, 3, 0], [392, 6, 0], [478, 5, 1], [560, 4, 0]].forEach(([x, h, sk], i) => { const ch = S(`go${i}`, 'Somebody with luggage'), t = o.r(`got${i}`, 3); g += person(o, `go${i}`, x, 394, .9, { shirt: ch && t === 0 ? two(o, `gc${i}`, 1, WEAR) : any(o, `gc${i}`, WEAR), print: ch && t === 1 ? 2 : i % 2, ink: '#FFF6DF', leg: ['#4B5B8C', '#6A5A78', '#7A5A46'][i % 3], skirt: sk ? '#C93A63' : '', hair: ch && t === 2 ? (h === 3 ? 0 : 3) : h, gray: h === 4, cap: '#2E9C8F', glasses: i % 3 === 0, a1: 'M-10-47Q-19-38-16-28', a2: i % 2 ? 'M10-47Q22-42 26-32' : 'M10-47Q21-46 18-58' }); });
    g += row(o, 'lug', 'Somebody’s luggage', 6, 80, 87, 396, BAGS, { s: .98 });
    return ink(g + wash(o));
  }
};

/* ---------- the witch's kitchen ---------- */
export const FLASK = [
  (f) => c(0, -9, 9, '#DDEFF0') + P('M-8.400-10H8.400A8.500 8.500 0 0 1-8.400-10Z', f) + b(-3, -23, 6, 7, '#DDEFF0', 1) + b(-4, -26, 8, 4, '#B5733F', 1) + C(-4, -11, 1.6, '#fff', .8),
  (f) => p('M-3-24H3V-15L10-1Q10 0 8 0H-8Q-10 0-10-1L-3-15Z', '#DDEFF0') + P('M-6-9H6L9.400-1Q9 0 8-.5H-8Q-9 0-9.400-1Z', f) + b(-4, -27, 8, 4, '#B5733F', 1) + C(-1, -5, 1.4, '#fff', .8),
  (f) => b(-5, -24, 10, 24, '#DDEFF0', 3) + B(-4.400, -16, 8.800, 15.400, f, 1, 2) + b(-5, -28, 10, 5, '#B5733F', 1) + B(-3, -21, 1.8, 16, '#fff', .7),
  (f) => p('M0 0C-16-10-10-22 0-15C10-22 16-10 0 0Z', f) + b(-3, -23, 6, 6, '#DDEFF0', 1) + b(-4, -26, 8, 4, '#B5733F', 1) + C(-5, -12, 1.8, '#fff', .8),
  (f) => b(-9, -20, 18, 20, '#DDEFF0', 3) + B(-8.400, -12, 16.800, 11.400, lt(f, .3)) + c(-3, -7, 3.6, '#fff') + c(4, -6, 3.6, '#fff') + C(-2.400, -7, 1.6, INK) + C(4.600, -6, 1.6, INK) + b(-8, -24, 16, 5, f, 1.5)
];
const shroom = (f) => p('M-4 0Q-3-7-4-11H4Q3-7 4 0Z', '#FFF1DC') + p('M-10-9Q-9-20 0-20T10-9Q0-5-10-9Z', f) + C(-4, -13, 1.8, '#fff') + C(3, -15, 1.8, '#fff') + C(6, -11, 1.3, '#fff');
const pumpkin = (f, i) => e(-6, -8, 6.500, 8, f) + e(6, -8, 6.500, 8, f) + e(0, -8, 6.500, 9, lt(f, .12)) + b(-1.500, -21, 4, 5, '#5F8F3C', 1);
const jack = (f, i) => pumpkin(f, i) + p('M-6-9L-3-14L0-9ZM1-9L4-14L7-9Z', '#4A1F2E', N0) + p('M-7-6H7L4-2L2-4L0-2L-2-4L-4-2Z', '#4A1F2E', N0);
const N0 = 'stroke-width=".6"';
const frog = (f) => p('M-11 0Q-13-8-6-9Q-8-15 0-15T6-9Q13-8 11 0Z', f) + c(-5, -15, 3.4, f) + c(5, -15, 3.4, f) + C(-5, -15.500, 1.6, '#fff') + C(5, -15.500, 1.6, '#fff') + C(-5, -15.500, .9, INK) + C(5, -15.500, .9, INK) + smile(0, -9, 4) + E(0, -3, 5, 3, lt(f, .5));
const owl = (f) => p('M-8 0Q-11-20-7-23L-4-20H4L7-23Q11-20 8 0Z', f) + E(0, -6, 5, 5.500, lt(f, .5)) + c(-3.500, -15, 3.4, '#fff') + c(3.500, -15, 3.4, '#fff') + C(-3.5, -15, 1.6, INK) + C(3.500, -15, 1.6, INK) + p('M-1.500-12.500H1.500L0-10Z', '#F2B233', N0);
const bat = (f) => p('M0-6Q-6-16-16-12Q-15-6-18 0Q-13-3-9 0Q-6-3 0 3Q6-3 9 0Q13-3 18 0Q15-6 16-12Q6-16 0-6Z', f) + p('M-5-6L-5-12L-1-9H1L5-12V-6Q0 1-5-6Z', dk(f, .2)) + C(-2, -6, 1, '#FFE39A') + C(2, -6, 1, '#FFE39A');
const POTION = {
  key: 'potion', name: 'Witch’s kitchen', flips: 1, moods: [{ wall: '#4A3D78', wash: '#B8F28A', floor: '#5E4A70', brew: '#7FD94A', sky: '#1E1B4A' }, { wall: '#2F5D66', wash: '#FFB4E0', floor: '#4B5570', brew: '#E86BC0', sky: '#241A48' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, dk(m.wall, .2)], [1, m.wall]]) + many(70, (i) => { const r = Math.floor(i / 10); return b((i % 10) * 64 + (r % 2) * 32 - 30, 14 + r * 34, 56, 28, lt(m.wall, .05 + ((i * 7) % 5) * .025), 5, 'stroke-width=".5"'); }) + b(-4, -4, 608, 14, '#43241F') + b(-4, 34, 608, 7, '#6B4030');
    g += row(o, 'hb', 'Something hanging from the beam', 17, 18, 35.500, 38, [
      (f) => l('M0 0V6') + p('M-6 6L-8 27L-3 22L0 29L3 22L8 27L6 6Z', '#6FA83F') + b(-5, 4, 10, 4, f, 1),
      (f) => l('M0 0V5') + [[-4, 10], [4, 11], [-3, 18], [4, 20], [0, 26]].map(([x, y]) => c(x, y, 4, f)).join(''),
      (f) => l('M0 0V4') + at(0, 30, 1, FLASK[0](f)),
      (f) => l('M0 0V8', '#fff', 1) + e(0, 15, 6, 7, '#3A2540') + l('M-5 11L-11 6M-5 15L-12 16M-5 19L-10 25M5 11L11 6M5 15L12 16M5 19L10 25', INK, 1.5) + C(-2, 16, 1.4, '#FFE39A') + C(2, 16, 1.4, '#FFE39A'),
      (f) => l('M0 0V6') + p('M-8 7Q-10 24 0 26T8 7Z', '#8A93A8') + l('M-8 7Q0 11 8 7', INK, 1.4) + B(-5, 12, 3, 9, '#fff', .4)
    ], { pal: ['#DE4B3B', '#F2B233', '#8A5BB5', '#EC7FA5', '#5FC2B5'] });
    // shelves of potions either side of the round window
    [[14, 'a'], [402, 'b']].forEach(([x, k]) => { g += b(x, 78, 184, 168, '#5E3A2E', 3) + B(x + 6, 84, 172, 156, '#2A1624'); [116, 154, 192, 232].forEach((y, r) => { g += row(o, `po${k}${r}_`, 'A bottle on the shelves', 8, x + 17, 21.500, y, FLASK, { pal: ['#7FD94A', '#E86BC0', '#F2B233', '#5FC2E8', '#DE4B3B', '#9A6BE0'], s: 1.02 }) + b(x + 3, y, 178, 5, '#A9673F', 1); }); });
    g += clip(`${o.id}rw`, '<circle cx="300" cy="124" r="54"/>', `${B(244, 68, 112, 112, m.sky)}${C(322, 108, 24, '#FFF1C4')}${C(314, 102, 4, '#E9D49A')}${C(328, 116, 5, '#E9D49A')}${many(16, (i) => C(248 + (i * 37) % 104, 74 + (i * 29) % 70, 1.2, '#fff'))}${P('M240 180V158L262 138L276 156L292 134L316 160L336 146L360 168V180Z', '#3A2F66')}`) + c(300, 124, 54, 'none', 'stroke="#A9673F" stroke-width="8"') + c(300, 124, 58, 'none') + l('M300 72V176M248 124H352', '#A9673F', 3.4);
    { const w = S('fly', 'The witch in the window'); g += w ? at(284, 104, .72, bat('#5E3A66')) : at(284, 106, .5, l('M-34 6H34', '#C98548', 4) + p('M-34 6L-50-2V14Z', '#E9C06B') + p('M-10 6Q-10-18 4-18T14 6Z', '#3A2540') + c(4, -24, 7, '#C98A5E') + p('M-6-28H14L6-50Z', '#3A2540')); }
    g += row(o, 'ba', 'A bat', 5, 218, 42, 200, [bat], { pal: ['#8A5BB5', '#5E3A66', '#C93A63'], dy: (i) => (i % 2) * -8, s: .95 });
    // the long table: books, candles, frogs, owls
    g += B(0, 262, 600, 138, m.floor) + many(34, (i) => e((i * 67) % 620, 276 + (i * 23) % 122, 26, 8, lt(m.floor, .05 + (i % 3) * .04), 'stroke-width=".5"'));
    [[70, 2, '#5E3A66'], [540, 1, '#2E6F63']].forEach(([x, h, f], i) => { const hc = S(`wh${i}`, 'The band on a witch’s hat'), dr = S(`wd${i}`, 'A witch’s dress'); g += person(o, `wi${i}`, x, 304, 1.12, { shirt: f, print: dr ? 2 : 0, ink: '#F2B233', skirt: f, hair: h, gray: i === 0, mouth: 1, glasses: i === 0, a1: 'M-10-47Q-20-52-22-62', a2: 'M10-47Q20-44 24-50', front: p('M-20-66Q0-60 20-66Q14-71 11-72L4-100L10-104Q-4-108-6-94L-11-72Q-14-71-20-66Z', '#3A2540') + P('M-11-72Q0-68 11-72L9-78Q0-75-9.500-78Z', two(o, `wb${i}`, hc, ['#F2B233', '#DE4B3B', '#7FD94A'])) }); });
    g += b(8, 272, 184, 10, '#8E5727', 2) + b(18, 282, 10, 34, '#5E3A2E') + b(172, 282, 10, 34, '#5E3A2E') + b(408, 272, 184, 10, '#8E5727', 2) + b(418, 282, 10, 34, '#5E3A2E') + b(572, 282, 10, 34, '#5E3A2E');
    const TB = [(f) => b(-2.500, -14, 5, 12, '#FFF6DF', 1) + e(0, -1.500, 7, 2.2, f) + p('M0-23Q4-18 0-14.500Q-4-18 0-23Z', '#FFD35C'), frog, owl, shroom, (f) => b(-11, -6, 22, 6, f, 1) + b(-10, -12, 20, 6, lt(f, .3), 1) + b(-11, -17, 22, 5, dk(f, .25), 1), FLASK[1]];
    g += row(o, 'ta', 'Something on the table', 8, 20, 23.200, 272, TB, { s: 1.04 }) + row(o, 'tc', 'Something on the table', 8, 418, 23.200, 272, TB, { s: 1.04 });
    // the cauldron
    { const f = m.brew; g += E(300, 366, 92, 9, '#1E1230', .4) + p('M236 360L252 338L262 362L284 336L300 364L318 336L338 362L350 338L364 360Z', '#F28C38') + P('M262 362L282 346L300 362L320 346L338 362Z', '#FFD95C') + p('M222 268Q208 352 262 356H338Q392 352 378 268Z', '#3A3448') + P('M352 268Q360 330 322 352H338Q392 352 378 268Z', '#1E1A2C', .6) + e(300, 266, 82, 18, '#4B4460') + e(300, 265, 70, 13, f) + E(276, 262, 18, 4, lt(f, .45)) + l('M214 284Q196 288 204 306M386 284Q404 288 396 306', '#4B4460', 5) + (S('face', 'The face on the cauldron') ? '' : p('M272 304L284 296L286 310ZM328 304L316 296L314 310Z', f) + p('M276 324Q300 342 324 324Q300 330 276 324Z', f)); }
    g += row(o, 'bu', 'A bubble over the cauldron', 9, 246, 13.500, 252, [(f) => c(0, 0, 7.500, lt(m.brew, .3)) + C(-2.400, -2.400, 2, '#fff', .9), (f) => p(starP(8), '#FFE39A'), (f) => c(0, 0, 4.400, lt(m.brew, .5)) + C(-1.400, -1.400, 1.2, '#fff')], { dy: (i) => [0, -14, -4, -24, -10, -30, -6, -18, 0][i] });
    // brooms, cats, pumpkins and toadstools
    g += [[204, -8], [396, -6]].map(([x, a], i) => { const ch = S(`bro${i}`, 'A broom'); return `<g transform="translate(${x} 352) rotate(${a})">${l('M0-74V-20', '#C98548', 4)}${p('M-9 0L-5-24H5L9 0Q0 4-9 0Z', '#E9C06B')}${l('M-4-2L-2-18M0-1V-18M4-2L2-18', '#A97C33', 1)}${b(-7, -30, 14, 9, two(o, `brc${i}`, ch, ['#DE4B3B', '#8A5BB5', '#2E9C8F']), 1)}</g>`; }).join('');
    g += row(o, 'pk', 'A pumpkin', 9, 22, 69.500, 352, [pumpkin, jack], { pal: ['#F28C38', '#E8743B', '#F2B233'], s: 1.12, dy: (i) => (i % 2) * -8, skip: [3, 4, 5] }) + catty(114, 386, 1.2, '#3A3050', S('bcat', 'The black cat') ? -1 : 1, 1) + catty(482, 386, 1.15, any(o, 'wcat', ['#F4E9D2', '#E8893B']), S('wcat', 'The cat') ? 1 : -1, 1);
    g += row(o, 'ts', 'Something on the floor', 12, 24, 50, 397, [shroom, frog, (f) => l('M-7-3L7-9', '#FFF6DF', 4) + [[-8, -5], [-6, -1], [6, -11], [8, -7]].map(([x, y]) => C(x, y, 2.600, '#FFF6DF')).join('') + c(0, -13, 3, f), (f) => b(-10, -5, 20, 5, f, 1) + p('M-12-5Q-6-13 0-8Q6-13 12-5Z', '#FFF6DF')], { s: 1.05, pal: ['#DE4B3B', '#6FA83F', '#EC7FA5', '#F2B233', '#5FC2B5'], dy: (i) => (i % 3) * -5 });
    return ink(g + wash(o));
  }
};

/* ---------- the warehouse ---------- */
export const BOXES = [
  (f) => b(-14, -20, 28, 20, '#D9A566', 1) + B(-2.500, -19.500, 5, 19, '#EBCB9A') + b(-11, -9, 9, 7, '#FFF6DF', .5, 'stroke-width=".6"') + C(8, -14, 2.8, f),
  (f) => b(-14, -20, 28, 20, '#C98F52', 1) + P('M-8-4V-11H-11L-6-17L-1-11H-4V-4ZM4-4V-11H1L6-17L11-11H8V-4Z', f),
  (f) => b(-14, -20, 28, 20, f, 1) + b(-9, -15, 18, 10, '#FFF6DF', 1, 'stroke-width=".7"') + l('M-6-12H6M-6-8H2', dk(f, .2), 1.4),
  (f) => b(-14, -20, 28, 20, '#D9A566', 1) + B(-13.500, -13, 27, 5, f) + l('M-10-17h6M-10-4h9', '#8E5727', 1.3),
  (f) => b(-14, -9.500, 28, 9.5, '#C98F52', 1) + b(-14, -20, 28, 10, '#D9A566', 1) + B(-3, -19.500, 6, 9, f) + B(-3, -9, 6, 8.500, f),
  (f) => p('M-13 0V-17Q0-23 13-17V0Q0 4-13 0Z', f) + e(0, -17, 13, 4, lt(f, .3)) + l('M-13-6Q0-2 13-6M-13-11Q0-7 13-11', dk(f, .3), 1.4)
];
const forklift = (o, x, y, s, way) => { const f = two(o, 'fk', o.s('fork', 'The forklift'), ['#F2B233', '#DE4B3B', '#2E9C8F']); return at(x, y, s, `${E(6, 2, 62, 6, '#3A3448', .3)}${l('M44-86V-2M52-86V-2', '#4B4460', 4)}${l('M50-4H92', '#4B4460', 5)}${p('M-46-12V-40Q-46-48-36-48H-8L0-28H40V-12Z', f)}${l('M-34-46L-28-88H16L30-28', '#4B4460', 4)}${b(-34, -92, 54, 7, '#4B4460', 2)}${person(o, 'drv', -6, -14, .86, { sit: 1, shirt: '#F28C38', print: 1, ink: '#FFE39A', leg: '#3F4E86', hair: 3, cap: o.s('drvh', 'The driver’s hat') ? '#FFFFFF' : '#3F7FCB', a2: 'M10-47Q18-42 24-36' })}${l('M22-28L18-42', INK, 3)}${c(-28, -8, 12, '#3A3448')}${c(-28, -8, 5, '#DCE3E8')}${c(26, -8, 12, '#3A3448')}${c(26, -8, 5, '#DCE3E8')}${b(50, -10, 42, 5, '#8E5727', 1)}${at(64, -10, .92, BOXES[1]('#DE4B3B'))}${at(64, -28.400, .8, BOXES[2](two(o, 'fkb', o.s('fkbox', 'The top box on the forklift'), ['#3F7FCB', '#EC7FA5', '#6FA83F'])))}`, way); };
const WAREHOUSE = {
  key: 'ware', name: 'Warehouse', flips: 1, moods: [{ wall: '#7FA3AE', wash: '#FFEBB0', floor: '#B8B3AE', steel: '#2F5C9E', beam: '#F28C38' }, { wall: '#8E88A8', wash: '#FFCF94', floor: '#A8A0AC', steel: '#2E7F78', beam: '#F2B233' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, dk(m.wall, .25)], [1, m.wall]]) + many(30, (i) => l(`M${i * 21} 24V290`, dk(m.wall, .08), 1.4)) + many(6, (i) => l(`M${i * 120 - 10} 0L${i * 120 + 50} 22L${i * 120 + 110} 0`, lt(m.wall, .3), 2.6)) + b(-4, 20, 608, 6, dk(m.wall, .4));
    g += row(o, 'wl', 'A lamp', 9, 34, 66.500, 26, [(f) => l('M0 0V5') + p('M-12 16Q-10 5 0 5T12 16Z', f) + E(0, 16, 7, 2.4, '#FFF6C8'), (f) => l('M-8 0V6M8 0V6') + b(-15, 6, 30, 7, '#E9EEF0', 2) + B(-12, 10, 24, 3, '#FFF6C8'), (f) => l('M0 0V4') + b(-8, 4, 16, 13, f, 3) + C(0, 11, 4, '#FFF6C8')], {});
    // the racks: three bays, four levels
    [[6, 'a'], [204, 'b'], [402, 'c']].forEach(([x, k], j) => {
      g += B(x + 4, 54, 184, 208, dk(m.wall, .55), .75);
      [92, 138, 184, 230].forEach((y, r) => { g += row(o, `rk${k}${r}_`, 'A box on the racks', 6, x + 22, 30, y, BOXES, { per: 1 + ((r + j) % 2), s: 1.06, pal: ['#DE4B3B', '#F2B233', '#2E9C8F', '#3F7FCB', '#8A5BB5', '#EC7FA5', '#6FA83F'] }) + b(x, y, 194, 7, m.beam, 1) + many(4, (i) => { const ch = S(`lb${k}${r}_${i}`, 'A label on the racks'); return b(x + 13 + i * 49, y - .500, 18, 8.500, two(o, `lt${k}${r}${i}`, ch, ['#FFF6DF', '#F7D548', '#8FD0E8', '#F2A0B8']), 1, 'stroke-width=".7"'); }); });
      g += [x, x + 188].map((q) => b(q, 48, 7, 224, m.steel, 1) + many(10, (i) => C(q + 3.500, 58 + i * 21, 1.3, '#fff', .7))).join('');
      const L = 'ABC'[j]; g += b(x + 72, 40, 52, 20, '#FFF6DF', 3) + word(x + 98, 55, 14, `${L}-${S(`bay${j}`, 'The number of a rack') ? 7 : 1 + j}`, m.steel);
    });
    // the floor with its yellow lines
    g += B(0, 262, 600, 138, m.floor) + many(7, (i) => l(`M0 ${274 + i * 20}H600`, dk(m.floor, .07), 1)) + p('M-4 300H604V306H-4Z', '#F2C22E', 'stroke="none"') + many(26, (i) => P(`M${i * 24 - 6} 300h9l-5 6h-9Z`, '#3A3448', .75));
    g += row(o, 'gr', 'A box on the ground', 13, 26, 46, 294, BOXES, { s: 1.12, pal: ['#DE4B3B', '#F2B233', '#2E9C8F', '#3F7FCB', '#8A5BB5', '#EC7FA5'] }) + row(o, 'gs', 'A box on top', 8, 60, 71, 271, BOXES, { s: .84, gone: 0 });
    // the belt
    g += b(196, 330, 408, 12, '#4B4460', 5) + many(20, (i) => c(206 + i * 20.500, 336, 4, '#8A93A8')) + [216, 330, 444, 566].map((x) => l(`M${x} 342V368M${x + 14} 342V368`, '#4B4460', 4)).join('') + row(o, 'be', 'A box on the belt', 11, 218, 37, 330, BOXES, { s: 1.04 });
    // the crew
    [[214, 384, 3, '#F28C38'], [282, 392, 2, '#2E9C8F'], [352, 384, 3, '#F28C38'], [424, 392, 1, '#8A5BB5'], [494, 386, 0, '#F28C38'], [566, 392, 4, '#3F7FCB']].forEach(([x, y, h, f], i) => { const ch = S(`cr${i}`, 'Somebody at work'), t = o.r(`crt${i}`, 3), cap = ['#FFE39A', '#DE4B3B', '#3F7FCB'][i % 3], hold = S(`hd${i}`, 'What somebody is carrying'); g += person(o, `cr${i}`, x, y, .96, { shirt: f, print: ch && t === 0 ? 2 : 1, ink: ch && t === 1 ? '#2A2440' : '#FFE39A', leg: '#3F4E86', hair: ch && t === 2 ? (h === 3 ? 0 : 3) : h, gray: h === 4, cap, glasses: i === 4, mouth: i % 3 === 1 ? 1 : 0, a1: 'M-10-47Q-19-38-10-30', a2: 'M10-47Q19-38 10-30', front: at(0, -22, .82, hold ? BOXES[5]('#6FA83F') : BOXES[i % 4](['#DE4B3B', '#2E9C8F', '#3F7FCB', '#EC7FA5'][i % 4])) }); });
    g += forklift(o, 72, 388, 1.02, 1);
    g += row(o, 'cn', 'Something on the floor', 8, 178, 58, 398, [(f) => p('M-4-18H4L8-2H-8Z', '#F28C38') + B(-6, -10, 12, 4, '#fff') + b(-11, -3, 22, 3.600, '#D9702A', 1), (f) => b(-9, -11, 18, 11, f, 2) + l('M-4-11V-15H4V-11', INK, 1.8) + B(-8.400, -7, 16.800, 2, dk(f, .3)), (f) => p('M-7-12H7L6 0H-6Z', f) + l('M-7-12Q0-22 7-12', INK, 1.5), (f) => c(0, -8, 8, '#EBCB9A') + c(0, -8, 3.4, '#FFF6DF') + l('M7-4L13-1', '#EBCB9A', 3)], { s: 1 }) + catty(142, 398, .82, any(o, 'wct', ['#E8893B', '#F4E9D2', '#6B5A70']), S('wct', 'The cat') ? -1 : 1, 1);
    return ink(g + wash(o));
  }
};

export const MORE = [PALENGKE, LIBRARY, BAKERY, LIGA, AIRPORT, POTION, WAREHOUSE];
