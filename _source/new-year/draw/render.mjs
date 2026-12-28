// Draws one of the three pictures. How to run it: node _source/new-year/draw/render.mjs beach|store|city [out.png] [scale] [x,y,w,h]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
export async function open(scale = 1, [width, height] = [1200, 1000]) { const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), page = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale }); return { b, page }; }
export const html = (S, skip = () => false) => `<!doctype html><style>*{margin:0}body{width:${S.size[0]}px;height:${S.size[1]}px;overflow:hidden;position:relative;background:#fff}svg{position:absolute;left:${-S.frame[0]}px;top:${-S.frame[1]}px;display:block}</style>${S.layers(skip).map(([art, css]) => `<svg xmlns="http://www.w3.org/2000/svg" width="2800" height="2024" viewBox="0 0 2800 2024" style="${css || ''}">${art}</svg>`).join('')}`;
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [, , id, out = `/tmp/${id}.png`, scale = '1', box] = process.argv, { SCENES } = await import('./scenes.js'), S = SCENES[id](), { b, page } = await open(+scale, S.size);
  await page.setContent(html(S)); const clip = box ? (([x, y, width, height]) => ({ x, y, width, height }))(box.split(',').map(Number)) : undefined;
  if (out.endsWith('.jpg')) await page.screenshot({ path: out, clip, type: 'jpeg', quality: 88 }); else await page.screenshot({ path: out, clip }); await b.close(); console.log(out, 'cokes', S.cokes.length, 'fakes', S.fakes.length, 'things', S.K.L.length);
}
