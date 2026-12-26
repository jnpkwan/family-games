// The pencil box for Differ's places: ink lines, people, animals and small things. All of it plain text for an SVG, no imports.

export const INK = '#3A2036';
export const dk = (h, k = .2) => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
export const lt = (h, k = .3) => `#${[1, 3, 5].map((i) => { const n = parseInt(h.slice(i, i + 2), 16); return Math.round(n + (255 - n) * k).toString(16).padStart(2, '0'); }).join('')}`;
// p, c, e, b are inked (the line comes from the group around them). P, C, E, B are flat color: shade, light, print.
export const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
export const e = (x, y, a, h, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${h}" fill="${f}" ${o}/>`, b = (x, y, w, h, f, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
export const N = 'stroke="none"', P = (d, f, a = 1) => p(d, f, `${N} opacity="${a}"`), C = (x, y, r, f, a = 1) => c(x, y, r, f, `${N} opacity="${a}"`), E = (x, y, r, h, f, a = 1) => e(x, y, r, h, f, `${N} opacity="${a}"`), B = (x, y, w, h, f, a = 1, r = 0) => b(x, y, w, h, f, r, `${N} opacity="${a}"`);
export const l = (d, s = INK, w = 1.1, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export const limb = (d, f, w) => l(d, INK, w + 2.2) + l(d, f, w);
export const at = (x, y, s, art, way = 1) => `<g transform="translate(${x} ${y}) scale(${s * way} ${s})">${art}</g>`;
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), clip = (id, shape, art) => `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${art}</g>`;
export const grad = (id, L, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${L.map(([o, f, a = 1]) => `<stop offset="${o}" stop-color="${f}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const word = (x, y, s, t, f, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Arial Rounded MT Bold,ui-rounded,Arial,sans-serif" font-weight="700" ${N} ${o}>${t}</text>`;

export const REDS = ['#DE4B3B', '#E8743B', '#C93A63'], BRIGHT = ['#DE4B3B', '#F2B233', '#2E9C8F', '#3F7FCB', '#8A5BB5', '#EC7FA5', '#6FA83F', '#F4E9D2'];
export const SKIN = ['#C98A5E', '#B57349', '#DBA173', '#A9673F'], HAIR = ['#2B1B26', '#3E2622', '#241A2E'];

/* ---------- people. Feet at 0, 0. About 74 tall ---------- */
// arms: two paths from the shoulders. print: 0 plain, 1 stripes, 2 dots, 3 a pocket. hair: 0 short, 1 long, 2 bun, 3 cap, 4 bald and gray, 5 pigtails, 6 straw hat
export function person(o, id, x, y, s, q, way = 1) {
  const skin = q.skin || SKIN[o.r(id + 'k', 4)], hair = q.gray ? '#D9D3DA' : HAIR[o.r(id + 'h', 3)], sh = q.shirt, leg = q.leg || '#4B5B8C', K = `${o.id}${id}`;
  const legs = q.sit ? limb('M-5-26L-7-14L4-13L4-2', leg, 7) + limb('M4-26L4-16L14-14L14-2', dk(leg, .12), 7) + p('M1-3h9v4H1ZM11-3h9v4H11Z', q.shoe || '#7A4630') : q.skirt ? limb('M-4-16V-3', skin, 4) + limb('M4-16V-3', skin, 4) + p('M-10-30H10L15-11Q0-6-15-11Z', q.skirt) + P('M4-30H10L15-11Q10-9 6-8.500Z', dk(q.skirt), .8) + p('M-8-3h7v3.500h-7ZM1-3h7v3.500H1Z', q.shoe || '#7A4630') : limb('M-5-28V-4', leg, 7) + limb('M5-28V-4', dk(leg, .12), 7) + p('M-11-4h10v4.500h-10ZM1-4h10v4.500H1Z', q.shoe || '#7A4630');
  const body = 'M-11-28Q-13-48-7-51Q0-53 7-51Q13-48 11-28Q0-25-11-28Z';
  const print = q.print === 1 ? many(4, (i) => B(-14, -48 + i * 5.6, 28, 2.6, q.ink || '#fff', .9)) : q.print === 2 ? [[-6, -45], [2, -46], [-2, -39], [6, -40], [-7, -33], [2, -32], [8, -47]].map(([a, d]) => C(a, d, 1.7, q.ink || '#fff', .95)).join('') : q.print === 3 ? b(1, -44, 7, 7, lt(sh, .25), 1) : '';
  const tor = clip(K, `<path d="${body}"/>`, p(body, sh) + print + P('M4-52Q9-40 6-26H14V-52Z', dk(sh, .35), .45)) + p(body, 'none') + (q.apron ? p('M-8-44H8L10-24Q0-20-10-24Z', q.apron) + l('M-8-44L-5-51M8-44L5-51') + b(-4, -36, 8, 6, lt(q.apron, .4), 1) : '');
  const m = q.mouth || 0, face = c(0, -61, 10.5, skin) + P('M4-71A10.500 10.500 0 0 1 4-51A14 14 0 0 0 4-71Z', dk(skin, .3), .45) + c(-10.4, -60, 2.4, skin) + c(-3.6, -60.500, 1.25, INK, N) + c(3.6, -60.500, 1.25, INK, N) + C(-6.4, -57, 1.9, '#E8604C', .4) + C(6.4, -57, 1.9, '#E8604C', .4) + l('M0-59.500q1.200 1.500-.4 2', dk(skin, .35), .9)
    + (m === 1 ? p('M-3.600-55.500H3.600Q3-51 0-51T-3.600-55.500Z', '#8C2430', 'stroke-width=".8"') : m === 2 ? c(0, -54, 1.7, '#8C2430', 'stroke-width=".7"') : l('M-3-55.300q3 2.800 6 0', INK, 1.1)) + (q.tache ? P('M-5-56Q0-60 5-56Q0-57-5-56Z', hair) : '') + (q.glasses ? c(-3.8, -60.500, 3.3, '#EAF6FA', 'fill-opacity=".55"') + c(3.8, -60.500, 3.3, '#EAF6FA', 'fill-opacity=".55"') + l('M-.6-60.500h1.200') : '');
  const H = [p('M-11-60C-13-76 13-76 11-60Q7-67 0-67T-11-60Z', hair), p('M-11-60C-13-76 13-76 11-60Q7-68-2-67Q-9-66-9.500-52Q-14-50-13-58Z', hair), c(4, -73, 4.4, hair) + p('M-11-60C-13-76 13-76 11-60Q7-67 0-67T-11-60Z', hair), p('M-11-63C-11-77 11-77 11-63Z', q.cap || '#DE4B3B') + p('M9-65.500Q19-65 19-61.500Q12-63 7-62.500Z', dk(q.cap || '#DE4B3B', .15)) + C(0, -73.4, 1.2, '#fff'), p('M-11-60Q-13-67-9-69Q-8-62-10-57ZM11-60Q13-67 9-69Q8-62 10-57Z', hair), c(-12, -64, 4, hair) + c(12, -64, 4, hair) + p('M-11-60C-13-76 13-76 11-60Q7-67 0-67T-11-60Z', hair), p('M-11-61C-12-66 12-66 11-61Z', hair) + e(0, -66, 18, 4.2, '#EBC772') + p('M-9-67Q-8-78 0-78T9-67Q0-64-9-67Z', '#EBC772') + l('M-8.500-68.500Q0-65.500 8.500-68.500', q.cap || '#DE4B3B', 2.4)][q.hair || 0];
  const back = q.hair === 1 ? p('M-11-62C-14-50-12-46-13-42Q0-38 13-42C12-46 14-50 11-62Z', hair) : '';
  return at(x, y, s, `${E(2, 1, 17, 3.6, '#4A2346', .28)}${back}${q.behind || ''}${q.a1 ? limb(q.a1, q.sleeve || skin, 4.6) : ''}${legs}${tor}${face}${H}${q.a2 ? limb(q.a2, q.sleeve || skin, 4.6) : ''}${q.front || ''}`, way);
}

/* ---------- small things ---------- */
export const GOODS = [
  (f) => b(-6, -17, 12, 17, f, 1.6) + B(-5.4, -12.5, 10.8, 6.5, '#FFF6DF') + E(0, -9.2, 2.4, 2, f) + e(0, -17, 6, 1.6, '#DCE3E8'),
  (f) => p('M-5 0V-13Q-5-16-2.400-18V-24H2.400V-18Q5-16 5-13V0Z', f) + b(-2.9, -26, 5.8, 3.2, '#FFF6DF', 1) + B(-4.4, -11, 8.8, 6, '#FFF6DF') + B(-3.6, -15, 1.5, 13, '#fff', .55),
  (f) => b(-7, -21, 14, 21, f, .8) + P('M-6.400-14L6.400-19V-9L-6.400-4Z', '#FFF6DF') + C(0, -11.5, 2.5, dk(f, .25)),
  (f) => p('M-7 0L-6-19L-7-21H7L6-19L7 0Z', f) + e(0, -10, 4.4, 5, '#FFF6DF', N) + P('M-2-10L0-14L2-10L0-6Z', dk(f, .2)),
  (f) => b(-6, -15, 12, 15, lt(f, .45), 2.4) + B(-5.4, -10, 10.8, 9.4, f) + b(-5, -19, 10, 4.4, dk(f, .25), 1)
];
export const good = (x, y, k, f) => at(x, y, 1, GOODS[k](f));
export const flag = (x, y, f, a) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})">${p('M-8.500 0H8.500L0 18.500Z', f)}${P('M1 0H8.500L0 18.500Z', dk(f, .3), .45)}</g>`;
export const bird = (x, y, way, f = '#5B4A78') => at(x, y, 1, `${p('M-7-3L-16-1L-8-7Z', dk(f, .25))}${p('M-9-6C-8-12 1-13 3-12C4-17 11-17 11-12C11-5 5-1 0-1S-9-2-9-6Z', f)}${P('M-6-6Q0-10 4-6Q-1-2-6-6Z', lt(f, .3))}${p('M11-13.500L15-12L11-10.500Z', '#F2B233')}${c(8, -13, .9, '#fff', N)}${l('M-1-1V2M2-1V2')}`, way);
export const bush = (x, y, s, f, fl) => at(x, y, s, `${p('M-20 0Q-28-8-19-14Q-20-25-8-23Q0-33 9-24Q21-25 19-13Q28-7 19 0Z', f)}${P('M-14-4Q-18-10-10-13Q-6-20 2-17Q0-8-14-4Z', lt(f, .25), .7)}${fl ? [[-12, -9], [-3, -19], [7, -12], [13, -5], [-3, -6]].map(([a, d]) => c(a, d, 2.7, fl, 'stroke-width=".7"') + C(a, d, 1, '#FFF1C0')).join('') : ''}`);
export const potted = (x, y, s, f, g, fl) => bush(x, y - 11 * s, s * .62, g, fl) + at(x, y, s, `${p('M-9-13H9L6.500 0H-6.500Z', f)}${P('M2-13H9L6.500 0H3Z', dk(f, .3), .5)}${b(-10.5, -16, 21, 4.4, lt(f, .12), 1)}`);
export const hen = (x, y, s, f, down, way) => at(x, y, s, `${E(0, 1, 13, 2.2, '#4A2346', .25)}${l('M-2-5V0M4-5V0', '#D98324', 2)}${p('M-12-12L-19-21Q-11-22-7-16Z', dk(f, .25))}${down ? p('M-12-12C-8-20 4-19 8-13Q14-10 17-3Q12-1 9-6C4-2-12-1-12-12Z', f) + p('M17-4L20 0L14-1.500Z', '#F2B233') + p('M12-10q4-3 5 2Z', '#DE4B3B') + C(13.6, -5, .9, INK) : p('M-12-12C-10-19 3-17 6-15Q5-27 11-28Q17-27 15-19Q13-3 1-3T-12-12Z', f) + p('M15.500-24L20-22L15.500-20.500Z', '#F2B233') + p('M8-27q0-5 3-3q2-4 4 1q2 1 0 4Z', '#DE4B3B') + C(12.4, -23.5, 1, INK)}${P('M-8-11Q-2-15 4-10Q-2-5-8-11Z', dk(f, .18))}`, way);
export const catty = (x, y, s, f, way, tail) => at(x, y, s, `${tail ? limb('M-14-4C-26-4-24-20-18-22', f, 3.6) : limb('M-14-3C-20 0-8 2-2 0', f, 3.6)}${p('M-15 0C-19-14-4-18 4-16L12-8L13 0Z', f)}${l('M-8-14v4M-3-15.500v4M2-15.500v3', dk(f, .35), 1.6)}${p('M3-15L3.500-26L9-22H13L18.500-26L19-15Q18-7 11-7T3-15Z', f)}${C(8, -16, 1.2, INK)}${C(14, -16, 1.2, INK)}${l('M9.500-12q1.500 1.500 1.500 0q0 1.500 1.500 0', INK, .9)}`, way);
export const dog = (x, y, s, f, way, ear) => at(x, y, s, `${E(0, 1, 22, 3, '#4A2346', .25)}${limb('M-17-14Q-25-18-24-26', f, 3.4)}${limb('M-12-10V-2', dk(f, .12), 4)}${limb('M9-10V-2', dk(f, .12), 4)}${p('M-18-9Q-19-21-6-21H8Q15-20 14-9Q0-5-18-9Z', f)}${P('M-9-21Q-3-13-10-8Q-18-7-18-12Q-18-21-9-21Z', '#FFF3DC')}${p('M7-19Q6-32 16-32Q25-32 25-25Q32-24 31-19Q27-14 17-15Q9-14 7-19Z', f)}${C(30, -22, 1.9, INK)}${C(20, -25.5, 1.3, INK)}${l('M29-18q-4 2-6-.5', INK, .9)}${ear ? p('M10-31L9-41L17-32Z', dk(f, .3)) : p('M11-31Q3-30 5-19Q11-18 13-27Z', dk(f, .3))}${limb('M-9-9V-1', f, 4)}${limb('M12-9V-1', f, 4)}${l('M8-17Q13-13 16-15', '#DE4B3B', 2.4)}`, way);


// The colors in L that are far enough from f for everybody, also with red-green color blindness.
const seenAs = (h) => { const [r, g, u] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return [.367 * r + .861 * g - .228 * u, .28 * r + .673 * g + .047 * u, -.012 * r + .043 * g + .969 * u]; };
export const apart = (f, L) => { const a = seenAs(f), D = L.map((x) => Math.hypot(...seenAs(x).map((v, i) => v - a[i]))), ok = L.filter((x, i) => D[i] > 62); return ok.length ? ok : [L[D.indexOf(Math.max(...D))]]; };

/* ---------- rows of things nearly alike: where a change hides best ---------- */
// n things on one line. K: what they can be, each a function of its color, drawn from its foot at 0, 0. per: how many alike stand together. gone: some may be missing instead of swapped.
export function row(o, id, name, n, x, dx, y, K, { pal = BRIGHT, per = 1, s = 1, dy = () => 0, gone = 0, skip = [], way = 0, plain = 0 } = {}) {
  const kinds = []; let last = -1; // neighbors are never the same kind, or every shelf would look alike
  for (let j = 0; j <= Math.floor((n - 1) / per); j++) { last = last < 0 || K.length === 1 ? o.r(`${id}k${j}`, K.length) : (last + 1 + o.r(`${id}k${j}`, K.length - 1)) % K.length; kinds.push(last); }
  return many(n, (i) => { const j = Math.floor(i / per), k = kinds[j], f = pal[o.r(`${id}c${j}`, pal.length)], turn = way ? (o.r(`${id}w${i}`, 2) ? 1 : -1) : 1, ch = !plain && !skip.includes(i) && o.s(`${id}${i}`, name), h = o.r(`${id}h${i}`, 3);
    if (ch && gone && h === 0) return '';
    const kk = ch && K.length > 1 ? (k + 1 + o.r(`${id}z${i}`, K.length - 1)) % K.length : k, ff = ch && (K.length === 1 || h === 1) ? apart(f, pal)[o.r(`${id}y${i}`, apart(f, pal).length)] : f;
    return at(x + i * dx, y + dy(i), s, K[kk](ff, i), ch && way && K.length === 1 ? -turn : turn); });
}
