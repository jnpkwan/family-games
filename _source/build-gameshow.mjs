// Builds the game shows (gameshow/), on their own, so no other game changes with them.
// It stamps every page with a version made from the files themselves.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const here = (p) => new URL(p, import.meta.url), PAGES = ['../gameshow/host.html', '../gameshow/index.html', '../gameshow/edit.html', '../gameshow/desk.html', '../gameshow/lobby.html', '../gameshow/bobble.html'];
// Never build on top of a merge that isn't finished: its marks would show up as text on the page.
PAGES.forEach((p) => { if (/^(<{7}|>{7}) /m.test(readFileSync(here(p), 'utf8'))) { console.error(`STOP: ${p} still has merge marks (<<<<<<<). Take one side of them, then build again.`); process.exit(1); } });
const plain = (t) => t.replace(/\?v=\w+/g, '?v=0');
const h = createHash('sha256');
['gameshow', 'sound'].forEach((dir) => readdirSync(here(`./${dir}/`)).sort().forEach((f) => h.update(readFileSync(here(`./${dir}/${f}`)))));
['../gameshow/content.js', '../gameshow/bobble.css', '../gameshow/decks.js', '../gameshow/config.js', '../gameshow/theme.css', '../gameshow/quick.css', '../gameshow/doodle.css', '../gameshow/bingo.css', '../gameshow/ruse.css', '../gameshow/differ.css', '../gameshow/seek.css', '../gameshow/tide.css', '../gameshow/simmer.css', '../gameshow/snatch.css', '../gameshow/heist.css', '../gameshow/toss.css', '../gameshow/shove.css', '../gameshow/movers.css', '../gameshow/turn-sign.css', '../gameshow/carat.css', '../gameshow/practice.css', '../gameshow/winner.css', '../gameshow/sizes.css', '../gameshow/stage-sizes.css', '../gameshow/guide.css', '../gameshow/desk.css', '../gameshow/lobby.css', './package.json', './names.json'].forEach((f) => h.update(readFileSync(here(f))));
PAGES.forEach((f) => h.update(plain(readFileSync(here(f), 'utf8'))));
const v = h.digest('hex').slice(0, 10);
for (const n of ['host', 'phone', 'edit', 'party', 'desk', 'lobby', 'bobble-try']) await build({ entryPoints: [here(`./gameshow/${n}.js`).pathname], outfile: here(`../gameshow/js/${n}.js`).pathname, bundle: true, minify: true, format: 'iife', loader: { '.css': 'text' }, target: 'es2019', define: { BUILD: JSON.stringify(v), GAME_NAMES: readFileSync(here('./names.json'), 'utf8') } });
PAGES.forEach((f) => writeFileSync(here(f), readFileSync(here(f), 'utf8').replace(/\?v=\w+/g, `?v=${v}`)));
writeFileSync(here('../gameshow/version.json'), JSON.stringify({ v }) + '\n');
console.log('Done. Game shows version', v);
