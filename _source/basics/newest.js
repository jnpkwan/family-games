// Keeps every open page on the newest version. A page knows its own version (put in by the build), asks version.json next to it which one is current, and gets the new one by itself at a quiet moment.
// A browser may also keep an old copy of a page for a while after a release. That one is replaced too.
const MARK = 'family-games-reload', web = /^http/.test(location.protocol);
// The address without the mark a reload leaves in it.
const plain = () => { const u = new URL(location.href); u.searchParams.delete('v'); return u; };
/** This page has just replaced an older one by itself, so it counts as a reload. */
export const swapped = new URL(location.href).searchParams.has('v');
if (web && swapped) try { history.replaceState(history.state, '', plain()); } catch { /* a longer address does no harm */ }

// How often this tab has reloaded for a version, so a stubborn cache can't keep it reloading forever.
export const tries = (v, n) => { try { if (n) sessionStorage.setItem(MARK, JSON.stringify([v, n])); const [w, had] = JSON.parse(sessionStorage.getItem(MARK) || '[]'); return w === v ? had : 0; } catch { return 9; } };
// ready() is asked again, because getting the page can take a moment.
export async function swap(v, ready = () => true) {
  const u = plain(); u.hash = '';
  await Promise.race([fetch(u.href, { cache: 'reload' }).then((r) => r.text()).catch(() => {}), new Promise((yes) => { setTimeout(yes, 4000); })]); // so the plain address opens the new page next time, too
  if (!ready()) return false;
  const to = plain(); to.searchParams.set('v', `${v}-${Date.now().toString(36)}`); location.replace(to.href); return true;
}

// Reloading stops the music until the next tap, and nobody likes a page that jumps while they look at it. So a page that isn't a game waits until nobody has touched it yet, or nobody is looking, or somebody has just come back to it.
const AWAY = 20e3, BACK = 6e3; let touched = false, left = 0, back = -1e9;
const now = () => performance.now(), gone = () => { left = now(); }, here = () => { if (left && now() - left > AWAY) back = now(); left = 0; };
['pointerdown', 'keydown'].forEach((e) => addEventListener(e, () => { touched = true; back = -1e9; }, true));
const quiet = () => {
  const a = document.activeElement; if ((a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || document.querySelector('dialog[open],.outside')) return false;
  return !touched || document.hidden || now() - back < BACK;
};

// Reloading didn't help. Said on top of the page, not instead of it.
function note() {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = 'There’s a newer version. Tap to get it';
  b.style.cssText = 'position:fixed;z-index:98;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:calc(100vw - 32px);min-height:52px;padding:12px 24px;border:0;border-radius:26px;background:#fff;color:#1D1D1F;font:600 18px/1.25 -apple-system,BlinkMacSystemFont,Roboto,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3);cursor:pointer';
  b.style.setProperty('display', 'block', 'important'); b.onclick = () => swap('again'); document.body.append(b); return () => b.remove();
}

/** version = this page's own. ready(quiet) = is this a good moment? quiet() is the answer for a page that isn't a game. stuck() = what to show when reloading doesn't help; it may return a way to take that away again. every = how often to ask. Returns what asks right now. */
export function keepNewest({ version, ready = (calm) => calm(), stuck = note, every = 60e3 }) {
  const fine = () => ready(quiet); let latest = version, going = false, told = false, untell = null;
  const act = async () => {
    if (latest === version) { if (told) { told = false; if (untell) untell(); untell = null; } return; }
    if (going || !fine()) return;
    const n = tries(latest); if (n > 2) { if (!told) { told = true; untell = stuck() || null; } return; }
    going = true; tries(latest, n + 1); if (!await swap(latest, fine)) going = false;
  };
  const ask = async () => {
    if (!web) return;
    try { const r = await fetch(new URL(`version.json?x=${Date.now()}`, location.href).href, { cache: 'no-store' }); if (r.ok) latest = (await r.json()).v || latest; } catch { /* no connection: ask again later */ }
    act();
  };
  ask(); setInterval(ask, every); setInterval(act, 1500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) gone(); else { here(); ask(); } });
  addEventListener('pageshow', (e) => { if (e.persisted) { here(); ask(); } });
  return ask;
}
