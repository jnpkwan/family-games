// An iPhone goes back to the last page when a finger slides in from the edge of the screen. In a picture that's dragged around that happens by accident, so there a touch that
// starts at the left or right edge belongs to the picture. Buttons keep working, and the finger still moves the picture (fingers.js listens to pointers, which this leaves alone).
// Android's own Back gesture can't be stopped by a page.
const EDGE = 32; // pixels
export function noSwipeBack(el) {
  el.addEventListener('touchstart', (e) => { const x = e.touches[0].clientX; if ((x < EDGE || x > innerWidth - EDGE) && e.cancelable && !e.target.closest('button,a,input')) e.preventDefault(); }, { passive: false });
}
