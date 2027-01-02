// Thunderstorm. Storm clouds are full of light. Hold one and it flows to you, more of it the longer the cloud has been growling, and much more with a teammate on the same cloud. Let go and it lights the valley.
// Whoever still holds on when the lightning strikes loses all of it and has to shake it off. And every tap on a cloud makes it angrier, so the others can make it strike while you're holding.
export const TR = { y: .3, r: .12, reach: .17, slip: .24, least: 4.2, most: 9.5, anger: .22, rate: .55, grow: 1.5, mate: .55, part: .0135, cap: 14, gap: .8 };
export function storm(G) {
  const { span, emit } = G, S = { id: 'storm', grip: true, things: [], pokes: [] }; let spots = [], back = []; const holders = (f) => G.live().filter((p) => p.holds && p.grab === f.id); S.holders = holders;
  const anger = (f, p, t) => { f.left -= TR.anger; f.by[p.pid] = t; f.tapT = t; };
  const many = () => Math.max(2, Math.min(5, Math.round(1.4 + G.live().length * .22)));
  const add = (i, t) => { const n = spots.length, life = span(TR.least, TR.most) * (G.rush(t) ? .75 : 1); S.things.push({ id: G.id(), i, x: spots[i] + span(-.03, .03), y: TR.y + (i % 2 ? .07 : -.03) + span(-.015, .015), t0: t, life, left: life, tapT: -9, a: span(0, 6), by: {} }); };
  S.start = (t) => { const n = many(); spots = Array.from({ length: n }, (_, i) => G.left + G.W * (i + .5) / n); back = spots.map((_, i) => t + .3 + i * .5); S.things = []; }; S.rest = () => {};
  /** How close it is to striking, 0 to 1. The cloud shows it, so people can tell, if they dare to look. */
  S.tense = (f) => Math.max(0, Math.min(1, 1 - f.left / f.life));
  const bank = (p, f, t) => { const v = Math.min(TR.cap, p.bag || 0); p.bag = 0; p.grab = null; if (v < .35) return; const L = G.turn(p.team, f ? f.x : p.x, { part: v * TR.part }, [p.pid]); emit({ type: 'bank', pid: p.pid, team: p.team, x: f ? f.x : p.x, y: f ? f.y : p.y, t, much: v, ...L }); };
  S.hold = (p, t) => { const q = S.things.map((f) => ({ f, d: Math.hypot((f.x - p.x) * .85, f.y - p.y) })).filter((o) => o.d < TR.reach).sort((a, b) => a.d - b.d)[0]; p.grab = q ? q.f.id : null; p.bag = 0; if (q) emit({ type: 'grab', pid: p.pid, f: q.f, x: p.x, y: p.y }); };
  S.let = (p, t, lost) => { const f = S.things.find((o) => o.id === p.grab); if (lost) { p.bag = 0; p.grab = null; } else if (f) bank(p, f, t); };
  S.step = (t, dt) => {
    // A thumb comes down with a tap. Only when it's sure that it isn't going to hold on does that tap make the cloud angry.
    S.pokes = S.pokes.filter((o) => { if (o.p.holds) return false; if (t - o.t < .36) return true; anger(o.f, o.p, t); return false; });
    back.forEach((at, i) => { if (at && t >= at && !S.things.some((f) => f.i === i)) { add(i, t); back[i] = 0; } });
    for (const f of S.things.slice()) {
      f.left -= dt; const L = holders(f), k = S.tense(f); for (const p of L) { if (Math.hypot((f.x - p.x) * .85, f.y - p.y) > TR.slip) { bank(p, f, t); continue; } const m = L.filter((o) => o.team === p.team).length; p.bag = Math.min(TR.cap, (p.bag || 0) + TR.rate * (1 + TR.grow * k) * (1 + TR.mate * Math.min(3, m - 1)) * (1 + .7 * G.behind(p.team)) * dt); }
      if (f.left > 0) continue; S.things.splice(S.things.indexOf(f), 1); back[f.i] = t + TR.gap; const hit = holders(f); hit.forEach((p) => { p.zapped = t; G.soak(p, t); }); emit({ type: 'strike', f, x: f.x, y: f.y, t, hit: hit.map((p) => p.pid), by: Object.keys(f.by).filter((o) => t - f.by[o] < 2) }); hit.forEach((p) => { Object.keys(f.by).forEach((o) => { const q = G.people[o]; if (q && q.team !== p.team && t - f.by[o] < 2) q.soaked++; }); });
    }
  };
  S.end = (t) => { G.live().forEach((p) => { if (p.holds) bank(p, S.things.find((o) => o.id === p.grab), t); }); };
  S.tap = (p, x, y, t) => { const q = S.things.map((f) => ({ f, d: Math.hypot((f.x - x) * .85, f.y - y) })).filter((o) => o.d < TR.reach).sort((a, b) => a.d - b.d)[0]; if (!q) return ''; const f = q.f; if (!p.bot) S.pokes.push({ p, f, t }); else anger(f, p, t); p.at = f.id; p.atT = t; emit({ type: 'anger', pid: p.pid, f, x, y }); return 'anger'; };
  // The computer holds on until its nerve runs out, each time somewhere else, and sometimes it teases a cloud the others hold.
  S.think = (b, p, t, { rnd, span: s }) => {
    if (p.holds) return; const L = S.things.map((f) => { const H = holders(f), mine = H.filter((o) => o.team === p.team).length, foes = H.length - mine, k = S.tense(f); return { f, foes, mine, k, w: (k < .7 ? .6 : -.3) + mine * .35 - Math.hypot(f.x - b.x, f.y - b.y) * .5 + (f.id === b.goal ? .2 : 0) - Math.max(0, H.length - 1) * .22 + rnd() * .5 }; }); if (!L.length) { b.goal = null; return; } const tease = L.filter((o) => o.foes > o.mine).sort((a, c) => c.foes + c.k - a.foes - a.k)[0]; if (tease && rnd() < .3) { b.goal = tease.f.id; b.hold = false; return; } const g = L.sort((a, c) => c.w - a.w)[0]; b.goal = g.f.id; b.hold = g.k < .75; b.nerve = s(.5, 1.02);
  };
  S.spot = (b, p, t) => { const f = S.things.find((o) => o.id === b.goal); if (!f) return p.holds ? { x: p.x, y: p.y, hold: false } : null; if (b.hold && p.holds && (S.tense(f) > b.nerve || (t - f.tapT < .5 && S.tense(f) > b.nerve - .25))) b.hold = false; return { x: f.x, y: f.y, hold: !!b.hold, tap: !b.hold && !holders(f).some((o) => o.team === p.team) && holders(f).length > 0, near: .1, spread: .1, wobble: .5 }; };
  return S;
}
