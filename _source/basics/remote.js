// The host's phone can be the remote of the big screen. Any page that's open on the big screen gets what it needs for that, but only once a phone may run the night (the command center, _source/gameshow/desk-wire.js).
// So a page pays nothing for it on any other computer, and a new game has it by itself.
const PHONE = /\/(phone|desk|edit)(\.html)?$|\/gameshow\/(index\.html)?$/;
/** root = where the site begins, as seen from this page. */
export function letRemoteIn(root = '../') {
  let here = true; try { here = window.top === window; } catch { here = false; } if (!here || PHONE.test(location.pathname) || /[?&]watch=/.test(location.search)) return;
  const demo = /[?&]demo\b/.test(location.search), SLOT = `gameshow-desk${demo ? '-demo' : ''}`; let got = false;
  const look = () => { if (got) return; try { const o = JSON.parse(localStorage.getItem(SLOT) || '{}'); if (!Array.isArray(o.on) || !o.on.length || (!demo && o.c !== localStorage.getItem('gameshow-room'))) return; } catch { return; }
    got = true; const s = document.createElement('script'); s.src = new URL(`${root}remote/screen.js?t=${Math.floor(Date.now() / 6e5)}`, location.href).href; s.onerror = () => { s.remove(); setTimeout(() => { got = false; look(); }, 5000); }; document.head.append(s); };
  look(); addEventListener('seats', look); addEventListener('storage', (e) => { if (e.key === SLOT) look(); });
}
