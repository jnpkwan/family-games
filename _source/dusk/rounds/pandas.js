// Panda airlift. Sleepy pandas float down on paper lanterns. A tap is a puff of air: it blows every panda near it away from where it was, so they can be kept up and blown over to your own hill, and the others blow them back.
// Gold's hill is on the left, Blue's on the right, and in the middle is mud. Water puts a lantern out, and then that panda drops into the mud, which it likes very much, but it lights nothing.
// The big one is heavy: one alone hardly moves it, two of a team who blow together do.
// Beside the lantern is as good as beside the panda: what counts is how far the tap is from the whole of it.
export const PR = { r: .062, big: .092, top: .33, reach: .17, puff: .15, lift: .62, drag: 1.25, sink: .05, tired: .0065, out: .5, mud: .17, ground: .735, part: .11, bigPart: .26, bigs: [17, 38, 56] };
// puff = how hard one tap blows, lift = how much of it upward counts, sink = how fast they come down, and each second in the air they get a little heavier (tired). part = how much of the valley one of them lights.
export function pandas(G) {
  const { T, span, emit } = G, mid = () => G.left + G.W / 2; let next = 0, bigs = [], lastX = 0;
  const S = { id: 'pandas', things: [], home: [], start(t) { next = t + .2; bigs = PR.bigs.slice(); }, rest() {} };
  const sideOf = (x) => (x < mid() - PR.mud ? 0 : x > mid() + PR.mud ? 1 : -1);
  const add = (t, big) => { let x = 0; for (let i = 0; i < 8; i++) { x = mid() + span(-.34, .34); if (Math.abs(x - lastX) > .16) break; } lastX = x; if (big) x = mid(); const f = { id: G.id(), big: !!big, r: big ? PR.big : PR.r, x, y: -.1, vx: 0, vy: .3, inside: false, t0: t, lit: true, by: {}, a: span(0, 6), pushed: -1, pushT: -9 }; S.things.push(f); return f; };
  S.step = (t, dt) => {
    const into = t - G.t0, n = G.live().length, L = S.things, most = Math.round(Math.min(9, 2.6 + n * .4) * (G.rush(t) ? 1.3 : 1));
    if (t >= next && L.filter((f) => !f.big).length < most) { add(t); next = t + Math.max(.25, 3.4 / most) * span(.7, 1.3); }
    if (bigs.length && into > bigs[0] && n > 1) { bigs.shift(); emit({ type: 'bigUp', f: add(t, true) }); }
    for (const f of L.slice()) {
      const age = t - f.t0, sink = f.lit ? PR.sink * (f.big ? .7 : 1) + age * PR.tired : PR.out, k = Math.min(1, PR.drag * dt); f.vx -= f.vx * k; f.vy += (sink - f.vy) * (f.lit ? k : Math.min(1, 4 * dt)); if (!f.inside) { f.vx = 0; f.vy = .34; if (f.y > PR.top) { f.inside = true; f.vy = .12; } } f.x += f.vx * dt; f.y += f.vy * dt;
      const a = G.left + f.r, b = G.left + G.W - f.r; if (f.x < a) { f.x = a; f.vx = Math.abs(f.vx) * .5; } if (f.x > b) { f.x = b; f.vx = -Math.abs(f.vx) * .5; } if (f.inside && f.y < PR.top) { f.vy += (PR.top - f.y) * 14 * dt; if (f.vy < 0) f.vy *= 1 - Math.min(1, 9 * dt); }
      if (f.y < PR.ground - f.r) continue; L.splice(L.indexOf(f), 1); const team = f.lit ? sideOf(f.x) : -1;
      if (team < 0) { emit({ type: 'mud', f, x: f.x, y: PR.ground }); continue; }
      const by = Object.keys(f.by).filter((q) => t - f.by[q] < 7); S.home.push({ id: f.id, team, x: f.x, r: f.r, big: f.big, t }); if (S.home.length > 12) S.home.shift(); emit({ type: 'landed', f, team, x: f.x, y: PR.ground, t, ...G.turn(team, f.x, { part: f.big ? PR.bigPart : PR.part }, by) });
    }
  };
  S.tap = (p, x, y, t) => {
    let any = '', first = null; for (const f of S.things) {
      if (!f.lit || !f.inside) continue; const dx = f.x - x, dy = Math.max(f.y - f.r * 2.6, Math.min(f.y, y)) - y, d = Math.hypot(dx, dy), far = PR.reach + f.r; if (d > far) continue; f.by[p.pid] = t; first = first || f; const q = d < .012 ? [0, -1] : [dx / d, dy / d], big = f.big && G.mates(f, p.team, t).length < 2; if (!p.bot) f.wig = t;
      const k = PR.puff * (1 - .45 * d / far) * (f.big ? (big ? .35 : .95) : 1) * (1 + .9 * G.behind(p.team)) * G.force(p); f.vx += q[0] * k; f.vy += q[1] * k * (q[1] < 0 ? PR.lift : .5); f.pushed = p.team; f.pushT = t; any = big ? any || 'alone' : 'puff';
    }
    if (any) { p.at = first.id; p.atT = t; emit({ type: any === 'alone' ? 'alone' : 'puff', pid: p.pid, f: first, x, y }); } return any;
  };
  S.splash = (b, t) => { S.things.forEach((f) => { if (f.lit && !f.big && Math.hypot(f.x - b.x, f.y - .05 - b.y) < T.splash + f.r * .6) { f.lit = false; f.wet = t; emit({ type: 'out', f, x: f.x, y: f.y, pid: b.pid }); } }); };
  // The computer stands on the far side of a panda and blows it home, and sometimes it puts out a lantern that's nearly at the others' hill.
  const home = (k) => (k ? 1 : -1);
  S.think = (b, p, t, { mates, rnd, B }) => {
    const L = S.things.filter((f) => f.lit && f.inside).map((f) => { const own = (f.x - mid()) * home(p.team), safe = own > PR.mud + .08 ? .5 : 0, w = (f.big ? 1.1 : .6) + (f.y > .45 ? .25 : 0) + (own < -PR.mud ? .25 : 0) - safe - Math.hypot(f.x - b.x, f.y - b.y) * .7 + (f.id === b.goal ? .35 : 0) + rnd() * .45 - (f.big ? 0 : mates.filter((o) => o.bot && B[o.pid] && B[o.pid].goal === f.id).length * .3); return { f, w }; }).sort((a, c) => c.w - a.w); b.goal = L[0] ? L[0].f.id : null;
  };
  S.spot = (b, p, t) => { const f = S.things.find((o) => o.id === b.goal && o.lit); if (!f) return null; const own = (f.x - mid()) * home(p.team), hover = own > PR.mud + .12, low = f.y > .5; return { x: f.x + f.vx * .12 - home(p.team) * (hover ? .01 : low ? .07 : .1), y: f.y + (hover ? -.06 : low ? .1 : .045) + f.vy * .1, tap: true, near: .06, wobble: .7 }; };
  S.target = (p, t) => S.things.find((f) => f.lit && !f.big && f.y > .15 && (f.x - mid()) * home(1 - p.team) > PR.mud * .8) || null;
  return S;
}
