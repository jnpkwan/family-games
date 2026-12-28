// Draws the three crowds that cheer for the generations, with nothing behind them, into ../../../new-year/pics-crew/.
// Run it after any change to it: PLAYWRIGHT=<path> node _source/new-year/draw/crew.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { open } from './render.mjs';
import { GENS } from '../content.js';
import { DYES, folk, p, c, e, q, l, n1 } from './kit.js';
Object.keys(GENS).forEach((g) => { DYES[`g${g}`] = [GENS[g].color, GENS[g].deep]; }); DYES.white = ['#FFFBF0', '#E6DDD0'];
const spark = (x, y, s = 1) => l(`M${x} ${y}V${y - 18 * s}`, '#F3EBDD', 2.5) + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283, r = (i % 2 ? 9 : 15) * s; return l(`M${n1(x + Math.cos(a) * 3)} ${n1(y - 20 * s + Math.sin(a) * 3)}L${n1(x + Math.cos(a) * r)} ${n1(y - 20 * s + Math.sin(a) * r)}`, i % 2 ? '#fff' : '#F0D68A', 2.2); }).join('') + c(x, n1(y - 20 * s), 3.5, '#fff');
const N = '#22394A', K = '#5E7387', S = '#8C6F55'; // trousers
// [x, y, size, who, sparkler] from the back to the front. The oldest generation first: silver hair, then parents, then kids.
const CREW = {
  3: (t) => [[-78, -20, .98, { skin: 1, hair: 5, cut: 3, top: 'white', stripe: t, pants: N, specs: 1, hat: ['party', t], up: 1 }], [2, -24, 1, { skin: 2, hair: 4, cut: 0, top: t, pants: S, beard: 'white', hat: ['top'], up: 1 }, 1], [80, -20, .96, { skin: 0, hair: 4, cut: 2, top: t, dress: 1, pants: N, specs: 1, up: 1 }], [-118, 0, 1.02, { skin: 2, hair: 5, cut: 0, top: t, pants: K, hat: ['party', 'white'], hold: ['horn'] }], [-40, 2, 1.04, { skin: 0, hair: 4, cut: 1, top: t, dress: 1, pants: N, scarf: 'white', hat: ['crown'], up: 1 }, 1], [40, 2, 1.02, { skin: 1, hair: 5, cut: 0, top: 'white', stripe: t, pants: N, shades: 1, hat: ['party', t], hold: ['horn'] }], [116, 0, 1, { skin: 1, hair: 4, cut: 3, top: t, pants: S, specs: 1, hat: ['party', 'white'], up: 1 }, 1]],
  4: (t) => [[-80, -20, 1, { skin: 1, hair: 1, cut: 1, top: t, pants: N, hat: ['party', 'white'], up: 1 }], [0, -24, 1, { skin: 0, hair: 0, cut: 0, top: 'white', stripe: t, pants: N, shades: 1, hat: ['party', t], hold: ['horn'] }], [80, -20, .98, { skin: 2, hair: 0, cut: 2, top: t, dress: 1, pants: N, up: 1 }, 1], [-118, 0, 1.02, { skin: 2, hair: 0, cut: 0, top: t, pants: K, beard: 1, hat: ['top'], up: 1 }, 1], [-40, 2, 1.04, { skin: 0, hair: 2, cut: 3, top: 'white', stripe: t, pants: N, specs: 1, hat: ['party', t], hold: ['horn'] }], [40, 2, 1.03, { skin: 1, hair: 0, cut: 0, top: t, pants: S, hat: ['crown'], up: 1 }], [116, 0, 1, { skin: 0, hair: 0, cut: 1, top: t, dress: 1, pants: N, hat: ['party', 'white'], up: 1 }, 1]],
  5: (t) => [[-82, -20, .8, { skin: 0, hair: 0, cut: 2, top: t, dress: 1, pants: N, hat: ['party', 'white'], up: 1 }, 1], [0, -26, .9, { skin: 2, hair: 0, cut: 3, top: 'white', stripe: t, pants: N, specs: 1, hat: ['party', t], up: 1 }], [80, -20, .84, { skin: 1, hair: 1, cut: 0, top: t, pants: K, hat: ['crown'], hold: ['horn'] }], [-120, 0, .78, { skin: 1, hair: 0, cut: 0, top: t, pants: S, hat: ['party', 'white'], hold: ['horn'] }], [-42, 2, .74, { skin: 0, hair: 2, cut: 1, top: 'white', stripe: t, dress: 1, pants: N, hat: ['party', t], up: 1 }], [38, 2, .7, { skin: 2, hair: 0, cut: 0, top: t, pants: N, hat: ['party', 'white'], up: 1 }, 1], [114, 0, .8, { skin: 0, hair: 1, cut: 3, top: t, pants: K, shades: 1, hat: ['party', t], up: 1 }]]
};
const W = 320, H = 170, dir = new URL('../../../new-year/pics-crew/', import.meta.url); mkdirSync(dir, { recursive: true });
const { b, page } = await open(2.5), lab = await b.newPage(); await lab.setContent('<body></body>');
for (const g of Object.keys(CREW)) {
  const art = CREW[g](`g${g}`).map(([x, y, s, o, sp]) => `<g transform="translate(${x} ${y}) scale(${s * 1.08})">${folk(o)}${sp ? spark(o.up ? 23 : 0, -86) : ''}</g>`).join('');
  await page.setContent(`<!doctype html><style>*{margin:0}body{background:transparent}svg{display:block}</style><svg width="${W}" height="${H}" viewBox="${-W / 2} ${-H + 4} ${W} ${H}">${art}</svg>`);
  const png = (await page.screenshot({ clip: { x: 0, y: 0, width: W, height: H }, omitBackground: true })).toString('base64');
  const out = await lab.evaluate(async ([s, w, h]) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(i, 0, 0, w, h); return cv.toDataURL('image/webp', .86).split(',')[1]; }, [png, W * 2.5, H * 2.5]);
  const d = Buffer.from(out, 'base64'); writeFileSync(new URL(`${g}.webp`, dir), d); writeFileSync(`/tmp/crew${g}.png`, Buffer.from(png, 'base64')); console.log(g, Math.round(d.length / 1024), 'KB');
}
await b.close();
