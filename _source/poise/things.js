// What's stuck inside of the patients, as drawings 100 wide with the middle at 0,0. Each is a list of [shape, color] or [line, color, how thick]. All of them get the same white edge, so they read on the dark channels from the back of a room.
// The long ones lie flat, and are 210 long. Their grips at both ends are where two people hold.
const S = '#DCE9F1', G = '#FFCF3F', D = '#D79A12', R = '#F0435F', B = '#4E9BE0', V = '#A684D8', N = '#3FBF8F', K = '#14283A', W = '#fff', O = '#FF9A3D';
const disc = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${r * 2} 0a${r} ${q} 0 1 0 ${-r * 2} 0z`;
export const DRAW = {
  fork: [['M0 44V4', S, 12], ['M-15-42V-18Q-15-2 0-2T15-18V-42M0-42V-6', S, 8]],
  spoon: [['M0 44V-4', S, 12], [disc(0, -22, 17, 22), S], [disc(-4, -26, 7, 11), '#A9C2D2']],
  ring: [[disc(0, 14, 25), G, 10], ['M-16-22L0-4 16-22 8-36H-8z', '#7FE3F0'], ['M-16-22H16L0-4z', '#3FB8D0']],
  duck: [['M-34 6Q-40-8-26-10 0-4 4-14-8-44 18-44 40-42 34-20 30-10 36 4 34 34 0 34-28 34-34 6z', G], ['M34-30Q52-28 46-18 38-14 32-18z', O], [disc(20, -27, 4.5), K], ['M-20 8Q-4 24 12 6', D, 6]],
  key: [['M-4 2L34 36M20 24L30 14M30 33L40 24', G, 10], [disc(-16, -14, 20), G, 12]],
  glasses: [[disc(-23, 4, 18), 'rgba(255,255,255,.35)'], [disc(23, 4, 18), 'rgba(255,255,255,.35)'], [`${disc(-23, 4, 18)}${disc(23, 4, 18)}M-6 0Q0-6 6 0M-41-2L-46-16M41-2L46-16`, R, 8]],
  bell: [['M-30 24Q-20 14-20-6-20-32 0-32T20-6Q20 14 30 24z', G], [disc(0, 32, 8), D], ['M0-34V-42', D, 9], ['M9-20Q13-8 12 6', '#FFF0B8', 5]],
  shoe: [['M-40-22Q-22-8-8 6 10 22 38 18 46 30 36 30H-2Q-22 16-28 4V32H-38z', R], ['M-40-22Q-22-8-8 6', '#FF9FAD', 6], [disc(24, 19, 5), G]],
  teacup: [['M26-10Q46-12 42 6 36 18 20 14', B, 8], ['M-32-20H30Q30 26 0 26T-32-20z', W], ['M-30-8H28Q26 4 24 6H-27Q-30 0-30-8z', B], [disc(0, 30, 30, 6), B]],
  trumpet: [['M-40 4H20M-20 4V-12M-8 4V-12M4 4V-12', G, 9], ['M12 4Q30 2 42-22V30Q30 6 12 4z', D], ['M-24 4Q-26 24-8 24T12 6', G, 7]],
  candle: [['M-11-12H11V38H-11z', V], ['M-11-12H11V-2Q6 8 0-2-6 6-11-2z', '#D9C6F5'], ['M0-46Q14-28 0-16-14-28 0-46z', O], ['M0-34Q6-26 0-20-6-26 0-34z', G]],
  fish: [['M-42 0Q-18-28 16-10L40-24Q34 0 40 24L16 10Q-18 28-42 0z', N], [disc(-24, -4, 5), K], ['M-8-10Q0 0-8 10M4-9Q10 0 4 9', '#1F8F68', 5]],
  clock: [['M-18 26L-26 40M18 26L26 40M0-34V-42', K, 8], [disc(-22, -28, 11), G], [disc(22, -28, 11), G], [disc(0, 4, 31), R], [disc(0, 4, 23), W], ['M0 4V-11M0 4L10 10', K, 6]],
  crown: [['M-34 26L-42-20-20-2 0-34 20-2 42-20 34 26z', G], ['M-34 14H34V27H-34z', D], [disc(-41, -21, 6), R], [disc(0, -35, 7), R], [disc(41, -21, 6), R]],
  tart: [['M-34 0H34L24 30H-24z', O], ['M-22 2L-16 29M0 2V29M22 2L16 29', '#D9742A', 5], ['M-40 0Q-36-22-16-18-6-36 12-22 36-24 40 0z', '#FFF3EC'], [disc(2, -32, 9), R]],
  canary: [['M-30 14Q-34-20-4-26 26-28 28 0 28 26 0 26-20 26-30 14z', '#FFE14D'], ['M-28 10L-46 22-24 22z', D], ['M27-8L42-3 27 4z', O], [disc(12, -8, 4.5), K], ['M-12 6Q0 16 8 4', D, 6], ['M0-28Q-4-40 4-44', '#FFE14D', 6]],
  mouse: [['M30 14Q52 20 48-6', '#F7A8BC', 6], ['M-44 12Q-30-18 4-18 34-14 34 14 32 24 20 24H-26Q-38 22-44 12z', '#9FB4C4'], [disc(-8, -20, 12), '#9FB4C4'], [disc(-8, -20, 6.5), '#F7A8BC'], [disc(-25, 2, 4.5), K], [disc(-44, 11, 4.5), R]],
  rabbit: [['M-14-16Q-30-44-16-46-4-44-4-18zM8-18Q8-46 20-46 32-42 18-14z', W], ['M-13-22Q-20-38-15-39-9-38-8-22zM12-22Q14-39 19-39 24-37 16-20z', '#F7A8BC'], [disc(2, 8, 30, 28), W], [disc(-9, 2, 4.5), K], [disc(13, 2, 4.5), K], ['M-4 13H8L2 19z', '#F7A8BC'], [disc(-16, 14, 5.5, 4), '#FFD3DD'], [disc(20, 14, 5.5, 4), '#FFD3DD']],
  card: [['M-26-40H26Q32-40 32-34V34Q32 40 26 40H-26Q-32 40-32 34V-34Q-32-40-26-40z', W], ['M0 22C-26 4-24-18-10-18-4-18 0-12 0-8 0-12 4-18 10-18 24-18 26 4 0 22z', R]],
  anchor: [['M0-22V34M-18-8H18M-34 10Q-30 36 0 36T34 10', B, 11], [disc(0, -31, 9), B, 8]],
  sock: [['M-16-42H14V4L36 20Q44 34 28 40 10 44-8 30-18 22-16 4z', N], ['M-16-42H14V-28H-16zM20 10L36 20Q44 34 28 40z', W], ['M-16-14H14V-4H-16z', '#1F8F68']],
  yarn: [[disc(0, 0, 33), '#E36FA8'], ['M-28-12Q4-26 27-8M-32 4Q0-12 31 8M-24 20Q4 4 24 22M-8-31Q-18 0 2 32', '#F7A8BC', 6], ['M26 20Q46 30 40 40', '#E36FA8', 6]],
  sword: [['M-52 0H92L104 0', S, 16], ['M-46 0H96', '#A9C2D2', 4], ['M-54-25V25', G, 12], ['M-62 0H-88', '#8C5A3C', 15], [disc(-97, 0, 9), G]],
  flute: [['M-98 0H98', V, 21], ['M-98-5H98', '#D9C6F5', 5], [disc(-60, 0, 5), K], [disc(0, 0, 4.5) + disc(22, 0, 4.5) + disc(44, 0, 4.5) + disc(66, 0, 4.5), K], ['M-78-9V9M84-9V9', G, 7]],
  umbrella: [['M-40-15L96-4V4L-40 15Q-52 0-40-15z', R], ['M-38 0H92', '#B92643', 5], ['M-44 0H-84Q-100 0-100-14', '#8C5A3C', 9], ['M96 0H105', S, 6]]
};
const LONG = ['sword', 'flute', 'umbrella'];
const bit = ([d, c, t]) => `<path d="${d}" ${t ? `fill="none" stroke="${c}" stroke-width="${t}"` : `fill="${c}"`}/>`;
export const svg = (kind) => { const L = DRAW[kind] || DRAW.fork; return `<g stroke-linecap="round" stroke-linejoin="round">${L.map(([d, , t]) => `<path d="${d}" fill="${t ? 'none' : '#fff'}" stroke="#fff" stroke-width="${(t || 0) + 13}"/>`).join('')}${L.map(bit).join('')}</g>`; };
const pics = {}; function pic(kind, px) {
  const key = `${kind}|${px}`; if (pics[key]) return pics[key]; const long = LONG.includes(kind), w = long ? 240 : 120, h = long ? 80 : 120, c = pics[key] = document.createElement('canvas'), im = new Image(); c.width = Math.round(px * w / 120); c.height = Math.round(px * h / 120); im.onload = () => c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${c.width}" height="${c.height}">${svg(kind)}</svg>`)}`; return c;
}
/** One thing with its middle at X, Y. size = how tall 100 of its units are, in what the canvas counts in. a = how far it's turned. */
export function thing(x, kind, X, Y, size, a = 0, px = 128) { const long = LONG.includes(kind), c = pic(kind, px), w = (long ? 240 : 120) / 100 * size, h = (long ? 80 : 120) / 100 * size; x.save(); x.translate(X, Y); if (a) x.rotate(a); x.drawImage(c, -w / 2, -h / 2, w, h); x.restore(); }
export const ready = (px = 128) => Object.keys(DRAW).forEach((k) => pic(k, px));
