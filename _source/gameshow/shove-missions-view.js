// How the missions of Brink look while they're played (shove-missions.js). shove-extras-view.js calls this and passes on the tools of shove-view.js as V, and put = one of the drawings of shove-extras-art.js.
// Every mission has: floor = what lies flat, list = what stands up, with how far to the front it is, carry = what somebody has, home = the way to go, for whoever has something.
import { TEAMS } from './shove-rules.js';
import { DRAW, panda, tita } from './shove-extras-art.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CREAM = '#FFF6E9', GOLD = '#FFD43B', INK = '#22102B', FONT = '"Google Sans Flex",system-ui,sans-serif';

export function makeMissionView(V, { sim, calm, put, ring, spot, shark, bite }) {
  const { c, X, Y, K, ball, burst } = V, G = sim.goal, M = G.M;
  // A word or a number in the middle of something.
  const text = (s, x, y, z, col, line = '') => { c.font = `900 ${z}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (line) { c.lineJoin = 'round'; c.lineWidth = z * .28; c.strokeStyle = line; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
  // A music note, z = how big.
  const note = (x, y, z, col, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); const go = (w, f) => { c.lineWidth = w; c.strokeStyle = f; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(z * .3, z * .45); c.lineTo(z * .3, -z * .75); c.quadraticCurveTo(z * .75, -z * .6, z * .8, -z * .1); c.stroke(); c.beginPath(); c.ellipse(0, z * .5, z * .36, z * .27, -.4, 0, TAU); c.fillStyle = f; c.fill(); if (w > z * .3) c.stroke(); }; go(z * .5, '#fff'); go(z * .2, col); c.restore(); };
  // Little arrows on the floor from here to there, n of them. from = how far away the first one is.
  const lead = (a, b, col, n = 3, from = 7, stop = 8, z0 = 1.7) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), g = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const u = from + i * 3.6; if (u > d - stop) return; c.save(); c.translate(X(a.x + dx / d * u), Y(a.y + dy / d * u, V.gz(a.x, a.y))); c.scale(1, K); c.rotate(g); const z = V.s * z0 * (calm ? 1 : 1 + .2 * Math.max(0, Math.sin(V.time * 9 - i * 1.1))); c.beginPath(); c.moveTo(-z * .5, -z); c.lineTo(z * .5, 0); c.lineTo(-z * .5, z); c.lineCap = c.lineJoin = 'round'; c.lineWidth = z * 1.15; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = z * .75; c.strokeStyle = col; c.stroke(); c.restore(); } };
  const shade = (o, r) => { if (o.wait > 0) return; const k = clamp(1 - o.z / 60, .3, 1); c.beginPath(); c.ellipse(X(o.x), Y(o.y, V.gz(o.x, o.y)) + V.s * .4, r * V.s * k, r * V.s * K * k, 0, 0, TAU); c.fillStyle = 'rgba(20,8,30,.3)'; c.fill(); }, bob = (o, q = 3) => (o.z > 0 || calm ? 0 : Math.abs(Math.sin(V.time * q + o.x)));
  const box = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
  // On a phone, where you only see what's near you: a few arrows to where you're needed. L = the places that count, stop = how close is close enough.
  const mine = () => { const p = V.me && sim.get(V.me); return p ? p.team : 0; }, nearest = (p, L) => L.map((o) => [Math.hypot(o.x - p.x, o.y - p.y), o]).sort((a, b) => a[0] - b[0])[0], SEEK = {
    feed: () => G.things.filter((o) => o.k === 1 && !o.p && o.wait <= 0), tower: () => G.things.filter((o) => !o.p && o.wait <= 0), potluck: () => G.things.filter((o) => o.k === M.called() && o.wait <= 0), chairs: () => (M.open() ? M.L.filter((o) => !o.p) : []), photo: () => (M.F.wait > 0 ? [] : [M.F]), lola: (p) => M.L.filter((o) => o.k === p.team && o.wait <= 0), candles: (p) => M.spots.flatMap((L, k) => L.filter((q, i) => M.isLit(k, i) === (k !== p.team)))
  }, seek = () => { const p = V.me && sim.get(V.me), f = SEEK[G.kind]; if (!f || !p || p.how !== 'u' || sim.t <= 0 || sim.over() || G.holds(p)) return; const o = nearest(p, f(p)); if (o && o[0] > (G.kind === 'photo' ? M.RF + 2 : 15)) lead(p, o[1], GOLD, 3, 7, G.kind === 'photo' ? M.RF : 7); };
  const LOOK = {
    lechon() {
      const Q = M.Q, L = G.things, hop = [0, 0];
      return {
        floor() {
          Q.forEach((q, k) => { const T = TEAMS[k], o = L[k], gone = o.n < .5 && o.wait <= 0; spot(q.x, q.y + 1, q.r + 1, 'rgba(20,8,30,.28)'); spot(q.x, q.y, q.r + 1, CREAM); spot(q.x, q.y, q.r + .2, T.c); spot(q.x, q.y, q.r - .8, CREAM);
            // A banana leaf to lay it on.
            c.save(); c.translate(X(q.x), Y(q.y)); c.scale(V.s, V.s * K); c.beginPath(); c.moveTo(-5.4, 0); c.quadraticCurveTo(-2, -4.6, 5.4, -.6); c.quadraticCurveTo(2, 4.8, -5.4, 0); c.fillStyle = '#2F9B4B'; c.fill(); c.lineWidth = .35; c.strokeStyle = '#8FD98A'; c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(0, .8, 5, -.5); [-3, -1, 1, 3].forEach((x) => { c.moveTo(x, .2); c.lineTo(x + 1, -2.2 + Math.abs(x) * .4); c.moveTo(x, .2); c.lineTo(x + 1, 2.3 - Math.abs(x) * .4); }); c.stroke(); c.restore();
            if (gone && !calm) ring(q.x, q.y, q.r + 2 + Math.sin(V.time * 9) * .8, .9, '#FF3B4E'); });
          L.forEach((o) => { if (!o.p) shade(o, 4.4); if (!o.p && o.wait <= 0 && o.n < .5) ring(o.x, o.y, 5.4 + Math.sin(V.time * 6) * .4, .7, GOLD); });
        },
        list() {
          const out = []; Q.forEach((q, k) => { if (hop[k] > 0) hop[k] = Math.max(0, hop[k] - .03); const n = G.score[k]; if (n > 0) out.push([q.y - q.r, () => { for (let i = 0; i < n; i++) put('lechon', X(q.x + (i - (n - 1) / 2) * 6), Y(q.y - q.r - 1.5) - V.s * (2 + Math.sin(Math.PI * hop[k]) * 4), V.s * .72, (i % 2 ? 1 : -1) * .1); }]); });
          L.forEach((o, k) => { if (o.p || o.wait > 0 && o.z < -70) return; out.push([o.y + 1, () => { put('lechon', X(o.x), Y(o.y, o.z + (o.n > .5 ? 2.4 : 3 + bob(o))), V.s * 1.35, o.n > .5 ? 0 : Math.sin(V.time * 2) * .12); /* a flag in its back says whose it is */ const s = V.s, x = X(o.x) - s * 1.5, y = Y(o.y, o.z) - s * 6; c.lineCap = c.lineJoin = 'round'; const f = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 6.4); c.lineTo(x + s * 4.4, y - s * 4.7); c.lineTo(x, y - s * 3); }; f(); c.lineWidth = s * 1.5; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = TEAMS[k].c; c.fill(); f(); c.lineWidth = s * .6; c.strokeStyle = TEAMS[k].dark; c.stroke(); }, o]); }); return out;
        },
        carry(p, o, x, y, rh, s, a) { put('lechon', x, y - rh * 1.55 - s * 1.4, s * 1.3, a * .5 + (calm ? 0 : Math.sin(V.time * 11) * .07)); }, home(p) { lead(p, Q[p.team], TEAMS[p.team].c); },
        react(e) { if (e.k === 'point') { hop[e.team] = 1; burst(e.x, e.y, 8, 26, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 32); V.jolt(.8); return true; } if (e.k === 'save' && e.id && e.id === e.by) { const p = sim.get(e.id); V.cry(e, 'SAFE!', p ? TEAMS[p.team].c : '#19A37A', .9); burst(e.x, e.y, 6, 10, [GOLD, '#fff'], 20); return true; } return false; }
      };
    },
    halo() {
      const Q = M.Q, pop = [0, 0], shake = [0, 0], COL = ['#7B3FC4', '#F6C945', '#FFE9A0', '#2FBF71', '#B3264A', '#CDEEFF'], name = (o) => `halo${M.kindOf(o)}`;
      const glass = (q, k) => {
        const s = V.s, T = TEAMS[k], n = Math.round(G.score[k]), N = G.C.first, x = X(q.x) + (calm ? 0 : Math.sin(V.time * 40) * shake[k] * s), y = Y(q.y) + s * 1.6, h = s * 14, w1 = s * 5, w0 = s * 3.5, at = (u) => w0 + (w1 - w0) * u; if (pop[k] > 0) pop[k] = Math.max(0, pop[k] - .035); shake[k] = Math.max(0, shake[k] - .04); const up = Math.sin(Math.PI * pop[k]) * s * 1.2;
        c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, w1 * 1.15, w1 * .5, 0, 0, TAU); c.fillStyle = 'rgba(20,8,30,.3)'; c.fill(); c.beginPath(); c.ellipse(x, y - s * .3, w0 * 1.25, w0 * .5, 0, 0, TAU); c.lineWidth = s * 1.4; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = T.c; c.fill();
        const cup = () => { c.beginPath(); c.moveTo(x - w1, y - h - up); c.lineTo(x - w0, y - s * .8); c.quadraticCurveTo(x, y + s * .9, x + w0, y - s * .8); c.lineTo(x + w1, y - h - up); c.closePath(); }; cup(); c.lineWidth = s * 1.8; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = 'rgba(225,243,255,.85)'; c.fill(); c.save(); cup(); c.clip();
        for (let i = 0; i < n; i++) { const u0 = i / (N + .4), u1 = (i + 1) / (N + .4), y0 = y - u0 * (h + up), y1 = y - u1 * (h + up); c.fillStyle = COL[M.order[i]]; c.fillRect(x - w1, y1, w1 * 2, y0 - y1 + (i ? 0 : s * 2)); c.beginPath(); c.ellipse(x, y1, at(u1) * 1.02, s * .8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x, y1, at(u1) * .9, s * .45, 0, 0, TAU); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - w0 * .85, y - h, s * .9, h * .85); c.restore(); c.beginPath(); c.ellipse(x, y - h - up, w1, s * 1.1, 0, 0, TAU); c.lineWidth = s * .55; c.strokeStyle = T.c; c.stroke();
        // What goes in next, in a bubble over it.
        const kind = M.next(k); if (kind < 0) return; const bx = x, by = y - h - s * 7.4 - up - (calm ? 0 : Math.abs(Math.sin(V.time * 3 + k)) * s * .7), r = s * 5; c.beginPath(); c.moveTo(bx - s * 1.8, by + r * .8); c.lineTo(bx, by + r + s * 2); c.lineTo(bx + s * 1.8, by + r * .8); c.closePath(); c.fillStyle = T.c; c.fill(); ball(bx, by, r, T.c); ball(bx, by, r - s * .75, '#fff'); put(`halo${kind}`, bx, by, s * 1.02, calm ? 0 : Math.sin(V.time * 3) * .08);
      };
      return {
        floor() { Q.forEach((q, k) => { spot(q.x, q.y, q.r + 5.4, `${TEAMS[k].c}44`); ring(q.x, q.y, q.r + 5.4, .5, TEAMS[k].c); }); G.things.forEach((o) => { if (o.p || o.wait > 0) return; shade(o, 3); const k = M.kindOf(o), a = M.next(0) === k, b = M.next(1) === k; if (o.z < 12 && (a || b)) { const r = 4.4 + Math.sin(V.time * 5 + o.x) * .4; ring(o.x, o.y, r, 1.5, '#fff'); ring(o.x, o.y, r, .9, TEAMS[a ? 0 : 1].c); if (a && b) ring(o.x, o.y, r + 1.4, .9, TEAMS[1].c); } }); },
        list() { const out = Q.map((q, k) => [q.y + 2, () => glass(q, k), q]); G.things.forEach((o) => { if (o.p || o.wait > 0 && o.z < -70) return; out.push([o.y, () => put(name(o), X(o.x), Y(o.y, o.z + 3 + bob(o)), V.s * 1.05, Math.sin(V.time * 2 + o.x) * .1), o]); }); return out; },
        carry(p, o, x, y, rh, s, a) { put(name(o), x, y - rh * 1.75 - s * .6, s * 1.05, a * .6); }, home(p) { const o = G.holds(p); if (o && M.kindOf(o) === M.next(p.team)) lead(p, Q[p.team], TEAMS[p.team].c, 3, 7, 11); },
        react(e) { if (e.k === 'point') { pop[e.team] = 1; burst(e.x, e.y, 14, 22, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 30); return true; } if (e.k === 'nope') { const k = e.x < 0 ? 0 : 1; shake[k] = 1; V.cry({ x: e.x, y: e.y + 6 }, 'NOT YET!', TEAMS[k].c, .8); return true; } return false; }
      };
    },
    captain() {
      const near = (p) => M.stars.filter((o) => o.wait <= 0).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      return {
        floor() {
          M.hats.forEach((h, k) => { const p = h.p; if (!p || p.how !== 'u') return; const r = 5.6 + (calm ? 0 : Math.sin(V.time * 6 + k) * .4); spot(p.x, p.y, r, `${TEAMS[k].c}55`); ring(p.x, p.y, r, 1.7, '#fff'); ring(p.x, p.y, r, 1.05, TEAMS[k].c); });
          M.stars.forEach((o) => { if (o.wait > 0) return; shade(o, 3); const r = 5.6 + (calm ? 0 : Math.sin(V.time * 7) * .6); spot(o.x, o.y, r, 'rgba(255,236,150,.5)'); ring(o.x, o.y, r, 1.6, '#fff'); ring(o.x, o.y, r, 1, GOLD); });
        },
        list: () => M.stars.filter((o) => o.wait <= 0).map((o) => [o.y + .5, () => put('star', X(o.x), Y(o.y, o.z + 5 + bob(o) * 1.4), V.s * 1.35, calm ? 0 : Math.sin(V.time * 2.4 + o.k) * .16), o]),
        carry(p, o, x, y, rh, s, a) { put('hat', x, y - rh * .95, rh * .3, a * .6, TEAMS[p.team].c); }, home(p) { const o = near(p); if (o) lead(p, o, GOLD, 3, 7, 7); },
        react(e) { if (e.k === 'point') { burst(e.x, e.y, 6, 26, [GOLD, '#fff', TEAMS[e.team].c], 34); V.cry(e, 'STAR!', TEAMS[e.team].c, .9); V.jolt(.6); return true; } if (e.k === 'take') { const p = sim.get(e.id); if (p && sim.t > .5) V.cry(e, 'CAPTAIN!', TEAMS[p.team].c, 1); return true; } return e.k === 'lose'; }
      };
    },
    feed() {
      let roll = 0, love = 0, last = null; const B = () => G.things[0], side = () => (B().n > .6 ? 1 : B().n < .4 ? 0 : -1);
      return {
        floor() { const b = B(), k = side(), r = M.RB; spot(b.x, b.y + .6, r * 1.02, 'rgba(20,8,30,.3)'); if (k >= 0) { const q = r + 3 + (calm ? 0 : Math.sin(V.time * 6) * .4); spot(b.x, b.y, q, `${TEAMS[k].c}44`); ring(b.x, b.y, q, 1.6, '#fff'); ring(b.x, b.y, q, 1, TEAMS[k].c); } G.things.forEach((o) => { if (o.k !== 1 || o.p || o.wait > 0) return; shade(o, 3); ring(o.x, o.y, 4.8 + (calm ? 0 : Math.sin(V.time * 6 + o.x) * .4), 1, '#fff'); }); },
        list() {
          const b = B(), out = []; if (last && !calm) roll += Math.hypot(b.x - last.x, b.y - last.y) / M.RB * (b.x < last.x ? -1 : 1); last = { x: b.x, y: b.y }; if (!M.rolling()) roll *= .9; if (love > 0) love = Math.max(0, love - .012);
          out.push([b.y + 2, () => { const s = V.s, r = M.RB * s, x = X(b.x), y = Y(b.y, V.gz(b.x, b.y)) - r * .62; c.save(); c.translate(x, y); panda(c, r * 1.1, 'roll', M.rolling() ? roll : Math.sin(V.time * 2) * (calm ? 0 : .06), V.time); c.restore();
            const k = side(); if (k >= 0) { /* a heart in the color of its friends */ const z = s * (2.3 + (calm ? 0 : Math.sin(V.time * 7) * .2) + love * 1.6), hx = x, hy = y - r * 1.55, H = () => { c.beginPath(); c.moveTo(hx, hy + z); c.bezierCurveTo(hx - z * 2, hy - z * .3, hx - z, hy - z * 1.5, hx, hy - z * .45); c.bezierCurveTo(hx + z, hy - z * 1.5, hx + z * 2, hy - z * .3, hx, hy + z); c.closePath(); }; H(); c.lineJoin = 'round'; c.lineWidth = z * .7; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = TEAMS[k].c; c.fill(); } }, b]);
          G.things.forEach((o) => { if (o.k !== 1 || o.p || o.wait > 0 && o.z < -70) return; out.push([o.y, () => put('bamboo', X(o.x), Y(o.y, o.z + 3.4 + bob(o)), V.s * 1.15, calm ? 0 : Math.sin(V.time * 2 + o.x) * .12), o]); }); return out;
        },
        carry(p, o, x, y, rh, s, a) { put('bamboo', x, y - rh * 1.7 - s * .6, s * 1.15, a * .6); }, home(p) { lead(p, B(), TEAMS[p.team].c, 3, 7, 11); },
        react(e) { if (e.k === 'point') { love = 1; const T = TEAMS[e.team]; burst(e.x, e.y, 12, 22, [T.c, T.hi, '#7ED07F', '#fff'], 30); V.cry({ x: e.x, y: e.y - 6 }, 'YUM!', T.c, 1); V.jolt(.7); return true; } return false; }
      };
    },
    potluck() {
      const Q = M.Q, pop = [0, 0], shake = [0, 0], NAME = ['LUMPIA', 'PANCIT', 'BARBECUE', 'SPAGHETTI', 'LECHE FLAN']; let was = -1, at = -9;
      const table = (q, k) => {
        const s = V.s, T = TEAMS[k], r = q.r * s * 1.05; if (pop[k] > 0) pop[k] = Math.max(0, pop[k] - .035); shake[k] *= .92; const x = X(q.x) + (calm ? 0 : Math.sin(V.time * 40) * shake[k] * s), y = Y(q.y) - s * 1.4, ry = r * K;
        c.beginPath(); c.ellipse(x, y + s * 3, r, ry, 0, 0, TAU); c.fillStyle = 'rgba(20,8,30,.3)'; c.fill(); const cloth = (g) => { c.beginPath(); c.ellipse(x, y, r + g, ry + g, 0, Math.PI, 0); c.lineTo(x + r + g, y + s * 2.4); c.ellipse(x, y + s * 2.4, r + g, ry + g, 0, 0, Math.PI); c.closePath(); }; cloth(s * .9); c.fillStyle = CREAM; c.fill(); cloth(0); c.fillStyle = T.lo || T.c; c.fill(); c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fillStyle = T.c; c.fill(); c.lineWidth = s * .45; c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([s * 1.1, s * .9]); c.beginPath(); c.ellipse(x, y, r * .84, ry * .84, 0, 0, TAU); c.stroke(); c.setLineDash([]);
        // Everything that was served so far is on it.
        const n = Math.round(G.score[k]), up = Math.sin(Math.PI * pop[k]) * s * 4; for (let i = 0; i < n; i++) { const row = Math.floor(i / 3), m = Math.min(3, n - row * 3); put('dish' + (i * 2 + k) % 5, x + (i % 3 - (m - 1) / 2) * r * .62, y - s * 1.2 + (row - (n > 3 ? .5 : 0)) * ry * .7 - (i === n - 1 ? up : 0), s * .5); }
      };
      return {
        floor() { Q.forEach((q, k) => { spot(q.x, q.y, q.r + 5.4, `${TEAMS[k].c}44`); ring(q.x, q.y, q.r + 5.4, .5, TEAMS[k].c); }); const k = M.called(); G.things.forEach((o) => { if (o.p || o.wait > 0) return; shade(o, 3.6); if (o.k === k && o.z < 12) { const r = 5.8 + (calm ? 0 : Math.sin(V.time * 7) * .6); spot(o.x, o.y, r, 'rgba(255,236,150,.55)'); ring(o.x, o.y, r, 1.7, '#fff'); ring(o.x, o.y, r, 1.05, GOLD); } }); },
        list() { const out = Q.map((q, k) => [q.y + 2, () => table(q, k), q]), k = M.called(); G.things.forEach((o) => { if (o.p || o.wait > 0 && o.z < -70) return; const on = o.k === k; out.push([o.y, () => put('dish' + o.k, X(o.x), Y(o.y, o.z + 3 + (on ? bob(o, 5) * 1.5 : 0)), V.s * (on ? 1.2 : .95), on && !calm ? Math.sin(V.time * 5) * .07 : 0), o]); }); return out; },
        carry(p, o, x, y, rh, s, a) { const on = o.k === M.called(); put('dish' + o.k, x, y - rh * 1.7 - s * .4, s * (on ? 1.15 : .9), a * .5); }, home(p) { const o = G.holds(p); if (o && o.k === M.called()) lead(p, Q[p.team], TEAMS[p.team].c, 3, 7, 11); },
        // Tita calls it out at the top: the dish and its name, for everybody.
        before() {
          if (sim.over()) return; const k = M.called(); if (k !== was) { was = k; at = V.time; } const s = V.s, z = Math.max(s * 3.4, Math.min(V.w * .035, 34)), t = calm ? 1 : clamp((V.time - at) / .25, 0, 1), g = t < 1 ? .7 + t * .45 : 1 + Math.max(0, .15 - (V.time - at - .25)) * 1, x = V.w / 2; c.font = `900 ${z}px ${FONT}`; const w = c.measureText(NAME[k]).width + z * 3.1, h = z * 1.9, yy = (V.head || 0) + h * .5 + 8;
          c.save(); c.translate(x, yy); c.scale(g, g); box(-w / 2 - z * .16, -h / 2 - z * .16, w + z * .32, h + z * .32, h * .6, CREAM); box(-w / 2, -h / 2, w, h, h * .5, '#7A3FF2'); put('dish' + k, -w / 2 + z * 1.15, 0, z * .27); text(NAME[k], z * .85, z * .06, z, '#fff'); c.restore();
        },
        react(e) { if (e.k === 'point') { pop[e.team] = 1; burst(e.x, e.y, 10, 24, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 32); V.jolt(.6); return true; } if (e.k === 'nope') { const k = e.x < 0 ? 0 : 1; shake[k] = 1; V.cry({ x: e.x, y: e.y + 6 }, 'NOT THAT ONE!', TEAMS[k].c, .8); return true; } return false; }
      };
    },
    candles() {
      const S = M.spots, go = S.map((L) => L.map(() => 0)), lit = (k, i) => M.isLit(k, i); let then = V.time;
      return {
        floor() {
          const dt = clamp(V.time - then, 0, .1); then = V.time; S.forEach((L, k) => L.forEach((q, i) => {
            const T = TEAMS[k], on = lit(k, i), b = sim.t > 0 && !sim.over() ? M.busy(q, on) : '', E = TEAMS[b === 'blow' ? 1 - k : k], r = M.NEAR; go[k][i] = b ? Math.min(1, go[k][i] + dt / M.takes(k, on)) : Math.max(0, go[k][i] - dt * 1.5);
            // A cake under it, and round that the ring that fills up.
            spot(q.x, q.y, r, on ? `${T.c}3a` : 'rgba(20,8,30,.22)'); ring(q.x, q.y, r, .8, on ? T.c : 'rgba(255,255,255,.75)'); if (go[k][i] > .03) { c.beginPath(); c.ellipse(X(q.x), Y(q.y), r * V.s, r * V.s * K, 0, -Math.PI / 2, -Math.PI / 2 + TAU * go[k][i]); c.lineCap = 'round'; c.lineWidth = V.s * 2.2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = V.s * 1.4; c.strokeStyle = E.c; c.stroke(); }
          }));
        },
        list() {
          const out = []; S.forEach((L, k) => L.forEach((q, i) => out.push([q.y, () => {
            const s = V.s, T = TEAMS[k], x = X(q.x), y = Y(q.y), on = lit(k, i), w = s * 3.7, h = s * 2.6; [[w + s * .7, CREAM, s * .5], [w, '#FFB3CF', 0]].forEach(([u, f, g]) => { c.beginPath(); c.ellipse(x, y - h, u, u * K, 0, Math.PI, 0); c.lineTo(x + u, y + g); c.ellipse(x, y + g, u, u * K, 0, 0, Math.PI); c.closePath(); c.fillStyle = f; c.fill(); }); c.beginPath(); c.ellipse(x, y - h, w, w * K, 0, 0, TAU); c.fillStyle = '#FFF4F8'; c.fill(); for (let j = 0; j < 5; j++) { const a = Math.PI * (.1 + j * .2), u = x + Math.cos(a) * w, v = y - h + Math.sin(a) * w * K; c.beginPath(); c.arc(u, v + s * .3, s * .62, 0, TAU); c.fill(); }
            const top = y - h - s * 5.4; put('wick', x, top + s * 2.1, s * 1.05, 0, T.c); if (on) { const b = go[k][i], a = calm ? 0 : Math.sin(V.time * 9 + i * 2 + k) * .1 + (b > .05 ? Math.sin(V.time * 34) * .3 * b : 0), z = s * 1.2 * (1 - b * .45) * (calm ? 1 : 1 + Math.sin(V.time * 13 + i) * .06); c.beginPath(); c.arc(x, top - s * 4.3, s * 4.6, 0, TAU); c.fillStyle = 'rgba(255,220,110,.28)'; c.fill(); put('fire', x, top - s * 4.2, z, a); } else if (!calm) for (let j = 0; j < 3; j++) { const u = (V.time * .5 + j / 3) % 1; c.beginPath(); c.arc(x + Math.sin(u * 7 + j) * s * .9, top - s * (3 + u * 6), s * (.5 + u * .9), 0, TAU); c.fillStyle = `rgba(230,226,240,${.65 * (1 - u)})`; c.fill(); }
          }, q]))); return out;
        },
        react(e) { if (e.k === 'point') { V.cry(e, 'WHOOSH!', TEAMS[e.team].c, .9); burst(e.x, e.y, 9, 16, ['#fff', '#DAD6E8', TEAMS[e.team].c], 24); V.jolt(.5); return true; } if (e.k === 'save' && e.id && e.id === e.by) { const p = sim.get(e.id); V.cry(e, 'LIT!', p ? TEAMS[p.team].c : GOLD, .9); burst(e.x, e.y, 9, 14, [GOLD, '#FFF1A8', '#fff'], 24); return true; } return false; }
      };
    },
    lola() {
      const SAY = [['Kumain ka na?', 'Ang laki mo na!', 'Nasaan ang nanay mo?', 'May asawa ka na?'], ['Beside me!', 'Hold my hand!']], glad = [0, 0], walk = [0, 0];
      const bub = (x, y, z, s0, col) => { c.font = `800 ${z}px ${FONT}`; const w = c.measureText(s0).width + z * 1.5, h = z * 1.85, X0 = clamp(x, w / 2 + 4, V.w - w / 2 - 4); c.beginPath(); c.moveTo(x - z * .5, y - 2); c.lineTo(x, y + z * .75); c.lineTo(x + z * .5, y - 2); c.closePath(); c.fillStyle = col; c.fill(); box(X0 - w / 2 - z * .14, y - h - z * .14, w + z * .28, h + z * .28, z * .95, col); box(X0 - w / 2, y - h, w, h, z * .85, '#fff'); text(s0, X0, y - h / 2 + z * .05, z, INK); };
      return {
        floor() {
          M.L.forEach((o, k) => { const T = TEAMS[k], g = M.goal(k), w = M.way(k), y = o.y; // where she's going: a mat with her color, and a dotted line to it
            c.save(); c.setLineDash([V.s * 1.6, V.s * 1.6]); c.lineCap = 'round'; c.beginPath(); c.moveTo(X(-g), Y(y)); c.lineTo(X(g), Y(y)); c.lineWidth = V.s * .9; c.strokeStyle = `${T.c}88`; c.stroke(); c.restore(); spot(g, y, 5, CREAM); spot(g, y, 4.4, T.c); ring(g, y, 3, .5, 'rgba(255,255,255,.8)'); if (o.wait > 0) return; const s = M.state(o), r = 9.5; spot(o.x, y, r, s === 'chat' ? 'rgba(255,59,78,.2)' : `${T.c}33`); ring(o.x, y, r, s === 'walk' ? 1.4 : .8, s === 'chat' ? '#FF3B4E' : T.c); shade({ x: o.x, y, z: 0, wait: 0 }, 3.4); if (s === 'walk') lead({ x: o.x, y }, { x: g, y }, T.c, 3, 7, 4); });
        },
        list() {
          return M.L.map((o, k) => [o.y + 3, () => { if (glad[k] > 0) glad[k] = Math.max(0, glad[k] - .02); if (o.wait > 0 && !glad[k]) return; const s = V.s, S0 = o.wait > 0 ? 'home' : M.state(o), go = S0 === 'walk' && !calm; if (go) walk[k] += .16; const x = X(o.x), y = Y(o.y, V.gz(o.x, o.y)), hop = go ? Math.abs(Math.sin(walk[k])) * s * .9 : Math.sin(Math.PI * glad[k]) * s * 3; c.save(); c.translate(x, y - s * 6.2 - hop); c.rotate(go ? Math.sin(walk[k]) * .09 : 0); c.scale((k ? -1 : 1) * s * 1.6, s * 1.6); DRAW.lola(c, TEAMS[k].c); c.restore();
            if (sim.t <= 0 || sim.over() || o.wait > 0) return; const z = Math.max(s * 2.2, Math.min(15, V.w * .02)); if (S0 === 'chat') bub(x, y - s * 16, z, SAY[0][(Math.floor(sim.t / 2.5) + k) % 4], '#FF3B4E'); else if (S0 === 'wait') bub(x, y - s * 16, z, SAY[1][k], TEAMS[k].c); }, o]);
        },
        react(e) { if (e.k === 'point') { glad[e.team] = 1; burst(e.x, e.y, 10, 24, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 32); V.cry({ x: e.x, y: e.y - 5 }, 'SALAMAT!', TEAMS[e.team].c, 1); V.jolt(.6); return true; } return false; }
      };
    },
    chairs() {
      const L = M.L, N = [0, 0];
      return {
        floor() {
          const on = M.playing() && sim.t > 0; if (on || sim.t <= 0) { const q = M.ROPE - 1.6; spot(0, 0, q, 'rgba(122,63,242,.16)'); c.save(); c.setLineDash([V.s * 2.4, V.s * 1.8]); c.lineDashOffset = calm ? 0 : -V.time * V.s * 9; ring(0, 0, q, 1.3, '#fff'); ring(0, 0, q, .8, '#7A3FF2'); c.restore(); }
          L.forEach((o) => { spot(o.x, o.y + .6, 3.6, 'rgba(20,8,30,.28)'); if (o.p) { ring(o.x, o.y, 4.4, 1.5, '#fff'); ring(o.x, o.y, 4.4, 1, TEAMS[o.p.team].c); } else if (M.open()) { const r = 4.6 + (calm ? 0 : Math.sin(V.time * 9 + o.k) * .5); ring(o.x, o.y, r, 1.5, '#fff'); ring(o.x, o.y, r, 1, GOLD); } });
        },
        list() {
          const out = L.map((o) => [o.y - (o.p ? 1.6 : 0), () => { const hop = M.playing() && !calm ? Math.abs(Math.sin(V.time * 5 + o.k)) : 0; put('chair', X(o.x), Y(o.y, V.gz(o.x, o.y)) - V.s * (4 + hop), V.s * 1.35, M.playing() && !calm ? Math.sin(V.time * 5 + o.k * 2) * .07 : 0); }, o]);
          if (M.playing() && sim.t > 0 && !sim.over()) for (let i = 0; i < 5; i++) { const u = calm ? .5 : (V.time * .45 + i / 5) % 1, a = i * 1.9; out.push([40, () => { c.globalAlpha = Math.min(1, (1 - u) * 3, u * 5); note(X(Math.cos(a) * 7) + Math.sin(u * 6 + i) * V.s * 2, Y(Math.sin(a) * 6) - V.s * (6 + u * 22), V.s * 2.6, i % 2 ? '#7A3FF2' : '#D9306D', Math.sin(u * 5 + i) * .3); c.globalAlpha = 1; }]); }
          return out;
        },
        carry() {}, home() {},
        // Who's ahead in this song, over the chairs, while everybody's sitting down.
        before() {
          if (M.playing() || sim.t <= 0 || sim.over()) return; [0, 1].forEach((k) => { N[k] = L.filter((o) => o.p && o.p.team === k).length; }); const z = clamp(V.s * 3, V.w > 900 ? 28 : 18, 34), w = z * 1.7, h = z * 1.45, x = V.w / 2, y = (V.head || 0) + h * .5 + 10; box(x - w - z * .16, y - h / 2 - z * .16, w * 2 + z * .32, h + z * .32, z * .5, CREAM); [0, 1].forEach((k) => { const i = mine() === 1 ? 1 - k : k, a = x + (i ? 0 : -w); c.beginPath(); c.roundRect(a, y - h / 2, w, h, i ? [0, z * .4, z * .4, 0] : [z * .4, 0, 0, z * .4]); c.fillStyle = TEAMS[k].c; c.fill(); put('chair', a + w * .3, y + z * .03, z * .1); text(String(N[k]), a + w * .7, y + z * .06, z * .9, '#fff'); });
        },
        react(e) { if (e.k === 'stop') { V.cry({ x: 0, y: 0 }, 'SIT!', '#E3202F', 1.5); V.jolt(1); return true; } if (e.k === 'point') { L.forEach((o) => o.p && o.p.team === e.team && burst(o.x, o.y, 8, 10, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 28)); V.jolt(.7); return true; } if (e.k === 'take') { burst(e.x, e.y, 5, 6, ['#fff', GOLD], 16); return true; } if (e.k === 'nope') { V.cry({ x: 0, y: 0 }, 'A TIE!', '#7A3FF2', 1); return true; } return e.k === 'second'; }
      };
    },
    tower() {
      const Q = M.Q, sway = [0, 0], land = [0, 0], H = 4.5;
      const pile = (q, k) => {
        const s = V.s, T = TEAMS[k], n = Math.round(G.score[k]); sway[k] *= .955; if (land[k] > 0) land[k] = Math.max(0, land[k] - .06); const x = X(q.x), y = Y(q.y), idle = calm ? 0 : Math.sin(V.time * 1.7 + k * 2) * .1, w = idle + (calm ? 0 : Math.sin(V.time * 17) * sway[k] * .6);
        // How high it has to get, as a pole with a flag on it.
        const top = y - s * (H * G.C.first + 5), px = x + (k ? 1 : -1) * s * 6.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, y); c.lineTo(px, top); c.lineWidth = s * 1.7; c.strokeStyle = CREAM; c.stroke(); c.lineWidth = s * .8; c.strokeStyle = T.c; c.stroke(); for (let i = 1; i <= G.C.first; i++) { c.beginPath(); c.moveTo(px - s * .9, y - s * (H * i + 1.6)); c.lineTo(px + s * .9, y - s * (H * i + 1.6)); c.lineWidth = s * .55; c.stroke(); } const f = (k ? -1 : 1) * s * 5.6, F = () => { c.beginPath(); c.moveTo(px, top - s * .4); c.lineTo(px + f, top + s * 1.6 + (calm ? 0 : Math.sin(V.time * 6) * s * .4)); c.lineTo(px, top + s * 3.6); c.closePath(); }; F(); c.lineJoin = 'round'; c.lineWidth = s * 1.2; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = T.c; c.fill();
        if (!n) { c.setLineDash([s * 1.2, s]); c.beginPath(); c.roundRect(x - s * 4, y - s * 5.4, s * 8, s * 6.4, s); c.lineWidth = s * .7; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]); return; }
        for (let i = 0; i < n; i++) put('crate', x + w * s * i * 1.1 + (i % 2 ? .35 : -.35) * s, y - s * (2.2 + i * H + (i === n - 1 ? land[k] * 5 : 0)), s * .98, (i % 2 ? .02 : -.03) + w * .05 * i, T.c);
      };
      return {
        floor() { Q.forEach((q, k) => { spot(q.x, q.y, q.r + 5, `${TEAMS[k].c}44`); ring(q.x, q.y, q.r + 5, .5, TEAMS[k].c); spot(q.x, q.y + .8, q.r, 'rgba(20,8,30,.3)'); }); G.things.forEach((o) => { if (o.p || o.wait > 0) return; shade(o, 3.4); if (o.z < 12) { const r = 5 + (calm ? 0 : Math.sin(V.time * 6 + o.x) * .4); ring(o.x, o.y, r, 1.5, '#fff'); ring(o.x, o.y, r, .9, GOLD); } }); },
        list() { const out = Q.map((q, k) => [q.y + 2, () => pile(q, k), q]); G.things.forEach((o) => { if (o.p || o.wait > 0 && o.z < -70) return; out.push([o.y, () => put('crate', X(o.x), Y(o.y, o.z + 2.6 + bob(o)), V.s * 1.05, o.z > 1 && !calm ? o.z * .05 : 0, '#7A3FF2'), o]); }); return out; },
        carry(p, o, x, y, rh, s, a) { put('crate', x, y - rh * 1.45 - s * .2, s * 1.02, a * .5, TEAMS[p.team].c); }, home(p) { lead(p, Q[p.team], TEAMS[p.team].c, 3, 7, 10); },
        react(e) { if (e.k === 'point') { land[e.team] = 1; burst(e.x, e.y, 6, 16, [TEAMS[e.team].c, GOLD, '#fff'], 24); return true; } if (e.k === 'crash') { sway[e.team] = 1; V.cry({ x: e.x, y: e.y - 6 }, 'CRASH!', '#E3202F', 1); burst(e.x, e.y, 10, 18, ['#DDB27C', '#C99A62', '#fff'], 30); V.jolt(1); return true; } return false; }
      };
    },
    photo() {
      let flash = 0, was = 0; const F = M.F;
      return {
        floor() {
          if (F.wait > 0) return; const r = M.RF, N = M.count(), k = N[0] === N[1] ? -1 : N[0] > N[1] ? 0 : 1, col = k < 0 ? '#7A3FF2' : TEAMS[k].c, u = clamp(F.n, 0, 1), x = X(F.x), y = Y(F.y), s = V.s;
          spot(F.x, F.y, r, 'rgba(255,255,255,.32)'); ring(F.x, F.y, r, 1.9, '#fff'); ring(F.x, F.y, r, 1.2, col); // the ring closes in until the flash
          if (sim.t > 0) { c.beginPath(); c.ellipse(x, y, r * s, r * s * K, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u); c.lineCap = 'round'; c.lineWidth = s * 2.6; c.strokeStyle = GOLD; c.stroke(); }
          // The corners of a camera.
          const a = r * s * 1.13, b = a * K, l = s * 3.4, C4 = (w, f) => { c.lineWidth = w; c.strokeStyle = f; c.lineJoin = c.lineCap = 'round'; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => { c.beginPath(); c.moveTo(x + p * a - p * l, y + q * b); c.lineTo(x + p * a, y + q * b); c.lineTo(x + p * a, y + q * b - q * l * .8); c.stroke(); }); }; C4(s * 1.9, INK); C4(s * 1.05, '#fff');
        },
        list: () => [],
        before() {
          if (flash > 0) flash = Math.max(0, flash - .045); if (sim.over() && !flash) return; const s = V.s, N = M.count(), z = clamp(s * 3.2, 18, 34);
          if (F.wait <= 0 && sim.t > 0 && !sim.over()) { const w = z * 1.5, h = z * 1.4, left = Math.ceil((1 - F.n) * 4.6), x = clamp(X(F.x), w + 6, V.w - w - 6), y = Math.max((V.head || 0) + h, Y(F.y) - M.RF * s * K - s * 13); box(x - w - z * .16, y - h / 2 - z * .16, w * 2 + z * .32, h + z * .32, z * .5, CREAM); [0, 1].forEach((k) => { const i = mine() === 1 ? 1 - k : k; c.beginPath(); c.roundRect(x + (i ? 0 : -w), y - h / 2, w, h, i ? [0, z * .4, z * .4, 0] : [z * .4, 0, 0, z * .4]); c.fillStyle = TEAMS[k].c; c.fill(); text(String(N[k]), x + (i ? w / 2 : -w / 2), y + z * .06, z * .95, '#fff'); }); if (left <= 3 && left !== was && left > 0) V.cry({ x: F.x, y: F.y }, String(left), '#7A3FF2', 1.7); was = left; }
          // Tita with her camera, next to the map.
          const q = clamp(Math.min(V.w, V.h) * .019, 4, 11), tx = V.me ? q * 5 : Math.max(q * 6, X(-sim.W.wideAt(0)) - q * 7), ty = V.me ? (V.head || 0) + q * 9 : Y(0); c.save(); c.translate(tx, ty); c.rotate(calm ? 0 : Math.sin(V.time * 2) * .03); c.scale(q, q); tita(c, clamp((F.n - .6) * 2.5, 0, 1)); c.restore();
          if (flash > 0) { c.fillStyle = `rgba(255,255,255,${(calm ? .25 : .75) * flash})`; c.fillRect(0, 0, V.w, V.h); }
        },
        react(e) { if (e.k === 'snap') { flash = 1; if (e.q > .5) V.cry(e, 'A TIE! ISA PA!', '#7A3FF2', 1.1); return true; } if (e.k === 'point') { V.cry(e, 'GOT IT!', TEAMS[e.team].c, 1.1); burst(e.x, e.y, 10, 26, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 34); return true; } return e.k === 'fresh' || e.k === 'fuse'; }
      };
    },
    jaws() {
      const roll = [0, 0], fin = () => { const f = G.things[2]; return { x: f.x, y: f.y, a: Math.atan2(f.y, f.x), way: Math.sign(-f.vx * f.y + f.vy * f.x) || 1, hungry: f.n > .5 ? 1 : 0 }; };
      const one = (o, k) => { const s = V.s, r = M.RB * s, x = X(o.x), y = Y(o.y, o.z + (o.wait > 0 ? 0 : V.gz(o.x, o.y))) - r * .7, T = TEAMS[k]; c.save(); c.translate(x, y); panda(c, r * 1.05, 'roll', Math.sin(roll[k]) * .5, V.time); c.restore();
        // Its headband says whose it is.
        c.save(); c.translate(x, y); c.rotate(Math.sin(roll[k]) * .5); c.lineCap = 'round'; c.beginPath(); c.arc(0, -r * .05, r * .93, -2.5, -.64); c.lineWidth = r * .36; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * .24; c.strokeStyle = T.c; c.stroke(); c.beginPath(); c.moveTo(r * .74, -r * .6); c.lineTo(r * 1.15, -r * .95); c.moveTo(r * .74, -r * .6); c.lineTo(r * 1.25, -r * .5); c.lineWidth = r * .26; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * .16; c.strokeStyle = T.c; c.stroke(); c.restore(); };
      const gone = (y) => M.B.forEach((o, k) => { if (o.wait > 0 && o.z > -58 && (o.y > 0) === y) one(o, k); });
      return {
        floor(dt) {
          const f = fin(); M.B.forEach((o, k) => { const v = Math.hypot(o.vx, o.vy); roll[k] += (o.vx >= 0 ? 1 : -1) * v / M.RB * dt; if (o.wait > 0) return; shade(o, M.RB); ring(o.x, o.y, M.RB + 1.2, 1.5, '#fff'); ring(o.x, o.y, M.RB + 1.2, .9, TEAMS[k].c); lead(o, f, TEAMS[k].c, 3, M.RB + 4, 9, 1.5); });
          // Where it bites: a red piece of the edge.
          const w = G.C.bite * .8, d = Math.hypot(f.x, f.y) || 1, g = f.a; c.lineCap = 'round'; [[1.9, '#fff'], [1.15, '#FF3B4E']].forEach(([l, col]) => { c.beginPath(); for (let i = -6; i <= 6; i++) { const u = g + i / 6 * w / d; let q = d; for (let j = 0; j < 14 && !sim.W.solid(Math.cos(u) * q, Math.sin(u) * q, Math.max(0, sim.t)); j++) q -= .7; const x = X(Math.cos(u) * (q - 1)), y = Y(Math.sin(u) * (q - 1)); c[i > -6 ? 'lineTo' : 'moveTo'](x, y); } c.lineWidth = l * V.s * (f.hungry && !calm ? 1.25 + .2 * Math.sin(V.time * 16) : 1); c.strokeStyle = col; c.stroke(); });
        },
        list: () => M.B.map((o, k) => (o.wait > 0 ? null : [o.y + 1, () => one(o, k), o])).filter(Boolean),
        behind() { const f = fin(); if (f.y <= 0) shark(f); gone(false); }, before() { const f = fin(); gone(true); if (f.y > 0) shark(f); },
        react(e) { if (e.k === 'point') { bite(e); V.cry(e, 'CHOMP!', TEAMS[e.team].c, 1.2); burst(e.x * .95, e.y * .95, 4, 34, [TEAMS[e.team].c, '#8FD8FF', '#fff', GOLD], 38); V.jolt(1.4); return true; } if (e.k === 'chomp' && !e.id) return true; return false; }
      };
    },
    videoke() {
      const notes = []; let since = 0, wave = 0, at = null;
      return {
        floor(dt) {
          M.Q.forEach((Q, k) => {
            const o = G.things[0], p = o.p && M.sings(o.p) && o.p.team === k ? o.p : null, T = TEAMS[k], r = Q.r, beat = calm || !p ? 0 : Math.max(0, Math.sin(V.time * 7.5 + k * 2)); spot(Q.x, Q.y + 1.1, r + 1.5, 'rgba(20,8,30,.28)'); spot(Q.x, Q.y + .55, r + 1.1, '#3A2299'); spot(Q.x, Q.y, r + 1.1, CREAM); spot(Q.x, Q.y, r + .5, T.c); spot(Q.x, Q.y, r - .6, '#4B34B8'); spot(Q.x, Q.y, r * .7, '#5F49D6'); spot(Q.x, Q.y, r * .4, '#7F6BF0');
            // The lamps round the edge go on one after the other.
            for (let i = 0; i < 14; i++) { const a = i * TAU / 14, on = (i + Math.floor(V.time * 6)) % 3 === 0; ball(X(Q.x + Math.cos(a) * r), Y(Q.y + Math.sin(a) * r), V.s * (on && p ? .62 : .44), on && p ? '#fff' : GOLD); }
            if (beat > .1) ring(Q.x, Q.y, r * (.45 + beat * .25), .4, 'rgba(255,255,255,.4)'); if (p) { spot(p.x, p.y, 5.2, 'rgba(255,240,170,.75)'); ring(p.x, p.y, 5.2, .8, GOLD); if (o.n >= 1) ring(p.x, p.y, M.LOUD * (calm ? 1 : .94 + .06 * Math.sin(V.time * 12)), .6, 'rgba(255,212,59,.8)'); }
          });
          const m = G.things[0]; if (m.p) { if (!M.sings(m.p)) { ring(m.p.x, m.p.y, 5.2, 1.5, '#fff'); ring(m.p.x, m.p.y, 5.2, .9, GOLD); } } else if (m.wait <= 0) { shade(m, 3); const r = 5 + (calm ? 0 : Math.sin(V.time * 6) * .6); ring(m.x, m.y, r, 1.6, '#fff'); ring(m.x, m.y, r, 1, GOLD); }
          if (wave > 0 && at) { const u = 1 - wave / .5; [0, .16, .32].forEach((d) => { const v = clamp(u * 1.3 - d, 0, 1); if (v > 0 && v < 1) ring(at.x, at.y, M.LOUD * (.25 + v), 1.5 * (1 - v) + .3, `rgba(255,255,255,${1 - v})`); }); wave -= dt; }
        },
        list(dt) {
          const s = V.s, L = [], some = !calm && (since += dt) > .3; if (some) since = 0;
          M.Q.forEach((Q, k) => {
            const o = G.things[0], p = o.p && M.sings(o.p) && o.p.team === k ? o.p : null, T = TEAMS[k], tv = M.tv[k]; L.push([tv.y + 2, () => {
              const x = X(tv.x), y = Y(tv.y), w = s * 10.5, h = s * 13, hop = calm || !p ? 0 : Math.abs(Math.sin(V.time * 7.5 + k * 2)) * s * .35, B = (a, b, q, z, rr, f) => { c.beginPath(); c.roundRect(a, b, q, z, rr); c.fillStyle = f; c.fill(); };
              c.beginPath(); c.ellipse(x, y + s, w * .62, s * 1.6, 0, 0, TAU); c.fillStyle = 'rgba(20,8,30,.3)'; c.fill(); B(x - w / 2 - s * .5, y - h - s * .5 - hop, w + s, h + s * 1.5 + hop, s * 1.3, CREAM); B(x - w / 2, y - h - hop, w, h + hop + s * .5, s, T.c); B(x - w / 2 + s * .6, y - h + s * .6 - hop, w - s * 1.2, h * .52, s * .6, '#1E1B5E');
              // On the screen: how many songs they've sung, and how far this one is.
              const my = y - h + s * .6 + h * .26 - hop, u = G.score[k] >= G.C.first ? 1 : (G.score[k] + 1e-6) % 1; text(String(Math.floor(G.score[k] + 1e-6)), x, my - s * .5, s * 4.4, p ? '#fff' : 'rgba(255,255,255,.55)'); B(x - w * .36, my + s * 2, w * .72, s * .8, s * .4, 'rgba(255,255,255,.3)'); if (u > .02) B(x - w * .36, my + s * 2, w * .72 * u, s * .8, s * .4, T.hi);
              [-1, 1].forEach((q) => { ball(x + q * w * .25, y - h * .2, s * 1.6, 'rgba(20,8,30,.35)'); ball(x + q * w * .25, y - h * .2, s * (p && !calm ? .85 + .25 * Math.sin(V.time * 15) : .85), T.hi); }); ball(x, y - h * .27, s * .5, GOLD);
            }, tv]);
            if (p && some) notes.push({ x: p.x, y: p.y, z: 15, w: (k ? 1 : -1) * (6 + Math.random() * 6), age: 0, col: T.c });
          });
          // The one mic: it stands up when it lies there, and an arrow over it says so.
          const m = G.things[0]; if (!m.p && m.wait <= 0) L.push([m.y, () => { const x = X(m.x), y = Y(m.y, m.z) - s * (4.2 + bob(m, 4) * 1.2); put('mic', x, y, s * 1.5, m.z > 0 ? V.time * 9 : .35); if (m.z > 3) return; const y1 = y - s * 8, line = () => { c.beginPath(); c.moveTo(x - s * 2, y1 - s * 1.7); c.lineTo(x, y1); c.lineTo(x + s * 2, y1 - s * 1.7); c.stroke(); }; c.lineJoin = c.lineCap = 'round'; c.lineWidth = s * 2.5; c.strokeStyle = '#fff'; line(); c.lineWidth = s * 1.4; c.strokeStyle = '#7A3FF2'; line(); }, m]);
          for (let i = notes.length - 1; i >= 0; i--) if ((notes[i].age += dt) > 1.3) notes.splice(i, 1); if (notes.length) L.push([999, () => notes.forEach((q) => { const u = q.age / 1.3; c.globalAlpha = Math.min(1, (1 - u) * 2.5); note(X(q.x + q.w * u + Math.sin(u * 7) * 1.2), Y(q.y, q.z + u * 13), V.s * 2.1, q.col, Math.sin(u * 8) * .3); c.globalAlpha = 1; })]); return L;
        },
        home(p) { if (!M.sings(p)) lead(p, M.Q[p.team], TEAMS[p.team].c, 3, 7, 9); },
        // On the stage it's up at the mouth and swings along. On the way there it's high over the head, for everybody to see.
        carry(p, o, x, y, rh, s, g) { if (!M.sings(p)) { put('mic', x, y - rh * 1.7 - s, s * 1.35, (g || 0) + .35 + (calm ? 0 : Math.sin(V.time * 10) * .15)); return; } const a = Math.cos(p.dir) >= 0 ? 1 : -1; put('mic', x + a * rh * .95, y + rh * .75, s * .95, -a * (.55 + (calm ? 0 : Math.sin(V.time * 7.5) * .12))); if (o.n >= 1 && !calm) { const b = .5 + .5 * Math.sin(V.time * 12); c.globalAlpha = .55 + b * .45; for (let i = 0; i < 3; i++) { const g = -Math.PI / 2 + (i - 1) * .6; c.beginPath(); c.moveTo(x + Math.cos(g) * rh * 1.35, y + Math.sin(g) * rh * 1.35); c.lineTo(x + Math.cos(g) * rh * (1.65 + b * .2), y + Math.sin(g) * rh * (1.65 + b * .2)); c.lineCap = 'round'; c.lineWidth = s * .9; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = s * .55; c.strokeStyle = GOLD; c.stroke(); } c.globalAlpha = 1; } },
        react(e) { if (e.k === 'birit') { wave = .5; at = { x: e.x, y: e.y }; const p = sim.get(e.id); V.cry(e, 'BIRIT!', p ? TEAMS[p.team].c : '#7A3FF2', 1); burst(e.x, e.y, 12, 24, [GOLD, '#fff', '#A67BFF'], 40); V.jolt(1.1); return true; } if (e.k === 'take') { burst(e.x, e.y, 12, 14, ['#A67BFF', '#fff', GOLD], 22); const p = sim.get(e.id); if (p) V.cry(e, 'GOT THE MIC!', TEAMS[p.team].c, .9); return true; } if (e.k === 'point') { V.cry(e, 'BRAVO!', TEAMS[e.team].c, 1); burst(e.x, e.y, 10, 30, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 34); return true; } return e.k === 'second'; } // the number on the screen counts already
      };
    }
  };
  const A = LOOK[G.kind](), none = () => {}; return { carry: none, home: none, behind: none, before: none, list: () => [], react: () => false, ...A, floor() { if (A.floor) A.floor(); seek(); } };
}
