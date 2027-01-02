// The little worlds on the cards of the home page and behind "How do you want to play?" (opening.js). Each one is drawn like Flight's: a sky with something in it, ground that runs from edge to edge, and somebody busy on it.
// Everything stands on the same stage, 400 wide and 420 high. The ground goes on far past both sides, so it reaches the edges of any card or screen. No imports: the home page's build reads it as it is.
// It gets the people, gems and masks from the games' own art.
export const worlds = ({ PEOPLE, who, person, headOf, palm, WEDGES, masked, K, DEFS }) => {

const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const line = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const at = (x, y, s, art, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${art}</g>`;
// One layer of a scene. Layers move on their own, so a moving one never makes the others redraw.
const layer = (cls, art) => `<svg class="lay ${cls}" viewBox="0 0 400 420">${art}</svg>`;
// Something that hangs from the top edge of the card, in its right corner. 0,0 is that corner.
const top = (cls, art) => `<svg class="top ${cls}" viewBox="-460 0 460 200">${art}</svg>`;
const L = -1800, R = 1100;

/* ---------- Carat: a cave of crystals. Lola rides out with a cart full of gems, and the wheel comes up behind the hills like a sun ---------- */
const crystal = (x, y, w, h, r, [a, b, d]) => `<g transform="translate(${x} ${y}) rotate(${r})">${p(`M${-w} 6V${-h * .74}L${w * .1} ${-h}L${w * .25} ${-h * .66}V6Z`, a)}${p(`M${w * .25} 6V${-h * .66}L${w * .1} ${-h}L${w} ${-h * .78}V6Z`, b)}${p(`M${-w} ${-h * .74}L${w * .1} ${-h}L${w * .25} ${-h * .66}L${-w * .3} ${-h * .6}Z`, d)}</g>`;
const PINK = ['#E86BD0', '#A92C9C', '#FFB3EA'], VIOLET = ['#9B5CF0', '#5A25B4', '#CBA6FF'], TEAL = ['#3CC9DC', '#127C9C', '#A6F3F7'], DEEP = ['#6D2FB4', '#4A1A86', '#8C4BD2'], GOLD = ['#FFC04D', '#D07A17', '#FFE3A0'];
const patch = (x, y, s, A, B) => at(x, y, s, crystal(-26, 0, 11, 62, -24, B) + crystal(26, 2, 10, 50, 26, B) + crystal(0, 0, 15, 98, -3, A));
const far = Array.from({ length: 15 }, (_, i) => { const x = L + 60 + i * 200; if (x < -200) return ''; return crystal(x, 400, 46, 130 + i * 53 % 70, -9, DEEP) + crystal(x + 74, 400, 34, 86 + i * 31 % 50, 13, DEEP); }).join('');
const heap = [[-66, 0, 1.5, 9, -12], [-30, -7, 1.7, 0, 14], [6, -10, 1.6, 4, -8], [42, -6, 1.75, 1, 20], [72, 1, 1.4, 7, 0], [-50, -24, 1.35, 5, 10], [60, -23, 1.35, 10, -20]].map(([x, y, s, g, r]) => at(x, y, s, WEDGES[g].g, r)).join('');
const LOLA = {
  legs: false, hands: false, cap: false, mark: '', mood: 5, tilt: 3, skin: '#EBBE98', tone: ['#A3173F', '#7A0F2F', '#7A0F2F'], hand: [[-106, -112], [76, -2]],
  back: [['M-19-66a19 19 0 1 0 38 0a19 19 0 1 0-38 0z', '#CDD2DC']],
  wear: `${p('M-55 6C-62-70 62-70 55 6C50-12 34-25 6-29C-20-25-48-14-55 6Z', '#E9ECF2')}${line('M6-29C20-32 32-38 39-45M6-29C-12-32-26-38-35-45', '#C6CCD8', 3)}<g fill="#fff" fill-opacity=".16" stroke="#7A2430" stroke-width="4.5"><circle cx="-22" cy="15" r="14.500"/><circle cx="22" cy="15" r="14.500"/><path d="M-7.500 12Q0 8 7.500 12" fill="none"/></g>`,
  chest: [[-22, -61], [-15, -53], [-5.5, -48.5], [5.5, -48.5], [15, -53], [22, -61]].map(([x, y]) => c(x, y, 5, '#fff')).join('')
};
const CARAT = {
  top: top('', crystal(-34, -8, 26, 104, 186, DEEP) + crystal(-92, -8, 20, 70, 174, DEEP) + crystal(-176, -8, 24, 52, 184, DEEP) + crystal(-250, -8, 15, 32, 176, DEEP) + crystal(-8, -8, 18, 66, 172, VIOLET)),
  far: layer('', far + p(`M${L} 392Q-500 330 200 352T${R} 356H3000V640H${L}Z`, '#5A1E9A')),
  near: layer('', p(`M${L} 402Q-400 362 180 374T${R} 384H3000V700H${L}Z`, '#35105F') + p(`M${L} 402Q-400 362 180 374T${R} 384V392Q700 376 180 382T${L} 410Z`, '#7B33C4')
    + line(`M${L} 408Q-400 372 180 382T${R} 392`, '#F0B450', 5) + patch(-262, 398, 1.05, PINK, VIOLET) + patch(-720, 404, .6, TEAL, VIOLET) + patch(516, 404, 1.25, TEAL, VIOLET) + patch(742, 404, 1.5, PINK, VIOLET)),
  // Lola, one of the family (cast.js): bare-headed, with silver hair and pearls. She stands behind the gems, one hand lifts the diamond, and the other is drawn last, on the rim.
  cart: layer('cart', at(54, 284, .84, who(0, 1, LOLA))
    + at(-40, 152, 2.6, WEDGES[11].g, -8) + at(54, 284, .84, palm(...LOLA.hand[0], LOLA.skin))
    + `<g transform="translate(40 286)">${heap}</g>` + p('M-74 290H154L134 372H-54Z', '#D9772B') + p('M96 290H154L134 372H84Z', '#B2571A') + p('M-84 282H164V300H-84Z', '#FFC95C') + p('M96 282H164V300H96Z', '#E9A23A') + at(54, 284, .84, palm(...LOLA.hand[1], LOLA.skin))
    + [-24, 40, 104].map((x) => c(x, 332, 5, '#FFC95C')).join('') + [-22, 102].map((x) => `${c(x, 372, 23, '#1D0838')}${c(x, 372, 13, '#FFC95C')}${c(x, 372, 5, '#1D0838')}`).join('')),
  stars: [[-104, 92, 1], [60, 40, .7], [-96, 170, .7], [420, 46, 1]].map(([x, y, s], i) => `<i class="spark" style="--x:${x};--y:${y};--s:${s};--d:${-i * .9}s"></i>`).join('')
};

/* ---------- Chorus: a show. The big board shines over the stage, both teams cheer behind their desks, and the trophy can't wait to be won ---------- */
const beam = (x, a, w) => p(`M0 0L${-w} 1000H${w}Z`, 'url(#chbeam)', `transform="translate(${x} -520) rotate(${a})"`);
// The teams, in the colors of their desks. The desk hides their legs. [who, x, size, which arms are up, and how they look]. The last one on the outside (far) only stands on cards with room for it.
const fan = (t, [n, x, s, up, o], far) => `<g class="p${far ? ' far' : ''}">${at(x, 320 + 34 * s, s, `<g class="bob">${who(t, n, { hand: [-1, 1].map((k) => up.includes(k) ? [90 * k, -140] : [33 * k, -40]), legs: false, ...o })}</g>`)}</g>`;
// One piece of a desk, 104 wide, with a panel and a buzzer.
const desk = (x, [a, b, d], far) => `<g${far ? ' class="far"' : ''}>${p(`M${x} 334h106V440h-106Z`, a)}<rect x="${x + 13}" y="350" width="78" height="100" rx="16" fill="${b}"/>${p(`M${x + 26} 318a26 23 0 0 1 52 0z`, '#F0382C')}${p(`M${x + 34} 312a18 16 0 0 1 14-10`, 'none', 'stroke="#FFB3A3" stroke-width="5" stroke-linecap="round"')}${p(`M${x + 18} 314h68v8h-68Z`, '#fff')}${p(`M${x} 320h106V338h-106Z`, d)}</g>`;
const team = (t, who, desks, cap, end, tone) => layer(`team t${t}`, who.map((w, i) => fan(t, w, !i)).join('') + desks.map((x, i) => desk(x, tone, i < 6)).join('') + [cap, end].map((x) => `<rect x="${x}" y="320" width="26" height="18" rx="9" fill="${tone[2]}"/>`).join(''));
const bit = ([x, y, f, r], i) => `<g class="bit" style="--i:${i}"><rect x="${x - 6}" y="${y - 3.5}" width="12" height="7" rx="2" fill="${f}" transform="rotate(${r} ${x} ${y})"/></g>`;
const bulbs = (cls, off) => `<rect class="bulbs ${cls}" x="44.500" y="8.500" width="311" height="227" rx="31" pathLength="96" fill="none" stroke="#FFF7DA" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 4" stroke-dashoffset="${off}"/>`;
const CHORUS = {
  top: top('', p('M-400 0C-300 74-150 34-96 142C-78 180-34 196 0 188V0Z', '#7A0D16') + p('M-250 0C-190 54-120 70-70 158C-52 178-26 190 0 188V0Z', '#96131B') + p('M-120 0C-90 60-58 110-34 185L0 188V0Z', '#7A0D16') + line('M-400 0C-300 74-150 34-96 142C-78 180-34 196 0 188', '#FFC95C', 7) + line('M-196 26C-150 66-112 96-88 150M-66 34C-40 84-26 130-20 184', '#5E0810', 5, 'opacity=".55"')),
  beams: `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="chbeam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFF0C4" stop-opacity=".3"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></linearGradient><linearGradient id="chgold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFE08A"/><stop offset=".5" stop-color="#FFBE3D"/><stop offset="1" stop-color="#EE8B1B"/></linearGradient></defs></svg>`
    + layer('', c(200, 130, 290, '#FFD98A', 'opacity=".12"') + c(200, 130, 226, '#FFE6A8', 'opacity=".17"')) + layer('beams', beam(-170, -17, 120) + beam(570, 17, 120)),
  stage: layer('', p(`M${L} 392Q-420 330 200 326T${R} 372H3000V700H${L}Z`, '#6B0F1C') + p(`M${L} 392Q-420 330 200 326T${R} 372V386Q700 342 200 341T${L} 406Z`, '#FFB347')),
  frame: layer('', `<rect x="34" y="-2" width="332" height="248" rx="42" fill="url(#chgold)"/><rect x="50" y="14" width="300" height="216" rx="28" fill="#8E3A08" opacity=".35"/>${bulbs('a', 0)}${bulbs('b', 2)}`),
  team0: team(0, [[2, -150, .78, [-1, 1], { tilt: 5 }], [3, -52, .82, [-1], { tilt: -6 }], [0, 46, .9, [-1, 1], { tilt: 4 }]], [-718, -614, -510, -406, -302, -198, -94, 9.5], -106, 100, ['#FFAE2B', '#E88A12', '#FFE09A']),
  team1: team(1, [[1, 550, .78, [-1, 1], { tilt: -5 }], [2, 452, .82, [1], { tilt: 6 }], [0, 354, .9, [-1, 1], { mood: 4, tilt: -4 }]], [1013.5, 909.5, 805.5, 701.5, 597.5, 493.5, 389.5, 286], 274, 480, ['#22B782', '#128A60', '#8DF0C8']),
  // The prize, with a face of its own.
  cup: layer('p cup', `<g class="bob">${p('M166 398H234V424H166Z', '#4A0A16')}${line('M168 286C136 282 140 326 176 330M232 286C264 282 260 326 224 330', '#F2A024', 10)}${p('M160 270H240C240 330 226 352 200 352S160 330 160 270Z', 'url(#chgold)')}${p('M170 278H182C181 306 184 326 192 340C176 332 170 308 170 278Z', '#FFF3C4')}<rect x="154" y="262" width="92" height="14" rx="7" fill="#FFE9A6"/>${p('M191 348H209V376H191Z', '#EE8B1B')}<rect x="172" y="372" width="56" height="28" rx="8" fill="#FFC64A"/><g fill="#3A1408"><circle cx="188" cy="298" r="5.500"/><circle cx="214" cy="298" r="5.500"/></g><path d="M189 312H213C212 330 190 330 189 312Z" fill="#7A1420"/><path d="M194 322Q201 316 208 322Q201 329 194 322Z" fill="#FF7A7A"/></g>`),
  bits: layer('', [[-24, 118, '#FFD04A', 30], [-78, 60, '#fff', -20], [-118, 150, '#35D6A0', 60], [6, 34, '#FF9BC4', 12], [404, 30, '#35D6A0', -30], [430, 112, '#FFD04A', 20], [486, 62, '#fff', 50], [520, 146, '#FF9BC4', -16], [392, 168, '#fff', 70], [-10, 176, '#fff', -50]].map(bit).join(''))
};

/* ---------- Easel: a hill made of paint. The pencil draws, and three crayons call out what it is ---------- */
const brush = (x, y, s, f, g, r = 0) => at(x, y, s, `${p('M-6 8L-4-74H4L6 8Z', '#E9B872')}${p('M1 8V-74H4L6 8Z', '#C48A45')}${p('M-10-92H10L7-70H-7Z', '#E8ECF2')}${p('M2-92H10L7-70H2Z', '#B9C1CF')}${p('M-13-90C-22-116-6-128-1-152C6-130 24-118 13-90Z', f)}${p('M2-90C14-108 6-130-1-152C6-130 24-118 13-90Z', g)}`, r);
const pool = (x, y, a, b, f, g) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/><ellipse cx="${x - a * .3}" cy="${y - b * .32}" rx="${a * .34}" ry="${b * .2}" fill="${g}"/>`;
const crayon = (n, x, y, s, f, g, face) => layer(`crayon n${n}`, at(x, y, s, `${line('M-10 0V20H-20M10 0V20H20', '#5A0C38', 7)}${p('M-26 4V-92H26V4Z', f)}${p('M10 4V-92H26V4Z', g)}${p('M-26-92L-9-122H9L26-92Z', f)}${p('M10-92L4-122H9L26-92Z', g)}${p('M-26-26H26V-14H-26ZM-26-86H26V-78H-26Z', '#fff', 'opacity=".55"')}<g fill="#fff"><circle cx="-9" cy="-58" r="9"/><circle cx="11" cy="-58" r="9"/></g><g class="ey" fill="#1D1D1F">${c(-9 + face * 4, -61, 4.6, '#1D1D1F')}${c(11 + face * 4, -61, 4.6, '#1D1D1F')}</g><path class="sh" d="M-5-42Q1-35 7-42" fill="none" stroke="#1D1D1F" stroke-width="3.6" stroke-linecap="round"/><ellipse class="oh" cx="1" cy="-39" rx="6" ry="7.500" fill="#5A1220"/>`));
const EASEL = {
  top: top('', p('M-460 0H0V74Q-10 90-20 74V52Q-30 40-40 52V108Q-52 126-64 108V44Q-76 32-88 44V62Q-98 76-108 62V34Q-122 22-136 34V84Q-147 100-158 84V28Q-174 16-190 28V46Q-200 58-210 46V20Q-232 10-254 20V54Q-264 66-274 54V14Q-300 6-330 12V26Q-339 36-348 26V8Q-400 6-460 0Z', '#7E0A40')),
  far: layer('', c(262, 170, 212, '#FFD3E0', 'opacity=".22"') + c(262, 170, 160, '#FFE3EA', 'opacity=".24"') + p(`M${L} 380Q-700 300-300 356Q-80 296 120 330Q420 250 640 330Q860 290 ${R} 340H3000V700H${L}Z`, '#B0185F') + brush(-122, 338, .62, '#FFC52E', '#E89A12', -5) + brush(-168, 346, .46, '#35C9D8', '#1795AC', 5) + brush(478, 318, .78, '#35C9D8', '#1795AC', 5) + brush(536, 326, .58, '#FF7A3D', '#D9531A', -5) + brush(660, 338, .8, '#FFC52E', '#E89A12', 4)),
  hill: layer('', p(`M${L} 470Q-500 392-60 366Q200 336 460 366Q800 392 ${R} 430H3000V720H${L}Z`, '#6B0D42') + p(`M${L} 470Q-500 392-60 366Q200 336 460 366Q800 392 ${R} 430V442Q800 404 460 378Q200 348-60 378Q-500 404 ${L} 482Z`, '#93195C')
    + pool(262, 398, 94, 17, '#35C9D8', '#B5F2F5') + pool(-196, 412, 82, 14, '#FFC52E', '#FFEBAA') + pool(560, 416, 96, 17, '#FF7A3D', '#FFC3A3') + pool(-620, 436, 100, 14, '#35C9D8', '#B5F2F5')),
  stand: layer('', line('M250 20L250 330', '#A8652B', 15) + line('M214 26L140 382M288 26L362 382', '#D9954E', 17) + p('M126 288H374V306H126Z', '#B87333') + p('M126 288H374V296H126Z', '#E9B06A')),
  crayons: crayon(0, -52, 372, 1.06, '#35C9D8', '#1795AC', 1) + crayon(1, 26, 392, 1.22, '#FFC52E', '#E89A12', 1) + crayon(2, 420, 390, 1.12, '#8FD14F', '#5FA32B', -1)
};

/* ---------- Petal: a garden. Five flowers in a row, and a butterfly that can't choose ---------- */
const leaf = (x, y, l, r, f = 'gL') => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${l / 100})" d="M0 0C-26 -26 -26 -72 0 -100C26 -72 26 -26 0 0Z" fill="url(#${f})"/>`;
// k = its letter, y = how high the head stands, s = its size. The stem bends toward the middle.
const bloom = (k, i, x, y, s, bend) => layer(`bloom b${i}`, `${line(`M${200 + (x - 200) * .62} 430Q${x + bend} ${(y + 430) / 2} ${x} ${y}`, '#0B6D69', 11)}<g transform="translate(${x} ${y}) scale(${s})"><g class="head">${K[k]()}<circle r="14" fill="url(#gC)"/></g></g>`);
const petal = ([x, y, f, r], i) => `<i class="petal" style="--x:${x};--y:${y};--r:${r}deg;--c:${f};--t:${7 + i % 3 * 2}s;--d:${-i * 2.3}s"></i>`;
const wing = '<path d="M4-4C16-46 58-52 60-26C61-8 34 2 4 2Z" fill="#FFD75A"/><path d="M4 2C30 0 48 12 42 28C35 44 10 32 4 8Z" fill="#FFA92E"/><circle cx="43" cy="-28" r="7" fill="#fff" opacity=".75"/>';
const tuft = (x, y, s) => leaf(x - 6, y, 58 * s, -34, 'gL2') + leaf(x + 6, y, 54 * s, 32, 'gL2') + leaf(x, y, 76 * s, -3);
const bud = (x, y, s, f) => at(x, y, s, line('M0 0V-52', '#0B6D69', 6) + Array.from({ length: 6 }, (_, i) => `<ellipse cy="-13" rx="8" ry="13" fill="${f}" transform="translate(0 -60) rotate(${i * 60})"/>`).join('') + c(0, -60, 7, '#FFF4DC'));
const QUINT = {
  top: DEFS + top('', leaf(6, -30, 150, 214, 'gL2') + leaf(-64, -34, 120, 192, 'gL2') + leaf(8, 46, 120, 246) + leaf(-24, -34, 128, 206) + leaf(-128, -30, 84, 176, 'gL2')),
  far: layer('', c(200, 210, 250, '#E9FFF6', 'opacity=".13"') + c(200, 210, 184, '#F3FFFA', 'opacity=".15"') + p(`M${L} 380Q-700 316-300 352Q-60 286 160 330Q420 262 640 322Q880 290 ${R} 336H3000V700H${L}Z`, '#1B8E95')
    + bud(-150, 356, .8, '#FF8B70') + bud(-184, 360, .6, '#FFD02E') + bud(566, 336, 1, '#FFA3C7') + bud(608, 344, .76, '#B9A4FF') + bud(700, 346, 1.05, '#FFD02E') + bud(536, 344, .66, '#fff') + bud(-560, 366, .5, '#FFA3C7')),
  petals: [[-90, 60, '#FFA3C7', 20], [130, 20, '#FFE678', -30], [452, 74, '#B9A4FF', 40], [330, 34, '#fff', 10], [590, 130, '#FF8B70', -20]].map(petal).join(''),
  back: layer('', leaf(80, 420, 250, -26, 'gL2') + leaf(320, 420, 250, 26, 'gL2') + leaf(176, 430, 170, -7, 'gL2') + leaf(226, 430, 170, 8, 'gL2') + leaf(-10, 430, 190, -46, 'gL2') + leaf(410, 430, 190, 46, 'gL2')),
  row: [['N', 3, 318, 196, 1.42, 16], ['U', 1, 84, 192, 1.46, -16], ['Q', 0, -26, 272, 1.36, -20], ['T', 4, 428, 276, 1.36, 20], ['I', 2, 200, 140, 1.52, 0]].map((b) => bloom(...b)).join(''),
  hill: layer('', leaf(120, 420, 150, -40) + leaf(280, 420, 150, 40) + leaf(160, 430, 170, -14) + leaf(244, 430, 170, 16) + p(`M${L} 470Q-500 400-60 384Q200 360 460 384Q800 400 ${R} 434H3000V720H${L}Z`, '#075A5C') + p(`M${L} 470Q-500 400-60 384Q200 360 460 384Q800 400 ${R} 434V445Q800 411 460 395Q200 371-60 395Q-500 411 ${L} 481Z`, '#12958A')
    + tuft(-104, 408, .8) + tuft(512, 410, 1) + tuft(706, 420, 1.2) + tuft(-330, 420, .6)),
  butterfly: `<div class="butterfly"><svg viewBox="0 -56 64 100">${wing}</svg><svg viewBox="0 -56 64 100">${wing}</svg><svg viewBox="-32 -56 64 100">${line('M0-10V20', '#0B3B44', 7)}${line('M-1-12Q-6-28-14-30M1-12Q6-28 14-30', '#0B3B44', 2.6)}</svg></div>`
};

/* ---------- Ruse: midnight. A house on the hill with the lights on, a big moon, and guests who all look guilty ---------- */
const win = (x, y, i) => `<path class="win" style="--i:${i}" d="M${x - 7} ${y}V${y - 18}a7 7 0 0 1 14 0V${y}Z" fill="#FFCB6B"/>`;
const manor = `${p('M-150 40V-62H150V40Z', '#241345')}${p('M60 40V-62H150V40Z', '#1A0D36')}${p('M-54 40V-104H54V40Z', '#2F1A58')}${p('M20 40V-104H54V40Z', '#241345')}${p('M-162-60L-132-104H-70L-54-60ZM162-60L132-104H70L54-60Z', '#160A2E')}${p('M-64-102L0-158L64-102Z', '#160A2E')}${p('M-172 40V-104H-128V40Z', '#2F1A58')}${p('M128 40V-104H172V40Z', '#241345')}${p('M-180-102L-150-172L-120-102ZM120-102L150-172L180-102Z', '#160A2E')}${line('M-150-172V-190M150-172V-190M0-158V-182', '#160A2E', 4)}${p('M-150-190l22 7-22 7zM150-190l22 7-22 7zM0-182l24 8-24 8z', '#D8395F')}${[[-150, -62], [-104, -22], [-78, -22], [150, -62], [104, -22], [78, -22], [-26, -62], [0, -62], [26, -62], [-150, -14], [150, -14]].map(([x, y], i) => win(x, y, i)).join('')}<path d="M-18 40V-4a18 18 0 0 1 36 0V40Z" fill="#FFCB6B"/>`;
const cypress = (x, y, s) => at(x, y, s, p('M0-150C22-96 26-40 16 6H-16C-26-40-22-96 0-150Z', '#160A2E') + p('M0-150C22-96 26-40 16 6H2C12-40 12-96 0-150Z', '#0E0620'));
const RUSE = {
  top: top('', [[-40, 44, 1.5], [-120, 22, 1], [-196, 52, 1.2], [-270, 20, .8], [-330, 40, 1], [-90, 88, .9], [-16, 118, 1.1]].map(([x, y, r]) => c(x, y, r * 2, '#fff', 'opacity=".8"')).join('')),
  far: layer('', c(338, 122, 156, '#FFE9C4', 'opacity=".1"') + c(338, 122, 124, '#FFEFD2', 'opacity=".16"') + c(338, 122, 94, '#FFF1D6') + c(372, 92, 15, '#F0D9B4') + c(330, 144, 21, '#F0D9B4') + c(378, 158, 11, '#F0D9B4') + p(`M${L} 420Q-700 340-200 356Q120 214 420 262Q700 300 ${R} 330H3000V700H${L}Z`, '#4A2A66') + at(150, 232, .84, manor) + p(`M${L} 440Q-600 372-160 372Q160 246 440 290Q760 330 ${R} 350H3000V700H${L}Z`, '#33194F')
    + cypress(-22, 326, .74) + cypress(-64, 344, .56) + cypress(466, 312, .9) + cypress(516, 322, .68) + cypress(690, 352, 1) + cypress(752, 360, .74) + cypress(-420, 380, .5)),
  bats: layer('bats', [[70, 74, 1], [128, 40, .66], [424, 92, .8]].map(([x, y, s]) => at(x, y, s, p('M0 0Q-8-12-14-4Q-26-16-40-6Q-28-4-26 6Q-16 0-10 8Q-4 4 0 10Q4 4 10 8Q16 0 26 6Q28-4 40-6Q26-16 14-4Q8-12 0 0Z', '#160A2E'))).join('')),
  guests: [[0, 0, 4, 22, 434, .76, { tilt: -6, mood: 0, look: 3, hand: [[-33, -40], [20, -52]] }], [1, 0, 2, 382, 434, .76, { tilt: 6, mood: 1, look: -3, hand: [[-20, -52], [33, -40]] }], [1, 3, 1, 202, 438, .9, { mood: 0, hand: [[-58, -78], [58, -78]] }]].map(([t, n, m, x, y, s, o]) => layer('guest', at(x, y, s, masked(t, n, m, o)))).join(''),
  hedge: layer('', p(`M${L} 404${Array.from({ length: Math.ceil((R - L) / 62) }, (_, i) => `q31-${34 + i * 7 % 13} 62 0`).join('')}H3000V700H${L}Z`, '#12081F') + [[-104, 0], [500, 2], [-330, 1], [790, 1]].map(([x, i]) => `${line(`M${x} 440V372`, '#5A3A1E', 7)}${p(`M${x - 15} 376H${x + 15}L${x + 9} 334H${x - 9}Z`, '#FFCB6B')}${p(`M${x - 18} 336H${x + 18}L${x} 316Z`, '#5A3A1E')}`).join(''))
};

/* ---------- Tempo: the clock is the ground, and the alarm clock jumps on its button ---------- */
const eyes = (y, g) => `${c(-g, y, 4.6, '#1D1D1F')}${c(g, y, 4.6, '#1D1D1F')}${line(`M-6 ${y + 10}q6 7 12 0`, '#1D1D1F', 3.4)}`;
const walker = (cls, body) => `<svg class="${cls}" viewBox="-50 -110 100 110">${line('M-11-26V-3h7M11-26V-3h7', '#0A3529', 6)}<g class="bd">${body}</g></svg>`;
const TEMPO = {
  boss: walker('boss', `${p('M-27-79a15 15 0 0 1 24-13zM27-79a15 15 0 0 0-24-13z', '#FFD15C')}${line('M0-90v-9', '#0A3529', 5)}${c(0, -101, 5, '#0A3529')}${c(0, -53, 35, '#F0533A')}${p('M10-86.500A35 35 0 0 1 10-19.500A44 44 0 0 0 10-86.500Z', '#C93A24')}${c(0, -53, 27, '#FFF6E3')}${line('M0-76v5M0-35v5M-23-53h5M18-53h5', '#D9C9A8', 3)}${eyes(-56, 10)}`),
  glass: walker('glass', `${p('M-22-92h44c0 22-14 27-14 36s14 14 14 36h-44c0-22 14-27 14-36s-14-14-14-36z', '#E9FBFF')}${p('M-18-80h36c-3 12-13 16-14 22h-8c-1-6-11-10-14-22zM-19-24c2-10 12-14 19-14s17 4 19 14z', '#FFB53D')}<rect x="-30" y="-101" width="60" height="12" rx="6" fill="#B5532F"/><rect x="-30" y="-27" width="60" height="12" rx="6" fill="#B5532F"/>${eyes(-79, 8)}`),
  egg: walker('egg', `${p('M0-98c21 0 34 30 34 48a34 32 0 0 1-68 0c0-18 13-48 34-48z', '#FF9DB0')}${p('M-34-48a34 32 0 0 0 68 0z', '#fff')}${line('M-20-48v7M-7-48v10M7-48v7M20-48v10', '#E0607C', 3.4)}${eyes(-68, 9)}`),
  dial: `<svg viewBox="-250 -250 500 500">${c(0, 0, 250, '#fff')}${c(0, 0, 237, '#0A5A45')}${c(0, 0, 226, '#F2FFF8', 'class="face"')}${Array.from({ length: 50 }, (_, i) => `<path transform="rotate(${i * 7.2})" d="M0-214v${i % 5 ? 12 : 24}" stroke="#0A5A45" stroke-width="${i % 5 ? 4 : 7}" stroke-linecap="round" opacity="${i % 5 ? .45 : 1}"/>`).join('')}</svg>`
};

/* Tempo's opening: a town of clocks at the edge of the big one, with the clockwork of the sky turning behind it */
const gear = (cls, x, y, r, n, f) => `<svg class="gear ${cls}" style="--x:${x};--y:${y};--r:${r}" viewBox="-110 -110 220 220">${Array.from({ length: n }, (_, i) => `<path transform="rotate(${i * 360 / n})" d="M-9-84L-6-106H6L9-84Z" fill="${f}"/>`).join('')}<path d="M0-88A88 88 0 1 1-.1-88ZM0-62A62 62 0 1 0 .1-62ZM0-24A24 24 0 1 1-.1-24Z" fill="${f}" fill-rule="evenodd"/>${[0, 60, 120].map((a) => `<path transform="rotate(${a})" d="M-6-70H6V70H-6Z" fill="${f}"/>`).join('')}</svg>`;
const dialface = (x, y, r, h, m) => `${c(x, y, r + 3, '#0A4334')}${c(x, y, r, '#FFF1C9')}${line(`M${x} ${y}V${y - r * .62}`, '#0A4334', r * .17, `transform="rotate(${m} ${x} ${y})"`)}${line(`M${x} ${y}V${y - r * .42}`, '#F0533A', r * .2, `transform="rotate(${h} ${x} ${y})"`)}`;
const pane = (x, y) => p(`M${x - 5} ${y}v-9a5 5 0 0 1 10 0v9Z`, '#FFD98A');
const tower = (x, y, s, h, a = '#0F7355', b = '#0B5C45') => at(x, y, s, `${p('M-24 90V-84H24V90Z', a)}${p('M8 90V-84H24V90Z', b)}${p('M-32-82H32V-90H-32Z', '#0A4334')}${p('M-30-90L0-140L30-90Z', '#F0533A')}${p('M10-90L0-140L30-90Z', '#C93A24')}${line('M0-140V-154', '#0A4334', 4)}${c(0, -157, 5, '#FFD15C')}${dialface(0, -58, 17, h, h * 5 + 40)}${pane(-9, -14)}${pane(9, -14)}${pane(0, 18)}`);
const cuckoo = (x, y, s, h) => at(x, y, s, `${p('M-34 60V-34H34V60Z', '#B5703A')}${p('M12 60V-34H34V60Z', '#94562A')}${p('M-50-24L0-74L50-24L42-16L0-56L-42-16Z', '#6E3B1C')}${p('M-9-38a9 9 0 0 1 18 0v10H-9Z', '#3C1E0D')}<g class="bird">${c(1, -35, 6, '#FFD15C')}${p('M6-37l9 3-9 3z', '#F0533A')}</g>${dialface(0, 0, 18, h, 200)}`);
const pine = (x, y, s) => at(x, y, s, `${p('M-4 40V0H4V40Z', '#6E3B1C')}${p('M0-86L22-44H12L28-10H-28L-12-44H-22Z', '#0A6B4E')}${p('M0-86L22-44H12L28-10H4Z', '#085A41')}`);
const sway = (x, len, art, i) => `<g class="swing" style="--i:${i};transform-origin:${x}px -10px">${line(`M${x} -10V${len}`, '#FFD98A', 3)}${art}</g>`;
TEMPO.top = top('', sway(-52, 92, `${c(-52, 108, 20, '#FFC44D')}${c(-57, 102, 11, '#FFE09A')}`, 0) + sway(-128, 44, p('M-139 44H-117L-121 80Q-128 92-135 80Z', '#C98A4B') + line('M-136 56H-120M-134 67H-122', '#8E5727', 3), 1) + sway(-160, 74, p('M-171 74H-149L-153 110Q-160 122-167 110Z', '#C98A4B') + line('M-168 86H-152M-166 97H-154', '#8E5727', 3), 2) + sway(-250, 26, `${c(-250, 36, 12, '#FFC44D')}${c(-253, 32, 6, '#FFE09A')}`, 3));
TEMPO.sky = gear('g0', 60, 190, 118, 16, '#8FF0C4') + gear('g1', 236, 104, 74, 12, '#8FF0C4') + gear('g2', 404, 220, 150, 20, '#8FF0C4') + gear('g3', -170, 250, 100, 14, '#8FF0C4') + gear('g4', 640, 150, 96, 14, '#8FF0C4');
TEMPO.town = layer('', p(`M${L} 330Q-700 300-300 318Q-60 276 160 304Q420 262 640 300Q880 270 ${R} 300H3000V700H${L}Z`, '#0E7D5B') + pine(-226, 296, .7) + pine(-262, 304, .9) + tower(-184, 330, .82, 50) + cuckoo(-112, 296, .82, 300) + pine(-60, 296, .8) + tower(-14, 318, 1.04, 120) + pine(34, 292, .56) + cuckoo(86, 300, .7, 70) + pine(296, 280, .62) + pine(372, 286, .7) + tower(412, 312, 1, 280) + pine(476, 286, .86) + pine(508, 292, .62) + tower(566, 330, .72, 20) + cuckoo(640, 300, .9, 40) + pine(700, 296, .9) + tower(770, 320, 1, 200) + pine(-420, 316, .8) + tower(-350, 330, .7, 90)
  + p(`M${L} 366Q-600 330-240 340Q100 316 420 334Q760 322 ${R} 340H3000V700H${L}Z`, '#0A6148'));

/* Shade's opening: a hill of tiles in the dark, all awake, and lamps that search the crowd */
const dim = (x, y, z, f, i) => `<g transform="translate(${x} ${y}) rotate(${(i * 7 % 9) - 4}) scale(${z})">${p('M-31-47H31Q47-47 47-31V31Q47 47 31 47H-31Q-47 47-47 31V-31Q-47-47-31-47Z', f)}<g class="ey" style="--i:${i % 7}">${c(-15, -6, 10, '#DCE8F2')}${c(15, -6, 10, '#DCE8F2')}${c(-15 + (x > 200 ? -4 : 4), -5, 5, '#12181F')}${c(15 + (x > 200 ? -4 : 4), -5, 5, '#12181F')}</g></g>`;
const rank = (y, step, z, f, odd) => Array.from({ length: Math.ceil(1700 / step) }, (_, i) => { const x = -640 + i * step + odd; return dim(x, y - 34 * Math.sin((x + 160) / 190) + i * 29 % 17, z, f, i + odd); }).join('');
const lamp = (x, r, z) => at(x, 0, z, `${p('M-3-20H3V22H-3Z', '#5B7086')}<g transform="translate(0 30) rotate(${r})">${p('M-15-16H15L23 26H-23Z', '#42566B')}${p('M4-16H15L23 26H8Z', '#334456')}<ellipse cy="26" rx="23" ry="7" fill="#FFF3C4"/></g>`);
const SHADE = {
  top: top('', p('M-460-6H0V6H-460Z', '#42566B') + lamp(-60, 24, 1.1) + lamp(-190, 6, .9) + lamp(-318, -14, .74)),
  beams: [[78, 14, 120], [330, -10, 130], [560, -20, 120]].map(([x, a, w], i) => layer(`beam m${i}`, `<path d="M${x} -700L${x - w * 1.6} 640H${x + w * 1.6}Z" fill="#FFF3C4" opacity=".1" transform="rotate(${a / 2} ${x} -700)"/>`)).join(''),
  town: layer('', rank(222, 62, .56, '#24323F', 0) + rank(268, 80, .74, '#2D3E4F', 31) + rank(322, 100, .95, '#38506A', 12))
};

/* ---------- Differ: a golden afternoon. Two houses, the same down to the flower pots, and the same cat on both roofs. Nearly the same ---------- */
// Every thing that can change is drawn twice, and .on shows the other one. The ring comes when somebody spots it.
const either = (n, a, b, [x, y, r]) => `<g class="ei e${n}"><g class="a">${a}</g><g class="b">${b}</g><g class="spot"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="13"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#E5342B" stroke-width="6"/></g></g>`;
const flowers = (f) => [-22, 0, 22].map((x, i) => `${line(`M${x} 0V${i === 1 ? -18 : -11}`, '#3C6B2E', 4)}${c(x, i === 1 ? -24 : -16, 9, f)}${c(x, i === 1 ? -24 : -16, 3.4, '#FFF1C9')}`).join('');
const twin = (n, x) => layer(`twin h${n}`, at(x, 0, 1, `${p('M46 250V186H72V270Z', '#8E3A1E')}${p('M42 178H76V190H42Z', '#6B2A14')}${either(4, '', `${p('M50 176Q44 160 58 160Q72 160 68 176Z', '#8E5727')}${c(54, 154, 7, '#FFF1C9')}${c(66, 152, 7, '#FFF1C9')}${p('M46 162Q34 154 40 144Q50 146 54 160Z', '#2F7FE0')}`, [58, 160, 30])}
  ${p('M-76 262H76V440H-76Z', '#FFF7E0')}${p('M34 262H76V440H34Z', '#F3D9A4')}${p('M-96 270L-46 196H46L96 270Z', '#C2412B')}${p('M46 196L96 270H50L18 196Z', '#9C2F1D')}${p('M-100 266H100V278H-100Z', '#7A2414')}
  ${either(2, `${c(-38, 318, 21, '#7A3B14')}${c(-38, 318, 15.500, '#FFC94D')}${line('M-38 303V333M-53 318H-23', '#7A3B14', 4)}`, `${p('M-60 296H-16V340H-60Z', '#7A3B14')}${p('M-54 302H-22V334H-54Z', '#FFF6D8')}`, [-38, 318, 33])}${p('M-66 354H-10V368H-66Z', '#8E5727')}<g transform="translate(-38 354)">${either(3, flowers('#E5342B'), flowers('#8A4FD0'), [0, -14, 34])}</g>
  ${either(1, `${p('M12 420V330a22 22 0 0 1 44 0V420Z', '#1F7A70')}${c(46, 372, 4, '#FFC94D')}`, `${p('M12 420V330a22 22 0 0 1 44 0V420Z', '#7A2F8E')}${c(22, 372, 4, '#FFC94D')}`, [34, 350, 40])}
  <g transform="translate(-14 200) scale(1.32)"><g class="purr"><path class="tail" d="M24-6C48-8 44-34 38-46C34-56 44-62 48-56" fill="none" stroke="#F08A3C" stroke-width="11" stroke-linecap="round"/>${p('M-26 0C-30-34-14-48 0-48S30-34 26 0Z', '#F59345')}${p('M6 0C14-20 12-40 2-48C20-46 30-30 26 0Z', '#D9752A')}${p('M-26-56L-24-86L-8-74H8L24-86L26-56C26-38 12-32 0-32S-26-38-26-56Z', '#F59345')}${p('M-22-79L-20-70L-13-73ZM22-79L20-70L13-73Z', '#FFC9B0')}${line('M0-73V-66M-7-72V-67M7-72V-67', '#C4611C', 3)}<g class="ey">${c(-10, -57, 5.4, '#1D1D1F')}${c(10, -57, 5.4, '#1D1D1F')}${c(-8.4, -59, 1.7, '#fff')}${c(11.600, -59, 1.7, '#fff')}</g>${p('M-3.500-49H3.500L0-45Z', '#C93A4E')}${line('M0-45q-4 5-8 1M0-45q4 5 8 1', '#1D1D1F', 2.2)}${line('M-18-49L-33-52M-18-46L-33-45M18-49L33-52M18-46L33-45', '#A8501C', 1.5)}
  ${either(5, `${p('M0-31L-16-40V-21ZM0-31L16-40V-21Z', '#2F7FE0')}${c(0, -31, 5, '#1E5FB0')}`, `${p('M-19-37Q0-26 19-37L17-26Q0-16-17-26Z', '#E5342B')}${p('M6-26L20-4L8-2L0-22Z', '#C22418')}`, [0, -30, 22])}${either(0, '', `${p('M-20-76L4-118L23-78Q0-70-20-76Z', '#7A3FC0')}${p('M-20-76L-13-88Q6-82 18-88L23-78Q0-70-20-76Z', '#FFD95C')}${c(4, -118, 7, '#FFD95C')}`, [1, -96, 34])}</g></g>`));
const tidy = (x, y, s) => at(x, y, s, `${p('M0-120C20-80 24-32 14 6H-14C-24-32-20-80 0-120Z', '#2F8060')}${p('M0-120C20-80 24-32 14 6H2C12-32 10-80 0-120Z', '#22664C')}`);
const small = (x, y, s, f, g) => at(x, y, s, `${p('M-30 40V-20H30V40Z', f)}${p('M10 40V-20H30V40Z', g)}${p('M-40-16L-14-50H14L40-16Z', '#A83A20')}${p('M-8 40V14h16V40ZM-20-8h12V4h-12ZM10-8h12V4H10Z', '#7A3B14')}`);
const DIFFER = {
  top: top('', line('M0 26Q-60 66-120 30T-240 26T-360 16T-460 0', '#6B3400', 3) + [[-28, 43], [-64, 52], [-100, 42], [-148, 22], [-184, 22], [-220, 28], [-268, 28], [-306, 22], [-342, 17]].map(([x, y], i) => `${c(x, y + 10, 17, '#FFE28A', 'opacity=".25"')}${c(x, y + 10, 9, i % 2 ? '#FFF1C9' : '#FFD35C')}${p(`M${x - 5} ${y - 2}h10v6h-10z`, '#6B3400')}`).join('')),
  far: layer('', c(200, 206, 168, '#FFE9A8', 'opacity=".22"') + c(200, 206, 128, '#FFF1C4', 'opacity=".34"') + c(200, 206, 88, '#FFFBEA') + p(`M${L} 392Q-700 300-260 344Q-60 262 160 322Q420 250 660 326Q880 276 ${R} 330H3000V700H${L}Z`, '#F0B41C') + small(-190, 318, .8, '#FFF0C4', '#EFCB86') + small(-262, 334, .66, '#FFF7E0', '#F3D9A4') + small(560, 296, .9, '#FFF0C4', '#EFCB86') + small(648, 314, .72, '#FFF7E0', '#F3D9A4') + tidy(-140, 344, .6) + tidy(498, 316, .7) + tidy(-320, 350, .8) + tidy(604, 330, .54) + tidy(730, 350, .8) + tidy(790, 350, .6)),
  birds: layer('flock', [[52, 62, 1], [350, 30, .8], [384, 52, .6], [-90, 90, .8], [520, 100, .9]].map(([x, y, s]) => at(x, y, s, line('M-16 0Q-8-12 0 0Q8-12 16 0', '#6B4E00', 4.5))).join('')),
  hill: layer('', p(`M${L} 452Q-500 388-60 374Q200 350 460 374Q800 392 ${R} 424H3000V720H${L}Z`, '#D99A08') + p(`M${L} 452Q-500 388-60 374Q200 350 460 374Q800 392 ${R} 424V436Q800 404 460 386Q200 362-60 386Q-500 400 ${L} 464Z`, '#FFE066')),
  twins: twin(0, 76) + twin(1, 324),
  front: layer('', p(`M${L} 470Q-500 414-60 404Q200 388 460 404Q800 414 ${R} 440H3000V720H${L}Z`, '#A06A00') + line('M168 408V376M232 408V376M156 384H244', '#FFF7E0', 7) + tidy(-64, 412, .78) + tidy(464, 412, .78) + tidy(-250, 420, 1) + tidy(690, 424, 1.1))
};

return { SHADE, CARAT, CHORUS, EASEL, QUINT, RUSE, TEMPO, DIFFER };
};
