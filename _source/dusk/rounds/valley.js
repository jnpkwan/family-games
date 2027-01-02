// Light the valley. A firework belongs to whoever tapped it last, and every tap makes it stronger, or takes strength from the other team. At the top it bursts and lights what's below it.
// The big ones only give way when two or more of a team tap together.
export const SHAPES = ['peony', 'ring', 'star', 'heart', 'willow', 'bloom'];
export const R = { most: 9, reach: .06, hold: .17, from: .8, hang: .25, big: [16, 37, 58], bigUp: 1.6, bigHang: 6.5 };
// most = how strong a firework can get. hold = once somebody is tapping one, this close is still on it: a hand in the air drifts while the thumb taps.
const SIZE = { shell: .05, big: .12 };
export function where(f, t) { const s = Math.max(0, Math.min(t - f.t0, f.up)); return { x: f.x + f.vx * s, y: f.y + f.vy * s + f.g * s * s / 2 + (f.big && t - f.t0 > f.up ? Math.sin((t - f.t0 - f.up) * 1.6) * .012 : 0) }; }
export const sizeOf = (f) => f.r * (f.big ? 1 : 1 + .055 * f.power);
/** How far to each side a burst reaches (not a big one). */
export const spread = (f) => (.045 + .016 * f.power) * (f.both ? 1.45 : 1);
const near = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0; return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y); };

export function valley(G) {
  const { T, span, any, emit } = G, EDGE = .12; let next = 0, bigs = [], lastX = 0;
  const S = { id: 'valley', things: [], start(t) { next = t + .3; bigs = G.phase === 'play' ? R.big.slice() : []; }, rest(t) { next = Math.max(next, t + .5); } };
  const rising = (x, top, to, up, t, big) => { const h = R.from - top, f = { id: G.id(), big: !!big, shape: big ? 'peony' : any(SHAPES), r: big ? SIZE.big : SIZE.shell, x: G.left + x, y: R.from, vx: (to - x) / up, vy: -2 * h / up, g: 2 * h / (up * up), up, hang: big ? R.bigHang : R.hang, t0: t, a: span(-.3, .3), team: -1, power: 0, pull: 0, by: {}, both: false }; S.things.push(f); return f; };
  const freeX = () => { let x = 0; for (let i = 0; i < 8; i++) { x = span(EDGE, G.W - EDGE); if (Math.abs(x - lastX) > .3 && !S.things.some((f) => !f.big && Math.abs(f.x - G.left - x) < .16)) break; } lastX = x; return x; }, gone = (f) => S.things.splice(S.things.indexOf(f), 1);
  function burst(f, t) { const q = where(f, t), k = f.big ? (f.pull > 0 ? 0 : 1) : f.team; gone(f); emit({ type: 'burst', f, team: k, x: q.x, y: q.y, t, ...G.turn(k, q.x, f.big ? { part: .14 + .24 * Math.abs(f.pull) } : { wide: spread(f) }, Object.keys(f.by)) }); }
  S.step = (t) => {
    const into = t - G.t0, rush = G.rush(t), n = G.live().length, warm = G.phase === 'warm', L = S.things;
    // Fewer fireworks than people, so they have to be fought for.
    const most = warm ? 3 : Math.round(Math.min(11, 2.2 + n * .42) * (rush ? 1.35 : 1)); if (t >= next && L.filter((f) => !f.big).length < most) { const x = freeX(); rising(x, span(.17, .4), Math.max(EDGE, Math.min(G.W - EDGE, x + span(-.2, .2))), span(2.9, 3.7) * (rush ? .78 : 1), t); next = t + (warm ? 1.1 : Math.max(.16, 3 / most)) * span(.7, 1.3); }
    if (bigs.length && into > bigs[0] && n > 1) { const last = bigs.length === 1; bigs.shift(); const x = span(G.W * .32, G.W * .68), f = rising(x, .33, x, R.bigUp, t, true); if (last) f.hang = Math.max(3, G.secs() - into - R.bigUp - .05); f.last = last; emit({ type: 'bigUp', f, last }); }
    for (const f of L.slice()) { if (t - f.t0 < f.up + f.hang) continue; if (f.big ? Math.abs(f.pull) < .12 : f.team < 0) { const q = where(f, t); gone(f); emit({ type: 'fizz', f, x: q.x, y: q.y }); } else burst(f, t); }
  };
  S.end = (t) => { S.things.slice().forEach((f) => { if (!f.big && f.team >= 0 && where(f, t).y < T.over) burst(f, t); }); };
  S.tap = (p, x, y, t, seen) => {
    const pid = p.pid; let best = null, d = Infinity; for (const f of S.things) { if (where(f, t).y > T.over) continue; const k = near(where(f, Math.max(f.t0, seen)), where(f, t), { x, y }) - sizeOf(f) - (p.at === f.id && t - p.atT < .7 ? R.hold : R.reach); if (k < 0 && k < d) { best = f; d = k; } } if (!best) return '';
    const f = best, q = where(f, t); p.at = f.id; p.atT = t; f.by[pid] = t;
    if (f.big) { if (G.mates(f, p.team, t).length < 2) { emit({ type: 'alone', pid, f, x, y }); return 'alone'; } f.pull = Math.max(-1, Math.min(1, f.pull + (p.team ? -1 : 1) / (11 + 4.5 * Math.max(G.team(0).length, G.team(1).length)))); emit({ type: 'push', pid, f, x, y }); if (Math.abs(f.pull) >= 1 && !f.last) burst(f, t); return 'push'; }
    if (f.team === p.team) { f.power = Math.min(R.most, f.power + 1); f.both = f.both || Object.keys(f.by).some((o) => o !== pid && G.people[o] && G.people[o].team === p.team); emit({ type: 'pump', pid, f, x: q.x, y: q.y }); return 'pump'; }
    if (f.team < 0 || f.power <= 1) { const stole = f.team >= 0; f.team = p.team; f.power = 2; f.both = false; f.by = { [pid]: t }; emit({ type: stole ? 'steal' : 'claim', pid, f, x: q.x, y: q.y }); return stole ? 'steal' : 'claim'; }
    f.power--; emit({ type: 'weaken', pid, f, x: q.x, y: q.y }); return 'weaken';
  };
  // A firework of the others that gets wet loses half its strength.
  S.splash = (b, t) => { const f = S.things.find((o) => !o.big && o.team === 1 - b.team && where(o, t).y < T.over && Math.hypot(where(o, t).x - b.x, where(o, t).y - b.y) < T.splash); if (f) f.power = Math.max(1, Math.floor(f.power / 2)); };
  // The computer wants the strong ones of the other team just before they burst, and the big ones together.
  S.think = (b, p, t, { mates, rnd, span: s, B }) => {
    const big = S.things.find((f) => f.big && where(f, t).y < T.over); if (big && (b.goal !== big.id || rnd() < .9) && (mates.some((o) => !o.bot && t - (big.by[o.pid] || -9) < 2) || t - big.t0 > s(1.6, 3.4))) { b.goal = big.id; return; }
    const L = S.things.filter((f) => !f.big && t - f.t0 > .55).map((f) => { const q = where(f, t), rest = f.up + f.hang - (t - f.t0); return { f, w: (f.team === 1 - p.team ? 1.2 + f.power * .05 + (rest < 1.4 ? .5 : 0) - (f.power > rest * 4 ? 1.2 : 0) : f.team < 0 ? 1.1 : .55 + (f.both ? 0 : .3)) - Math.hypot(q.x - b.x, q.y - b.y) * .9 + (f.id === b.goal ? .45 : 0) + rnd() * .5 - mates.filter((o) => o.bot && B[o.pid] && B[o.pid].goal === f.id).length * .35 }; }).sort((a, c) => c.w - a.w); b.goal = L[0] ? L[0].f.id : null;
  };
  S.spot = (b, p, t) => { const f = S.things.find((o) => o.id === b.goal); return f ? { ...where(f, t), tap: true } : null; };
  return S;
}
