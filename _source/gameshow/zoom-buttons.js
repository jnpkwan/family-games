// + and − for whoever doesn't pinch: one tap goes a good step closer or back. Echo and Seek both use them, next to the fingers (fingers.js), never instead of them.
// They hide nothing: by(times) does the zooming, ends() says [as far out as it goes, as close as it goes], so a button that can't do anything looks like it.
export const STEP = 1.6;
export const minus = '<button type="button" class="zoomb" data-zoom="-1" aria-label="Zoom out">−</button>', plus = '<button type="button" class="zoomb" data-zoom="1" aria-label="Zoom in">+</button>';
export function zoomers(box, by, ends) {
  const L = [...box.querySelectorAll('[data-zoom]')], look = () => { const E = ends(); L.forEach((b) => { const off = E[+b.dataset.zoom > 0 ? 1 : 0]; if (b.disabled !== off) b.disabled = off; }); };
  L.forEach((b) => { b.onclick = (e) => { e.preventDefault(); by(+b.dataset.zoom > 0 ? STEP : 1 / STEP); look(); }; }); look(); return look; // call it again after a pinch
}
