// The game itself: what rises, what a tap bursts and what it's worth. No page in here, so the computer can play it in the tests.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
export const SHAPES = ['peony', 'ring', 'star', 'heart', 'willow', 'palm', 'bloom'];
const SIZE = { shell: .047, gold: .043, duo: .07, lantern: .055 };
export const R = { secs: 50, rush: 10, big: 9, burst: 10, perfect: 30, gold: 50, chain: 10, duo: 40, lantern: 20, spark: 2, out: 1.5, again: .28, quick: .15, sweet: .22, hang: .75, together: 1.3, reach: .05, most: 24, from: .8, over: .7 };
// from = where everything starts, behind the city; over = from here up it's above the roofs and can be burst.
// again = after a tap at nothing it takes this long until the next one counts, so tapping wildly doesn't pay. sweet = this close to its highest point (in seconds, before or after) is perfect.
// reach = this much around everything counts as well: a hand in the air isn't a mouse. together = how long a light on a together shell stays on, waiting for somebody else's.

export function where(f, t) {
  const s = Math.max(0, t - f.t0); if (f.kind === 'lantern') return { x: f.x + Math.sin(s * .8 + f.a) * .035 + f.vx * s, y: f.y - f.up * s };
  return { x: f.x + f.vx * s, y: f.y + f.vy * s + f.g * s * s / 2 };
}
// How close a point is to the way from a to b.
const near = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0; return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y); };

export function makeGame({ wide = 16 / 9, left = 0, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', t0 = 0, next = 0, id = 0, golds = [], duos = [], lamps = [], things = [], chains = [], last = '', lastX = 0; const people = {};
  const any = (L) => L[Math.floor(rnd() * L.length)], span = (a, b) => a + (b - a) * rnd(); let EDGE = .15; // everything is thrown between left and left + wide
  const person = (pid) => people[pid] || (people[pid] = { pts: 0, cuts: 0, perfect: 0, bad: 0, best: 0, taps: 0, hits: 0, close: 0, out: 0, next: 0 });
  const playing = () => Math.max(1, Object.values(people).filter((p) => p.on !== false).length), need = () => (playing() >= 6 ? 3 : 2);
  // Up to the height `top` in `up` seconds, drifting to `to` by the time it would fizzle.
  function rise(kind, x, top, to, up, t, shape = any(SHAPES)) {
    const h = R.from - top, f = { id: ++id, kind, shape, r: SIZE[kind] * (playing() > 10 ? .9 : 1), x: left + x, y: R.from, vx: (to - x) / (up + (kind === 'duo' ? 1.5 : R.hang)), vy: -2 * h / up, g: 2 * h / (up * up), up, t0: t, a: span(-.3, .3), hang: kind === 'duo' ? 1.5 : R.hang };
    if (kind === 'duo') { f.lit = {}; f.need = need(); } things.push(f); return f;
  }
  const clampX = (x) => Math.max(EDGE, Math.min(wide - EDGE, x));
  function freeX() { let x = 0; for (let i = 0; i < 6; i++) { x = span(EDGE, wide - EDGE); if (Math.abs(x - lastX) > .25) break; } lastX = x; return x; }
  function wave(t) {
    const into = t - t0, play = phase === 'play', big = phase === 'big', rush = play && into > R.secs - R.rush, crowd = .75 + .25 * Math.min(12, playing()), room = R.most - things.length; if (room <= 0) return;
    const n = Math.max(1, Math.min(room, phase === 'warm' ? 2 : Math.round((rush || big ? 3 : 1.5 + into / R.secs * 1.3) * crowd))), how = phase === 'warm' ? 'free' : any(['free', 'row', 'bunch', 'fan', 'free', 'cross'].filter((h) => h !== last)), top = () => span(.17, .5), up = () => span(1.5, 2.1) * (rush ? .88 : 1); last = how;
    if (how === 'bunch') { // all at their highest at once and close together: one perfect tap sets off the rest
      const m = Math.ceil(n / 5), lo = EDGE + .25, hi = Math.max(lo + .01, wide - EDGE - .25), go = Math.floor(rnd() * m); // several handfuls share out the sky, so a crowd isn't all in one corner
      for (let i = 0, left = n; left > 0; i++) { const k = Math.min(left, 5), q = (i + go) % m, c = span(lo + (hi - lo) * q / m, lo + (hi - lo) * (q + 1) / m), h = span(.24, .42), u = up(); left -= k; for (let j = 0; j < k; j++) { const x = clampX(c + (j - (k - 1) / 2) * .15); rise('shell', clampX(c + (j - (k - 1) / 2) * .05), h + (j % 2 ? .07 : -.05), x, u, t + i * .5); } }
    } else for (let i = 0; i < n; i++) {
      const s = n > 1 ? i / (n - 1) : .5, d = t + i * .14;
      if (how === 'row') { const x = clampX(wide / 2 + (s - .5) * Math.min(wide - EDGE * 2, .24 * n)); rise('shell', x, .3 + .06 * Math.sin(i * 1.3), x, 1.8, t + i * .1); } // one after the other, from left to right
      else if (how === 'fan') { const c = wide / 2; rise('shell', c + (s - .5) * .15, top(), clampX(c + (s - .5) * wide * .85), up(), t + i * .05); }
      else if (how === 'cross') { const l = i % 2; rise('shell', l ? wide - EDGE : EDGE, top(), l ? span(EDGE, wide * .6) : span(wide * .4, wide - EDGE), up() * 1.1, d); }
      else { const x = freeX(); rise('shell', x, top(), clampX(x + span(-.15, .15)), up(), d); }
    }
  }
  const lamp = (t) => { const x = span(EDGE, wide - EDGE); things.push({ id: ++id, kind: 'lantern', r: SIZE.lantern, x: left + x, y: R.from, vx: (x > wide / 2 ? -1 : 1) * span(0, .012), up: span(.085, .11), t0: t, a: span(0, 6) }); };
  // pid sets off f. how: 'tap', or 'chain' when a neighbor did it.
  function burst(pid, f, t, how, sweet) {
    const p = person(pid), q = where(f, t); things.splice(things.indexOf(f), 1); const fine = sweet || how === 'chain', pts = phase === 'warm' ? 0 : how === 'chain' ? R.chain : f.kind === 'gold' ? R.gold : sweet ? R.perfect : R.burst;
    p.pts += pts; p.cuts++; if (sweet) p.perfect++; emit({ type: 'burst', pid, f, pts, x: q.x, y: q.y, perfect: !!sweet, chain: how === 'chain', t }); return fine;
  }
  const S = {
    get phase() { return phase; }, get things() { return things; }, people, person,
    get left() { return phase === 'play' ? R.secs : phase === 'big' ? R.big : 0; },
    /** Where there's room: from l on, w wide. */
    room(l, w) { left = l; wide = w; EDGE = Math.min(.15, w * .2); }, remain: (t) => Math.max(0, S.left - (t - t0)),
    go(p, t) {
      phase = p; t0 = t; next = t + (p === 'play' ? .1 : .4); chains = [];
      if (p === 'warm') lamps = [t + 6]; if (p === 'big') { things = things.filter((f) => f.kind !== 'lantern'); next = t; }
      if (p === 'play') { things = []; golds = [span(12, 18), span(26, 33), span(41, 46)]; duos = [span(8, 11), span(21, 25), span(36, 39)]; lamps = [9, 17, 24, 30, 36, 42].map((s) => s + span(-2, 2)); Object.keys(people).forEach((k) => { const on = people[k].on; delete people[k]; person(k).on = on; }); }
      if (p === 'over') things = [];
    },
    step(t) {
      const into = t - t0; if (phase !== 'over' && t >= next) { wave(t); const k = into / R.secs; next = t + (phase === 'warm' ? 1.9 : phase === 'big' ? .9 : into > R.secs - R.rush ? 1.05 : 1.95 - .5 * k); }
      if (phase === 'play' || phase === 'warm') while (lamps.length && into > lamps[0] - (phase === 'warm' ? t0 : 0)) { lamps.shift(); lamp(t); if (phase === 'warm') lamps.push(into + t0 + 14); }
      if (phase === 'play') { if (golds.length && into > golds[0]) { golds.shift(); const x = freeX(); rise('gold', x, span(.15, .3), clampX(x + span(-.4, .4)), 1.5, t, 'willow'); } if (duos.length && into > duos[0]) { duos.shift(); if (playing() > 1) { const x = span(wide * .3, wide * .7); rise('duo', x, .3, x, 2.3, t, 'peony'); emit({ type: 'duoUp' }); } } }
      // What a perfect one set off.
      const due = chains.filter((c) => t >= c.at); chains = chains.filter((c) => t < c.at);
      for (const c of due) { for (const f of things.slice()) { if (f.kind !== 'shell' || t < f.t0) continue; const q = where(f, t); if (q.y > R.over || Math.hypot(q.x - c.x, q.y - c.y) > c.far) continue; c.run.n++; c.run.pts += phase === 'warm' ? 0 : R.chain; burst(c.pid, f, t, 'chain'); chains.push({ at: t + .13, x: q.x, y: q.y, far: .2, pid: c.pid, run: c.run }); c.run.x = q.x; c.run.y = q.y; } }
      for (const c of due) if (c.run.n > 1 && !c.run.said && !chains.some((d) => d.run === c.run)) { c.run.said = true; const p = person(c.pid); p.best = Math.max(p.best, c.run.n); emit({ type: 'chain', pid: c.pid, n: c.run.n, x: c.run.x, y: c.run.y }); }
      things = things.filter((f) => { if (f.kind === 'lantern') return where(f, t).y > -.12; if (t - f.t0 < f.up + f.hang) return true; const q = where(f, t); emit({ type: 'fizz', f, x: q.x, y: q.y }); return false; });
      if (phase === 'play' && into >= R.secs) { S.go('big', t); emit({ type: 'big' }); } else if (phase === 'big' && into >= R.big) { S.go('over', t); emit({ type: 'over' }); }
    },
    /** Somebody taps, pointing at x, y. seen = the moment they were looking at, a little earlier, because the picture took time to reach them and the tap to get here. Whatever passed there since then counts. */
    tap(pid, x, y, t, seen = t) {
      const p = person(pid), at = { x, y }; if (phase === 'over') return ''; if (t < p.out || t < p.next) return 'wait'; p.taps++; seen = Math.min(t, Math.max(seen, t - .4));
      const far = (f) => near(where(f, Math.max(f.t0, seen)), where(f, t), at); let best = null, d = Infinity, close = Infinity;
      for (const f of things) { if (f.kind === 'lantern' || t < f.t0 || where(f, t).y > R.over) continue; const k = far(f); close = Math.min(close, k - f.r - R.reach); if (k < f.r + R.reach && k < d) { best = f; d = k; } }
      if (best) {
        p.hits++; p.next = t + R.quick * .5; const f = best;
        if (f.kind === 'duo') {
          f.lit[pid] = t; const L = Object.keys(f.lit).filter((k) => people[k] && t - f.lit[k] < R.together); emit({ type: 'lit', pid, f, n: L.length }); if (L.length < f.need) return 'lit';
          const q = where(f, t), pts = phase === 'warm' ? 0 : R.duo; things.splice(things.indexOf(f), 1); L.forEach((k) => { people[k].pts += pts; people[k].cuts++; }); emit({ type: 'duo', pids: L, f, pts, x: q.x, y: q.y }); chains.push({ at: t + .16, x: q.x, y: q.y, far: .3, pid, run: { n: 1, pts: 0, said: true, x: q.x, y: q.y } }); return 'duo';
        }
        const from = seen - f.t0 - f.up, to = t - f.t0 - f.up, sweet = f.kind === 'shell' && from <= R.sweet && to >= -R.sweet, q = where(f, t); burst(pid, f, t, 'tap', sweet);
        if (sweet) chains.push({ at: t + .14, x: q.x, y: q.y, far: .24, pid, run: { n: 1, pts: 0, x: q.x, y: q.y } }); return sweet ? 'perfect' : 'burst';
      }
      if (phase === 'big') { p.next = t + R.quick; p.pts += R.spark; emit({ type: 'spark', pid, x, y, pts: R.spark }); return 'spark'; } // in the finale every tap is a firework
      const l = things.find((f) => f.kind === 'lantern' && where(f, t).y < R.over && far(f) < f.r * .9); // a lantern only when it's really hit, and never instead of a shell beside it
      if (l) { const q = where(l, t), lost = phase === 'warm' ? 0 : Math.min(p.pts, R.lantern); things.splice(things.indexOf(l), 1); p.pts -= lost; p.bad++; p.out = t + R.out; emit({ type: 'lantern', pid, f: l, pts: -lost, x: q.x, y: q.y }); return 'lantern'; }
      p.next = t + R.again; if (close < .05) p.close++; emit({ type: 'miss', pid, x, y }); return 'miss';
    },
    drop(pid) { delete people[pid]; },
    /** Nothing new for a moment. */
    rest(t) { next = Math.max(next, t + .5); },
    // Who's ahead. The same points, the same place.
    table() { const L = Object.keys(people).map((pid) => ({ pid, ...people[pid] })).sort((a, b) => b.pts - a.pts || b.cuts - a.cuts); L.forEach((p, i) => { p.place = i && L[i - 1].pts === p.pts ? L[i - 1].place : i + 1; }); return L; }
  };
  return S;
}
