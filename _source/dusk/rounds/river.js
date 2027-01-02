// Lantern river. Each team has its own lanterns on the water. They drift down from the mountains, and a tap is a puff of air that pushes them away from it: your own around the rocks and home, theirs into the rocks.
// Two lanterns of a team that touch tie up into a raft. It's worth more than they were apart, but heavy: it takes two of the team to push it well.
// Up where it's `safe` nobody can touch them yet, so a lantern always gets a start.
export const RR = { top: .26, safe: .345, end: .645, r: .037, flow: .034, reach: .115, puff: .115, drag: 1.7, rock: .036, tie: .062, part: .058, bonus: 1.35, most: 4 };
/** The river: its middle and half its width at a height. It comes from far away, so everything up there is small. */
export const course = (G, y) => { const k = Math.max(0, Math.min(1, (y - RR.top) / (RR.end - RR.top))), s = Math.min(1, G.W / 1.78); return { x: G.left + G.W / 2 + Math.sin(k * 4.4 + .5) * .085 * s * (1 - k * .35), w: (.2 + .3 * k ** 1.1) * s, s: .68 + .42 * k }; };
export function river(G) {
  const { T, span, emit } = G, S = { id: 'river', things: [], rocks: [], home: [] }; let next = [0, 0];
  S.start = (t) => { next = [t + .3, t + .5]; S.rocks = []; for (let i = 0; i < 6; i++) { const y = .405 + i * .039; let u = 0; for (let k = 0; k < 9; k++) { u = span(-.72, .72); if (!S.rocks.some((q) => Math.abs(q.y - y) < .09 && Math.abs(q.u - u) < .5)) break; } const c = course(G, y); S.rocks.push({ u, y, x: c.x + u * c.w, r: RR.rock * c.s, kind: i % 3 }); } };
  S.rest = () => {};
  const size = (f) => RR.r * course(G, f.y).s * (1 + .32 * (f.n - 1)); S.size = size;
  const gone = (f) => S.things.splice(S.things.indexOf(f), 1);
  S.step = (t, dt) => {
    for (const k of [0, 1]) { const mine = S.things.filter((f) => f.team === k), n = Math.max(1, G.team(k).length, G.team(1 - k).length), most = Math.round(Math.min(7, 2.2 + n * .55) * (G.rush(t) ? 1.3 : 1)); if (t < next[k] || mine.length >= most) continue; const c = course(G, RR.top); S.things.push({ id: G.id(), team: k, n: 1, x: c.x + span(-.8, .8) * c.w, y: RR.top, vx: 0, vy: 0, by: {}, t0: t, a: span(0, 6), stuck: 0 }); next[k] = t + Math.max(.5, 5 / most) * span(.8, 1.2); }
    for (const f of S.things.slice()) {
      if (!S.things.includes(f)) continue; const c = course(G, f.y), k = Math.min(1, RR.drag * dt), flow = (f.y < RR.safe ? 3.2 : 1) * RR.flow * c.s * (1 + Math.min(1, (t - f.t0) * .04)), r = size(f), ahead = course(G, f.y + .01); f.vx -= f.vx * k; f.vy += (flow - f.vy) * k; f.x += f.vx * dt + (ahead.x - c.x) * 100 * Math.max(0, f.vy) * dt + (f.x - c.x) / c.w * (ahead.w - c.w) * 100 * Math.max(0, f.vy) * dt; f.y = Math.max(RR.top, f.y + f.vy * dt);
      const q = course(G, f.y); if (Math.abs(f.x - q.x) > q.w - r) { const s = Math.sign(f.x - q.x); f.x = q.x + s * (q.w - r); if (f.vx * s > 0) f.vx *= -.35; }
      const hit = S.rocks.find((o) => Math.hypot(o.x - f.x, (o.y - f.y) * 1.25) < o.r + r * .55); if (hit && t - f.t0 > .6) { gone(f); emit({ type: 'sunk', f, x: f.x, y: f.y, team: f.team, by: Object.keys(f.by).filter((o) => G.people[o] && G.people[o].team !== f.team && t - f.by[o] < 2.5) }); continue; }
      const mate = f.n < RR.most && S.things.find((o) => o !== f && o.team === f.team && o.n + f.n <= RR.most && Math.hypot(o.x - f.x, o.y - f.y) < RR.tie * c.s + (size(o) + r) * .35); if (mate) { mate.n += f.n; mate.x = (mate.x + f.x) / 2; mate.y = (mate.y + f.y) / 2; mate.vx = (mate.vx + f.vx) / 2; mate.vy = (mate.vy + f.vy) / 2; Object.assign(mate.by, f.by); gone(f); emit({ type: 'raft', f: mate, x: mate.x, y: mate.y, team: f.team }); continue; }
      if (f.y < RR.end) continue; gone(f); const by = Object.keys(f.by).filter((o) => t - f.by[o] < 8); emit({ type: 'home', f, team: f.team, x: f.x, y: f.y, t, ...G.turn(f.team, f.x, { part: RR.part * f.n * (f.n > 1 ? RR.bonus : 1) }, by) });
    }
  };
  S.tap = (p, x, y, t) => {
    let first = null; for (const f of S.things) { if (f.y < RR.safe) continue; const dx = f.x - x, dy = Math.max(f.y - size(f) * 1.3, Math.min(f.y, y)) - y, d = Math.hypot(dx, dy), far = RR.reach * (.75 + .35 * course(G, f.y).s) + size(f); if (d > far) continue; f.by[p.pid] = t; first = first || f; const q = d < .008 ? [0, 1] : [dx / d, dy / d], two = f.n > 1 && G.mates(f, p.team, t).length < 2, k = RR.puff * course(G, f.y).s * (1 - .45 * d / far) * (two ? .4 : 1) * (1 + .7 * G.behind(p.team)) * G.force(p); f.vx += q[0] * k; f.vy += q[1] * k * (q[1] < 0 ? .45 : .8); f.wig = t; }
    if (!first) return ''; p.at = first.id; p.atT = t; emit({ type: 'puff', pid: p.pid, f: first, x, y }); return 'puff';
  };
  S.splash = (b, t) => { const f = S.things.filter((o) => o.team !== b.team && Math.hypot(o.x - b.x, o.y - b.y) < T.splash).sort((a, c) => c.n - a.n)[0]; if (!f) return; if (f.n > 1) { f.n--; emit({ type: 'raft', f, x: f.x, y: f.y, team: f.team, less: true }); } else { gone(f); emit({ type: 'sunk', f, x: f.x, y: f.y, team: f.team, by: [b.pid], wet: true }); } };
  // The computer looks after the lanterns of its team that are closest to trouble or to home, and now and then it blows one of theirs at a rock.
  const rockNear = (f) => S.rocks.filter((o) => o.y > f.y - .01 && o.y - f.y < .12).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
  S.think = (b, p, t, { mates, rnd, B }) => { const L = S.things.filter((f) => f.y > RR.safe).map((f) => { const own = f.team === p.team, o = rockNear(f), d = o ? Math.hypot(o.x - f.x, o.y - f.y) : 1; return { f, w: (own ? .75 + f.n * .2 + (f.y - RR.top) : d < .16 ? .95 : .25) - Math.hypot(f.x - b.x, f.y - b.y) * .9 + (f.id === b.goal ? .3 : 0) + rnd() * .5 - (f.n > 1 ? 0 : mates.filter((m) => m.bot && B[m.pid] && B[m.pid].goal === f.id).length * .3) }; }).sort((a, c) => c.w - a.w); b.goal = L[0] ? L[0].f.id : null; };
  S.spot = (b, p, t) => {
    const f = S.things.find((o) => o.id === b.goal); if (!f) return null; const s = course(G, f.y).s, o = rockNear(f), q = .055 * s; if (f.team !== p.team) { if (!o) return { x: f.x, y: f.y + q, tap: true, near: .05, wobble: .4 }; const a = Math.atan2(o.y - f.y, o.x - f.x); return { x: f.x - Math.cos(a) * q, y: f.y - Math.sin(a) * q, tap: true, near: .05, wobble: .4 }; }
    const mate = S.things.find((m) => m !== f && m.team === f.team && m.n + f.n <= RR.most && Math.hypot(m.x - f.x, m.y - f.y) < .2), side = o && Math.abs(o.x - f.x) < o.r + size(f) + .05 ? Math.sign(f.x - o.x || 1) : mate ? Math.sign(mate.x - f.x) * .6 : 0; return { x: f.x - side * q * 1.1, y: f.y - q * (Math.abs(side) === 1 ? .35 : .9), tap: true, near: .05, wobble: .4 };
  };
  S.target = (p) => S.things.filter((f) => f.team !== p.team && f.y > .42).sort((a, b) => b.n - a.n)[0] || null;
  return S;
}
