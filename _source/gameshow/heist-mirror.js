// A mansion as a phone sees it. The leader's device runs the real one and sends it fifteen times a second (heist-wire.js).
// Everybody glides from one word to the next, a tenth of a second behind. Your own figure doesn't wait: it moves the moment your thumb does, by the same rules, and is nudged to where the leader says it is.
import { performance } from './pause.js';
import { plan, walk, speedOf, turnTo } from './heist-sim.js';
import { DASH, LOOT } from './heist-rules.js';
import { unpack, stampOf, glue } from './heist-wire.js';
const SIZE = (k) => LOOT[k][1], lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function makeMirror({ map, chaos, at, me }) {
  const B = plan(map, chaos), stamp = stampOf(at), snaps = [], events = []; let now = 0, off = null, gap = .066, heard = 0, seen = 0, my = null, past = [], lag = .06, still = true, dash = 0;
  function hear(text) {
    const s = String(text), i = s.indexOf('~'); if (s.slice(0, i) !== stamp) return; const n = unpack(s.slice(i + 1)); let end = snaps[snaps.length - 1]; if (!n) return; const away = performance.now() - heard; heard = performance.now();
    // The leader's page was reloaded, and the round goes on from a moment ago: forget what came after that. (Something old that merely took its time comes while there's news all the time.)
    if (end && n.t < end.t - .3 && away > 900) { snaps.length = 0; past = []; off = null; my = null; end = null; seen = Math.max(0, ...n.ev.map((e) => e.no)); }
    n.ev.forEach((e) => { if (e.no > seen) { seen = e.no; events.push(e); } }); if (end && n.t <= end.t) return;
    const o = n.t - now; if (off === null || Math.abs(o - off) > .6) off = o; else off += (o - off) * .08; if (end && n.t - end.t < 2) gap = gap * .85 + (n.t - end.t) * .15; snaps.push(n); if (snaps.length > 12) snaps.shift(); const p = n.P.find((q) => q.id === me); if (p) correct(p);
  }
  // Where was I when the leader last heard from me? The difference is worked in a little at a time, so it never shows. While you stand still a small one stays.
  function correct(p) {
    if (!my || p.jail > 0) { my = { x: p.x, y: p.y, dir: my ? my.dir : p.dir }; past = []; return; } let q = past[0]; for (const h of past) if (h.t <= now - lag) q = h; else break; if (!q) q = my; const ex = p.x - q.x, ey = p.y - q.y, d = Math.hypot(ex, ey);
    if (d > 2.4) { my.x = p.x; my.y = p.y; past = []; return; } if (still && d < .25) return; const k = d > 1.2 ? .5 : d > .5 ? .3 : .12; my.x += ex * k; my.y += ey * k; past.forEach((h) => { h.x += ex * k; h.y += ey * k; });
  }
  // The dash starts under your own thumb too.
  const hit = () => { const n = snaps[snaps.length - 1], p = n && n.P.find((q) => q.id === me); if (p && p.role === 't' && !p.jail && !p.safe && p.cool <= .15 && !dash) dash = DASH.len; };
  function step(dt, pad, on, rtt) {
    now += dt; dash = Math.max(0, dash - dt); still = !(pad.m > .12); lag = clamp((rtt || 260) / 1000 + .04, .04, .6); if (!snaps.length) return null; const t = now + off - clamp(gap * 1.5 + .02, .08, .7); let i = snaps.length - 1; while (i > 0 && snaps[i].t > t) i--;
    const a = snaps[i], b = snaps[i + 1] || a, k = b === a ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1), n = snaps[snaps.length - 1], s = Object.assign({}, n, { t: n.t + clamp(now + off - n.t, 0, .3) });
    s.P = n.P.map((p) => { const u = a.P.find((q) => q.id === p.id) || p, v = b.P.find((q) => q.id === p.id) || u, far = Math.hypot(u.x - v.x, u.y - v.y) > 1.6; return Object.assign({}, p, { x: far ? v.x : lerp(u.x, v.x, k), y: far ? v.y : lerp(u.y, v.y, k), dir: u.dir + turnTo(u.dir, v.dir) * k }); });
    B.open = n.open; const by = (L, o) => L.find((q) => q.no === o.no && q.st === o.st); s.loot = n.loot.map((o) => { const u = by(a.loot, o), v = by(b.loot, o); return u && v && Math.hypot(u.x - v.x, u.y - v.y) < 1.2 ? Object.assign({}, o, { x: lerp(u.x, v.x, k), y: lerp(u.y, v.y, k) }) : o; });
    s.dogs = n.dogs.map((d, j) => { const u = a.dogs[j] || d, v = b.dogs[j] || u; return [lerp(u[0], v[0], k), lerp(u[1], v[1], k), v[2], v[3], v[4]]; });
    const mine = s.P.find((p) => p.id === me), real = n.P.find((p) => p.id === me);
    if (mine && my && !(real.jail > 0)) {
      if (on) { const v = speedOf({ role: real.role, size: real.kind ? SIZE(real.kind) : 0, pace: 1, dash: dash || (real.dash && lag < .12 ? 1 : 0), glare: real.glare, sugar: real.sugar, hug: real.hug, beam: real.role === 'g' && pad.on && !real.flat && !real.out }, n.t, false); for (let left = Math.min(dt, .1); left > 0; left -= 1 / 60) walk(my, { x: Math.cos(pad.a), y: Math.sin(pad.a), m: pad.m }, Math.min(left, 1 / 60), B, { speed: v, foe: real.role === 'g', t: s.t }); past.push({ t: now, x: my.x, y: my.y }); if (past.length > 90) past.shift(); }
      mine.x = my.x; mine.y = my.y; mine.dir = my.dir; mine.go = pad.m > .12 && on ? 1 : 0; if (dash) mine.dash = 1; if (real.role === 'g') mine.beam = pad.on && !real.flat && !real.out && real.batt > .02 ? 1 : 0;
    }
    return s;
  }
  return { B, hear, step, hit, pieces: (v) => { const t = glue(v); if (t) hear(t); }, take: () => events.splice(0), get quiet() { return performance.now() - heard; }, get heard() { return heard > 0; } };
}
