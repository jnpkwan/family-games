// For the builds: the basics as one piece of script, their stamp, and the version of a page.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const here = (f) => new URL(f, import.meta.url), read = (f) => readFileSync(here(f), 'utf8'), sum = (t) => createHash('sha256').update(t).digest('hex').slice(0, 10);
/** Made from the files themselves, so it changes with every fix. */
export const STAMP = `basics-${sum(readdirSync(here('./')).filter((f) => f.endsWith('.js')).sort().map(read).join('\n'))}`;
/** What every esbuild needs to know. */
export const DEFINE = { BASICS_STAMP: JSON.stringify(STAMP) };
// One file with everything it imports, each in a room of its own.
const inline = (f) => read(f).replace(/^import (\{[^}]*\}) from '([^']*)';.*\n/gm, (_, names, from) => `const ${names} = (() => {\n${inline(from)}return ${names}; })();\n`).replace(/^export /gm, '');
/** For the pages that are put together without esbuild: gives them basics(). */
export const BASICS = `const basics = (() => {\n${inline('./basics.js').replaceAll('= BASICS_STAMP', `= '${STAMP}'`)}return basics; })();\n`;
/** A page carries a version made from everything in it. version.json tells the browser which one is current. */
export const versioned = (html) => { const v = sum(html); return { html: html.replaceAll('PAGE-VERSION', v), v }; };
