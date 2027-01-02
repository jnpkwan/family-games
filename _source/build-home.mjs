// Builds index.html, the page where everybody picks a game. One file with everything inside. No npm install needed: node _source/build-home.mjs
// The birds come from the travel mystery and the wheel and the teams from the game shows, so the cards always match the games.
import fs from 'node:fs';
import { BASICS, versioned } from './basics/put.mjs';
import { checkAll } from './basics/check.mjs';
// The drawings name their colors by chance. Here chance always starts at the same place, so the same sources make the same pages, and a page only gets a new version when something changed.
{ let n = 7; Math.random = () => (n = (n * 48271) % 2147483647) / 2147483647; }
globalThis.window ??= {};
const load = async f => import('data:text/javascript;base64,' + fs.readFileSync(new URL(f, import.meta.url)).toString('base64'));
const { BIRDS, bird } = await load('./last-seen-in/birds.js'), { PLANET } = await load('./last-seen-in/planet.js'), { WEDGES, wheelSVG, DOODLES, PENCIL_MAN, PEOPLE } = await load('./gameshow/art.js'), { who, person, headOf, palm } = await load('./gameshow/cast.js'), { worlds } = await load('./gameshow/worlds.js'), { petals, GRADS } = await load('./gameshow/quint-flowers.js'), { masked } = await import('./gameshow/masked.js'), { seekCard } = await import('./gameshow/seek-world.js'), { tideWorld } = await import('./gameshow/tide-world.js'), { simmerWorld } = await import('./gameshow/simmer-world.js'), { snatchWorld } = await import('./gameshow/snatch-world.js'), { moversWorld } = await import('./gameshow/movers-world.js'), { heistWorld } = await import('./gameshow/heist-world.js'), { shoveWorld } = await import('./gameshow/shove-world.js');
const NAMES = JSON.parse(fs.readFileSync(new URL('./names.json', import.meta.url), 'utf8'));
const read = f => fs.readFileSync(new URL('./home/' + f, import.meta.url), 'utf8');

// One file with everything it imports, each in a room of its own, so a tune that moves to another file still comes along.
const inline = (url) => fs.readFileSync(url, 'utf8').replace(/^import (\{[^}]*\}) from '([^']*)';.*\n/gm, (_, names, from) => `const ${names} = (() => {\n${inline(new URL(from, url))}return ${names}; })();\n`).replace(/^export /gm, '');
const BAND = `const sound = (() => {\n${inline(new URL('./small/band.js', import.meta.url))}\nreturn sound; })();`;

const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#fff"/><rect x="9" y="16" width="13" height="32" rx="5" fill="#1F7CCB"/><rect x="25.5" y="16" width="13" height="32" rx="5" fill="#7B2BB0"/><rect x="42" y="16" width="13" height="32" rx="5" fill="#E2552A"/></svg>');
const js = `{const BIRDS=${JSON.stringify(BIRDS.map(b => bird(b)))},GEMS=${JSON.stringify(WEDGES.map(w => w.f))},DOODLES=${JSON.stringify(DOODLES)};\n${BASICS}${BAND}\n${read('../gameshow/sketch.js').replace(/^import .*\n/gm, '').replace(/^export /gm, '')}\n${read('home.js')}}`;
if (js.includes('</script')) throw new Error('The script contains a closing script tag.');
if (/^import /m.test(js)) throw new Error('The home page script still has an import line, which stops the whole page. Take it out where the script is put together, above.');
const WORLDS = worlds({ PEOPLE, who, person, headOf, palm, WEDGES, masked, K: Object.fromEntries([...'QUINT'].map((l, i) => [l, () => petals(i)])), DEFS: `<svg width="0" height="0" style="position:absolute"><defs>${GRADS}</defs></svg>` });
WORLDS.TIDE = tideWorld(); WORLDS.SIMMER = simmerWorld(); WORLDS.SNATCH = snatchWorld(); WORLDS.MOVERS = moversWorld(); WORLDS.SHOVE = shoveWorld(); WORLDS.SEEK = seekCard(); WORLDS.HEIST = heistWorld();
// The four pointer games: their pictures are kept as files, drawn by home/cards/draw.mjs out of the games' own drawings.
for (const g of ['gust', 'fathom', 'charm', 'poise']) WORLDS[g.toUpperCase()] = { far: `<div class="lay">${read(`cards/${g}.svg`).trim()}</div>`, top: g === 'charm' ? read('cards/charm-top.svg').trim() : '' };

// How many can play, on every card. The most, and what Ruse needs, are the game's own settings (gameshow/content.js), so after a change there run this again.
// Easel needs two (least in gameshow/host.js). All the others can be played alone, with or without a big screen.
await load('../gameshow/content.js');
const most = window.SHOW.most, LEAST = { ruse: window.SHOW.ruse.least, doodle: 2 }, MOST = { 'poise/': 16 }; // Flinch has room for 16
if (!(most > 1) || !(LEAST.ruse > 0)) throw new Error('gameshow/content.js has lost most or ruse.least');
// When each card flies in: one after the other, in the order of page.html. Every card gets its turn here by itself, also one that's added later.
// However many there are, the last one leaves LAST seconds after the page opens: with more than sixteen they follow each other a little faster.
const LAST = 1.42, beat = i => i < 3 ? i * .1 : .2 + (i - 2) * .08, turnOf = (i, n) => +(.18 + beat(i) * Math.min(1, (LAST - .18) / beat(n - 1))).toFixed(3);
const CARD = /<a (?:style="[^"]*" )?class="card([^"]*)" href="([^"]*)">[\s\S]*?<\/a>/g;
const seats = page => { const n = [...page.matchAll(CARD)].length; let i = 0; return page.replace(CARD, (card, _, href) => {
  const least = LEAST[(href.match(/game=(\w+)/) || [])[1]] || 1, range = `<b aria-hidden="true">${least}–${MOST[href] || most}</b>`, said = `<span class="said">${least} to ${MOST[href] || most} players</span>`;
  return card.replace('<a ', `<a style="--at:${turnOf(i++, n)}s" `).replace(/<\/a>$/, `  <div class="seats"><i class="one"></i>${range}${said}<em aria-hidden="true"> players</em></div>\n  </a>`);
}); };
// No card without its movement. Each needs a line in LOOKED (what it does when somebody looks) and one in CAST (who jumps) in home.js, and something in its picture that never stands still.
// These do it in a way of their own: JUMPS has the jump inside its LOOKED, and MOVES gets its moving picture from home.js (Shade's tiles).
const JUMPS = ['trail', 'tide'], MOVES = ['shade'];
const checkCards = page => {
  const code = read('home.js'), keys = name => { const m = code.match(new RegExp(`^const ${name} = \\{(.*)\\};$`, 'm')); if (!m) throw new Error(`home.js has lost its line const ${name} = {…}, which says how the cards move.`); return [...m[1].matchAll(/(\w+): \[/g)].map(k => k[1]); };
  const looked = keys('LOOKED'), cast = [...keys('CAST'), ...JUMPS], css = page.match(/<style>\/\* The page where[\s\S]*?<\/style>/)[0].replace(/\/\*[\s\S]*?\*\//g, '');
  const busy = new Set([...css.matchAll(/([^{}]+)\{[^{}]*animation:[^{};]*infinite/g)].flatMap(m => m[1].split(',').map(s => (s.trim().split(/[\s>+~]+/).pop().match(/\.([\w-]+)/) || [])[1])).filter(Boolean));
  const found = [...page.matchAll(CARD)], all = (page.match(/<a\b[^>]*\bclass="card\b/g) || []).length, wrong = [];
  if (!all || found.length !== all) wrong.push(`${all - found.length} of the ${all} cards isn't written like the others: <a class="card name" href="…">`);
  for (const [card, names] of found) {
    const own = names.trim().split(/\s+/), name = own.filter(c => c !== 'wide').join(' ') || 'a card without a name', has = L => own.some(c => L.includes(c));
    if (!has(looked)) wrong.push(`${name}: no line in LOOKED, so nothing happens when somebody looks at it`);
    if (!has(cast)) wrong.push(`${name}: no line in CAST, so nobody on it jumps`);
    if (!/<p><span>[^<]+<\/span> <span>[^<]+<\/span><\/p>/.test(card)) wrong.push(`${name}: the line under its name isn't on two rows: <p><span>first row</span> <span>second row</span></p>`);
    if (!has(MOVES) && ![...card.matchAll(/class="([^"]*)"/g)].some(m => m[1].split(/\s+/).some(c => busy.has(c)))) wrong.push(`${name}: nothing in its picture moves by itself`);
  }
  if (wrong.length) throw new Error(`The home page isn't built, because a card isn't finished:\n  ${wrong.join('\n  ')}`);
};
const built = seats(read('page.html')).replace('FAVICON', () => icon).replace('STYLE', () => read('home.css').replace('WORLDS\n', () => read('../gameshow/worlds.css'))).replace('PLANET', () => PLANET).replace('WHEEL', () => wheelSVG()).replace('SCRIPT', () => js)
  .replace('NAME-TRAIL', NAMES.trail).replace('NAME-GEMS', NAMES.wheel).replace('NAME-FEUD', NAMES.feud).replace('NAME-DRAW', NAMES.doodle).replace('NAME-FIVE', NAMES.bingo).replace('PENCIL', () => PENCIL_MAN).replace('NAME-MASKS', NAMES.ruse).replace('NAME-TWINS', NAMES.differ).replace('NAME-SPY', NAMES.seek).replace('NAME-PAINT', NAMES.tide).replace('NAME-COOK', NAMES.simmer).replace('NAME-FLAG', NAMES.snatch).replace('NAME-MOVE', NAMES.movers).replace('NAME-LOOT', NAMES.heist).replace('NAME-PUSH', NAMES.shove).replace(/(CARAT|CHORUS|EASEL|QUINT|RUSE|TEMPO|DIFFER|SEEK|TIDE|SIMMER|SNATCH|MOVERS|HEIST|SHOVE|GUST|FATHOM|CHARM|POISE)\.([a-z]+[0-9]?)/g, (_, world, part) => WORLDS[world][part]);
checkCards(built); const { html, v } = versioned(built);
fs.writeFileSync(new URL('../index.html', import.meta.url), html); fs.writeFileSync(new URL('../version.json', import.meta.url), JSON.stringify({ v }) + '\n');
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`);

const hang = art => `<div class="hang">${art}</div><div class="hang m">${art}</div>`;
// Tempo and Shade are written by hand. What they share is put in here, so it exists once: the look and the choices of the opening screen (small/), and the world behind it (gameshow/worlds.js).
const world = { spark: `<div class="world">${WORLDS.TEMPO.sky}${WORLDS.TEMPO.town}</div>${hang(WORLDS.TEMPO.top)}`, shade: `<div class="world">${WORLDS.SHADE.town}${WORLDS.SHADE.beams}</div>${hang(WORLDS.SHADE.top)}` };
const small = f => read('../small/' + f), PARTS = [
  [/(<!-- opening screen: [^>]*-->)<style>[\s\S]*?<\/style>/, `<style>\n${small('opening.css').replace('WORLD\n', () => small('world.css'))}</style>`],
  [/(<!-- opening choices: [^>]*-->)<script>[\s\S]*?<\/script>/, `<script>\n${BASICS}${small('opening.js')}</script>`]];
const SOUND = [/(<!-- the sound: [^>]*-->)<script>[\s\S]*?<\/script>/, `<script>\n${BAND}</script>`];
// Shade's boards and Tempo's twists are the same alone and in the shared room (gameshow/).
const rules = (f) => read(`../gameshow/${f}`).replace(/^import .*\n/gm, '').replace(/^export /gm, '');
const HARD = [/(<!-- how hard it is: [^>]*-->)<script>[\s\S]*?<\/script>/, `<script>\n${rules('shade-rules.js')}${rules('chaos.js')}</script>`], TWISTS = [/(<!-- the twists: [^>]*-->)<script>[\s\S]*?<\/script>/, `<script>\n${rules('tempo-twists.js')}</script>`];
// Each one's own scene is also on its landing page in the shared room (gameshow/opening.js).
const picture = (g) => [[/(<!-- opening picture: [^>]*-->)<style>[\s\S]*?<\/style>/, `<style>\n${small(`${g}-scene.css`)}</style>`], [/(<!-- opening scene: [^>]*-->)<script>[\s\S]*?<\/script>/, `<script>\n${small(`${g}-scene.js`).replace(/^export /gm, '')}</script>`]];
for (const g of ['spark', 'shade']) {
  const f = new URL(`../${g}/index.html`, import.meta.url); let t = fs.readFileSync(f, 'utf8');
  for (const [mark, part] of [...PARTS, ...picture(g === 'shade' ? 'shade' : 'tempo'), SOUND, ...[g === 'shade' ? HARD : TWISTS], [/(<!-- opening world: [^>]*-->)[\s\S]*?(?=<div class="moon">)/, world[g]]]) { if (!mark.test(t)) throw new Error(`${g} has lost a line that _source/build-home.mjs fills in: ${mark}`); t = t.replace(mark, (_, m) => m + part); }
  const { html: page, v: own } = versioned(t); fs.writeFileSync(f, page); fs.writeFileSync(new URL(`../${g}/version.json`, import.meta.url), JSON.stringify({ v: own }) + '\n');
}
checkAll();
