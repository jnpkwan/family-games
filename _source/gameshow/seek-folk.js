// The people in Seek's scenes. Same family as seek-art.js, with more to tell apart: stripes, backs, waving arms, costumes.
import { DYES, HATS, HOLDS } from './seek-art.js';
const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`, e = (x, y, rx, ry, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${o}/>`;
const q = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const l = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"${o.includes('linecap') ? '' : ' stroke-linecap="round"'} stroke-linejoin="round" ${o}/>`;
const INK = '#26202B';
const SKIN = [['#F2C9A4', '#DDA67C'], ['#E0AC80', '#C58A5C'], ['#C68B5C', '#A66C41'], ['#8E5836', '#6F4126']], HAIR = ['#2A1B1C', '#4A2A1A', '#7B431F', '#C98A2E', '#9AA0AB', '#E9E6E2'];
export const MORE = {
  pirate: () => p('M-26-84Q-20-106 0-106T26-84Q0-93-26-84Z', '#26232E') + p('M-26-84Q0-93 26-84L22-79Q0-87-22-79Z', '#4A4656') + c(0, -97, 4, '#fff') + l('M-6-91L6-94M-6-94L6-91', '#fff', 1.800),
  chef: () => c(-10, -100, 9, '#fff') + c(10, -100, 9, '#EEF1F6') + c(0, -105, 10, '#fff') + q(-14, -98, 28, 15, 3, '#fff') + l('M-14-85H14', '#CFD8E4', 3),
  santa: () => p('M-16-84C-14-108 8-112 24-96L20-90Q12-98 14-84Z', '#E5342B') + q(-18, -89, 36, 8, 4, '#fff') + c(23, -92, 5.500, '#fff'),
  hard: (a, b) => p('M-15-84C-16-104 16-104 15-84Z', a) + q(-20, -87, 40, 5, 2.500, b) + p('M-3-101H3V-87H-3Z', b),
  band: (a) => l('M-15-86Q0-92 15-86', a, 5),
  bubble: () => c(0, -80, 25, '#DDF1FA', 'opacity=".38"') + `<circle cx="0" cy="-80" r="25" fill="none" stroke="#F4FBFF" stroke-width="3"/>` + l('M-15-90Q-11-98-3-100', '#fff', 4) + q(-14, -60, 28, 7, 3, '#CFD8E4'),
  snorkel: (a, b) => l('M17-74V-106', b, 5) + q(-15, -84, 30, 15, 6, a) + q(-12, -81, 24, 9, 4, '#D3EEF8') + c(-5.500, -76.500, 1.900, INK) + c(5.500, -76.500, 1.900, INK),
  helm: () => p('M-17-70V-86C-17-108 17-108 17-86V-70H9V-80H-9V-70Z', '#C3CCD9') + p('M4-102C14-100 17-94 17-86V-70H9V-80H6Z', '#98A4B5') + q(-2, -92, 4, 14, 1, '#98A4B5') + p('M0-101Q-10-118-24-108Q-12-108-6-99Z', '#E5342B'),
  wizard: (a, b) => p('M-18-86L4-128L18-86Z', a) + e(0, -86, 25, 5, b) + c(-3, -98, 2.600, '#FFD333') + c(5, -108, 2.200, '#FFD333') + c(7, -94, 2.200, '#FFD333'),
  chief: (a, b) => q(-16, -90, 32, 7, 2, '#26232E') + p('M-19-88Q-22-106 0-106T19-88Z', a) + p('M4-105Q21-104 19-88H10Z', b) + c(0, -97, 3.600, '#FFD333'),
  bow: (a, b) => p('M0-96L-13-104V-89ZM0-96L13-104V-89Z', a) + c(0, -96, 3.500, b),
  top: () => q(-13, -112, 26, 27, 2, '#2B2833') + q(-21, -88, 42, 5, 2.500, '#2B2833') + p('M-13-94H13V-89H-13Z', '#B01E1B')
};
const hatOf = (h) => { if (!h) return ''; const [k, d] = h, [a, b] = DYES[d] || ['#fff', '#ccc']; return MORE[k] ? MORE[k](a, b) : HATS[k][1](a, b); };
// o = skin hair cut top pants hat specs hold dress beard | stripe: a dye, back, up: arms in the air, apron, scarf, patch, shades, shy: eyes shut
export function folk(o) {
  const [s, s2] = SKIN[o.skin], h = HAIR[o.hair], [a, b] = DYES[o.top], P = o.pants, W = o.hold, dye = (k) => DYES[k] || ['', ''], long = o.cut === 1, bun = o.cut === 2, curly = o.cut === 3, hat = o.hat;
  let g = W && W[0] === 'umbrella' ? HOLDS.umbrella[1](...dye(W[1])) : '';
  if (long && !o.back) g += p('M-18-80C-19-102 19-102 18-80V-56Q0-50-18-56Z', h); if (bun && !hat) g += c(0, -97, 7, h); if (curly) g += c(-14, -80, 8, h) + c(14, -80, 8, h);
  g += (o.dress ? l('M-6-26V-6M6-26V-6', s, 7) : l('M-7-32V-6M7-32V-6', P, 10)) + e(-9, -3.500, 8, 3.800, '#33303B') + e(9, -3.500, 8, 3.800, '#33303B');
  if (o.up) g += l('M-12-54Q-22-66-22-82', b, 8) + l('M12-54Q22-66 22-82', b, 8) + c(-22, -85, 4.200, s) + c(22, -85, 4.200, s);
  else g += l('M-12-54Q-21-46-20-36', b, 8) + c(-20, -33, 4, s2) + (W ? l('M12-54Q24-50 25-60', b, 8) : l('M12-54Q21-46 20-36', b, 8) + c(20, -33, 4, s2));
  g += o.dress ? p('M-20-20L-10-56Q0-63 10-56L20-20Q0-14-20-20Z', a) + p('M5-60L10-56L20-20Q14-17.500 7-17Z', b) : p('M-14-28C-16-48-13-61 0-61S16-48 14-28Q0-24-14-28Z', a) + p('M4-61C14-59 15.500-46 14-28Q10-26.500 5-26C9-40 8-52 4-61Z', b);
  if (o.stripe) g += l(o.dress ? 'M-10-48H10M-13-38H13M-16-28H16' : 'M-13-50H13M-14-41.500H14M-13.500-33H13.500', DYES[o.stripe][0], 4, 'stroke-linecap="butt"');
  if (o.apron) g += p('M-9-52H9L12-24Q0-20-12-24Z', '#fff') + l('M-9-52L-6-60M9-52L6-60', '#fff', 2);
  if (o.pack) g += q(-12, -58, 24, 28, 7, dye(o.pack)[0]) + q(-8, -45, 16, 12, 4, dye(o.pack)[1]);
  if (W && W[0] !== 'umbrella') g += HOLDS[W[0]][1](...dye(W[1])); if (W) g += c(25, -61, 4.400, s);
  g += q(-4.500, -66, 9, 8, 3, s2) + c(-15.500, -77, 3.400, s2) + c(15.500, -77, 3.400, s2) + p('M-15.500-80C-15.500-95 15.500-95 15.500-80C15.500-68 8-61.500 0-61.500S-15.500-68-15.500-80Z', o.back ? h : s);
  if (o.scarf) { const [m, n] = dye(o.scarf); g += p('M-12-64Q0-56 12-64V-57Q0-49-12-57Z', m) + p('M4-58L12-40L4-39L-1-56Z', n); }
  if (o.back) { if (long) g += p('M-18-80C-19-102 19-102 18-80V-54Q0-48-18-54Z', h); g += curly ? [-11, -4, 4, 11].map((x, i) => c(x, -90 - (i % 3 ? 3 : 0), 7, h)).join('') + c(0, -74, 13, h) : p('M-16-76C-19-100 19-100 16-76Q0-66-16-76Z', h); return g + hatOf(hat); }
  g += curly ? [-11, -4, 4, 11].map((x, i) => c(x, -90 - (i % 3 ? 3 : 0), 7, h)).join('') : p(long || bun ? 'M-16-79C-18-100 18-100 16-79C12-87 5-90 0-90S-12-87-16-79Z' : 'M-16-79C-19-100 16-103 16-80C14-87 9-88 2-87S-13-88-16-79Z', h);
  g += o.shy ? l('M-8-76h5M3-76h5', INK, 1.800) : c(-5.500, -76, 1.900, INK) + c(5.500, -76, 1.900, INK);
  if (o.beard) { const t = o.beard === 'white' ? '#fff' : h; g += p('M-13-73C-11-66-6-70 0-70S11-66 13-73C13-61 6-55 0-55S-13-61-13-73Z', t) + l('M-3-67.500q3 2.500 6 0', INK, 1.700); } else g += o.up ? e(0, -69, 3.600, 3.400, '#7A2430') : l('M-3.600-69.500q3.600 3.600 7.200 0', INK, 1.900);
  if (o.specs) g += `<g fill="#fff" fill-opacity=".45" stroke="#1D1D28" stroke-width="2"><circle cx="-6" cy="-76" r="5.200"/><circle cx="6" cy="-76" r="5.200"/></g>`;
  if (o.shades) g += p('M-13-80H13V-76Q11-71 6-71T0-77Q-1-71-6-71T-13-76Z', '#1D1D28');
  if (o.patch) g += l('M-15-84L15-72', INK, 1.800) + e(5.500, -76, 5, 4.800, INK);
  return g + hatOf(hat);
}
export const folkBox = (o) => [o.hold && ['umbrella', 'flag'].includes(o.hold[0]) ? 138 : 108, o.hold ? Math.max(124, HOLDS[o.hold[0]][2]) : 124];
// Costumes, each a whole figure on 0 0.
const eyesAt = (y, g, r = 2) => c(-g, y, r, INK) + c(g, y, r, INK);
export const CAST = {
  ghost: () => p('M-22 0V-60C-22-104 22-104 22-60V0L14-9L7 0L0-9L-7 0L-14-9Z', '#fff') + p('M8-91C20-86 22-74 22-60V0L14-9L7 0Q14-46 8-91Z', '#D9E3F0') + e(-6, -68, 3.600, 5, INK) + e(8, -68, 3.600, 5, INK) + e(1, -54, 4, 5.500, INK),
  astro: () => l('M-9-28V-7M9-28V-7', '#E8EDF4', 14) + q(-19, -8, 18, 9, 4, '#8D97A8') + q(1, -8, 18, 9, 4, '#8D97A8') + l('M-14-52Q-26-44-24-32M14-52Q26-44 24-32', '#D3DBE6', 12) + q(-18, -62, 36, 40, 11, '#fff') + q(-10, -48, 20, 13, 3, '#C6D0DD') + c(-5, -42, 2.500, '#E5342B') + c(3, -42, 2.500, '#2C74E8') + c(0, -80, 22, '#fff') + e(0, -80, 16, 13, '#D9861A') + e(0, -81, 15, 11, '#FFB52E') + p('M-10-85Q-6-91 1-90L-6-78Z', '#fff', 'opacity=".7"'),
  clown: (nose) => l('M-10-34V-8M10-34V-8', '#2C74E8', 12) + e(-14, -5, 14, 5, '#E5342B') + e(14, -5, 14, 5, '#E5342B') + p('M-18-28C-20-50-14-62 0-62S20-50 18-28Q0-22-18-28Z', '#FFD333') + c(0, -52, 3.500, '#E5342B') + c(0, -40, 3.500, '#E5342B') + l('M-15-54L-26-40M15-54L26-40', '#FFD333', 9) + c(-26, -37, 5, '#fff') + c(26, -37, 5, '#fff') + c(-17, -82, 10, '#FF6A3D') + c(17, -82, 10, '#FF6A3D') + p('M-16-80C-16-96 16-96 16-80S8-61 0-61S-16-68-16-80Z', '#FFF1E6') + eyesAt(-83, 6.500, 2.200) + l('M-8-70Q0-62 8-70', '#E5342B', 4) + c(0, -76, 5.500, nose) + p('M-11-91L0-116L11-91Z', '#8446DB') + c(0, -115, 4, '#fff')
};
