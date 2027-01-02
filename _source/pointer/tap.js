// Where somebody aimed when they tapped. A thumb that lands on a phone tips it, and the glass only says so once the phone has already moved. So the tap counts for where the phone pointed
// just before, and for somebody who was following something, for where that movement would have brought them. No page in here, so the tests can feed it made-up hands.
export const BEFORE = 75, HOLD = 140; // milliseconds: how long before the tap, and how long the pointer then stays put on the big screen
const REACH = 110, MOVING = 14, FAR = 4; // the movement is measured over this long; slower than this (degrees a second) is a hand that holds still; never further ahead than this many degrees
const last = (L, t) => { for (let i = L.length - 1; i >= 0; i--) if (L[i].t <= t) return L[i]; return null; };
/** L = [{ x, y, t }], oldest first. t = when the glass was touched. */
export function aimedAt(L, t, back = BEFORE) {
  const end = L[L.length - 1]; if (!end) return null; const a = last(L, t - back) || L[0], b = last(L, a.t - REACH); if (!b || a.t - b.t > REACH * 2) return { x: a.x, y: a.y };
  const s = (a.t - b.t) / 1000, vx = (a.x - b.x) / s, vy = (a.y - b.y) / s, v = Math.hypot(vx, vy); if (v < MOVING) return { x: a.x, y: a.y };
  const k = Math.min(back / 1000, FAR / v); return { x: a.x + vx * k, y: a.y + vy * k };
}
