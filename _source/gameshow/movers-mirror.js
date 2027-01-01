// A house as a phone sees it when there's no big screen. The leader's phone runs the real one and sends all of it, fifteen times a second (movers-wire.js).
// Everybody glides from one word to the next, a tenth of a second behind. Your own mover doesn't wait: it moves the moment your thumb does, by the same rules,
// and is nudged to where the leader says it is. Pulling something big together happens at the leader's, because it takes everybody's hands to know where it goes.
import { performance } from './pause.js';
import { layout, makeGround, walk, weather, squeeze, LOOSE, HELD, AIR, R, BOOST } from './movers-sim.js';
import { sizeFor, stock, STUFF, HOUSES, surprises, agree } from './movers-rules.js';
import { unpack, stampOf, glue } from './movers-wire.js';
const lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2, turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function makeMirror({ r, z, at, me, T }) {
  const size = sizeFor(z), M = layout(r.h, size), G = makeGround(M), kinds = stock({ h: r.h, size, seed: r.s, n: z, T, x: r.x }).map((s) => s.k), IT = kinds.map((k) => STUFF[k]), X = surprises(r.x), light = !!HOUSES[r.h].light, stamp = stampOf(at), snaps = [], events = []; let now = 0, off = null, gap = .066, heard = 0, seen = 0, theirs = 0, my = null, free = false, past = [], lag = .06, still = true, back = 0;
  function hear(text) {
    const [s, t, ...rest] = String(text).split('~'); if (s !== stamp) return; const n = unpack(rest.join('~')), end = snaps[snaps.length - 1]; if (!n || n.I.length !== kinds.length) return; n.total -= M.carts.length; /* a stretcher never goes in the truck */ heard = performance.now(); theirs = +t || 0;
    if (end && n.t < end.t - .5) { if (++back < 3) return; /* one old word that came late */ snaps.length = 0; off = null; seen = 0; my = null; free = false; past = []; } else back = 0; // the leader's page was reloaded, and the round goes on from a moment ago
    n.ev.forEach((e) => { if (e.no > seen) { seen = e.no; events.push(e); } }); if (snaps.length && n.t <= end.t) return;
    const o = n.t - now; if (off === null || Math.abs(o - off) > .6) off = o; else off += (o - off) * .08; if (snaps.length && n.t - end.t < 2) gap = gap * .85 + (n.t - end.t) * .15; snaps.push(n); if (snaps.length > 12) snaps.shift(); const p = n.P.find((q) => q.id === me); if (p && my && free) correct(p);
  }
  // Where was I when the leader last heard from me? The difference is worked in a little at a time, so it never shows. While you stand still a small one stays: nothing should move that you didn't move.
  function correct(p) {
    if (p.down || p.big) return; let q = past[0]; for (const h of past) if (h.t <= now - lag) q = h; else break; if (!q) return; const ex = p.x - q.x, ey = p.y - q.y, d = Math.hypot(ex, ey); if (still && d < .3) return; const k = d > 1.4 ? 1 : d > .5 ? .35 : .12; my.x += ex * k; my.y += ey * k; past.forEach((h) => { h.x += ex * k; h.y += ey * k; });
  }
  // The house as it looks right now. pad = this phone's stick. rtt = there and back, in milliseconds.
  function step(dt, pad, on, rtt) {
    now += dt; still = !(pad.m > .12); lag = clamp((rtt || 260) / 1000 + .04, .04, .6); if (!snaps.length) return null; const t = now + off - clamp(gap * 1.5 + .02, .08, .7); let i = snaps.length - 1; while (i > 0 && snaps[i].t > t) i--;
    const a = snaps[i], b = snaps[i + 1] || a, k = b === a ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1), n = snaps[snaps.length - 1], mix = (f) => lerp(a[f], b[f], k);
    const s = Object.assign({}, n, { t: mix('t'), tx: mix('tx'), push: mix('push'), ride: a.ride && b.ride && a.ride[2] === b.ride[2] ? [lerp(a.ride[0], b.ride[0], k), b.ride[1], b.ride[2]] : b.ride, ghosts: b.ghosts.map((g, j) => { const h = a.ghosts[j] || g; return [lerp(h[0], g[0], k), lerp(h[1], g[1], k), g[2], g[3]]; }) });
    s.I = b.I.map((v, j) => { const u = a.I[j]; if (v.st > AIR && v.st !== 5 || u.st > AIR && u.st !== 5 || Math.hypot(u.x - v.x, u.y - v.y) > 2.5) return v; return Object.assign({}, v, { x: lerp(u.x, v.x, k), y: lerp(u.y, v.y, k), z: lerp(u.z, v.z, k), a: u.a + turnTo(u.a, v.a) * k }); });
    s.P = b.P.map((p) => { const u = a.P.find((q) => q.id === p.id) || p, far = Math.hypot(u.x - p.x, u.y - p.y) > 2; return Object.assign({}, p, { x: far ? p.x : lerp(u.x, p.x, k), y: far ? p.y : lerp(u.y, p.y, k), dir: u.dir + turnTo(u.dir, p.dir) * k }); });
    const mine = s.P.find((p) => p.id === me), real = n.P.find((p) => p.id === me); if (!mine || !real) return s;
    // What the button does is always the latest there is.
    Object.assign(mine, { verb: real.verb, aim: real.aim, tip: real.tip, toss: real.toss });
    free = !real.big && !real.down; if (!free || !my) { my = { x: mine.x, y: mine.y, vx: 0, vy: 0, dir: mine.dir }; past = []; if (!free) return s; }
    if (on) {
      const small = real.held >= 0, aims = small && pad.on, c = aims ? { a: pad.a, m: 0 } : pad; G.set(n.tx, !!n.a, !!n.b); agree(X, n.x); weather(G, n.t + (performance.now() - heard) / 1000, X);
      for (let left = Math.min(dt, .1); left > 1e-4; left -= 1 / 60) {
        const d = Math.min(left, 1 / 60); walk(my, c, d, { G, speed: T.speed * (small ? .9 : 1) * (n.boost ? BOOST : 1), push: n.push, float: real.giant === 3 }); if (aims && pad.m > .12) my.dir += turnTo(my.dir, pad.a) * Math.min(1, d * 14);
        const give = squeeze(my, c.m, d); if (real.giant !== 3) n.I.forEach((it, j) => { const S = IT[j]; if (S.w < 2 || light || it.small || it.z || (it.st !== LOOSE && it.st !== HELD) || Math.abs(it.x - my.x) > 1.6 || Math.abs(it.y - my.y) > 1.6) return; const ux = Math.cos(it.a) * S.long / 2, uy = Math.sin(it.a) * S.long / 2, l = ux * ux + uy * uy, u = l ? clamp(((my.x - it.x) * ux + (my.y - it.y) * uy) / l, -1, 1) : 0, dx = my.x - it.x - ux * u, dy = my.y - it.y - uy * u, e = Math.hypot(dx, dy) || .01, o = S.r * .9 + R - e; if (o > 0) { const q = o * Math.min(1, d * (it.st === HELD ? 5 : 9)) / e * give; my.x += dx * q; my.y += dy * q; G.shove(my, R); } });
      } past.push({ t: now, x: my.x, y: my.y }); if (past.length > 90) past.shift();
    }
    mine.x = my.x; mine.y = my.y; mine.dir = my.dir; return s;
  }
  return { M, kinds, hear, step, pieces: (v) => { const t = glue(v); if (t) hear(t); }, take: () => events.splice(0), get theirs() { return theirs; }, get quiet() { return performance.now() - heard; }, get heard() { return heard > 0; } };
}
