// Builds Flinch (poise/, its first name): two crews pull things out of their patient without touching the sides, with the phone as tweezers. It has pages of its own in the family's room (gameshow/guests.js).
// It uses the database line, the faces, the straight line to a phone and the sound of the other games, and changes nothing in them.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { DEFINE, versioned } from './basics/put.mjs';
import { checkAll } from './basics/check.mjs';
const here = (p) => new URL(p, import.meta.url), read = (p) => readFileSync(here(p), 'utf8'), put = (html, mark, text) => html.split(mark).join(text);
const small = { name: 'small', setup(b) { b.onResolve({ filter: /\/common\.js$/ }, () => ({ path: here('./pointer/common.js').pathname })); } };
const js = async (n) => (await build({ entryPoints: [here(`./poise/${n}.js`).pathname], plugins: [small], bundle: true, minify: true, write: false, format: 'iife', target: 'es2019', loader: { '.css': 'text' }, define: { ...DEFINE, POISE_VERSION: '"PAGE-VERSION"', BUILD: '"poise"', GAME_NAMES: read('./names.json') } })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
mkdirSync(here('../poise/'), { recursive: true }); const css = read('./poise/poise.css'), config = read('../gameshow/config.js');
// Both pages have the same version, so a phone and the big screen always fit together.
const P = {}; for (const [n, f] of [['index', 'screen'], ['phone', 'phone']]) P[n] = put(put(put(read(`./poise/${n}.html`), '/*CSS*/', css), '/*CONFIG*/', config), '/*JS*/', await js(f));
const { v } = versioned(P.index + P.phone); for (const n of Object.keys(P)) writeFileSync(here(`../poise/${n}.html`), P[n].replaceAll('PAGE-VERSION', v)); writeFileSync(here('../poise/favicon.svg'), read('./poise/favicon.svg')); writeFileSync(here('../poise/version.json'), `${JSON.stringify({ v })}\n`);
console.log('Done. Flinch version', v); checkAll();
