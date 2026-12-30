// Keeps every open page on the newest version. Asks the site which version is current, and reloads if this page is older.
/* global BUILD */
export const VERSION = BUILD;
const page = new URL('.', location.href).href, KEY = 'gameshow-reload';
let latest = VERSION, box = null;
const tries = (v, n) => { try { if (n === undefined) { const o = JSON.parse(sessionStorage.getItem(KEY) || '{}'); return o.v === v ? o.n : 0; } sessionStorage.setItem(KEY, JSON.stringify({ v, n })); } catch { /* private mode */ } return 9; };
const reload = () => { const u = new URL(location.href); u.searchParams.set('v', latest); u.searchParams.set('r', Date.now().toString(36)); location.replace(u); };
// The browser may still have yesterday's page while the script is new already. They only fit together, so then the page comes in again.
{ const src = document.currentScript && document.currentScript.src, v = src && new URL(src).searchParams.get('v'); if (v && v !== VERSION && tries(VERSION) < 2) { tries(VERSION, tries(VERSION) + 1); reload(); } }
// busy() = don't pull the page away right now (in the middle of a race).
export function stayFresh(busy) {
  const act = () => {
    if (latest === VERSION) { if (box) { box.remove(); box = null; } return; }
    if (busy()) return;
    const n = tries(latest);
    if (n < 3) { tries(latest, n + 1); reload(); return; }
    // Reloading didn't help (a stubborn cache): stop the game on this page and say so.
    if (!box) { box = document.createElement('div'); box.className = 'stale'; box.innerHTML = '<div><h1>This page is out of date</h1><p>Tap to get the new version.</p><button type="button">Refresh</button></div>'; box.querySelector('button').onclick = reload; document.body.appendChild(box); }
  };
  const ask = async () => {
    try { const r = await fetch(`${page}version.json?x=${Date.now()}`, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.v) latest = j.v; } } catch { /* offline: ask again later */ }
    act();
  };
  ask(); setInterval(ask, 15000); setInterval(act, 2000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ask(); });
  addEventListener('pageshow', (e) => { if (e.persisted) ask(); });
}
// No accidental zooming: it pushes things off the edge of the screen.
export function noZoom() {
  ['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}
