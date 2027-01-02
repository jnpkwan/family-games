// Builds the game shows (gameshow/), on their own, so no other game changes with them.
// It stamps every page with a version made from the files themselves.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { DEFINE } from './basics/put.mjs';
import { checkAll } from './basics/check.mjs';
const here = (p) => new URL(p, import.meta.url), PAGES = ['../gameshow/host.html', '../gameshow/index.html', '../gameshow/edit.html', '../gameshow/desk.html', '../gameshow/lobby.html'];
// Never build on top of a merge that isn't finished: its marks would show up as text on the page.
PAGES.forEach((p) => { if (/^(<{7}|>{7}) /m.test(readFileSync(here(p), 'utf8'))) { console.error(`STOP: ${p} still has merge marks (<<<<<<<). Take one side of them, then build again.`); process.exit(1); } });
// Pause has to stop every clock of a game, so a game's file takes its timers from pause.js. These are the pages themselves, and what has to keep going while it's paused.
const OWN = 'host phone net room auth desk desk-view desk-remote lobby seat ask send soft faces fresh common sound opening edit party tide-link draw seen pause nets bobble guest guests'.split(' '), TIMERS = ['setTimeout', 'clearTimeout', 'setInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'], LINK = ['simmer-phone', 'tide-phone', 'shove-phone', 'heist-phone', 'movers-phone', 'snatch-phone']; // LINK = their setInterval keeps the phone's line open
readdirSync(here('./gameshow/')).filter((f) => f.endsWith('.js') && !OWN.includes(f.slice(0, -3))).forEach((f) => {
  const t = readFileSync(here(`./gameshow/${f}`), 'utf8').replace(/(^|[^:])\/\/[^\n]*/g, '$1'), from = (t.match(/import \{([^}]*)\} from '\.\/pause\.js'/) || ['', ''])[1].split(',').map((x) => x.trim());
  const bare = TIMERS.filter((n) => new RegExp(`(?<![\\w.'-])${n}\\b`).test(t) && !from.includes(n) && !(n === 'setInterval' && LINK.includes(f.slice(0, -3)))); if (bare.length) { console.error(`${f} uses ${bare.join(', ')} from the browser, so it would keep going while the game is paused. Add: import { ${bare.join(', ')} } from './pause.js'; Not part of a game? Then add its name to OWN in build-gameshow.mjs.`); process.exitCode = 1; }
});
if (process.exitCode) process.exit();
const plain = (t) => t.replace(/\?v=\w+/g, '?v=0');
const h = createHash('sha256');
['gameshow', 'sound', 'small', 'basics', 'pointer', 'remote'].forEach((dir) => readdirSync(here(`./${dir}/`)).sort().forEach((f) => h.update(readFileSync(here(`./${dir}/${f}`)))));
['./home/cards/charm.svg', './home/cards/gust.svg', './home/cards/fathom.svg', './home/cards/poise.svg', '../gameshow/content.js', '../gameshow/bobble.css', '../gameshow/decks.js', '../gameshow/config.js', '../gameshow/theme.css', '../gameshow/quick.css', '../gameshow/doodle.css', '../gameshow/bingo.css', '../gameshow/ruse.css', '../gameshow/differ.css', '../gameshow/seek.css', '../gameshow/tide.css', '../gameshow/simmer.css', '../gameshow/snatch.css', '../gameshow/heist.css', '../gameshow/toss.css', '../gameshow/shove.css', '../gameshow/movers.css', '../gameshow/turn-sign.css', '../gameshow/carat.css', '../gameshow/chorus.css', '../gameshow/practice.css', '../gameshow/winner.css', '../gameshow/sizes.css', '../gameshow/stage-sizes.css', '../gameshow/guide.css', '../gameshow/desk.css', '../gameshow/lobby.css', './package.json', './names.json'].forEach((f) => h.update(readFileSync(here(f))));
PAGES.forEach((f) => h.update(plain(readFileSync(here(f), 'utf8'))));
const v = h.digest('hex').slice(0, 10);
for (const n of ['host', 'phone', 'edit', 'party', 'desk', 'lobby']) await build({ entryPoints: [here(`./gameshow/${n}.js`).pathname], outfile: here(`../gameshow/js/${n}.js`).pathname, bundle: true, minify: true, format: 'iife', loader: { '.css': 'text', '.svg': 'text' }, target: 'es2019', define: { ...DEFINE, BUILD: JSON.stringify(v), GAME_NAMES: readFileSync(here('./names.json'), 'utf8') } });
PAGES.forEach((f) => writeFileSync(here(f), readFileSync(here(f), 'utf8').replace(/\?v=\w+/g, `?v=${v}`)));
writeFileSync(here('../gameshow/version.json'), JSON.stringify({ v }) + '\n');
console.log('Done. Game shows version', v);
checkAll();
