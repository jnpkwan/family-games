// The little worlds on the cards of the home page. Each one is drawn like Flight's: a sky with something in it, ground that runs from edge to edge, and somebody busy on it.
// Everything stands on the same stage, 400 wide and 420 high. The ground goes on far past both sides, so it reaches the edges of any card. Only the build reads this file.
// It gets the people, gems and masks from the games' own art.
export const worlds = ({ PEOPLE, WEDGES, masked }) => {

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
const CARAT = {
  top: top('', crystal(-34, -8, 26, 104, 186, DEEP) + crystal(-92, -8, 20, 70, 174, DEEP) + crystal(-176, -8, 24, 52, 184, DEEP) + crystal(-250, -8, 15, 32, 176, DEEP) + crystal(-8, -8, 18, 66, 172, VIOLET)),
  far: layer('', far + p(`M${L} 392Q-500 330 200 352T${R} 356V640H${L}Z`, '#5A1E9A')),
  near: layer('', p(`M${L} 402Q-400 362 180 374T${R} 384V700H${L}Z`, '#35105F') + p(`M${L} 402Q-400 362 180 374T${R} 384V392Q700 376 180 382T${L} 410Z`, '#7B33C4')
    + line(`M${L} 408Q-400 372 180 382T${R} 392`, '#F0B450', 5) + patch(-262, 398, 1.05, PINK, VIOLET) + patch(-720, 404, .6, TEAL, VIOLET) + patch(516, 404, 1.25, TEAL, VIOLET) + patch(742, 404, 1.5, PINK, VIOLET)),
  cart: layer('cart', at(44, 224, 1.62, PEOPLE[0][1])
    + line('M4 288Q-54 250-44 184', '#8E1238', 27) + c(-43, 166, 16, '#E2B08A') + at(-44, 130, 2.9, WEDGES[11].g, -8)
    + `<g transform="translate(40 286)">${heap}</g>` + p('M-74 290H154L134 372H-54Z', '#D9772B') + p('M96 290H154L134 372H84Z', '#B2571A') + p('M-84 282H164V300H-84Z', '#FFC95C') + p('M96 282H164V300H96Z', '#E9A23A')
    + [-24, 40, 104].map((x) => c(x, 332, 5, '#FFC95C')).join('') + [-22, 102].map((x) => `${c(x, 372, 23, '#1D0838')}${c(x, 372, 13, '#FFC95C')}${c(x, 372, 5, '#1D0838')}`).join('')),
  stars: [[-104, 92, 1], [60, 40, .7], [-96, 170, .7], [420, 46, 1]].map(([x, y, s], i) => `<i class="spark" style="--x:${x};--y:${y};--s:${s};--d:${-i * .9}s"></i>`).join('')
};

/* ---------- Chorus: a show. The board hangs over the stage, two teams shout from their desks, and the front rows cheer ---------- */
const beam = (x, a, w) => p(`M0 0L${-w} 1100H${w}Z`, '#FFE9B8', `opacity=".17" transform="translate(${x} -60) rotate(${a})"`);
const desk = (x, a, b, d) => `<g transform="translate(${x} 0)">${p('M-104 318H104L92 432H-92Z', a)}${p('M40 318H104L92 432H48Z', b)}${p('M-114 306H114V326H-114Z', d)}${p('M-26 306a26 22 0 0 1 52 0z', '#E5342B')}${p('M-34 302H34V309H-34Z', '#fff')}</g>`;
const fan = (x, y, s, f, up) => at(x, y, s, `${c(0, 0, 22, f)}${p('M-38 90C-38 38-24 26 0 26S38 38 38 90Z', f)}${up & 1 ? line('M-30 52Q-48 20-40-18', f, 13) : ''}${up & 2 ? line('M30 52Q50 18 38-24', f, 13) : ''}`);
const rows = (y, step, s, f, odd) => Array.from({ length: Math.ceil((R - L) / step) }, (_, i) => fan(L + i * step + (i * 37 % 17), y + i * 53 % 15, s, f, (i * 7 + odd) % 4)).join('');
const team = (t, x, who) => layer(`team t${t}`, who.map(([n, dx, y, s, shirt]) => `<g class="p">${at(x + dx, y, s, `${p('M-37 50H37V84H-37Z', shirt)}<g class="bob">${PEOPLE[t][n]}</g>`)}</g>`).join('') + desk(x, ...(t ? ['#1FAE7C', '#148660', '#6BE3B6'] : ['#FFA928', '#DE7E0C', '#FFD98A'])));
const CHORUS = {
  top: top('', p('M-460 0H0V30Q-29 62-58 30Q-86 60-115 30Q-144 58-172 26Q-200 50-230 22Q-259 42-288 18Q-316 34-345 14Q-374 26-402 8Q-430 16-460 0Z', '#8E1710') + line('M0 30Q-29 62-58 30Q-86 60-115 30Q-144 58-172 26Q-200 50-230 22Q-259 42-288 18Q-316 34-345 14Q-374 26-402 8', '#FFC95C', 4)),
  beams: layer('beams', beam(40, 24, 96) + beam(360, -24, 96) + beam(610, -30, 90)),
  stage: layer('', p(`M${L} 392Q-420 344 200 340T${R} 380V700H${L}Z`, '#7A1420') + p(`M${L} 392Q-420 344 200 340T${R} 380V392Q700 354 200 354T${L} 404Z`, '#FFB347')),
  team0: team(0, 14, [[3, -46, 244, 1.42, '#0E6B57'], [0, 42, 240, 1.52, '#fff']]), team1: team(1, 386, [[2, 46, 244, 1.42, '#C22E6A'], [0, -42, 240, 1.52, '#6B3FCB']]),
  fans: layer('fans a', rows(398, 92, .95, '#5C0D1A', 1)) + layer('fans b', rows(424, 108, 1.15, '#3A0712', 2))
};

/* ---------- Easel: a hill made of paint. The pencil draws, and three crayons call out what it is ---------- */
const brush = (x, y, s, f, g, r = 0) => at(x, y, s, `${p('M-6 8L-4-74H4L6 8Z', '#E9B872')}${p('M1 8V-74H4L6 8Z', '#C48A45')}${p('M-10-92H10L7-70H-7Z', '#E8ECF2')}${p('M2-92H10L7-70H2Z', '#B9C1CF')}${p('M-13-90C-22-116-6-128-1-152C6-130 24-118 13-90Z', f)}${p('M2-90C14-108 6-130-1-152C6-130 24-118 13-90Z', g)}`, r);
const pool = (x, y, a, b, f, g) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/><ellipse cx="${x - a * .3}" cy="${y - b * .32}" rx="${a * .34}" ry="${b * .2}" fill="${g}"/>`;
const crayon = (n, x, y, s, f, g, face) => layer(`crayon n${n}`, at(x, y, s, `${line('M-10 0V20H-20M10 0V20H20', '#5A0C38', 7)}${p('M-26 4V-92H26V4Z', f)}${p('M10 4V-92H26V4Z', g)}${p('M-26-92L-9-122H9L26-92Z', f)}${p('M10-92L4-122H9L26-92Z', g)}${p('M-26-26H26V-14H-26ZM-26-86H26V-78H-26Z', '#fff', 'opacity=".55"')}<g fill="#fff"><circle cx="-9" cy="-58" r="9"/><circle cx="11" cy="-58" r="9"/></g><g class="ey" fill="#1D1D1F">${c(-9 + face * 4, -61, 4.6, '#1D1D1F')}${c(11 + face * 4, -61, 4.6, '#1D1D1F')}</g><path class="sh" d="M-5-42Q1-35 7-42" fill="none" stroke="#1D1D1F" stroke-width="3.6" stroke-linecap="round"/><ellipse class="oh" cx="1" cy="-39" rx="6" ry="7.500" fill="#5A1220"/>`));
const EASEL = {
  top: top('', p('M-460 0H0V74Q-10 90-20 74V52Q-30 40-40 52V108Q-52 126-64 108V44Q-76 32-88 44V62Q-98 76-108 62V34Q-122 22-136 34V84Q-147 100-158 84V28Q-174 16-190 28V46Q-200 58-210 46V20Q-232 10-254 20V54Q-264 66-274 54V14Q-300 6-330 12V26Q-339 36-348 26V8Q-400 6-460 0Z', '#7E0A40')),
  far: layer('', c(262, 170, 212, '#FFD3E0', 'opacity=".22"') + c(262, 170, 160, '#FFE3EA', 'opacity=".24"') + p(`M${L} 380Q-700 300-300 356Q-80 296 120 330Q420 250 640 330Q860 290 ${R} 340V700H${L}Z`, '#B0185F') + brush(-122, 338, .62, '#FFC52E', '#E89A12', -5) + brush(-168, 346, .46, '#35C9D8', '#1795AC', 5) + brush(478, 318, .78, '#35C9D8', '#1795AC', 5) + brush(536, 326, .58, '#FF7A3D', '#D9531A', -5) + brush(660, 338, .8, '#FFC52E', '#E89A12', 4)),
  hill: layer('', p(`M${L} 470Q-500 392-60 366Q200 336 460 366Q800 392 ${R} 430V720H${L}Z`, '#6B0D42') + p(`M${L} 470Q-500 392-60 366Q200 336 460 366Q800 392 ${R} 430V442Q800 404 460 378Q200 348-60 378Q-500 404 ${L} 482Z`, '#93195C')
    + pool(262, 398, 94, 17, '#35C9D8', '#B5F2F5') + pool(-196, 412, 82, 14, '#FFC52E', '#FFEBAA') + pool(560, 416, 96, 17, '#FF7A3D', '#FFC3A3') + pool(-620, 436, 100, 14, '#35C9D8', '#B5F2F5')),
  stand: layer('', line('M250 20L250 330', '#A8652B', 15) + line('M214 26L140 382M288 26L362 382', '#D9954E', 17) + p('M126 288H374V306H126Z', '#B87333') + p('M126 288H374V296H126Z', '#E9B06A')),
  crayons: crayon(0, -52, 372, 1.06, '#35C9D8', '#1795AC', 1) + crayon(1, 26, 392, 1.22, '#FFC52E', '#E89A12', 1) + crayon(2, 420, 390, 1.12, '#8FD14F', '#5FA32B', -1)
};

/* ---------- Quint: fiesta. Flags across the square, the drum in the middle, and five numbers in a row ---------- */
const flags = (x0, y0, x1, y1, sag, n, k) => { const q = (t) => [x0 * (1 - t) ** 2 + (x0 + x1) * t * (1 - t) + x1 * t * t, y0 * (1 - t) ** 2 + ((y0 + y1) + sag * 2) * t * (1 - t) + y1 * t * t], F = ['#E8412F', '#fff', '#2E7BF6', '#FFD84D', '#0FA67A', '#FF8FB4']; return line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`, '#6B2C00', 2.6) + Array.from({ length: n }, (_, i) => { const [x, y] = q((i + .5) / n); return p(`M${(x - 12).toFixed(1)} ${(y - 1).toFixed(1)}h24l-12 30z`, F[(i + k) % 6]); }).join(''); };
const house = (x, y, s, r = 0) => at(x, y, s, `${line('M-44 0V-34M44 0V-34M-14 0V-34M16 0V-34', '#5A2400', 7)}${p('M-54-34H54V-88H-54Z', '#B8621B')}${p('M18-34H54V-88H18Z', '#96480D')}${p('M-34-76H-6V-48H-34Z', '#FFE08A')}${p('M4-80H28V-34H4Z', '#5A2400')}${p('M-76-82L-34-134H34L76-82Z', '#7A3605')}${p('M34-134L76-82H30L18-134Z', '#5F2800')}${line('M10-4V-34M30-4V-34M10-12H30M10-23H30', '#E9A95A', 4)}`, r);
const palm = (x, y, s, r = 0) => at(x, y, s, `<path d="M0 4q-10-60 8-124" fill="none" stroke="#7A3605" stroke-width="11" stroke-linecap="round"/>${[-168, -125, -80, -35, 8].map((a) => `<path d="M0 0q34-26 74 10q-40-8-74-10z" fill="#5B7A1E" transform="translate(8 -120) rotate(${a})"/><path d="M0 0q36-16 74 10q-38-2-74-10z" fill="#466114" transform="translate(8 -120) rotate(${a})"/>`).join('')}${c(4, -112, 7, '#5F2800')}${c(16, -110, 7, '#5F2800')}`, r);
const buddy = (i, f, g) => `<svg class="buddy" style="--i:${i}" viewBox="-46 -46 92 112">${line('M-13 34V56H-24M13 34V56H24', '#4A1E00', 7)}${c(0, 0, 42, f)}${p('M0-42A42 42 0 0 1 0 42A60 60 0 0 0 0-42Z', g)}${c(0, 0, 27, '#fff')}<g class="wink">${c(-9, -5, 4.6, '#1D1D1F')}${c(9, -5, 4.6, '#1D1D1F')}</g><path class="sm" d="M-9 6Q0 16 9 6" fill="none" stroke="#1D1D1F" stroke-width="3.800" stroke-linecap="round"/><path class="oh" d="M-10 5H10Q8 19 0 19T-10 5Z" fill="#7A1220"/><ellipse cx="-16" cy="-24" rx="10" ry="6" fill="#fff" opacity=".45" transform="rotate(-38 -16 -24)"/></svg>`;
const QUINT = {
  top: top('', flags(0, 74, -430, -6, 40, 13, 0) + flags(0, 18, -270, -6, 50, 8, 3)),
  far: layer('', c(200, 220, 260, '#FFE9A8', 'opacity=".2"') + p(`M${L} 380Q-700 330-260 352Q40 306 300 330Q640 296 ${R} 340V700H${L}Z`, '#C96F0C') + palm(-128, 348, .62, -5) + palm(-176, 354, .46, 7) + house(516, 342, .84) + palm(620, 336, .95, 6) + palm(446, 336, .72, -7) + house(-600, 352, .5) + house(760, 336, .7)),
  hill: layer('', p(`M${L} 460Q-500 386-60 372Q200 350 460 372Q800 392 ${R} 430V720H${L}Z`, '#7A3300') + p(`M${L} 460Q-500 386-60 372Q200 350 460 372Q800 392 ${R} 430V441Q800 403 460 383Q200 361-60 383Q-500 397 ${L} 471Z`, '#A34E08')),
  row: `<div class="row">${[['#2E7BF6', '#1D5BC4'], ['#E8412F', '#B92717'], ['#0FA67A', '#087C5A'], ['#8B4DF2', '#672FC2'], ['#3B4768', '#27304A']].map(([f, g], i) => buddy(i, f, g)).join('')}</div>`
};

/* ---------- Ruse: midnight. A house on the hill with the lights on, a big moon, and guests who all look guilty ---------- */
const win = (x, y, i) => `<path class="win" style="--i:${i}" d="M${x - 7} ${y}V${y - 18}a7 7 0 0 1 14 0V${y}Z" fill="#FFCB6B"/>`;
const manor = `${p('M-150 40V-62H150V40Z', '#241345')}${p('M60 40V-62H150V40Z', '#1A0D36')}${p('M-54 40V-104H54V40Z', '#2F1A58')}${p('M20 40V-104H54V40Z', '#241345')}${p('M-162-60L-132-104H-70L-54-60ZM162-60L132-104H70L54-60Z', '#160A2E')}${p('M-64-102L0-158L64-102Z', '#160A2E')}${p('M-172 40V-104H-128V40Z', '#2F1A58')}${p('M128 40V-104H172V40Z', '#241345')}${p('M-180-102L-150-172L-120-102ZM120-102L150-172L180-102Z', '#160A2E')}${line('M-150-172V-190M150-172V-190M0-158V-182', '#160A2E', 4)}${p('M-150-190l22 7-22 7zM150-190l22 7-22 7zM0-182l24 8-24 8z', '#D8395F')}${[[-150, -62], [-104, -22], [-78, -22], [150, -62], [104, -22], [78, -22], [-26, -62], [0, -62], [26, -62], [-150, -14], [150, -14]].map(([x, y], i) => win(x, y, i)).join('')}<path d="M-18 40V-4a18 18 0 0 1 36 0V40Z" fill="#FFCB6B"/>`;
const cypress = (x, y, s) => at(x, y, s, p('M0-150C22-96 26-40 16 6H-16C-26-40-22-96 0-150Z', '#160A2E') + p('M0-150C22-96 26-40 16 6H2C12-40 12-96 0-150Z', '#0E0620'));
const RUSE = {
  top: top('', [[-40, 44, 1.5], [-120, 22, 1], [-196, 52, 1.2], [-270, 20, .8], [-330, 40, 1], [-90, 88, .9], [-16, 118, 1.1]].map(([x, y, r]) => c(x, y, r * 2, '#fff', 'opacity=".8"')).join('')),
  far: layer('', c(338, 122, 156, '#FFE9C4', 'opacity=".1"') + c(338, 122, 124, '#FFEFD2', 'opacity=".16"') + c(338, 122, 94, '#FFF1D6') + c(372, 92, 15, '#F0D9B4') + c(330, 144, 21, '#F0D9B4') + c(378, 158, 11, '#F0D9B4') + p(`M${L} 420Q-700 340-200 356Q120 214 420 262Q700 300 ${R} 330V700H${L}Z`, '#4A2A66') + at(150, 232, .84, manor) + p(`M${L} 440Q-600 372-160 372Q160 246 440 290Q760 330 ${R} 350V700H${L}Z`, '#33194F')
    + cypress(-22, 326, .74) + cypress(-64, 344, .56) + cypress(466, 312, .9) + cypress(516, 322, .68) + cypress(690, 352, 1) + cypress(752, 360, .74) + cypress(-420, 380, .5)),
  bats: layer('bats', [[70, 74, 1], [128, 40, .66], [424, 92, .8]].map(([x, y, s]) => at(x, y, s, p('M0 0Q-8-12-14-4Q-26-16-40-6Q-28-4-26 6Q-16 0-10 8Q-4 4 0 10Q4 4 10 8Q16 0 26 6Q28-4 40-6Q26-16 14-4Q8-12 0 0Z', '#160A2E'))).join('')),
  guests: [[0, 0, 4, 18, 336, 1.7], [1, 0, 2, 388, 336, 1.7], [1, 3, 1, 202, 326, 2.05]].map(([t, n, m, x, y, s]) => layer('guest', at(x, y, s, masked(t, n, m)))).join(''),
  hedge: layer('', p(`M${L} 404${Array.from({ length: Math.ceil((R - L) / 62) }, (_, i) => `q31-${34 + i * 7 % 13} 62 0`).join('')}V700H${L}Z`, '#12081F') + [[-104, 0], [500, 2], [-330, 1], [790, 1]].map(([x, i]) => `${line(`M${x} 440V372`, '#5A3A1E', 7)}${p(`M${x - 15} 376H${x + 15}L${x + 9} 334H${x - 9}Z`, '#FFCB6B')}${p(`M${x - 18} 336H${x + 18}L${x} 316Z`, '#5A3A1E')}`).join(''))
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

return { CARAT, CHORUS, EASEL, QUINT, RUSE, TEMPO };
};
