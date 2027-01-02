// Builds every page of every game: node _source/build-all.mjs. Needed after a change in basics/, sound/ or names.json, and never wrong.
// Battle of the Chiew Generations (new-year/) has its own build and isn't part of it.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const L = ['build-remote', 'build-gameshow', 'build-last-seen-in', 'build-poise', 'build-charm', 'build-gust', 'build-fathom', 'build-home'];
try { L.forEach((f, i) => execFileSync(process.execPath, [fileURLToPath(new URL(`./${f}.mjs`, import.meta.url))], { stdio: 'inherit', env: i < L.length - 1 ? { ...process.env, BASICS_LATER: '1' } : process.env })); } catch { process.exit(1); }
