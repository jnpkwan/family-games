// A tick in the hand with every tap. Safari on an iPhone doesn't let a page buzz, but a switch that's really tapped ticks by itself. So there's a switch nobody sees on top of the page that's tapped,
// as big as that page. It ticks when the thumb comes up. Everything else goes on underneath as before: the page still hears pointerdown and pointerup, and buttons above it (z-index) stay buttons.
// So every button on the page comes up above it by itself. Without that an iPhone never hears a tap on one of them, and no other phone shows that it's broken (checked with a pretend iPhone: 'switch' there, vibrate gone).
// A page that stops touchstart with preventDefault() gets no tick. Phones that can buzz don't need it.
const CSS = '.ticks button:not(.ptback){position:relative;z-index:2}';
const CAN = () => typeof HTMLInputElement !== 'undefined' && 'switch' in HTMLInputElement.prototype && !navigator.vibrate;
/** pad = the page people tap, with a position of its own. */
export function makeTick(pad) {
  if (!CAN()) return; const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; l.setAttribute('aria-hidden', 'true');
  l.style.cssText = 'position:absolute!important;inset:0;z-index:1;pointer-events:auto!important;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:none'; i.style.cssText = 'position:absolute;left:0;top:0;opacity:0;pointer-events:none'; l.append(i); pad.append(l); const css = document.createElement('style'); css.textContent = CSS; document.head.append(css); pad.classList.add('ticks');
}
