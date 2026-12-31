// Puts the New Year game (code, styles, fonts, icon) into one file: ../new-year/index.html
// The pictures next to it come from new-year/draw/make.mjs, and only need making again when a drawing changes.
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { TITLE, SITE } from './new-year/content.js';
const read = (f, e = 'utf8') => readFileSync(new URL(f, import.meta.url), e), font = (f) => `data:font/woff2;base64,${read(f, 'base64')}`;
const js = (await build({ entryPoints: [new URL('./new-year/app.js', import.meta.url).pathname], bundle: true, minify: true, format: 'iife', define: { BOT: String(!!process.env.NY_TEST), PICS: JSON.stringify(createHash('md5').update(read('new-year/spots.js')).digest('hex').slice(0, 6)) }, target: ['es2019', 'safari13'], write: false })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = (await build({ stdin: { contents: read('new-year/style.css'), loader: 'css' }, minify: true, write: false, target: 'safari13' })).outputFiles[0].text.replace('__INTER__', font('../gameshow/fonts/inter.woff2')).replace('__DISPLAY__', font('new-year/fonts/display.woff2'));
const put = { TITLE, SITE, ICON: encodeURIComponent(read('new-year/favicon.svg').trim()), CSS: css, JS: js }, html = read('new-year/page.html').replace(/__(TITLE|SITE|ICON|CSS|JS)__/g, (_, k) => put[k]);
if (process.env.NY_TEST) { writeFileSync(process.env.NY_TEST, html); process.exit(); } // a copy where the computer plays the walking games, for the checks
writeFileSync(new URL('../new-year/index.html', import.meta.url), html); console.log('Built new-year/index.html,', Math.round(html.length / 1024), 'KB');

// The host's dashboard is its own page, so none of it weighs down the game.
const js2 = (await build({ entryPoints: [new URL('./new-year/dashboard/dashboard.js', import.meta.url).pathname], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css2 = (await build({ stdin: { contents: read('new-year/dashboard/dashboard.css'), loader: 'css' }, minify: true, write: false, target: 'safari14' })).outputFiles[0].text.replace('__INTER__', font('../gameshow/fonts/inter.woff2')).replace('__DISPLAY__', font('new-year/fonts/display.woff2'));
const put2 = { ...put, CSS: css2, JS: js2 }, page = read('new-year/dashboard/page.html').replace(/__(TITLE|ICON|CSS|JS)__/g, (_, k) => put2[k]);
mkdirSync(new URL('../new-year/dashboard/', import.meta.url), { recursive: true }); writeFileSync(new URL('../new-year/dashboard/index.html', import.meta.url), page); console.log('Built new-year/dashboard/index.html,', Math.round(page.length / 1024), 'KB');
