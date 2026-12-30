// A kitchen as a phone sees it when there's no big screen. The leader's phone runs the real one and sends all of it, fifteen times a second (simmer-wire.js).
// Everybody glides from one word to the next, a tenth of a second behind. Your own cook doesn't wait: it moves the moment your thumb does, by the same rules,
// and is nudged to where the leader says it is.
import { performance } from './pause.js';
import { layout, walk } from './simmer-sim.js';
import { sizeFor } from './simmer-rules.js';
import { unpack, stampOf, glue } from './simmer-wire.js';
const lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2, turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function makeMirror({ r, z, at, me, speed }) {
  const M = layout(r.k, sizeFor(z), r.m), stamp = stampOf(at), open = new Set(M.floor.map(([x, y]) => `${x},${y}`)), snaps = [], events = []; let now = 0, off = null, gap = .066, heard = 0, seen = 0, theirs = 0, my = null, past = [], lag = .06, still = true;
  function hear(text) {
    const [s, t, ...rest] = String(text).split('~'); if (s !== stamp) return; const n = unpack(rest.join('~'), M.S.length); let end = snaps[snaps.length - 1]; if (!n) return; const cut = performance.now() - heard > 1500; heard = performance.now(); theirs = +t || 0;
    // The leader was away, or its page was reloaded and the round goes on from a moment ago: start listening afresh (its events are numbered from one again).
    if (end && (cut || n.t < end.t - .5)) { snaps.length = 0; past = []; off = null; seen = 0; end = null; }
    n.ev.forEach((e) => { if (e.no > seen) { seen = e.no; events.push(e); } }); if (end && n.t <= end.t) return;
    const o = n.t - now; if (off === null || Math.abs(o - off) > .6) off = o; else off += (o - off) * .08; if (end && n.t - end.t < 2) gap = gap * .85 + (n.t - end.t) * .15; snaps.push(n); if (snaps.length > 12) snaps.shift(); const p = n.P.find((q) => q.id === me); if (p) correct(p, still);
  }
  // While you stand still a small difference stays: nothing should move that you didn't move.
  // Where was I when the leader last heard from me? The difference is worked in a little at a time, so it never shows.
  function correct(p, still) {
    if (!my || p.down) { my = { x: p.x, y: p.y, vx: 0, vy: 0, dir: my ? my.dir : p.dir }; past = []; return; }
    let q = past[0]; for (const h of past) if (h.t <= now - lag) q = h; else break; if (!q) return; const ex = p.x - q.x, ey = p.y - q.y, d = Math.hypot(ex, ey); if (still && d < .3) return; const k = d > 1.4 ? 1 : d > .5 ? .35 : .12; my.x += ex * k; my.y += ey * k; past.forEach((h) => { h.x += ex * k; h.y += ey * k; });
  }
  // The kitchen as it looks right now. pad = this phone's stick. rtt = there and back, in milliseconds.
  function step(dt, pad, on, rtt) {
    now += dt; still = !(pad.m > .12) && !!my && Math.hypot(my.vx, my.vy) < .1; lag = clamp((rtt || 260) / 1000 + .04, .04, .6); if (!snaps.length) return null; const t = now + off - clamp(gap * 1.5 + .02, .08, .7); let i = snaps.length - 1; while (i > 0 && snaps[i].t > t) i--;
    const a = snaps[i], b = snaps[i + 1] || a, k = b === a ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1), n = snaps[snaps.length - 1], mix = (f) => lerp(a[f], b[f], k), glide = (L, Q) => L.map((f, j) => { const g = Q[j]; return g && g[0] === f[0] && Math.hypot(g[1] - f[1], g[2] - f[2]) < 2 ? [f[0], lerp(f[1], g[1], k), lerp(f[2], g[2], k), f[3]] : f; });
    const s = Object.assign({}, n, { gx: mix('gx'), gy: mix('gy'), sway: mix('sway'), ride: a.ride && b.ride && a.ride[2] === b.ride[2] ? [lerp(a.ride[0], b.ride[0], k), b.ride[1], b.ride[2]] : b.ride, cat: a.cat && b.cat ? [lerp(a.cat[0], b.cat[0], k), lerp(a.cat[1], b.cat[1], k), b.cat[2], b.cat[3]] : b.cat, floor: glide(a.floor, b.floor), air: glide(a.air, b.air) });
    s.P = n.P.map((p) => { const u = a.P.find((q) => q.id === p.id) || p, v = b.P.find((q) => q.id === p.id) || u, far = Math.hypot(u.x - v.x, u.y - v.y) > 2; return Object.assign({}, p, { x: far ? v.x : lerp(u.x, v.x, k), y: far ? v.y : lerp(u.y, v.y, k), dir: u.dir + turnTo(u.dir, v.dir) * k }); });
    const mine = s.P.find((p) => p.id === me), real = n.P.find((p) => p.id === me);
    if (mine && my) {
      if (on && !real.down) {
        const at = M.S.filter((q) => q.t).map((q) => [q.x + (q.moves ? n.gx : 0), q.y + (q.moves ? n.gy : 0)]), shut = new Set(at.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`)), free = (x, y) => open.has(`${x},${y}`) && !shut.has(`${x},${y}`);
        for (let left = Math.min(dt, .1); left > 0; left -= 1 / 60) walk(my, pad, Math.min(left, 1 / 60), { M, at, free, slick: n.trouble === 'slick', dizzy: n.trouble === 'dizzy', sway: n.sway, speed }); past.push({ t: now, x: my.x, y: my.y }); if (past.length > 90) past.shift();
      }
      mine.x = my.x; mine.y = my.y; mine.dir = my.dir; s.ring = real.aim;
    }
    return s;
  }
  return { M, hear, step, pieces: (v) => { const t = glue(v); if (t) hear(t); }, take: () => events.splice(0), get theirs() { return theirs; }, get quiet() { return performance.now() - heard; }, get heard() { return heard > 0; } };
}
