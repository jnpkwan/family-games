// Where to draw somebody's pointer right now. Over the straight line a new place comes 60 times a second, and only a hole in the Wi-Fi has to be filled. Through the database it's ten times a second,
// and a pointer that jumps from one place to the next feels slow. So in between it goes on the way it was going, and then bends to where the phone says it is. Only for the picture: what counts in the
// game is the place the phone said. No page in here, so the tests can feed it a bad connection.
const ON = { straight: 50, relay: 130 }, SOFT = { straight: 0, relay: 45 }, FRESH = 20, OFF = 400; // ms: how long it goes on by itself, how softly it bends, how long a place is new, and after how long a phone starts over
export function makeGlide() {
  let x = 0, y = 0, vx = 0, vy = 0, at = -1e9, was = -1e9, ox = 0, oy = 0, kind = 'straight';
  return {
    /** L = the readings of one message, oldest first, as places on the screen: [{ x, y, t }]. now = when it came. */
    hear(L, now, straight) {
      const b = L[L.length - 1]; if (!b) return; kind = straight ? 'straight' : 'relay'; const a = L.find((s) => b.t - s.t <= 90 && b.t - s.t >= 24);
      if (a) { const k = (b.t - a.t); vx = (b.x - a.x) / k; vy = (b.y - a.y) / k; } else if (b.x !== x || b.y !== y || now - at > FRESH) vx = vy = 0; x = b.x; y = b.y; if (now - at > OFF) { ox = x; oy = y; } at = now;
    },
    /** The place to draw. */
    at(now) {
      const late = Math.max(0, now - at - FRESH), on = ON[kind], k = on * (1 - Math.exp(-late / on)), tx = x + vx * k, ty = y + vy * k, soft = SOFT[kind], m = soft && now > was ? 1 - Math.exp(-(now - was) / soft) : 1; was = now; ox += (tx - ox) * m; oy += (ty - oy) * m; return [ox, oy];
    }
  };
}
