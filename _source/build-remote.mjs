// Builds remote/screen.js, which turns the host's phone into the remote of the big screen. Every page of a big screen loads it, once a phone may run the night (basics/remote.js).
import { build } from 'esbuild';
import { readFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { checkAll } from './basics/check.mjs';
const here = (p) => new URL(p, import.meta.url), config = readFileSync(here('../gameshow/config.js'), 'utf8').match(/FIREBASE_CONFIG = (\{[\s\S]*?\});/); if (!config) throw new Error('gameshow/config.js has lost FIREBASE_CONFIG');
mkdirSync(here('../remote/'), { recursive: true });
await build({ entryPoints: [here('./remote/screen.js').pathname], outfile: here('../remote/screen.js').pathname, bundle: true, minify: true, format: 'iife', target: 'es2019', define: { ROOM_CONFIG: JSON.stringify(runInNewContext(`(${config[1]})`)) } });
console.log('Done. remote', createHash('sha256').update(readFileSync(here('../remote/screen.js'))).digest('hex').slice(0, 10)); checkAll();
