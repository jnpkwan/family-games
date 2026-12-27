// What everybody hunts for: a red can and a glass bottle, both with the white wave. And the things that only look like one.
import { p, c, e, q, l, at } from './kit.js';
const RED = '#E61B27', DEEP = '#B20F1B', GOLD = '#FFC93C', GOLD2 = '#D9930F';
const wave = (w, y, h, f = '#fff') => p(`M${-w} ${y + h * .35}C${-w * .3} ${y + h * .9} ${w * .2} ${y - h * .55} ${w} ${y - h * .1}V${y + h * .4}C${w * .3} ${y - h * .1} ${-w * .2} ${y + h * 1.5} ${-w} ${y + h * .85}Z`, f);

// Everything stands on 0 0. [drawing, width, height]
export const can = (a = RED, b = DEEP, band = '#fff') => q(-13, -46, 26, 46, 5, '#C9D0DA') + q(-13, -42, 26, 38, 1.5, a) + q(5, -42, 8, 38, 1.5, b) + wave(13, -26, 11, band) + e(0, -45, 11, 3, '#EDF1F6') + e(0, -45.300, 7, 1.700, '#AEB7C4') + q(-9.500, -39, 3, 32, 1.500, '#fff', 'opacity=".45"');
export const bottle = (gold) => {
  const shape = 'M-4-66L-4.600-54C-5.600-46-11-42-11-33C-11-27-8.200-23-8.200-18C-8.200-13-10-9-10-4Q-10 0-6.500 0H6.500Q10 0 10-4C10-9 8.200-13 8.200-18C8.200-23 11-27 11-33C11-42 5.600-46 4.600-54L4-66Z';
  return p(shape, gold ? GOLD : '#4A1A14') + p('M4-66L4.600-54C5.600-46 11-42 11-33C11-27 8.200-23 8.200-18C8.200-13 10-9 10-4Q10 0 6.500 0H2C5-10 3-20 5-32C6-44 2-50 1-66Z', gold ? GOLD2 : '#2C0D0A')
    + p('M-10.400-38H10.400Q11.600-31 8.600-23H-8.600Q-11.600-31-10.400-38Z', gold ? '#FFF3C9' : RED) + wave(9.600, -31, 7, gold ? GOLD2 : '#fff') + q(-5.500, -71, 11, 7, 2, gold ? GOLD2 : RED) + l('M-6.500-47Q-8.500-43-8.500-40', '#fff', 2, 'opacity=".75"') + l('M-6-18V-6', '#fff', 1.800, 'opacity=".5"');
};
export const COKES = {
  can: [can(), 28, 50], bottle: [bottle(), 24, 72],
  goldcan: [can(GOLD, GOLD2, '#fff'), 28, 50], goldbottle: [bottle(1), 24, 72]
};
// The look-alikes, each with what the game says when somebody taps it.
export const FAKES = {
  blue: [can('#1F5FD6', '#123F9C'), 28, 50, 'That’s the blue one!'], green: [can('#1E9E55', '#0F7039'), 28, 50, 'Lemon-lime. Nope!'], orange: [can('#FF8A1F', '#D9630A'), 28, 50, 'Orange soda. Nope!'], grape: [can('#7A3FC4', '#562693'), 28, 50, 'Grape soda. Nope!'],
  tomato: [q(-15, -36, 30, 36, 3, '#C9D0DA') + q(-15, -32, 30, 28, 0, RED) + q(6, -32, 9, 28, 0, DEEP) + c(-1, -18, 8, '#FFE9B8') + c(-1, -17, 5.500, '#E5532B') + p('M-5-22L-1-20L3-22L1-18H-3Z', '#23914A') + e(0, -36, 14, 3.500, '#EDF1F6'), 32, 40, 'That’s tomato sauce!'],
  ketchup: [q(-9, -44, 18, 44, 6, RED) + q(3, -44, 6, 44, 4, DEEP) + p('M-5-44L-2-58H2L5-44Z', '#fff') + q(-8, -30, 16, 15, 2, '#fff') + c(0, -22.500, 4.500, RED), 20, 60, 'That’s ketchup!'],
  extinguisher: [q(-11, -50, 22, 50, 8, RED) + q(3, -50, 8, 50, 6, DEEP) + q(-7, -60, 14, 11, 2, '#2B2833') + l('M7-56Q22-52 15-30', '#2B2833', 4) + q(-8, -34, 16, 14, 2, '#FFE9B8'), 34, 64, 'That’s a fire extinguisher!'],
  candle: [q(-7, -44, 14, 44, 3, RED) + q(2, -44, 5, 44, 2, DEEP) + l('M0-44V-50', '#2B2833', 2) + p('M-4-52Q0-66 4-52Q0-46-4-52Z', '#FFB52E'), 16, 64, 'That’s a candle!'],
  paint: [q(-17, -34, 34, 34, 3, '#D7DDE6') + q(-17, -28, 34, 22, 0, RED) + q(7, -28, 10, 22, 0, DEEP) + e(0, -34, 17, 4.500, '#EDF1F6') + e(0, -34, 13, 3, RED) + l('M-17-32Q0-58 17-32', '#8D97A8', 2.200), 36, 52, 'That’s red paint!'],
  thermos: [q(-10, -54, 20, 54, 6, RED) + q(3, -54, 7, 54, 4, DEEP) + q(-8, -66, 16, 13, 3, '#EDF1F6') + q(-10, -20, 20, 4, 0, '#EDF1F6'), 22, 68, 'That’s a thermos!'],
  hot: [p('M-7-34L-3-46V-54H3V-46L7-34V-3Q7 0 4 0H-4Q-7 0-7-3Z', '#C9331D') + q(-7, -30, 14, 18, 0, '#FFE9B8') + p('M-3-26Q5-24 2-16Q-4-18-3-26Z', RED) + q(-4, -60, 8, 7, 1.500, '#23914A'), 16, 62, 'That’s hot sauce!']
};
export { RED, DEEP, GOLD, wave };
export const tiny = (art, s) => at(0, 0, s, art);
