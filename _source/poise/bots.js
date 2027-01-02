// The computer's waiters. They fill up both crews, carry, help whoever lifts a big cake, steady a friend's cake, and make trouble. They point and tap just like a phone does. No page in here.
import { R } from './rules.js';
// In the order of the cast's people (folk.js), four to a crew.
export const NAMES = [['Pearl', 'Dot', 'Basil', 'Hugo', 'Cleo', 'Otto'], ['Mabel', 'Monty', 'Ivy', 'Fleur', 'Tilly', 'Bruno']];
export function makeBots(G, rnd = Math.random) {
  const B = {}, span = (a, b) => a + (b - a) * rnd(), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // Moves a hand toward a place: gently with a cake, quickly without.
  const go = (b, x, y, dt, v, a) => { const dx = x - b.x, dy = y - b.y, m = Math.hypot(dx, dy) || 1, want = Math.min(v, m * 2.4), ax = dx / m * want - b.vx, ay = dy / m * want - b.vy, q = Math.hypot(ax, ay) || 1, k = Math.min(1, a * dt / q); b.vx += ax * k; b.vy += ay * k; b.x += b.vx * dt; b.y += b.vy * dt; };
  function think(pid, p, b, t) {
    const team = G.list(p.side), mates = team.filter((q) => q !== pid), C = G.cakes, mine = (c) => c.by.length && G.people[c.by[0]].side === p.side, lone = C.find((c) => c.def.two && mine(c) && !G.full(c) && !c.by.includes(pid)), busy = (c) => mates.some((q) => B[q] && B[q].job === 'fetch' && B[q].o === c);
    b.at = t + span(.5, 1.1); const job = (j, o) => { b.job = j; b.o = o; };
    if (lone && !mates.some((q) => B[q] && B[q].job === 'fetch' && B[q].o === lone && dist(B[q], lone) < dist(b, lone))) return job('fetch', lone);
    const wet = mates.find((q) => G.people[q].mess > t + .8 && dist(G.people[q], b) < .45); if (wet && rnd() < .5) return job('wipe', wet); const shaky = C.find((c) => mine(c) && G.full(c) && c.lean > .42); if (shaky && rnd() < .7) return job('steady', shaky);
    const foe = C.filter((c) => c.by.length && !mine(c) && G.full(c) && t - c.ease > .9).sort((a, c) => c.def.pts - a.def.pts)[0], rude = mates.filter((q) => B[q] && ['tap', 'fling'].includes(B[q].job)).length, carry = team.filter((q) => G.people[q].hold).length;
    if (foe && !rude && (carry || rnd() < .35) && rnd() < .75) { const g = G.guests.filter((q) => dist(q, foe) < .4).sort((a, c) => dist(a, foe) - dist(c, foe))[0]; return g && rnd() < .5 ? job('fling', g) : job('tap', foe); }
    if (b.job === 'fetch' && C.includes(b.o) && !G.full(b.o)) return 0; const own = C.filter((c) => !c.by.length && (c.floor || c.side < 0 || c.side === p.side) && !busy(c) && t - c.born > .4), royal = own.find((c) => c.side < 0), big = royal || own.find((c) => c.def.two), L = own.filter((c) => !c.def.two); if (big && mates.length && rnd() < (royal ? .5 : .3)) return job('fetch', big); return L.length ? job('fetch', L[Math.floor(rnd() * L.length)]) : job('wait');
  }
  return {
    state: B, forget: (pid) => { delete B[pid]; },
    step(t, dt) {
      for (const pid of G.list()) {
        const p = G.people[pid]; if (!p.bot) continue; const b = B[pid] || (B[pid] = { x: p.x, y: p.y, vx: 0, vy: 0, at: 0, tap: 0, job: 'wait', o: null, pace: span(.22, .3), ph: rnd() * 6, grip: false, n: 0 }), A = G.area, press = () => { b.n = (b.n + 1) % 36; b.grip = true; b.up = t + .06; };
        if (G.phase === 'rest') { b.grip = false; b.x = p.x; b.y = p.y; b.vx = b.vy = 0; G.hand(pid, b.x, b.y, t, false, b.n); continue; }
        if (p.hold) {
          // Now and then a cake goes on by air, to a friend who's nearer to the table.
          if (!p.hold.def.two && (b.toss = b.toss || t + span(.8, 2.6)) < t) { b.toss = t + span(1, 3); if (rnd() < .5 && G.canToss(pid, t)) { const T = A.table[p.side], to = G.list(p.side).filter((q) => q !== pid && !G.people[q].hold && dist(G.people[q], T) < dist(p, T) - .15 && dist(G.people[q], p) < .8).sort((q, r) => dist(G.people[q], T) - dist(G.people[r], T))[0]; if (to && G.toss(pid, G.people[to].x - p.x, G.people[to].y - p.y, 2.5, t)) { b.grip = false; b.job = 'wait'; b.at = t + span(.6, 1.2); continue; } } }
          const c = p.hold, pal = c.by.find((q) => q !== pid), P2 = pal && G.people[pal], T = A.table[p.side]; b.job = 'carry'; b.grip = true; b.up = 0;
          if (!G.full(c)) { b.since = b.since || t; if (t - b.since > 6) { b.grip = false; b.since = 0; b.job = 'wait'; b.at = t + 1; } b.x = c.x; b.y = c.y; b.vx = b.vy = 0; } else { b.since = 0;
            // (In the dark it doesn't see the dancers either.) With a person, the computer goes where they go. Of two computers, the first one leads.
            if (P2 && (!P2.bot || c.by[0] !== pid)) { const k = Math.min(1, dt * 7); b.x += (P2.px - b.x) * k; b.y += (P2.py - b.y) * k; b.vx = b.vy = 0; } else { let gx = T.x - c.x, gy = T.y - c.y; const m = Math.hypot(gx, gy) || 1; gx /= m; gy /= m; if (!G.dark) for (const g of G.guests) { const q = dist(g, c); if (q < .2) { const k = (.2 - q) / .2 * 1.5; gx += (c.x - g.x) / q * k; gy += (c.y - g.y) / q * k; } } for (const q of G.puddles) { const z = dist(q, c); if (z < .14 && z > .01) { gx += (c.x - q.x) / z * .7; gy += (c.y - q.y) / z * .7; } } const z = Math.hypot(gx, gy) || 1, calm = c.lean > .5 ? .4 : 1; b.x += (c.x - b.x) * Math.min(1, dt * 1.5); b.y += (c.y - b.y) * Math.min(1, dt * 1.5); go(b, c.x + gx / z * Math.min(.3, m), c.y + gy / z * Math.min(.3, m), dt, b.pace * calm, .5); } }
        } else {
          b.toss = 0; const f = G.coming(pid, t) || (G.cakes.find((c) => c.air && c.air.side !== p.side && Math.hypot(c.air.x - b.x, c.air.y - b.y) < .3 && (Math.floor(c.air.t * 97) + pid.length * 5 + pid.charCodeAt(pid.length - 1)) % 10 < 3)); if (f) { go(b, f.air.x, f.air.y, dt, 1.4, 6); if (!b.grip) press(); b.up = t + .2; b.job = 'wait'; b.at = t + .2; G.hand(pid, b.x, b.y, t, b.grip, b.n); continue; }
          if (b.job === 'carry') { b.job = 'wait'; b.o = null; }
          if (t >= b.at && p.mess < t) think(pid, p, b, t); let g = null, off = -.06; const o = b.o, tap = ['tap', 'fling', 'wipe', 'steady'].includes(b.job);
          if (p.mess > t) { if (t > b.tap) { press(); b.tap = t + span(.28, .5); } } else if (b.job === 'wipe') g = G.people[o]; else if (o && b.job !== 'wait') g = o; if (b.job === 'fetch') off = G.held(o) ? -.1 : 0; if (b.job === 'fetch' && !G.cakes.includes(o)) b.at = 0;
          if (['tap', 'steady'].includes(b.job) && !(G.cakes.includes(o) && o.by.length)) { b.job = 'wait'; b.at = t + span(.2, .6); g = null; }
          if (g) { go(b, g.x + (g.vx || 0) * .1, g.y + off, dt, 1.1, 5); const near = dist(b, { x: g.x, y: g.y + off }); if (tap && near < .05 && t > b.tap) { press(); b.tap = t + (b.job === 'tap' ? span(.26, .45) : span(.22, .4)); if (b.job === 'fling') { b.job = 'wait'; b.at = t + span(.5, 1); } if (b.job === 'tap' && rnd() < .16) { b.job = 'wait'; b.at = t + span(.8, 1.8); } if (b.job === 'steady' && o.lean < .2) b.at = 0; if (b.job === 'wipe' && G.people[o].mess < t) b.at = 0; } if (b.job === 'fetch' && near < .04 && !p.want && t > b.tap) { press(); b.up = t + 1.2; b.tap = t + 1.3; } } else if (b.job === 'wait') go(b, A.mid.x + (p.side ? .3 : -.3) + Math.sin(t * .7 + b.ph) * .1, A.mid.y + Math.cos(t * .6 + b.ph) * .1, dt, .5, 2);
        }
        if (b.up && t > b.up) { b.grip = false; b.up = 0; } G.hand(pid, b.x + Math.sin(t * 2.3 + b.ph) * .004, b.y + Math.sin(t * 1.9 + b.ph) * .004, t, b.grip, b.n);
      }
    }
  };
}
