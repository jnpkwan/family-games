// The game itself: the ocean, the treasure, the creatures, and the breath each team shares. No page in here, so the computer can play it in the tests.
// Everything is measured in screen heights: y = 0 is the top, 1 the bottom, x goes from 0 to the screen's width. Time is in seconds. Team 0 starts on the left, team 1 on the right.
// The whole game: you swim to where you point. Touch treasure and you have it. Bring it to your own boat before your team's air runs out. 
// A tap does one thing, depending on your hands. Empty: you lunge, and a rival you hit loses their treasure to you. Carrying: you throw it where you point. Holding something heavy: you kick, and it only goes up fast when everybody on it does. need = how many of one team it takes to lift it.
export const KINDS = { coin: { need: 1, pts: 10, r: .024 }, cup: { need: 1, pts: 20, r: .032 }, vase: { need: 1, pts: 30, r: .036 }, trunk: { need: 2, pts: 80, r: .056 }, idol: { need: 3, pts: 150, r: .07 }, pearl: { need: 4, pts: 250, r: .085 }, crown: { need: 1, pts: 100, r: .042 } };
// Each dive: its name, how deep the bottom is in meters, what everything is worth there, how dark it is at the bottom, and who lives there.
export const DIVES = [
  { name: 'The reef', deep: 15, worth: 1, dark: .38, jellies: 3, turtle: 1, eels: 1 },
  { name: 'The wreck', deep: 40, worth: 1.5, dark: .86, jellies: 3, turtle: 1, eels: 1, inks: 1, whale: 1 },
  { name: 'The trench', deep: 100, worth: 2, dark: .97, jellies: 2, turtle: 1, eels: 2, inks: 2, whale: 1, anglers: 2, pearl: 1 }
];
export const R = { top: .2, air: 42, rest: .35, most: 60, low: .28, swim: .27, load: .76, crown: .68, home: .14, steal: .07, lunge: .66, dash: .32, again: .75, throw: .95, push: .16, bonk: .085, daze: .8, safe: 1.3, heavy: .1, kicks: .17, touch: .03, stun: 1, beam: .44, wide: .3, halo: .1, tow: .5, bubble: .07, hit: .04, hunt: 8, eel: .235, ink: 4.5, leave: .9 };
// load, crown = how fast somebody is with treasure, and with the crown: slower than whoever comes after them. home = how near the boat counts. steal = how near is near enough to take it, daze = how long the one who lost it is stunned, safe = how long the thief can't be robbed back.
// air = how many seconds a team lasts with everybody under water. rest = the share that goes even when everybody is up. low = from here on everybody is told to come up.
// beam, wide, halo = how far a dive light reaches, half its angle, and what the diver sees all around. A light from the same team makes an eel back off.

// How deep the bottom is, from the middle (0) to the sides (1), the same for both teams: shelves near the sides, the deep in the middle.
const SHAPE = [[[0, .93], [.5, .92], [.7, .8], [.86, .66], [1, .6]], [[0, .76], [.16, .78], [.34, .945], [.62, .93], [.8, .7], [1, .58]], [[0, .955], [.3, .95], [.44, .76], [.58, .8], [.74, .66], [1, .52]]], FLAT = [[0, .86], [1, .86]];
const ease = (k) => k * k * (3 - 2 * k);
export function floor(x, wide, dive) { const u = Math.min(1, Math.abs(x / wide - .5) * 2), L = SHAPE[dive] || FLAT; let i = 1; while (i < L.length - 1 && L[i][0] < u) i++; const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * ease(Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0])))) + Math.sin(u * 23 + dive) * .006; }
export const boat = (team, wide) => wide / 2 + (team ? 1 : -1) * Math.min(.3, wide * .29);
export const meters = (y, dive) => Math.max(0, Math.round((y - R.top) / (.95 - R.top) * (DIVES[dive] || DIVES[0]).deep));
// When the sides aren't even, seals join the shorter one. With fewer than four people both sides have at least three.
export const sides = (a, b) => { const n = Math.max(a, b, a + b < 4 ? 3 : 2); return { size: n, seals: [n - a, n - b] }; };

export function makeGame({ wide = 16 / 9, rnd = Math.random, emit = () => {} } = {}) {
  let phase = 'warm', dive = -1, t0 = 0, now = 0, id = 0, things = [], beasts = [], bubbles = [], owed = [], inks = [], plan = [], size = 3, teams = null; const people = {}, score = [0, 0];
  const span = (a, b) => a + (b - a) * rnd(), low = (x) => floor(x, wide, dive), D = () => DIVES[dive] || DIVES[0], hyp = Math.hypot, all = () => Object.values(people), crew = (g) => all().filter((p) => p.team === g);
  const clean = () => { teams = [0, 1].map(() => ({ air: 1, out: false, warned: false })); things = []; beasts = []; bubbles = []; owed = []; inks = []; plan = []; }; clean();
  const person = (pid, team) => { const p = people[pid] || (people[pid] = { pid, team: team || 0, x: boat(team || 0, wide), y: R.top, vx: 0, vy: 0, px: boat(team || 0, wide), py: R.top, seen: false, item: null, stun: 0, away: 0, dir: 1.57, pts: 0, got: 0, lost: 0, stole: 0, robbed: 0, safe: 0, ram: 0, deep: 0, kick: -9, dash: -9, last: null, saves: 0, tow: false }); if (team !== undefined && p.team !== team) { let_(p); p.team = team; } return p; };
  const let_ = (p) => { const f = p.item; if (!f) return; p.item = null; p.tow = false; p.away = 0; f.by = f.by.filter((q) => q !== p); if (!f.by.length) { f.tow = false; f.push = 0; f.vx = 0; f.vy = .02; } };
  /* ---------- the treasure ---------- */
  const ZONE = { coin: [0, .74], cup: [.6, .93], vase: [.76, 1], trunk: [.72, 1], idol: [.84, 1], pearl: [.9, 1] };
  function put(kind, side, t = now) {
    const K = KINDS[kind], f = { id: ++id, kind, need: Math.min(K.need, Math.max(1, size)), pts: Math.round(K.pts * (Math.min(K.need, Math.max(1, size)) / K.need) ** .7 * (phase === 'warm' ? 1 : D().worth) / 5) * 5, r: K.r, x: 0, y: 0, vx: 0, vy: 0, t0: t, by: [], a: span(-.3, .3), tow: false }; let best = null, room = -99;
    for (let i = 0; i < 24; i++) { const x = kind === 'pearl' ? wide / 2 : wide / 2 + (side ? 1 : -1) * span(.04, wide / 2 - .07), y = low(x), z = ZONE[kind], off = phase === 'warm' ? 0 : Math.max(0, z[0] - y, y - z[1]) * 12, d = Math.min(.3, ...things.map((o) => hyp(o.x - x, o.y - y) - o.r - K.r)) - off; if (d > room) { room = d; f.x = x; } } f.y = low(f.x) - f.r * .85; things.push(f); return f;
  }
  const grip = (p, f) => { p.item = f; f.slow = false; p.away = 0; f.by.push(p); const a = Math.atan2(p.y - f.y, p.x - f.x); p.seat = { x: Math.cos(a) * (f.r + .03), y: Math.sin(a) * (f.r + .02) }; const q = f.from; f.from = null; if (q && q !== p && now < f.fly + .2) { if (q.team === p.team) f.pass = q; emit({ type: 'catch', pid: p.pid, from: q.pid, f, good: q.team === p.team }); } else f.pass = null; f.fly = 0; p.kick = now; emit({ type: 'grab', pid: p.pid, f }); };
  function reach(p) {
    for (const f of things) { if (now < f.t0 + .3 || f === p.item || (f.by.length && f.by[0].team !== p.team) || (p.shy && p.shy.f === f && now < p.shy.t)) continue; if (hyp(f.x - p.x, f.y - p.y) > f.r + R.touch + (now < f.fly ? .02 : 0)) continue;
      if (p.item) { if (p.item.need > 1 || f.need < 2 || !f.by.length || f.by.length >= f.need) continue; let_(p); } else if (f.need === 1 && f.by.length) continue; grip(p, f); return; }
  }
  // Somebody loses what they hold. It sinks, and whoever gets there first can have it.
  function knock(p, why, air = R.hit) { const f = p.item, L = f ? f.by.slice() : [p]; L.forEach((q) => { if (q.item) q.lost++; let_(q); q.stun = now + R.stun; }); if (phase === 'play') teams[p.team].air = Math.max(0, teams[p.team].air - air * 3 / Math.max(3, size)); emit({ type: 'knock', why, pid: p.pid, f, x: p.x, y: p.y }); }
  function tap(pid) {
    const p = people[pid]; if (!p || !p.seen || now < p.stun || teams[p.team].out || !['warm', 'play'].includes(phase)) return; const f = p.item;
    if (!f) { if (now - p.kick < R.again) return; p.kick = now; p.dash = now + R.dash; p.vx = Math.cos(p.dir) * R.lunge; p.vy = Math.sin(p.dir) * R.lunge; emit({ type: 'lunge', pid, x: p.x, y: p.y }); return; }
    if (f.tow) return; if (f.need > 1) { if (f.by.length < f.need || now - p.kick < .15) return; p.kick = now; f.push = Math.min(1, (f.push || 0) + .5 / f.need); emit({ type: 'kick', pid, x: p.x, y: p.y }); return; }
    if (now - p.kick < .3) return; p.kick = now; let_(p); f.fly = now + .8; f.from = p; f.vx = Math.cos(p.dir) * R.throw; f.vy = Math.sin(p.dir) * R.throw; p.shy = { f, t: now + .5 }; emit({ type: 'throw', pid, f });
  }
  // Lunge into a rival who carries something and it's yours. At something heavy, one of them loses hold of it.
  function rob(p) {
    if (p.item || now < p.stun || now > p.dash + .1) return; for (const f of things) {
      if (!f.by.length || f.tow || f.by[0].team === p.team || now < f.t0 + .3) continue; const q = f.by.slice().sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; if (Math.min(hyp(q.x - p.x, q.y - p.y), f.need > 1 ? 9 : hyp(f.x - p.x, f.y - p.y)) > R.steal) continue;
      if (f.need > 1) { if (now < p.ram || now < (f.safe || 0)) continue; p.ram = now + 1.5; f.safe = now + 1.2; } else if (now < q.safe) continue;
      let_(q); q.stun = now + R.daze; q.robbed = now + 2.2; q.lost++; p.stole++; const d = hyp(q.x - p.x, q.y - p.y) || 1, a = (q.x - p.x) / d, b = (q.y - p.y) / d; q.vx = a * .3; q.vy = b * .3; emit({ type: 'steal', pid: p.pid, from: q.pid, f, heavy: f.need > 1, x: q.x, y: q.y }); p.dash = -9; if (f.need > 1) { p.vx = -a * .3; p.vy = -b * .3; } else { grip(p, f); p.safe = now + R.safe; } return;
    }
  }
  function home(f) {
    const L = f.by.length ? f.by.slice() : [f.from], g = L[0].team, pts = phase === 'warm' ? 0 : f.pts; score[g] += pts; if (L.length > 1) L.forEach((p) => { p.saves++; }); if (f.pass && f.pass !== L[0]) f.pass.saves++; L.forEach((p) => { p.pts += pts / L.length; p.got++; let_(p); }); things.splice(things.indexOf(f), 1); if (f.kind !== 'crown') owed.push({ t: now + 2.5, kind: f.kind === 'pearl' ? 'trunk' : f.kind, side: id % 2 }); emit({ type: 'home', f, team: g, pts, pids: L.map((p) => p.pid) });
  }
  function carry(f, dt) {
    const n = f.by.length; if (!n) {
      if (now < f.fly) { const k = Math.exp(-dt * 1.9); f.x = Math.max(.05, Math.min(wide - .05, f.x + f.vx * dt)); f.y += f.vy * dt; f.vx *= k; f.vy = f.vy * k + .12 * dt; if (f.y <= R.top + .015) { if (Math.abs(f.x - boat(f.from.team, wide)) < R.home) { home(f); return; } f.y = R.top + .015; f.vy = .06; } f.y = Math.min(f.y, low(f.x) - f.r * .85); return; }
      const b = low(f.x) - f.r * .85; if (f.y < b) { f.vy = Math.min(f.slow ? .055 : .16, f.vy + dt * .2); f.y = Math.min(b, f.y + f.vy * dt); } return; }
    f.y = Math.min(f.y, low(f.x) - f.r * .5); if (f.tow) { const X = boat(f.by[0].team, wide) - f.x, Y = f.y - R.top, d = hyp(X, Y) || 1e-3; f.x += X / d * Math.min(d, R.tow * dt); f.y -= Y / d * Math.min(d, R.tow * dt); } else if (f.need > 1 && n >= f.need) { f.push = (f.push || 0) * Math.exp(-dt * 1.6); let x = 0, y = 0; f.by.forEach((p) => { const d = hyp(p.px - p.x, p.py - p.y) || 1e-3, k = Math.min(1, d / .08); x += (p.px - p.x) / d * k; y += (p.py - p.y) / d * k; }); const k = 1 - Math.exp(-dt * 4), v = (R.heavy + R.kicks * f.push) * (1 + .12 * (n - f.need)) / n; f.vx += (x * v - f.vx) * k; f.vy += (y * v - f.vy) * k; f.x += f.vx * dt; f.y += f.vy * dt; } else if (f.need > 1) { f.vx = f.vy = 0; }
    f.x = Math.max(.05, Math.min(wide - .05, f.x)); if (f.need > 1) f.y = Math.max(R.top + f.r * .6, f.y);
    if (f.need > 1 || f.tow) for (const p of f.by) { const k = 1 - Math.exp(-dt * 9); p.vx = (f.x + p.seat.x - p.x) * 9; p.vy = (f.y + p.seat.y - p.y) * 9; p.x += (f.x + p.seat.x - p.x) * k; p.y = Math.min(low(p.x) - .02, p.y + (Math.max(R.top, f.y + p.seat.y) - p.y) * k); }
    if (Math.abs(f.x - boat(f.by[0].team, wide)) < R.home && Math.min(f.y - (f.need > 1 ? f.r * .6 : 0), ...f.by.map((p) => p.y)) <= R.top + .012 && (f.need === 1 || n >= f.need || f.tow)) home(f);
  }
  /* ---------- the divers ---------- */
  const lit = (x, y, g) => all().some((p) => { if (g !== undefined && p.team !== g) return false; const dx = x - p.x, dy = y - p.y, d = hyp(dx, dy); if (d < R.halo) return true; if (d > R.beam) return false; let a = Math.atan2(dy, dx) - p.dir; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < R.wide; });
  function swim(p, dt) {
    const T = teams[p.team], dx = p.px - p.x, dy = p.py - p.y, d = hyp(dx, dy); p.deep = Math.max(p.deep, phase === 'play' ? meters(p.y, dive) : 0); if (d > .02) { let a = Math.atan2(dy, dx) - p.dir; a = Math.atan2(Math.sin(a), Math.cos(a)); p.dir += a * (1 - Math.exp(-dt * 12)); }
    if (T.out) { let_(p); p.vx *= Math.exp(-dt * 3); p.vy += (-.34 - p.vy) * (1 - Math.exp(-dt * 3)); p.x += p.vx * dt; p.y = Math.min(low(p.x) - .03, Math.max(R.top, p.y + p.vy * dt)); return; }
    const f = p.item; if (f && (f.need > 1 || f.tow)) { // held by the heavy thing: pointing somewhere else for a moment lets go of it
      let mx = 0, my = 0; f.by.forEach((q) => { if (q !== p) { mx += q.px - q.x; my += q.py - q.y; } }); const alone = f.by.length < f.need, off = alone ? hyp(p.px - f.x, p.py - f.y) > .2 : f.by.length > 1 && dx * mx + dy * my < -.3 * d * hyp(mx, my); p.away = off && !f.tow ? p.away + dt : 0; if (p.away > R.leave) { p.shy = { f, t: now + 1.2 }; let_(p); } return; }
    const dash = now < p.dash && !f; if (dash) { const k = 1 - Math.exp(-dt * 9); p.vx += (Math.cos(p.dir) * R.lunge - p.vx) * k; p.vy += (Math.sin(p.dir) * R.lunge - p.vy) * k; } const go = now < p.stun || !p.seen ? 0 : R.swim * (f ? (f.kind === 'crown' ? R.crown : R.load) : 1) * Math.min(1, d / .09), k = dash ? 0 : 1 - Math.exp(-dt * 4.5), vx = d ? dx / d * go : 0, vy = d ? dy / d * go : 0; p.vx += (vx - p.vx) * k; p.vy += (vy - p.vy) * k; p.x = Math.max(.03, Math.min(wide - .03, p.x + p.vx * dt)); p.y += p.vy * dt; const b = low(p.x) - .03; if (p.y > b) { p.y = b; p.vy = Math.min(0, p.vy); } if (p.y < R.top) { p.y = R.top; p.vy = Math.max(0, p.vy); }
    if (f) { const q = 1 - Math.exp(-dt * 12); f.x += (p.x + Math.cos(p.dir) * .046 - f.x) * q; f.y += (p.y + Math.sin(p.dir) * .046 - f.y) * q; } rob(p); if (now >= p.stun && (p.y > R.top + .02 || things.some((o) => now < o.fly && !o.by.length))) reach(p);
  }
  /* ---------- the creatures ---------- */
  function stock() {
    const d = D(), B = (o) => beasts.push({ id: ++id, t0: now, x: 0, y: 0, vx: 0, vy: 0, ...o }); for (let i = 0; i < d.jellies; i++) B({ kind: 'jelly', x: wide * (i + .5 + span(-.25, .25)) / d.jellies, home: span(.4, .6), w: span(0, 6), y: .5 }); // they drift up and down
    if (d.turtle) B({ kind: 'turtle', x: rnd() < .5 ? .1 : wide - .1, y: .58, go: rnd() < .5 ? 1 : -1, load: null, off: 0, w: span(0, 6) });
    for (let i = 0; i < (d.eels || 0); i++) B({ kind: 'eel', x: i % 2 ? wide + .2 : -.2, y: .8, side: i % 2, state: 'den', at: now + 7 + i * 8, prey: null });
    for (let i = 0; i < (d.anglers || 0); i++) { const x = wide / 2 + (i ? 1 : -1) * span(.2, .42); B({ kind: 'angler', x, y: low(x) - .07, state: 'wait', at: now, shine: 0, face: i ? -1 : 1 }); }
    // The crown comes down in the middle, twice: everybody can see it, one can carry it, and everybody wants it.
    plan.push({ t: now + span(9, 13), what: 'crown' }, { t: now + span(26, 30), what: 'crown' }); if (d.whale) plan.push({ t: now + span(13, 18), what: 'whale' }); for (let i = 0; i < (d.inks || 0); i++) plan.push({ t: now + 16 + i * 13 + span(-2, 2), what: 'ink', turn: i }); plan.sort((a, b) => a.t - b.t);
  }
  const ahead = () => (score[0] === score[1] ? (rnd() < .5 ? 0 : 1) : score[0] > score[1] ? 0 : 1);
  function beast(b, t, dt) {
    const near = (r, f = () => true) => all().find((p) => !teams[p.team].out && p.y > R.top + .03 && t >= p.stun && f(p) && hyp(p.x - b.x, p.y - b.y) < r);
    if (b.kind === 'jelly') { b.y = b.home + Math.sin((t - b.t0) * .55 + b.w) * .13; b.x += Math.sin((t - b.t0) * .23 + b.w) * .012 * dt; if (t < (b.off || 0)) return; const p = near(.055); if (p) { knock(p, 'jelly', R.hit / 2); b.off = t + 3; } return; }
    if (b.kind === 'turtle') {
      if (b.load) { const f = b.load; if (!f.by.length || !f.tow || !things.includes(f)) { b.load = null; b.off = t + 11; } else { b.x += (f.x - b.x) * (1 - Math.exp(-dt * 8)); b.y += (f.y - .07 - b.y) * (1 - Math.exp(-dt * 8)); return; } }
      b.x += b.go * .07 * dt; if (b.x < .12) b.go = 1; if (b.x > wide - .12) b.go = -1; const to = Math.min(phase === 'warm' ? .74 : .64, low(b.x) - .1) + Math.sin(t * .7 + b.w) * .03; b.y += (to - b.y) * (1 - Math.exp(-dt * .9)); if (t < b.off) return;
      const p = near(.075, (q) => q.item && !q.item.tow && q.item.by.length >= q.item.need); if (p) { const f = p.item; f.tow = true; f.by.forEach((q) => { q.tow = true; }); b.load = f; emit({ type: 'tow', pid: p.pid, f, team: p.team }); } return;
    }
    if (b.kind === 'eel') {
      const den = { x: b.side ? wide + .2 : -.2, y: .78 }, worth = (p) => (p.item && !p.item.tow ? p.item.pts : 0), to = (x, y, v) => { const dx = x - b.x, dy = y - b.y, d = hyp(dx, dy) || 1e-3, k = 1 - Math.exp(-dt * 3); b.vx += (dx / d * v - b.vx) * k; b.vy += (dy / d * v - b.vy) * k; b.x += b.vx * dt; b.y += b.vy * dt; };
      if (b.state === 'den') { to(den.x, den.y, .3); if (hyp(b.x - den.x, b.y - den.y) < .1) b.vx = b.vy = 0; if (t > b.at) { const L = all().filter((p) => worth(p) && p.y > .3 && !beasts.some((o) => o !== b && o.prey === p)).sort((p, q) => worth(q) - worth(p)); if (L[0]) { b.state = 'hunt'; b.prey = L[0]; b.at = t + R.hunt; emit({ type: 'hunt', pid: L[0].pid, team: L[0].team }); } } return; }
      const p = b.prey; if (!p || !people[p.pid] || !worth(p) || p.y < R.top + .05 || t > b.at) { b.state = 'den'; b.prey = null; b.at = t + 5; return; } const hero = all().find((q) => now < q.dash + .1 && hyp(q.x - b.x, q.y - b.y) < R.bonk); if (hero) { b.state = 'den'; b.prey = null; b.at = t + 7; if (hero.team === p.team && hero !== p) hero.saves++; emit({ type: 'bonk', pid: hero.pid, x: b.x, y: b.y }); return; } b.slow = lit(b.x, b.y, p.team); to(p.x, p.y, R.eel * (b.slow ? .3 : 1)); if (hyp(p.x - b.x, p.y - b.y) < .05) { knock(p, 'eel'); b.state = 'den'; b.prey = null; b.at = t + 7; } return;
    }
    if (b.kind === 'angler') {
      if (b.state === 'gone') { if (t > b.at) { b.x = wide / 2 + (b.x > wide / 2 ? 1 : -1) * span(.16, .44); b.y = low(b.x) - .07; b.state = 'wait'; b.shine = 0; } return; } b.shine = lit(b.x, b.y) ? b.shine + dt : 0; if (b.state === 'wait' && b.shine > .7) { b.state = 'gone'; b.at = t + 7; emit({ type: 'shy', x: b.x, y: b.y }); return; }
      const p = near(b.state === 'snap' ? .12 : .13); if (b.state === 'wait' && p) { b.state = 'snap'; b.at = t + .45; emit({ type: 'snap', x: b.x, y: b.y }); } else if (b.state === 'snap' && t > b.at) { if (p) knock(p, 'angler'); b.state = 'gone'; b.at = t + 6; } return;
    }
    if (b.kind === 'whale') { b.x += b.go * .135 * dt; b.y = .42 + Math.sin((t - b.t0) * .5) * .03; if (t > b.at && b.x > .1 && b.x < wide - .1) { b.at = t + 1.25; bubbles.push({ id: ++id, x: b.x + b.go * .2, y: b.y, t0: t, w: span(0, 6) }); emit({ type: 'puff', x: b.x, y: b.y }); } if (b.x < -.5 || b.x > wide + .5) b.dead = true; }
  }
  function ocean(t, dt) {
    while (plan.length && t > plan[0].t) { const e = plan.shift(); if (e.what === 'crown') { if (things.some((f) => f.kind === 'crown')) continue; const f = { id: ++id, kind: 'crown', need: 1, pts: KINDS.crown.pts * D().worth, r: KINDS.crown.r, x: wide / 2, y: R.top + .17, vx: 0, vy: 0, t0: t, by: [], a: 0, tow: false, slow: true }; things.push(f); emit({ type: 'crown', f }); } else if (e.what === 'whale') { const g = 1 - ahead(); beasts.push({ id: ++id, kind: 'whale', x: g ? wide + .4 : -.4, y: .42, go: g ? -1 : 1, t0: t, at: 0 }); emit({ type: 'whale', team: g }); } else { const g = e.turn ? 1 - S.inked : ahead(); S.inked = g; inks.push({ team: g, t0: t, end: t + R.ink }); emit({ type: 'ink', team: g }); } }
    inks = inks.filter((k) => t < k.end); beasts.forEach((b) => beast(b, t, dt)); beasts = beasts.filter((b) => !b.dead);
    for (const o of bubbles.slice()) { o.y -= .05 * dt; o.x += Math.sin(t * 1.6 + o.w) * .02 * dt; const p = all().find((q) => !teams[q.team].out && hyp(q.x - o.x, q.y - o.y) < .065); if (p) { teams[p.team].air = Math.min(1, teams[p.team].air + R.bubble); emit({ type: 'air', pid: p.pid, team: p.team, x: o.x, y: o.y }); } if (p || o.y < R.top) bubbles.splice(bubbles.indexOf(o), 1); }
  }
  const S = {
    get phase() { return phase; }, get dive() { return dive; }, get things() { return things; }, get beasts() { return beasts; }, get bubbles() { return bubbles; }, get inks() { return inks; }, get teams() { return teams; }, get size() { return size; }, set size(n) { size = n; }, get w() { return wide; }, people, score, person, lit, inked: 0, low,
    wide(w) { if (Math.abs(w - wide) < 1e-6) return; const k = w / wide; wide = w; [...things, ...beasts, ...bubbles, ...all()].forEach((f) => { f.x *= k; }); things.forEach((f) => { if (!f.by.length) f.y = low(f.x) - f.r * .85; }); },
    drop(pid) { const p = people[pid]; if (p) { let_(p); delete people[pid]; } },
    under: (g) => crew(g).filter((p) => p.y > R.top + .03).length,
    /** warm = swimming around before the game, ready = at the boats, the next dive is set out, play = the dive, over. */
    go(p, t, k = dive) {
      const keep = things; phase = p; t0 = now = t; if (p === 'over') { all().forEach(let_); return; } all().forEach((q) => { let_(q); q.stun = q.robbed = q.safe = q.ram = 0; q.kick = q.dash = -9; }); clean();
      if (p === 'warm') { dive = -1; ['coin', 'cup', 'coin', 'vase', 'trunk'].forEach((kind, i) => put(kind, i % 2)); beasts.push({ id: ++id, kind: 'turtle', x: .5, y: .74, go: 1, load: null, off: 0, w: 0, t0: t, vx: 0, vy: 0 }); }
      if (p === 'ready') { dive = k; if (!k) { score[0] = score[1] = 0; all().forEach((q) => Object.assign(q, { pts: 0, got: 0, lost: 0, stole: 0, saves: 0, deep: 0 })); } const n = size, each = (kind, m) => { for (let i = 0; i < m * 2; i++) put(kind, i % 2, t - 1); }; each('coin', Math.round(1.5 + n * .5)); each('cup', Math.round(1 + n * .5)); each('vase', Math.round(.6 + n * .45)); if (n > 1) each('trunk', Math.max(1, Math.round(n * .34))); if (n > 2 && k) each('idol', Math.max(1, Math.round(n * .16))); if (D().pearl) put('pearl', 0, t - 1); [0, 1].forEach((g) => crew(g).forEach((q, i) => { q.x = boat(g, wide) + (i % 2 === g ? -1 : 1) * (.1 + (i >> 1) * Math.min(.075, .38 / n)); q.y = R.top; q.vx = q.vy = 0; q.dir = 1.57; })); }
      if (p === 'play') { things = keep; stock(); }
    },
    step(t) {
      const dt = Math.max(0, Math.min(.05, t - now)); now = t; if (phase === 'over' || phase === 'ready') return; all().forEach((p) => swim(p, dt)); things.slice().forEach((f) => carry(f, dt)); ocean(t, dt); while (owed.length && t > owed[0].t) { const o = owed.shift(); put(o.kind, o.side); } if (phase !== 'play') return;
      teams.forEach((T, g) => { if (T.out) return; T.air -= dt / R.air * (R.rest + (1 - R.rest) * S.under(g) / Math.max(1, crew(g).length)); if (T.air < R.low && !T.warned) { T.warned = true; emit({ type: 'low', team: g }); } if (T.air <= 0) { T.air = 0; T.out = true; emit({ type: 'out', team: g, n: S.under(g) }); } });
      if ((teams[0].out && teams[1].out && !S.under(0) && !S.under(1)) || t - t0 > R.most) { all().forEach(let_); phase = dive < DIVES.length - 1 ? 'between' : 'done'; emit({ type: 'up', last: dive === DIVES.length - 1 }); phase = 'ready'; }
    },
    tap, point(pid, x, y) { const p = people[pid]; if (p) { p.px = x; p.py = y; p.seen = true; } },
    /** What to tell somebody: swim, have (carrying), crown (carrying that), robbed (somebody took it), more (n more hands needed), lift (enough hands: kick), tow (the turtle has you), stun (dropped it), hunt (the eel is after you), up (air is low), out. */
    mood(pid) { const p = people[pid]; if (!p) return ['swim', 0]; const f = p.item, T = teams[p.team]; if (T.out) return ['out', 0]; if (!f && now < p.robbed) return ['robbed', 0]; if (now < p.stun) return ['stun', 0]; if (f && f.tow) return ['tow', 0]; if (f && f.by.length < f.need) return ['more', f.need - f.by.length]; if (beasts.some((b) => b.kind === 'eel' && b.prey && (b.prey === p || (f && b.prey.item === f)))) return ['hunt', 0]; if (phase === 'play' && T.air < R.low && p.y > R.top + .03) return ['up', 0]; if (f && f.need > 1) return ['lift', f.pts]; return f ? [f.kind === 'crown' ? 'crown' : 'have', f.pts] : ['swim', 0]; },
    table: () => all().map((p) => ({ ...p, item: null })).sort((a, b) => b.pts - a.pts)
  };
  return S;
}

// The computer's swimmers (seals). They help where a hand is missing, keep clear of jellies most of the time, and turn back when the air is nearly gone. zeal = how good they are.
export function makeSwimmer(rnd = Math.random) {
  let goal = null, mate = null, mateTill = 0, hit = 0, after = 0, rest = rnd() * .8, x = 0, y = .3, tired = 0, fresh = true;
  const facing = (p, X, Y) => { const a = Math.atan2(Y - p.y, X - p.x) - p.dir; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3; };
  return { think(g, p, t, dt, zeal = 1) {
    if (fresh) { fresh = false; x = p.x; y = .4; } rest -= dt; let tx = p.x, ty = p.y; const T = g.teams[p.team], up = (p.y - R.top) / (R.swim * .8) + 1.5, left = T.air * R.air;
    if (p.item) { const f = p.item; if (f.by.length < f.need) { tired += dt; tx = f.x; ty = f.y; if (tired > 5 + p.pid.length) { ty = 0; if (tired > 7.5) tired = 0; } } else { tired = 0; const bx = boat(p.team, g.w), way = (q) => Math.hypot(q.x - bx, q.y - R.top); tx = bx; ty = R.top - .1;
        if (f.need > 1) { if (t > hit) { hit = t + (.26 + rnd() * .2) / zeal; g.tap(p.pid); } }
        else if (way(p) < .3 && way(p) > .12 && rnd() < dt * 2) { if (facing(p, bx, R.top)) g.tap(p.pid); }
        else { const L = Object.values(g.people), chased = L.some((q) => q.team !== p.team && !q.item && Math.hypot(q.x - p.x, q.y - p.y) < .2); if (!mate && chased && rnd() < dt * 1.4 * zeal) { mate = L.filter((q) => q !== p && q.team === p.team && !q.item && Math.hypot(q.x - p.x, q.y - p.y) < .42 && way(q) < way(p) - .05)[0] || null; mateTill = t + .6; } if (mate) { tx = mate.x; ty = mate.y; if (t > mateTill) mate = null; else if (facing(p, tx, ty)) { g.tap(p.pid); mate = null; } } } } goal = null; rest = (.2 + rnd() * .4) / zeal ** 3; }
    else if (g.phase === 'play' && left < up) { ty = R.top - .1; goal = null; }
    else {
      const theirs = (f) => f.by.length && f.by[0].team !== p.team, no = (f) => (theirs(f) ? f.tow || t < (f.need > 1 ? Math.max(p.ram, f.safe || 0) : 0) : f.by.length >= f.need); after = goal && theirs(goal) ? after + dt : 0;
      if (goal && (!g.things.includes(goal) || no(goal) || after > 3)) { after = 0; goal = null; rest = Math.max(rest, (.2 + rnd() * .5) / zeal ** 3); }
      if (!goal && rest <= 0) { const way = left - up; goal = g.things.filter((f) => t > f.t0 && !no(f)).map((f) => { const d = Math.hypot(f.x - p.x, f.y - p.y), trip = d / R.swim + (f.y - R.top) / (f.need > 1 ? R.heavy : R.swim * .86); let s = f.pts / f.need / (trip + 1) + rnd() * 3.2; if (theirs(f)) s = f.pts / (trip + 1) / (f.need > 1 ? 2 : 1) + rnd() * 3.2 - (d > .45 ? 9 : 0) - 1; else if (f.by.length) s += 9; if (f.need > 1 && !f.by.length) s -= 1.5; if (g.phase === 'play' && trip > way) s -= 20; return { f, s }; }).sort((a, b) => b.s - a.s).map((q) => q.f)[0] || null; tired = 0; if (!goal) rest = .6; }
      const near = g.beasts.find((b) => b.kind === 'eel' && b.prey && b.prey.team === p.team && b.prey !== p && Math.hypot(b.x - p.x, b.y - p.y) < .24 * zeal);
      if (near) { tx = near.x; ty = near.y; if (facing(p, tx, ty) && rnd() < dt * 4) g.tap(p.pid); } else if (goal) { tx = goal.x; ty = goal.y; if (theirs(goal)) { const q = goal.by[0]; tx += q.vx * .25; ty += q.vy * .25; if (Math.hypot(q.x - p.x, q.y - p.y) < .21 && facing(p, q.x, q.y) && rnd() < dt * 3.5 * zeal ** 2) g.tap(p.pid); } } else { tx = p.x; ty = p.y; } }
    for (const b of g.beasts) if (b.kind === 'jelly' && p.item !== undefined) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < .15 * zeal && Math.sign(ty - p.y) === Math.sign(b.y - p.y)) { tx = p.x + (p.x < b.x ? -.3 : .3); ty = p.y + (ty - p.y) * .25; } }
    const d = Math.hypot(tx - x, ty - y), m = Math.min(d, 1.1 * dt); if (d > 1e-4) { x += (tx - x) / d * m; y += (ty - y) / d * m; } g.point(p.pid, x, y);
  } };
}
