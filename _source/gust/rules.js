// The rules of Gust: two giant paper planes race each other home, and a storm comes after them. Nothing here draws, listens or waits, so the tests can play a whole night in a second.
// Everybody on a plane has a job, and no job can do it alone:
//   pilot    points where the plane should go. The nose follows, but a nose alone gets nobody anywhere. A tap is a dodge: a jump to where they point, past a cloud or off a rock.
//   wind     taps behind the plane to blow it along. A breath takes half a second to fill, so a good aim beats a quick thumb. It goes away from where they tap, so when the pilot turns up, the wind has to go lower. Blowing from the wrong side pushes it into the rocks.
//   trouble  grabs a sleeping storm cloud, but only one that's near the plane, so the pilot has to fly there. Then they point at the others and tap, and it flies that way, as much faster as the plane is. A hit rains on them, and gives us a push.
//            They also send back what comes for us. And only their phone knows which way is the good one through a wall with two holes, so they have to shout.
// Twice or more on the way a big cloud swallows a plane. Only the whole crew can get it out: everybody has to tap at the same moment, so somebody has to count, out loud. Tapping away doesn't help: a tap only counts from a thumb that held still before it.
// Distances are in screen heights. A plane is somewhere in the world (x grows toward home); people point on the screen, and cam is how far along the screen is.
export const JOBS = ['pilot', 'wind', 'trouble'];
export const T = {
  top: .15, floor: .93, r: .052, secs: 90, // secs = the storm is home by then
  blow: .19, full: .5, rest: 6, edge: .36, // one full breath, how long it takes to fill, after how long without a sign somebody has put their phone away, and how far from the left side the plane behind stays
  most: .62, slow: .85, slip: 2.6, steer: 1.9, sink: .05, // how a plane flies: the fastest it gets, how soon it slows down, how soon it stops sliding sideways, how well it turns, how it sinks without wind
  reach: .44, sweet: .25, ring: .125, // wind counts this near, is best this far behind the tail, and this near to that spot it's perfect
  wet: 3.2, grab: .46, cloud: .5, turn: 1, life: 2.8, touch: .125, // rained on for so long, how near a cloud has to be to the plane to grab it, how fast it flies and how well it follows, for how long, how near a tap has to be
  mend: 2.8, sharp: 1.5, dodge: .5, ghost: 1.5, // up again by itself after so long, the next dodge, how long one lasts, and how long rocks can't hurt after a crash
  once: .42, calm: .9, early: 1.3, kept: 8 // swallowed by a cloud: all taps within so long are together, a thumb has to hold still for so long first, nothing counts right after it happened, when everybody taps anyway, and after so long it lets go by itself
};
/** Meters to go, for the boards: a screen's height is 50. */
export const METRES = 50;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
// Who does what: the first three have a job each, then wind and trouble get a second and a third one. From seven on there are two pilots, and the plane goes between what they want.
const SEATS = ['pilot', 'wind', 'trouble', 'wind', 'trouble', 'wind', 'pilot', 'trouble', 'wind', 'trouble'];
/** i = which one of the team, n = how many it is (the computer's players too), round = jobs move on by one every time. */
export const jobOf = (i, round, n) => { const k = Math.max(3, n); return SEATS[(i + round) % k % SEATS.length]; };

/** A way home: gates of rock with a gap, walls with two holes, and streams of wind that carry you. */
export function route(rnd, { far = 18.5, gap = .44, walls = 2, step = 1.55, streams = .5, banks = 2 } = {}) {
  const gates = [], flow = [], n = Math.floor((far - 2.6) / step), at = new Set(); for (let k = 0; k < walls; k++) at.add(Math.round((k + .7 + rnd() * .5) * n / (walls + .4))); let c = .5;
  for (let i = 0; i < n; i++) {
    const x = 2 + i * step + (rnd() - .5) * .25, w = .17 + rnd() * .1;
    if (at.has(i) && i > 0) { const m = .5 + rnd() * .07, h = .07; gates.push({ i, x, w: .24, wall: true, good: rnd() < .5 ? 0 : 1, holes: [[T.top + .005, m - h], [m + h, T.floor - .03]], solids: [[m - h, m + h], [T.floor - .03, 1.2], [-.3, T.top + .005]], done: [false, false] }); c = .5; continue; }
    const g = gap * (1.12 - .24 * i / n), go = (.13 + rnd() * .2) * (c > .68 ? -1 : c < .4 ? 1 : rnd() < .5 ? -1 : 1); c = clamp(c + go, T.top + g / 2 + .02, T.floor - g / 2 - .02);
    const kind = rnd(), S = []; if (kind > .24 || c > .5) S.push([-.3, c - g / 2]); if (kind < .76 || c < .5) S.push([c + g / 2, 1.2]); gates.push({ i, x, w, c, gap: g, holes: [[S[0][0] < 0 ? c - g / 2 : T.top, S[S.length - 1][1] > 1 ? c + g / 2 : T.floor]], solids: S, done: [false, false] });
    if (rnd() < streams) { const y = clamp(c + (rnd() - .5) * .5, .26, .82); flow.push({ x: x + w + .16, to: x + step - .3, y, h: .065 }); }
  }
  // The big clouds are in the middle between two gates, spread over the way, and not right in front of a wall with two holes, where the crew has something else to shout.
  const big = [], free = gates.slice(0, -1).map((g, k) => [g, gates[k + 1]]).filter(([g, q]) => !q.wall); for (let k = 0; k < banks && free.length; k++) { const i = Math.min(free.length - 1, Math.floor((k + .25 + rnd() * .5) * free.length / banks)), [g, q] = free[i], x = (g.x + g.w + q.x) / 2; if (big.every((b) => Math.abs(b.x - x) > .5)) { big.push({ x, done: [false, false] }); } }
  return { far, gates, flow: flow.filter((f) => !big.some((b) => b.x > f.x - .1 && b.x < f.to + .1)), banks: big };
}

export function makeGame({ rnd = Math.random, emit = () => {} } = {}) {
  const people = {}, planes = [0, 1].map((team) => ({ team })), G = { people, planes, clouds: [], phase: 'over', t0: 0, t: 0, cam: 0, storm: -1, wide: 1.78, map: { far: 18.5, gates: [], flow: [] }, hard: {}, T, winner: -1, why: '' };
  let id = 0, spawn = 0, calls = {};
  const crew = (k, job) => Object.values(people).filter((p) => p.team === k && (!job || p.job === job));
  // Somebody who gave no sign for a while has put their phone away: nobody waits for them, and the page lets the computer take over. The wind has to tap, for the others pointing is enough.
  G.idle = (p) => !!p.human && (p.idle || 0) > T.rest * (p.finger ? 2 : 1); const awake = (k) => crew(k).filter((p) => p.job && !G.idle(p));
  G.team = crew; G.screen = (x) => x - G.cam; G.left = (t) => Math.max(0, T.secs - (t - G.t0)); G.part = (k) => clamp((planes[k].x - planes[k].from) / (G.map.far - planes[k].from), 0, 1);
  G.person = (pid, team, job) => { const p = people[pid] || (people[pid] = { pid, x: G.wide / 2, y: .5, taps: 0, blown: 0, sent: 0, rained: 0, saved: 0, sharp: 0, perfect: 0, clean: 0, idle: 0, hasty: 0 }); p.team = team; if (job) p.job = job; return p; };
  G.drop = (pid) => { delete people[pid]; };
  const reset = (p) => Object.assign(p, { x: p.team ? .42 : .42, y: (p.team ? 1 : 0) ^ (G.hard.flip ? 1 : 0) ? .64 : .4, vx: .2, vy: 0, a: 0, from: .42, wet: 0, down: 0, mend: 0, need: 0, why: '', ghost: 0, home: 0, push: 0, stuck: 0, first: 0, yes: [], apart: -9, count: 0, side: (p.team ? 1 : 0) ^ (G.hard.flip ? 1 : 0) ? -1 : 1, hit: -9, blew: -9, good: 0, crashes: 0, dodge: 0, phew: false, shove: -9, trail: [] });
  /** hard.flip = the teams start the other way around, which the lower one has a little more from. phase: warm = try it out, without a storm and without an end. play = for real. over = nothing moves. */
  G.go = (phase, t, map, hard = {}) => { G.phase = phase; G.t0 = G.t = t; G.map = map || G.map; G.hard = { clouds: 1, ...hard }; G.clouds = []; G.cam = 0; G.storm = -1.2; G.speed = .2; G.endAt = 0; G.final = [0, 0]; G.winner = -1; G.why = ''; id = 0; spawn = t + 2; calls = {}; planes.forEach(reset); G.map.gates.forEach((g) => { g.done = [false, false]; g.seen = false; }); (G.map.banks || []).forEach((b) => { b.done = [false, false]; }); Object.values(people).forEach((p) => { ['taps', 'blown', 'sent', 'rained', 'saved', 'perfect', 'clean', 'sharp', 'idle', 'hasty', 'puffAt'].forEach((k) => { p[k] = 0; }); }); };
  /** Everything that's going on, and back again after a reload (../family/keep.js). */
  G.save = () => ({ G, id, spawn, calls });
  G.load = (v) => { const { people: L, planes: M, T: _, ...rest } = v.G; Object.assign(G, rest); Object.keys(people).forEach((p) => { delete people[p]; }); Object.assign(people, L); planes.splice(0, 2, ...M); ({ id, spawn, calls } = v); };
  G.aim = (pid, x, y) => { const p = people[pid]; if (!p) return; p.x = x; p.y = y; if (Math.hypot(x - (p.ax ?? -9), y - (p.ay ?? -9)) > .035) { p.ax = x; p.ay = y; if (p.job !== 'wind' && !p.mustTap) p.idle = 0; } };
  /** The way the nose should point: where the pilots point, in between when there are two. Without a pilot it stays level. */
  G.wish = (k) => { const P = planes[k], L = crew(k, 'pilot'); if (!L.length) return 0; const y = L.reduce((s, p) => s + p.y, 0) / L.length, x = L.reduce((s, p) => s + p.x, 0) / L.length + G.cam; return clamp(Math.atan2(y - P.y, Math.max(.3, x - P.x)), -1.05, 1.05); };
  /** Where the wind blows best from now, in the world. */
  G.sweet = (k) => { const P = planes[k]; return [P.x - Math.cos(P.a) * T.sweet, P.y - Math.sin(P.a) * T.sweet]; };
  /** The next gate of a team, and the next wall with two holes if it's near enough to shout about. */
  G.next = (k) => G.map.gates.find((g) => g.x + g.w > planes[k].x - .04); G.wall = (k) => { const P = planes[k], g = G.map.gates.find((q) => q.wall && q.x + q.w * .3 > P.x); return g && g.x - P.x < 1.75 && !P.home ? g : null; };

  const near = (c, x, y, t, r) => c.trail.some((q) => t - q.t < .3 && Math.hypot(q.x - x, q.y - y) < r); // somebody taps what they saw a moment ago
  /** One tap. It says what came of it: blow, perfect, side, sharp, heave, hush, grab, far, send, save, dry, mend or miss. */
  G.tap = (pid, sx, sy, t, when = t) => {
    const p = people[pid]; if (!p || G.phase === 'over') return ''; G.aim(pid, sx, sy); p.taps++; p.tapT = t; p.idle = 0; if (!p.job) return 'back'; const P = planes[p.team], x = sx + G.cam, y = sy; if (P.home) return '';
    if (P.down) { if (t - P.down < .35) return ''; P.mend++; emit({ type: 'mend', pid, team: p.team, n: P.mend, need: P.need, x: P.x, y: P.y }); return 'mend'; }
    if (P.stuck) {
      const still = when - (p.last || -9) >= T.calm; p.last = when; if (!still || t - P.stuck < T.early) { emit({ type: 'hush', pid, team: p.team, x: P.x, y: P.y }); return 'hush'; }
      if (!P.first) { P.first = when; P.yes = []; } if (Math.abs(when - P.first) > T.once) return 'hush'; if (!P.yes.includes(pid)) P.yes.push(pid); emit({ type: 'heave', pid, team: p.team, n: P.yes.length, need: G.need(p.team), x: P.x, y: P.y }); if (P.yes.length >= G.need(p.team)) loose(P, t, true); return 'heave';
    }
    // A jump toward where the pilots point. While it lasts a cloud misses, and a rock only pushes the plane off.
    if (p.job === 'pilot') { if (t < p.sharp) return 'wait'; p.sharp = t + T.sharp; const L = crew(p.team, 'pilot'), to = clamp(L.reduce((q, o) => q + o.y, 0) / L.length, T.top + .1, T.floor - .1); P.vy = clamp(to - P.y, -.3, .3) * T.slip * 1.15; P.turned = t; P.dodge = t + T.dodge; P.phew = false; p.turns = (p.turns || 0) + 1; emit({ type: 'sharp', pid, team: p.team, x: P.x, y: P.y, a: P.vy < 0 ? -1 : 1 }); return 'sharp'; }
    if (p.job === 'wind') {
      const dx = P.x - x, dy = P.y - y, d = Math.hypot(dx, dy); if (d > T.reach) { emit({ type: 'miss', pid, x, y, far: true }); return 'miss'; }
      const nx = Math.cos(P.a), ny = Math.sin(P.a), [qx, qy] = G.sweet(p.team), best = Math.hypot(x - qx, y - qy) < T.ring, ux = best || d < .02 ? nx : dx / d, uy = best || d < .02 ? ny : dy / d, along = ux * nx + uy * ny, n = crew(p.team, 'wind').length, s = Math.hypot(P.vx, P.vy);
      const k = clamp((when - (p.puffAt || -9)) / T.full, 0, 1) ** 1.25; p.puffAt = when; p.hasty = p.hasty * .7 + (k < .6 ? .3 : 0);
      const j = T.blow * k * (best ? 1.12 : .85) * n ** -.62 * (t < P.wet ? .5 : 1) * clamp(1 - s / T.most, .05, 1), f = Math.max(-.5, along); P.vx += j * (f * nx + .7 * (ux - along * nx)); P.vy += j * (f * ny + .7 * (uy - along * ny)); P.blew = t; if (along > .5) { p.blown += j; if (best && k > .6) p.perfect++; }
      const r = best ? 'perfect' : along > .6 ? 'blow' : 'side'; emit({ type: 'blow', how: r, k, pid, team: p.team, x, y, ux, uy }); return r;
    }
    // Trouble: a cloud that's nobody's or comes for us goes over to them. One that rains on us takes three taps.
    const L = G.clouds.filter((c) => !c.gone), on = L.find((c) => c.on === p.team && near(c, x, y, t, T.touch * 1.35)); if (on) { on.left--; on.hit = t; if (on.left <= 0) { on.gone = t; P.wet = t; p.saved++; } emit({ type: 'dry', pid, team: p.team, x: on.x, y: on.y, done: on.left <= 0 }); return 'dry'; }
    const by = (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y), R = planes[1 - p.team], hold = L.find((c) => c.held === pid), at = (c, a, v) => { c.held = ''; c.past = false; c.team = p.team; c.by = pid; c.turns++; c.hit = c.at = t; c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v; };
    const back = L.filter((c) => c.on < 0 && !c.held && c.team === 1 - p.team && near(c, x, y, t, T.touch)).sort(by)[0]; if (back) { at(back, Math.atan2(R.y - back.y, R.x - back.x), T.cloud * 1.15); p.saved++; emit({ type: 'send', back: true, pid, team: p.team, x: back.x, y: back.y }); return 'save'; }
    if (hold) { if (t - hold.at < .25) return 'wait'; const a = Math.atan2(y - hold.y, x - hold.x); at(hold, a, T.cloud); hold.vx += Math.max(0, P.vx); hold.vy += P.vy * .5; p.sent++; emit({ type: 'send', pid, team: p.team, x: hold.x, y: hold.y, a }); return 'send'; }
    const c = L.filter((q) => q.team < 0 && near(q, x, y, t, T.touch)).sort(by)[0]; if (!c) { emit({ type: 'miss', pid, x, y }); return 'miss'; }
    if (Math.hypot(c.x - P.x, c.y - P.y) > T.grab) { emit({ type: 'far', pid, team: p.team, x: c.x, y: c.y }); return 'far'; } c.held = pid; c.team = p.team; c.at = c.hit = t; emit({ type: 'grab', pid, team: p.team, x: c.x, y: c.y }); return 'grab';
  };

  /** How many have to tap at once: everybody who's playing, and one may miss it for every six. */
  G.need = (k) => { const n = awake(k).length; return Math.max(1, n - Math.floor(n / 6)); };
  const loose = (P, t, well) => { P.stuck = P.first = 0; P.yes = []; P.ghost = t + (G.map.gates.some((g) => P.x > g.x - .35 && P.x < g.x + g.w + .08) ? T.ghost : .4); P.vx = well ? .5 : .12; if (well) P.push = t + 1.2; emit({ type: 'loose', team: P.team, well, x: P.x, y: P.y }); };
  // Nobody sees who has tapped until it's decided, or the others could just follow the first one without a word.
  const swallowed = (P, t, dt) => {
    P.vx = P.vy = 0; P.a *= Math.exp(-4 * dt); P.y += Math.sin(t * 3) * .012 * dt; if (G.phase === 'play') P.x = Math.max(P.x, G.storm + .1);
    // A tap can be on its way for a moment, so it waits a little longer before it says no.
    if (P.first && t > P.first + T.once + .22) { P.first = 0; P.yes = []; P.apart = t; emit({ type: 'apart', team: P.team, n: P.yes.length, need: G.need(P.team), x: P.x, y: P.y }); } if (t - P.stuck > T.kept) loose(P, t, false);
  };
  const wreck = (P, t, why) => { P.down = t; P.why = why; P.mend = 0; P.need = 5 + 2 * Math.max(1, awake(P.team).length); P.crashes++; P.vx *= -.3; P.vy *= -.3; G.clouds.forEach((c) => { if (c.on === P.team || (c.held && c.team === P.team)) c.gone = t; }); P.wet = Math.min(P.wet, t); emit({ type: why === 'storm' ? 'caught' : 'crash', team: P.team, x: P.x, y: P.y }); };
  const fixed = (P, t) => {
    // Back in the air, in front of the next gap, so nobody hits the same rock twice.
    P.down = 0; P.ghost = t + T.ghost; P.a = 0; if (P.why === 'storm') P.x = Math.max(P.x, Math.min(G.storm + .55, G.map.far - .9)); const g = G.map.gates.find((q) => q.x + q.w + .05 > P.x); if (g && P.x > g.x - .14) { if (P.why === 'storm') P.x = g.x + g.w + .1; else P.x = g.x - .14; }
    const n = G.next(P.team), h = n && (n.wall ? n.holes[P.y < .5 ? 0 : 1] : n.holes[0]); if (h && n.x - P.x < .6) P.y = (h[0] + h[1]) / 2; P.y = clamp(P.y, .25, .82); P.vx = P.why === 'storm' ? .42 : .3; P.vy = 0; emit({ type: 'fixed', team: P.team, x: P.x, y: P.y, why: P.why });
  };
  const inside = (P, g) => g.solids.find(([a, b]) => { const cx = clamp(P.x, g.x + .03, g.x + g.w - .03), cy = clamp(P.y, a + .03, b - .03); return Math.hypot(P.x - cx, P.y - cy) < T.r + .03; });
  const fly = (P, t, dt) => {
    P.trail.push({ t, x: P.x, y: P.y }); while (P.trail[0].t < t - .5) P.trail.shift();
    if (P.home) { P.x += (G.map.far + .5 + P.team * .16 - P.x) * 1.6 * dt; P.y += (T.floor - .115 - P.y) * 1.8 * dt; P.a *= Math.exp(-3 * dt); return; }
    if (P.down) { P.x += P.vx * dt; P.y = clamp(P.y + P.vy * dt, T.top + .05, T.floor - .05); P.vx *= Math.exp(-3 * dt); P.vy *= Math.exp(-3 * dt); if (G.phase === 'play' && P.why !== 'storm' && P.x < G.storm) { P.why = 'storm'; emit({ type: 'caught', team: P.team, x: P.x, y: P.y }); } if (P.why === 'storm') P.x = Math.max(P.x, G.storm - .02); if (t - P.down > T.mend || (P.mend >= P.need && t - P.down > .8)) fixed(P, t); return; }
    if (P.stuck) { swallowed(P, t, dt); return; }
    for (const b of G.map.banks || []) if (!b.done[P.team] && P.x > b.x && P.x < b.x + .4) { b.done[P.team] = true; P.stuck = t; P.first = 0; P.yes = []; P.apart = -9; P.count = 0; P.dodge = 0; crew(P.team).forEach((p) => { p.last = -9; }); emit({ type: 'stuck', team: P.team, x: P.x, y: P.y }); return; }
    const want = G.wish(P.team), turn = want - P.a; P.a += clamp(turn, -3.4 * dt, 3.4 * dt) * Math.min(1, Math.abs(turn) * 6 + .15); const nx = Math.cos(P.a), ny = Math.sin(P.a), wet = t < P.wet;
    let s = P.vx * nx + P.vy * ny, px = P.vx - s * nx, py = P.vy - s * ny; const lost = Math.hypot(px, py), keep = Math.exp(-T.slip * dt); px *= keep; py *= keep; s += lost * (1 - keep) * .55 * T.steer / 1.9; s += (.055 - s) * (1 - Math.exp(-T.slow * dt)); P.vx = s * nx + px; P.vy = s * ny + py;
    const calm = clamp(1 - s / .2, 0, 1); P.vy += (T.sink * (.25 + calm) + (wet ? .16 : 0)) * dt * 1.6;
    P.stream = null; for (const f of G.map.flow) if (P.x > f.x && P.x < f.to && Math.abs(P.y - f.y) < f.h + .03) { P.vx += .55 * dt; P.stream = f; } if (P.push > t) P.vx += .62 * dt;
    P.x += P.vx * dt; P.y += P.vy * dt; if (P.y < T.top + .055) { P.y = T.top + .055; P.vy = Math.max(0, P.vy); } if (P.y > T.floor - .05) { P.y = T.floor - .05; P.vy = -Math.abs(P.vy) * .4 - .03; P.vx *= Math.exp(-1.2 * dt); if (t - P.hit > .6) { P.hit = t; emit({ type: 'skim', team: P.team, x: P.x, y: P.y }); } }
    for (const g of G.map.gates) {
      if (g.x - P.x > .4) break; if (g.x + g.w < P.x - .5) continue;
      // The air along a rock pushes a plane that's nearly through off it, so only a real miss is a crash.
      if (P.x > g.x - .1 && P.x < g.x + g.w) { const h = g.holes.find(([a, b]) => P.y > a - .03 && P.y < b + .03), m = T.r + .045; if (h) { if (P.y < h[0] + m && h[0] > T.top + .01) P.vy += 1.1 * dt; if (P.y > h[1] - m && h[1] < T.floor - .035) P.vy -= 1.1 * dt; } }
      if (t > P.ghost && inside(P, g)) {
        if (t > P.dodge) { P.x -= .03; wreck(P, t, 'rock'); return; }
        const h = g.holes.map(([a, b]) => clamp(P.y, a + T.r + .05, b - T.r - .05)).sort((a, b) => Math.abs(a - P.y) - Math.abs(b - P.y))[0]; P.y += clamp(h - P.y, -1.3 * dt, 1.3 * dt); P.vx *= Math.exp(-2 * dt); if (!P.phew) { P.phew = true; emit({ type: 'phew', team: P.team, x: P.x, y: P.y }); }
      }
      if (!g.done[P.team] && P.x > g.x + g.w * .5) { g.done[P.team] = true; P.good++; crew(P.team, 'pilot').forEach((p) => { p.clean++; }); if (g.wall) { const h = P.y < (g.holes[0][1] + g.holes[1][0]) / 2 ? 0 : 1, right = h === g.good; if (right) P.push = t + 1.1; else { P.vx *= .3; P.push = 0; if (t > P.wet) soak(P, t, null); } g.seen = true; emit({ type: 'hole', team: P.team, right, hole: h, x: P.x, y: P.y }); } else emit({ type: 'gate', team: P.team, x: P.x, y: P.y }); }
    }
    if (G.phase === 'play' && (P.x < G.storm - .05 || (P.x < G.storm + .03 && t > P.ghost))) { wreck(P, t, 'storm'); return; }
    if (P.x > G.map.far) { P.home = t; emit({ type: 'home', team: P.team, x: P.x, y: P.y }); if (G.phase === 'play') G.end(P.team, 'home'); }
  };
  const soak = (P, t, c) => { P.wet = t + T.wet; if (!c) { c = { id: ++id, x: P.x, y: P.y - .15, vx: 0, vy: 0, team: 1 - P.team, held: '', turns: 0, at: t, born: t - 1, trail: [], by: '' }; G.clouds.push(c); } c.on = P.team; c.left = 3; c.until = P.wet; };
  const clouds = (t, dt) => {
    const room = Math.max(3, crew(0, 'trouble').length + crew(1, 'trouble').length + 1) * G.hard.clouds, loose = G.clouds.filter((c) => c.team < 0 && !c.gone).length;
    // They sleep where the planes are about to come by, never inside a rock.
    if (t > spawn && loose < room) { spawn = t + (1.7 + rnd() * .9) / Math.sqrt(room / 3); for (let i = 0; i < 9; i++) { const x = G.cam + G.wide * (t - G.t0 < 4 ? .62 + rnd() * .35 : 1.04 + rnd() * .1), y = T.top + .1 + rnd() * .56; if (G.clouds.some((c) => Math.hypot(c.x - x, c.y - y) < .26) || x > G.map.far - .3 || G.map.gates.some((g) => x > g.x - .09 && x < g.x + g.w + .09 && g.solids.some(([a, b]) => y > a - .07 && y < b + .07))) continue; G.clouds.push({ id: ++id, x, y, vx: 0, vy: 0, team: -1, on: -1, held: '', turns: 0, at: t, born: t, trail: [], by: '', sway: rnd() * 6 }); emit({ type: 'cloud', x, y }); break; } }
    // A plane carries its clouds on the side where the others are, so nobody has to throw further than the other team.
    planes.forEach((P) => { const d = planes[1 - P.team].y - P.y; if (Math.abs(d) > .05) P.side = d > 0 ? 1 : -1; });
    for (const c of G.clouds) {
      c.trail.push({ t, x: c.x, y: c.y }); while (c.trail[0].t < t - .45) c.trail.shift(); if (c.gone) continue;
      if (c.on >= 0) { const P = planes[c.on]; c.x += (P.x - c.x) * Math.min(1, 9 * dt); c.y += (P.y - .17 - c.y) * Math.min(1, 9 * dt); if (t > c.until) c.gone = t; continue; }
      if (c.team < 0) { c.y += Math.sin(t * 1.1 + c.sway) * .012 * dt; if (c.x < Math.max(G.cam, G.storm) - .1) c.gone = t; continue; }
      if (c.held) { const P = planes[c.team], L = crew(c.team, 'trouble'), i = L.findIndex((p) => p.pid === c.held); if (i < 0 || P.home) { c.held = ''; c.team = -1; continue; } const k = Math.min(1, 8 * dt); c.x += (P.x - .2 - i * .1 - c.x) * k; c.y += (clamp(P.y + P.side * (.13 + (i % 2) * .05), T.top + .03, T.floor - .03) - c.y) * k; continue; }
      // In the air it turns toward the other plane a little. Who throws it badly misses, and who sees it coming can get out of the way.
      const P = planes[1 - c.team], dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(c.vx, c.vy), a = Math.atan2(c.vy, c.vx), off = Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a)), b = a + clamp(Math.abs(off) < .6 && !c.past ? off : 0, -T.turn * dt, T.turn * dt); c.vx = Math.cos(b) * v; c.vy = Math.sin(b) * v; c.x += c.vx * dt; c.y += c.vy * dt;
      if (P.home || t - c.at > T.life) { c.gone = t; if (!P.home) emit({ type: 'wide', pid: c.by, team: c.team, x: c.x, y: c.y }); continue; } if (d < .15 && t < P.dodge && !c.past) { c.past = true; emit({ type: 'dodged', team: P.team, x: P.x, y: P.y }); } if (d < .1 && !c.past && !P.down && !P.stuck && t > P.ghost && (t > P.wet + .8 || !P.wet)) { soak(P, t, c); const by = people[c.by], F = planes[c.team]; if (by) by.rained++; if (!F.down) F.push = t + clamp(.7 + (P.x - F.x) * 1.5, .25, 1.4); /* whoever's behind gets more out of it */ emit({ type: 'rain', team: P.team, by: c.by, x: P.x, y: P.y, fx: F.x, fy: F.y }); }
    }
    G.clouds = G.clouds.filter((c) => !c.gone || t - c.gone < .5);
  };
  G.speed = .2;
  G.step = (t) => {
    let dt = Math.min(.1, t - G.t); if (dt <= 0) return; while (dt > 0) { const q = Math.min(.02, dt); dt -= q; G.t += q; const n = G.t; if (G.phase === 'over') { if (G.why) after(n, q); continue; }
      const [A, B] = planes; planes.forEach((P) => fly(P, n, q)); if (G.phase === 'over') continue;
      // Two planes in the same spot push each other away: whoever's higher goes up.
      const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx * .6, dy); if (d < .13 && !A.stuck && !B.stuck && !A.down && !B.down && !A.home && !B.home && n > A.ghost && n > B.ghost) { const s = dy >= 0 ? 1 : -1, f = (.13 - d) * 12; A.vy -= s * f * q * 2; B.vy += s * f * q * 2; A.vx -= Math.sign(dx) * f * q * .7; B.vx += Math.sign(dx) * f * q * .7; if (n - (G.bumped || -9) > .9) { G.bumped = n; emit({ type: 'bump', x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }); } }
      Object.values(people).forEach((p) => { if (p.human) p.idle = (p.idle || 0) + q; });
      // Both planes stay on the screen. Whoever's in front sees what's coming, and whoever's too far behind is blown along by the storm.
      const lead = Math.max(A.x, B.x), sep = Math.abs(A.x - B.x), far = Math.max(.66, G.wide - .76), was = G.cam, to = lead - clamp(T.edge + .03 + sep, Math.min(far, G.wide * .38), far); G.cam = Math.max(0, G.cam + clamp((to - G.cam) * Math.min(1, 6 * q), 0, 1.3 * q)); G.speed += ((G.cam - was) / q - G.speed) * Math.min(1, 3 * q);
      planes.forEach((P) => { const min = G.cam + T.edge; if (P.home || P.x >= min || G.cam <= 0) return; P.x = min; if (P.stuck || P.down) { G.map.gates.forEach((g) => { if (P.x > g.x + g.w * .5) g.done[P.team] = true; }); (G.map.banks || []).forEach((b) => { if (P.x > b.x) b.done[P.team] = true; }); } else if (n > P.shove + 4) { P.shove = n; emit({ type: 'shove', team: P.team, x: P.x, y: P.y }); } });
      if (G.phase === 'play') { const pace = -.9 + (G.map.far + .9) * ((n - G.t0) / T.secs) ** 1.12; G.storm = Math.max(G.storm, pace, G.cam + .075); if (n - G.t0 >= T.secs) { G.end(A.x === B.x ? -1 : A.x > B.x ? 0 : 1, 'time'); continue; } } else if (A.x > G.map.far - .6 || B.x > G.map.far - .6) { emit({ type: 'again' }); continue; }
      clouds(n, q);
    } };
  // Once it's over the wind brings everybody home, whoever won, and the storm comes as far as the houses.
  const after = (t, dt) => { planes.forEach((P) => { if (!P.home && t > G.endAt + .9) { P.home = t; P.down = 0; P.ghost = 0; } if (P.home) fly(P, t, dt); }); if (t > G.endAt + .5) G.cam += (G.map.far + .95 - G.wide * .5 - G.cam) * Math.min(1, 1.7 * dt); G.storm += (G.map.far - .12 - G.storm) * Math.min(1, .55 * dt); };
  G.end = (team, why) => { if (G.phase === 'over') return; if (team === undefined) { team = planes[0].x === planes[1].x ? -1 : planes[0].x > planes[1].x ? 0 : 1; why = 'stop'; } G.phase = 'over'; G.endAt = G.t; G.final = [0, 1].map(G.part); G.winner = team; G.why = why; G.clouds.forEach((c) => { c.gone = G.t; }); emit({ type: 'over', team, why }); };
  planes.forEach(reset); return G;
}

/** The computer's players. Each has a hand that takes a moment to get somewhere. skill 0 to 1. */
export function makeBots(G, rnd = Math.random) {
  const B = {}; const fresh = (b) => Object.assign(b, { x: G.wide / 2, y: .5, tapAt: 0, think: 0, tx: 1, ty: .5, err: 0, gate: null, hole: 0, prey: null });
  /** Where this one points now, and if they tap: [x, y, tap]. The tests use it for pretend phones, too. */
  const awake = (k) => G.team(k).filter((o) => o.job && !G.idle(o));
  const mind = (b, p, t) => {
    const P = G.planes[p.team], other = G.planes[1 - p.team], behind = clamp((other.x - P.x) * .6, -.16, .16), q = clamp(b.skill + behind, .15, 1); if (P.home) return null;
    if (P.down) return [P.x - G.cam, P.y, t > P.down + .4 && t > b.tapAt && ((b.tapAt = t + .2 + rnd() * .16), true)];
    if (P.stuck) {
      // Somebody real counts, and the computer's players tap along. On a plane without anybody real one of them counts.
      const L = awake(p.team), here = [P.x - G.cam, P.y]; if (b.mute) { if (b.was !== P.stuck) { b.was = P.stuck; b.tapAt = t + .5 + rnd() * 1.6; } const ok = t > b.tapAt; if (ok) b.tapAt = t + 1 + rnd() * 1.5; return [...here, ok]; }
      if (L.some((o) => o.human)) { if (b.first !== P.first) { b.first = P.first; b.at = P.first ? t + .05 + rnd() * .2 : 0; } const ok = b.at > 0 && t > b.at; if (ok) b.at = 0; return [...here, ok]; }
      if (!P.count || (P.apart > P.count)) P.count = Math.max(t, P.stuck) + 1.4 + (1 - q) * 1.5 + rnd() * .5; if (b.turn !== P.count) { b.turn = P.count; b.at = P.count + rnd() * (.2 + .4 * (1 - q)); } const ok = b.at > 0 && t > b.at; if (ok) b.at = 0; return [...here, ok];
    }
    if (p.job === 'pilot') {
      const g = G.next(p.team); if (g !== b.gate) { b.gate = g; b.err = (rnd() - .5) * (1 - q) * .3; b.hole = -1; }
      let x = P.x + .8, y = .52; if (g) { let h = g.holes[0]; if (g.wall) { if (b.hole < 0 && g.x - P.x < 1.5) { const L = G.team(p.team, 'trouble'), man = L.find((o) => o.human), says = man ? (Math.abs(man.x + G.cam - g.x) < .55 ? (man.y < (g.holes[0][1] + g.holes[1][0]) / 2 ? 0 : 1) : -1) : b.mute ? (rnd() < .5 ? 0 : 1) : rnd() < .84 + .14 * q ? g.good : 1 - g.good; if (says >= 0) b.hole = says; else if (g.x - P.x < .75) b.hole = rnd() < .5 ? 0 : 1; } else if (b.hole >= 0 && g.x - P.x > .55) { const man = G.team(p.team, 'trouble').find((o) => o.human); if (man && Math.abs(man.x + G.cam - g.x) < .55) b.hole = man.y < (g.holes[0][1] + g.holes[1][0]) / 2 ? 0 : 1; } h = b.hole < 0 ? [.3, .7] : g.holes[b.hole]; } x = g.x + g.w * .5; y = (h[0] + h[1]) / 2 + b.err;
        const f = g.x - P.x > .75 && G.map.flow.find((k) => k.x < P.x + .7 && k.to > P.x + .1); if (f && q > .45 && Math.abs(f.y - P.y) < .24) { x = P.x + .5; y = f.y; } if (!f && g.x - P.x > 1) y = y * .6 + P.y * .4;
        // With nothing in the way the pilot goes by a cloud, so their troublemaker can grab it.
        const near = !f && g.x - P.x > .62 && G.team(p.team, 'trouble').some((o) => !G.clouds.some((c) => c.held === o.pid)) && G.clouds.find((c) => c.team < 0 && !c.gone && c.x > P.x + .05 && c.x < Math.min(g.x - .2, P.x + .8)); if (near) { const d = near.y - P.y; if (Math.abs(d) > .22) y = clamp(near.y - Math.sign(d) * .2, .25, .8); } }
      // A dodge: for a cloud that's nearly here, or a rock that's in the way.
      const c = G.clouds.find((o) => o.team === 1 - p.team && o.on < 0 && !o.held && !o.gone && !o.past && Math.hypot(o.x - P.x, o.y - P.y) < .3); if (c && b.saw !== c.id + '|' + c.turns) { b.saw = c.id + '|' + c.turns; b.will = rnd() < q * .8; }
      const rock = g && g.x - P.x < .2 && P.x < g.x + g.w && !g.holes.some(([m, n]) => P.y > m + T.r + .02 && P.y < n - T.r - .02) && rnd() < q * .12, sharp = t > p.sharp && t > b.tapAt && ((c && b.will) || rock); if (sharp) b.tapAt = t + .5; return [clamp(Math.max(x, P.x + .45) - G.cam, .05, G.wide - .05), clamp(y, .17, .9), sharp]; }
    if (p.job === 'wind') { const [x, y] = G.sweet(p.team); if (t > b.think) { b.think = t + .5 + rnd() * .5; b.jx = (rnd() - .5) * .2 * (1 - q); b.jy = (rnd() - .5) * .34 * (1 - q); } const tx = x + (b.jx || 0), ty = y + (b.jy || 0), ready = Math.hypot(tx - G.cam - p.x, ty - p.y) < .13, tap = ready && t > b.tapAt; if (tap) b.tapAt = t + T.full * (1 + (1 - q) * .55) * (.92 + rnd() * .25); return [tx - G.cam, ty, tap]; }
    // Trouble: first what rains on us or comes for us, then the cloud in hand, then another one that's near enough.
    const L = G.clouds.filter((c) => !c.gone && !c.held && c.team !== p.team && (c.on < 0 || c.on === p.team) && (c.team >= 0 || Math.hypot(c.x - P.x, c.y - P.y) < T.grab - .03)), hold = G.clouds.find((c) => c.held === p.pid && !c.gone), on = (x, y, r = .07) => Math.hypot(x - G.cam - p.x, y - p.y) < r && t > b.tapAt;
    if (!L.includes(b.prey) || t > b.think) { b.think = t + .5; const mates = Object.values(B).filter((o) => o !== b && (G.people[o.pid] || {}).team === p.team).map((o) => o.prey); b.prey = L.filter((c) => !(hold && c.team < 0) && (!mates.includes(c) || L.length < 2)).sort((m, n) => worry(n, P) - worry(m, P))[0] || null; b.ex = (rnd() - .5) * (1 - q) * .5; }
    const c = b.prey; if (c && (!hold || c.team >= 0)) { const ok = on(c.x, c.y); if (ok) b.tapAt = t + (c.on >= 0 ? .3 : 1.3 - q * .7) * (.7 + rnd() * .6); return [c.x - G.cam, c.y, ok]; }
    if (hold) { const ax = other.x + other.vx * .5, ay = other.y + (b.ex || 0), ok = t - hold.at > .9 - q * .4 && Math.hypot(other.x - hold.x, other.y - hold.y) < .95 && !other.down && t > other.wet && on(ax, ay); if (ok) b.tapAt = t + .8; return [ax - G.cam, ay, ok]; }
    return [P.x + .35 - G.cam, .32, false];
  };
  const worry = (c, P) => (c.on === P.team ? 3 : c.team === 1 - P.team ? 2 : 1) - Math.hypot(c.x - P.x, c.y - P.y) * .3;
  return { B, mind, add(pid, team, job, skill) { G.person(pid, team, job); B[pid] = fresh({ pid, skill }); }, clear() { Object.keys(B).forEach((p) => { delete B[p]; G.drop(p); }); }, fresh() { Object.values(B).forEach(fresh); }, make: (pid, skill) => fresh({ pid, skill }),
    step(t, dt) { for (const b of Object.values(B)) { const p = G.people[b.pid]; if (!p) continue; const m = mind(b, p, t); if (!m) continue; const k = Math.min(1, dt * (3.5 + 6 * b.skill)), v = (1.1 + 1.7 * b.skill) * dt, dx = (m[0] - p.x) * k, dy = (m[1] - p.y) * k, d = Math.hypot(dx, dy), f = d > v ? v / d : 1; G.aim(b.pid, p.x + dx * f, p.y + dy * f); if (m[2]) G.tap(b.pid, p.x, p.y, t); } } };
}
