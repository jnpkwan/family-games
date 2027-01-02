// Builds Gust (gust/): two villages at nightfall, paper lanterns between them, and every phone is the wind. It has pages of its own in the family's room (gameshow/guests.js).
// It uses the pointing (pointer/), the database line, the faces, the straight line to a phone and the sound of the other games, and changes nothing in them.
// Its name is in names.json.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { DEFINE, versioned } from './basics/put.mjs';
import { checkAll } from './basics/check.mjs';
const here = (p) => new URL(p, import.meta.url), read = (p) => readFileSync(here(p), 'utf8'), put = (html, mark, text) => html.split(mark).join(text), NAME = JSON.parse(read('./names.json')).gust;
const small = { name: 'small', setup(b) { b.onResolve({ filter: /\/common\.js$/ }, () => ({ path: here('./pointer/common.js').pathname })); } };
const js = async (n) => (await build({ entryPoints: [here(`./gust/${n}.js`).pathname], plugins: [small], bundle: true, minify: true, write: false, format: 'iife', target: 'es2019', loader: { '.css': 'text' }, define: { ...DEFINE, PAGE_VERSION: '"PAGE-VERSION"', GAME_NAME: JSON.stringify(NAME), BUILD: '"gust"', GAME_NAMES: read('./names.json') } })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
mkdirSync(here('../gust/'), { recursive: true }); const css = read('./gust/gust.css'), config = read('../gameshow/config.js');
// Both pages have the same version, so a phone and the big screen always fit together.
const P = {}; for (const [n, f] of [['index', 'screen'], ['phone', 'phone']]) P[n] = put(put(put(put(read(`./gust/${n}.html`), '/*NAME*/', NAME), '/*CSS*/', css), '/*CONFIG*/', config), '/*JS*/', await js(f));
const { v } = versioned(P.index + P.phone); for (const n of Object.keys(P)) writeFileSync(here(`../gust/${n}.html`), P[n].replaceAll('PAGE-VERSION', v)); writeFileSync(here('../gust/favicon.svg'), read('./gust/favicon.svg')); writeFileSync(here('../gust/version.json'), `${JSON.stringify({ v })}\n`);
console.log(`Done. ${NAME} version`, v); checkAll();
