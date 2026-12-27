// Puts the New Year game (code, styles, fonts, icon) into one file: ../new-year/index.html
// The pictures next to it come from new-year/draw/make.mjs, and only need making again when a drawing changes.
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { TITLE, SITE } from './new-year/content.js';
const read = (f, e = 'utf8') => readFileSync(new URL(f, import.meta.url), e), font = (f) => `data:font/woff2;base64,${read(f, 'base64')}`;
const js = (await build({ entryPoints: [new URL('./new-year/app.js', import.meta.url).pathname], bundle: true, minify: true, format: 'iife', define: { PICS: JSON.stringify(createHash('md5').update(read('new-year/spots.js')).digest('hex').slice(0, 6)) }, target: ['es2019', 'safari13'], write: false })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = (await build({ stdin: { contents: read('new-year/style.css'), loader: 'css' }, minify: true, write: false, target: 'safari13' })).outputFiles[0].text.replace('__SHRIKHAND__', font('new-year/shrikhand.woff2')).replace('__INTER__', font('../gameshow/fonts/inter.woff2'));
const put = { TITLE, SITE, ICON: encodeURIComponent(read('new-year/favicon.svg').trim()), CSS: css, JS: js }, html = read('new-year/page.html').replace(/__(TITLE|SITE|ICON|CSS|JS)__/g, (_, k) => put[k]);
writeFileSync(new URL('../new-year/index.html', import.meta.url), html); console.log('Built new-year/index.html,', Math.round(html.length / 1024), 'KB');
