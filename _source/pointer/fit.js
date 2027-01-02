// How wide the big screen is for one person, worked out from where their phone pointed at a few known spots. No page in here, so the tests can feed it made-up people.
// Two corners say how wide it is, and a third spot, the middle, is the check: does the phone land there? Only then are all three put together.
// One number for both directions, because a screen is as much wider than tall for everybody. That measured better than one for each, and better than working out where somebody sits
// (test.mjs has people on all kinds of seats, with all kinds of hands).
// A place on the big screen is measured from its middle, and HALF is the way from there to its left or right edge. So it's the same place on every screen, also down, whatever its shape.
export const HALF = 20;
export const SPOTS = [{ x: -16.8, y: -8 }, { x: 16.8, y: 8 }, { x: 0, y: 0 }]; // 1 top left, 2 bottom right, 3 the middle
export const WIDE = { least: 7, most: 42, usual: HALF }; // degrees from the middle of the screen to its side: the back of a hall, and right in front of it
const NEAR = 5, SHARE = 11; // the check is passed within this many degrees, and within this much of the screen (HALF is half of it)
const turn = (a) => ((a + 540) % 360 + 360) % 360 - 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** L = [{ yaw, pitch, x, y }]: where the phone pointed (left and up are positive) and the spot it was meant for. Gives { mid: { yaw, pitch }, wide }, wide in degrees, before any limit. */
export function fit(L) {
  const n = L.length, y0 = L[0].yaw, A = L.map((p) => -turn(p.yaw - y0)), B = L.map((p) => -p.pitch), mean = (v) => v.reduce((s, q) => s + q, 0) / n, a = mean(A), b = mean(B), x = mean(L.map((p) => p.x)), y = mean(L.map((p) => p.y));
  let up = 0, down = 0; L.forEach((p, i) => { up += (A[i] - a) * (p.x - x) + (B[i] - b) * (p.y - y); down += (p.x - x) ** 2 + (p.y - y) ** 2; }); const k = up / down; // degrees for each step on the screen
  return { mid: { yaw: turn(y0 - (a - k * x)), pitch: -(b - k * y) }, wide: k * HALF };
}
/** Where a phone that points this way lands on the big screen. */
export const lands = (f, p) => ({ x: -turn(p.yaw - f.mid.yaw) / f.wide * HALF, y: (f.mid.pitch - p.pitch) / f.wide * HALF });

/** The two corners. '' = fine, 'same' = they were nearly the same spot, 'swap' = the other way round. */
export function corners(p, q) { const across = -turn(q.yaw - p.yaw); return across < -6 ? 'swap' : across < WIDE.least || across > 110 ? 'same' : ''; }
/** All three. ok = the middle landed where the corners said it would. miss = how far beside it, in degrees, and at = where it landed. */
export function check(p, q, m) {
  const two = fit([{ ...p, ...SPOTS[0] }, { ...q, ...SPOTS[1] }]), at = lands(two, m), far = Math.hypot(at.x, at.y), miss = far / HALF * two.wide, all = fit([{ ...p, ...SPOTS[0] }, { ...q, ...SPOTS[1] }, { ...m, ...SPOTS[2] }]);
  return { ok: two.wide > 0 && miss <= NEAR && far <= SHARE, miss, at, wide: clamp(all.wide, WIDE.least, WIDE.most), mid: all.mid };
}
