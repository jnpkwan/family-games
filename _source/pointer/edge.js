// A pointer that's off the big screen waits at its edge, where everybody can see it, with an arrow to where its phone points. So nobody loses theirs, and it's back the moment the phone is.
// Only for the picture: what counts in the game is the place the phone said. No page in here, so the tests can use it.
const FAR = .012; // how far outside it has to be for the arrow, in screen heights
/** x, y = where it points, in screen heights from the top left. w = how wide the screen is. side, top, bottom = how much room to leave there, so it never hides under a bar. Gives { x, y, off, a }: where to draw it, and which way it went. */
export function edge(x, y, { w, side = .035, top = .035, bottom = .035 }) {
  const X = Math.max(side, Math.min(w - side, x)), Y = Math.max(top, Math.min(1 - bottom, y)); return { x: X, y: Y, off: Math.hypot(x - X, y - Y) > FAR, a: Math.atan2(y - Y, x - X) };
}
/** The arrow beside it. X, Y = where the pointer is drawn and r = how big, in pixels of the canvas. */
export function arrow(c, X, Y, a, r, color) {
  c.save(); c.translate(X, Y); c.rotate(a); c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * 2.5, -r * .95); c.lineTo(r * 3.7, 0); c.lineTo(r * 2.5, r * .95);
  for (const [s, w] of [['rgba(21,19,28,.45)', 1.35], ['#fff', 1.05], [color, .55]]) { c.strokeStyle = s; c.lineWidth = r * w; c.stroke(); } c.restore();
}
