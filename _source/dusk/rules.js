// Dusk, the game itself: two teams light up one valley. No page in here, so the computer can play it in the tests.
// A firework belongs to whoever tapped it last, and every tap makes it stronger, or takes strength from the other team. At the top it bursts, and the trees and rice terraces below light up in that team's color, also the ones the others had.
// The big ones only give way when two or more of a team tap together. Hold and let go throws a water balloon: whoever it hits has to tap themselves dry, or a teammate helps.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
export const SHAPES = ['peony', 'ring', 'star', 'heart', 'willow', 'bloom'];
export const R = { secs: 75, rush: 12, most: 9, reach: .06, hold: .17, quick: .085, from: .8, over: .7, hang: .25, big: [16, 37, 58], bigUp: 1.6, bigHang: 6.5, on: 1.1, splash: .13, fly: .5, water: 6, wet: 5, dry: 9, grace: 4 };
// most = how strong a firework can get. hold = once somebody is tapping one, this close is still on it: a hand in the air drifts while the thumb taps. on = somebody who tapped this long ago still counts as being at it.
// water = seconds until the next balloon, wet = how long it lasts at most, dry = how many taps dry it, grace = nobody gets soaked twice within this long.
const SIZE = { shell: .05, big: .12 };
export function where(f, t) { const s = Math.max(0, Math.min(t - f.t0, f.up)); return { x: f.x + f.vx * s, y: f.y + f.vy * s + f.g * s * s / 2 + (f.big && t - f.t0 > f.up ? Math.sin((t - f.t0 - f.up) * 1.6) * .012 : 0) }; }
export const sizeOf = (f) => f.r * (f.big ? 1 : 1 + .055 * f.power);
/** How far to each side a burst reaches (not a big one). */
export const spread = (f) => (.045 + .016 * f.power) * (f.both ? 1.45 : 1);
const near = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0; return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y); };

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', t0 = 0, next = 0, id = 0, lastX = 0, bigs = [], left = 0, W = wide, things = [], balloons = [], lights = []; const people = {}, lit = [0, 0];
  const span = (a, b) => a + (b - a) * rnd(), any = (L) => L[Math.floor(rnd() * L.length)], EDGE = .12;
  const person = (pid, team = 0) => people[pid] || (people[pid] = { pid, team, x: W / 2, y: .5, there: false, won: 0, stolen: 0, soaked: 0, helped: 0, taps: 0, hits: 0, wet: 0, tapsLeft: 0, safe: 0, water: 0, loading: 0, at: null, atT: -9, next: 0 });
  const live = () => Object.values(people).filter((p) => p.on !== false), team = (k) => live().filter((p) => p.team === k);
  const rising = (x, top, to, up, t, big) => { const h = R.from - top, f = { id: ++id, big: !!big, shape: big ? 'peony' : any(SHAPES), r: big ? SIZE.big : SIZE.shell, x: left + x, y: R.from, vx: (to - x) / up, vy: -2 * h / up, g: 2 * h / (up * up), up, hang: big ? R.bigHang : R.hang, t0: t, a: span(-.3, .3), team: -1, power: 0, pull: 0, by: {}, both: false }; things.push(f); return f; };
  const freeX = () => { let x = 0; for (let i = 0; i < 8; i++) { x = span(EDGE, W - EDGE); if (Math.abs(x - lastX) > .3 && !things.some((f) => !f.big && Math.abs(f.x - left - x) < .16)) break; } lastX = x; return x; };
  // The lights from x - w to x + w turn this team's color. A big one takes the nearest ones that aren't theirs yet, so it's always worth it.
  function light(f, k, t, x) {
    const w = spread(f), far = (v) => Math.abs(v.x - x), rest = lights.filter((v) => v.team !== k), L = f.big ? rest.sort((a, b) => far(a) - far(b)).slice(0, Math.round(lights.length * (.14 + .24 * Math.abs(f.pull)))) : rest.filter((v) => far(v) < w), by = Object.keys(f.by).filter((q) => people[q] && people[q].team === k), took = L.filter((v) => v.team >= 0).length; L.forEach((v) => { if (v.team >= 0) lit[v.team]--; lit[k]++; v.team = k; });
    by.forEach((q) => { people[q].won += L.length / by.length; people[q].stolen += took / by.length; }); return { turned: L, took, by };
  }
  function burst(f, t) { const q = where(f, t), k = f.big ? (f.pull > 0 ? 0 : 1) : f.team; things.splice(things.indexOf(f), 1); const L = light(f, k, t, q.x); emit({ type: 'burst', f, team: k, x: q.x, y: q.y, t, ...L }); }
  const S = {
    get phase() { return phase; }, get things() { return things; }, get balloons() { return balloons; }, get lights() { return lights; }, people, person, lit, live, team, get t0() { return t0; },
    room(l, w) { left = l; W = w; }, get total() { return lights.length; }, share: (k) => (lights.length ? lit[k] / lights.length : 0),
    /** Every light of the place: [[x, y], …] in screen heights. */
    land(L) { lights = L.map(([x, y], i) => ({ i, x, y, team: -1 })); lit[0] = lit[1] = 0; },
    remain: (t) => (phase === 'play' ? Math.max(0, R.secs - (t - t0)) : 0),
    go(p, t) {
      phase = p; t0 = t; next = t + .3; things = []; balloons = []; bigs = p === 'play' ? R.big.slice() : []; if (p === 'play' || p === 'warm') { lights.forEach((v) => { v.team = -1; }); lit[0] = lit[1] = 0; }
      if (p === 'play') Object.values(people).forEach((q) => Object.assign(q, { won: 0, stolen: 0, soaked: 0, helped: 0, taps: 0, hits: 0, wet: 0, safe: 0, water: t + 3, loading: 0, at: null, next: 0 }));
    },
    step(t) {
      if (phase === 'over') return; const into = t - t0, rush = phase === 'play' && into > R.secs - R.rush, n = live().length;
      // Fewer fireworks than people, so they have to be fought for.
      const most = phase === 'warm' ? 3 : Math.round(Math.min(11, 2.2 + n * .42) * (rush ? 1.35 : 1)); if (t >= next && things.filter((f) => !f.big).length < most) { const x = freeX(); rising(x, span(.17, .4), Math.max(EDGE, Math.min(W - EDGE, x + span(-.2, .2))), span(2.9, 3.7) * (rush ? .78 : 1), t); next = t + (phase === 'warm' ? 1.1 : Math.max(.16, 3 / most)) * span(.7, 1.3); }
      if (bigs.length && into > bigs[0] && n > 1) { const last = bigs.length === 1; bigs.shift(); const x = span(W * .32, W * .68), f = rising(x, .33, x, R.bigUp, t, true); if (last) f.hang = Math.max(3, R.secs - into - R.bigUp - .05); f.last = last; emit({ type: 'bigUp', f, last }); }
      for (const f of things.slice()) { if (t - f.t0 < f.up + f.hang) continue; if (f.big ? Math.abs(f.pull) < .12 : f.team < 0) { const q = where(f, t); things.splice(things.indexOf(f), 1); emit({ type: 'fizz', f, x: q.x, y: q.y }); } else burst(f, t); }
      for (const b of balloons.slice()) if (t >= b.land) { balloons.splice(balloons.indexOf(b), 1); splash(b, t); }
      live().forEach((p) => { if (p.wet && t > p.wet) { p.wet = 0; p.safe = t + R.grace; emit({ type: 'dry', pid: p.pid }); } });
      if (phase === 'play' && into >= R.secs) { things.slice().forEach((f) => { if (!f.big && f.team >= 0 && where(f, t).y < R.over) burst(f, t); }); phase = 'over'; things = []; balloons = []; emit({ type: 'over' }); }
    },
    aim(pid, x, y) { const p = people[pid]; if (p) { p.x = x; p.y = y; p.there = true; } },
    /** Somebody taps, pointing at x, y. seen = the moment they were looking at: the picture took time to reach them, and the tap to get here. */
    tap(pid, x, y, t, seen = t) {
      const p = people[pid]; if (!p || phase === 'over' || t < p.next) return ''; p.next = t + R.quick; p.taps++; seen = Math.min(t, Math.max(seen, t - .4));
      if (p.wet) { if (--p.tapsLeft <= 0) { p.wet = 0; p.safe = t + R.grace; emit({ type: 'dry', pid }); } else emit({ type: 'wring', pid }); return 'wet'; }
      let best = null, d = Infinity; for (const f of things) { if (where(f, t).y > R.over) continue; const k = near(where(f, Math.max(f.t0, seen)), where(f, t), { x, y }) - sizeOf(f) - (p.at === f.id && t - p.atT < .7 ? R.hold : R.reach); if (k < 0 && k < d) { best = f; d = k; } }
      // Tapping a soaked teammate dries them.
      if (!best) { const q = team(p.team).find((o) => o !== p && o.wet && Math.hypot(o.x - x, o.y - y) < .12); if (q) { q.tapsLeft -= 2; p.helped++; emit({ type: 'help', pid, to: q.pid, x: q.x, y: q.y }); if (q.tapsLeft <= 0) { q.wet = 0; q.safe = t + R.grace; emit({ type: 'dry', pid: q.pid }); } return 'help'; } emit({ type: 'miss', pid, x, y }); return 'miss'; }
      const f = best, q = where(f, t); p.hits++; p.at = f.id; p.atT = t; f.by[pid] = t;
      if (f.big) {
        const k = p.team ? -1 : 1, mates = Object.keys(f.by).filter((o) => people[o] && people[o].team === p.team && t - f.by[o] < R.on).length; if (mates < 2) { emit({ type: 'alone', pid, f, x, y }); return 'alone'; }
        f.pull = Math.max(-1, Math.min(1, f.pull + k / (11 + 4.5 * Math.max(team(0).length, team(1).length)))); emit({ type: 'push', pid, f, x, y }); if (Math.abs(f.pull) >= 1 && !f.last) burst(f, t); return 'push';
      }
      if (f.team === p.team) { f.power = Math.min(R.most, f.power + 1); f.both = f.both || Object.keys(f.by).some((o) => o !== pid && people[o] && people[o].team === p.team); emit({ type: 'pump', pid, f, x: q.x, y: q.y }); return 'pump'; }
      if (f.team < 0 || f.power <= 1) { const stole = f.team >= 0; f.team = p.team; f.power = 2; f.both = false; f.by = { [pid]: t }; emit({ type: stole ? 'steal' : 'claim', pid, f, x: q.x, y: q.y }); return stole ? 'steal' : 'claim'; }
      f.power--; emit({ type: 'weaken', pid, f, x: q.x, y: q.y }); return 'weaken';
    },
    /** The thumb stays down: a balloon is being filled, and everybody can see it. */
    load(pid, t) { const p = people[pid]; if (p && !p.wet && t >= p.water) p.loading = t; },
    /** And let go. It lands a moment later where they pointed. */
    toss(pid, x, y, t) { const p = people[pid]; if (!p || phase === 'over' || p.wet || t < p.water) { if (p) p.loading = 0; return ''; } p.loading = 0; p.water = t + R.water; balloons.push({ pid, team: p.team, x, y, t, land: t + R.fly }); emit({ type: 'toss', pid }); return 'toss'; },
    drop(pid) { delete people[pid]; }, rest(t) { next = Math.max(next, t + .5); },
    table() { return Object.values(people).map((p) => ({ ...p, won: Math.round(p.won), stolen: Math.round(p.stolen) })).sort((a, b) => b.won - a.won); }
  };
  function splash(b, t) {
    const hit = live().filter((p) => p.team !== b.team && p.there && !p.wet && t > p.safe && Math.hypot(p.x - b.x, p.y - b.y) < R.splash).map((p) => p.pid), by = people[b.pid]; hit.forEach((k) => { const p = people[k]; p.wet = t + R.wet; p.tapsLeft = R.dry; p.loading = 0; p.at = null; }); if (by) by.soaked += hit.length;
    // A firework of the others that gets wet loses half its strength.
    const f = things.find((o) => !o.big && o.team === 1 - b.team && where(o, t).y < R.over && Math.hypot(where(o, t).x - b.x, where(o, t).y - b.y) < R.splash); if (f) f.power = Math.max(1, Math.floor(f.power / 2)); emit({ type: 'splash', pid: b.pid, team: b.team, x: b.x, y: b.y, hit, f });
  }
  return S;
}

/* ---------- the computer's players ---------- */
// They want what people want: the strong ones of the other team just before they burst, the big ones together, and to help whoever plays with them. skill 1 = about as good as somebody who has played it twice.
export function makeBots(G, rnd = Math.random) {
  const B = {}, span = (a, b) => a + (b - a) * rnd(); let calm = 0, turn = 0;
  return {
    B, add(pid, team, skill = 1) { G.person(pid, team).bot = true; B[pid] = { skill, x: .4 + rnd(), y: .5, goal: null, aim: null, think: 0, tapAt: 0, load: 0, toss: span(7, 14), ox: 0, oy: 0 }; }, clear() { Object.keys(B).forEach((k) => { G.drop(k); delete B[k]; }); },
    step(t, dt) {
      const into = t - G.t0;
      const L = Object.keys(B), k = turn++ % Math.max(1, L.length); // whoever goes last has the last word, so they take turns
      for (const pid of [...L.slice(k), ...L.slice(0, k)]) {
        const b = B[pid], p = G.people[pid]; if (!p) continue; const mates = G.team(p.team).filter((o) => o !== p), rivals = G.team(1 - p.team);
        if (t > b.think) {
          b.think = t + span(.35, .8) / b.skill; b.ox = span(-.03, .03); b.oy = span(-.03, .03); const big = G.things.find((f) => f.big && where(f, t).y < R.over), wet = mates.find((o) => o.wet && !o.bot); b.help = null;
          if (big && (b.goal !== big.id || rnd() < .9) && (mates.some((o) => !o.bot && t - (big.by[o.pid] || -9) < 2) || t - big.t0 > span(1.6, 3.4))) b.goal = big.id; else if (wet && rnd() < .45) { b.help = wet.pid; b.goal = null; } else {
            const L = G.things.filter((f) => !f.big && t - f.t0 > .55).map((f) => { const q = where(f, t), rest = f.up + f.hang - (t - f.t0); return { f, w: (f.team === 1 - p.team ? 1.2 + f.power * .05 + (rest < 1.4 ? .5 : 0) - (f.power > rest * 4 ? 1.2 : 0) : f.team < 0 ? 1.1 : .55 + (f.both ? 0 : .3)) - Math.hypot(q.x - b.x, q.y - b.y) * .9 + (f.id === b.goal ? .45 : 0) + rnd() * .5 - mates.filter((o) => o.bot && B[o.pid] && B[o.pid].goal === f.id).length * .35 }; }).sort((a, c) => c.w - a.w); b.goal = L[0] ? L[0].f.id : null;
          }
          // Now and then a balloon, at people a little less often than at the computer, and never at the same moment as another one.
          if (!b.load && into > b.toss && t > p.water && t > calm && !p.wet && G.phase === 'play') { const L = rivals.filter((o) => o.there && !o.wet && t > o.safe), people = L.filter((o) => !o.bot), v = (people.length && rnd() < .6 ? people : L)[Math.floor(rnd() * (people.length && rnd() < .6 ? people : L).length)] || L[0]; if (v) { b.load = t + span(.8, 1.2); b.at = v.pid; calm = t + 3.2; G.load(pid, t); } }
        }
        const f = G.things.find((o) => o.id === b.goal), help = b.help && G.people[b.help], v = b.load && G.people[b.at], g = v ? v : help ? help : f ? where(f, t) : { x: b.x, y: Math.min(.5, b.y) }, tx = g.x + b.ox, ty = g.y + b.oy, d = Math.hypot(tx - b.x, ty - b.y), go = Math.min(d, (p.wet ? .15 : (.25 + d * 3.4) * b.skill) * dt); if (d > 1e-4) { b.x += (tx - b.x) / d * go; b.y += (ty - b.y) / d * go; } G.aim(pid, b.x, b.y);
        if (b.load) { if (t > b.load) { b.load = 0; b.toss = into + span(9, 16); G.toss(pid, b.x, b.y, t); } continue; }
        if (t > b.tapAt && (p.wet || d < .07)) { b.tapAt = t + span(.2, .36) / b.skill; if (p.wet || f || help) G.tap(pid, b.x, b.y, t); }
      }
    }
  };
}
