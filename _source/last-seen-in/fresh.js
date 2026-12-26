// A browser may keep an old copy of a page after a release, and an old player page does not understand a new game. So each page knows its own
// version (put in by the build), asks the site which one is current, and gets the new one by itself. ready() says if now is a good moment.
export const VERSION = 'BUILD-VERSION';
const KEY = 'last-seen-in-reload', here = () => { const u = new URL(location.href); u.searchParams.delete('v'); u.hash = ''; return u; };
if (/^http/.test(location.protocol) && new URL(location.href).searchParams.has('v')) try { history.replaceState(null, '', here()); } catch { /* a longer address does no harm */ }
/** The same page of the same release, whatever this browser has kept. */
export const pinned = url => { const u = new URL(url); u.searchParams.set('v', VERSION); return u.href; };
let newest = VERSION, going = false, told = false, look = () => {};
/** Someone else in the game runs another version. Then it is worth asking right away. */
export const heardVersion = v => { if (v && v !== VERSION && v !== heardVersion.v) { heardVersion.v = v; look(); } };
/** Is there a newer page than this one? */
export const isOld = () => newest !== VERSION;
export function keepFresh(ready, stuck) {
  const tries = n => { try { if (n) sessionStorage.setItem(KEY, JSON.stringify([newest, n])); const [v, had] = JSON.parse(sessionStorage.getItem(KEY) || '[]'); return v === newest ? had : 0; } catch { return 9; } };
  const act = async () => {
    if (!isOld() || going || !ready()) return;
    const n = tries();
    if (n > 2) { if (!told) { told = true; stuck(); } return; }
    going = true; tries(n + 1);
    // Replace the kept copy as well, so the plain address opens the new page next time.
    await Promise.race([fetch(here().href, { cache: 'reload' }).then(r => r.text()).catch(() => {}), new Promise(yes => { setTimeout(yes, 4000); })]);
    if (!ready()) { going = false; return; }
    const u = here(); u.searchParams.set('v', `${newest}-${Date.now().toString(36)}`); location.replace(u.href);
  };
  look = async () => {
    try { const r = await fetch(new URL(`version.json?x=${Date.now()}`, location.href).href, { cache: 'no-store' }); if (r.ok) newest = (await r.json()).v || newest; } catch { /* no connection, or a saved file: ask again later */ }
    act();
  };
  look(); setInterval(() => { if (!document.hidden) look(); }, 60e3); setInterval(act, 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
  addEventListener('pageshow', e => { if (e.persisted) look(); });
}
