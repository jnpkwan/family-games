// The version of the game shows' pages, and what they all tell the basics (../basics/): who hands over to the phone's real browser, and how a page gets a newer one.
/* global BUILD */
import { basics } from '../basics/basics.js';
import { swap, tries } from '../basics/newest.js';
export const VERSION = BUILD;
// The browser may still have yesterday's page while the script is new already. They only fit together, so then the page comes in again.
{ const src = document.currentScript && document.currentScript.src, v = src && new URL(src).searchParams.get('v'); if (v && v !== VERSION && tries(VERSION) < 2) { tries(VERSION, tries(VERSION) + 1); swap(VERSION); } }
// Reloading didn't help (a stubborn cache): stop the game on this page and say so.
const stuck = () => { const box = document.createElement('div'); box.className = 'stale'; box.innerHTML = '<div><h1>This page is out of date</h1><p>Tap to get the new version.</p><button type="button">Refresh</button></div>'; box.querySelector('button').onclick = () => swap(VERSION); document.body.appendChild(box); return () => box.remove(); };
/** ready() = this page can go away right now (not in the middle of a race). title = what the page for chat apps calls it. inside = a page inside another page, which takes care of the rest. */
export const start = ({ title = 'Game Night', ready, taps, inside, hash } = {}) => basics({ taps, outside: !inside && { title, hash, keep: ['c', 'game', 'demo'], card: 'var(--card,#3B1D7A)' }, newest: !inside && { version: VERSION, every: 15e3, stuck, ready } });
