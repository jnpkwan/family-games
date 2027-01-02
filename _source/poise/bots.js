// The computer's helpers. They fill up both crews and do the jobs nobody has (jobs.js): they pull, take the other end of something long, hold the lamp, sneak things into the others' patient, catch smugglers, calm their own, and hit tarts. They point and tap just like a phone does. No page in here.
import { R, along } from './rules.js';
// In the order of the cast's people (folk.js), four to a crew.
export const NAMES = [['Pearl', 'Dot', 'Basil', 'Hugo', 'Cleo', 'Otto'], ['Mabel', 'Monty', 'Ivy', 'Fleur', 'Tilly', 'Bruno']];
export function makeBots(G, rnd = Math.random) {
  const B = {}, span = (a, b) => a + (b - a) * rnd(), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // Moves a hand toward a place: slowly while it holds something, quickly when it doesn't.
  const go = (b, x, y, dt, v, a) => { const dx = x - b.x, dy = y - b.y, m = Math.hypot(dx, dy) || 1, want = Math.min(v, m * 5), ax = dx / m * want - b.vx, ay = dy / m * want - b.vy, q = Math.hypot(ax, ay) || 1, k = Math.min(1, a * dt / q); b.vx += ax * k; b.vy += ay * k; b.x += b.vx * dt; b.y += b.vy * dt; };
  function think(pid, p, b, t) {
    const P = G.pats[p.side], F = G.pats[1 - p.side], mates = G.list(p.side).filter((q) => q !== pid), doing = (j) => mates.filter((q) => B[q] && B[q].job === j).length, job = (j, o, e) => { b.job = j; b.o = o; b.e = e; }, play = G.phase !== 'rest', may = (j) => G.can(p, j); b.at = t + span(.5, 1);
    // A nurse stays with somebody who pulls, goes to the patient when it laughs, and sees some of the smugglers.
    const sly = G.list(1 - p.side).filter((q) => G.people[q].loot && G.people[q].loot.T && !mates.some((m) => B[m] && B[m].job === 'catch' && B[m].o === q));
    if (p.job === 'lamp') { if (b.job === 'catch' && G.people[b.o] && G.people[b.o].loot && G.people[b.o].loot.T) return 0; if (sly.length && rnd() < .04 + b.care * .05) return job('catch', sly[0]); if (t < P.laugh && !doing('calm')) return job('calm', P); const L = mates.filter((q) => G.people[q].hold), free = L.filter((q) => !mates.some((m) => B[m] && B[m].job === 'light' && B[m].o === q)); if (b.job === 'light' && L.includes(b.o)) return 0; return L.length ? job('light', (free.length ? free : L)[Math.floor(rnd() * (free.length || L.length))]) : job('wait'); }
    if (G.tart && G.tart.to === p.side && !doing('tart') && rnd() < .8) return job('tart', G.tart);
    // Somebody waits at one end of something long: that comes first.
    const lone = may('cut') && P.things.find((o) => o.long && o.by.length === 1 && !o.by.includes(pid)); if (lone && !mates.some((q) => B[q] && B[q].job === 'grab' && B[q].o === lone)) return job('grab', lone, 1 - G.people[lone.by[0]].end);
    if (may('lamp') && t < P.laugh && !doing('calm') && rnd() < .6) return job('calm', P); if (may('lamp') && sly.length && rnd() < .07) return job('catch', sly[0]); if (may('joke') && play && (b.nice || 0) < t && G.spare(P).length > doing('loot') && (p.job || rnd() < .15)) return job('loot', P);
    if (!may('cut')) return job('wait');
    if (b.job === 'grab' && P.things.includes(b.o) && !G.full(b.o) && !b.o.back) return 0; const busy = (o) => mates.some((q) => B[q] && B[q].job === 'grab' && B[q].o === o), L = P.things.filter((o) => !G.full(o) && !o.back && (o.long ? mates.length : !busy(o))), c = L.find((o) => o.clock); if (c && rnd() < .8) return job('grab', c, 0);
    if (!L.length) return job('wait'); // They only take what was called, a moment after it was, and clear away what was sneaked in.
    const heard = P.calls.filter((e) => t - e.t > b.ear), M = p.deaf || !P.calls.length ? L : L.filter((o) => heard.some((e) => e.kind === o.kind)), S = M.length ? M : L.filter((o) => o.sly); if (!S.length) { b.at = t + .3; return job('wait'); } const o = S[Math.floor(rnd() * S.length)]; return job('grab', o, o.long ? (o.by.length ? 1 - G.people[o.by[0]].end : rnd() < .5 ? 0 : 1) : 0);
  }
  return {
    state: B, forget: (pid) => { delete B[pid]; },
    step(t, dt) {
      for (const pid of G.list()) {
        const p = G.people[pid]; if (!p.bot) continue; const b = B[pid] || (B[pid] = { x: p.px, y: p.py, vx: 0, vy: 0, at: 0, tap: 0, job: 'wait', o: null, pace: span(.056, .092), care: span(.5, .95), ear: span(.9, 1.9), ph: rnd() * 6, grip: false, n: 0, up: 0 }), P = G.pats[p.side], press = (s = .07) => { b.n = (b.n + 1) % 36; b.grip = true; b.up = t + s; }, sway = (k) => (Math.sin(t * 2.3 + b.ph) + .6 * Math.sin(t * 4.9 + b.ph * k)) * .0042;
        if (G.phase === 'rest' || !P) { b.grip = false; b.x = p.px; b.y = p.py; b.vx = b.vy = 0; b.job = 'wait'; G.hand(pid, b.x, b.y, t, false, b.n); continue; }
        const o = p.hold;
        if (o && !p.openAt) {
          b.up = 0; b.grip = true; b.job = 'pull'; const T = o.T;
          // He's about to hiccup, or he laughs: the careful ones let go.
          if ((P.hic && t > P.hic - .45 && t < P.hic + .3 || t < P.laugh - .3) && !b.chose) { b.chose = t; b.quit = rnd() < b.care; } if (b.chose && t - b.chose > 1.5) b.chose = 0;
          if (b.chose && b.quit) { b.grip = false; b.chose = 0; b.job = 'wait'; b.at = t + (t < P.laugh ? span(.6, 1.6) : .7); G.hand(pid, b.x, b.y, t, false, b.n); continue; }
          // He looks: don't move. Hot tweezers: let go in time.
          if (P.eye && t > P.eye - .1 && t < P.eye + R.eye) { if (b.look !== P.eye) { b.look = P.eye; b.dare = rnd() > b.care; } if (!b.dare) { b.vx = b.vy = 0; G.hand(pid, b.x + sway(1.7), b.y + sway(2.3), t, true, b.n); continue; } }
          if (p.heat > .55 + b.care * .4) { b.grip = false; b.job = 'wait'; b.at = t + span(.5, 1.2); G.hand(pid, b.x, b.y, t, false, b.n); continue; }
          if (!G.full(o)) { b.since = b.since || t; if (t - b.since > 6) { b.grip = false; b.since = 0; b.job = 'wait'; b.at = t + 1; } } else { b.since = 0;
            const end = o.long ? (p.end ? 1 : -1) * R.long / 2 : 0, pal = o.long && G.people[o.by.find((q) => q !== pid)], lead = o.long && pal && !pal.bot ? .02 : .032, goal = along(T, o.s + end + lead), e = o.long ? G.ends(o)[p.end] : o, hx = p.px + p.off.x - P.dx, hy = p.py + p.off.y - P.dy, dx = goal.x - hx, dy = goal.y - hy, m = Math.hypot(dx, dy) || 1, v = b.pace * (o.near > .75 ? .5 : 1) * (e && m > .05 ? 1.3 : 1);
            b.vx += (dx / m * v - b.vx) * Math.min(1, dt * 7); b.vy += (dy / m * v - b.vy) * Math.min(1, dt * 7); b.x += b.vx * dt + (P.dx - (b.ox || 0)) * b.care * (G.rule.rock ? 1 : .2); b.y += b.vy * dt; b.ox = P.dx; }
        } else if (p.loot && !p.openAt) {
          // Over to a channel where nobody's pulling, and in. They look for a way that's far from the lamp.
          const l = p.loot, F = G.pats[1 - p.side]; b.up = 0; b.grip = true; b.job = 'sneak'; b.nice = t + span(.6, 2.4);
          if (!l.T) { const g = P.gate && !p.deaf && P.gate; if (g) { b.T = t - g.t > b.ear ? F.T[g.i] : g.was >= 0 && G.open(F, F.T[g.was]) ? F.T[g.was] : null; } else if (!b.T || !F.T.includes(b.T) || !G.open(F, b.T)) { const L = F.T.filter((T) => G.open(F, T)).map((T) => { const m = along(T, T.len), q = G.lamps(F.side)[0], z = q && G.people[q]; return [T.len + Math.hypot(m.x - l.x, m.y - l.y) * .5 - (z ? Math.min(.5, Math.hypot(z.px - m.x, z.py - m.y)) * .6 : 0) + rnd() * .5, T]; }).sort((u, v) => u[0] - v[0]); b.T = L[0] && L[0][1]; } if (b.T) { const m = along(b.T, b.T.len); go(b, m.x - l.off.x, m.y - l.off.y, dt, .6, 5); } else go(b, P.x + (F.x - P.x) * .5 + Math.sin(b.ph * 5) * .1 - l.off.x, .42 + Math.cos(b.ph * 3) * .07 - l.off.y, dt, .4, 4); }
          else if (G.rule.peek && F.eye && t > F.eye - .1 && t < F.eye + R.eye && b.care > .6) { b.vx = b.vy = 0; }
          else { b.T = null; const g = along(l.T, l.s - .032), dx = g.x - p.px - l.off.x, dy = g.y - p.py - l.off.y, m = Math.hypot(dx, dy) || 1, v = b.pace * (l.near > .75 ? .5 : 1); b.vx += (dx / m * v - b.vx) * Math.min(1, dt * 7); b.vy += (dy / m * v - b.vy) * Math.min(1, dt * 7); b.x += b.vx * dt; b.y += b.vy * dt; }
        } else if (!p.hold && !p.loot) {
          b.since = 0; b.chose = 0; b.ox = P.dx; if (b.job === 'pull' || b.job === 'sneak') { b.job = 'wait'; b.T = null; b.at = Math.min(b.at, t + .3); } if (p.stun > t) { if (t > b.tap) { press(); b.tap = t + span(.3, .5); } } else if (t >= b.at) think(pid, p, b, t);
          let g = null, tap = true; if (b.job === 'tart') g = G.tart && G.tart.to === p.side ? G.tart : null; if (b.job === 'loot') { tap = false; g = G.spare(P).length ? { x: G.area.tray[p.side].x, y: G.area.tray[p.side].y - .02 } : null; } if (b.job === 'catch') { const q = G.people[b.o], l = q && q.loot; if (!l || !l.T) b.at = 0; else if (p.job === 'lamp') go(b, l.x + P.dx, l.y + P.dy, dt, .5, 4); else g = { x: l.x + P.dx, y: l.y + P.dy }; } if (b.job === 'calm') g = { x: b.o.x, y: b.o.hy }; if (b.job === 'light') { const q = G.people[b.o], h = q && q.hold; g = null; if (!h) b.at = Math.min(b.at, t + .25); else go(b, h.x + P.dx + Math.sin(t * 1.3 + b.ph) * .03, h.y + P.dy + .03, dt, .5, 4); } if (b.job === 'grab') { tap = false; if (!P.things.includes(b.o) || b.o.back || (G.full(b.o))) b.at = 0; else { const e = b.o.long ? G.ends(b.o)[b.e] : b.o; g = { x: e.x + P.dx, y: e.y + P.dy }; } }
          if (g) { go(b, g.x, g.y, dt, 1.2, 7); const near = Math.hypot(b.x - g.x, b.y - g.y) < (tap ? .07 : .018); if (near && t > b.tap && p.stun <= t) { if (tap) { press(); b.tap = t + span(.22, .36); if (b.job === 'calm' && P.laugh <= t) b.at = 0; if (b.job === 'tart') b.at = 0; } else if (b.job === 'loot' || !(t < P.laugh) && !(P.hic && t > P.hic - .5 && t < P.hic + .35)) { press(9); b.tap = t + .5; } } } else if (b.job === 'light' || (b.job === 'catch' && p.job === 'lamp')) { /* it stays with them */ } else if (b.job === 'wait') go(b, P.x + Math.sin(t * .7 + b.ph) * .2, P.y + Math.cos(t * .6 + b.ph) * .1, dt, .4, 2); else b.at = 0;
        }
        if (b.up && t > b.up) { b.grip = false; b.up = 0; } G.hand(pid, b.x + sway(1.7), b.y + sway(2.3), t, b.grip, b.n);
      }
    }
  };
}
