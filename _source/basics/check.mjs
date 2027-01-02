// Is every page of the site on the newest basics (this folder)? Every build asks at its end, and so does git before it publishes (../hooks/pre-push). A page somebody adds later is asked as well, by itself.
// By hand: node _source/basics/check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
// On purpose without: Battle of the Chiew Generations and its dashboard. It's over and will be deleted, and this line with it.
// dusk/ only sends old links on to Gust.
const APART = ['new-year/', 'dusk/'];

// The files as they are on this computer, or, with the name of a commit, as they are in there.
const disk = () => ({ has: (f) => existsSync(ROOT + f), read: (f) => readFileSync(ROOT + f, 'utf8'), list: () => { const L = []; (function walk(d) { readdirSync(ROOT + d, { withFileTypes: true }).forEach((e) => { if (/^\.|^node_modules$/.test(e.name)) return; if (e.isDirectory()) walk(`${d}${e.name}/`); else L.push(d + e.name); }); })(''); return L; } });
const commit = (c) => { const L = git('ls-tree', '-r', '--name-only', '-z', c).split('\0').filter(Boolean), S = new Set(L); return { has: (f) => S.has(f), read: (f) => git('show', `${c}:${f}`), list: () => L }; };

export function problems(at) {
  const from = at ? commit(at) : disk(), files = from.list(), wrong = [], own = files.filter((f) => /^_source\/basics\/[^/]+\.js$/.test(f)).sort();
  if (!own.length) return ['_source/basics/ is gone. Every page needs it.'];
  const stamp = `basics-${createHash('sha256').update(own.map(from.read).join('\n')).digest('hex').slice(0, 10)}`;
  const pages = files.filter((f) => f.endsWith('.html') && !f.startsWith('_source/') && !APART.some((a) => f.startsWith(a)));
  for (const f of pages) {
    const html = from.read(f), dir = posix.dirname(f), near = (x) => posix.normalize(posix.join(dir, x));
    const code = [html, ...[...html.matchAll(/<script\b[^>]*\bsrc="([^":?#]+)/g)].map((m) => near(m[1])).filter(from.has).map(from.read)].join('\n');
    if (!code.includes(stamp)) { wrong.push(`${f} ${/basics-[0-9a-f]{10}/.test(code) ? 'still has older basics' : 'has no basics'}`); continue; }
    // The version a page thinks it is has to be the one that version.json says, or it would reload for nothing.
    const v = from.has(near('version.json')) && JSON.parse(from.read(near('version.json'))).v;
    if (!v) wrong.push(`${f} has no version.json next to it`); else if (!code.includes(v)) wrong.push(`${f} isn't the version that ${near('version.json')} says`);
    if (/^(<{7}|>{7}) /m.test(html)) wrong.push(`${f} still has merge marks`);
  }
  // And every card on the home page opens one of these pages.
  const cards = [...from.read('index.html').matchAll(/<a\b[^>]*class="card\b[^>]*href="([^"?#]*)/g)].map((m) => posix.normalize(m[1]).replace(/\/$/, '/index.html'));
  if (!cards.length) wrong.push('index.html has no cards'); [...new Set(cards)].filter((f) => !pages.includes(f)).forEach((f) => wrong.push(`a card on the home page opens ${f}, which isn't one of the pages`));
  return Object.assign(wrong, { pages: pages.length, cards: cards.length });
}
const say = (w, what) => `STOP: ${what}\n  ${w.join('\n  ')}\nBuild everything, then it fits again: node _source/build-all.mjs\n(A new page calls basics() from _source/basics/basics.js and has a version.json. Ask for both in its build.)`;
/** At the end of every build. Also makes sure that git asks before it publishes from here. */
export function checkAll() {
  try { if (!git('rev-parse', '--show-toplevel').trim()) throw 0; let was = ''; try { was = git('config', 'core.hooksPath').trim(); } catch { /* not set */ } if (!was) git('config', 'core.hooksPath', '_source/hooks'); else if (was !== '_source/hooks') console.warn(`git uses the hooks in ${was}, so it doesn't check the basics before publishing. Run node _source/basics/check.mjs by hand.`); } catch { /* a copy without git */ }
  if (process.env.BASICS_LATER) return; const w = problems();
  if (w.length) { console.error(say(w, 'this can’t go online yet.')); process.exitCode = 1; } else console.log(`Every page has the newest basics: ${w.pages} pages, ${w.cards} games.`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv[2], w = problems(at); if (w.length) { console.error(say(w, at ? 'not published.' : 'this can’t go online yet.')); process.exit(1); }
  console.log(`Every page has the newest basics: ${w.pages} pages, ${w.cards} games.`);
}
