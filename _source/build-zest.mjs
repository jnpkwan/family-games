// Builds Zest (zest/): fruit to slice with the phone as a sword. It's a test, so it has pages and a room of its own, and no card on the home page.
// It uses the database line, the faces, the straight line to a phone and the sound of the other games, and changes nothing in them.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { DEFINE, versioned } from './basics/put.mjs';
import { checkAll } from './basics/check.mjs';
const here = (p) => new URL(p, import.meta.url), read = (p) => readFileSync(here(p), 'utf8'), put = (html, mark, text) => html.split(mark).join(text);
const small = { name: 'small', setup(b) { b.onResolve({ filter: /\/common\.js$/ }, () => ({ path: here('./pointer/common.js').pathname })); } };
const js = async (n) => (await build({ entryPoints: [here(`./zest/${n}.js`).pathname], plugins: [small], bundle: true, minify: true, write: false, format: 'iife', target: 'es2019', loader: { '.css': 'text' }, define: { ...DEFINE, ZEST_VERSION: '"PAGE-VERSION"', BUILD: '"zest"', GAME_NAMES: read('./names.json') } })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
mkdirSync(here('../zest/'), { recursive: true }); const css = read('./zest/zest.css'), config = read('../gameshow/config.js');
// Both pages have the same version, so a phone and the big screen always fit together.
const P = {}; for (const [n, f] of [['index', 'screen'], ['phone', 'phone']]) P[n] = put(put(put(read(`./zest/${n}.html`), '/*CSS*/', css), '/*CONFIG*/', config), '/*JS*/', await js(f));
const { v } = versioned(P.index + P.phone); for (const n of Object.keys(P)) writeFileSync(here(`../zest/${n}.html`), P[n].replaceAll('PAGE-VERSION', v)); writeFileSync(here('../zest/favicon.svg'), read('./zest/favicon.svg')); writeFileSync(here('../zest/version.json'), `${JSON.stringify({ v })}\n`);
console.log('Done. Zest version', v); checkAll();
