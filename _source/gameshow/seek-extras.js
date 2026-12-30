// More characters to look for in Seek, each with something about its shape that nobody else has, so nobody needs to tell colors apart to find them.
// Every one stands on 0 0, the same as everything else in the scenes.
import { thing, DYES, HOLDS } from './seek-art.js';
import { folk } from './seek-folk.js';
import { at, cat, CATS, duck, gift, monkey, penguin, robot, teddy } from './seek-kit.js';
import { it, p, c, e, l, q } from './seek-sets.js';
import { GUMMY } from './seek-places2.js';
import { PACK } from './seek-places4.js';
import { PIG, SNOWMAN, SOLDIER } from './seek-scenes.js';
const INK = '#26202B', D = (k) => DYES[k], shades = (x, y, k = 1) => at(x, y, k, p('M-14-5H14V0Q12 6 6 6T0 0Q-1 6-7 6T-14 0Z', '#1D1D28'));
export const TOPHAT = (x, y, k = 1) => at(x, y, k, p('M-13-26H13V0H-13Z', '#2B2833') + p('M-21-3H21V2H-21Z', '#2B2833') + p('M-13-9H13V-4H-13Z', '#B01E1B'));
const HEART = (x, y, k, f) => at(x, y, k, p('M0 9C-16-1-11-12-5-11Q-1-10 0-6Q1-10 5-11C11-12 16-1 0 9Z', f));
const STAR = (x, y, k, f) => at(x, y, k, p('M0-14L4-4L14-4L6 3L9 13L0 7L-9 13L-6 3L-14-4L-4-4Z', f));
const GLASSES = (x, y, k = 1) => at(x, y, k, `<g fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="3"><circle cx="-9" cy="0" r="7.500"/><circle cx="9" cy="0" r="7.500"/></g>`);

/* ---------- old friends with something new ---------- */
export const HEARTGIFT = () => gift('blue', 'yellow') + HEART(11, -17, 1.050, '#fff') + HEART(-12, -17, .8, '#fff');
export const FLOWERBOT = () => robot('blue') + at(9, -14, 1, HOLDS.flower[1]());
export const GLASSTED = () => teddy('green') + GLASSES(0, -68, 1.150);
export const HATPENGUIN = () => penguin(0) + TOPHAT(0, -55, .82);
export const COOLGUM = () => GUMMY(...D('blue')) + shades(0, -47, .95);
export const STARPACK = () => PACK('purple') + STAR(0, -29, 1.150, '#FFF6E3');
export const COOLSNOW = () => SNOWMAN('purple') + shades(0, -68, 1.150);
export const BALLOONSOLDIER = () => at(-4, 25, 1, HOLDS.balloon[1](...D('yellow'))) + SOLDIER(1);
export const STRIPEFISH = (d) => it('fish', ...D(d)) + l('M-6-34V-9M5-36V-7M16-32V-12', INK, 4);
export const FLOWERTURTLE = () => at(-29, 20, 1, HOLDS.flower[1]()) + it('turtle', ...D('pink'));
export const PARTYDRAGON = () => it('dragon', ...D('purple')) + at(47, -103, 1.150, p('M-12 0L1-30L13 0Z', D('yellow')[0]) + l('M-8-9L10-7M-4-19L6-17', '#fff', 3) + c(1, -30, 5, '#fff'));

/* ---------- animals ---------- */
export const UNICORN = () => thing('horse').replaceAll('#B5672F', '#FFFFFF').replaceAll('#8A4B22', '#D9DEEA').replaceAll('#4A2412', D('pink')[0]) + p('M45-95L58-126L55-90Z', '#FFD333') + l('M48-101L55-98M51-109L57-107', '#E5A70E', 2);
export const SKATECAT = () => at(0, -11, 1, cat(...CATS.ginger)) + q(-36, -14, 72, 6, 3, D('red')[0]) + l('M-36-11L-43-17M36-11L43-17', D('red')[0], 6) + c(-22, -4, 5.500, INK) + c(22, -4, 5.500, INK) + c(-22, -4, 2, '#fff') + c(22, -4, 2, '#fff');
export const BOX = (a = '') => p('M-34-30L-46-40L-32-44L-24-31Z', '#B98550') + p('M34-30L46-40L32-44L24-31Z', '#B98550') + p('M-32-30H32V0H-32Z', '#8F6236') + a + p('M-32-26H32V0H-32Z', '#D3A069') + p('M18-26H32V0H18Z', '#B98550') + q(-6, -26, 12, 10, 0, '#EBD3AE');
export const BOXCAT = () => BOX(at(0, -8, 1, cat(...CATS.ginger)));
export const FROGKING = () => thing('frog') + p('M-13-33L-16-49L-7-42L0-52L7-42L16-49L13-33Z', '#FFD333') + p('M-13-33L-13.500-37H13.500L13-33Z', '#E5A70E') + c(0, -40, 2.200, '#E5342B');
export const BONEDOG = () => thing('dog', 'white') + at(33, -32, .8, l('M-16 0H16', '#FFF6E3', 7) + c(-17, -4, 5.500, '#FFF6E3') + c(-17, 4, 5.500, '#FFF6E3') + c(17, -4, 5.500, '#FFF6E3') + c(17, 4, 5.500, '#FFF6E3') + l('M-14 3H14', '#CDBB97', 2), -14);
export const PARROT = () => l('M-6-16L-20 2M-2-14L-13 4', D('blue')[1], 6) + p('M-16-18C-22-52-6-70 8-68C22-66 22-48 17-34Q10-10-4-10Q-12-10-16-18Z', D('red')[0]) + p('M-14-22C-20-42-8-52 2-46Q4-26-10-12Z', D('yellow')[0]) + p('M-14-22C-16-32-12-38-6-38Q0-28-10-12Z', D('blue')[0]) + p('M15-61Q30-60 26-44Q22-49 16-49Z', '#33303B') + c(10, -57, 5.500, '#fff') + c(11, -57, 2.500, INK) + l('M0-10V-1M8-12V-1', '#8A8590', 3.500);
export const HEDGEHOG = () => p('M-34-4L-40-12L-34-15L-40-25L-31-26L-34-37L-24-35L-24-47L-14-41L-10-52L-2-43L6-51L10-40L19-43L19-32L27-30L20-4Z', '#6B4A32') + l('M-24-14L-29-20M-15-25L-20-32M-5-30L-8-38M-10-13L-15-19M4-32L5-40M0-18L-4-25', '#A98258', 2.600) + p('M12-4Q6-26 20-29Q32-28 44-13Q40-3 30-3Z', '#EBC79A') + c(44, -13, 4, INK) + c(27, -19, 2.800, INK) + c(15, -27, 5, '#C9996A') + e(-18, -2, 6, 3.500, '#C9996A') + e(16, -2, 6, 3.500, '#C9996A');
export const FLYPIG = () => at(-10, -46, 1, p('M4 6Q-30 2-38-26Q-24-22-20-24Q-22-34-20-42Q-2-34 10-2Z', '#FFFFFF') + l('M-26-15Q-12-10 0 0M-14-29Q-4-18 4-4', '#C5CFDC', 2.600)) + PIG(0) + at(2, -44, 1, p('M4 6Q-24 6-32-20Q-19-17-15-20Q-18-30-14-38Q4-28 12-2Z', '#FFFFFF') + l('M-21-10Q-8-7 2 1M-9-24Q0-14 6-3', '#C5CFDC', 2.600));
export const SNAKE = () => l('M-38-6Q-24-22-8-8T22-8Q36-14 30-30Q22-44 32-56', D('green')[1], 17) + l('M-38-7Q-24-23-8-9T22-9Q35-15 29-31Q21-45 31-57', D('green')[0], 12) + l('M-28-15L-26-9M-14-13L-15-6M0-7L0-1M14-7L14-1M29-20L36-18M24-39L31-41', '#FFF1D2', 3) + e(34, -60, 13, 10, D('green')[0]) + c(37, -64, 4, '#fff') + c(38, -64, 2, INK) + l('M46-59L56-60L62-64M56-60L62-55', '#E5342B', 2.500);
export const CHEESEMOUSE = () => at(-6, 0, 1.250, thing('mouse')) + at(26, -4, 1, p('M-14 0L-12-17L20-12L18 0Z', '#FFD333') + p('M-12-17L10-27L20-12Z', '#FFE88A') + c(-3, -7, 3, '#E5A70E') + c(9, -5, 3.600, '#E5A70E'));

/* ---------- people, of a kind ---------- */
const P0 = { skin: 1, hair: 0, cut: 0, top: 'white', pants: '#2B3A67' };
export const BANANA = () => l('M-9-26V-6M9-26V-6', '#E0AC80', 8) + e(-11, -4, 9, 4, INK) + e(11, -4, 9, 4, INK) + l('M-18-52L-34-66M18-50L33-38', '#E0AC80', 7) + p('M-15-16Q-32-60-9-108L-7-122H6L7-108Q30-66 17-18Q2-10-15-16Z', '#FFD333') + p('M7-108Q30-66 17-18Q12-15 6-14Q16-62 1-110Z', '#E5A70E') + p('M-7-122H6L5-114H-8Z', '#6B4A2F') + p('M-13-80C-13-93 11-93 11-80S6-64-1-64S-13-68-13-80Z', '#E0AC80') + c(-6, -80, 2.200, INK) + c(4, -80, 2.200, INK) + l('M-5-72Q-1-68 4-72', INK, 2);
export const HOTDOG = () => l('M-8-24V-6M8-24V-6', '#5B4636', 7) + e(-11, -4, 10, 4.500, D('red')[0]) + e(11, -4, 10, 4.500, D('red')[0]) + l('M-20-54L-36-42M20-54L36-68', '#5B4636', 6) + p('M-10-118Q-32-112-28-68T-12-18Q0-12 12-18T28-68Q32-112 10-118Z', '#E3A55B') + p('M12-117Q32-110 28-68T12-18L8-16Q22-60 12-117Z', '#C08238') + q(-13, -128, 26, 112, 13, '#C6523A') + l('M-6-120Q8-114-5-106T-4-94', '#FFD333', 5) + l('M-4-50Q8-45-4-38T4-26', '#FFD333', 5) + c(-5, -80, 5, '#fff') + c(7, -80, 5, '#fff') + c(-4, -80, 2.500, INK) + c(8, -80, 2.500, INK) + l('M-5-67Q1-60 8-67', INK, 2.600);
export const HERO = () => p('M-12-58Q-46-30-42-10L-28-16L-16-8L0-16L14-8L22-18L30-14Q26-40 12-58Z', D('red')[0]) + p('M-12-58Q-46-30-42-10L-34-13Q-34-34-12-58Z', D('red')[1]) + folk({ ...P0, top: 'blue', pants: '#2C74E8' }) + p('M-10-51L0-55L10-51L0-36Z', '#FFD333') + p('M-14-82H14V-73Q9-70 5-73L0-75L-5-73Q-9-70-14-73Z', D('red')[1]) + c(-5.500, -77, 2.600, '#fff') + c(5.500, -77, 2.600, '#fff') + l('M12-54L30-84', '#2C74E8', 8) + c(31, -87, 5, '#E0AC80');
export const VAMPIRE = () => p('M-22-66L-14-54Q-36-28-32-4L-20-10L-10-4H10L20-10L32-4Q36-28 14-54L22-66L8-58H-8Z', '#2B2833') + folk({ ...P0, skin: 0, top: 'white', pants: '#2B2833' }) + p('M-14-58L-24-72L-8-60ZM14-58L24-72L8-60Z', D('red')[0]) + p('M-26-12Q-24-40-13-54L-9-30L-13-6ZM26-12Q24-40 13-54L9-30L13-6Z', '#2B2833') + p('M-17-78C-19-101 19-101 17-78Q12-88 0-78Q-12-88-17-78Z', '#1D1A24') + p('M-5-68L-3-61L-1-68ZM1-68L3-61L5-68Z', '#fff') + l('M-6-68.500H6', '#7A2430', 2);
export const NINJA = () => l('M20-32L-28-94', '#8F98A8', 4) + l('M-20-84L-27-79', '#FFD333', 6) + folk({ ...P0, top: 'black', pants: '#2B2833' }) + p('M-17-78C-18-101 18-101 17-78C17-62 8-58 0-58S-17-62-17-78Z', '#2B2833') + q(-13, -83, 26, 11, 5, '#F2C9A4') + c(-5.500, -77.500, 2.300, INK) + c(5.500, -77.500, 2.300, INK) + l('M-10-83L-3-81M10-83L3-81', INK, 2.400) + l('M16-86L32-94M16-86L32-82', D('red')[0], 5) + l('M-17-87H17', D('red')[0], 4.500);
export const GNOME = () => e(-9, -4, 11, 5, '#5B3A26') + e(9, -4, 11, 5, '#5B3A26') + p('M-22-8Q-24-46 0-46T22-8Q0-2-22-8Z', D('blue')[0]) + p('M-22-16H22V-10H-22Z', '#33303B') + q(-5, -18, 10, 10, 2, '#FFD333') + p('M-18-50Q-22-22 0-12Q22-22 18-50Z', '#fff') + c(0, -53, 14, '#F2C9A4') + p('M-12-46Q0-38 12-46Q10-34 0-34T-12-46Z', '#fff') + p('M-22-56Q-10-92 6-112Q14-86 22-56Q0-64-22-56Z', D('red')[0]) + p('M6-112Q14-86 22-56Q16-59 9-60Q10-90 6-112Z', D('red')[1]) + c(0, -48, 5, '#E39B7C') + c(-6, -54, 1.900, INK) + c(6, -54, 1.900, INK);
export const STRONG = () => folk({ ...P0, up: 1, cut: 0, hair: 1, top: 'red', stripe: 'white', pants: '#33303B' }) + p('M-10-70Q-5-74 0-70Q5-74 10-70Q5-64 0-67Q-5-64-10-70Z', '#2A1B1C') + l('M-44-93H44', '#8D97A8', 5) + q(-46, -112, 9, 38, 4, '#33303B') + q(37, -112, 9, 38, 4, '#33303B') + q(-56, -106, 9, 26, 4, '#4B4B57') + q(47, -106, 9, 26, 4, '#4B4B57') + c(-22, -91, 5, '#E0AC80') + c(22, -91, 5, '#E0AC80');
export const HANDSTAND = () => `<g transform="translate(0 -88) rotate(180)">${folk({ ...P0, skin: 2, hair: 0, up: 1, top: 'yellow', stripe: 'blue', pants: '#1F5E6B' })}</g>`.replace('translate(0 -88)', 'translate(0 -90)');
export const CHEF = (b) => folk({ ...P0, skin: 0, hair: 2, top: 'white', pants: '#4B4B57', hat: ['chef'], scarf: 'red' }) + (b ? l('M14-54L30-66', '#CFD8E4', 8) + e(33, -72, 22, 5, '#C6D0DD') + at(33, -74, .82, p('M-20-1Q0-26 20-1Q0 4-20-1Z', '#fff') + c(-7, -9, 4, D('red')[0]) + c(6, -8, 4, D('red')[0]) + p('M-20-1L-24 4H24L20-1Z', '#D3A069')) : '');
export const CONEMAN = () => l('M-6-16V-6M6-16V-6', '#8A5A33', 6) + e(-9, -4, 9, 4, INK) + e(9, -4, 9, 4, INK) + l('M-17-48L-32-38M17-48L31-62', '#B67430', 6) + p('M-25-64H25L6-12Q0-6-6-12Z', '#D99A4E') + l('M-18-62L6-20M-4-62L12-34M18-62L-6-20M4-62L-12-34', '#B67430', 2) + c(-14, -72, 15, D('pink')[0]) + c(14, -72, 15, D('pink')[0]) + c(0, -88, 18, '#FFF6E3') + c(0, -108, 6, D('red')[0]) + c(-6, -52, 3, INK) + c(6, -52, 3, INK) + l('M-5-43Q0-38 5-43', INK, 2.400);
