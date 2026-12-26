// The places in Differ. Each one is a picture of 600 by 400 with more things that can change than one round needs, so the same place plays differently every time.
// A scene is { name, moods, spots, draw, live }. draw(o) is the whole picture, drawn twice: once for each side. What can change asks o about itself:
//   o.v(id)            has this one changed on this side?
//   o.c(id, ...pairs)  its color, from one of these pairs. The other side gets the other color of the pair
//   o.t(id, ...list)   a color or thing that's picked for the round and is the same on both sides
//   o.m                the round's mood: the colors of the sky and the light
// spots says where each one is, [x, y, half its width, half its height], for the tap and the ring. The numbers are measured by check.mjs in the tests, which also makes sure every change is big enough to see on a phone.
// live is what moves: the same on both sides, and never on top of something that can change. No imports, so the tests can read it as it is.

/* ---------- the pencil box ---------- */
export const dk = (h, k = .2) => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
export const lt = (h, k = .3) => `#${[1, 3, 5].map((i) => { const n = parseInt(h.slice(i, i + 2), 16); return Math.round(n + (255 - n) * k).toString(16).padStart(2, '0'); }).join('')}`;
const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`, b = (x, y, w, h, f, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const l = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const at = (x, y, s, art, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${art}</g>`;
const flip = (art) => `<g transform="scale(-1 1)">${art}</g>`, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const INK = '#1D1D1F';
// Pairs that differ in more than hue, so nobody who sees colors differently is left out.
const RB = ['#E5342B', '#2F7FE0'], YP = ['#FFC52E', '#7A3FC0'], TO = ['#16897F', '#FF9A4D'], PN = ['#FF9CC4', '#2B4FA8'], WR = ['#FFF4DC', '#D9452E'], GY = ['#1F7A4D', '#FFD95C'], BW = ['#2B4FA8', '#FFF4DC'];

const sky = (o) => `<defs><linearGradient id="${o.id}s" x1="0" y1="0" x2="0" y2="1">${o.m.sky.map((x, i) => `<stop offset="${i / (o.m.sky.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient></defs>${b(0, 0, 600, 400, `url(#${o.id}s)`)}`;
const cloud = (x, y, s, f, a = .8) => at(x, y, s, `<g opacity="${a}">${b(-46, -14, 92, 28, f, 14)}${c(-12, -16, 20, f)}${c(16, -13, 15, f)}</g>`);
const star5 = (R, r = R * .45, n = 5) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z`;
const palm = (x, y, h, lean, s, f, nuts, trunk = '#8E5727') => `${l(`M${x} ${y}Q${x + lean * .2} ${y - h * .6} ${x + lean} ${y - h}`, trunk, 11 * s)}${at(x + lean, y - h, s, [-168, -128, -78, -30, 12, 52].map((a, i) => `<g transform="rotate(${a})">${p('M0 0Q34-26 78 6Q40-4 0 8Z', i % 2 ? f : dk(f, .18))}</g>`).join('') + (nuts ? c(-9, 11, 9.5, '#6B3A18') + c(9, 13, 9.5, '#7E4720') + c(0, 21, 9.5, '#5A2F12') : ''))}`;
const pot = (x, y, s, f) => at(x, y, s, `${p('M-20-30H20L14 0H-14Z', f)}${p('M4-30H20L14 0H6Z', dk(f))}${b(-23, -36, 46, 9, lt(f, .15), 3)}`);
const leaves = (x, y, s, f) => at(x, y, s, [-58, -28, 0, 28, 58].map((a, i) => `<g transform="rotate(${a})">${p('M0 0C-13-16-12-44 0-58C12-44 13-16 0 0Z', i % 2 ? f : dk(f, .16))}</g>`).join(''));
const blooms = (x, y, s, f) => at(x, y, s, [[-24, -30], [0, -44], [24, -30]].map(([a, d]) => `${l(`M0 0Q${a / 2} ${d / 2} ${a} ${d}`, '#2C7A4B', 4)}${[0, 72, 144, 216, 288].map((r) => `<circle r="7.500" cx="${a}" cy="${d - 8}" fill="${f}" transform="rotate(${r} ${a} ${d})"/>`).join('')}${c(a, d, 5, '#FFE9A8')}`).join(''));
// The cat turns up in several places. tail: 1 up, 0 round its feet.
const cat = (x, y, s, f, { tail = 1, shut = 0, bow = '', way = 1 } = {}) => at(x, y, s, `<g transform="scale(${way} 1)">${tail ? l('M24-6C48-8 44-34 38-46C34-56 44-62 48-56', f, 10) : l('M22-5Q34 4 8 4', f, 10)}${p('M-26 0C-30-34-14-48 0-48S30-34 26 0Z', f)}${p('M6 0C14-20 12-40 2-48C20-46 30-30 26 0Z', dk(f, .14))}${p('M-26-56L-24-86L-8-74H8L24-86L26-56C26-38 12-32 0-32S-26-38-26-56Z', f)}${p('M-22-79L-20-70L-13-73ZM22-79L20-70L13-73Z', '#FFB7A8')}${shut ? l('M-15-56q5 5 10 0M5-56q5 5 10 0', INK, 3) : c(-10, -57, 5, INK) + c(10, -57, 5, INK) + c(-8.5, -59, 1.6, '#fff') + c(11.5, -59, 1.6, '#fff')}${p('M-3.500-49H3.500L0-45Z', '#E0607C')}${l('M0-45q-4 5-8 1M0-45q4 5 8 1', INK, 2)}${l('M-18-49L-32-52M-18-46L-32-45M18-49L32-52M18-46L32-45', dk(f, .4), 1.4)}${bow ? p('M0-32L-15-40V-23ZM0-32L15-40V-23Z', bow) + c(0, -32, 4.5, dk(bow)) : ''}</g>`);
const bird = (x, y, s, f, way = 1) => at(x, y, s, `<g transform="scale(${way} 1)">${p('M-22 2Q-34-2-38-10Q-22-8-14-10Z', dk(f))}${e(0, 0, 21, 15, f)}${c(17, -13, 11, f)}${p('M26-15L38-11L26-7Z', '#FFB02E')}${c(20, -15, 2.6, INK)}${p('M-12-4Q0-10 10 0Q0 10-12-4Z', dk(f))}${l('M-3 14v8M6 14v8', '#C97A1A', 2.6)}</g>`);
const face = (x, y, s, skin, hair, kind = 0) => at(x, y, s, `${kind === 1 ? p('M-19 8C-26-26 26-26 19 8V16H-19Z', hair) : ''}${c(0, 0, 16, skin)}${kind === 2 ? p('M-18-4H22L16-8C14-20-14-20-16-6Z', hair) : p('M-16-1C-18-22 18-22 16-1C8-8-4-10-16-1Z', hair)}${c(-6, 2, 2.4, INK)}${c(6, 2, 2.4, INK)}${l('M-5 8q5 4.500 10 0', INK, 2.2)}`);
const sun = (x, y, r, f) => `${c(x, y, r * 1.7, f, 'opacity=".16"')}${c(x, y, r * 1.35, f, 'opacity=".22"')}${c(x, y, r, f)}`;
const twinkles = (L) => L.map(([x, y, r], i) => `<circle class="tw${i % 3}" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('');

/* ---------- 1. a street with a jeepney ---------- */
const DAY = { sky: ['#3D9BE8', '#BFE6FA'], far: '#7CC5DE', cloud: '#fff', orb: '#FFF1B0', road: '#5B6577', walk: '#D8CDBB', win: '#2F5C86', lit: '#FFE9A6', green: '#2FA05A' };
const DUSK = { sky: ['#5B3A8E', '#E8627A', '#FFC07A'], far: '#8C3E7B', cloud: '#FFC9B0', orb: '#FFE9A8', road: '#453A5C', walk: '#B98A86', win: '#43264F', lit: '#FFD35C', green: '#1F7A57' };
const NIGHT = { sky: ['#0E1B4D', '#2C4C9A', '#6C8FD8'], far: '#24397E', cloud: '#7E9BE0', orb: '#FFF6D8', road: '#242A47', walk: '#66709B', win: '#1B2656', lit: '#FFD35C', green: '#1E6B5C' };
const house = (x, y, w, h, f, roof) => `${b(x, y, w, h, f)}${b(x + w * .72, y, w * .28, h, dk(f, .13))}${roof}`;
const JEEP = {
  name: 'Jeepney street', moods: [DAY, DUSK, NIGHT],
  spots: { cloud: [205, 42, 45, 26, 'A cloud'], nuts: [544, 137, 21, 20, 'The coconuts'], bird: [300, 82, 34, 24, 'The bird on the wire'], pane: [66, 160, 20, 20, 'A window'], tank: [152, 87, 26, 21, 'The water tank'], awn: [92, 243, 74, 21, 'The awning'], horse: [465, 219, 21, 21, 'The horse on the hood'], bag: [251, 133, 34, 31, 'The luggage'], stripe: [333, 294, 170, 20, 'The stripe'], badge: [300, 262, 23, 22, 'The star on the side'], rider: [278, 217, 20, 20, 'A passenger'], hub: [214, 325, 21, 21, 'A wheel'], dog: [565, 347, 20, 26, 'The dog'], cone: [66, 345, 30, 28, 'The cone'], lamp: [416, 114, 32, 32, 'The street lamp'], door: [474, 170, 22, 28, 'The balcony door'] },
  draw(o) {
    const m = o.m, A = o.t('h1', '#F2B8A2', '#F6D48F', '#A9D6C2'), B = o.t('h2', '#8FB8E0', '#E9A0A8', '#F4E3C3'), D = o.t('h3', '#F0C987', '#B7A6DC', '#9CCFB1'), J = o.t('jeep', '#F4F0E6', '#FFD24A', '#D8E8F2'), stripe = o.c('stripe', RB, YP, TO), awn = o.c('awn', RB, TO, PN);
    const pane = (x, y, on) => `${b(x - 15, y - 19, 30, 38, dk(A, .3), 4)}${b(x - 11, y - 15, 22, 30, on ? m.lit : m.win, 2)}`, glass = (x) => `${b(x, 190, 56, 44, dk(m.win, .1), 6)}`;
    return sky(o) + sun(388, 62, 24, m.orb) + (o.v('cloud') ? '' : cloud(205, 52, .9, m.cloud)) + cloud(480, 40, .6, m.cloud, .6) + p('M0 190Q120 130 260 180T600 160V400H0Z', m.far)
      + (o.v('tank') ? '' : `${b(132, 76, 40, 28, '#8D98A8', 5)}${b(156, 76, 16, 28, '#6F7B8C', 5)}${l('M138 104v8M166 104v8', '#5A6472', 4)}${b(130, 70, 44, 9, '#A8B3C2', 4)}`)
      + house(28, 112, 158, 210, A, b(20, 104, 174, 12, dk(A, .3), 3)) + pane(66, 160, !o.v('pane')) + pane(108, 160, true) + pane(150, 160, false) + b(40, 262, 104, 60, dk(A, .5), 3) + b(46, 268, 60, 54, m.lit)
      + `${p('M32 226H152L162 260H22Z', awn)}${[0, 1, 2].map((i) => p(`M${52 + i * 40} 226H${72 + i * 40}L${69 + i * 47} 260H${45 + i * 47}Z`, '#FFFDF6')).join('')}`
      + house(196, 150, 160, 172, B, p('M188 152L276 106L364 152Z', dk(B, .34))) + [222, 276, 330].map((x) => `${b(x - 13, 168, 26, 34, m.win, 3)}`).join('')
      + house(410, 126, 128, 196, D, b(402, 118, 144, 12, dk(D, .3), 3)) + `${b(456, 146, 36, 50, o.v('door') ? '#fff' : dk(D, .55), 3)}${o.v('door') ? l('M474 150v42M460 170h28', dk(D, .3), 3) : c(485, 172, 2.6, '#FFD35C')}${b(442, 194, 64, 6, dk(D, .45))}${many(6, (i) => b(444 + i * 11.4, 176, 3, 20, dk(D, .45)))}`
      + palm(572, 322, 200, -28, .92, m.green, !o.v('nuts'))
      + b(0, 318, 600, 20, m.walk) + b(0, 336, 600, 64, m.road) + many(7, (i) => b(i * 96 + 8, 376, 50, 6, '#fff', 3, 'opacity=".55"'))
      + b(412, 130, 8, 192, '#2C3350', 2) + (o.v('lamp') ? `${p('M396 134H436L428 102H404Z', '#FFE28A')}${p('M392 104H440L416 88Z', '#2C3350')}` : `${c(416, 114, 18, '#FFE28A')}${c(416, 114, 28, '#FFE28A', 'opacity=".2"')}${b(404, 128, 24, 7, '#2C3350', 3)}`)
      + l('M0 92Q200 120 416 88M0 104Q200 132 416 100', '#2C3350', 2.4) + (o.v('bird') ? '' : bird(300, 82, .82, '#E9502F'))
      // the jeepney
      + e(320, 356, 180, 9, 'rgba(0,0,0,.28)') + b(178, 160, 210, 10, '#A8B3C2', 4) + l('M190 160v-14H374v14', '#8995A6', 4)
      + (o.v('bag') ? `${b(222, 118, 58, 42, '#C98A4B', 8)}${l('M236 118q15-18 30 0', '#7A4A20', 5)}${l('M222 134H280M222 146H280', '#8E5727', 3)}` : `${b(222, 122, 58, 38, '#C93A24', 6)}${b(262, 122, 18, 38, '#A02A18', 6)}${b(240, 114, 22, 10, '#7E1E10', 4)}${l('M251 124v34', '#FFD35C', 4)}`)
      + `${b(306, 132, 46, 28, o.t('box', '#D9A05B', '#7FB5D9'), 4)}${l('M329 132v28', '#fff', 4)}`
      + p('M168 178Q168 168 180 168H392Q402 168 406 178L420 236H480Q496 236 498 252V318H168Z', J) + p('M168 292H498V318H168Z', dk(J, .16)) + glass(186) + glass(250) + glass(314) + p('M378 190H394L408 234H378Z', dk(m.win, .1))
      + face(336, 217, .95, '#C98A5B', '#2B1A12', 1) + (o.v('rider') ? '' : face(278, 217, .95, '#E2B08A', '#3A2216', 0)) + face(392, 218, .8, '#D49A6A', '#E5342B', 2) + b(168, 232, 252, 7, dk(J, .2))
      + `${b(168, 284, 262, 18, stripe)}${p('M430 284H498V296H444Z', stripe)}` + [[210, 262], [390, 262]].map(([x, y]) => c(x, y, 9, '#FFB02E')).join('')
      + (o.v('badge') ? c(300, 262, 17, '#E5342B') + c(300, 262, 8, '#fff') : `<g transform="translate(300 262)">${p(star5(20), '#E5342B')}</g>`)
      + (o.v('horse') ? '' : at(462, 234, .9, p('M-16 2V-8C-16-20-6-22 0-24L6-38L14-30L24-24L22-18L12-18C12-8 16-4 20 2Z', '#7D8CA0') + p('M0-24L6-38L4-20L-8-8Z', '#59677B')))
      + c(486, 266, 13, '#FFF6C9') + c(486, 266, 7, '#FFD35C') + b(488, 300, 22, 14, '#8995A6', 5) + [214, 440].map((x, i) => `${c(x, 326, 29, '#1B1D2A')}${i ? c(x, 326, 14, '#C9D3DF') + c(x, 326, 5, '#59677B') : o.v('hub') ? `<g transform="translate(${x} 326)">${p(star5(19, 8), '#FFC52E')}</g>` : c(x, 326, 14, '#C9D3DF') + c(x, 326, 5, '#59677B')}`).join('')
      + (o.v('cone') ? '' : `${p('M56 322H76L86 362H46Z', '#FF7A2E')}${p('M53 334H79L82 346H50Z', '#fff')}${b(40, 360, 52, 8, '#D9531A', 3)}`)
      + at(536, 372, .86, `${o.v('dog') ? l('M22-20Q38-22 40-8', '#C98A4B', 8) : l('M22-22Q42-32 38-52', '#C98A4B', 8)}${b(-24, -34, 50, 24, '#C98A4B', 12)}${b(-20, -16, 9, 18, '#A86F36', 4)}${b(12, -16, 9, 18, '#A86F36', 4)}${c(-28, -42, 16, '#C98A4B')}${p('M-24-56Q-8-56-14-32Q-24-36-24-56Z', '#7A4A20')}${e(-42, -38, 9, 6, '#E9C08E')}${c(-48, -40, 3.4, INK)}${c(-31, -46, 2.6, INK)}`);
  },
  live: (m) => `${[0, 1, 2].map((i) => `<circle class="puff" style="--i:${i}" cx="156" cy="312" r="8" fill="#fff"/>`).join('')}${m === NIGHT ? twinkles([[60, 30, 2], [118, 52, 1.6], [270, 24, 1.8], [560, 70, 1.6], [330, 40, 1.4]]) : ''}`
};

/* ---------- 2. the sari-sari store ---------- */
const jar = (x, y, f, k = 0) => `${b(x - 14, y - 32, 28, 32, '#E8F6FA', 5)}${b(x - 12, y - (k ? 14 : 24), 24, k ? 12 : 22, f, 3)}${b(x - 15, y - 39, 30, 9, '#C93A24', 3)}`;
const bottle = (x, y, f, h = 44) => `${p(`M${x - 9} ${y}V${y - h * .6}Q${x - 9} ${y - h * .72} ${x - 4} ${y - h * .78}V${y - h}H${x + 4}V${y - h * .78}Q${x + 9} ${y - h * .72} ${x + 9} ${y - h * .6}V${y}Z`, f)}${b(x - 9, y - h * .48, 18, h * .24, '#FFFDF6')}`;
const can = (x, y, f) => `${b(x - 11, y - 28, 22, 28, f, 3)}${b(x - 11, y - 20, 22, 10, '#FFFDF6')}${b(x - 11, y - 29, 22, 4, '#C9D3DF', 2)}`;
const STORE = {
  name: 'Sari-sari store', moods: [{ sky: ['#53B6E8', '#D9F3F2'], wall: '#57B7A6', in: '#4A2E1C', ground: '#D9B27C', leaf: '#2FA05A' }, { sky: ['#F0755A', '#FFD08A'], wall: '#E0A33C', in: '#4B2030', ground: '#B97A5A', leaf: '#23795A' }, { sky: ['#182A63', '#4F77C8'], wall: '#C85F7E', in: '#2A1A3C', ground: '#5F5A8C', leaf: '#1E6B5C' }],
  spots: { bulb: [300, 132, 28, 24, 'The light bulb'], sachet: [170, 172, 31, 20, 'The snack packs'], jar: [212, 225, 20, 23, 'A jar'], bot: [374, 161, 43, 27, 'The bottles'], tins: [262, 142, 27, 20, 'The tins'], fan: [424, 223, 25, 25, 'The fan'], cat: [491, 92, 20, 27, 'The cat on the roof'], stool: [116, 338, 32, 32, 'The stool'], ice: [494, 322, 46, 30, 'The ice chest'], kite: [70, 62, 28, 35, 'The kite'], plant: [45, 235, 49, 39, 'The flowers'], roof: [300, 79, 31, 24, 'The roof patch'], bike: [379, 341, 26, 26, 'The ball'], broom: [551, 274, 25, 63, 'The broom'], bread: [330, 231, 32, 20, 'The bread'], shirt: [571, 162, 33, 33, 'The washing'], crate: [246, 329, 39, 38, 'The crate'] },
  draw(o) {
    const m = o.m, tin = o.t('tin', '#D9452E', '#2F7FE0', '#FFB02E'), chest = o.c('ice', RB, PN, TO), roof = o.t('roof', '#C9553A', '#4F8FB5', '#7D8CA0'), W = m.wall;
    return sky(o) + cloud(210, 34, .7, '#fff', .7) + cloud(420, 30, .6, '#fff', .55)
      + `<g transform="translate(70 62) rotate(24)">${l('M0 34Q22 66 4 100T20 150', '#fff', 2.4)}${o.v('kite') ? p('M0-34L26 0L0 34L-26 0Z', '#FFD95C') + p('M0-34L26 0H0Z', '#F2B21C') + p('M0 34L-26 0H0Z', '#F2B21C') : p('M0-34L26 0L0 34L-26 0Z', '#E5342B') + p('M0-34L26 0H0Z', '#A81F2E') + p('M0 34L-26 0H0Z', '#A81F2E')}</g>`
      + p('M0 214Q60 176 130 206V320H0ZM600 214Q560 186 500 206V320H600Z', m.leaf) + p('M0 236Q50 206 130 236V320H0ZM600 236Q560 206 490 236V320H600Z', dk(m.leaf, .2)) + b(0, 304, 600, 96, m.ground) + b(0, 304, 600, 9, lt(m.ground, .25))
      + l('M524 134H600', '#fff', 2.4) + b(522, 100, 7, 208, '#8E5727') + (o.v('shirt') ? p('M552 134H592V150L584 152V190H574L572 162L570 190H560V152L552 150Z', '#2B4FA8') : p('M556 134H586L600 150L590 160L586 156V190H556V156L552 160L542 150Z', '#FFF4DC') + b(556, 166, 30, 8, '#E5342B'))
      // the store
      + b(96, 104, 410, 206, W) + many(12, (i) => b(96 + i * 35, 104, 3, 206, dk(W, .1))) + b(134, 116, 338, 128, m.in, 4) + b(134, 184, 338, 6, '#9A6636') + b(134, 116, 338, 10, dk(m.in, .35))
      + l('M300 104v12', '#fff', 3) + (o.v('bulb') ? `${p('M280 136H320L312 116H288Z', '#2FA05A')}${c(300, 138, 8, '#FFF3B0')}` : `${c(300, 128, 24, '#FFE28A', 'opacity=".28"')}${c(300, 130, 12, '#FFF3B0')}${b(294, 112, 12, 9, '#59677B', 2)}`)
      + l('M142 128H200', '#C9D3DF', 3) + many(4, (i) => { const n = o.v('sachet') ? 2 : 3; return many(n, (k) => b(144 + i * 14, 130 + k * 17, 11, 15, ['#E5342B', '#FFC52E', '#2FA84F', '#2F7FE0'][(i + k * 2) % 4], 2)); })
      + (o.v('tins') ? can(238, 184, tin) + can(262, 184, tin) + can(286, 184, tin) + can(310, 184, tin) : can(238, 184, tin) + can(262, 184, tin) + can(286, 184, tin) + can(310, 184, tin) + can(250, 156, tin) + can(274, 156, tin))
      + [344, 364, 384, 404].map((x) => bottle(x, 184, o.v('bot') ? '#7A3F12' : '#2FA88F', 46)).join('') + [432, 454].map((x) => `${b(x - 9, 150, 18, 34, '#FFC52E', 2)}${b(x - 9, 160, 18, 9, '#C93A24')}`).join('')
      + jar(160, 246, '#F27BB0') + (o.v('jar') ? '' : jar(212, 246, '#FFB02E')) + jar(256, 246, '#2FA84F', 1) + (o.v('bread') ? `${e(330, 236, 26, 11, '#C97A2E')}${l('M314 232l5 8M326 230l5 9M338 231l5 8', '#FFE0A8', 3)}` : [[316, 238], [344, 238], [330, 228]].map(([x, y]) => `${e(x, y, 14, 10, '#D98E3E')}${e(x - 3, y - 4, 6, 3, '#F4C282')}`).join(''))
      + (o.v('fan') ? '' : `${b(420, 238, 8, 12, '#59677B')}${c(424, 222, 21, '#DCE6EE')}${c(424, 222, 17, '#8FB2C8')}${[0, 120, 240].map((r) => `<ellipse cx="424" cy="213" rx="6" ry="9" fill="#fff" transform="rotate(${r} 424 222)"/>`).join('')}${c(424, 222, 4, '#59677B')}`)
      + b(122, 244, 362, 14, '#B87A41', 3) + b(122, 244, 362, 5, '#D99E62', 3) + b(134, 262, 338, 48, dk(W, .16))
      + many(6, (i) => p(`M${150 + i * 54} 270h40v32h-40z`, dk(W, .24)))
      + p('M76 108L112 56H490L526 108Z', roof) + many(13, (i) => l(`M${118 + i * 30.8} 58L${88 + i * 35.6} 106`, dk(roof, .18), 3)) + b(72, 104, 458, 8, dk(roof, .35), 3) + (o.v('roof') ? '' : `<g transform="rotate(-6 300 78)">${b(276, 62, 48, 32, '#FFE9B8', 2)}${b(276, 62, 48, 32, 'none', 2, 'stroke="#8E5727" stroke-width="3"')}</g>`)
      + cat(508, 108, .62, o.t('cat', '#F08A3C', '#3A3A44', '#F2E3C9'), { tail: !o.v('cat'), way: -1 }) + l('M476 108H536', dk(roof, .35), 8)
      // in front
      + pot(44, 300, .95, '#C9553A') + (o.v('plant') ? leaves(44, 266, .95, '#2FA84F') : blooms(44, 268, 1.15, '#FF6FA8'))
      + `${o.v('stool') ? `${b(88, 310, 56, 11, '#C98A4B', 5)}${l('M98 320L92 362M134 320L140 362M96 342H136', '#8E5727', 7)}` : `${b(88, 310, 56, 12, '#2F7FE0', 5)}${p('M94 322H138L144 362H132L128 334H104L100 362H88Z', '#1E5FB0')}`}`
      + (o.v('crate') ? `${b(212, 318, 68, 44, '#B87A41', 3)}${l('M212 333H280M212 348H280', '#8E5727', 3)}` : `${[222, 238, 254, 270].map((x) => bottle(x, 336, '#7A3F12', 40)).join('')}${b(212, 318, 68, 44, '#D9452E', 3)}${b(220, 330, 52, 9, '#A02A18', 3)}`)
      + (o.v('bike') ? '' : `${c(380, 340, 21, '#FF8A3D')}${l('M359 340H401M380 319V361M366 325Q380 340 366 355M394 325Q380 340 394 355', '#5A2F12', 2.6)}`)
      + `${b(452, 290, 84, 58, chest, 6)}${b(516, 290, 20, 58, dk(chest), 6)}${b(448, 280, 92, 16, '#FFFDF6', 6)}${b(480, 310, 28, 8, '#FFFDF6', 3)}`
      + (o.v('broom') ? '' : `<g transform="rotate(9 560 270)">${b(557, 214, 6, 72, '#8E5727', 3)}${p('M548 284H572L580 330H540Z', '#E9B44C')}${l('M552 296L548 328M560 296V328M568 296L572 328', '#B9801F', 2.6)}${b(546, 280, 28, 8, '#C93A24', 3)}</g>`);
  },
  live: () => [[330, 110], [270, 140], [312, 152]].map(([x, y], i) => `<circle class="moth" style="--i:${i}" cx="${x}" cy="${y}" r="2.600" fill="#fff"/>`).join('')
};

/* ---------- 3. the beach ---------- */
const crab = (x, y, s, f) => at(x, y, s, `${l('M-16-6L-28-18M16-6L28-18M-14 2L-26 8M14 2L26 8M-10 6L-18 14M10 6L18 14', f, 4)}${c(-30, -22, 7, f)}${c(30, -22, 7, f)}${p('M-30-22L-34-32L-26-30ZM30-22L34-32L26-30Z', '#F6E1B5')}${e(0, 0, 20, 13, f)}${l('M-6-10V-18M6-10V-18', f, 3)}${c(-6, -20, 4, '#fff')}${c(6, -20, 4, '#fff')}${c(-6, -20, 2, INK)}${c(6, -20, 2, INK)}`);
const BEACH = {
  name: 'The beach', moods: [{ sky: ['#2F9BE6', '#C9EFFA'], orb: '#FFF1B0', sea: '#19A7C4', sea2: '#0E86AE', sand: '#F6DDA4', far: '#3E8F7A', leaf: '#2FA05A' }, { sky: ['#6A3D9A', '#F0657A', '#FFC87A'], orb: '#FFE9A8', sea: '#C45A8A', sea2: '#8E3F86', sand: '#E9A97C', far: '#5E2F6E', leaf: '#23614F' }, { sky: ['#0E1B4D', '#3B63B8'], orb: '#FFF6D8', sea: '#2558A6', sea2: '#173C80', sand: '#8F95BE', far: '#16285E', leaf: '#1E5B5C' }],
  spots: { sail: [257, 129, 35, 66, 'The sail'], hut: [482, 184, 35, 22, 'The window of the hut'], orb: [382, 60, 58, 59, 'The sun'], gull: [112, 61, 41, 20, 'The seagull'], island: [73, 161, 55, 29, 'The island'], nuts: [562, 119, 22, 20, 'The coconuts'], crab: [328, 315, 39, 27, 'The crab'], ball: [204, 349, 29, 29, 'The beach ball'], castle: [98, 264, 20, 20, 'The sandcastle flag'], umb: [402, 234, 65, 25, 'The umbrella'], towel: [394, 358, 54, 20, 'The towel'], fish: [38, 232, 38, 29, 'The fish'], star: [258, 374, 25, 25, 'The starfish'], bucket: [41, 354, 27, 29, 'The bucket'], steps: [508, 264, 26, 31, 'The ladder'], shades: [516, 325, 29, 24, 'The drink'] },
  draw(o) {
    const m = o.m, sail = o.c('sail', RB, YP, TO), umb = o.c('umb', RB, PN, TO), hull = o.t('hull', '#FFFDF6', '#FFD95C', '#8FD8E8'), H = '#B87A41';
    return sky(o) + sun(382, 60, o.v('orb') ? 19 : 32, m.orb) + cloud(280, 40, .7, '#fff', .6) + cloud(520, 34, .6, '#fff', .5)
      + (o.v('gull') ? '' : l('M80 68Q96 44 112 62Q128 44 144 60', '#fff', 8))
      + (o.v('island') ? `${p('M24 188Q70 166 118 188Z', m.far)}` : `${p('M20 188Q36 136 66 142Q84 124 100 150Q120 160 124 188Z', m.far)}${p('M66 142Q84 124 100 150Q120 160 124 188H84Q90 160 66 142Z', dk(m.far, .2))}`)
      + b(0, 186, 600, 110, m.sea) + b(0, 186, 600, 5, lt(m.sea, .4)) + p('M0 236Q75 226 150 236T300 236T450 236T600 236V300H0Z', m.sea2, 'opacity=".55"')
      + (o.v('fish') ? '' : `<g transform="translate(44 228) rotate(-26)">${e(0, 0, 23, 12, '#FFB02E')}${p('M-20 0L-38-14V14Z', '#F07F1A')}${c(12, -3, 3, INK)}${p('M-4-11L6-22L10-9Z', '#F07F1A')}</g>${l('M20 252Q44 242 70 252', '#fff', 4)}`)
      // the bangka
      + l('M222 60V214', '#6B3A18', 6) + p('M226 66Q286 120 288 190H226Z', sail) + p('M226 128Q270 134 284 160L288 190H226Z', dk(sail, .16)) + p('M218 78Q180 130 172 190H218Z', '#FFFDF6') + l('M140 214L306 214M150 204V226M294 204V226', '#8E5727', 6) + p('M126 208Q150 236 222 236T320 204Q300 214 222 214T126 208Z', hull) + p('M126 208Q150 236 222 236T320 204Q306 222 222 225T126 208Z', dk(hull, .22)) + b(132, 236, 180, 6, '#6B3A18', 3)
      + p('M0 284Q90 262 190 282T400 274T600 262V400H0Z', '#fff', 'opacity=".75"') + p('M0 292Q90 270 190 290T400 282T600 270V400H0Z', m.sand) + p('M0 352Q180 330 340 356T600 346V400H0Z', dk(m.sand, .07))
      // the hut
      + l('M440 230V288M526 230V288', '#6B3A18', 9) + b(430, 142, 106, 92, H) + many(6, (i) => l(`M${438 + i * 18} 146V230`, dk(H, .16), 3)) + b(424, 228, 118, 9, '#6B3A18', 3) + p('M404 152L444 88H522L562 152Z', '#D9A84E') + p('M404 152L444 88H456L424 152ZM484 152V88H498L506 152Z', '#B9862E') + b(402, 146, 162, 9, '#9A6A20', 4)
      + (o.v('hut') ? `${b(460, 168, 44, 32, '#FFE28A', 3)}${l('M482 168V200M460 184H504', '#6B3A18', 4)}` : `${b(460, 168, 44, 32, '#3A2216', 3)}${p('M456 166H508L514 184H450Z', '#D9A84E')}`)
      + (o.v('steps') ? l('M496 236L488 288M518 236L526 288M494 246H520M492 262H522M490 278H524', '#6B3A18', 5) : `${p('M488 288V272H502V256H514V238H530V288Z', '#8E5727')}`)
      + palm(588, 300, 196, -26, .95, m.leaf, !o.v('nuts'))
      + l('M402 218V322', '#FFFDF6', 7) + p('M340 256Q402 184 464 256Z', umb) + p('M362 256Q376 212 402 220V256ZM402 220Q428 212 442 256H422Z', '#FFFDF6') + c(402, 217, 5, dk(umb))
      + (o.v('towel') ? `${p('M344 342H430L444 372H350Z', '#FFC52E')}${p('M344 342H362L370 372H350Z', '#E5342B')}${p('M412 342H430L444 372H424Z', '#E5342B')}` : `${p('M344 342H430L444 372H350Z', '#2B4FA8')}${p('M372 342H386L394 372H378ZM400 342H414L426 372H410Z', '#FFFDF6')}`)
      + (o.v('crab') ? '' : crab(328, 322, .95, '#E5442B'))
      // the sandcastle
      + `${b(70, 316, 64, 32, dk(m.sand, .2), 3)}${b(76, 294, 20, 30, dk(m.sand, .14))}${b(108, 294, 20, 30, dk(m.sand, .26))}${p('M72 296H100L86 276ZM104 296H132L118 276Z', dk(m.sand, .34))}${p('M94 348V334a8 8 0 0 1 16 0V348Z', dk(m.sand, .5))}` + (o.v('castle') ? '' : `${l('M86 278V250', '#6B3A18', 3.6)}${p('M87 250L114 259L87 269Z', '#E5342B')}`)
      + (o.v('bucket') ? '' : `${l('M26 344Q42 318 58 344', '#FFFDF6', 4)}${p('M22 344H62L56 378H28Z', '#2F7FE0')}${p('M48 344H62L56 378H48Z', '#1E5FB0')}${b(19, 340, 46, 8, '#7DB2FF', 3)}`)
      + (o.v('ball') ? `${c(204, 348, 25, '#fff')}${p('M204 323A25 25 0 0 1 229 348H204ZM204 373A25 25 0 0 1 179 348H204Z', '#7A3FC0')}` : `${c(204, 348, 25, '#fff')}${p('M204 323Q222 348 204 373Q186 348 204 323Z', '#E5342B')}${p('M185 332Q198 348 185 364A25 25 0 0 1 185 332ZM223 332Q210 348 223 364A25 25 0 0 0 223 332Z', '#FFC52E')}`)
      + `<g transform="translate(256 374) rotate(12)">${o.v('star') ? '' : `${p(star5(23, 10), '#2B4FA8')}${c(0, 0, 4.500, '#FFFDF6')}`}</g>`
      + `${c(516, 356, 23, '#8E5727')}${e(516, 342, 20, 9, '#FFFDF6')}${o.v('shades') ? `${l('M516 342L516 318', '#6B3A18', 3.4)}${p('M490 322Q516 292 542 322Z', '#F27BB0')}` : l('M514 342L526 312L538 308', '#E5342B', 5)}`;
  },
  live: () => `${[[108, 262], [420, 206], [360, 252], [560, 214]].map(([x, y], i) => `<path class="glint" style="--i:${i}" d="M${x} ${y}h34" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('')}`
};

/* ---------- 4. the kitchen ---------- */
const KITCHEN = {
  name: 'The kitchen', moods: [{ wall: '#BFE3DA', tile: '#A8D3C8', cab: '#2F7F78', out: ['#58B7EA', '#D9F3FA'], top: '#F4EAD8', floor: '#D9A26C' }, { wall: '#F7DFA8', tile: '#EBCB85', cab: '#C9553A', out: ['#F0755A', '#FFD08A'], top: '#FFF6E6', floor: '#9C6B4A' }, { wall: '#D6CBEF', tile: '#C2B3E3', cab: '#4B4A9C', out: ['#14235A', '#4F77C8'], top: '#F7F0FF', floor: '#6E5A8C' }],
  spots: { clock: [84, 61, 22, 24, 'The clock'], view: [304, 89, 27, 34, 'Outside the window'], pan: [495, 84, 31, 46, 'The frying pan'], ladle: [562, 98, 22, 24, 'The ladle'], kettle: [461, 205, 55, 20, 'The kettle'], fruit: [212, 192, 32, 20, 'The fruit bowl'], tap: [305, 201, 21, 29, 'The tap'], cat: [96, 342, 21, 23, 'The cat'], towel: [465, 280, 23, 27, 'The towel'], knob: [260, 285, 42, 28, 'The cupboard'], mug: [54, 133, 24, 20, 'A mug'], plate: [116, 125, 25, 25, 'The plate'], plant: [370, 111, 29, 27, 'The plant'], fish: [554, 213, 21, 20, 'The jar'], rug: [312, 372, 82, 20, 'The rug'], mouse: [559, 359, 40, 22, 'The mouse'], book: [134, 211, 21, 26, 'The books'] },
  draw(o) {
    const m = o.m, C = m.cab, mug = o.c('mug', RB, YP, TO), towel = o.c('towel', RB, YP, TO), rug = o.t('rug', '#D9452E', '#2B4FA8', '#16897F');
    return `<defs><linearGradient id="${o.id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${m.out[0]}"/><stop offset="1" stop-color="${m.out[1]}"/></linearGradient></defs>` + b(0, 0, 600, 400, m.wall) + many(5, (r) => many(13, (i) => b(i * 50 - (r % 2 ? 25 : 0), 150 + r * 16, 48, 14, m.tile, 2)))
      + b(0, 324, 600, 76, m.floor) + many(7, (i) => l(`M${i * 100} 324L${i * 120 - 60} 400`, dk(m.floor, .12), 3))
      // the window
      + b(232, 34, 170, 118, '#FFFDF6', 5) + b(242, 44, 150, 98, `url(#${o.id}s)`) + (o.v('view') ? `${p('M242 142V116Q300 92 392 120V142Z', '#2FA05A')}${b(286, 84, 36, 34, '#F6D48F')}${p('M280 86L304 62L328 86Z', '#C93A24')}${b(298, 98, 12, 20, '#6B3A18')}` : `${p('M242 142V116Q300 92 392 120V142Z', '#2FA05A')}${b(300, 90, 8, 30, '#6B3A18')}${c(304, 82, 23, '#1F7A4D')}${c(296, 76, 9, '#3FA86B')}`) + b(242, 88, 150, 5, '#FFFDF6') + b(340, 44, 5, 98, '#FFFDF6') + b(224, 148, 186, 10, '#E9DCC4', 3)
      + pot(370, 148, .62, '#C9553A') + (o.v('plant') ? blooms(370, 128, .66, '#FFC52E') : `${e(370, 112, 14, 21, '#1F7A4D')}${l('M370 96V128M362 100V124M378 100V124', '#8FD4A5', 2)}`)
      // clock, shelf
      + c(86, 62, 31, C) + c(86, 62, 25, '#FFFDF6') + l(o.v('clock') ? 'M86 62L68 62M86 62L86 78' : 'M86 62V44M86 62L100 70', INK, 4.5) + c(86, 62, 3.5, '#E5342B')
      + b(18, 148, 136, 9, dk(C, .1), 3) + b(28, 156, 8, 14, dk(C, .3)) + b(136, 156, 8, 14, dk(C, .3)) + `${b(34, 118, 26, 30, mug, 5)}${l('M60 124q12 0 11 9t-11 9', mug, 5)}`
      + (o.v('plate') ? `${c(116, 124, 25, '#FFFDF6')}${c(116, 124, 16, '#2F7FE0')}${c(116, 124, 9, '#FFFDF6')}` : `${c(116, 124, 25, '#FFFDF6')}${c(116, 124, 19, 'none', 'stroke="#E5342B" stroke-width="3"')}`)
      // hanging pans
      + b(434, 38, 156, 7, '#59677B', 3) + (o.v('pan') ? '' : `${l('M494 44V74', '#2C3350', 7)}${c(494, 98, 27, '#2C3350')}${c(494, 98, 20, '#454F73')}`) + `${l('M448 44V66', '#8E5727', 6)}${b(434, 64, 28, 38, '#C9D3DF', 4)}${many(3, (i) => many(4, (k) => c(441 + i * 7, 72 + k * 7, 1.6, '#59677B')))}` + (o.v('ladle') ? `${l('M562 44V80', '#59677B', 5)}${b(549, 78, 26, 40, '#8995A6', 4)}${l('M557 84V112M567 84V112', '#59677B', 4)}` : `${l('M562 44V92', '#59677B', 5)}${p('M544 94H580a18 18 0 0 1-36 0Z', '#8995A6')}`)
      // the counter
      + b(0, 232, 600, 14, m.top) + b(0, 243, 600, 5, dk(m.top, .18)) + b(0, 248, 600, 80, C) + b(0, 320, 600, 10, dk(C, .4)) + [14, 114, 214].map((x, i) => `${b(x, 256, 92, 58, lt(C, .1), 4)}${i === 2 ? (o.v('knob') ? `${b(x + 8, 262, 76, 46, dk(C, .5), 3)}${b(x + 16, 280, 18, 28, '#FFC52E', 3)}${b(x + 40, 274, 14, 34, '#E5342B', 3)}${b(x + 60, 284, 18, 24, '#FFFDF6', 3)}` : `${b(x + 8, 264, 76, 42, C, 3)}${c(x + 74, 285, 4.5, '#FFD35C')}`) : `${b(x + 8, 264, 76, 42, C, 3)}${c(x + 74, 285, 4.5, '#FFD35C')}`}`).join('')
      + b(538, 256, 52, 58, lt(C, .1), 4) + b(545, 264, 38, 42, C, 3) + c(552, 285, 4.5, '#FFD35C')
      + b(270, 226, 96, 9, '#8995A6', 4) + (o.v('tap') ? '' : l('M318 228V196Q318 180 302 180Q292 180 292 194', '#8995A6', 9))
      // the stove
      + b(402, 236, 126, 86, '#EFF3F7', 5) + b(402, 226, 126, 11, '#2C3350', 3) + [420, 442, 488, 510].map((x) => c(x, 249, 5, '#2C3350')).join('') + b(416, 262, 98, 50, '#2C3350', 5) + b(422, 268, 86, 38, '#59677B', 3) + b(430, 256, 70, 6, '#8995A6', 3) + `${p('M446 256H484V302H446Z', towel)}${b(446, 288, 38, 6, '#FFFDF6')}`
      + `${p('M434 226Q428 188 462 188T490 226Z', o.t('kettle', '#E5342B', '#F2B21C', '#2F7FE0'))}${o.v('kettle') ? l('M436 214L416 196', '#59677B', 9) + l('M446 190Q462 162 480 190', INK, 5) : l('M488 214L508 196', '#59677B', 9) + l('M446 190Q462 162 480 190', INK, 5)}${c(462, 187, 5, INK)}`
      // on the counter
      + many(4, (i) => { const L = [['#E5342B', 42], ['#FFC52E', 36], ['#2B4FA8', 44], ['#16897F', 38]], k = o.v('book') && i > 1 ? null : L[i]; return k ? `${b(84 + i * 17, 232 - k[1], 15, k[1], k[0], 2)}${b(87 + i * 17, 238 - k[1], 9, 5, '#FFFDF6')}` : ''; })
      + [[198, 204, o.v('fruit') ? '#7A3FC0' : '#FF8A1F'], [226, 204, o.v('fruit') ? '#7A3FC0' : '#FF8A1F'], [212, 191, o.v('fruit') ? '#7A3FC0' : '#FF8A1F']].map(([x, y, f]) => `${c(x, y, 14, f)}${c(x - 4, y - 5, 3.4, '#fff', 'opacity=".5"')}`).join('') + p('M178 206H246Q242 232 224 232H200Q182 232 178 206Z', '#FFFDF6') + p('M181 216H243L240 222H184Z', '#2F7FE0')
      + `${b(534, 190, 40, 42, '#E8F6FA', 7)}${b(536, 184, 36, 10, '#8E5727', 4)}${o.v('fish') ? `${b(538, 206, 32, 22, '#7A3F12', 3)}` : `${b(538, 198, 32, 30, '#FFC98A', 3)}${[[546, 206], [560, 208], [552, 220], [564, 222]].map(([x, y]) => c(x, y, 4.6, '#B5703A')).join('')}`}`
      // on the floor
      + e(312, 372, 104, 17, rug) + (o.v('rug') ? e(312, 372, 62, 10, '#FFFDF6') + e(312, 372, 40, 6, rug) : many(7, (i) => e(240 + i * 24, 372, 6, 4.4, '#FFFDF6')))
      + cat(96, 384, .98, o.t('cat', '#F08A3C', '#3A3A44', '#FFFDF6'), { shut: o.v('cat'), tail: 0, bow: o.v('cat') ? '' : '#E5342B' })
      + (o.v('mouse') ? '' : `${l('M572 372Q596 376 592 356', '#C98A9A', 4)}${p('M526 376Q530 350 556 350T582 376Z', '#8995A6')}${c(546, 350, 9, '#8995A6')}${c(546, 350, 5, '#F2B0BC')}${c(538, 364, 2.6, INK)}${c(526, 372, 3, '#E0607C')}`);
  },
  live: () => [0, 1, 2].map((i) => `<path class="steam" style="--i:${i}" d="M${510 + i * 5} 186q-7-9 0-18t0-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('')
};
/* ---------- 5. Noche Buena ---------- */
const parol = (x, y, s, f, g, n = 5) => at(x, y, s, `${l('M0-60V-32', '#8E5727', 3)}${n === 5 ? [[-17, 26], [17, 26]].map(([a, d]) => `${l(`M${a} ${d}l${a * .3} 22M${a} ${d}l0 26M${a} ${d}l${-a * .3} 22`, g, 3.4)}`).join('') : l('M0 32v26M-6 32l-4 24M6 32l4 24', g, 3.4)}${c(0, 0, 35, 'none', `stroke="${g}" stroke-width="4"`)}${p(star5(35, n === 5 ? 15 : 20, n), f)}${p(star5(20, n === 5 ? 9 : 12, n), g)}${c(0, 0, 5, '#fff')}`);
const NOCHE = {
  name: 'Noche Buena', moods: [{ wall: '#B5343C', out: ['#0E1B4D', '#3B63B8'], cloth: '#FFFDF6', hem: '#1F7A4D', floor: '#6B2A2A' }, { wall: '#1F6B57', out: ['#241345', '#6A4AA0'], cloth: '#FFF1D0', hem: '#C93A24', floor: '#123F36' }, { wall: '#2B4482', out: ['#10183F', '#46549C'], cloth: '#F4F0FF', hem: '#D99A1E', floor: '#1A2B58' }],
  spots: { parol: [96, 75, 35, 34, 'The big parol'], parol2: [512, 96, 34, 43, 'The parol on the right'], moon: [342, 66, 25, 24, 'The moon'], cake: [452, 255, 40, 26, 'The cake'], lechon: [160, 248, 21, 20, 'The apple'], cheese: [122, 267, 30, 27, 'The queso de bola'], glass: [386, 256, 29, 28, 'The glasses'], candle: [156, 204, 20, 28, 'The candle'], fruit: [533, 245, 33, 29, 'The fruit'], gift: [66, 361, 32, 27, 'The present'], sock: [191, 101, 25, 31, 'The stocking'], socks: [430, 109, 26, 29, 'The bell'], hem: [330, 325, 33, 29, 'The bow'], kid: [250, 112, 29, 31, 'The house outside'], cat: [521, 324, 29, 47, 'The cat'], plate: [412, 287, 41, 21, 'The ham'], chair: [39, 216, 42, 36, 'The poinsettia'] },
  draw(o) {
    const m = o.m, P1 = o.c('parol', RB, YP, PN), cake = o.c('cake', PN, TO), gift = o.c('gift', RB, YP, TO);
    const lights = many(15, (i) => c(20 + i * 40, 20 + Math.sin(i * Math.PI / 3.5) ** 2 * 14, 6, ['#FFD35C', '#FF6B5C', '#7DE0B0', '#8FC4FF'][i % 4]));
    return `<defs><linearGradient id="${o.id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${m.out[0]}"/><stop offset="1" stop-color="${m.out[1]}"/></linearGradient></defs>` + b(0, 0, 600, 400, m.wall) + many(10, (i) => b(i * 60 + 20, 0, 20, 330, lt(m.wall, .06))) + b(0, 326, 600, 74, m.floor) + b(0, 320, 600, 8, dk(m.wall, .35))
      // the window
      + b(218, 26, 172, 140, '#F1D9B0', 5) + b(228, 36, 152, 120, `url(#${o.id}s)`) + (o.v('moon') ? `${p('M352 48A20 20 0 1 0 352 84A16 16 0 1 1 352 48Z', '#FFF1D6')}` : c(342, 66, 20, '#FFF1D6')) + p('M228 156V130Q280 106 380 134V156Z', dk(m.out[1], .5)) + (o.v('kid') ? `${p('M250 84L276 128H224Z', '#1F7A4D')}${b(246, 126, 8, 12, '#6B3A18')}` : `${b(234, 104, 36, 34, '#F2B8A2')}${p('M230 106L252 84L274 106Z', '#7E1E10')}${b(245, 114, 14, 14, '#FFD35C')}`) + b(300, 36, 5, 120, '#F1D9B0') + b(228, 94, 152, 5, '#F1D9B0') + b(210, 162, 188, 10, '#D9BC88', 3)
      + l(`M0 14${many(8, (i) => `Q${i * 80 + 40} 46 ${i * 80 + 80} 14`)}`, '#1B2A2A', 2.4) + lights
      + parol(96, 78, .95, P1, '#FFFDF6') + parol(512, 84, .86, o.t('p2', '#FF9A4D', '#8FD4F0', '#FF9CC4'), '#FFFDF6', o.v('parol2') ? 8 : 5)
      + (o.v('sock') ? '' : `${p('M184 78H208V112Q208 128 190 128H172Q164 114 184 108Z', '#E5442B')}${b(181, 74, 30, 13, '#FFFDF6', 5)}`)
      + (o.v('socks') ? `${p(star5(24), '#FFD35C', 'transform="translate(430 112)"')}` : `${p('M412 124Q418 118 418 104a12 12 0 0 1 24 0Q442 118 448 124Z', '#FFD35C')}${c(430, 128, 6, '#B9801F')}${p('M430 92L414 82V100ZM430 92L446 82V100Z', '#E5442B')}`)
      // the poinsettia by the wall
      + b(8, 262, 48, 60, dk(m.wall, .45), 3) + pot(32, 264, .8, '#D99A1E') + (o.v('chair') ? leaves(32, 240, .92, '#2FA05A') : `${leaves(32, 242, .7, '#1F7A4D')}<g transform="translate(32 216)">${[0, 60, 120, 180, 240, 300].map((r) => `<g transform="rotate(${r})">${p('M0 0C-10-10-9-24 0-32C9-24 10-10 0 0Z', '#FF4D3A')}</g>`).join('')}${c(0, 0, 6, '#FFD95C')}</g>`)
      // the table
      + p('M58 276H558L584 352Q300 372 34 352Z', m.cloth) + p('M34 352L42 330Q300 350 576 330L584 352Q300 374 34 352Z', m.hem) + e(308, 276, 252, 24, lt(m.cloth, .6)) + e(308, 276, 252, 24, 'none', 'stroke="rgba(0,0,0,.1)" stroke-width="2"')
      + (o.v('hem') ? '' : `${p('M330 318L300 300V336ZM330 318L360 300V336Z', '#E5342B')}${p('M330 318L314 350L330 344L346 350Z', '#C22418')}${c(330, 318, 8, '#A81F14')}`)
      // the food
      + `${e(258, 274, 108, 16, '#8FC09A')}${many(9, (i) => e(166 + i * 23, 277, 15, 7, i % 2 ? '#2FA05A' : '#1F7A4D'))}${l('M344 246Q362 240 356 228Q346 224 348 236', '#A8501C', 5)}${e(270, 248, 82, 29, '#C96A28')}${p('M192 256Q270 288 350 254Q330 277 270 277T192 256Z', '#A8501C')}${e(206, 240, 34, 25, '#C96A28')}${p('M206 222L216 196L232 220Z', '#A8501C')}${e(176, 244, 13, 14, '#E08A4A')}${c(173, 241, 2.6, '#6B2A0C')}${c(173, 248, 2.6, '#6B2A0C')}${l('M196 232q5-4 10 0', '#6B2A0C', 3)}${l('M250 226q10 22 0 44M280 222q10 24 0 50M310 226q10 20 0 42', '#E89A5C', 4)}` + (o.v('lechon') ? '' : `${c(160, 252, 16, '#E5342B')}${c(157, 248, 3.6, '#fff', 'opacity=".5"')}${p('M161 240Q166 230 174 233Q170 242 161 240Z', '#2FA05A')}`)
      + (o.v('candle') ? `${b(148, 226, 16, 40, '#FFFDF6', 3)}` : `${b(148, 206, 16, 60, '#FFFDF6', 3)}${p('M156 180Q168 196 156 206Q144 196 156 180Z', '#FFC52E')}`) + e(156, 266, 18, 5, '#D99A1E')
      + (o.v('cheese') ? `${p('M96 286L148 286L148 264Q126 252 96 286Z', '#FFC52E')}${c(130, 275, 4.6, '#D9921A')}${c(116, 280, 3, '#D9921A')}` : `${c(122, 266, 23, '#D9302B')}${c(114, 258, 7, '#fff', 'opacity=".35"')}${b(98, 284, 48, 6, '#8E5727', 3)}`)
      + [[372, 0], [400, 0]].map(([x]) => `${o.v('glass') ? `${p(`M${x - 10} 240H${x + 10}L${x + 8} 278H${x - 8}Z`, '#8FD8E8')}${p(`M${x - 9.500} 248H${x + 9.500}L${x + 8} 278H${x - 8}Z`, '#FF8A1F')}` : `${p(`M${x - 11} 232H${x + 11}Q${x + 12} 256 ${x} 258Q${x - 12} 256 ${x - 11} 232Z`, '#D8F0F6')}${p(`M${x - 11.500} 242H${x + 11.500}Q${x + 10} 257 ${x} 258Q${x - 10} 257 ${x - 11.500} 242Z`, '#8E1238')}${l(`M${x} 258V276M${x - 8} 278H${x + 8}`, '#D8F0F6', 3)}`}`).join('')
      + `${b(416, 252, 72, 26, cake, 5)}${b(426, 230, 52, 24, lt(cake, .25), 5)}${p('M416 258Q422 268 428 258T440 258T452 258T464 258T476 258T488 258V252H416Z', '#FFFDF6')}${p('M426 236Q431 244 436 236T446 236T456 236T466 236T478 236V230H426Z', '#FFFDF6')}${[436, 452, 468].map((x) => `${b(x - 2.500, 214, 5, 17, '#E5342B')}${e(x, 209, 3.6, 5.6, '#FFC52E')}`).join('')}${e(452, 280, 44, 5, '#C9D3DF')}`
      + `${p('M500 262H566Q562 284 546 284H520Q504 284 500 262Z', '#2F7FE0')}` + (o.v('fruit') ? [[518, 256], [548, 256], [533, 243]].map(([x, y]) => c(x, y, 14, '#FF8A1F')).join('') : [[514, 258], [528, 258], [542, 258], [554, 258], [521, 247], [535, 247], [547, 248], [528, 237], [541, 237]].map(([x, y]) => c(x, y, 8, '#7A3FC0')).join('') + l('M534 232V222', '#1F7A4D', 5)) + p('M500 262H566L564 270H502Z', '#1E5FB0')
      + (o.v('plate') ? '' : `${e(412, 296, 38, 8, '#C9D3DF')}${p('M384 292Q386 270 414 270T444 292Q412 300 384 292Z', '#E8788A')}${l('M396 282L432 290M404 276L436 282', '#B5485C', 3)}`)
      // under the tree that isn't there
      + `${b(38, 338, 56, 46, gift, 3)}${b(78, 338, 16, 46, dk(gift), 3)}${b(60, 338, 12, 46, '#FFFDF6')}${p('M66 338L48 322V340ZM66 338L84 322V340Z', '#FFFDF6')}` + b(104, 356, 42, 28, '#FFD35C', 3) + b(121, 356, 8, 28, '#1F7A4D')
      + cat(520, 388, .9, o.t('cat', '#F08A3C', '#8995A6', '#FFFDF6'), { tail: 0, shut: 0, bow: o.v('cat') ? '' : '#2F7FE0', way: -1 }) + (o.v('cat') ? `${p('M500 316Q520 262 546 314Z', '#E5342B')}${b(496, 310, 50, 11, '#FFFDF6', 5)}${c(524, 288, 7, '#FFFDF6')}` : '');
  },
  live: () => [[262, 60], [284, 84], [322, 112], [368, 56]].map(([x, y], i) => `<circle class="snow" style="--i:${i}" cx="${x}" cy="${y - 20}" r="3" fill="#fff"/>`).join('')
};

/* ---------- 6. the reef ---------- */
const fishy = (x, y, s, f, g, way = 1, kind = 0) => at(x, y, s, `<g transform="scale(${way} 1)">${p('M-22 0L-44-17V17Z', g)}${e(0, 0, 29, kind ? 22 : 17, f)}${kind ? p('M-8-20Q6-40 14-18ZM-8 20Q6 40 14 18Z', g) : p('M-10-15Q0-28 12-14Z', g)}${kind ? b(-8, -21, 8, 42, '#fff', 3) + b(8, -18, 7, 36, '#fff', 3) : l('M2-8q7 8 0 16', g, 4)}${c(17, -4, 5, '#fff')}${c(18.5, -4, 2.8, INK)}</g>`);
const coral = (x, y, s, f) => at(x, y, s, l('M0 0V-40M0-14Q-24-20-24-46M0-22Q22-28 22-56M-24-32Q-38-36-38-54M22-40Q36-42 36-62M0-40Q-8-52-8-68M0-40Q8-52 10-66', f, 10));
const weed = (x, y, s, f) => at(x, y, s, [[-14, -70, -26], [0, -96, 6], [14, -62, 24]].map(([a, h, d]) => l(`M${a} 0Q${a - 14} ${h * .4} ${a} ${h * .6}T${a + d * .3} ${h}`, f, 9)).join(''));
const REEF = {
  name: 'The reef', moods: [{ sky: ['#29B6D8', '#1277B5', '#0B4C8C'], sand: '#E9D29C', rock: '#2C4F86', weed: '#2FA87A' }, { sky: ['#3FC1A8', '#137F86', '#0A4A66'], sand: '#D8D2A0', rock: '#1C5566', weed: '#7FB53A' }, { sky: ['#6A78E0', '#3B3FA8', '#221F6E'], sand: '#B9A8D9', rock: '#2B2A78', weed: '#2FA0A0' }],
  spots: { sub: [466, 90, 45, 20, 'The submarine'], jelly: [96, 116, 38, 55, 'The jellyfish'], clown: [251, 142, 40, 33, 'The striped fish'], turtle: [292, 69, 59, 42, 'The turtle'], octo: [456, 218, 36, 22, 'The octopus'], chest: [246, 291, 44, 29, 'The treasure'], coral: [83, 302, 47, 44, 'The coral'], star: [349, 359, 27, 27, 'The starfish'], crab: [146, 361, 39, 27, 'The crab'], horse: [546, 190, 25, 47, 'The seahorse'], anchor: [330, 229, 35, 42, 'The anchor'], shell: [526, 356, 30, 24, 'The shell'], puffer: [178, 210, 41, 40, 'The round fish'], weed: [396, 303, 26, 49, 'The seaweed'], tiny: [396, 157, 38, 31, 'The small fish'], bottle: [47, 363, 33, 23, 'The bottle'] },
  draw(o) {
    const m = o.m, cf = o.c('clown', TO, YP, RB), co = o.c('coral', PN, YP, WR), oc = o.t('octo', '#F2667F', '#FF8A3D', '#B98AF0'), S = o.t('sub', '#FFC52E', '#FF7A5C', '#F4F0E6');
    return sky(o) + many(5, (i) => p(`M${40 + i * 130} 0H${90 + i * 130}L${10 + i * 130} 400H${-90 + i * 130}Z`, '#fff', 'opacity=".06"')) + p('M0 250Q60 200 120 256T240 250T380 262T500 210T600 236V400H0Z', m.rock, 'opacity=".55"') + p('M0 300Q80 268 160 304T330 300T470 296T600 276V400H0Z', m.rock)
      // the submarine
      + `${l('M478 58V34H494', '#59677B', 7)}${b(456, 50, 40, 22, dk(S, .12), 6)}${e(470, 92, 56, 28, S)}${p('M418 100Q470 128 522 100Q506 120 470 120T418 100Z', dk(S))}${p('M524 92L542 76V108Z', '#59677B')}` + (o.v('sub') ? `${c(446, 90, 13, '#FFFDF6')}${c(446, 90, 9, '#1B2656')}${c(482, 90, 13, '#FFFDF6')}${c(482, 90, 9, '#1B2656')}` : [436, 466, 496].map((x) => `${c(x, 90, 11, '#FFFDF6')}${c(x, 90, 7.5, '#8FE0F0')}`).join(''))
      // the jellyfish
      + (o.v('jelly') ? '' : `${l('M78 108Q68 126 80 138T76 160M92 110Q84 128 94 142T90 164M108 110Q116 126 106 140T112 160', '#FFC4DE', 5)}${p('M62 108Q62 66 96 66T130 108Q122 116 113 108Q104 116 96 108Q88 116 79 108Q70 116 62 108Z', '#FF8FC0')}${c(86, 92, 3, INK)}${c(104, 92, 3, INK)}${l('M91 99q4 4 8 0', INK, 2.4)}`)
      // the turtle
      + at(292, 62, 1, `<g transform="scale(${o.v('turtle') ? -1 : 1} 1)">${p('M14 14Q36 34 28 44Q8 38 2 18ZM-18 14Q-34 32-42 26Q-36 12-26 6ZM14-16Q34-36 40-30Q36-12 22-8Z', '#6FBF6A')}${c(42, 0, 13, '#8AD483')}${c(47, -3, 2.8, INK)}${e(0, 0, 34, 25, '#2F7F4A')}${p('M0-15L13-7V7L0 15L-13 7V-7Z', '#57A85F')}${l('M-13-7L-26-12M13-7L25-12M-13 7L-26 12M13 7L25 12', '#57A85F', 4)}</g>`)
      + fishy(258, 142, 1, cf, dk(cf, .3), 1, 1) + (o.v('puffer') ? `${c(180, 210, 27, '#FFD95C')}${many(10, (i) => `<path d="M-4-25L0-37L4-25Z" fill="#D99A1E" transform="translate(180 210) rotate(${i * 36})"/>`)}${c(170, 204, 6, '#fff')}${c(190, 204, 6, '#fff')}${c(170, 204, 3, INK)}${c(190, 204, 3, INK)}${c(180, 217, 4, INK)}` : fishy(180, 210, .86, '#FFD95C', '#D99A1E', 1))
      + (o.v('tiny') ? [[378, 150], [404, 164]] : [[372, 146], [396, 138], [388, 164], [414, 158], [406, 178]]).map(([x, y]) => fishy(x, y, .34, '#FFFDF6', '#C9E6F0', -1)).join('')
      // the seahorse
      + (o.v('horse') ? '' : `${l('M546 172Q564 188 552 206Q542 220 554 226Q564 224 560 216', '#FFB02E', 13)}${c(546, 166, 13, '#FFB02E')}${b(526, 164, 18, 8, '#FFB02E', 4)}${c(544, 163, 3, INK)}${p('M550 152L562 146L560 160Z', '#D9801A')}`)
      + l('M330 176V252', '#8FA6BC', 9) + (o.v('anchor') ? '' : `${l('M304 236Q308 262 330 262T356 236M314 194H346', '#8FA6BC', 9)}`) + c(330, 172, 9, 'none', 'stroke="#8FA6BC" stroke-width="6"')
      // the sea floor
      + p('M0 338Q90 316 200 340T420 334T600 326V400H0Z', m.sand) + p('M0 372Q160 352 330 374T600 364V400H0Z', dk(m.sand, .1)) + coral(84, 336, 1.02, co) + coral(570, 330, .7, '#FF7A5C') + weed(24, 344, .9, m.weed) + (o.v('weed') ? '' : weed(396, 344, .86, m.weed))
      // the treasure
      + `${b(208, 312, 76, 38, '#8E5727', 4)}${b(208, 312, 76, 8, '#D99A1E')}${b(240, 310, 12, 20, '#FFD35C', 2)}` + (o.v('chest') ? `${p('M208 312Q208 284 246 284T284 312Z', '#6B3A18')}${b(240, 284, 12, 28, '#D99A1E')}` : `${p('M214 306L206 276Q246 258 286 276L278 306Z', '#6B3A18')}${[[222, 306], [236, 300], [250, 304], [264, 300], [274, 307]].map(([x, y]) => c(x, y, 8, '#FFD35C')).join('')}${p('M242 296L250 284L258 296L250 304Z', '#E5342B')}`)
      // the octopus
      + `${l('M430 292Q404 296 412 322M440 300Q424 324 440 334M456 302V336M472 300Q488 324 472 334M482 292Q508 296 500 322', oc, 13)}${p('M420 290Q408 228 456 228T492 290Q474 306 456 304T420 290Z', oc)}` + (o.v('octo') ? `${p('M424 236H488V226H470V200H442V226H424Z', '#1D2A5A')}${b(442, 218, 28, 8, '#E5342B')}` : '') + `${c(442, 266, 8, '#fff')}${c(470, 266, 8, '#fff')}${c(443, 267, 4.4, INK)}${c(469, 267, 4.4, INK)}${l('M448 284q8 7 16 0', INK, 3)}`
      + (o.v('crab') ? '' : crab(146, 368, .95, '#E5442B')) + `<g transform="translate(350 360) rotate(-10)">${p(star5(25, 11), o.c('star', RB, YP))}${c(0, 0, 4.500, '#FFFDF6')}</g>`
      + (o.v('shell') ? `${p('M504 376Q498 346 526 340Q556 346 548 376Z', '#FF9CC4')}${l('M526 344V374M512 350L518 374M540 350L534 374', '#C94F86', 3)}` : `${p('M500 374L552 374Q544 340 520 336Q506 350 500 374Z', '#FFFDF6')}${l('M512 352Q532 352 542 360M505 364Q526 364 549 372', '#D99A6A', 4)}`)
      + (o.v('bottle') ? '' : `<g transform="rotate(64 40 366)">${b(28, 348, 22, 38, '#7DE0B0', 6)}${b(34, 334, 10, 16, '#7DE0B0', 2)}${b(33, 328, 12, 9, '#8E5727', 2)}${b(33, 354, 12, 26, '#FFFDF6', 2)}</g>`);
  },
  live: () => [[150, 300], [420, 250], [310, 330], [566, 300], [40, 250]].map(([x, y], i) => `<circle class="bubble" style="--i:${i}" cx="${x}" cy="${y}" r="${4 + i % 3}" fill="none" stroke="#fff" stroke-width="2"/>`).join('')
};

/* ---------- 7. a camp on the moon ---------- */
const MOON = {
  name: 'Moon camp', moods: [{ sky: ['#0B1038', '#2A2F7E'], land: '#C9CCE0', far: '#8A8FBF', planet: '#2F8FDD', cont: '#4CBF7A' }, { sky: ['#1E0B33', '#6A2A7A'], land: '#E5A98A', far: '#A35F6E', planet: '#F2B64A', cont: '#D9822B' }, { sky: ['#04202B', '#11636B'], land: '#A9D3C4', far: '#4F9A94', planet: '#E86BA0', cont: '#FFB3CF' }],
  spots: { ring: [96, 85, 57, 25, 'The planet'], rocket: [214, 175, 34, 41, 'The nose of the rocket'], fins: [214, 287, 70, 39, 'The fins of the rocket'], flag: [345, 228, 32, 25, 'The flag'], dome: [476, 259, 37, 21, 'The dome'], astro: [390, 280, 43, 27, 'The astronaut'], rover: [106, 316, 46, 44, 'The moon car'], alien: [548, 324, 28, 32, 'The visitor'], ufo: [408, 64, 20, 20, 'The flying saucer'], comet: [259, 62, 41, 31, 'The comet'], dish: [554, 188, 32, 28, 'The dish'], crater: [308, 368, 44, 20, 'The crater'], port: [214, 240, 21, 21, 'The rocket window'], sat: [544, 62, 59, 50, 'The satellite'], box: [460, 331, 20, 20, 'The boxes'], tree: [32, 263, 20, 28, 'The plant under glass'] },
  draw(o) {
    const m = o.m, F = o.c('fins', RB, YP, TO), flag = o.c('flag', RB, YP, PN), R0 = '#F4F6FB';
    return sky(o) + [[40, 30], [170, 30], [330, 24], [350, 130], [150, 150], [470, 140], [280, 140], [590, 120], [200, 110]].map(([x, y], i) => c(x, y, 1.6 + i % 3 * .6, '#fff', 'opacity=".7"')).join('')
      + c(96, 84, 36, m.planet) + p('M74 62Q92 54 104 66T120 88Q104 92 96 82T74 62ZM68 96Q84 92 92 106T84 118Q72 112 68 96Z', m.cont) + (o.v('ring') ? '' : `<g transform="rotate(-18 96 84)">${p('M40 84A56 14 0 0 0 152 84L144 84A48 8 0 0 1 48 84Z', '#FFE9B8')}${l('M58 77Q46 80 43 84M134 77Q146 80 149 84', '#FFE9B8', 4)}</g>`)
      + (o.v('comet') ? '' : `${p('M272 48L222 78L268 66Z', '#FFE28A')}${p('M276 54L236 90L274 68Z', '#FFB02E')}${p(star5(19), '#FFFDF6', 'transform="translate(278 54)"')}`)
      + `${p('M372 82Q408 34 444 82Z', '#BFEFF6')}` + (o.v('ufo') ? '' : `${c(408, 70, 13, '#8FD14F')}${c(403, 68, 3, INK)}${c(413, 68, 3, INK)}${l('M404 76q4 3 8 0', INK, 2)}`) + `${e(408, 86, 50, 15, '#8995A6')}${e(408, 82, 50, 11, '#C9D3DF')}${[374, 397, 420, 442].map((x) => c(x, 90, 4.4, '#FFD35C')).join('')}`
      + `<g transform="rotate(${o.v('sat') ? 45 : -20} 544 62)">${b(530, 48, 28, 28, '#C9D3DF', 4)}${b(488, 52, 38, 20, '#2F7FE0', 2)}${b(562, 52, 38, 20, '#2F7FE0', 2)}${l('M500 52V72M513 52V72M574 52V72M587 52V72', '#8FC4FF', 2)}${c(544, 62, 7, '#FFB02E')}</g>`
      + p('M0 262Q70 214 150 254T320 238T470 262T600 226V400H0Z', m.far) + p('M0 300Q120 270 260 296T600 282V400H0Z', m.land) + [[160, 372, 30, 7], [500, 386, 40, 7], [44, 378, 24, 6]].map(([x, y, a, d]) => `${e(x, y, a, d, dk(m.land, .22))}${e(x, y + 2, a * .8, d * .6, dk(m.land, .36))}`).join('')
      + (o.v('crater') ? '' : `${e(308, 368, 40, 12, dk(m.land, .28))}${e(308, 371, 32, 8, dk(m.land, .5))}`)
      // the plant under glass
      + b(8, 284, 46, 16, '#8995A6', 4) + (o.v('tree') ? `${l('M31 284V262', '#2FA05A', 5)}${c(31, 252, 11, '#FF6FA8')}${c(31, 252, 4.500, '#FFE28A')}` : `${b(27, 266, 8, 20, '#8E5727')}${c(31, 254, 15, '#2FA05A')}`) + `<path d="M12 284V252a19 19 0 0 1 38 0V284Z" fill="#fff" opacity=".22"/>`
      // the rocket
      + `${p('M180 280L148 322V286L176 246ZM248 280L280 322V286L252 246Z', F)}${p('M248 280L280 322V286L252 246Z', dk(F))}${b(196, 300, 36, 14, '#59677B', 3)}${p('M174 304Q160 220 214 162Q268 220 254 304Z', R0)}${p('M228 304Q236 220 214 162Q268 220 254 304Z', '#CBD3E2')}` + (o.v('rocket') ? `${p('M184 212Q194 184 214 162Q234 184 244 212Z', '#2B3358')}${l('M214 162V140', '#2B3358', 5)}` : `${p('M184 212Q194 184 214 162Q234 184 244 212Z', '#F0533A')}`) + (o.v('port') ? `${b(198, 226, 32, 28, '#59677B', 5)}${b(203, 231, 22, 18, '#FFE28A', 3)}` : `${c(214, 240, 17, '#59677B')}${c(214, 240, 11.500, '#8FE0F0')}`) + `${b(182, 274, 64, 7, F)}`
      // the flag, the dome and the dish
      + `${l('M314 208V306', '#59677B', 6)}${p('M317 210Q334 202 350 212T372 210V246Q354 252 342 244T317 246Z', flag)}${p(star5(10), '#FFFDF6', 'transform="translate(344 228)"')}`
      + `${l('M554 244V200', '#59677B', 7)}` + (o.v('dish') ? `<g transform="translate(554 184) rotate(-46)">${p('M-28 0A28 28 0 0 0 28 0Z', '#E9EDF5')}${l('M0 0V-18', '#59677B', 4)}${c(0, -20, 5, '#E5342B')}</g>` : `<g transform="translate(554 184) rotate(46)">${p('M-28 0A28 28 0 0 0 28 0Z', '#E9EDF5')}${l('M0 0V-18', '#59677B', 4)}${c(0, -20, 5, '#E5342B')}</g>`)
      + `${p('M426 304V278A62 62 0 0 1 550 278V304Z', '#E9EDF5')}${p('M512 304V228A62 62 0 0 1 550 278V304Z', '#BFC8DA')}` + (o.v('dome') ? `${b(446, 250, 58, 24, '#1B2656', 5)}` : `${[458, 494].map((x) => `${c(x, 256, 14, '#59677B')}${c(x, 256, 10, '#FFD35C')}`).join('')}`) + `${p('M464 304V288a14 14 0 0 1 28 0V304Z', '#59677B')}${b(420, 300, 136, 9, '#8995A6', 4)}`
      // the astronaut
      + `${b(374, 294, 12, 26, '#DCE3EE', 5)}${b(394, 294, 12, 26, '#C3CCDB', 5)}${b(370, 268, 40, 34, '#F4F6FB', 12)}${o.v('astro') ? l('M372 280L356 262M408 280L424 262', '#F4F6FB', 11) : l('M372 280L358 296M408 280L422 296', '#F4F6FB', 11)}${c(390, 256, 20, '#F4F6FB')}${e(390, 256, 14, 11, '#1B2656')}${e(385, 252, 5, 3, '#8FE0F0')}${b(381, 282, 18, 9, '#F0533A', 2)}`
      // the moon car
      + (o.v('rover') ? '' : `${l('M126 304V278H146', '#59677B', 5)}`) + `${b(62, 312, 88, 20, o.t('car', '#FFC52E', '#FF7A5C', '#8FD14F'), 6)}${b(62, 324, 88, 8, 'rgba(0,0,0,.18)', 4)}${p('M76 312L84 292H108L112 312Z', '#8995A6')}` + (o.v('rover') ? [82, 130].map((x) => `${c(x, 338, 18, '#2B3358')}${c(x, 338, 8, '#C9D3DF')}`).join('') : [76, 106, 136].map((x) => `${c(x, 338, 12, '#2B3358')}${c(x, 338, 5, '#C9D3DF')}`).join(''))
      + [[430, 340, '#D9A05B'], [446, 316, '#B87A41']].slice(0, o.v('box') ? 1 : 2).map(([x, y, f], i) => `${b(x, y, i ? 26 : 34, 28, f, 3)}${b(x, y + 11, i ? 26 : 34, 5, dk(f))}`).join('') + b(462, 340, 30, 28, '#8E9BB5', 3)
      // the visitor
      + `${o.v('alien') ? `${l('M548 322V304', '#5FA32B', 4)}${c(548, 302, 6, '#FFD35C')}` : `${l('M540 324L530 304M556 324L566 304', '#5FA32B', 4)}${c(530, 302, 6, '#FFD35C')}${c(566, 302, 6, '#FFD35C')}`}${p('M524 376Q520 320 548 320T572 376Q566 368 560 376Q554 368 548 376Q542 368 536 376Q530 368 524 376Z', '#8FD14F')}${o.v('alien') ? `${c(548, 340, 10, '#fff')}${c(548, 340, 5, INK)}` : `${c(539, 340, 7, '#fff')}${c(557, 340, 7, '#fff')}${c(539, 340, 3.6, INK)}${c(557, 340, 3.6, INK)}`}${l('M541 356q7 6 14 0', INK, 3)}`;
  },
  live: () => twinkles([[60, 150, 2], [310, 90, 2], [130, 24, 2], [460, 24, 2.2], [340, 170, 1.8], [476, 170, 1.8]])
};

/* ---------- 8. the treehouse ---------- */
const lantern = (x, y, s, f, long) => at(x, y, s, `${l(`M0 ${long ? -52 : -34}V-18`, '#4A2E1C', 3)}${c(0, 0, 30, f, 'opacity=".2"')}${e(0, 0, 17, 19, f)}${l('M-9-14Q-14 0-9 14M9-14Q14 0 9 14M0-18V18', dk(f, .22), 2.4)}${b(-9, -23, 18, 6, '#4A2E1C', 2)}${b(-9, 17, 18, 6, '#4A2E1C', 2)}`);
const owl = (x, y, s, f) => at(x, y, s, `${p('M-24 0Q-30-52 0-54T24 0Z', f)}${p('M-22-42L-26-62L-8-52ZM22-42L26-62L8-52Z', f)}${e(0, -14, 14, 15, '#F6E1B5')}${c(-10, -36, 11, '#FFFDF6')}${c(10, -36, 11, '#FFFDF6')}${c(-10, -36, 5.6, INK)}${c(10, -36, 5.6, INK)}${p('M-4-30H4L0-22Z', '#FFB02E')}${p('M-24 0Q-34-24-20-38Q-12-18-16 0ZM24 0Q34-24 20-38Q12-18 16 0Z', dk(f))}`);
const mush = (x, y, s, f) => at(x, y, s, `${p('M-9 0V-24H9V0Z', '#FFF1D6')}${p('M-28-20Q-24-50 0-50T28-20Z', f)}${c(-10, -32, 5, '#fff')}${c(8, -38, 4.500, '#fff')}${c(14, -27, 3.4, '#fff')}`);
const TREE = {
  name: 'The treehouse', moods: [{ sky: ['#152052', '#3E5AA8', '#8FA8E8'], orb: '#FFF1D6', far: '#22397E', mid: '#1A2C62', leaf: '#1F6B57', grass: '#174A4E' }, { sky: ['#F08A4A', '#FFC97A', '#FFEFC0'], orb: '#FFF6DC', far: '#D9803F', mid: '#A8552F', leaf: '#C94F2A', grass: '#7A3B22' }, { sky: ['#4FB5E0', '#C4EDE8'], orb: '#FFF1B0', far: '#7CC9B0', mid: '#4FA58A', leaf: '#2F9A5A', grass: '#2A7A48' }],
  spots: { orb: [70, 66, 46, 46, 'The moon'], roof: [308, 94, 98, 36, 'The roof'], win: [268, 165, 25, 25, 'The round window'], door: [345, 193, 30, 39, 'The door'], swing: [139, 269, 34, 49, 'The swing'], ladder: [334, 292, 23, 62, 'The ladder'], owl: [452, 109, 28, 31, 'The owl'], lamp: [178, 203, 31, 31, 'The left lantern'], lamp2: [508, 210, 31, 33, 'The right lantern'], fox: [516, 359, 23, 22, 'The fox'], mush: [63, 341, 46, 32, 'The mushrooms'], bunting: [245, 67, 52, 20, 'The little flags'], squirrel: [401, 260, 22, 33, 'The bucket on the rope'], kite: [548, 54, 42, 40, 'The balloon'], tent: [562, 284, 40, 20, 'The sign'], basket: [225, 348, 28, 20, 'The basket'], bush: [388, 358, 33, 29, 'The flowers'] },
  draw(o) {
    const m = o.m, T = '#7A4A2A', H = o.t('house', '#D9A05B', '#E8C48A', '#C98A6A'), roof = o.c('roof', RB, YP, TO), bal = o.c('kite', RB, YP, TO), ln = o.c('lamp', ['#FFD35C', '#FF6FA8'], ['#FFD35C', '#5FD0F0']);
    const hill = (y, f) => p(`M0 ${y}Q90 ${y - 50} 190 ${y - 6}T400 ${y - 14}T600 ${y - 30}V400H0Z`, f), pine = (x, y, s, f) => at(x, y, s, p('M0-90L26-44H14L34-8H-34L-14-44H-26Z', f));
    return sky(o) + (o.v('orb') ? p('M80 38A30 30 0 1 0 98 80A25 25 0 0 1 80 38Z', m.orb) : sun(70, 66, 25, m.orb)) + cloud(160, 100, .6, '#fff', .35) + hill(262, m.far) + many(9, (i) => pine(i * 74 + 10, 262 - (i * 37 % 26), .9, m.far)) + hill(300, m.mid) + many(7, (i) => pine(i * 98 + 36, 304 - (i * 29 % 22), 1.1, m.mid))
      // the balloon
      + `${l('M532 86L538 108M564 86L558 108', '#4A2E1C', 2.4)}${b(536, 108, 24, 15, '#8E5727', 3)}${p('M510 56a38 38 0 0 1 76 0Q584 76 562 90H534Q512 76 510 56Z', bal)}${p('M536 20Q524 56 540 90H556Q572 56 560 20Q548 16 536 20Z', '#FFFDF6')}`
      // the tree
      + p('M0 344Q120 316 300 330T600 318V400H0Z', m.grass) + p('M276 350Q300 300 290 210L252 160L270 150L306 196L330 130L352 138L340 206Q340 300 372 350Q330 338 276 350Z', T) + p('M322 210L340 206Q340 300 372 350Q346 342 322 344Q330 280 322 210Z', dk(T)) + l('M300 226Q220 216 120 226M340 226Q440 236 520 176', T, 15)
      + [[210, 60, 56], [300, 34, 60], [396, 50, 58], [456, 96, 36], [164, 110, 44]].map(([x, y, r], i) => c(x, y, r, i % 2 ? m.leaf : dk(m.leaf, .12))).join('') + [[196, 44, 22], [306, 22, 26], [404, 34, 24]].map(([x, y, r]) => c(x, y, r, lt(m.leaf, .14))).join('')
      // the house in it
      + b(216, 222, 196, 13, dk(T, .1), 4) + b(236, 118, 146, 106, H) + b(344, 118, 38, 106, dk(H, .12)) + many(5, (i) => l(`M236 ${138 + i * 19}H382`, dk(H, .16), 2.4)) + p('M218 122L306 62L398 122Z', roof) + p('M306 62L398 122H350Z', dk(roof)) + b(214, 118, 188, 8, dk(roof, .4), 4)
      + (o.v('win') ? `${b(248, 146, 42, 36, '#4A2E1C', 4)}${b(253, 151, 32, 26, '#FFE28A', 2)}` : `${c(268, 164, 21, '#4A2E1C')}${c(268, 164, 16, '#FFE28A')}${l('M268 148V180M252 164H284', '#4A2E1C', 4)}`)
      + (o.v('door') ? `${b(334, 158, 36, 64, '#FFE28A', 3)}${p('M334 158L318 164V228L334 222Z', '#2F6FB5')}` : `${b(334, 158, 36, 64, '#2F6FB5', 3)}${b(340, 166, 24, 20, '#8FC4FF', 2)}${c(364, 194, 3.4, '#FFD35C')}`)
      + `${l('M172 40Q232 78 300 50', '#FFFDF6', 2.6)}${(o.v('bunting') ? [186, 268] : [186, 206, 226, 246, 266, 284]).map((x, i) => { const y = 47 + 15 * Math.sin((x - 172) / 128 * Math.PI); return p(`M${x - 9} ${y}H${x + 9}L${x} ${y + 21}Z`, ['#FFD95C', '#FF7A5C', '#8FE0F0'][i % 3]); }).join('')}`
      + (o.v('ladder') ? `${l('M334 236V346', '#F1D9B0', 6)}${many(4, (i) => c(334, 258 + i * 26, 7.500, '#E9B45C'))}` : `${l('M318 236V346M350 236V346', '#F1D9B0', 5)}${l('M318 256H350M318 278H350M318 300H350M318 322H350', '#F1D9B0', 5)}`)
      // what hangs from the branches
      + lantern(178, 202, .92, ln, false) + (o.v('lamp2') ? '' : `${lantern(508, 212, .92, '#FFB02E', false)}`)
      + (o.v('swing') ? `${l('M140 226V276', '#F1D9B0', 4)}${c(140, 292, 15, 'none', 'stroke="#C3CAD6" stroke-width="12"')}` : `${l('M120 226V294M160 226V294', '#F1D9B0', 4)}${b(110, 292, 60, 9, '#E5442B', 4)}`)
      + (o.v('squirrel') ? '' : `${l('M402 232V262', '#F1D9B0', 3)}${p('M386 262H418L413 290H391Z', '#8995A6')}${b(384, 259, 36, 6, '#C9D3DF', 3)}`)
      + l('M418 128Q450 138 496 128', T, 11) + (o.v('owl') ? '' : owl(452, 134, .86, o.t('owl', '#A8693A', '#8A7AC0', '#C9553A')))
      // on the ground
      + (o.v('mush') ? mush(66, 366, 1.05, '#E5342B') : mush(48, 366, .95, '#E5342B') + mush(86, 368, .66, '#E5342B'))
      + `${p('M200 356H250L244 384H206Z', '#C98A4B')}${l('M203 366H247M205 375H245', '#8E5727', 3)}` + (o.v('basket') ? l('M202 356Q225 320 248 356', '#8E5727', 5) : [[212, 350, '#E5342B'], [226, 344, '#FFC52E'], [239, 351, '#E5342B']].map(([x, y, f]) => c(x, y, 9.500, f)).join('') + l('M202 356Q225 320 248 356', '#8E5727', 5))
      + (o.v('bush') ? '' : [[372, 0], [388, -12], [404, 0]].map(([x, d]) => `${l(`M${x} 380V${362 + d}`, '#7FD08A', 4)}${[0, 72, 144, 216, 288].map((r) => `<circle r="6" cx="${x}" cy="${350 + d}" fill="#FFFDF6" transform="rotate(${r} ${x} ${357 + d})"/>`).join('')}${c(x, 357 + d, 5, '#FFC52E')}`).join(''))
      + `${o.v('fox') ? p('M494 376Q540 380 534 340Q520 348 512 360Z', '#FFFDF6') : p('M494 376Q540 380 534 340Q520 348 512 360Z', '#F0762E') + p('M534 340Q520 344 516 354L530 362Q536 352 534 340Z', '#FFFDF6')}${p('M446 380Q444 340 470 336T498 380Z', '#F0762E')}${p('M458 380Q456 352 470 350T484 380Z', '#FFFDF6')}${p('M444 330L442 294L460 308H480L498 294L496 330Q488 350 470 350T444 330Z', '#F0762E')}${p('M446 332Q460 326 470 346Q480 326 494 332Q486 350 470 351T446 332Z', '#FFFDF6')}${c(459, 324, 3.6, INK)}${c(481, 324, 3.6, INK)}${c(470, 343, 4, INK)}`
      + `${b(560, 284, 7, 62, '#6B3A18', 2)}` + (o.v('tent') ? `${p('M540 270H596V298H540L526 284Z', '#FFF1D6')}${l('M548 284H584', '#8E5727', 4)}` : `${p('M530 270H584L598 284L584 298H530Z', '#FFF1D6')}${p('M530 270H584L598 284L584 298H530Z', '#2FA88F')}${l('M542 284H578', '#FFFDF6', 4)}`);
  },
  live: () => [[104, 316], [282, 376], [430, 306], [540, 372], [186, 330], [590, 236]].map(([x, y], i) => `<circle class="fly" style="--i:${i}" cx="${x}" cy="${y}" r="3.400" fill="#FFF3A0"/>`).join('')
};

export const SCENES = [JEEP, STORE, BEACH, KITCHEN, NOCHE, REEF, MOON, TREE];
