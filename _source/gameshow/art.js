// Everything that's drawn: the gems, the wheel and the people. It imports nothing, because the home page's build reads it too.
export const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- the gem wheel ---------- */
// The gems, drawn from their outline: a flat table in the middle, and facets around it that catch light from the top left.
const mix = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const ring = (n, rx, ry = rx, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (i + turn) / n * 2 * Math.PI; return [Math.sin(a) * rx, -Math.cos(a) * ry]; });
const box = (w, h, c) => [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]];
const CUT = {
  brilliant: ring(12, 11, 11, .5), oval: ring(12, 9, 11.4, .5), hex: ring(6, 11.2), cushion: box(10, 10, 4.2), step: box(8, 11, 3.2), wide: box(11.4, 8, 3.2), trillion: [[0, -10.4], [5.6, -5.4], [10.4, 3.6], [9.2, 7.6], [0, 9.2], [-9.2, 7.6], [-10.4, 3.6], [-5.6, -5.4]],
  pear: [[0, -12], [4, -6.4], [7.6, -.6], [8.6, 4.4], [6.2, 9], [0, 11.2], [-6.2, 9], [-8.6, 4.4], [-7.6, -.6], [-4, -6.4]], rock: [[-3, -10], [4.6, -9], [10.4, -3], [9, 5.6], [3, 9.8], [-5.4, 8.6], [-10.6, 2.6], [-8.4, -5.4]]
};
function gem(cut, c, o = {}) {
  const p = (L) => L.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L'), O = CUT[cut], n = O.length, k = o.table || .56, T = O.map(([x, y]) => [x * k, y * k]), lit = o.lit || .5, dim = o.dim || .42;
  const face = O.map((a, i) => { const b = O[(i + 1) % n], x = a[0] + b[0], y = a[1] + b[1], l = -(x * .5 + y * .86) / Math.hypot(x, y) + (i % 2 ? .22 : -.22); return `<path d="M${p([a, b, T[(i + 1) % n], T[i]])}Z" fill="${l > 0 ? mix(c, '#FFFFFF', Math.min(1, l) * lit) : mix(c, o.deep || '#12002A', Math.min(1, -l) * dim)}"/>`; }).join('');
  const h = Math.floor(n / 2), shine = [T[n - 1], T[0], T[1], [T[h][0] * .1, T[h][1] * .1]];
  return `${face}<path d="M${p(T)}Z" fill="${mix(c, '#FFFFFF', o.top === undefined ? .16 : o.top)}"/>${o.dull ? '' : `<path d="M${p(shine)}Z" fill="#fff" opacity=".42"/>`}<path d="M${p(O)}Z" fill="none" stroke="#fff" stroke-opacity="${o.dull ? .22 : .6}" stroke-width=".6" stroke-linejoin="round"/>`;
}
const pearl = '<circle r="9.8" fill="#D9C9C4"/><circle cx="-.7" cy="-.9" r="8.7" fill="#EFE3DC"/><circle cx="-1.6" cy="-2" r="6.6" fill="#FBF4EE"/><circle cx="-3.2" cy="-3.8" r="2.4" fill="#fff"/><path d="M4.2 7.2A8.6 8.6 0 0 0 8.4 1.6" fill="none" stroke="#F7C9DC" stroke-width="1.3" stroke-linecap="round"/>';
const twin = (g) => `<g transform="translate(-5 -2.6) scale(.62)">${g}</g><g transform="translate(5 3) scale(.62)">${g}</g>`;
// The twelve wedges. A spin lands on one of them. g is the gem, c the velvet it sits on.
export const WEDGES = [
  { g: gem('oval', '#F0284F'), v: 300, c: '#8E1238' }, { g: gem('hex', '#FFB21F', { deep: '#7A2A00' }), v: 200, c: '#A85708' }, { g: gem('rock', '#4A4552', { dull: 1, lit: .25, dim: .6, top: .06, table: .5 }), bonk: true, c: '#1B1722' }, { g: gem('pear', '#A45CFF'), v: 250, c: '#4F1F9C' },
  { g: gem('cushion', '#2F74FF'), v: 400, c: '#153A9E' }, { g: twin(gem('brilliant', '#FF6FB5')), v: 300, twice: true, c: '#A81F72' }, { g: pearl, v: 150, c: '#6E5470' }, { g: gem('wide', '#35D3E6', { deep: '#003A5C' }), v: 350, c: '#0B6A86' },
  { g: `${gem('brilliant', '#B9BEC9', { dull: 1, lit: .3, dim: .3, top: .1 })}<path d="M-3.4 -9.6L.6 -3.4L-2 .4L2.8 4L1.2 9.8" fill="none" stroke="#3A3F4C" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>`, fake: true, c: '#4B5060' }, { g: gem('step', '#12C27A', { deep: '#00301F' }), v: 500, c: '#07633F' }, { g: gem('trillion', '#B6E03A', { deep: '#1F3A00' }), v: 250, c: '#567512' }, { g: gem('brilliant', '#CFEFFF', { deep: '#3E6FB0', lit: .85, top: .55 }), v: 800, c: '#5B8FC4' }];
WEDGES.forEach((w) => { w.f = `<svg class="gem" viewBox="-13 -13 26 26" aria-hidden="true">${w.g}</svg>`; });
export const DIAMOND = WEDGES[11].f;
// tw = this round's twist. Double gems and All or nothing double what every gem pays. x = how far the prizes have climbed (wheel.climb in content.js).
export const gemPays = (w, tw, x = 1) => w.v * (tw === 'gems' || tw === 'risk' ? 2 : 1) * x;
export const wedgeTag = (w, tw, x) => (w.bonk ? 'BONK' : w.fake ? 'FAKE' : `${w.twice ? '2×' : ''}${gemPays(w, tw, x)}`);
// The wheel, drawn once. Wedge 0 starts at the top, under the pointer.
export function wheelSVG(tw, x) {
  const P = (r, d) => [Math.sin(d * Math.PI / 180) * r, -Math.cos(d * Math.PI / 180) * r].map((v) => v.toFixed(2)).join(' ');
  const id = `w${uid()}`;
  return `<svg viewBox="-101 -101 202 202" aria-hidden="true"><defs><radialGradient id="${id}" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient></defs>${WEDGES.map((w, i) => `<path d="M0 0L${P(100, i * 30 - 15)}A100 100 0 0 1 ${P(100, i * 30 + 15)}Z" fill="${w.c}" stroke="#fff" stroke-opacity=".34" stroke-width=".7"/>`).join('')}<circle r="100" fill="url(#${id})"/>${WEDGES.map((w, i) => `<g transform="rotate(${i * 30})"><g transform="translate(0 -79) scale(.95)">${w.g}</g><text y="-53" font-size="${wedgeTag(w, tw, x).length > 5 ? 8.2 : wedgeTag(w, tw, x).length > 3 ? 9.5 : 12}" class="wv" text-anchor="middle" fill="#fff">${wedgeTag(w, tw, x)}</text></g>`).join('')}<circle r="99" fill="none" stroke="#F6DFA6" stroke-width="1.8"/><circle r="23.5" fill="#F6DFA6"/><circle r="22" fill="#fff"/><g transform="scale(1.25)">${WEDGES[11].g}</g></svg>`;
}

/* ---------- the two teams ---------- */
// Eight people, four to a team, drawn from the shoulders up in a 100 by 100 box. m is the mouth: smile, grin or sing.
const INK = '#2A1A1F';
const MOUTH = {
  smile: `<path d="M-6.5 4.500Q0 10.5 6.5 4.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
  grin: '<path d="M-7.5 3.500H7.500Q6 12 0 12T-7.5 3.500Z" fill="#fff" stroke="#2A1A1F" stroke-width="1.6" stroke-linejoin="round"/>',
  sing: '<ellipse cy="7.5" rx="5.2" ry="6" fill="#5A1220"/><path d="M-4 10.500Q0 7.5 4 10.500Q2.5 13.3 0 13.500T-4 10.500Z" fill="#F2667A"/>',
  oops: `<path d="M-6 11Q0 4.5 6 11" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
};
const LOOKS = []; // what each of them wears, in the order they're drawn
const person = ({ skin, blush = '#E8674F', top, back = '', front = '', over = '', m = 'smile', brow = INK, bare }) => LOOKS.push({ skin, top, m }) && `${back}<path d="M-37 52C-37 30-20 23 0 23S37 30 37 52Z" fill="${top}"/><path d="M-7.5 10H7.500V24Q0 31-7.5 24Z" fill="${skin}"/><path d="M-7.5 15Q0 21 7.5 15V19Q0 25-7.5 19Z" fill="#000" opacity=".14"/><circle cx="-19" cy="-3" r="4.2" fill="${skin}"/><circle cx="19" cy="-3" r="4.2" fill="${skin}"/><path d="M-19-8C-19-24 19-24 19-8V-1C19 11 9 18 0 18S-19 11-19-1Z" fill="${skin}"/><g fill="${blush}" opacity=".32"><circle cx="-11.5" cy="3" r="3.8"/><circle cx="11.5" cy="3" r="3.8"/></g>${bare ? '' : `<circle cx="-7.5" cy="-3.5" r="2.3" fill="${INK}"/><circle cx="7.5" cy="-3.5" r="2.3" fill="${INK}"/><path d="M-11-9.500Q-7.5-12-4.5-10M4.5-10Q7.5-12 11-9.5" fill="none" stroke="${brow}" stroke-width="1.9" stroke-linecap="round"/>`}${MOUTH[m]}${front}${over}`;
const fringe = (c) => `<path d="M-21-3C-25-33 25-33 21-3C18-13 10-17 3-17C-4-11-15-11-21-3Z" fill="${c}"/>`;
export const PEOPLE = [[
  person({ skin: '#D9A072', top: '#fff', m: 'sing', back: '<path d="M-24-6C-26-36 26-36 24-6V24C24 34-24 34-24 24Z" fill="#2B1A1E"/>', front: fringe('#2B1A1E'), over: '<g fill="none" stroke="#FFD15C" stroke-width="2"><circle cx="-20" cy="6" r="4"/><circle cx="20" cy="6" r="4"/></g>' }),
  person({ skin: '#E2B08A', top: '#8E1238', m: 'grin', brow: '#9AA0AB', back: '<circle cy="-32" r="9.5" fill="#D5D9E0"/>', front: '<path d="M-21-4C-24-32 24-32 21-4C17-15 9-19 0-19S-17-15-21-4Z" fill="#E6E9EE"/>', over: '<g fill="#fff" fill-opacity=".28" stroke="#7A2430" stroke-width="1.9"><circle cx="-7.5" cy="-3.5" r="6"/><circle cx="7.5" cy="-3.5" r="6"/><path d="M-1.5-4H1.5"/></g><g fill="#fff"><circle cx="-10" cy="25.5" r="2.6"/><circle cx="-5.2" cy="28.2" r="2.6"/><circle cy="29.2" r="2.6"/><circle cx="5.2" cy="28.2" r="2.6"/><circle cx="10" cy="25.5" r="2.6"/></g>' }),
  person({ skin: '#8A5535', blush: '#C2432F', top: '#2F5FD0', front: '<g fill="#1D1418"><circle cx="-16" cy="-16" r="8"/><circle cx="-8" cy="-23" r="9"/><circle cx="3" cy="-25" r="9.5"/><circle cx="13" cy="-20" r="8.5"/><circle cx="18" cy="-12" r="6"/></g>', over: '<path d="M-23-3C-25-42 25-42 23-3" fill="none" stroke="#fff" stroke-width="4.2"/><rect x="-28" y="-10" width="9" height="16" rx="4.5" fill="#E5342B"/><rect x="19" y="-10" width="9" height="16" rx="4.5" fill="#E5342B"/>' }),
  person({ skin: '#C98F62', top: '#0E6B57', back: '<path d="M-20-2H20V-12H-20Z" fill="#2E2226"/>', front: '<path d="M-10 4.500Q-5-.5 0 2.500Q5-.5 10 4.500Q5 6.5 0 4.800Q-5 6.5-10 4.500Z" fill="#2E2226"/>', over: '<path d="M-21-11C-22-33 20-35 21-13Z" fill="#7A3B1E"/><path d="M-21-11C-10-17 12-18 29-10C20-8-8-9-21-11Z" fill="#5E2A13"/>' })
], [
  person({ skin: '#E3B48D', top: '#6B3FCB', m: 'grin', back: '<circle cx="-25" cy="-9" r="10.5" fill="#4A2618"/><circle cx="25" cy="-9" r="10.5" fill="#4A2618"/><circle cx="-18" cy="-14" r="4" fill="#FF5E7A"/><circle cx="18" cy="-14" r="4" fill="#FF5E7A"/>', front: '<path d="M-21-5C-24-33 24-33 21-5C19-11 17-14 14-15H-14C-17-14-19-11-21-5Z" fill="#4A2618"/>' }),
  person({ skin: '#B97A4E', top: '#F0572E', bare: 1, m: 'smile', front: '<path d="M-19-2C-18 6-12 4-8 1H8C12 4 18 6 19-2C21 14 10 23 0 23S-21 14-19-2Z" fill="#2B2024"/><path d="M-6 6.500Q0 12 6 6.500Q0 8-6 6.500Z" fill="#fff"/>', over: '<path d="M-19-7H19" stroke="#15151C" stroke-width="2"/><path d="M-15.5-8H-1.500V-4.500Q-2.5 1.5-8.5 1.500T-15.5-4.500ZM1.5-8H15.500V-4.500Q14.5 1.5 8.5 1.500T1.5-4.500Z" fill="#15151C"/><path d="M-13-6L-9-6L-12-1.500ZM4-6L8-6L5-1.500Z" fill="#fff" opacity=".35"/>' }),
  person({ skin: '#D7A077', top: '#C22E6A', m: 'smile', back: '<path d="M-26-4C-28-38 28-38 26-4C26 14 30 24 33 40H-33C-30 24-26 14-26-4Z" fill="#E8568F"/>', front: '<path d="M-24-3C-26-36 26-36 24-3C24 14 14 27 0 27S-24 14-24-3ZM-16.5-4C-16.5 9-8 17 0 17S16.5 9 16.5-4C16.5-20-16.5-20-16.5-4Z" fill="#F47BAB" fill-rule="evenodd"/>' }),
  person({ skin: '#F0C7A2', top: '#1F4E9E', m: 'sing', back: '<circle cy="-33" r="7.5" fill="#1D1A22"/>', front: '<path d="M-20-6C-23-32 23-32 20-6C16-12 8-15 0-15S-16-12-20-6Z" fill="#1D1A22"/>', over: '<path d="M-20.5-9C-13-17 13-17 20.5-9L19.8-15C12-22-12-22-19.8-15Z" fill="#FFD23F"/>' })
]];
// One face, or three of a team standing together. The box around it cuts them off at the chest.
export const face = (t, n = 0) => `<svg class="face" viewBox="-44 -46 88 88" aria-hidden="true">${PEOPLE[t][n % 4]}</svg>`;
export const crew = (t) => `<svg class="crew" viewBox="-78 -50 156 100" aria-hidden="true"><g transform="translate(-41 9) scale(.88)"><g class="bob">${PEOPLE[t][1]}</g></g><g transform="translate(41 9) scale(.88)"><g class="bob">${PEOPLE[t][2]}</g></g><g transform="translate(0 4)"><g class="bob">${PEOPLE[t][t ? 3 : 0]}</g></g></svg>`;
// The whole family at its desk, for the sides of the Chorus board. Each one can sing out, cheer with both arms up, or say oops: the mood is a class on the box around them (host.html).
export const family = (t) => PEOPLE[t].map((art, n) => {
  const { skin, top, m } = LOOKS[t * 4 + n], arm = (k) => `<g class="arm" style="--k:${k}"><path d="M${29 * k} 46Q${50 * k} 22 ${41 * k}-20" fill="none" stroke="${top}" stroke-width="13" stroke-linecap="round"/><circle cx="${40 * k}" cy="-29" r="8" fill="${skin}"/></g>`;
  return `<svg class="kin k${n}" viewBox="-46 -46 92 112" aria-hidden="true">${arm(-1)}${arm(1)}<path d="M-37 50H37V90H-37Z" fill="${top}"/>${art.replace(MOUTH[m], `<g class="m0">${MOUTH[m]}</g><g class="m1">${MOUTH.sing}</g><g class="m2">${MOUTH.oops}</g>`)}</svg>`;
}).join('') + '<i class="fdesk"></i>';
// A wrong answer.
export const CROSS = '<svg class="cross" viewBox="0 0 100 100" aria-hidden="true"><path d="M20 20L80 80M80 20L20 80" stroke="#fff" stroke-width="35" stroke-linecap="round"/><path d="M20 20L80 80M80 20L20 80" stroke="#E5231B" stroke-width="24" stroke-linecap="round"/></svg>';
// Doodle: a pencil with a face (its tip is at 0 0), and small pictures it can draw. d = the lines, in order, on a 100 by 100 sheet. c = its color in doodle-rules.js.
export const PENCIL_MAN = '<path d="M-15-96V-32L0 0L15-32V-96Z" fill="#FFC52E"/><path d="M5-96V-32L0 0L15-32V-96Z" fill="#EDA412"/><path d="M-15-32Q-10-37-5-32T5-32T15-32L0 0Z" fill="#FFE7C2"/><path d="M-5.200-11L0 0L5.200-11Q0-14-5.200-11Z" fill="#2B2030"/><path d="M-15-104H15V-94H-15Z" fill="#D9DEE8"/><path d="M-15-100.500H15M-15-97.500H15" stroke="#A9B1C2" stroke-width="1.200"/><path d="M-15-104V-112Q-15-121 0-121T15-112V-104Z" fill="#FF8FB4"/><g fill="#fff"><circle cx="-6" cy="-72" r="7"/><circle cx="7" cy="-72" r="7"/></g><g fill="#1D1D1F"><circle cx="-5" cy="-70" r="3.400"/><circle cx="6" cy="-70" r="3.400"/></g><path d="M-5-57Q.5-50 6-57" fill="none" stroke="#1D1D1F" stroke-width="2.600" stroke-linecap="round"/>';
export const PENCIL = `<svg class="pencil" viewBox="-62 -124 124 128" aria-hidden="true"><path d="M-46-1Q-34-13-24-2T-4-2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g transform="rotate(20)">${PENCIL_MAN}</g></svg>`;
export const DOODLES = [
  { n: 'CAT', c: 2, d: ['M21 46L18 15L38 27Q50 23 62 27L82 15L79 46Q86 82 50 85Q14 82 21 46', 'M38 46V52', 'M62 46V52', 'M46 60H54L50 65Z', 'M50 65Q49 73 41 71', 'M50 65Q51 73 59 71', 'M30 62L6 57', 'M30 68L8 73', 'M70 62L94 57', 'M70 68L92 73'] },
  { n: 'HOUSE', c: 1, d: ['M20 47V88H80V47', 'M8 54L50 14L92 54', 'M42 88V64H58V88', 'M64 54H73V63H64Z', 'M70 32V16H79V41'] },
  { n: 'FISH', c: 5, d: ['M70 50Q42 14 10 50Q42 86 70 50L92 30Q86 50 92 70L70 50', 'M27 44V47', 'M42 36Q51 50 42 64', 'M52 46Q55 50 52 54', 'M12 22Q16 16 20 22T28 22'] },
  { n: 'BALLOON', c: 6, d: ['M50 64Q22 46 26 28Q31 8 50 8Q69 8 74 28Q78 46 50 64', 'M45 71L50 64L55 71Z', 'M50 71Q41 79 50 86Q57 92 50 98', 'M60 18Q66 22 66 30'] },
  { n: 'SUN', c: 3, d: ['M50 31A19 19 0 1 1 49.900 31', 'M50 20V7', 'M71 29L81 19', 'M80 50H93', 'M71 71L81 81', 'M50 80V93', 'M29 71L19 81', 'M20 50H7', 'M29 29L19 19', 'M44 47V49', 'M56 47V49', 'M43 56Q50 63 57 56'] },
  { n: 'ICE CREAM', c: 8, d: ['M30 48L50 95L70 48', 'M26 48Q18 48 22 40Q22 10 50 10Q78 10 78 40Q82 48 74 48Q68 54 62 48Q56 54 50 48Q44 54 38 48Q32 54 26 48', 'M37 64L61 69', 'M42 77L65 59', 'M38 24L41 28', 'M56 20L60 23', 'M60 35L64 32'] }
];

/* ---------- the masks ---------- */
// A half mask on a face: eyes at -17 and 17. Five cuts, six colors, so everybody at the party looks different.
const CUTS = [
  'M0-9C10-20 34-22 46-13C47 4 38 18 22 18C11 18 6 11 0 8C-6 11-11 18-22 18C-38 18-47 4-46-13C-34-22-10-20 0-9Z',
  'M0-12C12-18 32-20 54-34C52-6 42 17 23 17C11 17 7 9 0 5C-7 9-11 17-23 17C-42 17-52-6-54-34C-32-20-12-18 0-12Z',
  'M0-20C8-14 14-18 24-18C36-18 44-14 48-8C46 10 36 20 23 20C12 20 7 13 0 20C-7 13-12 20-23 20C-36 20-46 10-48-8C-44-14-36-18-24-18C-14-18-8-14 0-20Z',
  'M0-14C6-24 16-26 22-20C28-28 42-26 46-14C46 6 38 18 22 18C12 18 6 10 0 8C-6 10-12 18-22 18C-38 18-46 6-46-14C-42-26-28-28-22-20C-16-26-6-24 0-14Z',
  'M0-16C14-16 30-20 47-16C48 0 42 16 26 19C14 20 8 10 0 24C-8 10-14 20-26 19C-42 16-48 0-47-16C-30-20-14-16 0-16Z'
];
const DYE = [['#F4E6D8', '#C9A98B'], ['#D8395F', '#7C0F2C'], ['#2A1B3D', '#8E6BC9'], ['#1F8F86', '#0B4A48'], ['#F2A65A', '#9A4E12'], ['#8EA8F0', '#33479C']];
const EYES = '<path d="M-28 0Q-18-10-7 0Q-17 7-28 0ZM28 0Q18-10 7 0Q17 7 28 0Z"/>';
let masks = 0;
function maskArt(i) {
  const k = i % CUTS.length, [c, d] = DYE[(i + Math.floor(i / CUTS.length)) % DYE.length], m = `rm${++masks}`;
  const deco = [
    `<path d="M-39-8Q-20-19-5-7M39-8Q20-19 5-7" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/><circle cy="-2" r="3" fill="${d}"/>`,
    `<path d="M-48-27Q-30-14-8-10M48-27Q30-14 8-10" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/><g fill="${d}"><circle cx="-46" cy="-22" r="1.900"/><circle cx="46" cy="-22" r="1.900"/></g>`,
    `<path d="M0-15L4-9 0-3-4-9Z" fill="${d}"/><path d="M-41-7Q-24-16-9-8M41-7Q24-16 9-8" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/>`,
    `<g fill="${d}"><circle cx="-22" cy="-15" r="2.3"/><circle cx="22" cy="-15" r="2.3"/><circle cx="-34" cy="-14" r="1.7"/><circle cx="34" cy="-14" r="1.7"/><circle cx="-11" cy="-14" r="1.7"/><circle cx="11" cy="-14" r="1.7"/></g>`,
    `<path d="M0-12V14M-42-11Q-22-13-7-9M42-11Q22-13 7-9" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/>`][k];
  const plume = k === 1 || k === 3 ? `<g transform="translate(${k === 1 ? 0 : 38} ${k === 1 ? -13 : -20}) rotate(${k === 1 ? 0 : 16})"><path d="M0 2C-10-10-9-26 1-36C9-26 9-10 0 2Z" fill="${d}"/><path d="M0 1Q-1-18 1-32" stroke="${c}" stroke-width="1.3" fill="none"/></g>` : '';
  return `<defs><mask id="${m}"><rect x="-60" y="-60" width="120" height="100" fill="#fff"/><g fill="#000">${EYES}</g></mask></defs>${plume}<g mask="url(#${m})"><path d="${CUTS[k]}" fill="${c}"/><path d="${CUTS[k]}" fill="#fff" opacity=".14" transform="translate(0 -3) scale(.94 .8)"/>${deco}</g><g fill="none" stroke="${d}" stroke-width="1.6">${EYES}</g>`;
}
export const mask = (i = 0) => `<svg class="mask1" viewBox="-58 -52 116 80" aria-hidden="true">${maskArt(i)}</svg>`;
// One of the team people at the party. The mask sits in a group of its own, so it can slip.
export const masked = (t, n, i) => `<g class="bob">${PEOPLE[t][n]}<g transform="translate(0 -3.5) scale(.45)"><g class="slip">${maskArt(i)}</g></g></g>`;
export const MASK = `<span class="ruseart">${mask(1)}</span>`;
