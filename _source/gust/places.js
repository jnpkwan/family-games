// The places of Gust. The rule never changes (rules.js): blow lanterns to your own village. What's different in each round is in here, and only what matters for the game: how it looks is in looks.js, and what it says in words.js.
// A place gets the game (G) and gives back:
//   ground(x)           how deep the ground is there. wet(x) = it's water: a lantern floats on it and doesn't go out
//   home                [top, bottom]: between these a lantern gets into a village, at either side
//   solids(t)           what lanterns bounce off: { x0, y0, x1, y1, r } a rounded bar, or box: true. at(x, y) = how fast it moves there
//   air(f, t)           what pushes a lantern in the air: [across, down]. sink = how fast they come down here (1 = as usual)
//   marks(t)            what else can be tapped: { key, x, y, r, hit(p, t), want(p) }. want = a computer's player would like to tap it
//   goal                how many houses there are, next to the other places (1)
//   step, start, gust   every moment, at the start, and when somebody blows a big gust
//   plan                surprises: [[seconds since the start, what happens], …]
//   path(x, y, team)    how high the computer's players want a lantern to fly there
//   from()              where a new lantern comes from. most(players) = how many there can be at once
//   ride                what people fly on here (RIDES in art.js). In every place somebody of each team is up there, and only the others can blow them home. seats(people in the team) = how many at once, rest = seconds between two, worth = houses for one

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), flat = (x) => .775 + .008 * Math.sin(x * 4.1 + .6), HOME = [.34, .79];
// A heavy lantern: it takes `need` of a team, and lights `worth` houses.
// With a lot of people there are two, one for each side of the valley, so not everybody crowds around the same one.
const big = (G, o = {}) => () => { const two = o.x === undefined && G.live().length > 10; for (const d of two ? [-.22, .22] : [0]) { const f = G.lantern({ x: G.mid + d, y: .69, vy: -.42, r: .085, need: 2, worth: 3, kind: 'big', ...o }); if (d <= 0) G.emit({ type: 'big', f }); } };

/* Nothing in the way. Everybody learns what a tap does. */
function valley(G) { return { ride: 'plane', home: HOME, ground: flat, plan: [[20, big(G)], [41, big(G)]] }; }

/* No lanterns at all: everybody takes turns on a paper plane, and several of each team are up at once. */
function planes(G) { return { ride: 'plane', goal: 0.85, home: [.28, .79], ground: flat, sink: 1.15, most: () => 0, seats: (n) => clamp(Math.ceil(n * .55), 1, 4), rest: [.2, .9], worth: 1, path: () => .46 }; }

/* A wall with a round gate through the middle. Lanterns come up on both sides of it. */
function gate(G) {
  const c = G.mid, w = .034, top = .37, hole = [.505, .7]; let side = G.rnd() < .5 ? 0 : 1;
  const S = [{ box: true, x0: c - w, x1: c + w, y0: top, y1: hole[0] }, { box: true, x0: c - w, x1: c + w, y0: hole[1], y1: .8 }];
  return { ride: 'carpet', home: HOME, ground: flat, wall: { c, w, top, hole }, solids: () => S, from: () => { side = 1 - side; return { x: c + (side ? 1 : -1) * G.span(.1, .3), y: .7 }; }, path: (x, y) => (Math.abs(x - c) < .3 ? (y < .42 ? .27 : .6) : .48), plan: [[24, big(G, { x: c - .2 })], [24.6, big(G, { x: c + .2 })]] };
}

/* Three hot springs. One bubbles, and then it throws whatever floats above it: up, and toward whoever blew on it last. */
function springs(G) {
  const E = { every: 5.4, warn: 1.5, on: .9 }, L = [-1, 0, 1].map((k) => ({ k, x: G.mid + k * Math.min(.34, G.W * .18), w: .062, at: 0, state: 'calm', hot: 0 })); let wild = false;
  const S = { ride: 'swim', goal: 1.2, home: HOME, ground: (x) => flat(x), springs: L, wet: (x) => L.some((s) => Math.abs(x - s.x) < s.w), start(t) { L.forEach((s, i) => { s.at = t + 2.5 + i * 1.8; }); },
    step(t) { for (const s of L) { s.state = t > s.at + E.warn + E.on ? 'calm' : t > s.at + E.warn ? 'on' : t > s.at ? 'warm' : 'calm'; if (s.state === 'on' && !s.said) { s.said = true; G.emit({ type: 'spring', s, x: s.x }); } if (t > s.at + E.warn + E.on) { s.at = t + (wild ? 1.2 : E.every) * G.span(.8, 1.2); s.said = false; s.sent = []; } s.hot = s.state === 'warm' ? (t - s.at) / E.warn : s.state === 'on' ? 1 : 0;
      if (s.state === 'on') for (const f of G.things) { if (Math.abs(f.x - s.x) > s.w + f.r * .5 || f.held || (s.sent || []).includes(f.id)) continue; (s.sent = s.sent || []).push(f.id); f.down = 0; f.hit = t; G.throw(f, f.team < 0 ? f.vx * .5 : G.way(f.team) * (f.need > 1 ? .5 : .78), -.5); G.emit({ type: 'flung', f, x: f.x, y: f.y, team: f.team }); } } },
    path: () => .6, plan: [[27, (t) => { L.forEach((s) => { s.at = t; s.said = false; }); wild = true; G.emit({ type: 'note', text: 'All the springs at once!' }); }], [36, () => { wild = false; }]] };
  return S;
}

/* Two windmills. Their sails bat lanterns away, and a tap on a mill turns it toward your own side. */
function mills(G) {
  const d = Math.min(.33, G.W * .19), L = [-1, 1].map((k) => ({ k, key: `mill${k}`, x: G.mid + k * d, y: .505, len: .165, a: k * .4, v: k * .7, rest: k * .7, hit: -9, by: -1 }));
  return { ride: 'kite', goal: 0.8, home: HOME, ground: flat, mills: L, step(t, dt) { for (const m of L) { m.v += (m.rest - m.v) * .35 * dt; m.a += m.v * dt; } },
    solids: () => L.flatMap((m) => [0, 1, 2, 3].map((i) => { const a = m.a + i * Math.PI / 2; return { x0: m.x, y0: m.y, x1: m.x + Math.cos(a) * m.len, y1: m.y + Math.sin(a) * m.len, r: .011, bounce: .5, at: (x, y) => [-(y - m.y) * m.v, (x - m.x) * m.v] }; })),
    // The sails go over the top toward home, so what they catch up there flies that way.
    marks: () => L.map((m) => ({ key: m.key, x: m.x, y: m.y, r: .03, reach: .035, want: (p) => Math.abs(m.v) < 2.2 && m.v * G.way(p.team) < -.3, hit(p, t) { m.v = clamp(m.v + G.way(p.team) * .75 * G.force(p), -4.6, 4.6); m.hit = t; m.by = p.team; G.emit({ type: 'mill', pid: p.pid, m, x: m.x, y: m.y }); return 'mill'; } })),
    path: (x) => (L.some((m) => Math.abs(x - m.x) < m.len + .08) ? .285 : .42), plan: [[24, () => { L.forEach((m) => { m.rest = -m.rest * 2.6; }); G.emit({ type: 'note', text: 'The wind turns! Mind the sails' }); }], [33, big(G)]] };
}

/* Trees full of monkeys. They love lanterns, and hold on to one until somebody tickles them. */
function monkeys(G) {
  const d = Math.min(.36, G.W * .2), L = [[-1, .43], [1, .43], [0, .56]].map(([k, y], i) => ({ k, key: `monkey${i}`, x: G.mid + k * d, y, r: .05, has: null, free: 0, tick: 0, hit: -9, up: i < 2 }));
  const let_ = (m, p, t) => { const f = m.has; m.has = null; m.free = t + 3.2; m.tick = 0; if (!f || !G.things.includes(f)) return; f.held = null; f.by[p.pid] = t; f.team = p.team; G.throw(f, G.way(p.team) * .62, -.3); f.hit = t; G.emit({ type: 'letgo', pid: p.pid, m, f, x: m.x, y: m.y }); };
  return { ride: 'leaf', home: HOME, ground: flat, monkeys: L, more: 1, start(t) { L.forEach((m) => { m.free = t + 2; }); },
    step(t) { for (const m of L) { if (!m.up) continue; if (m.has) { const f = m.has, s = Math.sin(t * 3 + m.k); if (!G.things.includes(f)) { m.has = null; continue; } f.x = m.x + s * .012; f.y = m.y - .085; f.vx = f.vy = 0; f.down = 0; continue; } if (t < m.free) continue; const f = G.things.find((o) => !o.held && o.need < 2 && t - o.t0 > 1 && Math.hypot(o.x - m.x, o.y - m.y + .04) < .1); if (f) { m.has = f; m.tick = 3; f.held = m.key; G.emit({ type: 'grab', m, f, x: m.x, y: m.y }); } } },
    marks: () => L.filter((m) => m.up && m.has).map((m) => ({ key: m.key, x: m.x, y: m.y - .03, r: .07, want: () => true, hit(p, t) { m.hit = t; if (!p.bot || --m.slow < 0 || m.slow === undefined) { m.tick--; m.slow = 1; } G.emit({ type: 'tickle', pid: p.pid, m, x: m.x, y: m.y - .05 }); if (m.tick <= 0) let_(m, p, t); return 'tickle'; } })),
    gust(p, x, y, t) { L.forEach((m) => { if (m.has && Math.hypot(m.x - x, m.y - y) < G.T.gust + .04) let_(m, p, t); }); },
    path: (x) => (L.some((m) => m.up && Math.abs(x - m.x) < .16) ? .26 : .46), plan: [[22, () => { L[2].up = true; G.emit({ type: 'note', text: 'One more monkey!' }); }], [34, big(G)]] };
}

/* A thunderstorm. Every few seconds lightning takes the highest lantern, and whoever points there. */
function thunder(G) {
  const C = { x: G.mid, mark: null, at: 0, next: 0, bolt: null }; let every = 4.6; const warn = 2.1;
  const top = () => G.things.filter((f) => !f.held && !f.down && f.need < 2).sort((a, b) => a.y - b.y)[0] || null;
  return { ride: 'umbrella', home: HOME, ground: flat, sink: 1.35, cloud: C, warn, more: 1, start(t) { C.next = t + 4; },
    step(t, dt) { if (!C.mark && t > C.next) { const f = top(); if (f) { C.mark = f.id; C.at = t + warn; G.emit({ type: 'charge', x: f.x }); } }
      // It looks for the highest one until the very last moment: pull yours down, or push one of theirs up.
      if (C.mark) { if (C.at - t > .35) { const f = top(), was = G.things.find((o) => o.id === C.mark); if (f && (!was || was.down || f.y < was.y - .015)) C.mark = f.id; } const f = G.things.find((o) => o.id === C.mark); if (!f) C.mark = null; else { C.x += (f.x - C.x) * (1 - Math.exp(-5 * dt)); if (t > C.at) { C.bolt = { x0: C.x, x: f.x, y: f.y, t }; C.mark = null; C.next = t + every * G.span(.8, 1.2); const hit = G.live().filter((p) => p.there && Math.hypot(p.x - f.x, p.y - f.y) < .1 && G.off(p, t)); G.emit({ type: 'bolt', x: f.x, y: f.y, team: f.team, hit: hit.map((p) => p.pid) }); G.lose(f, 'bolt'); } } } },
    path: () => .56, plan: [[30, () => { every = 2.2; G.emit({ type: 'note', text: 'The storm gets closer!' }); }]] };
}

/* Both villages stand high up on the cliffs, with a river far below. */
function canyon(G) {
  const edge = G.T.edge + .05, top = .535, L = [{ box: true, x0: -.2, x1: edge - .02, y0: top, y1: 1 }, { box: true, x0: G.W - edge + .02, x1: G.W + .2, y0: top, y1: 1 }], W = { v: 0, to: 0 };
  return { ride: 'glider', goal: 1.25, home: [.19, top], ground: () => .775, wet: () => true, cliff: { edge, top }, wind: W, solids: () => L, step(t, dt) { W.v += (W.to - W.v) * dt * 1.5; }, air: (f) => [W.v * (f.need > 1 ? .5 : 1), 0], from: () => ({ x: G.mid + G.span(-1, 1) * (G.mid - edge - .12), y: .71 }), path: () => .36,
    plan: [[21, () => { W.to = .3 * (G.lit[0] > G.lit[1] ? 1 : G.lit[1] > G.lit[0] ? -1 : G.rnd() < .5 ? 1 : -1); G.emit({ type: 'wind', to: W.to }); }], [28, () => { W.to = 0; }], [33, big(G, { y: .66 })], [42, () => { W.to = .3 * (G.lit[0] > G.lit[1] ? 1 : -1); G.emit({ type: 'wind', to: W.to }); }], [49, () => { W.to = 0; }]] };
}

/* A giant panda sleeps under three lanterns. It takes the whole team to bring it home. */
function panda(G) {
  const come = (x) => () => { const f = G.lantern({ x: G.mid + x, y: .66, vy: -.4, r: .11, need: 3, worth: 4, kind: 'panda' }); G.emit({ type: 'big', f }); };
  return { ride: 'balloons', home: [.24, .79], ground: flat, more: -1, path: () => .46, plan: [[5, come(0)], [25, come(0)], [43, come(0)]] };
}

export const PLACES = { valley, planes, gate, springs, mills, monkeys, thunder, canyon, panda };
/** Which place comes next. done = where they've been tonight, i = the how manieth round of this game, lift = how much trickier it starts (the level). Nothing comes again before everything was there once. */
export function nextPlace(done, i, lift = 0, rnd = Math.random) {
  const all = Object.keys(PLACES); if (!done.length) return all[0]; let left = all.filter((k) => !done.includes(k)); if (!left.length) { const last = done[done.length - 1]; done.length = 0; done.push(last); left = all.filter((k) => k !== last); }
  const want = clamp(1 + lift + i * .55, 1, 3), far = (k) => Math.abs(TIER[k] - want) + rnd() * .9; return left.map((k) => [far(k), k]).sort((a, b) => a[0] - b[0])[0][1];
}
export const TIER = { valley: 1, planes: 1, gate: 1, springs: 1, mills: 2, monkeys: 2, panda: 2, canyon: 2, thunder: 3 };
