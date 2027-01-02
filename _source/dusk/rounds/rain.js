// Rain chase. Each team has clouds. Somebody holds one and pulls it over the fields, and the others tap it: every tap is rain, and what gets wet turns their color. Two who tap the same cloud make it pour.
// A cloud can be pulled by the other team, too, or blown away with taps. And it runs dry: then it needs a moment.
export const CR = { y: .36, r: .11, reach: .17, pull: 1.5, most: .62, drag: 2.4, blow: .17, wide: .115, lights: 2, drop: .05, fill: .17, keep: .3 };
export function rain(G) {
  const { span, emit } = G, S = { id: 'rain', grip: true, things: [] }; let count = 0;
  const set = () => { const n = Math.max(1, Math.min(3, Math.round(Math.max(G.team(0).length, G.team(1).length) / 3.4))); if (n === count) return; count = n; S.things = []; for (let i = 0; i < n; i++) for (const k of [0, 1]) S.things.push({ id: G.id(), team: k, x: G.left + G.W * (.5 + (k ? 1 : -1) * (.16 + i * .13)), y: CR.y + (i - (n - 1) / 2) * .11 + (k ? .02 : -.02), vx: 0, water: 1, by: {}, rainT: -9, a: span(0, 6) }); };
  S.start = () => { set(); }; S.rest = () => {};
  const holders = (f) => G.live().filter((p) => p.holds && p.grab === f.id); S.holders = holders;
  const nearest = (x, y, far, team) => S.things.filter((f) => team === undefined || f.team === team).map((f) => ({ f, d: Math.hypot((f.x - x) * .8, f.y - y) })).filter((o) => o.d < far).sort((a, b) => a.d - b.d)[0];
  S.step = (t, dt) => {
    for (const f of S.things) {
      // Everybody who holds it pulls it toward where they point. The more of them, the quicker.
      let pull = 0; const L = holders(f); for (const p of L) pull += Math.max(-.5, Math.min(.5, p.x - f.x)) * CR.pull * (p.team === f.team ? 1 : .75) * G.force(p) * (1 + .6 * G.behind(p.team)); f.vx += pull * dt * 2.2; f.vx -= f.vx * Math.min(1, CR.drag * dt); f.vx = Math.max(-CR.most, Math.min(CR.most, f.vx)); f.x += f.vx * dt; const a = G.left + CR.r * .8, b = G.left + G.W - CR.r * .8; if (f.x < a) { f.x = a; f.vx = Math.abs(f.vx) * .3; } if (f.x > b) { f.x = b; f.vx = -Math.abs(f.vx) * .3; }
      if (t - f.rainT > .35) f.water = Math.min(1, f.water + CR.fill * dt * (1 + .8 * G.behind(f.team)));
    }
  };
  S.hold = (p) => { const q = nearest(p.x, p.y, CR.reach + .05); p.grab = q ? q.f.id : null; if (q) emit({ type: 'grab', pid: p.pid, f: q.f, x: p.x, y: p.y }); }; S.let = (p) => { p.grab = null; };
  S.tap = (p, x, y, t) => {
    const q = nearest(x, y, CR.reach, p.team) || nearest(x, y, CR.reach); if (!q) return ''; const f = q.f; f.by[p.pid] = t; p.at = f.id; p.atT = t;
    if (f.team !== p.team) { f.vx += (Math.sign(f.x - x) || 1) * CR.blow * G.force(p) * (1 + .7 * G.behind(p.team)); emit({ type: 'blow', pid: p.pid, f, x, y }); return 'blow'; }
    if (f.water < CR.drop) { f.water = 0; emit({ type: 'dried', pid: p.pid, f, x: f.x, y: f.y }); return 'dried'; }
    const both = G.mates(f, p.team, t).length > 1; f.water -= CR.drop * (both ? .8 : 1); f.rainT = t; f.both = both ? t : f.both; const L = G.turn(p.team, f.x, { wide: CR.wide, most: both ? CR.lights + 1 : CR.lights }, [p.pid]); emit({ type: 'rain', pid: p.pid, f, team: p.team, x: f.x, y: f.y, both, ...L }); return L.turned.length ? 'rain' : 'drizzle';
  };
  // The computer: one of a team pulls, the rest make rain, and now and then somebody goes to bother the others' cloud.
  const best = (f, k) => { let x = f.x, w = -1; for (let i = 0; i <= 20; i++) { const q = G.left + .1 + (G.W - .2) * i / 20, n = G.lights.filter((v) => v.team !== k && Math.abs(v.x - q) < CR.wide).length - Math.abs(q - f.x) * 14; if (n > w) { w = n; x = q; } } return x; };
  S.think = (b, p, t, { mates, rnd }) => {
    const own = S.things.filter((f) => f.team === p.team), theirs = S.things.filter((f) => f.team !== p.team), f = own.sort((a, c) => G.mates(a, p.team, t).length + holders(a).length - G.mates(c, p.team, t).length - holders(c).length + (rnd() - .5))[0], held = b.goal && S.things.find((o) => o.id === b.goal); if (p.holds && held && rnd() < .8) { b.to = held.team === p.team ? best(held, p.team) : held.x > G.left + G.W / 2 ? G.left : G.left + G.W; return; }
    b.hold = false; if (rnd() < .2 && mates.length > 1) { b.goal = theirs[Math.floor(rnd() * theirs.length)].id; b.hold = rnd() < .5; } else { const g = held && held.team === p.team && rnd() < .7 ? held : f; b.goal = g.id; b.hold = !holders(g).some((o) => o.team === p.team) && (mates.length > 0 || g.water < .15 || !G.lights.some((v) => v.team !== p.team && Math.abs(v.x - g.x) < CR.wide)); } const g = S.things.find((o) => o.id === b.goal); b.to = g.team === p.team ? best(g, p.team) : g.x;
  };
  S.spot = (b, p) => { const f = S.things.find((o) => o.id === b.goal); if (!f) return null; if (b.hold && p.holds) { const d = b.to - f.x; if (f.team === p.team && Math.abs(d) < .03 && !G.team(p.team).some((o) => o !== p)) b.hold = false; return { x: f.x + Math.max(-.45, Math.min(.45, d * 2.2)), y: f.y, hold: true, wobble: .3 }; } if (b.hold) return { x: f.x, y: f.y, hold: true, near: .1, wobble: .8 }; return f.team === p.team ? { x: f.x, y: f.y, tap: f.water > .12, near: .1, spread: .07, wobble: .5 } : { x: f.x + (f.x > G.left + G.W / 2 ? -.06 : .06), y: f.y, tap: true, near: .08 }; };
  return S;
}
