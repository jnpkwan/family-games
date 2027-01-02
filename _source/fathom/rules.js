// The game itself: crews of four on one rope and one breath, going down a trench. No page in here, so the computer can play it in the tests.
// Two teams. Each has one crew, or two when it has more than five people (crewsFor). The first half of the crews are team 0 (side), the others team 1.
// Everything is measured in screen heights. Every crew has a lane of its own, w wide: x goes from 0 to w, y is how deep (0 = the surface). Time is in seconds.
// The whole game: get as deep as you dare and back up before the air is gone. Depth is points, and somebody who runs out of air gets none.
// Four jobs: the diver steers (a tap kicks), the light shows what's there (a tap flashes), the harpoon shoots creatures away, over to the other team, and air pops bubbles for more of it, and is the only one who sees how much is left.
export const JOBS = ['dive', 'light', 'gun', 'air'];
export const M = 12; // meters in one screen height
// Each dive: how much of its creatures there are (the bigger the number, the more often), how long between two, how wide the trench is at the top and far down (1 = the whole lane), how many bubbles are bad, and what a meter is worth.
export const DIVES = [
  { name: 'The reef', worth: 1, gap: 2.9, open: [.9, .7], dark: .74, bad: 0, kinds: { jelly: 5, turtle: 1 } },
  { name: 'The wreck', worth: 1, gap: 2.6, open: [.88, .66], dark: .86, bad: .2, kinds: { jelly: 4, eel: 3, turtle: 1 } },
  { name: 'The cave', worth: 1, gap: 2.4, open: [.84, .54], dark: .91, bad: .25, kinds: { jelly: 3, eel: 2, squid: 3, turtle: 1 } },
  { name: 'The trench', worth: 2, gap: 2.1, open: [.86, .6], dark: .93, bad: .3, kinds: { jelly: 3, eel: 3, squid: 2, angler: 3, turtle: 1 } }
];
export const R = { top: .2, air: 50, most: 58, down: .3, up: .36, bottom: 13.4, rope: .112, body: .034, kick: .62, kickFor: .35, kickCost: .7, kickAgain: .9, beam: .62, wide: .3, halo: .1, flash: 1.2, flashAgain: 7, shot: 2.4, shotFor: .36, reload: .6, bubble: 2.2, bubbleGap: 3.3, pop: .07, ride: 1.5, rideAt: .85, safe: 1.6, ink: 5, wipe: 3, fly: .9, long: 95 };
// air, most = seconds of breath at the start, and the most a crew can have. rope = between two people. wipe = how many taps of the light clear the ink. long = a dive never takes longer.
export const COST = { jelly: 2.5, eel: 4, angler: 5, squid: 0, wall: 1, bad: 2.5 };
const SIZE = { jelly: .036, eel: .03, squid: .05, angler: .05, turtle: .05 }, LIFE = { jelly: 1, eel: 2, squid: 1, angler: 1, turtle: 1 };
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mixed = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** How many crews there are in all, when the bigger team has this many people. */
export const crewsFor = (most) => (most > 5 ? 4 : 2);
/** The job of the i-th of n people in a crew on this dive. They move on by one every dive, so in four dives everybody had everything. */
export const jobOf = (i, dive, n = 4) => { const m = Math.max(4, n), k = (i + dive) % m; return k < 4 ? JOBS[k] : k % 2 ? 'gun' : 'light'; };
// The practice dive before the first one: one job after the other has one thing to do, and everybody sees what it's good for. Nothing in it can go wrong, and it isn't worth anything.
// to = how deep the diver has to get. lo, hi = about where a crew waits while the others do their bit. hold = how long the light has to be on it. long = nobody waits longer than this for a crew. after = how long what it was good for stays up.
export const DRILL = ['dive', 'light', 'gun', 'air', 'up'], D0 = { to: 1.25, lo: 1.14, hi: 1.29, hold: .45, pops: 3, air: 12, last: 20, long: 15, after: 3.2, mate: 2.6 };
export const meters = (y) => Math.max(0, Math.round(y * M));
/** The seconds it takes from here to the top. */
export const wayUp = (y) => y / R.up + 1;

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', dive = 0, now = 0, t0 = 0, id = 0, crews = [], flying = [], seq = [], seed = 1, doneAt = 0, people = {}, bubbles = [], drill = null; const D = () => DIVES[dive], span = (a, b) => a + (b - a) * rnd();
  const w = () => wide / Math.max(1, crews.length);
  // The trench, the same for every crew: its middle and how far it is from there to a wall.
  function walls(y) { const [a, b] = D().open, k = clamp((y - .5) / 1.2, 0, 1), o = 1 - (1 - (a + (b - a) * clamp(y / 6, 0, 1))) * k, s = Math.sin(y * 1.15 + seed) * .62 + Math.sin(y * 2.4 + seed * 2.1) * .38, W = w(); return { c: W / 2 + s * (1 - o) * W / 2, h: o * W / 2 }; }
  const inside = (x, y, r = R.body) => { const q = walls(y); return clamp(x, q.c - q.h + r, q.c + q.h - r); };
  const fresh = (i, n) => ({ i, side: i < n / 2 ? 0 : 1, score: 0, hands: [], rope: [], beasts: [], bubbles: [], shots: [], cam: 0, air: R.air, deep: 0, state: 'boat', ...idle() });
  const idle = () => ({ dir: 1.57, vx: 0, vy: 0, kick: -9, ride: 0, safe: 0, ink: 0, wiped: 0, flash: -9, fired: -9, bump: 0, n: 0, next: 0, nextB: 0, won: 0, way: 1, warned: false, endAt: 0 });
  const lead = (c) => c.rope[0], hand = (c, job) => c.hands.find((h) => h.job === job), at = (c, h) => c.rope[c.hands.indexOf(h)] || lead(c);
  // Where somebody points, in their own lane.
  const aim = (c, h) => ({ x: h.x - c.i * w(), y: h.y - R.top + c.cam });
  /* ---------- what lives there ---------- */
  function add(c, kind, x, y, o = {}) { const b = { id: ++id, kind, x, y, vx: 0, vy: 0, r: SIZE[kind], hp: LIFE[kind], t0: now, w: span(0, 6), calm: now + .5, flee: 0, ...o }; c.beasts.push(b); return b; }
  function visit(c) {
    const e = seq[c.n++ % seq.length], p = lead(c), y = p.y + c.way * .78; if (y < .45 || y > R.bottom + .1) return; const q = walls(y), x = q.c + e.u * (q.h - .05);
    if (e.kind === 'angler') add(c, 'angler', q.c + e.side * (q.h - .035), y, { side: e.side, state: 'wait' }); else if (e.kind === 'squid') add(c, 'squid', e.side < 0 ? -.06 : w() + .06, p.y + c.way * .3, { side: e.side, at: now + 2.9 }); else if (e.kind === 'turtle') add(c, 'turtle', x, y, { go: e.side, off: 0 }); else if (e.kind === 'eel') add(c, 'eel', x, y, { end: now + 9, trail: [] }); else add(c, 'jelly', x, y, { home: x });
  }
  function air(c) { const e = seq[(c.n * 3 + (c.b = (c.b || 0) + 1)) % seq.length], p = lead(c), y = p.y + (c.way > 0 ? span(.3, .58) : -span(.2, .5)); if (y < .2) return; c.bubbles.push({ id: ++id, x: inside(walls(y).c + e.v * walls(y).h, y, .04), y, bad: e.bad, t0: now, w: e.u * 6 }); }
  const lose = (c, s, why, x, y) => { c.air = drill ? Math.max(3, c.air - s) : c.air - s; c.safe = now + R.safe; emit({ type: 'hurt', crew: c.i, why, x, y, s }); };
  // A creature that's been hit swims over to the other team: the crew that's deepest gets most of them.
  function send(c, b) {
    const L = crews.filter((o) => o.side !== c.side && o.state === 'dive' && lead(o).y > .5 && o.beasts.length + flying.filter((f) => f.to === o.i).length < 6).sort((p, q) => lead(q).y - lead(p).y), to = drill ? crews[(c.i + crews.length / 2) % crews.length] : L[rnd() < .65 ? 0 : Math.floor(rnd() * L.length)]; if (!to || b.kind === 'angler' || (b.hops || 0) > 1) { emit({ type: 'gone', crew: c.i, kind: b.kind, x: b.x, y: b.y }); return false; }
    flying.push({ kind: b.kind, hops: (b.hops || 0) + 1, from: c.i, to: to.i, t0: now, x: b.x + c.i * w(), y: b.y - c.cam + R.top }); const g = hand(c, 'gun'); if (g) g.sent++; emit({ type: 'sent', crew: c.i, to: to.i, kind: b.kind, x: b.x, y: b.y }); return true;
  }
  function land(f) { const c = crews[f.to]; if (drill) { emit({ type: 'land', crew: f.to, from: f.from, kind: f.kind, x: w() / 2, y: lead(c).y }); return; } if (!c || c.state !== 'dive') return; const p = lead(c), s = f.from < f.to ? -1 : 1, y = Math.max(.4, p.y + c.way * .34), x = s < 0 ? .02 : w() - .02, o = { sent: f.from, hops: f.hops, calm: now + .9 }; if (f.kind === 'squid') add(c, 'squid', x, y, { ...o, side: s, at: now + 3.2 }); else if (f.kind === 'eel') add(c, 'eel', x, y, { ...o, end: now + 8, trail: [] }); else add(c, 'jelly', x, y, { ...o, home: inside(w() / 2 + span(-.2, .2) * w(), y, .05) }); emit({ type: 'land', crew: c.i, from: f.from, kind: f.kind, x, y }); }
  /* ---------- the practice dive ---------- */
  const turn = () => (drill ? (DRILL[drill.step] === 'up' ? 'dive' : DRILL[drill.step]) : ''), did = (c) => { const q = drill.crews[c.i]; if (q.done) return; q.done = true; q.at = now; emit({ type: 'did', crew: c.i, step: drill.step }); };
  function begin(k) {
    drill.step = k; drill.t0 = now; drill.end = 0; drill.crews = crews.map(() => ({ done: false, held: 0, pops: 0, at: 0 }));
    crews.forEach((c) => { const q = walls(1.5), side = c.i % 2 ? -1 : 1; c.shots = [];
      if (DRILL[k] === 'light') { const x = q.c + side * q.h * .62; c.beasts = []; add(c, 'jelly', x, D0.to + .17, { home: x, still: true, calm: Infinity }); }
      if (DRILL[k] === 'air') { c.beasts = []; c.air = D0.air; } if (DRILL[k] === 'up') { c.bubbles = []; c.air = D0.last; } });
    emit({ type: 'step', step: k });
  }
  function practice(dt) {
    const k = DRILL[drill.step], t = now - drill.t0;
    crews.forEach((c) => { const q = drill.crews[c.i], p = lead(c), b = c.beasts.find((o) => o.still), late = t > D0.long, h = hand(c, turn()), mate = !h || !drill.human(h.pid);
      if (k === 'dive' && (p.y >= D0.to || late)) did(c);
      if (k === 'light' && b) { const on = flashing(c) || beams(c).some((m) => { const d = hyp(b.x - m.x, b.y - m.y), a = Math.atan2(b.y - m.y, b.x - m.x) - m.dir; return d < m.len && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < R.wide; }); q.held = on ? q.held + dt : 0; if (late || (q.held > D0.hold && (!mate || t > D0.mate))) { b.found = true; did(c); } }
      if (k === 'gun' && !q.done && late && b) { b.dead = true; send(c, b); did(c); }
      if (k === 'air') { const good = c.bubbles.filter((o) => !o.bad).length; if (!q.done && good < 2) for (let i = good; i < 3; i++) { const y = p.y + span(-.02, .3), w1 = walls(y), s = i % 2 ? 1 : -1; c.bubbles.push({ id: ++id, x: inside(w1.c + s * w1.h * span(.35, .8), y, .05), y, bad: false, t0: now, w: span(0, 6) }); } if (q.pops >= D0.pops || late) did(c); }
      if (k === 'up' && c.state === 'dive' && late) surface(c); });
    if (!drill.end && drill.crews.every((q) => q.done)) drill.end = now + D0.after; if (drill.end && now > drill.end) { if (drill.step < DRILL.length - 1) begin(drill.step + 1); else { drill.end = Infinity; emit({ type: 'drilled' }); } }
  }
  function surface(c) { c.state = 'safe'; c.endAt = now; c.beasts = []; c.bubbles = []; c.shots = []; did(c); emit({ type: 'practiced', crew: c.i, pts: Math.round(c.deep * M) }); }
  /* ---------- the light ---------- */
  function beams(c) { const inked = now < c.ink; return c.hands.filter((h) => h.job === 'light').map((h) => { const p = at(c, h), a = aim(c, h); return { x: p.x, y: p.y, dir: h.seen ? Math.atan2(a.y - p.y, a.x - p.x) : 1.57, len: R.beam * (inked ? .4 : 1) }; }); }
  const flashing = (c) => now < c.flash + R.flash;
  function lit(c, x, y) { if (flashing(c) || y < .8) return true; if (hyp(x - lead(c).x, y - lead(c).y) < R.halo) return true; return beams(c).some((b) => { const d = hyp(x - b.x, y - b.y); if (d > b.len) return false; const a = Math.atan2(y - b.y, x - b.x) - b.dir; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < R.wide || d < .06; }); }
  /* ---------- everybody's tap ---------- */
  function tap(pid) {
    if (phase === 'warm') { const p = people[pid]; if (p && now - p.kick > .7) { p.kick = now; p.vx = Math.cos(p.dir) * .6; p.vy = Math.sin(p.dir) * .6; emit({ type: 'kick', x: p.x, y: p.y }); } return; }
    if (phase !== 'play') return; for (const c of crews) { const h = c.hands.find((o) => o.pid === pid); if (h) { if (c.state === 'dive' && h.seen) act(c, h); return; } }
  }
  function act(c, h) {
    if (drill && (h.job !== turn() || drill.crews[c.i].done)) return; const p = at(c, h), a = aim(c, h);
    if (h.job === 'dive') { if (now - c.kick < R.kickAgain || now < c.ride) return; c.kick = now; c.air -= R.kickCost; c.vx = Math.cos(c.dir) * R.kick; c.vy = Math.sin(c.dir) * R.kick; emit({ type: 'kick', crew: c.i, x: p.x, y: p.y }); return; }
    if (h.job === 'light') {
      if (now < c.ink) { if (++c.wiped >= R.wipe) { c.ink = 0; h.did++; emit({ type: 'wiped', crew: c.i, x: p.x, y: p.y }); } else emit({ type: 'wipe', crew: c.i, x: p.x, y: p.y }); return; }
      if (now - c.flash < R.flashAgain) return; c.flash = now; c.beasts.forEach((b) => { if (b.kind !== 'turtle' && Math.abs(b.y - p.y) < .9) { b.flee = now + 1.6; if (b.kind === 'squid') b.at += 1.6; h.did++; } }); emit({ type: 'flash', crew: c.i, x: p.x, y: p.y }); return;
    }
    if (h.job === 'gun') { if (now - (h.fired || -9) < R.reload) return; h.fired = now; const d = hyp(a.x - p.x, a.y - p.y) || 1; c.shots.push({ x: p.x, y: p.y, vx: (a.x - p.x) / d * R.shot, vy: (a.y - p.y) / d * R.shot, t0: now, by: h }); emit({ type: 'shoot', crew: c.i, x: p.x, y: p.y }); return; }
    if (now - (h.fired || -9) < .22) return; h.fired = now; const b = c.bubbles.map((o) => [hyp(o.x - a.x, o.y - a.y), o]).sort((q, r) => q[0] - r[0])[0]; if (b && b[0] < R.pop) pop(c, b[1], h); else { const l = c.beasts.find((o) => o.kind === 'angler' && o.state === 'wait' && hyp(o.x - o.side * .065 - a.x, o.y - .06 - a.y) < .05); if (l) lose(c, COST.bad, 'lure', l.x, l.y); else emit({ type: 'miss', crew: c.i, x: a.x, y: a.y }); }
  }
  function pop(c, o, h) { c.bubbles.splice(c.bubbles.indexOf(o), 1); if (o.bad) { lose(c, COST.bad, 'bad', o.x, o.y); return; } c.air = Math.min(R.most, c.air + R.bubble * (!drill && now - t0 > 65 ? .5 : 1)); if (drill) drill.crews[c.i].pops++; if (h) h.did++; emit({ type: 'air', crew: c.i, x: o.x, y: o.y }); }
  /* ---------- a crew under water ---------- */
  function swim(c, dt) {
    const p = lead(c), h = hand(c, 'dive'), a = h ? aim(c, h) : p, dx = a.x - p.x, dy = a.y - p.y, d = hyp(dx, dy), riding = now < c.ride, kicking = now < c.kick + R.kickFor;
    if (d > .02 && h && h.seen) { const q = Math.atan2(dy, dx) - c.dir; c.dir += Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-dt * 11)); }
    const top = riding ? R.rideAt : kicking ? R.kick : (dy < 0 ? R.up : R.down) * Math.min(1, d / .1), k = 1 - Math.exp(-dt * (kicking || riding ? 7 : 4.5)), go = h && h.seen ? top : 0, X = riding || kicking ? Math.cos(c.dir) : d ? dx / d : 0, Y = riding || kicking ? Math.sin(c.dir) : d ? dy / d : 0;
    c.vx += (X * go - c.vx) * k; c.vy += (Y * go - c.vy) * k; p.x += c.vx * dt; p.y = clamp(p.y + c.vy * dt, 0, R.bottom); if (Math.abs(c.vy) > .05) c.way += (Math.sign(c.vy) - c.way) * (1 - Math.exp(-dt * 5));
    if (drill && DRILL[drill.step] !== 'up' && (drill.step || drill.crews[c.i].done)) { const y = clamp(p.y, D0.lo, D0.hi); p.y += (y - p.y) * (1 - Math.exp(-dt * 12)); } const x = inside(p.x, p.y); if (x !== p.x) { if (Math.abs(c.vx) > .16 && now > c.bump && p.y > .7 && !drill) { c.bump = now + 1.2; c.air -= COST.wall; c.vx *= -.8; emit({ type: 'wall', crew: c.i, x: p.x, y: p.y }); } p.x = x; }
  }
  function beast(c, b, dt) {
    const p = lead(c), t = now, to = (x, y, v, k = 3) => { const dx = x - b.x, dy = y - b.y, d = hyp(dx, dy) || 1e-3, q = 1 - Math.exp(-dt * k); b.vx += (dx / d * v - b.vx) * q; b.vy += (dy / d * v - b.vy) * q; b.x += b.vx * dt; b.y += b.vy * dt; }, seen = lit(c, b.x, b.y);
    b.seen = seen; if (Math.abs(b.y - p.y) > 1.25) { b.dead = true; return; }
    if (b.still) { b.y += Math.sin(t * 1.4 + b.w) * .02 * dt; return; } if (b.kind === 'jelly') { b.x += (b.home + Math.sin((t - b.t0) * .9 + b.w) * .07 - b.x) * (1 - Math.exp(-dt * 1.4)); b.x = inside(b.x, b.y, .02); b.y += Math.sin(t * 1.4 + b.w) * .03 * dt - (t < b.flee ? c.way * -.25 * dt : 0); }
    if (b.kind === 'turtle') { b.x += b.go * .07 * dt; const q = walls(b.y); if (b.x < q.c - q.h + .07) b.go = 1; if (b.x > q.c + q.h - .07) b.go = -1; if (t > b.off && t > c.ride && hyp(b.x - p.x, b.y - p.y) < .085) { c.ride = c.safe = t + R.ride; b.dead = true; c.rides = (c.rides || 0) + 1; emit({ type: 'ride', crew: c.i, x: b.x, y: b.y }); } return; }
    if (b.kind === 'eel') { if (t > b.end) { to(b.x < w() / 2 ? -.4 : w() + .4, b.y, .5); if (b.x < -.1 || b.x > w() + .1) b.dead = true; } else if (t < b.flee) to(2 * b.x - p.x, 2 * b.y - p.y, .3); else { const q = c.rope.slice().sort((m, n) => hyp(m.x - b.x, m.y - b.y) - hyp(n.x - b.x, n.y - b.y))[0]; to(q.x, q.y, seen ? .15 : .31); } const L = b.trail, l = L[0]; if (!l || hyp(l.x - b.x, l.y - b.y) > .011) L.unshift({ x: b.x, y: b.y }); if (L.length > 20) L.pop(); }
    if (b.kind === 'squid') { if (b.done) { to(b.side < 0 ? -.4 : w() + .4, b.y + .2, .6); if (b.x < -.12 || b.x > w() + .12) b.dead = true; return; } const X = b.side < 0 ? .055 : w() - .055; to(X, p.y + c.way * .24, hyp(X - b.x, p.y + c.way * .24 - b.y) * 3.4 + .05, 6); if (t > b.at) { b.done = true; c.ink = t + R.ink; c.wiped = 0; emit({ type: 'ink', crew: c.i, x: b.x, y: b.y }); } return; }
    if (b.kind === 'angler') { const d = hyp(b.x - p.x, b.y - p.y); if (b.state === 'wait' && d < .17 && t > b.flee) { b.state = 'snap'; b.at = t + .4; emit({ type: 'snap', crew: c.i, x: b.x, y: b.y }); } else if (b.state === 'snap' && t > b.at) { b.state = 'rest'; b.at = t + 3; if (d < .15 && t > c.safe) lose(c, COST.angler, 'angler', b.x, b.y); } else if (b.state === 'rest' && t > b.at) b.state = 'wait'; return; }
    if (t > c.safe && t > b.calm && t > b.flee) { const q = c.rope.find((m) => hyp(m.x - b.x, m.y - b.y) < b.r + R.body * .8); if (q) { lose(c, COST[b.kind], b.kind, q.x, q.y); if (b.kind === 'eel') b.end = t; else b.calm = t + 3; if (q === p) { c.vx = (p.x - b.x) * 5; c.vy *= .2; } } }
  }
  function shoot(c, s, dt) {
    for (let i = 0; i < 2; i++) { s.x += s.vx * dt / 2; s.y += s.vy * dt / 2; const b = c.beasts.find((o) => !o.dead && !o.done && hyp(o.x - s.x, o.y - s.y) < o.r + .024); if (!b) continue; s.dead = true; if (b.kind === 'turtle') { b.dead = true; emit({ type: 'oops', crew: c.i, x: b.x, y: b.y }); return; } s.by.did++; if (drill) did(c); if (--b.hp > 0) { b.flee = now + .5; b.vx = s.vx * .2; b.vy = s.vy * .2; emit({ type: 'hit', crew: c.i, kind: b.kind, x: b.x, y: b.y }); return; } b.dead = true; send(c, b); return; }
    if (now > s.t0 + R.shotFor) s.dead = true;
  }
  function crew(c, dt) {
    const p = lead(c); if (c.state === 'dive') {
      swim(c, dt); if (!drill) c.air -= dt; else if (DRILL[drill.step] === 'up') c.air = Math.max(3, c.air - dt); c.deep = Math.max(c.deep, p.y); const t = now;
      if (!drill && t > c.next) { c.next = t + D().gap * (1 - .35 * clamp(p.y / 9, 0, 1)); if (p.y > .35 && c.beasts.length < 7) visit(c); } if (!drill && t > c.nextB) { c.nextB = t + R.bubbleGap; air(c); }
      c.beasts.forEach((b) => beast(c, b, dt)); c.shots.forEach((s) => shoot(c, s, dt)); for (const o of c.bubbles.slice()) { o.y -= .07 * dt; o.x = inside(o.x + Math.sin(t * 1.6 + o.w) * .025 * dt, o.y, .03); if (o.y < .05 || Math.abs(o.y - p.y) > 1) c.bubbles.splice(c.bubbles.indexOf(o), 1); else if (!drill && !o.bad && hyp(o.x - p.x, o.y - p.y) < .055) pop(c, o); }
      c.beasts = c.beasts.filter((b) => !b.dead); c.shots = c.shots.filter((s) => !s.dead);
      if (drill) { if (DRILL[drill.step] === 'up' && p.y < .02) surface(c); return rope(c, dt); } if (!c.warned && c.air < wayUp(p.y) + 2 && c.way > 0 && p.y > 1) { c.warned = true; emit({ type: 'turn', crew: c.i, x: p.x, y: p.y }); }
      if (p.y < .02 && c.deep > .6) { c.state = 'safe'; c.endAt = t; c.won = Math.round(c.deep * M) * D().worth; c.score += c.won; c.best = Math.max(c.best || 0, c.deep); emit({ type: 'safe', crew: c.i, pts: c.won, x: p.x, y: p.y }); } else if (c.air <= 0 || t - t0 > R.long) { c.air = 0; c.state = 'out'; c.endAt = t; emit({ type: 'out', crew: c.i, x: p.x, y: p.y, deep: meters(c.deep) }); }
      if (c.state !== 'dive') { c.beasts = []; c.bubbles = []; c.shots = []; c.ink = 0; }
    } else if (c.state === 'out') { p.y = Math.max(0, p.y - Math.max(1.1, p.y * .8) * dt); p.x += (inside(w() / 2, p.y) - p.x) * (1 - Math.exp(-dt)); c.way = -1; c.dir = -1.57; } else if (c.state === 'safe') { p.y += (0 - p.y) * (1 - Math.exp(-dt * 4)); c.way = 1; }
    rope(c, dt);
  }
  // The rope: everybody is pulled along by the one in front.
  function rope(c, dt) {
    const p = lead(c);
    for (let i = 1; i < c.rope.length; i++) { const a = c.rope[i - 1], b = c.rope[i], up = c.state === 'boat' || c.state === 'safe'; if (up) { const X = w() / 2 + (i - (c.rope.length - 1) / 2) * Math.min(.1, w() / (c.rope.length + .6)); b.x += (X - b.x) * (1 - Math.exp(-dt * 3)); b.y += (0 - b.y) * (1 - Math.exp(-dt * 3)); continue; } const d = hyp(b.x - a.x, b.y - a.y) || 1e-3; if (d > R.rope) { b.x = a.x + (b.x - a.x) / d * R.rope; b.y = a.y + (b.y - a.y) / d * R.rope; } else if (d < R.rope * .55) { b.x += (b.x - a.x) / d * dt * .12; b.y += (b.y - a.y) / d * dt * .12; } b.x = inside(b.x, b.y, .025); b.y = Math.max(0, b.y); }
    if (c.state === 'boat' || c.state === 'safe') p.x += (w() / 2 - (c.rope.length - 1) / 2 * Math.min(.1, w() / (c.rope.length + .6)) - p.x) * (1 - Math.exp(-dt * 3));
    const to = drill ? Math.max(0, p.y - (DRILL[drill.step] === 'up' ? .36 : .45)) : Math.max(0, p.y - (c.way > 0 ? .28 : .28 + .14 * Math.min(1, -c.way))); c.cam += (to - c.cam) * (1 - Math.exp(-dt * (c.state === 'out' ? 9 : 3.2)));
  }
  /* ---------- before the game: everybody swims around ---------- */
  function warm(dt) {
    Object.values(people).forEach((p) => { const dx = p.px - p.x, dy = p.py - p.y, d = hyp(dx, dy), go = p.seen ? .3 * Math.min(1, d / .1) : 0, k = 1 - Math.exp(-dt * (now < p.kick + .3 ? 1 : 4.5)); if (d > .02) { const q = Math.atan2(dy, dx) - p.dir; p.dir += Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-dt * 11)); } p.vx += ((d ? dx / d * go : 0) - p.vx) * k; p.vy += ((d ? dy / d * go : 0) - p.vy) * k; p.x = clamp(p.x + p.vx * dt, .04, S.room - .04); p.y = clamp(p.y + p.vy * dt, R.top, .95); });
    if (now > S.nextB) { S.nextB = now + .9; if (bubbles.length < 9) bubbles.push({ id: ++id, x: span(.08, S.room - .08), y: 1.02, w: span(0, 6) }); } bubbles = bubbles.filter((o) => { o.y -= .075 * dt; o.x += Math.sin(now * 1.6 + o.w) * .02 * dt; const p = Object.values(people).find((q) => hyp(q.x - o.x, q.y - o.y) < .07); if (p) emit({ type: 'air', x: o.x, y: o.y, pid: p.pid }); return !p && o.y > R.top + .02; });
  }
  const S = {
    get phase() { return phase; }, get dive() { return dive; }, get crews() { return crews; }, get flying() { return flying; }, get people() { return people; }, get bubbles() { return bubbles; }, get now() { return now; }, get t0() { return t0; }, get lane() { return w(); }, room: wide, nextB: 0, walls, lit, beams, flashing, aim, at, lead, hand, tap, inside,
    wide(v) { if (Math.abs(v - wide) < 1e-6) return; const k = v / wide; wide = v; crews.forEach((c) => [...c.rope, ...c.beasts, ...c.bubbles].forEach((o) => { o.x *= k; if (o.home) o.home *= k; })); },
    /** Who does what: one list for every crew, [{ pid, job }]. Somebody who keeps their place keeps what they did. */
    man(lists) { lists.forEach((L, i) => { const c = crews[i]; if (!c) return; const old = c.hands; c.hands = L.map(({ pid, job }) => { const o = old.find((h) => h.pid === pid && h.job === job); return o || { pid, job, x: (i + .5) * w(), y: .6, seen: false, did: 0, sent: 0 }; }); while (c.rope.length < c.hands.length) { const l = c.rope[c.rope.length - 1]; c.rope.push(l ? { x: l.x, y: l.y } : { x: w() / 2, y: 0 }); } c.rope.length = Math.max(1, c.hands.length); }); },
    /** warm, then new (how many crews, points at zero), ready (the boats, dive k), play, over. */
    go(p, t, k = 0) {
      now = t; drill = null; if (p === 'new') { crews = Array.from({ length: k }, (_, i) => fresh(i, k)); return; } phase = p; t0 = t; flying = []; if (p === 'warm') { crews = []; bubbles = []; return; }
      if (p === 'ready') { dive = k; seed = 1 + Math.floor(rnd() * 900); const r = mixed(seed), kinds = Object.entries(D().kinds), all = kinds.reduce((s, q) => s + q[1], 0); seq = Array.from({ length: 60 }, () => { let n = r() * all, kind = 'jelly'; for (const [q, v] of kinds) { n -= v; if (n <= 0) { kind = q; break; } } return { kind, u: r() * 2 - 1, v: (r() * 2 - 1) * .9, side: r() < .5 ? -1 : 1, bad: r() < D().bad }; }); crews.forEach((c) => { Object.assign(c, idle(), { beasts: [], bubbles: [], shots: [], cam: 0, air: R.air, deep: 0, state: 'boat', b: 0 }); const n = Math.max(4, c.rope.length), g = Math.min(.1, w() / (n + .6)); c.rope = Array.from({ length: n }, (_, i) => ({ x: w() / 2 + (i - (n - 1) / 2) * g, y: 0 })); c.rope.length = Math.max(1, c.hands.length || 4); }); doneAt = 0; }
      if (p === 'play') crews.forEach((c) => { c.state = 'dive'; c.next = t + 2; c.nextB = t + 1.5; });
    },
    /** The practice dive. human(pid) = is that a person? It starts at the boats, after 'ready'. It says { type: 'step' } for every step, 'did' when a crew has done it, and 'drilled' at the end. */
    drill(t, human) { now = t; phase = 'play'; t0 = t; drill = { human, step: 0, crews: [] }; crews.forEach((c) => { c.state = 'dive'; }); begin(0); }, get drilling() { return drill; }, get turn() { return turn(); },
    step(t) {
      const dt = clamp(t - now, 0, .05); now = t; if (phase === 'warm') { warm(dt); return; } if (phase === 'over') return; crews.forEach((c) => crew(c, dt)); if (phase !== 'play') return; if (drill) practice(dt);
      flying = flying.filter((f) => { if (now < f.t0 + R.fly) return true; land(f); return false; }); if (!drill && !doneAt && crews.every((c) => c.state !== 'dive' && lead(c).y < .05)) { doneAt = t + 1.6; } if (doneAt && t > doneAt) { phase = 'ready'; emit({ type: 'up', last: dive === DIVES.length - 1 }); }
    },
    point(pid, x, y) { if (phase === 'warm') { const p = people[pid]; if (p) { p.px = x; p.py = y; p.seen = true; } return; } for (const c of crews) for (const h of c.hands) if (h.pid === pid) { h.x = x; h.y = y; h.seen = true; } },
    person(pid) { return people[pid] || (people[pid] = { pid, x: span(.15, S.room - .15), y: R.top, vx: 0, vy: 0, px: S.room / 2, py: .5, dir: 1.57, kick: -9, seen: false }); }, drop(pid) { delete people[pid]; },
    where(pid) { for (const c of crews) { const h = c.hands.find((o) => o.pid === pid); if (h) return [c, h]; } return null; },
    /** What a phone should say. dive: down, up, hurt, ride. light: ready, wait, ink. gun: aim, sent. air: ok, turn (no time to lose), late. Everybody: safe, out. */
    /** In the practice dive: go (it's this one's turn), did (well done), look (it's somebody else's). */
    mood(c, h) { if (drill) return h.job !== turn() ? 'look' : drill.crews[c.i].done ? 'did' : DRILL[drill.step] === 'up' ? 'rise' : 'go'; if (c.state === 'safe' || c.state === 'out') return c.state; const p = lead(c), left = c.air - wayUp(p.y); if (h.job === 'dive') return now < c.ride ? 'ride' : now < c.safe - R.safe + 1 ? 'hurt' : c.way < 0 ? 'up' : 'down'; if (h.job === 'light') return now < c.ink ? 'ink' : now - c.flash < R.flashAgain ? 'wait' : 'ready'; if (h.job === 'gun') return 'aim'; return p.y < .5 ? 'ok' : left < 0 ? 'late' : left < 4 && c.way > 0 ? 'turn' : 'ok'; }
  };
  return S;
}

// The computer's crewmates, one for every job. zeal = how good they are.
export function makeMate(rnd = Math.random) {
  let x = 0, y = .6, fresh = true, wait = 0, err = 0, goal = null, bold = .8 + rnd() * .5;
  return { think(g, c, h, t, dt, zeal = .8) {
    if (c.state !== 'dive') { fresh = true; return; } const easy = g.drilling && t - g.drilling.t0 < D0.mate; const W = g.lane, p = g.lead(c), me = g.at(c, h); if (fresh) { fresh = false; x = p.x; y = p.y + .3; wait = t + .5 + rnd(); bold = .8 + rnd() * .5; } let X = x, Y = y, v = 1.3;
    const bad = c.beasts.filter((b) => b.kind !== 'turtle' && !b.done && !b.dead), near = (b) => Math.hypot(b.x - p.x, b.y - p.y);
    if (h.job === 'dive') {
      const left = c.air - wayUp(p.y), home = g.drilling ? g.drilling.step === 4 : left < 5 + 9 * (1.3 - bold) || p.y > R.bottom - .2; if (home) goal = 'up'; else if (left > 16) goal = null; const s = goal === 'up' ? -1 : 1; Y = p.y + s * .34; const q = g.walls(Y); X = q.c;
      for (const b of bad) { const d = (b.y - p.y) * s; if (d > -.05 && d < .36 && Math.abs(b.x - X) < .13) { const a = b.x - (q.c - q.h), e = q.c + q.h - b.x; X = a > e ? b.x - Math.min(.16, a * .6) : b.x + Math.min(.16, e * .6); } } const tu = c.beasts.find((b) => b.kind === 'turtle' && (b.y - p.y) * s > 0 && near(b) < .5); if (tu && !bad.some((b) => near(b) < .25)) { X = tu.x; Y = tu.y + s * .05; }
      if (c.beasts.some((b) => b.kind === 'eel' && near(b) < .14) && rnd() < dt * 2 * zeal) g.tap(h.pid); if (goal && left < 1 && rnd() < dt) g.tap(h.pid);
    } else if (h.job === 'light') {
      const b = bad.sort((m, n) => near(m) - near(n))[0]; if (b && near(b) < .8) { X = b.x; Y = b.y; } else { Y = p.y + Math.sign(c.way) * .4; X = g.walls(Y).c; } if (t > wait) { if (t < c.ink) { g.tap(h.pid); wait = t + .5 / zeal; } else if (t - c.flash > R.flashAgain && bad.filter((m) => near(m) < .26).length) { g.tap(h.pid); wait = t + 2; } }
    } else if (easy) { Y = me.y + .2; X = me.x; } else if (h.job === 'gun') {
      if (!goal || goal.dead || goal.done || !bad.includes(goal)) { goal = bad.filter((b) => near(b) < .72 && (b.seen || b.kind === 'jelly' || b.kind === 'squid')).sort((m, n) => near(m) - near(n))[0] || null; wait = t + (.35 + rnd() * .5) / zeal; err = (rnd() - .5) * .07 / zeal; }
      if (goal) { X = goal.x + goal.vx * .15 + err; Y = goal.y + goal.vy * .15 + err; if (t > wait && Math.hypot(x - X, y - Y) < .05) { g.tap(h.pid); wait = t + (R.reload + .15 + rnd() * .3) / zeal; err = (rnd() - .5) * .06 / zeal; } } else { Y = p.y + Math.sign(c.way) * .35; X = g.walls(Y).c; }
    } else {
      if (!goal || !c.bubbles.includes(goal)) { goal = c.bubbles.filter((o) => (!o.bad || rnd() < .12) && Math.abs(o.y - p.y) < .6).sort((m, n) => near(m) - near(n))[0] || null; wait = t + (.5 + rnd() * .9) / zeal; } if (goal) { X = goal.x; Y = goal.y; if (t > wait && Math.hypot(x - X, y - Y) < .05) { g.tap(h.pid); goal = null; } } else { X = me.x; Y = p.y + .2; }
    }
    const d = Math.hypot(X - x, Y - y), m = Math.min(d, v * dt); if (d > 1e-4) { x += (X - x) / d * m; y += (Y - y) / d * m; } g.point(h.pid, x + c.i * W, y - c.cam + R.top);
  } };
}
