// The page on a phone: how tall it really is, and that it stays where it is.

/** How tall the screen is, as the stylesheets see it (100dvh). innerHeight isn't the same: an iPhone makes it smaller while somebody pulls the page down, and nothing on the page gets smaller with it.
    So whatever measures if a page fits asks here. With innerHeight, every pull looked like a page that's far too tall, and its words shrank. */
let rod = null;
export function screenTall() {
  if (!rod || !rod.isConnected) { rod = document.createElement('i'); rod.setAttribute('aria-hidden', 'true'); rod.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100dvh;visibility:hidden;pointer-events:none'; document.documentElement.append(rod); }
  return rod.getBoundingClientRect().height || innerHeight;
}

/** Pulling the page down doesn't move it and doesn't reload it: in a game that only happens by accident, and a reload loses what somebody is typing. Lists still scroll. The browser's own reload button works as ever.
    It has to be on <html>: Safari doesn't look at it anywhere else. */
export function holdStill() { document.documentElement.style.setProperty('overscroll-behavior-y', 'none'); }
