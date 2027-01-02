// The game itself: what flies, what a swing cuts and what it's worth. No page in here, so the computer can play it in the tests.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds.
export const KINDS = ['mango', 'pakwan', 'dragon', 'mangosteen', 'dalandan', 'niyog', 'rambutan', 'pinya'];
const SIZE = { mango: .088, pakwan: .118, dragon: .094, mangosteen: .08, dalandan: .08, niyog: .09, rambutan: .078, pinya: .1, durian: .102, gold: .088, big: .25 };
export const G = .95; // how hard things fall
export const R = { secs: 50, rush: 10, big: 8, cut: 10, gold: 50, durian: 30, out: 2, slash: 5, many: 3, fast: 2.2, reach: 1.22, most: 26 };
// fast = a swing is anything quicker than this many screen heights a second. Slower, and the tip only points: that's how you steer around a durian.
// reach = how much bigger everything is for a blade than it looks. A hand in the air isn't a mouse.

export const where = (f, t) => { const s = t - f.t0; return f.kind === 'big' ? { x: f.x, y: f.y + Math.sin(s * 1.7) * .012 } : { x: f.x + f.vx * s, y: f.y + f.vy * s + G * s * s / 2 }; };
// How close a straight stroke comes to a point.
const near = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0; return Math.hypot(a.x + dx * k - p.x, a.y + dy * k - p.y); };

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', t0 = 0, next = 0, id = 0, golds = [], things = [], wave = 0, last = ''; const people = {};
  const any = (L) => L[Math.floor(rnd() * L.length)], span = (a, b) => a + (b - a) * rnd();
  const person = (pid) => people[pid] || (people[pid] = { pts: 0, cuts: 0, bad: 0, best: 0, swings: 0, hits: 0, out: 0, p: null, sw: null });
  const playing = () => Math.max(1, Object.values(people).filter((p) => p.on !== false).length);
  // From below, up to the height `top`, and on to `to` on the other side of its flight.
  function toss(kind, x, top, to, t) {
    const r = SIZE[kind] * (playing() > 10 ? .86 : 1), y = 1 + r * 1.3, vy = -Math.sqrt(2 * G * (y - top)), air = -2 * vy / G, f = { id: ++id, kind, r, x, y, vx: (to - x) / air, vy, t0: t, a: span(-.5, .5), spin: span(-1.5, 1.5) }; things.push(f); return f;
  }
  function throwWave(t) {
    const into = t - t0, rush = phase === 'play' && into > R.secs - R.rush, warm = phase === 'warm', crowd = .7 + .3 * Math.min(8, playing()), edge = .16, W = wide, x = () => span(edge, W - edge), top = () => span(.16, .44);
    const room = R.most - things.length; if (room <= 0) return;
    const n = Math.min(room, warm ? 2 : Math.round((rush ? 3.4 : 1.7 + into / R.secs * 1.6) * crowd)), how = warm ? 'free' : any(['free', 'row', 'fan', 'free', 'sides'].filter((h) => h !== last)); last = how; wave++;
    const kind = () => any(KINDS), c = span(W * .3, W * .7);
    for (let i = 0; i < n; i++) {
      const s = n > 1 ? i / (n - 1) : .5, d = t + (how === 'row' ? i * .07 : how === 'fan' ? 0 : i * .13);
      if (how === 'row') { const h = .3 + .08 * Math.sin(wave), a = W * .5 + (s - .5) * Math.min(W - .5, .27 * n); toss(kind(), a, h, a, d); } // side by side, for one long stroke
      else if (how === 'fan') toss(kind(), c + (s - .5) * .2, top(), Math.max(edge, Math.min(W - edge, c + (s - .5) * W * .95)), d);
      else if (how === 'sides') { const l = i % 2; toss(kind(), l ? W - edge : edge, top(), l ? span(W * .2, W * .55) : span(W * .45, W * .8), d); }
      else { const a = x(); toss(kind(), a, top(), Math.max(edge, Math.min(W - edge, a + span(-.4, .4))), d); }
    }
    if (phase === 'play' && !rush && into > 7 && rnd() < .3 + into / R.secs * .35) { const a = x(); toss('durian', a, span(.2, .45), Math.max(edge, Math.min(W - edge, a + span(-.5, .5))), t + span(.1, .6)); }
    if (golds.length && into > golds[0]) { golds.shift(); const a = x(); toss('gold', a, .18, W - a, t + .3); }
  }
  const S = {
    get phase() { return phase; }, get things() { return things; }, people, person,
    get left() { return phase === 'play' ? R.secs : phase === 'big' ? R.big : 0; },
    wide(w) { wide = w; },
    remain: (t) => Math.max(0, S.left - (t - t0)),
    go(p, t) {
      phase = p; t0 = t; next = t + (p === 'play' ? .2 : .6); wave = 0;
      if (p === 'play') { things = []; golds = [span(14, 20), span(28, 36)]; Object.keys(people).forEach((k) => { const on = people[k].on; delete people[k]; person(k).on = on; }); }
      if (p === 'big') { things = things.filter((f) => f.kind !== 'durian'); things.push({ id: ++id, kind: 'big', r: SIZE.big, x: wide / 2, y: .54, t0: t, a: 0, spin: 0, vx: 0, vy: 0, n: 0 }); }
      if (p === 'over') things = [];
    },
    step(t) {
      if ((phase === 'warm' || phase === 'play') && t >= next) { throwWave(t); const k = (t - t0) / R.secs, rush = phase === 'play' && t - t0 > R.secs - R.rush; next = t + (phase === 'warm' ? 1.7 : rush ? .95 : 1.95 - .55 * k); }
      things = things.filter((f) => f.kind === 'big' || where(f, t).y < 1.3 || t < f.t0 + .5);
      Object.keys(people).forEach((pid) => { const sw = people[pid].sw; if (sw && t - sw.at > .28) S.rest(pid); });
      if (phase === 'play' && t - t0 >= R.secs) { emit({ type: 'big' }); S.go('big', t); } else if (phase === 'big' && t - t0 >= R.big) { const b = things.find((f) => f.kind === 'big'); if (b) emit({ type: 'burst', f: b }); S.go('over', t); emit({ type: 'over' }); }
    },
    // A swing is over: what was cut in one go counts extra.
    rest(pid) { const p = people[pid], w = p && p.sw; if (!w) return; p.sw = null; p.swings++; if (w.n) p.hits++; p.best = Math.max(p.best, w.n); if (w.n >= R.many && phase !== 'warm') { const pts = w.n * R.cut; p.pts += pts; emit({ type: 'many', pid, n: w.n, pts, x: w.x, y: w.y }); } else if (w.n >= R.many) emit({ type: 'many', pid, n: w.n, pts: 0, x: w.x, y: w.y }); },
    /** The tip of somebody's sword is at x, y now. seen = the moment they were looking at, a little earlier, because their move took time to get here. Cuts whatever is in the way, as it was then or as it is now. */
    tip(pid, x, y, t, seen = t) {
      const p = person(pid), a = p.p, b = { x, y, t }; p.p = b; if (!a || t <= a.t || t - a.t > .25) { S.rest(pid); return 0; }
      const len = Math.hypot(x - a.x, y - a.y), v = len / (t - a.t), dir = { x: (x - a.x) / (len || 1), y: (y - a.y) / (len || 1) };
      if (v < R.fast) { if (p.sw && t - p.sw.at > .09) S.rest(pid); return v; }
      if (p.sw && p.sw.dir.x * dir.x + p.sw.dir.y * dir.y < -.2) S.rest(pid); // back again: that's another swing
      if (!p.sw) p.sw = { n: 0, at: t, dir, big: false }; p.sw.at = t; p.sw.dir = dir; if (t < p.out) return v;
      for (const f of things.slice()) {
        if (t < f.t0) continue; const r = f.r * (f.kind === 'durian' ? .86 : R.reach), now = where(f, t), then = where(f, Math.max(f.t0, seen)); // a durian only when it's really hit
        if (Math.min(near(a, b, now), near(a, b, then)) > r) continue;
        if (f.kind === 'big') { if (p.sw.big) continue; p.sw.big = true; f.n++; p.pts += R.slash; p.cuts++; emit({ type: 'slash', pid, f, pts: R.slash, x: now.x + dir.x * .02, y: now.y, ang: Math.atan2(dir.y, dir.x) }); continue; }
        things.splice(things.indexOf(f), 1); const ang = Math.atan2(dir.y, dir.x);
        if (f.kind === 'durian') { const lost = Math.min(p.pts, R.durian); p.pts -= lost; p.bad++; p.out = t + R.out; p.sw.n = 0; emit({ type: 'durian', pid, f, pts: -lost, x: now.x, y: now.y, ang }); return v; }
        const pts = phase === 'warm' ? 0 : f.kind === 'gold' ? R.gold : R.cut; p.pts += pts; p.cuts++; p.sw.n++; p.sw.x = now.x; p.sw.y = now.y; emit({ type: 'cut', pid, f, pts, x: now.x, y: now.y, ang, t });
      }
      return v;
    },
    drop(pid) { delete people[pid]; },
    // Who's ahead. The same points, the same place.
    table() { const L = Object.keys(people).map((pid) => ({ pid, ...people[pid] })).sort((a, b) => b.pts - a.pts || b.cuts - a.cuts); L.forEach((p, i) => { p.place = i && L[i - 1].pts === p.pts ? L[i - 1].place : i + 1; }); return L; }
  };
  return S;
}
