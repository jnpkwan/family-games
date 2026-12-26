// Builds index.html, the page where everybody picks a game. One file with everything inside. No npm install needed: node _source/build-home.mjs
// The birds come from the travel mystery and the wheel and the teams from the game shows, so the cards always match the games.
import fs from 'node:fs';
globalThis.window ??= {};
const load = async f => import('data:text/javascript;base64,' + fs.readFileSync(new URL(f, import.meta.url)).toString('base64'));
const { BIRDS, bird } = await load('./last-seen-in/birds.js'), { PLANET } = await load('./last-seen-in/planet.js'), { WEDGES, wheelSVG, face } = await load('./gameshow/art.js');
const NAMES = JSON.parse(fs.readFileSync(new URL('./names.json', import.meta.url), 'utf8'));
const read = f => fs.readFileSync(new URL('./home/' + f, import.meta.url), 'utf8');

const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#fff"/><rect x="9" y="16" width="13" height="32" rx="5" fill="#1F7CCB"/><rect x="25.5" y="16" width="13" height="32" rx="5" fill="#7B2BB0"/><rect x="42" y="16" width="13" height="32" rx="5" fill="#E2552A"/></svg>');
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
const js = `{const BIRDS=${JSON.stringify(BIRDS.map(b => bird(b)))},GEMS=${JSON.stringify(WEDGES.map(w => w.f))},TEAMS=${JSON.stringify([0, 1].map(t => [0, 1, 2, 3].map(n => face(t, n))))};\n${read('../outside.js').replace(/^export /gm, '')}\ngoOutside();\n${read('home.js')}}`;
if (js.includes('</script')) throw new Error('The script contains a closing script tag.');
const html = read('page.html').replace('FAVICON', () => icon).replace('STYLE', () => read('home.css')).replace('PLANET', () => PLANET).replace('WHEEL', () => wheelSVG()).replaceAll('ARROW', () => arrow).replace('SCRIPT', () => js)
  .replace('NAME-TRAIL', NAMES.trail).replace('NAME-GEMS', NAMES.wheel).replace('NAME-FEUD', NAMES.feud);
fs.writeFileSync(new URL('../index.html', import.meta.url), html);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`);

// Dead On and Shade are written by hand. Only the part that leaves Viber's and Messenger's own browsers is put in here, so it exists once.
const out = `{${read('../outside.js').replace(/^export /gm, '')}\ngoOutside();}`, MARK = /(<!-- in-app browsers: [^>]*-->)<script>[\s\S]*?<\/script>/;
for (const g of ['spark', 'shade']) {
  const f = new URL(`../${g}/index.html`, import.meta.url), t = fs.readFileSync(f, 'utf8'); if (!MARK.test(t)) throw new Error(`${g} has lost its in-app browser line.`);
  fs.writeFileSync(f, t.replace(MARK, (_, m) => `${m}<script>${out}</script>`));
}
