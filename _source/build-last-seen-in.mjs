// Builds last-seen-in/index.html (the game) and last-seen-in/phone.html (the phones), each one file with everything inside. No npm install needed: node _source/build-last-seen-in.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const NAMES = JSON.parse(fs.readFileSync(new URL('./names.json', import.meta.url), 'utf8'));
const dir = new URL('./last-seen-in/', import.meta.url), read = f => fs.readFileSync(new URL(f, dir), 'utf8');
const data = f => 'data:font/woff2;base64,' + fs.readFileSync(new URL('fonts/' + f, dir)).toString('base64');
// Each source file becomes a small function that returns its exports.
const mod = f => {
  const src = read(f).replace(/^import .*$/gm, ''), names = [...src.matchAll(/^export (?:async )?(?:const|function) (\w+)/gm)].map(m => m[1]);
  // Pause has its own setTimeout and the like, which must not replace the browser's for everybody: they stay together under one name (still.js).
  return `const ${f.endsWith('/pause.js') ? 'PAUSE' : `{${names.join(',')}}`}=(()=>{${src.replace(/^export /gm, '')}\nreturn {${names.join(',')}}})();`;
};
const bundle = (mods, main) => {
  const js = mods.map(mod).join('\n') + `\n(()=>{${read(main).replace(/^import .*$/gm, '')}})();`;
  if (js.includes('</script')) throw new Error('The script contains a closing script tag.');
  return js;
};
// The sound every game shares, in the order the files need each other.
const SOUND = ['instruments', 'desk', 'scores', 'band', 'roam', 'kits', 'player'].map(f => `../sound/${f}.js`);
// The players as bobbleheads, the same as in the other games.
const BOBBLE = ['nets', 'cut', 'bobble'].map(f => `../gameshow/${f}.js`);
// Every page carries a version made from the sources, and version.json tells the browser which one is current (fresh.js).
const hash = createHash('sha256');
for (const f of [...fs.readdirSync(dir).filter(f => /\.(js|css|html)$/.test(f)).sort(), '../outside.js', '../gameshow/soft.js', '../gameshow/send.js', '../gameshow/pause.js', '../gameshow/sure.js', '../gameshow/nozoom.js', '../build-last-seen-in.mjs', ...SOUND, ...BOBBLE]) hash.update(read(f));
hash.update(NAMES.trail);
const VERSION = hash.digest('hex').slice(0, 10);
const css = (read('style.css') + read('bobble.css')).replace('INTER', data('inter.woff2'));
const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#58B7F5"/><circle cx="28" cy="34" r="18" fill="#173B45"/><path d="M42 28l18 7-18 7z" fill="#D23B26"/><circle cx="33" cy="30" r="5" fill="#fff"/><circle cx="34" cy="30" r="2.5" fill="#173B45"/></svg>');
const out = new URL('../last-seen-in/', import.meta.url);
const page = (file, shell, style, js) => {
  const html = read(shell).replace('FAVICON', () => icon).replace('STYLE', () => style).replace('SCRIPT', () => js).replaceAll('GAMENAME', NAMES.trail).replaceAll('BUILD-VERSION', VERSION);
  fs.writeFileSync(new URL(file, out), html);
  console.log(`last-seen-in/${file} ${(html.length / 1024).toFixed(0)} KB`);
};
page('index.html', 'page.html', css, bundle(['../outside.js', '../gameshow/soft.js', '../gameshow/send.js', '../gameshow/pause.js', '../gameshow/sure.js', '../gameshow/nozoom.js', 'still.js', 'places.js', 'world.js', 'facts.js', 'birds.js', 'planet.js', 'cast.js', 'chaos.js', 'lounge.js', 'votes.js', 'scenes.js', 'worlds.js', 'map.js', 'atlas.js', 'views.js', 'config.js', 'net.js', 'heard.js', 'fresh.js', ...BOBBLE, 'faces.js', 'gadgets.js', 'qr.js', ...SOUND, 'tune.js', 'sound.js'], 'game.js'));
page('phone.html', 'phone-page.html', css + read('phone.css'), bundle(['../outside.js', '../gameshow/soft.js', '../gameshow/pause.js', '../gameshow/sure.js', '../gameshow/nozoom.js', 'still.js', 'places.js', 'world.js', 'facts.js', 'birds.js', 'planet.js', 'cast.js', 'chaos.js', 'lounge.js', 'votes.js', 'scenes.js', 'worlds.js', 'map.js', 'atlas.js', 'views.js', 'config.js', 'net.js', 'heard.js', 'fresh.js', ...BOBBLE, 'faces.js', 'gadgets.js', ...SOUND, 'tune.js', 'sound.js'], 'phone.js'));
fs.writeFileSync(new URL('version.json', out), JSON.stringify({ v: VERSION }) + '\n');
