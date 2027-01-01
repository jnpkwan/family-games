// Brink: what scores, in every round the same way. On the card before the round (scoreCard), on the floor where it counts (a +1 in the color of whoever gets it, only while somebody can get it there), and over whoever just did it.
import { TEAMS } from './shove-art.js';
import { goalOf, needs } from './shove-goals.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// The card: is there a mission or is it only shoving, the one thing that scores, what a shove is good for, and how many points it takes. o.head = Round 2, o.note = what the floor does, n = how many play.
export const scoreCard = (T, r, n, o) => { const g = goalOf(r.g); if (!g.up) return `<p>${o.head}</p><h1>${g.name}</h1><p><b>${g.say}</b></p><p>${o.note}</p>`; return `<p class="gk"><span>${o.head}</span><b class="gk-b${g.just ? ' just' : ''}">${g.just ? 'No mission, just shove' : 'Mission'}</b></p><h1>${g.name}</h1><p class="gp"><b class="gp-b">+1</b><span>${g.up}</span></p><p class="gs">${g.shove}</p><p class="gf"><b>First to ${needs(T, r.g, n)} points wins the round.</b> ${o.note}</p>`; };

export function makePlus({ c, X, Y, gz, sim, me, calm }) {
  const G = sim.goal, M = G.M || {}, W = sim.W, all = (k) => sim.P.filter((p) => p.team === k && p.how === 'u'), has = (k, f = () => true) => all(k).some((p) => { const o = G.holds(p); return o && f(o, p); }), foot = (q, k) => ({ x: q.x, y: q.y + q.r + 3.4, k });
  const out = (b) => { const d = Math.hypot(b.x, b.y) || 1, x = b.x / d, y = b.y / d; let q = d; while (q < 78 && W.solid(x * q, y * q, sim.t)) q += 1; return { x: x * (q - 3), y: y * (q - 3) }; }, both = (f) => [0, 1].flatMap((k) => f(k) || []), yards = (L, f) => both((k) => (has(k, f && ((o) => f(o, k))) ? foot(L[k], k) : null));
  // Where it scores right now, and for which team (k).
  const WHERE = {
    pack: () => yards(G.boxes), lechon: () => yards(M.Q), tower: () => yards(M.Q), halo: () => yards(M.Q, (o, k) => M.kindOf(o) === M.next(k)), potluck: () => yards(M.Q, (o) => o.k === M.called()), feed: () => both((k) => (has(k) ? { x: M.B.x + (k ? 5 : -5), y: M.B.y + M.RB + 3, k } : null)),
    videoke: () => both((k) => (has(k, (o, p) => !M.sings(p)) ? foot(M.Q[k], k) : null)), lola: () => M.L.filter((o) => o.wait <= 0).map((o) => ({ x: M.goal(o.k), y: o.y + 7, k: o.k })),
    captain: () => M.stars.filter((o) => o.wait <= 0 && o.z < 8).map((o) => { const p = me && sim.get(me); return { x: o.x, y: o.y + 6.4, k: p ? p.team : -1, n: p && M.is(p) ? 2 : 1 }; }),
    candles: () => both((k) => M.spots[1 - k].filter((q, i) => M.isLit(1 - k, i) && M.busy(q, true)).map((q) => ({ x: q.x, y: q.y + 8.4, k }))), chairs: () => (M.open() ? M.L.filter((o) => o.p).map((o) => ({ x: o.x, y: o.y + 6, k: o.p.team })) : []), photo: () => (M.F.wait > 0 ? [] : sim.P.filter((p) => p.how === 'u' && Math.hypot(p.x - M.F.x, p.y - M.F.y) < M.RF).map((p) => ({ x: p.x, y: p.y + 4.6, k: p.team, mini: 1 }))),
    jaws: () => M.B.filter((b) => b.wait <= 0).map((b) => Object.assign(out(b), { k: 1 - G.things.indexOf(b) })), ball: () => (G.things[0].wait > 0 ? [] : both((k) => ({ x: (k ? -1 : 1) * W.wideAt(Math.max(0, sim.t)) * .9, y: 0, k }))), brawl: () => sim.P.filter((p) => p.how === 'h' && p.hang).map((p) => ({ x: p.hang.x - p.hang.ox * 2, y: p.hang.y - p.hang.oy * 2, k: 1 - p.team }))
  };
  let time = 0; const pops = [];
  const write = (x, y, z, t, col, a = 1) => { c.globalAlpha = a; c.font = `900 ${z}px "Google Sans Flex",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .34; c.strokeStyle = '#fff'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); c.globalAlpha = 1; };
  const pill = (x, y, z, t, col) => { const w = z * (t.length > 2 ? 2.5 : 1.95), h = z * 1.4; [[z * .17, '#fff'], [0, col]].forEach(([e, f]) => { c.beginPath(); c.roundRect(x - w / 2 - e, y - h / 2 - e, w + e * 2, h + e * 2, h / 2 + e); c.fillStyle = f; c.fill(); }); c.font = `900 ${z}px "Google Sans Flex",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(t, x, y + z * .06); };
  return {
    // On a phone only what my own team can get. On the big screen both.
    draw(s, dt) {
      time += dt; const mine = me && sim.get(me), f = WHERE[G.kind]; if (f && sim.t > 0 && !sim.over()) f().forEach((o) => { if (mine && o.k >= 0 && o.k !== mine.team) return; const z = clamp(s * (o.mini ? 1.9 : 2.7), o.mini ? 10 : 13, 34) * (calm ? 1 : 1 + .06 * Math.sin(time * 6 + o.x)); pill(X(o.x), Y(o.y, gz(o.x, o.y)), z, `+${o.n || 1}`, o.k < 0 ? '#7A3FF2' : TEAMS[o.k].c); });
      for (let i = pops.length - 1; i >= 0; i--) { const o = pops[i]; if ((o.age += dt) > o.life) { pops.splice(i, 1); continue; } const u = o.age / o.life, g = calm || u > .2 ? 1 : 1.9 - u * 4.5; write(X(o.x), Y(o.y, 15 + (calm ? 0 : u * 9)), clamp(s * o.z, 16, 90) * g, o.t, o.c, clamp((1 - u) * 4, 0, 1)); }
    },
    // Somebody scored. Mine is the biggest. A second on the mic or with the crown is a small one.
    react(e) { if (e.k !== 'point' && e.k !== 'second' || e.team === undefined) return; if (e.k === 'second' && !goalOf(G.kind).ticks) return; const p = e.id && sim.get(e.id), own = me && e.id === me, tick = e.k === 'second', at = p && ['u'].includes(p.how) ? p : e; if (pops.length < 24) pops.push({ x: at.x, y: at.y, t: `+${e.m || 1}`, c: TEAMS[e.team].c, z: tick ? 3.4 : own ? 6.6 : 5, age: 0, life: tick ? .7 : 1.3 }); }
  };
}
