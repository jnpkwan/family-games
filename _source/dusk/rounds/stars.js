// Falling star. Stars hang in the sky, and each team pulls them over to its own side. A tap is a tug, and tugs count for more when teammates tug at the same time. A thumb that stays down holds on: while you hold a star, the others can hardly move it.
// The giant star hardly moves for one. Two or more of a team have to be at it.
export const SR = { r: .055, big: .095, reach: .13, tug: .042, heave: .45, pull: .05, drag: 1.5, goal: .24, part: .11, half: .06, bigPart: .25, hangs: 11, sync: .5, bigs: [20, 46] };
export function stars(G) {
  const { span, emit } = G, S = { id: 'stars', grip: true, things: [] }; let next = 0, bigs = [], row = 0; const mid = () => G.left + G.W / 2;
  S.start = (t) => { next = t + .3; bigs = SR.bigs.slice(); }; S.rest = () => {};
  const holders = (f, k) => G.live().filter((p) => p.holds && p.grab === f.id && (k === undefined || p.team === k)); S.holders = holders;
  const add = (t, big) => { const f = { id: G.id(), big: !!big, r: big ? SR.big : SR.r, x: mid() + (big ? 0 : (row % 2 ? 1 : -1) * span(.02, .24)), y: big ? .36 : .2 + (row++ % 3) * .125 + span(-.02, .02), y0: 0, vx: 0, t0: t, by: {}, hang: big ? 17 : SR.hangs, a: span(0, 6), tugT: -9 }; f.y0 = f.y; S.things.push(f); return f; };
  const fall = (f, k, part, t) => { S.things.splice(S.things.indexOf(f), 1); G.live().forEach((p) => { if (p.grab === f.id) p.grab = null; }); if (k < 0) { emit({ type: 'faded', f, x: f.x, y: f.y }); return; } const by = Object.keys(f.by).filter((o) => t - f.by[o] < 6), L = G.turn(k, f.x, { part }, by); emit({ type: 'fell', f, team: k, x: f.x, y: f.y, t, ...L }); };
  S.step = (t, dt) => {
    const into = t - G.t0, n = G.live().length, most = Math.round(Math.min(6, 1.4 + n * .28) * (G.rush(t) ? 1.35 : 1)); if (t >= next && S.things.filter((f) => !f.big).length < most) { add(t); next = t + Math.max(.4, 4 / most) * span(.7, 1.2); } if (bigs.length && into > bigs[0] && n > 1) { bigs.shift(); emit({ type: 'bigUp', f: add(t, true) }); }
    for (const f of S.things.slice()) {
      const H = [holders(f, 0), holders(f, 1)]; H.forEach((L, k) => { L.forEach((p) => { f.by[p.pid] = t; }); if (L.length && (!f.big || G.mates(f, k, t).length > 1)) f.vx += (k ? 1 : -1) * SR.pull * L.length * dt * (1 + .7 * G.behind(k)); }); f.vx -= f.vx * Math.min(1, SR.drag * dt); f.x += f.vx * dt; const age = (t - f.t0) / f.hang; f.y = f.y0 + Math.max(0, age - .55) * .28 * (f.big ? .7 : 1);
      if (f.x < G.left + SR.goal) fall(f, 0, f.big ? SR.bigPart : SR.part, t); else if (f.x > G.left + G.W - SR.goal) fall(f, 1, f.big ? SR.bigPart : SR.part, t); else if (age > 1) fall(f, Math.abs(f.x - mid()) < .07 ? -1 : f.x < mid() ? 0 : 1, f.big ? SR.bigPart * .6 : SR.half, t);
    }
  };
  const nearest = (x, y) => S.things.map((f) => ({ f, d: Math.hypot(f.x - x, f.y - y) - f.r })).filter((o) => o.d < SR.reach - .04).sort((a, b) => a.d - b.d)[0];
  S.hold = (p, t) => { const q = nearest(p.x, p.y); p.grab = q ? q.f.id : null; if (q) { q.f.by[p.pid] = t; emit({ type: 'grab', pid: p.pid, f: q.f, x: p.x, y: p.y }); } }; S.let = (p) => { p.grab = null; };
  S.tap = (p, x, y, t) => {
    const q = nearest(x, y); if (!q) return ''; const f = q.f, k = p.team, together = Object.keys(f.by).filter((o) => o !== p.pid && G.people[o] && G.people[o].team === k && t - f.by[o] < SR.sync && !G.people[o].holds).length; f.by[p.pid] = t; p.at = f.id; p.atT = t; const alone = f.big && G.mates(f, k, t).length < 2;
    const held = holders(f, 1 - k).length, d = SR.tug * (1 + SR.heave * Math.min(3, together)) * (held ? Math.max(.25, .5 - .1 * (held - 1)) : 1) * (f.big ? (alone ? .15 : .5) : 1) * (1 + .7 * G.behind(k)) * G.force(p); f.vx += (k ? 1 : -1) * d; f.tugT = t; f.tugK = k; f.heave = together ? t : f.heave; if (alone) { emit({ type: 'alone', pid: p.pid, f, x, y }); return 'alone'; } emit({ type: 'tug', pid: p.pid, f, x, y, together, held }); return together ? 'heave' : 'tug';
  };
  // The computer: one of them holds on, the others tug, and they like to go where a teammate already is.
  S.think = (b, p, t, { mates, rnd, B }) => { const L = S.things.map((f) => { const near = (f.x - mid()) * (p.team ? 1 : -1), with1 = G.mates(f, p.team, t).length; return { f, w: (f.big ? .5 : .3) + (near < -.2 ? .35 : 0) + (near > .3 ? .35 : 0) + Math.min(2, with1) * .18 - (with1 > 2 && !f.big ? .5 : 0) - Math.hypot(f.x - b.x, f.y - b.y) * .6 + (f.id === b.goal ? .35 : 0) + rnd() * .45 }; }).sort((a, c) => c.w - a.w); const g = L[0] ? L[0].f : null; if (!g || g.id !== b.goal) b.hold = false; b.goal = g ? g.id : null; if (g) { const mine = holders(g, p.team).filter((o) => o !== p).length, foes = G.mates(g, 1 - p.team, t).length; b.hold = b.hold ? foes > 0 && rnd() < .85 : !mine && foes > 0 && G.mates(g, p.team, t).length > 1 && rnd() < .4; } };
  S.spot = (b, p) => { const f = S.things.find((o) => o.id === b.goal); return f ? { x: f.x, y: f.y, tap: !b.hold, hold: !!b.hold, near: .08, spread: f.r * .8, wobble: .6 } : null; };
  return S;
}
