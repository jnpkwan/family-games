// Full screen, for whatever page is on the projector. One button for all of them: any element with data-full is it, and this file does the rest (README, "Full screen").
// data-full        = a small picture, arrows out or arrows in
// data-full="text" = the words, "Full screen" or "Exit full screen"
// A browser drops out of full screen every time another page opens, and only goes back for a real click or key. So the tab remembers that somebody wanted it, and the first click on the next page brings it back, whatever that click was for.
const PHONE = /\/(phone|desk|edit)(\.html)?$|\/gameshow\/(index\.html)?$/, WANT = 'full-screen';
const art = (d) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='${d}'/%3E%3C/svg%3E")`;
const OUT = art('M14.500 4H20v5.500M20 4l-6.500 6.500M9.500 20H4v-5.500M4 20l6.500-6.500'), IN = art('M19.500 10H14V4.500M14 10l6.500-6.500M4.500 14H10v5.500M10 14l-6.500 6.500');
// A phone in the hand has no use for it, and an iPhone can't do it at all.
const LOOK = `[data-full]::before{content:"";display:block;width:1.45em;height:1.45em;margin:auto;background:currentColor;-webkit-mask:${OUT} center/contain no-repeat;mask:${OUT} center/contain no-repeat}[data-fills=on] [data-full]::before{-webkit-mask-image:${IN};mask-image:${IN}}[data-full=text]::before{display:none}[data-full=text]::after{content:"Full screen"}[data-fills=on] [data-full=text]::after{content:"Exit full screen"}[data-fills=no] [data-full]{display:none!important}@media (hover:none) and (max-width:1000px){[data-full]{display:none!important}}`;

/** key: false = this page uses the F key for something else. */
export function fullScreen({ key = true } = {}) {
  if (PHONE.test(location.pathname)) return;
  // A page inside the big screen's page (Tempo and Shade open that way) makes the whole of it bigger, not just itself.
  let D = document; try { D = window.top.document; } catch { /* inside somebody else's page */ } const mine = D === document;
  const E = D.documentElement, ask = E.requestFullscreen || E.webkitRequestFullscreen, leave = D.exitFullscreen || D.webkitExitFullscreen, is = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  const want = (v) => { try { if (v === undefined) return sessionStorage.getItem(WANT) === '1'; if (v) sessionStorage.setItem(WANT, '1'); else sessionStorage.removeItem(WANT); } catch { /* it just isn't remembered */ } return false; };
  const look = document.createElement('style'); look.textContent = LOOK; document.head.append(look);
  const paint = () => { document.documentElement.dataset.fills = !ask || !leave ? 'no' : is() ? 'on' : 'off'; }; paint(); if (!ask || !leave) return;
  const go = (on) => { try { const p = on ? ask.call(E) : leave.call(D); if (p && p.catch) p.catch(() => {}); } catch { /* not now */ } }, turn = () => { const on = !is(); want(on); go(on); };
  const back = (e) => { if (want() && !is() && !(e.target.closest && e.target.closest('a[href],[data-home],[data-leaves]'))) go(true); }; // not for a click that opens another page: it would be gone again in a second
  // isTrusted = a real hand. The host's phone presses things too, but a browser doesn't go full screen for that.
  addEventListener('click', (e) => { if (!e.isTrusted) return; const b = e.target.closest && e.target.closest('[data-full]'); if (!b) return back(e); turn(); if (e.detail) b.blur(); }, true); // without the focus, the space bar goes on with the game instead of pressing this again
  const shown = () => [document, D].flatMap((d) => [...d.querySelectorAll('[data-full]')]).some((b) => b.getClientRects().length && !b.closest('[inert]'));
  addEventListener('keydown', (e) => {
    if (!e.isTrusted || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(Escape|Tab|Shift|CapsLock|Meta|Control|Alt)$/.test(e.key) || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) return;
    if (key && /^f$/i.test(e.key) && shown()) turn(); else back(e);
  }, true);
  // Out of full screen on a page that stays open: somebody pressed Esc, so they've had enough of it. When another page is on its way, it's only the browser.
  let going = -1e9; if (mine) { ['beforeunload', 'pagehide'].forEach((n) => addEventListener(n, () => { going = Date.now(); })); addEventListener('pageshow', () => { going = -1e9; paint(); }); }
  const changed = () => { paint(); if (mine && !is()) setTimeout(() => { if (!is() && Date.now() - going > 5000) want(false); }, 700); }, ON = ['fullscreenchange', 'webkitfullscreenchange'];
  ON.forEach((n) => D.addEventListener(n, changed)); if (!mine) addEventListener('pagehide', () => ON.forEach((n) => D.removeEventListener(n, changed))); // a page inside doesn't stay behind when it's taken away
}
