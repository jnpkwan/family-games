// Wake the forest. Giant animals are asleep on the ridge, and a ring closes in on each of them with every breath. Tap when it touches, and your team's drum gets louder; tap at the wrong moment and it gets quieter. Teammates on the same beat count for more.
// The first team to fill its drum wakes the animal, and it goes for a walk, to the side where there's more to win, and everything it passes lights up. Nobody hurts it. It just likes music.
export const FR = { r: .125, y: .5, reach: .17, beat: [.92, 1.12], good: .17, best: .085, off: .5, decay: .05, walk: .42, far: .62, step: .075, nap: 1.2 };
export const KINDS = ['bear', 'elephant', 'carabao', 'tarsier'];
export function forest(G) {
  const { span, emit } = G, S = { id: 'forest', things: [], splashes: .085, water: 11 }; let order = 0, back = [], spots = [];
  // About three good beats of the part of a team that's at one of them, however many play.
  const need = () => { const m = Math.max(1, G.team(0).length, G.team(1).length) / Math.max(1, spots.length); return .8 + 2.7 * m * (1 + .3 * Math.max(0, Math.min(3, m - 1))); };
  const add = (i, t) => { const per = span(...FR.beat); S.things.push({ id: G.id(), i, kind: KINDS[order++ % KINDS.length], x: spots[i], x0: spots[i], y: FR.y, r: FR.r, per, t0: t + .6, drum: [0, 0], need: need(), by: {}, walks: -1, state: 'sleep', hitT: -9 }); };
  S.start = (t) => { const n = G.live().length > 9 ? 3 : 2; order = Math.floor(span(0, 4)); spots = Array.from({ length: n }, (_, i) => G.left + G.W * (n === 2 ? .31 + i * .38 : .2 + i * .3)); back = spots.map((_, i) => t + .2 + i * .25); S.things = []; }; S.rest = () => {};
  /** How far from the beat a moment is, in seconds, and which beat it was. */
  S.beat = (f, t) => { const n = Math.round((t - f.t0) / f.per); return { n, off: t - f.t0 - n * f.per }; };
  S.step = (t, dt) => {
    back.forEach((at, i) => { if (at && t >= at) { add(i, t); back[i] = 0; } });
    for (const f of S.things.slice()) {
      if (f.state === 'sleep') { f.drum = f.drum.map((v) => Math.max(0, v - FR.decay * dt * f.need * .5)); continue; }
      if (t < f.wokeT + .7) continue; const x = f.x + f.dir * FR.walk * dt; f.x = x; if (Math.abs(x - f.lastX) >= FR.step * .6) { f.lastX = x; const L = G.turn(f.walks, x, { wide: FR.step }, f.who); emit({ type: 'stomp', f, team: f.walks, x, y: .68, t, ...L }); }
      if (Math.abs(x - f.from) > FR.far * Math.min(1, G.W / 1.5) * (1 + .6 * f.boost) || x < G.left + .03 || x > G.left + G.W - .03) { S.things.splice(S.things.indexOf(f), 1); back[f.i] = t + FR.nap; emit({ type: 'asleep', f, x: f.x, y: f.y }); }
    }
  };
  S.tap = (p, x, y, t, seen) => {
    const f = S.things.filter((o) => o.state === 'sleep').map((o) => ({ o, d: Math.hypot(o.x - x, o.y - y) - o.r })).filter((q) => q.d < FR.reach - .08).sort((a, b) => a.d - b.d).map((q) => q.o)[0]; if (!f) return S.things.some((o) => o.state === 'awake' && t - o.wokeT < 1 && Math.hypot(o.x0 - x, o.y - y) < o.r + .09) ? 'late' : ''; const b = S.beat(f, seen), good = Math.abs(b.off) < FR.good; p.at = f.id; p.atT = t;
    if (good && p.beat === `${f.id}.${b.n}`) return 'again'; if (good) p.beat = `${f.id}.${b.n}`; const k = p.team; if (!good) { f.drum[k] = Math.max(0, f.drum[k] - FR.off); emit({ type: 'off', pid: p.pid, f, x, y, late: b.off > 0 }); return 'off'; }
    const mates = Object.keys(f.by).filter((o) => o !== p.pid && G.people[o] && G.people[o].team === k && f.by[o] === b.n).length, best = Math.abs(b.off) < FR.best; f.by[p.pid] = b.n; f.drum[k] += (best ? 1.25 : .9) * (1 + .3 * Math.min(3, mates)) * (1 + .7 * G.behind(k)); f.hitT = t; f.hitK = k; emit({ type: 'beat', pid: p.pid, f, x, y, best, mates });
    if (f.drum[k] >= f.need) { f.state = 'awake'; f.walks = k; f.wokeT = t; f.boost = G.behind(k); f.who = Object.keys(f.by).filter((o) => G.people[o] && G.people[o].team === k && b.n - f.by[o] < 6); const far = FR.far * Math.min(1, G.W / 1.5), from = (d) => (d < 0 ? Math.max(f.x, G.left + far) : Math.min(f.x, G.left + G.W - far)), win = (d) => G.lights.filter((v) => v.team !== k && (v.x - from(d)) * d > 0 && (v.x - from(d)) * d < far).length; f.dir = win(1) === win(-1) ? (k ? -1 : 1) : win(1) > win(-1) ? 1 : -1; f.from = f.lastX = f.x = from(f.dir); emit({ type: 'woke', f, team: k, x: f.x, y: f.y, by: f.who }); }
    return best ? 'best' : 'beat';
  };
  // Cold water is no lullaby: the other team's drum loses half.
  S.splash = (b) => { const f = S.things.find((o) => o.state === 'sleep' && Math.hypot(o.x - b.x, o.y - b.y) < o.r + .05); if (f && f.drum[1 - b.team] > .5) { f.drum[1 - b.team] *= .5; emit({ type: 'hush', f, x: f.x, y: f.y, team: b.team, pid: b.pid }); } };
  S.think = (b, p, t, { rnd, span: s }) => { const L = S.things.filter((f) => f.state === 'sleep').map((f) => ({ f, w: f.drum[p.team] / f.need * .5 + f.drum[1 - p.team] / f.need * .25 - Math.abs(f.x - b.x) * .25 + (f.id === b.goal ? .6 : 0) + rnd() * .35 })).sort((a, c) => c.w - a.w); b.goal = L[0] ? L[0].f.id : null; b.slip = (rnd() + rnd() - 1) * .2 / b.skill; };
  S.spot = (b, p, t) => { const f = S.things.find((o) => o.id === b.goal && o.state === 'sleep'); if (!f) return null; const q = S.beat(f, t - (b.slip || 0)); return { x: f.x, y: f.y, tap: p.beat !== `${f.id}.${q.n}` && q.off >= 0 && q.off < .09, near: .1, spread: .1, wobble: .5 }; };
  return S;
}
