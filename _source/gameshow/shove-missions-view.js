// How the missions of Brink look while they're played (shove-missions.js). shove-extras-view.js calls this and passes on the tools of shove-view.js as V, and put = one of the drawings of shove-extras-art.js.
// Every mission has: floor = what lies flat, list = what stands up, with how far to the front it is, carry = what somebody has, home = the way to go, for whoever has something.
import { TEAMS } from './shove-rules.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CREAM = '#FFF6E9', GOLD = '#FFD43B', INK = '#22102B', FONT = '"Google Sans Flex",system-ui,sans-serif';

export function makeMissionView(V, { sim, calm, put, ring, spot }) {
  const { c, X, Y, K, ball, burst } = V, G = sim.goal, M = G.M;
  // A word or a number in the middle of something.
  const text = (s, x, y, z, col, line = '') => { c.font = `900 ${z}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (line) { c.lineJoin = 'round'; c.lineWidth = z * .28; c.strokeStyle = line; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
  // A music note, z = how big.
  const note = (x, y, z, col, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); const go = (w, f) => { c.lineWidth = w; c.strokeStyle = f; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(z * .3, z * .45); c.lineTo(z * .3, -z * .75); c.quadraticCurveTo(z * .75, -z * .6, z * .8, -z * .1); c.stroke(); c.beginPath(); c.ellipse(0, z * .5, z * .36, z * .27, -.4, 0, TAU); c.fillStyle = f; c.fill(); if (w > z * .3) c.stroke(); }; go(z * .5, '#fff'); go(z * .2, col); c.restore(); };
  const LOOK = {
    videoke() {
      const mics = G.things, notes = []; let since = 0, wave = 0, at = null;
      return {
        floor(dt) {
          M.Q.forEach((Q, k) => {
            const o = mics[k], p = o.p, T = TEAMS[k], r = Q.r, beat = calm || !p ? 0 : Math.max(0, Math.sin(V.time * 7.5 + k * 2)); spot(Q.x, Q.y + 1.1, r + 1.5, 'rgba(20,8,30,.28)'); spot(Q.x, Q.y + .55, r + 1.1, '#3A2299'); spot(Q.x, Q.y, r + 1.1, CREAM); spot(Q.x, Q.y, r + .5, T.c); spot(Q.x, Q.y, r - .6, '#4B34B8'); spot(Q.x, Q.y, r * .7, '#5F49D6'); spot(Q.x, Q.y, r * .4, '#7F6BF0');
            // The lamps round the edge go on one after the other.
            for (let i = 0; i < 14; i++) { const a = i * TAU / 14, on = (i + Math.floor(V.time * 6)) % 3 === 0; ball(X(Q.x + Math.cos(a) * r), Y(Q.y + Math.sin(a) * r), V.s * (on && p ? .62 : .44), on && p ? '#fff' : GOLD); }
            if (beat > .1) ring(Q.x, Q.y, r * (.45 + beat * .25), .4, 'rgba(255,255,255,.4)'); if (p) { spot(p.x, p.y, 5.2, 'rgba(255,240,170,.75)'); ring(p.x, p.y, 5.2, .8, GOLD); if (o.n >= 1) ring(p.x, p.y, M.LOUD * (calm ? 1 : .94 + .06 * Math.sin(V.time * 12)), .6, 'rgba(255,212,59,.8)'); }
          });
          if (wave > 0 && at) { const u = 1 - wave / .5; [0, .16, .32].forEach((d) => { const v = clamp(u * 1.3 - d, 0, 1); if (v > 0 && v < 1) ring(at.x, at.y, M.LOUD * (.25 + v), 1.5 * (1 - v) + .3, `rgba(255,255,255,${1 - v})`); }); wave -= dt; }
        },
        list(dt) {
          const s = V.s, L = [], some = !calm && (since += dt) > .3; if (some) since = 0;
          M.Q.forEach((Q, k) => {
            const o = mics[k], p = o.p, T = TEAMS[k], tv = M.tv[k]; L.push([tv.y + 2, () => {
              const x = X(tv.x), y = Y(tv.y), w = s * 10.5, h = s * 13, hop = calm || !p ? 0 : Math.abs(Math.sin(V.time * 7.5 + k * 2)) * s * .35, B = (a, b, q, z, rr, f) => { c.beginPath(); c.roundRect(a, b, q, z, rr); c.fillStyle = f; c.fill(); };
              c.beginPath(); c.ellipse(x, y + s, w * .62, s * 1.6, 0, 0, TAU); c.fillStyle = 'rgba(20,8,30,.3)'; c.fill(); B(x - w / 2 - s * .5, y - h - s * .5 - hop, w + s, h + s * 1.5 + hop, s * 1.3, CREAM); B(x - w / 2, y - h - hop, w, h + hop + s * .5, s, T.c); B(x - w / 2 + s * .6, y - h + s * .6 - hop, w - s * 1.2, h * .52, s * .6, '#1E1B5E');
              // On the screen: how long they've sung, and how far the song is.
              const my = y - h + s * .6 + h * .26 - hop, u = clamp(G.score[k] / G.C.first, 0, 1); text(String(Math.floor(G.score[k] + 1e-6)), x, my - s * .5, s * 4.4, p ? '#fff' : 'rgba(255,255,255,.55)'); B(x - w * .36, my + s * 2, w * .72, s * .8, s * .4, 'rgba(255,255,255,.3)'); if (u > .02) B(x - w * .36, my + s * 2, w * .72 * u, s * .8, s * .4, T.hi);
              [-1, 1].forEach((q) => { ball(x + q * w * .25, y - h * .2, s * 1.6, 'rgba(20,8,30,.35)'); ball(x + q * w * .25, y - h * .2, s * (p && !calm ? .85 + .25 * Math.sin(V.time * 15) : .85), T.hi); }); ball(x, y - h * .27, s * .5, GOLD);
            }, tv]);
            // Nobody sings: the mic stands there, and an arrow says so.
            if (!p) L.push([Q.y, () => { const x = X(Q.x), y = Y(Q.y); c.lineCap = 'round'; [[s * 1.5, CREAM], [s * .7, INK]].forEach(([w, f]) => { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 6); c.stroke(); c.beginPath(); c.ellipse(x, y, s * 1.8, s * .9, 0, 0, TAU); c.stroke(); }); put('mic', x, y - s * 7.4, s * 1.05, .5); const b = calm ? 0 : Math.abs(Math.sin(V.time * 4)) * s * 1.4, y1 = y - s * 13 - b; c.lineJoin = 'round'; [[s * 2.3, '#fff'], [s * 1.3, T.c]].forEach(([w, f]) => { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(x - s * 1.8, y1 - s * 1.5); c.lineTo(x, y1); c.lineTo(x + s * 1.8, y1 - s * 1.5); c.stroke(); }); }, Q]);
            else if (some) notes.push({ x: p.x, y: p.y, z: 15, w: (k ? 1 : -1) * (6 + Math.random() * 6), age: 0, col: T.c });
          });
          for (let i = notes.length - 1; i >= 0; i--) if ((notes[i].age += dt) > 1.3) notes.splice(i, 1); if (notes.length) L.push([999, () => notes.forEach((q) => { const u = q.age / 1.3; c.globalAlpha = Math.min(1, (1 - u) * 2.5); note(X(q.x + q.w * u + Math.sin(u * 7) * 1.2), Y(q.y, q.z + u * 13), V.s * 2.1, q.col, Math.sin(u * 8) * .3); c.globalAlpha = 1; })]); return L;
        },
        // In the hand, up at the mouth, and it swings along.
        carry(p, o, x, y, rh, s) { const a = Math.cos(p.dir) >= 0 ? 1 : -1; put('mic', x + a * rh * .95, y + rh * .75, s * .95, -a * (.55 + (calm ? 0 : Math.sin(V.time * 7.5) * .12))); if (o.n >= 1 && !calm) { const b = .5 + .5 * Math.sin(V.time * 12); c.globalAlpha = .55 + b * .45; for (let i = 0; i < 3; i++) { const g = -Math.PI / 2 + (i - 1) * .6; c.beginPath(); c.moveTo(x + Math.cos(g) * rh * 1.35, y + Math.sin(g) * rh * 1.35); c.lineTo(x + Math.cos(g) * rh * (1.65 + b * .2), y + Math.sin(g) * rh * (1.65 + b * .2)); c.lineCap = 'round'; c.lineWidth = s * .9; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = s * .55; c.strokeStyle = GOLD; c.stroke(); } c.globalAlpha = 1; } },
        react(e) { if (e.k === 'birit') { wave = .5; at = { x: e.x, y: e.y }; const p = sim.get(e.id); V.cry(e, 'BIRIT!', p ? TEAMS[p.team].c : '#7A3FF2', 1); burst(e.x, e.y, 12, 24, [GOLD, '#fff', '#A67BFF'], 40); V.jolt(1.1); return true; } if (e.k === 'take') { burst(e.x, e.y, 12, 14, ['#A67BFF', '#fff', GOLD], 22); return true; } return e.k === 'second'; } // the number on the screen counts already
      };
    }
  };
  const A = LOOK[G.kind](), none = () => {}; return { floor: none, carry: none, home: none, list: () => [], react: () => false, ...A };
}
