// Brink, version 4: what else is on the map. Things to grab, trampolines, and somebody who wasn't invited. A round says what it has in its x, like 'yoyo,walis,panda' (drawShove in shove-rules.js).
// A round without x has none of this, and is played exactly as before. No pictures and no network, like the fight (shove-sim.js). How it looks is in shove-extras-view.js.
// What follows from the round's number and the time (the whale, the shark, Tita, the trampolines) every phone works out by itself. What people do to things (things, and who holds what) the leader tells them (shove-wire.js).
import { dice } from './shove-places.js';
import { apart } from './shove-shapes.js';
import { R } from './shove-rules.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// tap = what the button says when you hold it, uses = how often it works, wear = it works by itself.
export const ITEMS = {
  yoyo: { name: 'Yo-yo', say: 'Pull somebody to you, and off the edge behind you.', tap: 'Pull', got: 'You’ve got the yo-yo. Tap to pull somebody!', uses: 2 },
  walis: { name: 'Walis', say: 'Sweep away everybody around you.', tap: 'Sweep', got: 'You’ve got the walis. Tap to sweep them all away!', uses: 2 },
  slip: { name: 'Tsinelas', say: 'Throw it at somebody far away.', tap: 'Throw', got: 'You’ve got tsinelas. Tap to throw one!', uses: 3 },
  peel: { name: 'Banana peel', say: 'Drop it. The next one to step on it slides.', tap: 'Drop', got: 'You’ve got banana peels. Tap to drop one!', uses: 2 },
  payong: { name: 'Payong', say: 'Fall off, and it floats you back once.', got: 'You’ve got the payong. Fall off, and you float back.', uses: 1, wear: 1 },
  pot: { name: 'Kaldero', say: 'The next shove bounces back at them.', got: 'You’ve got the kaldero. The next shove bounces back!', uses: 1, wear: 1 },
  box: { name: 'Mystery box', say: 'There’s something in it. Or only socks.', got: 'Only socks!', uses: 0 }
};
export const CODES = ['', ...Object.keys(ITEMS)], codeOf = (k) => Math.max(0, CODES.indexOf(k));
export const GUESTS = {
  panda: { name: 'Panda', say: 'It rolls in and falls asleep. Shove it into them.' },
  whale: { name: 'Whale', say: 'See its shadow? It’s about to blow. And mind the tail.' },
  shark: { name: 'Shark', say: 'It bites whoever hangs on the edge. Climb fast!' },
  tita: { name: 'Tita', say: 'Stand still when she takes the picture, or you freeze.' }
};
export const TRAMP = { name: 'Trampolines', say: 'Jump on somebody and they’re flat.' };
export const partsOf = (x) => { const L = String(x || '').split(',').filter(Boolean); return { items: L.filter((k) => ITEMS[k]), guest: L.find((k) => GUESTS[k]) || '', tramp: L.includes('tramp'), gift: (L.map((k) => /^gift-(\w+)-([01])$/.exec(k)).filter((m) => m && ITEMS[m[1]]).map((m) => ({ k: m[1], team: +m[2] })))[0] || null }; };
// What the team that lost can choose from, to start the next round with.
export const offerOf = () => { const L = Object.keys(ITEMS).filter((k) => k !== 'box'), a = L.splice(Math.floor(Math.random() * L.length), 1)[0]; return [a, L[Math.floor(Math.random() * L.length)]]; };
// What a round has, for the card before it: at most three.
export const extrasOf = (x) => { const { items, guest, tramp } = partsOf(x); return [...items.map((k) => Object.assign({ k }, ITEMS[k])), ...(guest ? [Object.assign({ k: guest }, GUESTS[guest])] : []), ...(tramp ? [Object.assign({ k: 'tramp' }, TRAMP)] : [])].slice(0, 3); };
export const active = (k) => !!k && !!ITEMS[k] && !ITEMS[k].wear;

const PULL = 27, SWEEP = 13.5, SLIDE = .42, RP = 7, PAD = 4.6, UP = 57, SPOUT = 8.5;
export function makeExtras(spec, { P, W, T, S, seed, n, shoes, now, say, knock, let_go, drop, brink, knocked }) {
  const { items, guest, tramp, gift } = partsOf(spec), r = dice(seed * 17 + 9), things = [], up = (p) => p.how === 'u', on = items.length > 0 || !!guest || !!gift || tramp || (W.tramps || []).length > 0, same = (a, b) => Math.abs((a.lv || 0) - (b.lv || 0)) < 1; let next = 2.2, seq = 1, turn = Math.floor(r() * 4);
  const LAST = T.coreSeconds > 1e3 ? 60 : T.coreSeconds;

  /* ---------- trampolines ---------- */
  const tramps = (W.tramps || []).map(([x, y]) => ({ x: x * W.k, y: y * W.k })), clear = (x, y, t, q = 6) => [[0, 0], [q, 0], [-q, 0], [0, q], [0, -q]].every(([u, v]) => W.solid(x + u, y + v, t)) && !W.postsAt(0).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + q);
  if (!tramps.length && tramp) for (let i = 0; i < 80 && !tramps.length; i++) { const a = r() * TAU, x = Math.cos(a) * 21 * W.k, y = Math.sin(a) * 15 * W.k; if (Math.abs(x) > 8 && clear(x, y, LAST * .4) && clear(-x, -y, LAST * .4)) tramps.push({ x, y }, { x: -x, y: -y }); }
  const padAt = (x, y, t) => tramps.find((o) => Math.hypot(o.x - x, o.y - y) < PAD && W.solid(o.x, o.y, t));
  function leap(p, v, q = 0) { p.vz = v; p.z = Math.max(p.z, .01); p.air = true; p.fly = 1; p.dash = null; p.held = false; p.load = 0; say('up', { id: p.id, x: p.x, y: p.y, q }); }
  function hops() {
    const t = now(); if (tramps.length) P.forEach((p) => { if (!up(p) || p.z > .8 || p.fly || p.daze > .5 || !padAt(p.x, p.y, t) || p.hop > t) return; p.hop = t + .2; p.kx *= .3; p.ky *= .3; leap(p, UP); });
    // Coming down on one of them: they're flat for a moment, and you bounce on.
    P.forEach((p) => { if (!p.fly || p.vz >= 0 || !up(p)) return; const q = P.find((o) => o.team !== p.team && up(o) && !o.fly && o.safe <= 0 && same(o, p) && far(o, p) < R * 1.6 && p.z - o.z < 4.5 && p.z > o.z + .4); if (!q) return; Object.assign(q, { daze: Math.max(q.daze, 1.15), kx: 0, ky: 0, vx: 0, vy: 0, dash: null, held: false, load: 0, by: p.id, byAt: t }); q.hits++; p.lands++; knocked(q); p.vz = 34; say('squash', { id: q.id, by: p.id, x: q.x, y: q.y }); });
  }

  /* ---------- things to grab ---------- */
  // They always come in twos, one for each side, so nobody is closer to it.
  const EVERY = clamp(7.4 - n * .16, 4.2, 7), MOST = clamp(Math.round(n / 3), 2, 6);
  function spot() { const t = now(); for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, d = (.25 + Math.random() * .6) * W.wideAt(t), x = Math.cos(a) * d, y = Math.sin(a) * d * W.deepAt(t) / W.wideAt(t), ok = (u, v) => clear(u, v, t + 2.5, 3.5) && !tramps.some((o) => Math.hypot(o.x - u, o.y - v) < 8) && !things.some((o) => Math.hypot(o.x - u, o.y - v) < 6); if (ok(x, y) && ok(-x, -y)) return [[x, y], [-x, -y]]; } return null; }
  const give = (p, k) => { p.item = k; p.uses = ITEMS[k].uses; p.wait = .25; };
  function lying(dt) {
    const t = now(); if (items.length && t > next) { next = t + EVERY; if (things.filter((o) => o.k === 'item').length < MOST) { const L = spot(); if (L) { let c = items[turn++ % items.length]; if (items.length > 1 && c === 'payong' && turn % 4 > 1) c = items[turn++ % items.length]; /* one that saves you is rarer */ L.forEach(([x, y]) => things.push({ k: 'item', c, x, y, z: 42, vz: 0, i: seq++ })); } } }
    for (let i = things.length - 1; i >= 0; i--) {
      const o = things[i]; if (o.k === 'panda' || o.k === 'aim') continue; if (o.z > 0) { o.vz = Math.max(-30, o.vz - 80 * dt); o.z = Math.max(0, o.z + o.vz * dt); if (o.z <= 0) say('fresh', { x: o.x, y: o.y }); } if (o.z <= 0 && !W.solid(o.x, o.y, t)) { things.splice(i, 1); continue; } if (o.z > 5) continue;
      if (W.P.spin) { const w = W.turnAt(t) * dt, c = Math.cos(w), s = Math.sin(w); [o.x, o.y] = [o.x * c - o.y * s, o.x * s + o.y * c]; }
      if (o.k === 'peel') { if (t > o.till) { things.splice(i, 1); continue; } const q = P.find((p) => up(p) && p.z < 1 && p.safe <= 0 && far(p, o) < 3.7 && !(p.id === o.own && o.free > t)); if (!q) continue; const v = Math.hypot(q.vx + q.kx, q.vy + q.ky), a = v > 3 ? Math.atan2(q.vy + q.ky, q.vx + q.kx) : q.dir, by = P.find((p) => p.id === o.own); things.splice(i, 1); knock(q, Math.cos(a), Math.sin(a), 50 / W.bouncy, by && by.team !== q.team ? by.id : '', .2, .7); say('slip', { id: q.id, x: o.x, y: o.y }); continue; }
      let b = null, d = R * 1.7; P.forEach((p) => { if (!up(p) || p.item || p.daze > .1 || p.z > 4 || p.away) return; const v = far(p, o); if (v < d) { d = v; b = p; } }); if (!b) continue; things.splice(i, 1);
      if (o.c === 'box') { const L = Object.keys(ITEMS).filter((k) => k !== 'box'), k = Math.random() < .2 ? '' : L[Math.floor(Math.random() * L.length)]; if (k) give(b, k); say('open', { id: b.id, x: o.x, y: o.y, q: codeOf(k) }); } else { give(b, o.c); say('grab', { id: b.id, x: o.x, y: o.y, q: codeOf(o.c) }); }
    }
  }
  // The one that's nearly in line, near or far.
  const line = (p, reach, wide, ok) => { const a = p.in.m > .15 ? p.in.a : p.dir; let b = null, s = 9; P.forEach((q) => { if (q === p || !ok(q)) return; const d = far(p, q), off = Math.abs(turnTo(a, Math.atan2(q.y - p.y, q.x - p.x))); if (d > reach || off > (d < R * 3 ? wide * 1.6 : wide)) return; const c = off + d / reach * .7; if (c < s) { s = c; b = q; } }); return b; };
  const foe = (p) => (q) => q.team !== p.team && up(q) && q.safe <= 0 && !(q.just > .05), pull = (p) => line(p, PULL, .8, (q) => foe(p)(q) || (q.team === p.team && q.how === 'h')), ring = (p) => P.filter((q) => q.team !== p.team && (up(q) || q.how === 'h') && q.safe <= 0 && same(p, q) && far(p, q) < SWEEP), aimed = (p) => line(p, 70, .55, foe(p));
  // Who a tap would get, for the ring on the floor and the light in the button, like prey in shove-sim.js.
  function prey(p) {
    const k = p.item, to = (q, s = 1) => { const d = far(p, q) || .01; return [(q.x - p.x) / d * s, (q.y - p.y) / d * s, d]; }; if (p.wait > 0) return null;
    if (k === 'yoyo') { const o = pull(p); if (!o) return null; const [ux, uy, d] = to(o, -1), l = d + 14; return { o, ux, uy, far: l, off: o.team !== p.team && brink(o, ux, uy, l) > 0, tool: k }; }
    if (k === 'walis') { const L = ring(p); if (!L.length) return null; const all = L.map((o) => { const [ux, uy] = to(o); return { o, ux, uy, far: 25, off: o.how === 'h' || brink(o, ux, uy, 25) > 0, hang: o.how === 'h', tool: k }; }), b = all.find((a) => a.off) || all[0]; return Object.assign(b, { all }); }
    if (k === 'slip') { const o = aimed(p); if (!o) return null; const [ux, uy] = to(o); return { o, ux, uy, far: 17, off: brink(o, ux, uy, 17) > 0, tool: k }; } return null;
  }
  function use(p) {
    const k = p.item, t = now(); if (p.wait > 0) return; p.wait = .4; let hit = true; const a = p.in.m > .15 ? p.in.a : p.dir; p.dir = a;
    if (k === 'yoyo') {
      const q = pull(p); hit = !!q; say('use', { id: p.id, by: q ? q.id : '', x: q ? q.x : p.x + Math.cos(a) * 20, y: q ? q.y : p.y + Math.sin(a) * 20, q: 1 }); if (q) { const d = far(p, q) || .01, ux = (p.x - q.x) / d, uy = (p.y - q.y) / d; p.dir = Math.atan2(-uy, -ux); if (q.how === 'h') { q.n = 1.2; q.hang.who = p.id; q.hang.aid = 1; } else { const l = d + 14, e = brink(q, ux, uy, l); q.thru = p.id; q.thruTill = t + .8; if (knock(q, ux, uy, Math.min(96, Math.max(l, e ? e + 5 : 0) / SLIDE) / W.bouncy, p.id, .3, e ? .9 : .6)) { q.thru = p.id; p.lands++; say('hit', { id: q.id, by: p.id, q: .2, x: q.x, y: q.y }); } } }
    } else if (k === 'walis') {
      const L = ring(p); hit = L.length > 0; say('use', { id: p.id, by: '', x: p.x, y: p.y, q: 2 }); L.forEach((q) => { const d = far(p, q) || .01, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d; if (q.how === 'h') { q.by = p.id; q.byAt = t; q.hits++; let_go(q, 20); } else { const e = brink(q, ux, uy, 25); knock(q, ux, uy, (e ? Math.max(60, (e + 5) / SLIDE) : 60) / W.bouncy, p.id, .4, e ? .85 : .5); } p.lands++; say('hit', { id: q.id, by: p.id, q: .3, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }); });
    } else if (k === 'slip') { const q = aimed(p), d = q ? 0 : 30; shoes.push({ x0: p.x, y0: p.y, x: q ? q.x + q.vx * .35 : p.x + Math.cos(a) * d, y: q ? q.y + q.vy * .35 : p.y + Math.sin(a) * d, t: 0, by: p.id, team: p.team, hit: 46 }); const o = shoes[shoes.length - 1]; say('throw', { id: p.id, x: o.x, y: o.y }); hit = !!q; } else if (k === 'peel') { const x = p.x - Math.cos(a) * 5, y = p.y - Math.sin(a) * 5, ok = W.solid(x, y, t); things.push({ k: 'peel', c: 'peel', x: ok ? x : p.x, y: ok ? y : p.y, z: 0, vz: 0, own: p.id, free: t + .9, till: t + 16, i: seq++ }); say('use', { id: p.id, by: '', x, y, q: 4 }); }
    if (hit && --p.uses <= 0) { p.item = ''; }
  }
  // The kaldero: a shove on it goes back to where it came from. Says true when it did.
  function clang(p, q, ux, uy, f) { if (q.item !== 'pot') return false; q.item = ''; knock(p, -ux, -uy, f * 1.05, q.id, .3, .6); q.lands++; q.just = .5; say('clang', { id: q.id, by: p.id, x: q.x, y: q.y }); return true; }
  // The payong: over the edge with it, and it brings you back. Says true when it does.
  function float(p) { if (p.item !== 'payong') return false; p.item = ''; const x = p.x, y = p.y; drop(p); p.z = 30; p.x += (x - p.x) * .35; p.y += (y - p.y) * .35; if (!W.solid(p.x, p.y, now())) [p.x, p.y] = W.landing(now()); p.lv = W.high(p.x, p.y, now()); p.fly = 1; p.glide = 1; p.safe = 2.4; say('float', { id: p.id, x: p.x, y: p.y }); return true; }

  /* ---------- the panda ---------- */
  // It rolls in, falls asleep in the middle, and goes wherever somebody shoves it. After a while it turns over by itself.
  let bear = null; if (guest === 'panda') things.push(bear = { k: 'panda', x: 99, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wait: 4.5, how: 'away', by: '', still: 0, a: r() * TAU, rb: RP });
  function rolls(dt) {
    const b = bear, t = now(); if (!b) return; if (b.how === 'away') { b.wait -= dt; b.x = Math.cos(b.a) * (W.R + 15); b.y = Math.sin(b.a) * (W.R + 15); b.z = 0; if (b.wait <= 0) { b.how = 'roll'; b.vx = -Math.cos(b.a) * 36; b.vy = -Math.sin(b.a) * 36; b.by = ''; b.came = 1; say('bear', { x: b.x, y: b.y, q: 1 }); } return; }
    const v = Math.hypot(b.vx, b.vy), floor = W.solid(b.x, b.y, t), out = Math.hypot(b.x, b.y) > W.R - 2; if (floor) b.came = b.came === 1 ? 2 : b.came;
    if (!floor && b.came !== 1) { b.how = 'fall'; b.vz -= 92 * dt; b.z += b.vz * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.z < -80) { b.how = 'away'; b.wait = 5; b.a = Math.random() * TAU; b.vz = 0; say('bear', { x: b.x, y: b.y, q: 0 }); } return; } void out; b.z = 0; b.vz = 0;
    const [dx, dy] = W.P.belt || W.pull ? [0, 0] : [0, 0]; if (b.came) { const d = Math.hypot(b.x, b.y); if (b.came === 2 && d < 13) { b.came = 0; } } const w = Math.exp(-(b.came ? 0 : v > 26 ? 1.15 : 2.6) * dt); b.vx = b.vx * w + dx; b.vy = b.vy * w + dy; if (v < 3 && !b.came && !(b.led > t)) { b.vx = b.vy = 0; if (b.how !== 'sleep') { b.how = 'sleep'; b.by = ''; b.still = 0; say('bear', { x: b.x, y: b.y, q: .5 }); } } else b.how = 'roll'; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.how === 'sleep') { b.still += dt; if (b.still > 8.5) { const L = P.filter(up), q = L[Math.floor(Math.random() * L.length)]; if (q) { const d = far(q, b) || 1; b.vx = (q.x - b.x) / d * 30; b.vy = (q.y - b.y) / d * 30; b.by = ''; b.how = 'roll'; say('bear', { x: b.x, y: b.y, q: .8 }); } } }
    W.postsAt(t).forEach((o) => { const x = b.x - o.x, y = b.y - o.y, d = Math.hypot(x, y) || .01, q = o.r + RP; if (d >= q) return; const nx = x / d, ny = y / d, u = b.vx * nx + b.vy * ny; b.x = o.x + nx * q; b.y = o.y + ny * q; if (u < 0) { b.vx -= 1.6 * u * nx; b.vy -= 1.6 * u * ny; } });
    P.forEach((p) => { if (!up(p) || p.z > 8) return; const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01, q = RP + R * .85 * (p.big || 1); if (d >= q) return; const nx = x / d, ny = y / d, toward = b.vx * nx + b.vy * ny; if (v > 11 && toward > 5 && !(b.by === p.id && b.kicked > t) && !(p.pan > t)) { p.pan = t + .9; const by = P.find((o) => o.id === b.by); if (knock(p, nx * .6 + b.vx / v * .4, ny * .6 + b.vy / v * .4, clamp(v * 1.35, 30, 62) / W.bouncy, by && by.team !== p.team ? by.id : '', .6, .5)) say('bonk', { id: p.id, x: p.x, y: p.y }); return; } const [px, py] = apart(p, x, y, d, q); if (p.fly && p.vz < 0) { p.vz = 32; return; } if (W.solid(px, py, t)) { p.x = px; p.y = py; } });
  }
  // Like the beach ball: somebody close enough can shove it.
  const kick = (p) => (bear && ['sleep', 'roll'].includes(bear.how) && far(bear, p) < W.R * 2 && !(p.lv > 1) ? bear : null);
  function boot(p, a, q) { const b = bear, x = b.x - p.x, y = b.y - p.y, d = Math.hypot(x, y) || .01, ux = Math.cos(a) * .6 + x / d * .4, uy = Math.sin(a) * .6 + y / d * .4, l = Math.hypot(ux, uy) || 1, v = 45 + 9 * q; b.vx = ux / l * v; b.vy = uy / l * v; b.by = p.id; b.kicked = now() + 1.2; b.how = 'roll'; b.came = 0; b.still = 0; p.lands++; say('shoo', { id: p.id, x: b.x - x / d * RP, y: b.y - y / d * RP, q }); }
  function keepOut(p) { const b = kick(p); if (!b) return; const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01, q = RP + R * .85; if (d >= q) return; const [px, py] = apart(p, x, y, d, q); if (W.solid(px, py, now())) { p.x = px; p.y = py; } }

  /* ---------- the whale ---------- */
  // Its shadow goes by underneath, and then it blows, right through the floor. Every third time it's the tail, and everything tips that way.
  const blows = []; if (guest === 'whale') for (let t = 6.5, i = 0; t < 100; t += 7.6, i++) { const a = r() * TAU, from = r() * TAU; let x = 0, y = 0; for (let j = 0; j < 40; j++) { const b = r() * TAU, d = Math.sqrt(r()) * .72; x = Math.cos(b) * d * W.wideAt(t); y = Math.sin(b) * d * W.deepAt(t); if (W.solid(x, y, t + .5) && W.high(x, y, t) < 1) break; } blows.push({ t, tail: i % 3 === 2, x, y, a: Math.round(a / (TAU / 4)) * TAU / 4, from }); }
  // Whoever is out can move the spot before it blows. The leader says where it is now, as a thing of its own.
  const spotOf = (b) => { const o = b && !b.tail && things.find((q) => q.k === 'aim' && q.i === blows.indexOf(b)); return o ? Object.assign({}, b, { x: o.x, y: o.y }) : b; };
  const blowAt = (t) => spotOf(blows.find((b) => t > b.t - 3.2 && t < b.t + 2.6)) || null;
  // What somebody who's out has to say about the guest: their stick pushes the panda, or moves the spot where the whale is about to blow. The computer aims at whoever is closest.
  const steered = () => { const t = now(); if (bear) return ['roll', 'sleep'].includes(bear.how) && !bear.came ? bear : null; const b = blowAt(t); return b && !b.tail && t > b.t - 3 && t < b.t - .45 ? b : null; };
  function steer(p, dt) {
    const o = on && now() > 0 && steered(); if (!o) return; let a = p.in.a, m = p.in.m; if (p.bot) { const q = P.filter((k) => up(k) && k.team !== p.team).sort((x, y) => far(x, o) - far(y, o))[0]; if (!q) return; a = Math.atan2(q.y - o.y, q.x - o.x); m = far(q, o) > 3 ? .5 : 0; } if (m < .12) return;
    if (o === bear) { const v = Math.hypot(o.vx, o.vy); if (o.kicked > now() && o.by !== p.id) return; o.vx += Math.cos(a) * m * 95 * dt; o.vy += Math.sin(a) * m * 95 * dt; const w = Math.hypot(o.vx, o.vy); if (w > Math.max(34, v)) { o.vx *= Math.max(34, v) / w; o.vy *= Math.max(34, v) / w; } o.how = 'roll'; o.by = p.id; o.still = 0; o.led = now() + .4; return; }
    const i = blows.findIndex((b) => b.t === o.t); let q = things.find((k) => k.k === 'aim'); if (!q) things.push(q = { k: 'aim', i: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0 }); if (q.i !== i) { q.i = i; q.x = o.x; q.y = o.y; } const x = q.x + Math.cos(a) * m * 30 * dt, y = q.y + Math.sin(a) * m * 30 * dt; if (W.solid(x, y, now()) && W.high(x, y, now()) < 1) { q.x = x; q.y = y; }
  }
  const leanAt = (t) => { const b = blowAt(t); if (!b || !b.tail || t < b.t) return [0, 0]; const u = t - b.t, k = clamp(u / .18, 0, 1) * clamp((2.5 - u) / .9, 0, 1) * 1.15; return [Math.cos(b.a) * k, Math.sin(b.a) * k]; };
  function blast(t0, t) { const b = blowAt(t); if (!b || t < b.t) return; const first = t0 < b.t; if (b.tail) { if (first) P.forEach((p) => { if (up(p) && p.z < 2) { p.vz = 15; p.air = true; p.z = Math.max(p.z, .01); } }); return; } if (t > b.t + .95) return; P.forEach((p) => { if (!up(p) || p.z > 5 || p.fly || p.lv > 1) return; const x = p.x - b.x, y = p.y - b.y, d = Math.hypot(x, y) || .01; if (d > SPOUT) return; p.kx = x / d * 9; p.ky = y / d * 9; p.daze = 0; leap(p, 64, 1); }); if (bear) return; }

  /* ---------- the shark ---------- */
  // Its fin goes round the edge. It turns toward the next piece it wants, and takes it. Whoever hangs where it passes is gone.
  const stops = []; if (guest === 'shark') { let a = r() * TAU, t = 0; stops.push({ t, a }); const L = W.pieces.filter((p) => Math.hypot(p.x, p.y) > W.R * .5 && p.at < 1e3).sort((p, q) => p.at - q.at); let last = 0; const add = (to, at, i) => { const base = turnTo(a, to); let best = base, s = 1e9; for (const m of [-2, -1, 0, 1, 2]) { const g = base + m * TAU, c = Math.abs(Math.abs(g) / (at - t) - .82) + (Math.abs(g) / (at - t) > 1.5 ? 5 : 0); if (c < s) { s = c; best = g; } } a += best; t = at; stops.push({ t, a, i }); }; L.forEach((p) => { if (p.at - last < 6.5) return; last = p.at; add(Math.atan2(p.y, p.x) + W.spinAt(p.at), p.at, p.i); }); for (let i = 0; i < 24 && t < 110; i++) add(a + (r() < .5 ? 2.4 : -2.4) * 1, t + 5.5); }
  const rimAt = (a, t) => { let s = 0; const N = [-.22, 0, .22]; N.forEach((o) => { const c = Math.cos(a + o), q = Math.sin(a + o); let d = W.R + 1; while (d > 9 && !W.solid(c * d, q * d, t)) d -= 1.5; s += d; }); return s / N.length; };
  function sharkAt(t) { if (!stops.length) return null; let i = 0; while (i < stops.length - 1 && stops[i + 1].t <= t) i++; const A = stops[i], B = stops[i + 1] || A, u = B === A ? 0 : clamp((t - A.t) / (B.t - A.t), 0, 1), a = A.a + (B.a - A.a) * u, d = (rimAt(a, t) + rimAt(a, t - .35) + rimAt(a, t - .7)) / 3 + 4.6, way = Math.sign(B.a - A.a) || 1; return { a, x: Math.cos(a) * d, y: Math.sin(a) * d, way, hungry: B.i !== undefined && B.t - t < 1.6 ? 1 : 0, i: B.i }; }
  function bites() { const t = now(), f = sharkAt(t); if (!f || t < 2) return; P.forEach((p) => { if (p.how !== 'h' || (p.hang.age || 0) < .7 || far(p, f) > 7.2) return; say('chomp', { id: p.id, x: p.x, y: p.y }); let_go(p, 6); p.z = -9; p.vz = -20; }); }

  /* ---------- Tita ---------- */
  const shots = []; if (guest === 'tita') for (let t = 7; t < 110; t += 8.5) shots.push(t + r() * 1.5);
  const HELD = 1.1, titaAt = (t) => { if (!shots.length) return null; const s = shots.find((x) => t < x + 1.3); return { to: s === undefined ? 99 : s - t, side: shots.indexOf(s) % 2 ? 1 : -1 }; };
  // Whoever moves is in the picture for good: frozen, posing. Whoever stood still can go right away.
  function flash() { P.forEach((p) => { if (!up(p) || p.safe > 0) return; const moves = p.in.m > .15 || p.dash || Math.hypot(p.vx, p.vy) > 7 || Math.hypot(p.kx, p.ky) > 9; if (!moves) return; p.daze = Math.max(p.daze, HELD); p.posed = HELD; p.dash = null; p.held = false; p.load = 0; p.vx = p.vy = p.kx = p.ky = 0; say('pose', { id: p.id, x: p.x, y: p.y }); }); }

  /* ---------- by the clock: every phone knows ---------- */
  function world(t0, t1) {
    const L = [], hit = (x) => x > t0 && x <= t1; if (!on) return L; blows.map(spotOf).forEach((b) => { if (hit(b.t - 2.4)) L.push({ k: 'song', x: b.x, y: b.y }); if (hit(b.t)) L.push(b.tail ? { k: 'tail', x: Math.cos(b.a) * W.R, y: Math.sin(b.a) * W.R, a: b.a } : { k: 'spout', x: b.x, y: b.y }); }); stops.forEach((s) => { if (s.i !== undefined && hit(s.t)) L.push({ k: 'bite', i: s.i, x: Math.cos(s.a) * W.R * .8, y: Math.sin(s.a) * W.R * .8 }); }); shots.forEach((s) => { if (hit(s - 1.5)) L.push({ k: 'smile' }); if (hit(s)) L.push({ k: 'flash' }); }); return L;
  }

  /* ---------- one step, on the device that leads ---------- */
  let given = 0;
  function step(dt) {
    const t = now(); if (!on || t <= 0) return; if (gift && !given) { given = 1; P.forEach((p) => { if (p.team !== gift.team || !up(p)) return; give(p, gift.k); say('grab', { id: p.id, x: p.x, y: p.y, q: codeOf(gift.k) }); }); } P.forEach((p) => { p.wait = Math.max(0, (p.wait || 0) - dt); p.posed = Math.max(0, (p.posed || 0) - dt); if (p.how === 'o' && p.item) p.item = ''; if (p.how === 'h') p.hang.age = (p.hang.age || 0) + dt; });
    hops(); lying(dt); rolls(dt); if (blows.length) blast(t - dt, t); if (stops.length) bites(); if (shots.some((s) => s > t - dt && s <= t)) flash();
  }

  /* ---------- the computer ---------- */
  // Where it's not a good idea to be, for bad() in shove-sim.js.
  function bad(x, y) { const t = now(); let s = 0; const b = blowAt(t); if (b && !b.tail && t > b.t - 1.6 && t < b.t + 1 && Math.hypot(x - b.x, y - b.y) < SPOUT + 2) s += 2.6; if (bear && bear.how !== 'away' && bear.how !== 'fall') { const v = Math.hypot(bear.vx, bear.vy), u = v > 8 ? .35 : 0; if (Math.hypot(x - bear.x - bear.vx * u, y - bear.y - bear.vy * u) < RP + 5) s += v > 8 ? 3 : 1; } things.forEach((o) => { if (o.k === 'peel' && Math.hypot(x - o.x, y - o.y) < 4.5) s += 1.2; }); return s; }
  function bot(p, { go, fire, foes, still, S: B }) {
    if (!on) return false; const t = now(), M = p.mind; if (shots.length) { const s = shots.find((x) => x > t && x - t < .5); if (s) { if (M.shot !== s) { M.shot = s; M.good = Math.random() < clamp(1.15 - B.slow * .45, .15, .85); } if (M.good) { p.in.m = 0; return true; } } }
    // Two levels: up is where it lasts longer, so some of them go for a trampoline. In the air they steer for the top, and once they're up they stay there while there's somebody to shove or it holds.
    const top = (W.tiers || []).filter((o) => o.at > t + 2.5); if (top.length && tramps.length) { const to = top.reduce((a, o) => (Math.hypot(o.x - p.x, o.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? o : a)); if (p.fly) { p.in.a = Math.atan2(to.y - p.y, to.x - p.x); p.in.m = 1; return true; } if (!p.lv) { if (M.climb === undefined || t > M.till2) { M.till2 = t + 5; M.climb = Math.random() < .3 + B.brave * .5; } if (M.climb) { const o = tramps.filter((q) => W.solid(q.x, q.y, t + 1)).sort((a, c) => far(a, p) - far(c, p))[0]; if (o && far(o, p) < 40) { go(o.x, o.y); return true; } } } else if (!foes.some((q) => q.lv) && !active(p.item)) { if (Math.hypot(p.x - to.x, p.y - to.y) > 5) go(to.x, to.y, .6); else still(); return true; } }
    // The seesaw: a jump that lands on one end sends whoever is on the other flying.
    if (W.P.saw && tramps.length) { if (p.fly) { p.in.a = p.x > 0 ? 0 : Math.PI; p.in.m = Math.abs(p.x) < W.R * .6 ? 1 : 0; return true; } if (t > (M.till2 || 0)) { M.till2 = t + 4; M.climb = Math.random() < .2 + B.brave * .6; } const o = tramps.find((q) => q.x * p.x > 0 && W.solid(q.x, q.y, t + 1)); if (M.climb && o && foes.some((q) => q.x * p.x < 0 && Math.abs(q.x) > W.R * .22)) { go(o.x, o.y); return true; } }
    if (active(p.item) && !(p.wait > 0) && Math.random() < B.brave + .1) {
      if (p.item === 'yoyo') { const L = foes.filter((q) => far(p, q) < PULL - 2 && far(p, q) > 8).map((q) => { const d = far(p, q), ux = (p.x - q.x) / d, uy = (p.y - q.y) / d; return [q, brink(q, ux, uy, d + 14) ? 0 : 1]; }).sort((a, b) => a[1] - b[1]); if (L.length && (L[0][1] === 0 || Math.random() < .15)) { fire(L[0][0], .06); return true; } }
      if (p.item === 'walis' && ring(p).length >= (Math.random() < .5 ? 1 : 2)) { fire(ring(p)[0], .06); return true; } if (p.item === 'slip') { const L = foes.filter((q) => far(p, q) > 10); if (L.length && Math.random() < .5) { fire(L[Math.floor(Math.random() * L.length)], .06); return true; } } if (p.item === 'peel' && foes.some((q) => far(p, q) < 17) && Math.random() < .5) { p.in.taps = (p.in.taps + 1) % 256; return true; }
    }
    if (bear && bear.how === 'sleep' && p.daze <= 0 && far(p, bear) < RP + 9 && Math.random() < B.brave * .5) { const u = [(bear.x - p.x), (bear.y - p.y)], l = Math.hypot(...u) || 1; if (foes.some((q) => { const x = q.x - bear.x, y = q.y - bear.y, d = Math.hypot(x, y) || 1; return d < 30 && (x * u[0] + y * u[1]) / d / l > .85; })) { fire(bear, .08); return true; } }
    if (!p.item && items.length && Math.random() < .55) { let b = null, d = 24; things.forEach((o) => { if (o.k !== 'item' || o.z > 12) return; const v = far(o, p); if (v < d) { d = v; b = o; } }); if (b) { go(b.x, b.y); return true; } } return false;
  }

  // For a round that's paused while the page reloads.
  const save = () => ({ things: things.map((o) => Object.assign({}, o)), next, seq, turn, given });
  function load(v) { if (!v) return; things.length = 0; things.push(...v.things); next = v.next; seq = v.seq; turn = v.turn || 0; given = v.given || 0; if (bear) bear = things.find((o) => o.k === 'panda') || bear; }
  // On a phone that only watches: what the leader said.
  function show(L) { const now0 = L.map((o) => Object.assign({ vz: 0 }, o, o.k === 'panda' ? { rb: RP } : {})); things.length = 0; things.push(...now0); if (guest === 'panda') bear = things.find((o) => o.k === 'panda') || Object.assign(bear || {}, { how: 'away' }); }
  return { on, items, guest, tramps, things, step, steer, steered, world, prey, use, active, clang, float, kick, boot, keepOut, bad, bot, blowAt, leanAt, sharkAt, titaAt, save, load, show, padAt, RP, SPOUT, tips: blows.length > 0, get bear() { return bear; } };
}
