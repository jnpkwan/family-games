// No accidental zooming: it pushes things off the edge of the screen.
export function noZoom() {
  // An iPhone also zooms in by itself when it's turned sideways and back, and then stays like that. So the page says that it's never bigger than it is, and if it got bigger anyway, saying that again puts it back.
  const m = document.querySelector('meta[name=viewport]'), V = window.visualViewport, whole = m && window.top === window;
  if (whole) {
    const was = m.content.replace(/,?\s*(minimum|maximum)-scale=[\d.]+/g, ''), say = (least) => { m.content = `${was}, ${least ? 'minimum-scale=1, ' : ''}maximum-scale=1`; }; say(false); let t = 0, n = 0;
    const look = () => { t = 0; if (!V || V.scale < 1.01) { if (n) say(false); n = 0; return; } if (n >= 6) { n = 0; return; } say(n++ % 2 === 0); t = setTimeout(look, 300); }, soon = () => { if (!t) t = setTimeout(look, 250); };
    if (V) V.addEventListener('resize', soon); ['orientationchange', 'resize', 'pageshow'].forEach((e) => addEventListener(e, soon)); soon();
  }
  ['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}
