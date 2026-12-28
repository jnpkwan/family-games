// More packed places for Echo, around town. Same ink and same rules as differ-places.js: a changing thing gives its id and its name, and measure.mjs finds out where it is.
import { B, BRIGHT, C, E, GOODS, INK, P, at, b, bird, bush, c, catty, clip, dk, dog, e, flag, hen, l, limb, lt, many, p, person, potted, row, word } from './differ-ink.js';
import { CUP, GIFT, PLATE, TOYS, any, base, eyes, heart, ink, smile, starP, two, wash } from './differ-places.js';
import { BAGS, BAKE, BOOK, TOMES, VEG, WEAR, bunting, cloud, sign } from './differ-more.js';
import { BIRDIE, BUD, DOT, HEADS, WINGS, ZOO, balloons, crowd, elephant, giraffe, leaf, lion, palm, panes, tree, zoo } from './differ-kit.js';

const planks = (x, y, w, h, f, n) => b(x, y, w, h, f) + many(n - 1, (i) => l(`M${x} ${(y + (i + 1) * h / n).toFixed(1)}h${w}`, dk(f, .18), 1));
const star = (x, y, r, f) => p(starP(r), f, `transform="translate(${x} ${y})"`);

/* ---------- the train station ---------- */
const AD = [
  (f) => b(-19, -46, 38, 46, f, 1) + C(0, -28, 11, '#FFF6DF') + p('M-7-28Q0-40 7-28Q0-20-7-28Z', '#DE4B3B') + B(-13, -10, 26, 3, '#FFF6DF') + B(-9, -5, 18, 2, '#FFF6DF'),
  (f) => b(-19, -46, 38, 46, '#FFF6DF', 1) + P('M-18-14L-6-32L2-20L9-28L18-14V-9H-18Z', f) + C(9, -37, 4, '#F2B233') + B(-13, -6, 26, 3, INK),
  (f) => b(-19, -46, 38, 46, f, 1) + p(starP(12), '#F9E27A', 'transform="translate(0 -28)"') + B(-14, -11, 28, 4, '#fff') + B(-10, -5, 20, 2, '#fff'),
  (f) => b(-19, -46, 38, 46, '#F9E9CF', 1) + p('M-8-14V-30Q0-42 8-30V-14Z', f) + p('M-4-34H4V-40H-4Z', dk(f, .3)) + B(-13, -9, 26, 3, dk(f, .2)) + C(12, -40, 3, f),
  (f) => b(-19, -46, 38, 46, f, 1) + heart(0, -28, 1.700, '#fff') + B(-13, -10, 26, 3, '#fff') + C(-12, -39, 2, '#fff') + C(12, -39, 2, '#fff')
];
const STATION = {
  key: 'train', name: 'Train station', flips: 1, moods: [{ wall: '#E8DFC8', tile: '#2E7F78', wash: '#FFE4A8', floor: '#A9B0B8', car: '#F4F1E8' }, { wall: '#C9D3E6', tile: '#7C3F63', wash: '#FFC98F', floor: '#9C95A8', car: '#E9EEF4' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, m.wall], [1, m.wall]]) + many(12, (i) => l(`M0 ${22 + i * 14}H600`, dk(m.wall, .08), 1)) + many(43, (i) => l(`M${i * 14} 10V176`, dk(m.wall, .08), 1)) + b(-4, -4, 608, 15, m.tile) + b(-4, 92, 608, 9, m.tile);
    // lights, the departure board, two clocks
    g += row(o, 'lt', 'A lamp on the ceiling', 9, 32, 67, 11, [(f) => l('M0 0V6') + p('M-12 14Q-9 5 0 5T12 14Z', f) + C(0, 15, 4, '#FFF3B8')], { pal: ['#DE4B3B', '#F2B233', '#3F7FCB', '#2E9C8F'] });
    g += b(196, 26, 208, 62, '#2B2A3E', 3) + many(4, (i) => { const T = ['CUBAO', 'QUIAPO', 'TAFT', 'EDSA', 'AYALA', 'PASIG', 'SUCAT', 'BICOL'], n = 1 + o.r(`pf${i}`, 8), hr = 1 + o.r(`hr${i}`, 9), mn = 10 + o.r(`mn${i}`, 40), c1 = S(`plat${i}`, 'A platform number'), c2 = S(`time${i}`, 'A time on the board'); return B(200, 30 + i * 14.200, 200, 12, i % 2 ? '#3A3954' : '#33324A') + word(234, 40 + i * 14.200, 10, T[(o.r('tn', 8) + i * 3) % 8], '#F9D65C') + word(312, 41 + i * 14.200, 13, `${c2 ? hr % 9 + 1 : hr}:${c2 ? mn + 8 : mn}`, '#fff') + b(366, 30.500 + i * 14.200, 28, 11, WEAR[(n + i + (c1 ? 3 : 0)) % 7], 1, 'stroke-width=".6"') + word(380, 40 + i * 14.200, 11, String(c1 ? (n % 8) + 1 : n), '#fff'); });
    g += [40, 560].map((x, i) => { const ch = S(`clk${i}`, 'The hands of a clock'), a = o.r(`ca${i}`, 12); return c(x, 58, 21, m.tile) + c(x, 58, 17, '#fff') + many(12, (k) => C(x + Math.sin(k * .5236) * 14, 58 - Math.cos(k * .5236) * 14, 1.100, INK)) + `<g transform="rotate(${(a + (ch ? 5 : 0)) * 30} ${x} 58)">${l(`M${x} 58V48`, INK, 3)}</g>` + l(`M${x} 58h10`, '#DE4B3B', 2) + C(x, 58, 2, INK); }).join('');
    g += [90, 142, 456, 508].map((x, i) => row(o, `ad${i}_`, 'A poster', 1, x, 0, 90, AD)).join('');
    // the train, with everybody in the windows
    { const f = any(o, 'line', ['#DE4B3B', '#3F7FCB', '#6FA83F', '#8A5BB5']); g += b(-10, 108, 620, 116, m.car, 8) + B(-10, 112, 620, 9, f) + B(-10, 182, 620, 13, f) + B(-10, 198, 620, 4, dk(f, .3));
      [[14, 4], [210, 5], [446, 4]].forEach(([x, n], k) => { g += clip(`${o.id}tw${k}`, `<rect x="${x}" y="126" width="${n * 34 + 6}" height="46" rx="5"/>`, B(x, 126, n * 34 + 6, 46, '#54708E') + B(x, 126, n * 34 + 6, 14, '#7F9DB8', .6) + row(o, `win${k}_`, 'Somebody on the train', n, x + 20, 34, 173, HEADS, { pal: WEAR, s: 1.250 })) + b(x, 126, n * 34 + 6, 46, 'none', 5, 'stroke-width="2.500"') + many(n - 1, (i) => l(`M${x + 37 + i * 34} 126v46`, '#DCE3E8', 2.500)); });
      g += [[164, 0], [398, 1]].map(([x, i]) => b(x, 122, 38, 98, lt(f, .35), 2) + l(`M${x + 19} 122v98`, INK, 1.600) + b(x + 4, 130, 11, 34, '#7F9DB8', 2) + b(x + 23, 130, 11, 34, '#7F9DB8', 2) + (S(`arrow${i}`, 'The sticker on a train door') ? star(x + 28, 178, 6, '#F2B233') : c(x + 28, 178, 5, '#F2B233'))).join('') + many(6, (i) => { const n = 1 + o.r(`cn${i}`, 8); return i % 2 ? '' : word(40 + i * 118, 218, 17, S(`car${i}`, 'A number on the train') ? `0${n % 8 + 1}` : `0${n}`, INK); }); }
    // the platform
    g += B(0, 224, 600, 176, m.floor) + B(0, 224, 600, 7, '#F2C94C') + many(38, (i) => B(4 + i * 16, 225.500, 9, 4, dk('#F2C94C', .25))) + many(8, (i) => l(`M0 ${244 + i * 20}H600`, dk(m.floor, .1), 1)) + many(14, (i) => l(`M${i * 46} 232V400`, dk(m.floor, .1), 1));
    g += crowd(o, 'wt', 'Somebody on the platform', [[36, 304, 0, { tache: 1 }], [92, 312, 1, { skirt: '#5E3A66' }], [148, 302, 3], [252, 306, 5, { s: .86, skirt: '#C93A63' }], [300, 312, 4, { glasses: 1 }], [350, 302, 2, { skirt: '#2E7A70' }], [404, 308, 3, { skirt: '#5E3A66' }], [456, 310, 6], [510, 304, 0, { glasses: 1 }], [564, 312, 1]], { s: 1 });
    { const ch = S('guard', 'The guard’s flag'); g += person(o, 'gd', 204, 310, 1.050, { shirt: '#2B4F86', leg: '#2B2A4E', hair: 3, cap: '#2B4F86', tache: 1, mouth: 1, a1: 'M-10-47Q-20-38-17-28', a2: 'M10-47Q18-56 17-66' }) + l('M222 242V212', '#8E5727', 2) + p('M222 212H242L236 219L242 226H222Z', ch ? '#6FA83F' : '#DE4B3B'); }
    g += row(o, 'lug', 'Somebody’s luggage', 11, 26, 55, 342, BAGS, { s: 1.050, dy: (i) => (i % 2) * 8 }) + bird(232, 354, 1, '#7F86A8') + bird(424, 330, -1, any(o, 'pig', ['#7F86A8', '#9C7F8E']));
    // benches in front, a kiosk, a cat
    [[70, 0], [300, 1], [520, 2]].forEach(([x, k]) => { const f = two(o, `bf${k}`, S(`bench${k}`, 'A bench'), ['#8E5727', '#2E7F78', '#B4413A']); g += b(x - 52, 356, 104, 7, f, 2) + b(x - 52, 366, 104, 7, f, 2) + l(`M${x - 44} 373V392M${x + 44} 373V392`, INK, 3); });
    g += [28, 258, 478].map((x, k) => row(o, `bn${k}_`, 'Something on a bench', 4, x, 28, 357, [TOYS.bear, CUP[0], (q) => p('M-10-2L-7-12H11L8-2Z', '#fff') + l('M-5-9h11M-6-6h11', '#9A93A8', 1), GOODS[2], (q) => p('M-10 0Q-12-10 0-10T10 0Z', q) + b(-11, -2, 22, 3, dk(q, .2), 1)], { s: .95 })).join('');
    g += catty(424, 390, 1, any(o, 'tcat', ['#E8893B', '#6B5A70', '#F4E9D2']), S('tcat', 'The cat') ? -1 : 1, 1) + dog(176, 392, .9, '#C98A4B', 1, S('tdog', 'The dog’s ears')) + row(o, 'bin', 'A trash can', 2, 218, 164, 388, [(f) => p('M-11-26H11L9 0H-9Z', f) + b(-12, -30, 24, 5, dk(f, .2), 2) + word(0, -9, 10, '♻', '#fff')], {});
    return ink(g + wash(o));
  }
};

/* ---------- the farm ---------- */
const CROP = [VEG[2], VEG[1], VEG[3], VEG[7], VEG[0],
  (f) => l('M0 0V-30', '#5E9A3E', 2.400) + leaf('M0-6Q-11-10-12-22Q-3-18 0-6ZM0-10Q11-14 12-26Q3-22 0-10Z', '#6FA83F') + p('M-4-16Q-5-30 0-33Q5-30 4-16Z', '#F2C94C') + l('M-3-20h6M-3-24h6M-2-28h4', '#C9962E', .8),
  (f) => l('M0 0V-22', '#5E9A3E', 2) + leaf('M0-4Q-8-6-9-13Q-1-12 0-4Z') + many(8, (i) => `<g transform="translate(0 -26) rotate(${i * 45})">${e(0, -7, 3, 5, '#F2B233', 'stroke-width=".7"')}</g>`) + c(0, -26, 4.400, '#7A4630')
];
const FARM = {
  key: 'farm', name: 'The farm', flips: 1, moods: [{ sky: [[0, '#6EC2E8'], [.6, '#DDF0E4']], hill: ['#7FB56A', '#5F9C55', '#4C8748'], ground: '#A8794F', wash: '#FFE08A', sun: '#FFE27A' }, { sky: [[0, '#5A5CA8'], [.45, '#F08A6A'], [.7, '#FBD08A']], hill: ['#8C7A9C', '#6E7A66', '#54704A'], ground: '#94664A', wash: '#FFA85C', sun: '#FFF0B0' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, m.sky) + c(470, 50, 24, m.sun, 'stroke="none"') + many(5, (i) => S(`cl${i}`, 'A cloud') ? cloud(50 + i * 122, 34 + (i * 19) % 30, .42) : cloud(50 + i * 122, 34 + (i * 19) % 30, .62)) + row(o, 'fly', 'A bird in the sky', 6, 110, 62, 40, [(f) => l('M-8-4Q-4-9 0-3Q4-9 8-4', INK, 2)], { way: 0, plain: 1, dy: (i) => (i * 23) % 30 });
    g += P('M0 140Q80 84 170 126Q260 70 350 122Q450 78 600 130V260H0Z', m.hill[0]) + many(5, (i) => l(`M${190 - i * 14} ${122 + i * 11}Q270 ${82 + i * 13} ${352 + i * 16} ${124 + i * 10}`, dk(m.hill[0], .16), 1.600)) + P('M0 168Q140 128 300 162T600 150V280H0Z', m.hill[1]) + row(o, 'far', 'A tree on the hill', 13, 24, 46, 168, [(f) => b(-1.800, -8, 3.600, 8, '#7A4630') + c(0, -14, 9, f), (f) => b(-1.800, -6, 3.600, 6, '#7A4630') + p('M-8-5L0-27L8-5Z', f)], { pal: ['#4E9A4A', '#8FB63F', '#D9853B', '#3E7F6A'], dy: (i) => Math.round(Math.sin(i * .8) * 7) });
    // barn, windmill, silo
    { const rf = S('barnroof', 'The roof of the barn'), dr = S('barndoor', 'The barn door'); g += b(24, 128, 116, 82, '#C7463A') + many(9, (i) => l(`M${36 + i * 13} 128V210`, '#9C332C', 1.200)) + p('M14 130L40 92H124L150 130Z', two(o, 'brf', rf, ['#6B4A5E', '#3F6E8C', '#8E5727'])) + b(60, 154, 44, 56, '#F4E9D2') + (dr ? l('M82 154V210', INK, 1.400) + l('M62 156L80 208M102 156L84 208', '#C7463A', 3) : l('M62 156L102 208M102 156L62 208', '#C7463A', 3)) + c(82, 113, 10, '#FFF6DF') + (S('barnwin', 'The window of the barn') ? c(82, 113, 6, '#3A2036') : l('M72 113H92M82 103V123', INK, 1.200)) + b(154, 108, 34, 102, '#C9D3DA', 2) + p('M152 110Q171 82 190 110Z', '#8FA6B5') + many(5, (i) => l(`M154 ${126 + i * 18}h34`, '#9FB0BB', 1.200)); }
    { const ch = S('mill', 'The blades of the windmill'); g += p('M534 208L542 112H562L570 208Z', '#F4E9D2') + b(544, 178, 16, 30, '#7A4630', 1) + b(546, 146, 11, 12, '#54406F', 1) + p('M538 114Q552 92 566 114Z', '#B4413A') + `<g transform="translate(552 112) rotate(${ch ? 45 : 12})">${many(4, (i) => `<g transform="rotate(${i * 90})">${l('M0 0V-42', '#7A4630', 2.400)}${b(1, -41, 11, 31, '#fff', 1)}${l('M1-33H12M1-25H12M1-17H12', '#9A93A8', 1)}</g>`)}${c(0, 0, 4, '#F2B233')}</g>`; }
    // the pasture behind the fence
    g += P('M0 200Q200 186 400 200T600 196V300H0Z', m.hill[2]) + row(o, 'pasture', 'An animal in the field', 10, 214, 35, 218, zoo('sheep', 'cow', 'goat', 'pig'), { pal: ['#FFF6DF', '#E8A0A8', '#C98A4B', '#8E6A5E'], way: 1, s: .95, dy: (i) => (i % 2) * 9 });
    g += many(26, (i) => b(4 + i * 24, 224, 6, 26, '#F4E9D2', 1)) + b(-4, 230, 608, 4, '#F4E9D2') + b(-4, 241, 608, 4, '#F4E9D2') + row(o, 'post', 'Something on the fence', 8, 50, 72, 226, [(f) => bird(0, 0, 1, f), (f) => p('M-7-1V-11Q0-16 7-11V-1Q0 2-7-1Z', f) + e(0, -12, 7, 2.400, dk(f, .25)), (f) => at(0, 0, .8, ZOO.owl(f))], { pal: ['#5B4A78', '#DE4B3B', '#3F7FCB', '#F2B233'], s: .9 });
    // rows of crops
    g += B(0, 250, 600, 150, m.ground); [276, 306, 336].forEach((y, r) => { g += P(`M0 ${y - 4}Q150 ${y - 9} 300 ${y - 4}T600 ${y - 4}V${y + 7}H0Z`, dk(m.ground, .2)) + row(o, `cr${r}_`, 'Something growing in the field', 15, 210 - r * 60, 26, y, [[CROP[5], CROP[6]], [CROP[0], CROP[1], CROP[3]], [CROP[2], CROP[4], CROP[1]]][r], { per: 3, s: r ? 1 : .95 }); });
    g += row(o, 'bfy', 'A butterfly', 12, 186, 32, 262, WINGS, { pal: ['#F4E9D2', '#EC7FA5', '#3F7FCB', '#F2B233', '#DE4B3B'], dy: (i) => (i * 29) % 74 }) + row(o, 'wdf', 'A flower by the fence', 20, 12, 30, 250, BUD, { pal: ['#EC7FA5', '#F4E9D2', '#DE4B3B', '#8A5BB5', '#7CC9E8'], dy: (i) => (i % 2) * 5 });
    g += crowd(o, 'fm', 'Somebody on the farm', [[34, 300, 6, { tache: 1 }], [96, 304, 6, { skirt: '#5E3A66' }], [160, 298, 3, { s: .84 }], [560, 318, 6, { glasses: 1 }]], { s: 1 });
    { const ch = S('scare', 'The scarecrow’s hat'); g += l('M520 392V318M494 338H546', '#8E5727', 4) + p('M504 330H536L540 366H500Z', two(o, 'scs', S('scareshirt', 'The scarecrow’s shirt'), ['#DE4B3B', '#3F7FCB', '#6FA83F'])) + c(520, 318, 11, '#EBCB8A') + l('M515 315l3 3M518 315l-3 3M522 315l3 3M525 315l-3 3', INK, 1.200) + l('M515 323h10', INK, 1.200) + (ch ? p('M506 311H534L528 296H512Z', '#4B3B52') : e(520, 310, 17, 4, '#C98548') + p('M511 309Q512 296 520 296T529 309Z', '#C98548')); }
    // the yard in front
    g += e(92, 372, 82, 20, '#7CC9E8') + E(80, 367, 54, 9, '#A9E0F0') + row(o, 'dk', 'A duck in the pond', 6, 34, 23, 374, zoo('duck'), { pal: ['#FFF6DF', '#F2C94C', '#B5733F', '#7FA06A'], way: 1, dy: (i) => (i % 2) * 8 - 4, s: .9 });
    g += row(o, 'hn', 'A chicken', 8, 200, 34, 368, [(f) => hen(0, 0, .95, f, 0, 1), (f) => hen(0, 0, .95, f, 1, 1), (f) => at(0, 0, .8, p('M-6 0Q-9-10 0-11Q9-10 6 0Z', '#F9D65C') + c(4, -13, 4.400, '#F9D65C') + p('M8-14L12-12.500L8-11Z', '#E8743B') + C(5, -14, .9, INK))], { pal: ['#F4E9D2', '#C9763F', '#5B4A5E'], way: 1, dy: (i) => (i % 2) * 14 });
    g += at(556, 390, 1.100, ZOO.carabao(two(o, 'crb', S('crb', 'The carabao'), ['#6E6A80', '#A8886A', '#4B4658'])), -1) + row(o, 'hay', 'Something by the barn', 6, 210, 48, 397, [(f) => b(-15, -16, 30, 16, '#E8C25A', 3) + l('M-8-16V0M7-16V0', '#B5432F', 1.800) + l('M-13-11h4M-3-6h6M10-11h3', '#B98F2E', 1), (f) => p('M-10-16H10L8 0H-8Z', f) + e(0, -16, 10, 3, dk(f, .3)) + l('M-10-16Q0-32 10-16', INK, 1.300), (f) => p('M-13-4L-9-16H13L9-4Z', '#B5733F') + c(-4, -3, 4, '#4B3B52') + l('M11-14L20-20', '#8E5727', 2.600) + [-5, 2, 8].map((x) => C(x, -17, 4, f)).join(''), (f) => p('M-11-14H11L8 0H-8Z', '#C98548') + [-6, 0, 6].map((x) => c(x, -16, 4.400, f)).join('') + l('M-10-8H10', '#8E5727', 1.200)], {});
    return ink(g + wash(o));
  }
};

/* ---------- the museum ---------- */
const ART = [
  (f) => B(-16, -28, 32, 28, '#BFE0EE') + P('M-16-8L-5-22L4-12L10-18L16-8V0H-16Z', f) + C(9, -23, 3, '#F9D65C'),
  (f) => B(-16, -28, 32, 28, f) + P('M-9 0Q-9-12 0-12T9 0Z', INK) + c(0, -16, 6, '#E0AD82') + eyes(0, -16.500, 2.200, .8) + l('M-2-13q2 1.500 4 0', INK, .8),
  (f) => B(-16, -28, 32, 28, '#FFF6DF') + B(-16, -28, 14, 12, f) + B(3, -28, 13, 18, '#F2C94C') + B(-16, -9, 22, 9, '#3F6FB0') + l('M-2-28V0M-16-15H16M3-9H16', INK, 1.800),
  (f) => B(-16, -28, 32, 28, lt(f, .5)) + p('M-5-3H5L4-13H-4Z', '#3F7FCB') + [[-6, -19], [0, -23], [6, -18]].map(([x, y]) => l(`M0-12L${x} ${y}`, '#4E9A4A', 1.200) + c(x, y, 3.800, f, 'stroke-width=".8"')).join(''),
  (f) => B(-16, -28, 32, 28, '#2F2A52') + C(7, -21, 5, '#F9E27A') + many(5, (i) => C(-12 + i * 5, -23 + (i * 7) % 10, 1, '#fff')) + P('M-16 0V-7Q-6-14 3-6T16-9V0Z', f),
  (f) => B(-16, -28, 32, 28, '#F9E9CF') + at(0, -2, .9, ZOO.rabbit(f))
];
const framed = (x, y, w, h, f, art) => b(x - w / 2 - 4, y - h - 4, w + 8, h + 8, f, 1) + b(x - w / 2 - 1.500, y - h - 1.500, w + 3, h + 3, '#FFF6DF') + art;
const VASE = [
  (f) => p('M-4-26H4L3-20Q11-14 7-2L5 0H-5L-7-2Q-11-14-3-20Z', f) + l('M-8-11H8M-7-7H7', '#FFF6DF', 1.600),
  (f) => p('M-7-24H7L4-19Q9-10 3 0H-3Q-9-10-4-19Z', f) + l('M-6-22Q-12-18-6-12M6-22Q12-18 6-12', INK, 2) + B(-5.500, -13, 11, 3, '#FFF6DF'),
  (f) => p('M-6 0V-3H6V0Z', dk(f, .3)) + p('M-6-3Q-8-14-3-15V-18Q-7-20-5-26Q0-31 5-26Q7-20 3-18V-15Q8-14 6-3Z', '#EDE7DA') + eyes(0, -23, 2, .7) + B(-6, -9, 12, 3, f),
  (f) => p('M-9 0L0-26L9 0Z', f) + l('M-6-8H6M-4-15H4', '#FFF6DF', 1.500) + c(0, -27, 2.600, '#F2C94C'),
  (f) => p('M-8-3Q-12-16 0-17T8-3Z', f) + b(-9, -3, 18, 3, dk(f, .3), 1) + P('M-5-7L-1-13L3-7Z', '#FFF6DF') + C(3, -12, 1.600, '#FFF6DF')
];
const MUSEUM = {
  key: 'museum', name: 'Museum', flips: 1, moods: [{ wall: '#7C3B4C', trim: '#F2D7A0', wash: '#FFE0A0', floor: ['#EFE6D4', '#B9A58C'] }, { wall: '#2F5D62', trim: '#E9DDB8', wash: '#FFD07A', floor: ['#F2EBDD', '#9FB3AC'] }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, [[0, m.wall], [1, dk(m.wall, .12)]]) + many(30, (i) => l(`M${i * 21} 0V250`, dk(m.wall, .1), 1.400)) + b(-4, -4, 608, 13, m.trim) + many(38, (i) => B(4 + i * 16, 9, 9, 4, m.trim)) + b(-4, 232, 608, 8, m.trim);
    // two rows of paintings
    const GOLD = ['#D9A73B', '#8E5727', '#B4413A', '#3F6E8C', '#6FA08C'];
    const hang = (id, n, x, dx, y) => many(n, (i) => { const k = o.r(`${id}k${i}`, 6), f = any(o, `${id}c${i}`), ch = S(`${id}${i}`, 'A painting'), t = o.r(`${id}t${i}`, 3), fr = GOLD[o.r(`${id}f${i}`, 5)], X = x + i * dx; return framed(X, y, 32, 28, ch && t === 2 ? GOLD[(GOLD.indexOf(fr) + 2) % 5] : fr, at(X, y, 1, ART[ch && t === 0 ? (k + 1 + o.r(`${id}z${i}`, 5)) % 6 : k](ch && t === 1 ? two(o, `${id}c${i}`, 1) : f))) + b(X - 9, y + 5.500, 18, 6.500, two(o, `${id}l${i}`, S(`${id}card${i}`, 'The card under a painting'), ['#FFF6DF', '#F2B233', '#7CC9E8', '#EC7FA5']), 1, 'stroke-width=".7"'); });
    g += hang('pa', 12, 30, 49, 56) + hang('pb', 3, 30, 49, 110) + hang('pc', 3, 472, 49, 110) + hang('pd', 3, 30, 49, 164) + hang('pe', 3, 472, 49, 164);
    // butterflies pinned in two cases
    const FLY = [(f) => p('M0-9Q-12-20-12-9Q-11-3 0-7Q11-3 12-9Q12-20 0-9Z', f) + p('M0-7Q-9-4-7 1Q-3 3 0-5Q3 3 7 1Q9-4 0-7Z', dk(f, .2)) + l('M0-12V-1', INK, 2), (f) => p('M0-8L-12-17Q-13-8-9-5L-6 2L0-5L6 2L9-5Q13-8 12-17Z', f) + C(-8, -11, 1.600, '#FFF6DF') + C(8, -11, 1.600, '#FFF6DF') + l('M0-12V0', INK, 2), (f) => p('M-6 0Q-9-12 0-13T6 0Q0 4-6 0Z', f) + l('M0-13V2M-6-4L-11-1M6-4L11-1M-6-9L-10-12M6-9L10-12', INK, 1.300) + C(-3, -6, 1.400, INK) + C(3, -6, 1.400, INK) + c(0, -14, 3, INK)];
    g += [[150, 146], [417, 146]].map(([x, y], k) => b(x, 74, 32, 118, '#8E5727', 1) + b(x + 3, 77, 26, 112, '#FFF6DF') + many(5, (i) => row(o, `fly${k}${i}_`, 'A bug in a case', 1, x + 16, 0, 96 + i * 21.500, FLY, { s: .92 }))).join('');
    // the dinosaur in the middle
    { const B1 = '#F7F0DF', bone = (d, w = 5) => l(d, INK, w + 2.200) + l(d, B1, w), ch = S('dinohead', 'The dinosaur’s jaw'), tl = S('dinotail', 'The dinosaur’s tail'); g += b(186, 210, 236, 30, m.trim, 2) + b(180, 236, 248, 9, dk(m.trim, .2), 1) + bone(tl ? 'M266 132Q216 124 196 86' : 'M266 132Q222 152 190 130', 5) + many(6, (i) => { const t = i / 6, y = tl ? 128 - t * t * 38 : 137 + Math.sin(t * 3) * 7 - t * 4; return l(`M${254 - i * 10} ${y - 5}v10`, B1, 2.200); }) + bone('M266 132Q306 112 338 124', 6) + many(7, (i) => bone(`M${278 + i * 9} ${128 - Math.sin(i / 2.200) * 7}q-5 20 2 ${34 - Math.abs(i - 3) * 4}`, 2.400)) + bone('M276 138L268 172L282 186L276 208M330 134L338 170L326 188L334 208', 6) + bone('M276 208h12M334 208h12', 5) + bone('M338 124Q356 114 360 92', 5) + bone('M340 140l12 8l-2 9', 3.400) + p('M352 74Q356 58 378 60L404 70V80H372Q356 88 352 74Z', B1) + (ch ? p('M366 86Q384 104 404 100L402 92Q386 94 374 82Z', B1) : p('M366 84Q384 92 404 90L402 83Q386 84 374 81Z', B1)) + c(368, 71, 4, '#3A2036') + many(6, (i) => P(`M${378 + i * 4.400} 80l2 5l2-5Z`, '#fff')) + sign(o, 'dsign', 'The sign under the dinosaur', 262, 216, 84, 17, 11, ['T. REX', 'T. TEX']); }
    g += l('M306 13V24', INK, 2) + p('M282 40Q284 24 306 24T330 40Z', '#F2B233') + many(5, (i) => (S(`bulb${i}`, 'A light bulb') ? c(280 + i * 13, 45, 6, '#7A6A80') : c(280 + i * 13, 45, 6, '#FFF3B8')));
    // floor in checks
    g += B(0, 240, 600, 160, m.floor[0]) + many(5, (r) => many(16, (i) => ((i + r) % 2 ? '' : P(`M${300 + (i - 8) * (38 + r * 3)} ${240 + r * 32}h${38 + r * 3}l${(i - 7) * 3} 32h-${41 + r * 3}Z`, m.floor[1], .7))));
    // things in glass on plinths
    g += many(6, (i) => { const x = 40 + i * 104, X = x > 280 ? x : x; return b(X - 19, 268, 38, 40, m.trim, 1) + b(X - 22, 262, 44, 7, dk(m.trim, .15), 1); }) + row(o, 'vs', 'Something on show', 6, 40, 104, 262, VASE, { s: 1.250 }) + many(6, (i) => b(22 + i * 104, 224, 36, 38, '#DDF0F2', 2, 'fill-opacity=".22"') + l(`M${27 + i * 104} 230v14`, '#fff', 2)) + many(6, (i) => { const n = 1 + o.r(`no${i}`, 8), ch = S(`num${i}`, 'A number on a stand'); return b(32 + i * 104, 278, 16, 12, '#FFF6DF', 1) + word(40 + i * 104, 288, 10, String(ch ? n + 1 : n), '#7C3B4C'); });
    g += crowd(o, 'vi', 'Somebody visiting', [[92, 332, 1, { skirt: '#5E3A66' }], [144, 326, 0, { glasses: 1 }], [196, 334, 5, { s: .84, skirt: '#C93A63' }], [250, 328, 4, { tache: 1 }], [300, 334, 3], [352, 328, 2, { skirt: '#2E7A70' }], [404, 334, 6], [456, 328, 0, { s: .86 }], [508, 334, 1, { glasses: 1 }]], { s: .98 });
    { const ch = S('gcap', 'The guard’s cap'); g += person(o, 'gu', 566, 344, 1.050, { shirt: '#2B3F66', leg: '#22284A', hair: ch ? 0 : 3, cap: '#2B3F66', tache: 1, a1: 'M-10-47Q-20-38-17-28', a2: 'M10-47Q20-38 16-28', front: star(5, -42, 4, '#F2C94C') }); }
    // the rope, and what's in front of it
    g += many(9, (i) => (i ? l(`M${i * 72 - 62} 354Q${i * 72 - 26} 372 ${i * 72 + 10} 354`, two(o, `rp${i}`, S(`rope${i}`, 'A piece of the rope'), ['#C7263F', '#3F6FB0', '#2E8F6A']), 4) : '') + b(8 + i * 72, 350, 5, 40, '#D9A73B', 1) + e(10.500 + i * 72, 391, 9, 3, '#D9A73B'));
    g += row(o, 'kn', 'A knob on the rope', 9, 10.500, 72, 347, DOT, { pal: ['#F2C94C', '#DE4B3B', '#7CC9E8', '#F4E9D2'] });
    g += row(o, 'kid', 'Something left on the floor', 8, 46, 72, 396, [TOYS.dino, BOOK[4], BAGS[1], (f) => p('M-9-3L-6-13H9L6-3Z', f) + b(-5, -11, 8, 5, '#fff', 0, 'stroke-width=".7"'), CUP[1]], { s: .95 });
    return ink(g + wash(o));
  }
};

/* ---------- the sari-sari store ---------- */
const SACHET = [(f) => b(-6, 0, 12, 13, f, .8) + B(-5.500, 4, 11, 4.500, '#FFF6DF') + C(0, 6.200, 1.500, dk(f, .2)), (f) => b(-6, 0, 12, 13, '#FFF6DF', .8) + P('M-5.500 1H5.500L-5.500 10Z', f), (f) => b(-6, 0, 12, 13, f, .8) + p(starP(4), '#FFF3B8', 'transform="translate(0 6.500)" stroke-width=".5"'), (f) => b(-6, 0, 12, 13, f, .8) + B(-5.500, 2, 11, 2, '#fff') + B(-5.500, 9, 11, 2, '#fff')];
const CHIPS = [(f) => p('M-9-1L-10-3L-8-22L-10-24H10L8-22L10-3L9-1Z', f) + E(0, -13, 6, 5, '#FFF6DF') + E(0, -13, 3.400, 2.600, '#F2B233'), (f) => p('M-9-1L-8-23H8L9-1Z', f) + P('M-8-17L8-21V-15L-8-11Z', '#FFF6DF') + C(-2, -7, 2.800, '#F2C94C') + C(3, -6, 2.400, '#F2C94C'), GOODS[3], (f) => b(-9, -20, 18, 20, f, 1) + B(-8.500, -9, 17, 5, '#fff') + c(0, -14, 3.600, '#F9D65C', 'stroke-width=".7"')];
const SARI = {
  key: 'sari', name: 'Sari-sari store', flips: 1, moods: [{ sky: [[0, '#6FC3E6'], [1, '#FBE6B8']], house: '#E8A85C', side: '#5FA88F', road: '#B7A99C', wash: '#FFE08A', glow: '#5E3340' }, { sky: [[0, '#2A2F68'], [1, '#B46A8C']], house: '#C97F5A', side: '#4A7C93', road: '#857A8E', wash: '#FFB05C', glow: '#7A3B3A' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, m.sky) + cloud(60, 34, .6) + cloud(560, 40, .5) + b(-6, 96, 128, 200, m.side) + many(9, (i) => l(`M0 ${112 + i * 20}H122`, dk(m.side, .12), 1)) + p('M-10 98L-4 66H120L134 98Z', '#A8543F') + many(9, (i) => l(`M${2 + i * 14} 66L${-4 + i * 15.500} 98`, '#7E3A2E', 1.200));
    g += b(496, 82, 112, 214, dk(m.side, .1)) + p('M484 86L500 54H610V86Z', '#6B5A8C') + many(8, (i) => l(`M${508 + i * 14} 54L${496 + i * 15} 86`, '#4B3F6E', 1.200));
    // the neighbors: windows, plants on the sill, washing
    g += [[18, 116], [70, 116], [514, 104], [560, 104]].map(([x, y], i) => b(x, y, 34, 40, '#FFF6DF', 1) + (S(`nw${i}`, 'A neighbor’s window') !== (o.r(`nl${i}`, 2) === 1) ? b(x + 3, y + 3, 28, 34, '#FFE39A') + many(5, (k) => l(`M${x + 6 + k * 5.500} ${y + 3}v34`, INK, 1)) : b(x + 3, y + 3, 28, 34, '#3A3358') + l(`M${x + 17} ${y + 3}v34M${x + 3} ${y + 20}h28`, '#FFF6DF', 2))).join('');
    g += row(o, 'nb', 'A potted plant', 4, 24, 22, 158, [(f) => potted(0, 0, .72, f, '#5F9A4A', '#EC7FA5'), (f) => at(0, 0, .8, p('M-7-10H7L5 0H-5Z', f) + many(5, (i) => leaf(`M0-10Q${-14 + i * 7}-20 ${-10 + i * 5}-30Q${-4 + i * 3}-20 0-10Z`, '#4E9A4A')))], { dy: () => 0 }) + l('M0 176Q60 186 122 176', INK, 1.200) + row(o, 'ws', 'Something on the washing line', 5, 14, 24, 180, [(f) => p('M-9 0H9L12 6L8 8V20H-8V8L-12 6Z', f), (f) => p('M-7 0H7L9 20H2L0 8L-2 20H-9Z', f), (f) => p('M-7 0H7L10 18H-10Z', f) + l('M-8 12H8', '#fff', 1.200)], { s: .95 });
    // the store: roof, signs, the window with everything in it
    g += b(122, 74, 376, 222, m.house) + many(13, (i) => l(`M${132 + i * 29} 74V296`, dk(m.house, .1), 1.200)) + p('M106 78L126 40H494L514 78Z', '#C7463A') + many(26, (i) => l(`M${130 + i * 14.500} 40L${112 + i * 15.900} 78`, '#96332B', 1.300));
    g += sign(o, 'name', 'The name of the store', 212, 20, 176, 30, 17, ['ALING NENA', 'ALING NANE'], '#FFF6DF', '#B4313F') + bunting(o, 'sb', 14, 122, 498, 78, 6);
    g += b(136, 98, 348, 134, '#5E3340', 2) + B(140, 102, 340, 126, m.glow);
    [[132], [164], [196], [228]].forEach(([y], r) => { g += b(138, y, 344, 4, '#B5733F', 1) + row(o, `sh${r}_`, 'Something on the store’s shelves', 14, 152, 24.200, y, r % 2 ? GOODS : CHIPS.concat(GOODS[4]), { per: r === 1 ? 2 : 1, s: r % 2 ? .98 : .95, skip: r > 1 ? [6, 7] : [] }); });
    { const ch = S('nena', 'Aling Nena’s hair'); g += person(o, 'nena', 312, 262, 1.150, { shirt: two(o, 'nenas', S('nenas', 'Aling Nena’s dress'), ['#EC7FA5', '#2E9C8F', '#F2B233']), print: 2, hair: ch ? 1 : 2, gray: 1, glasses: 1, mouth: 1, a1: 'M-10-47Q-22-42-22-34', a2: 'M10-47Q21-46 20-58' }); }
    // sachets hanging in strips in front
    g += l('M132 100H488', INK, 1.600) + many(3, (r) => row(o, `sa${r}_`, 'A sachet on a strip', 18, 145, 19.600, 101 + r * 13, [SACHET[r], SACHET[(r + 1) % 4]], { per: 2, skip: r === 2 ? [7, 8, 9] : [] }));
    // the counter: jars, candy, eggs, signs
    g += b(126, 232, 368, 12, '#D9A05B', 2) + b(132, 244, 356, 52, dk(m.house, .12)) + row(o, 'jar', 'A jar on the counter', 11, 146, 21, 233, [GOODS[4], (f) => b(-8, -20, 16, 20, '#DDEFF0', 3) + [[-3, -4], [3, -5], [0, -10], [-4, -12], [4, -12]].map(([x, y]) => C(x, y, 2.600, f)).join('') + b(-7, -24, 14, 5, '#DE4B3B', 1), (f) => p('M-10-6H10L8 0H-8Z', '#C98548') + [-6, 0, 6].map((x) => e(x, -8, 3.600, 4.600, lt(f, .6))).join('')], { skip: [7, 8], s: .95 });
    g += [['LOAD', 'LOAF', '#3F7FCB'], ['YELO', 'YELA', '#2E9C8F'], ['PABILI PO', 'PABILE PO', '#DE4B3B'], ['UTANG', 'UTANC', '#8A5BB5']].map(([w1, w2, f], i) => { const x = [142, 212, 284, 400][i], w = [58, 60, 104, 72][i], ch = S(`ad${i}`, 'A sign on the store'); return b(x, 254, w, 26, '#FFF6DF', 2) + B(x + 2, 256, w - 4, 4, f) + word(x + w / 2, 274, 13, ch ? w2 : w1, f); }).join('');
    // the street
    g += B(0, 296, 600, 104, m.road) + many(20, (i) => E((i * 83) % 600, 304 + (i * 29) % 90, 9, 2, dk(m.road, .1))) + b(-4, 292, 608, 7, lt(m.road, .3));
    g += row(o, 'cr', 'A crate of bottles', 5, 136, 31, 312, [(f) => b(-13, -13, 26, 13, f, 1) + many(4, (i) => b(-10 + i * 5.600, -21, 3.600, 9, ['#7A4630', '#4E9A4A'][i % 2], 1, 'stroke-width=".7"')) + l('M-13-7H13', dk(f, .3), 1.200), (f) => b(-12, -14, 24, 14, '#C98548', 1) + [-7, 0, 7].map((x) => c(x, -15, 4.600, f)).join('') + l('M-12-7H12', '#8E5727', 1.200)], { pal: ['#DE4B3B', '#3F7FCB', '#F2B233', '#2E9C8F'] }) + row(o, 'gr', 'Something by the wall', 4, 514, 25, 300, [(f) => potted(0, 0, .85, f, '#5F9A4A', '#EC7FA5'), (f) => p('M-9-22H9L7 0H-7Z', f) + l('M-9-22Q0-36 9-22', INK, 1.300), (f) => b(-6, -26, 12, 26, f, 3) + b(-4, -31, 8, 6, dk(f, .3), 1) + B(-5.500, -17, 11, 6, '#FFF6DF')]) + row(o, 'ps', 'Something stuck on the wall', 3, 524, 28, 184, [(f) => b(-10, -28, 20, 28, f, 1) + C(0, -18, 6, '#FFF6DF') + B(-7, -8, 14, 2.600, '#FFF6DF'), (f) => b(-10, -28, 20, 28, '#FFF6DF', 1) + star(0, -17, 8, f) + B(-7, -7, 14, 3, f)]);
    g += crowd(o, 'cu', 'Somebody at the store', [[40, 344, 4, { tache: 1 }], [94, 350, 1, { skirt: '#5E3A66' }], [206, 346, 5, { s: .82, skirt: '#C93A63' }], [250, 350, 3, { s: .84 }], [388, 348, 0], [436, 352, 2, { skirt: '#2E7A70' }]], { s: 1 });
    // a tricycle, kids playing, animals
    { const f = two(o, 'tri', S('tri', 'The tricycle’s roof'), ['#DE4B3B', '#3F7FCB', '#6FA83F']); g += at(530, 372, 1.050, `${c(-34, -10, 12, '#3B3548')}${c(-34, -10, 6, '#C9D3DA')}${p('M-46-30L-22-34L-8-20H-40Z', '#F2B233')}${l('M-26-34L-30-52M-34-52h10', INK, 2.400)}${p('M-14-8V-40Q-14-58 6-58H34Q44-58 44-46V-8Z', '#FFF6DF')}${p('M-18-54Q10-72 48-54V-49H-18Z', f)}${b(-4, -47, 38, 15, '#7CC9E8', 2)}${b(-14, -22, 58, 6, f)}${c(18, -8, 11, '#3B3548')}${c(18, -8, 5, '#C9D3DA')}`) + word(546, 347.500, 9, S('trin', 'The number on the tricycle') ? '081' : '018', '#2B4F86'); }
    g += row(o, 'pl', 'Something in the street', 11, 40, 40, 390, [TOYS.top, TOYS.ball, (f) => p('M-9 0Q-11-3 0-5Q12-4 10 0Z', f) + l('M-2-5L2-9L6-4', dk(f, .3), 2), (f) => hen(0, 0, .85, '#F4E9D2', 0, 1), (f) => b(-7, -10, 14, 10, f, 1) + C(0, -5, 3, '#fff'), TOYS.car, (f) => c(0, -8, 8, f) + p(starP(5), '#FFF3B8', 'transform="translate(0 -8)"')], { dy: (i) => (i % 2) * -10, pal: BRIGHT.slice(0, 7) }) + dog(318, 372, .9, '#D9A05B', -1, S('sdog', 'The dog’s ears')) + catty(166, 366, .95, any(o, 'scat', ['#E8893B', '#6B5A70', '#F4E9D2']), S('scat', 'The cat') ? -1 : 1, 1);
    return ink(g + wash(o));
  }
};

/* ---------- the zoo ---------- */
const ZOOLAND = {
  key: 'zoo', name: 'The zoo', flips: 1, moods: [{ sky: [[0, '#79CBE6'], [1, '#DDF3E0']], grass: ['#8CC46A', '#6FAF58', '#5B9A4E'], path: '#E9CFA0', wash: '#FFE79A' }, { sky: [[0, '#F39A6A'], [1, '#FCE0A4']], grass: ['#A9B858', '#86A04C', '#6C8A47'], path: '#E3B98A', wash: '#FFB868' }],
  draw(o) {
    const { s: S, m } = o; let g = base(o, m.sky) + cloud(150, 30, .7) + cloud(440, 26, .8) + P('M0 96Q150 62 300 92T600 84V240H0Z', m.grass[0]) + row(o, 'tr', 'A tree', 9, 30, 68, 112, [(f) => at(0, 0, .58, tree(0, 0, 1, f)), (f) => at(0, 0, .5, palm(0, 0, 1, f, 0)), (f) => at(0, 0, 1, b(-2, -10, 4, 10, '#7A4630') + p('M-13-8Q-10-40 0-42T13-8Z', f))], { pal: ['#4E9A4A', '#2F7F5C', '#A3B53B', '#D98A3B'], dy: (i) => (i % 2) * 8 });
    g += b(-4, 6, 608, 0, 'none') + sign(o, 'zs', 'The sign of the zoo', 244, 10, 112, 30, 18, ['ZOO', 'OZO'], '#FFF6DF', '#2F7F4C') + l('M256 40V60M344 40V60', '#8E5727', 4) + balloons(o, 'zb', 'A balloon', 5, 372, 40, 13);
    // big animals in two fields
    g += giraffe(58, 178, .98, two(o, 'gf', S('gir', 'The giraffe'), ['#F2C25A', '#E89A4A', '#F6DFA0'])) + giraffe(118, 184, .78, '#F2C25A', S('gir2', 'The small giraffe') ? -1 : 1) + elephant(214, 178, .98, two(o, 'el', S('ele', 'The elephant'), ['#8FA0B8', '#B58FA8', '#6F7A9C']), 1, S('trunk', 'The elephant’s trunk')) + elephant(290, 180, .56, '#A3B1C6', -1) + lion(380, 178, .95, two(o, 'li', S('lio', 'The lion'), ['#E8A94E', '#C97A3A', '#F0CE82']), S('lio2', 'Which way the lion looks') ? -1 : 1);
    // monkeys in the big tree
    g += limb('M500 196Q506 140 496 96', '#8E5727', 16) + limb('M500 130Q540 116 588 120M500 110Q466 104 440 112', '#8E5727', 8) + [[470, 92, 26], [510, 78, 34], [556, 92, 28], [588, 106, 20]].map(([x, y, r]) => c(x, y, r, '#5F9E4C')).join('') + row(o, 'mk', 'A monkey', 5, 452, 30, 132, zoo('monkey'), { pal: ['#9A6240', '#5E4636', '#D99A5A', '#B5846A'], way: 1, dy: (i) => (i > 1 ? 6 : 0) + (i % 2) * 4 }) + row(o, 'bn', 'A fruit in the tree', 7, 462, 19, 88, [VEG[5], (f) => c(0, -7, 6, f) + leaf('M0-13Q4-18 7-15Q4-11 0-13Z')], { s: .8, pal: ['#DE4B3B', '#F28C38', '#8A5BB5'], dy: (i) => (i * 11) % 18 - 12 });
    g += many(38, (i) => b(i * 16 - 2, 178, 4.500, 26, '#8E5727', 1)) + b(-4, 184, 608, 3.500, '#A86E3C') + b(-4, 195, 608, 3.500, '#A86E3C') + many(4, (i) => { const W = [['GIRAFFE', 'GIRRAFE'], ['ELEPANTE', 'ELEFANTE'], ['LEON', 'LION'], ['UNGGOY', 'UNGOY']][i]; return sign(o, `zn${i}`, 'A sign on the fence', [56, 206, 352, 478][i], 180, [66, 68, 50, 62][i], 17, 10, W, '#FFF6DF', '#7A4630'); });
    // pond and small fields
    g += B(0, 204, 600, 90, m.grass[1]) + e(134, 250, 128, 32, '#6CC0DC') + E(120, 243, 92, 17, '#A6E0EC') + row(o, 'fl', 'A flamingo', 7, 38, 30, 244, zoo('flamingo'), { pal: ['#F58FB0', '#F9C0C8', '#E8607F', '#F7A36B'], way: 1, dy: (i) => (i % 2) * 14 }) + row(o, 'tt', 'Something in the pond', 5, 58, 40, 272, [ZOO.turtle, ZOO.frog, ZOO.croc], { s: .8, pal: ['#6FA05A', '#A9B84E', '#4E8F7C'], way: 1 });
    g += e(364, 250, 92, 34, '#D9ECF4') + e(364, 256, 74, 20, '#7CC9E8') + row(o, 'pg', 'A penguin', 7, 296, 23, 246, [TOYS.penguin, (f) => TOYS.penguin('#8E9AB5') + b(-6, -34, 12, 10, f, 1) + b(-9, -25.500, 18, 3, f, 1), (f) => TOYS.penguin(f) + `<g transform="translate(9 -9) rotate(-60) scale(.6)">${p('M8 0L17-8V8Z', dk(f, .2)) + e(0, 0, 11, 7.500, f)}</g>`], { pal: ['#DE4B3B', '#F2B233', '#3F7FCB', '#6FA83F'], dy: (i) => (i % 2) * 20, s: 1 });
    g += [240, 280].map((y, k) => row(o, `zz${k}_`, 'An animal in the small field', 4, 472, 34, y, [ZOO.zebra, ZOO.goat, ZOO.bearcub, ZOO.fox], { pal: ['#4B3B52', '#C98A4B', '#E8743B', '#F4E9D2'], way: 1, s: .95 })).join('');
    g += b(-4, 290, 608, 5, '#A86E3C', 1) + b(-4, 280, 608, 4, '#A86E3C', 1) + many(20, (i) => b(6 + i * 31, 274, 5, 26, '#8E5727', 1));
    // the path and the visitors
    g += B(0, 298, 600, 102, m.path) + many(24, (i) => E((i * 71) % 600, 308 + (i * 31) % 86, 6, 1.800, dk(m.path, .1))) + crowd(o, 'zv', 'Somebody at the zoo', [[34, 364, 3, { tache: 1 }], [86, 372, 1, { skirt: '#5E3A66' }], [136, 366, 5, { s: .82, skirt: '#C93A63' }], [186, 372, 0, { s: .84 }], [300, 366, 6, { glasses: 1 }], [352, 372, 2, { skirt: '#2E7A70' }], [404, 366, 0], [456, 372, 5, { s: .84, skirt: '#3F6FB0' }], [508, 372, 4], [560, 366, 1, { glasses: 1 }]], { s: 1 });
    { const f = two(o, 'cart', S('cart', 'The roof of the ice cream cart'), ['#EC7FA5', '#3F7FCB', '#F2B233']); g += at(246, 374, 1, `${b(-22, -30, 44, 24, '#FFF6DF', 2)}${c(-12, -5, 7, '#4B3B52')}${c(12, -5, 7, '#4B3B52')}${l('M-20-30V-62M20-30V-62', '#8E5727', 2.600)}${p('M-28-60Q0-84 28-60Z', f)}${P('M-10-61Q0-82 10-61Z', '#fff', .7)}${word(0, -14, 10, S('ice', 'The word on the ice cream cart') ? 'EIS' : 'ICE', '#B4313F')}`) + row(o, 'cone', 'An ice cream', 3, 234, 12, 346, [(q) => p('M-4-9H4L0 0Z', '#D9A05B') + c(0, -12, 5, q)], {}); }
    g += row(o, 'fd', 'Something on the path', 13, 26, 46, 396, [BAGS[1], (f) => bush(0, 0, .5, '#5F9E4C', f), (f) => potted(0, 0, .8, f, '#5F9A4A', '#fff'), CUP[1], (f) => bird(0, 0, 1, f)], { s: .95 });
    return ink(g + wash(o));
  }
};

export const TOWN = [STATION, FARM, MUSEUM, SARI, ZOOLAND];
