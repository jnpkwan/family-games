// The host's phone can be the remote of the big screen. Any page that's open on the big screen gets what it needs for that, but only once a phone may run the night (the command center, _source/gameshow/desk-wire.js).
// So a page pays nothing for it on any other computer, and a new game has it by itself.
const PHONE = /\/(phone|desk|edit)(\.html)?$|\/gameshow\/(index\.html)?$/;
/** root = where the site begins, as seen from this page. */
export function letRemoteIn(root = '../') {
  let here = true; try { here = window.top === window; } catch { here = false; } if (!here || PHONE.test(location.pathname) || /[?&]watch=/.test(location.search)) return;
  const demo = /[?&]demo\b/.test(location.search), SLOT = `gameshow-desk${demo ? '-demo' : ''}`; let got = false;
  const look = () => { if (got) return; try { const o = JSON.parse(localStorage.getItem(SLOT) || '{}'); if (!Array.isArray(o.on) || !o.on.length || (!demo && o.c !== localStorage.getItem('gameshow-room'))) return; } catch { return; }
    got = true; calm(demo ? 0 : 300); };
  // The game's own line to the room goes first. Two that start at the same moment make Firebase think the quick way is shut, and then the room opens slowly. While it's connecting it leaves this note.
  const calm = (ms, n = 0) => { if (!ms) return load(); setTimeout(() => { let busy = false; try { busy = localStorage.getItem('firebase:previous_websocket_failure') === 'true'; } catch { /* private mode */ } if (busy && n < 25) calm(150, n + 1); else load(); }, ms); };
  const load = () => { const s = document.createElement('script'); s.src = new URL(`${root}remote/screen.js?t=${Math.floor(Date.now() / 6e5)}`, location.href).href; s.onerror = () => { s.remove(); setTimeout(() => { got = false; look(); }, 5000); }; document.head.append(s); };
  look(); addEventListener('seats', look); addEventListener('storage', (e) => { if (e.key === SLOT) look(); });
}
