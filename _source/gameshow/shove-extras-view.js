// How version 4 of Brink looks while it's played: the things on the floor, trampolines, the panda, the whale, the shark, Tita, the upper level and the boxes. It only reads the fight, like shove-view.js, which calls this and passes in its tools as V.
// The drawings themselves are in shove-extras-art.js.
import { TEAMS } from './shove-rules.js';
import { DRAW, panda, tita, canopy } from './shove-extras-art.js';
import { makeMissionView } from './shove-missions-view.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CREAM = '#FFF6E9', GOLD = '#FFD43B', RED = '#FF3B4E', INK = '#22102B', WET = '#8FD8FF';

export function makeExtrasView(V, { sim, look: L, me, calm }) {
  const { c, X, Y, K, H, ball, puff, burst, state } = V, W = sim.W, E = sim.ex, now = () => Math.max(0, sim.t), acts = []; let flash = 0, roll = 0, last = null;
  // One of the drawings, z times as big as a floor unit, standing on (x, y).
  const put = (k, x, y, z, a = 0, c2) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); DRAW[k](c, c2); c.restore(); };
  const ring = (x, y, r, w, col, z = 0) => { c.beginPath(); c.ellipse(X(x), Y(y, z), r * V.s, r * K * V.s, 0, 0, TAU); c.lineWidth = w * V.s; c.strokeStyle = col; c.stroke(); }, spot = (x, y, r, col, z = 0) => { c.beginPath(); c.ellipse(X(x), Y(y, z), r * V.s, r * K * V.s, 0, 0, TAU); c.fillStyle = col; c.fill(); };

  const Mi = sim.goal.mission ? makeMissionView(V, { sim, calm, put, ring, spot, shark, bite: (e) => acts.push({ k: 'jaws', x: e.x, y: e.y, age: 0, life: .85, z: 2.6 }) }) : null; let step = 0; // this round's mission

  /* ---------- the upper level ---------- */
  const walls = W.tiers.map((p) => { const n = p.poly.length; let a = 0; p.poly.forEach((u, i) => { const v = p.poly[(i + 1) % n]; a += u[0] * v[1] - v[0] * u[1]; }); const d = a > 0 ? 1 : -1; return p.poly.map((u, i) => { const v = p.poly[(i + 1) % n], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return { a: u, b: v, x: (v[1] - u[1]) / l * d, y: -(v[0] - u[0]) / l * d }; }).filter((e) => e.y > .02 || Math.abs(e.x) > .5); });
  let art = null; const upper = () => { if (art || !L.tier) return art; const q = Math.min(13, 560 / W.R), n = Math.ceil((W.R + 1.5) * 2 * q), e = document.createElement('canvas'); e.width = e.height = n; const g = e.getContext('2d'); g.translate(n / 2, n / 2); g.scale(q, q); L.tier(g, W, Math.random); return (art = { e, r: n / 2 / q }); };
  const trace = (p) => { p.poly.forEach((u, i) => (i ? c.lineTo(...u) : c.moveTo(...u))); c.closePath(); };
  // Is it hidden behind the upper level?
  const hid = (o) => W.tiers.length > 0 && !(o.lv > 1) && W.high(o.x, o.y, now()) < 1 && [2, 5, 8, 11].some((d) => W.high(o.x, o.y + d, now()) > 1);
  function deck() {
    if (!W.tiers.length) return; const t = now(), A = upper(), C = L.wall || L.side; W.tiers.forEach((p) => { if (t < p.at) { c.save(); V.flat(0); c.translate(0, 2.6); c.beginPath(); trace(p); c.fillStyle = 'rgba(20,8,30,.2)'; c.fill(); c.restore(); V.plain(); } });
    const S = W.tiers.map((p, i) => [p, walls[i]]).sort((a, b) => a[0].y - b[0].y); S.forEach(([p, E0]) => {
      const u = t - p.at, soon = u > -sim.T.warnSeconds && u < 0 && sim.t > 0, z = u > 0 ? p.h - 52 * u * u : p.h - (soon ? .3 : 0); if (z <= 0) return; const j = soon && !calm ? .3 : 0, ox = Math.sin(V.time * 61 + p.i) * j, oy = Math.cos(V.time * 53) * j;
      E0.forEach((e) => { const mx = (e.a[0] + e.b[0]) / 2 + e.x * .8, my = (e.a[1] + e.b[1]) / 2 + e.y * .8; if (u <= 0 && W.high(mx, my, t) > 1) return; if (e.y <= .02) return; const x0 = X(e.a[0] + ox), x1 = X(e.b[0] + ox), y0 = Y(e.a[1] + oy, z), y1 = Y(e.b[1] + oy, z), d = Math.min(p.h, z) * V.s * H, g = c.createLinearGradient(0, Math.min(y0, y1), 0, Math.max(y0, y1) + d); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1, y1 + d); c.lineTo(x0, y0 + d); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = g; c.lineWidth = .8; c.stroke(); if (e.x > .1) { c.fillStyle = `rgba(20,8,30,${e.x * .16})`; c.fill(); } });
      c.save(); V.flat(z); c.translate(ox, oy); c.beginPath(); trace(p); c.save(); c.clip(); if (A) c.drawImage(A.e, -A.r, -A.r, A.r * 2, A.r * 2); if (soon) { c.fillStyle = Math.sin(t * 24) > 0 ? 'rgba(255,90,60,.45)' : 'rgba(255,255,255,.3)'; c.fill(); } c.restore(); c.lineWidth = .5; c.strokeStyle = soon ? '#fff' : 'rgba(255,255,255,.65)'; c.stroke(); c.restore(); V.plain(); if (soon && Math.random() < .2) V.crumb(p.x, p.y, 1, 6);
    });
  }

  /* ---------- on the floor ---------- */
  function tramps(t) {
    E.tramps.forEach((o) => { if (!W.solid(o.x, o.y, t)) return; const v = o.v = Math.max(0, (o.v || 0) - .05), r = 5; spot(o.x, o.y + .6, r + 1, 'rgba(20,8,30,.25)'); spot(o.x, o.y, r + .9, CREAM); spot(o.x, o.y, r + .4, '#D9306D'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.moveTo(X(o.x + Math.cos(a) * r), Y(o.y + Math.sin(a) * r)); c.lineTo(X(o.x + Math.cos(a) * r * .82), Y(o.y + Math.sin(a) * r * .82)); c.lineWidth = V.s * .3; c.strokeStyle = CREAM; c.stroke(); } spot(o.x, o.y, r * .84, '#2747B8', -v * 2); spot(o.x, o.y, r * .55, '#5C7FF0', -v * 2);
      const b = calm ? 0 : Math.abs(Math.sin(V.time * 4)) * 1.6, x = X(o.x), y = Y(o.y, 1.2 + b), s = V.s; c.lineCap = c.lineJoin = 'round'; [[1.5, CREAM], [.85, GOLD]].forEach(([w, col]) => { c.lineWidth = s * w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - s * 1.5, y); c.lineTo(x, y - s * 1.5); c.lineTo(x + s * 1.5, y); c.stroke(); }); });
  }
  function whaleUnder(t) {
    const b = E.blowAt(t); if (!b || sim.t <= 0) return; const u = b.t - t;
    // The shadow: it comes in from the side and stops where it's going to blow.
    if (!b.tail && u > 0) { const k = clamp((3.2 - u) / 1.5, 0, 1), e = k * k * (3 - 2 * k), x0 = Math.cos(b.from) * (W.R + 14), y0 = Math.sin(b.from) * (W.R + 14), x = x0 + (b.x - x0) * e, y = y0 + (b.y - y0) * e, a = Math.atan2(b.y - y0, b.x - x0), S = 7.4; if (W.solid(x, y, t)) { c.save(); V.flat(0); c.translate(x, y); c.rotate(a); c.fillStyle = `rgba(24,44,120,${.2 + .24 * k})`; c.beginPath(); c.ellipse(0, 0, S * 1.25, S * .75, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-S, 0); c.quadraticCurveTo(-S * 1.5, 0, -S * 2, -S * .7); c.quadraticCurveTo(-S * 1.6, 0, -S * 2, S * .7); c.quadraticCurveTo(-S * 1.5, 0, -S, 0); c.fill(); [-1, 1].forEach((q) => { c.beginPath(); c.ellipse(S * .1, q * S * .85, S * .5, S * .2, q * .6, 0, TAU); c.fill(); }); c.restore(); V.plain(); }
      if (u < 1.7) { const on = Math.sin(V.time * (u < .7 ? 34 : 18)) > 0, r = E.SPOUT * (1 + (u / 1.7) * .25); spot(b.x, b.y, E.SPOUT, `rgba(143,216,255,${.35 + .25 * (1.7 - u)})`); ring(b.x, b.y, r, 1.5, '#fff'); ring(b.x, b.y, r, .8, on ? '#2E7CF6' : WET); for (let i = 0; i < 6; i++) { const f = (V.time * 1.7 + i * .17) % 1, a = i * 2.4; ball(X(b.x + Math.cos(a) * 5 * (i % 3) / 2), Y(b.y + Math.sin(a) * 4, f * 5), V.s * (.5 + (i % 3) * .3) * (1 - f * .6), 'rgba(255,255,255,.85)'); } } }
    if (b.tail && u < 1.8 && u > 0) { const x = Math.cos(b.a) * W.wideAt(t) * .72, y = Math.sin(b.a) * W.deepAt(t) * .72, g = Math.atan2(Math.sin(b.a) * K, Math.cos(b.a)), z = 1 + .2 * Math.sin(V.time * 18); [-1, 0, 1].forEach((i) => { c.save(); c.translate(X(x - Math.sin(b.a) * i * 12), Y(y + Math.cos(b.a) * i * 12, 1)); c.rotate(g); const s = V.s * 2.6 * z; c.beginPath(); c.moveTo(s * 1.4, 0); c.lineTo(-s * .4, -s * 1.2); c.lineTo(-s * .4, s * 1.2); c.closePath(); c.lineJoin = 'round'; c.lineWidth = s * .5; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#2E7CF6'; c.fill(); c.restore(); }); }
  }
  function floor(dt = 0) { const t = now(); step = dt; if (Mi) Mi.floor(dt); tramps(t); whaleUnder(t); E.things.forEach((o) => { if (o.k === 'panda') { if (o.how === 'roll' || o.how === 'sleep') { if (W.solid(o.x, o.y, t)) spot(o.x, o.y + .8, E.RP * 1.05, 'rgba(20,8,30,.28)'); } return; } if (hid(o) || !W.solid(o.x, o.y, t)) return; const z = W.high(o.x, o.y, t), k = 1 / (1 + Math.max(0, o.z) * .05); if (o.k === 'item') { spot(o.x, o.y, (3.7 + Math.sin(V.time * 5 + o.i) * .35) * k, 'rgba(255,255,255,.55)', z); ring(o.x, o.y, (3.7 + Math.sin(V.time * 5 + o.i) * .35) * k, .5, GOLD, z); } else spot(o.x, o.y + .3, 2.3, 'rgba(20,8,30,.25)', z); }); }

  /* ---------- what stands up ---------- */
  function bear(o, dt) {
    const s = V.s, r = E.RP * s, v = Math.hypot(o.vx, o.vy); if (last !== null && !calm) roll += (o.vx >= 0 ? 1 : -1) * v / E.RP * dt; last = o; const x = X(o.x), y = Y(o.y, o.z + (V.gz ? V.gz(o.x, o.y) : 0)) - r * .62, wake = o.how === 'sleep' && o.still > 7.4 && !calm ? Math.sin(V.time * 40) * s * .5 : 0; if (o.how === 'roll' && v > 14 && Math.random() < .5) puff(o.x - o.vx / v * 5, o.y - o.vy / v * 5, 1); c.save(); c.translate(x + wake, y); panda(c, r * .95, o.how === 'sleep' ? 'sleep' : 'roll', roll, V.time); c.restore();
    if (o.how === 'sleep') for (let i = 0; i < 3; i++) { const f = (V.time * .45 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(Math.PI * f); c.font = `900 ${s * (1.8 + f * 2)}px "Google Sans Flex",system-ui,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = s * .8; c.strokeStyle = CREAM; const zx = x + r * .7 + f * s * 4, zy = y - r * .7 - f * s * 7; c.strokeText('Z', zx, zy); c.fillStyle = '#3F45B0'; c.fillText('Z', zx, zy); c.restore(); }
  }
  function item(o) { const s = V.s, z = W.high(o.x, o.y, now()); if (o.k === 'peel') return put('peel', X(o.x), Y(o.y, o.z + z) - s * .8, s * .78, .15); const b = o.z > 0 ? 0 : calm ? 0 : Math.abs(Math.sin(V.time * 3 + o.i)) * 1.1; put(o.c, X(o.x), Y(o.y, o.z + z + 3 + b), s * .95, Math.sin(V.time * 2 + o.i) * .12); }
  function spout(b, t) {
    const u = t - b.t, s = V.s; if (u < 0 || u > 1.15) return; const k = clamp(u / .12, 0, 1) * clamp((1.15 - u) / .3, 0, 1), h = 30 * k, r = E.SPOUT * .62, x = X(b.x), y = Y(b.y); c.save(); const g = c.createLinearGradient(x - r * s, 0, x + r * s, 0); g.addColorStop(0, '#5BB8F5'); g.addColorStop(.35, '#E9FAFF'); g.addColorStop(1, '#4A9BEA'); const top = Y(b.y, h); c.globalAlpha = .88; c.beginPath(); c.moveTo(x - r * s, y); c.quadraticCurveTo(x - r * s * .55, (y + top) / 2, x - r * s * .8, top); c.lineTo(x + r * s * .8, top); c.quadraticCurveTo(x + r * s * .55, (y + top) / 2, x + r * s, y); c.ellipse(x, y, r * s, r * s * K, 0, 0, Math.PI); c.fillStyle = g; c.fill(); [-1, -.4, .3, 1].forEach((q, i) => { const a = Math.sin(V.time * 14 + i) * s; ball(x + q * r * s * .9, top - Math.abs(1 - Math.abs(q)) * s * 3 + a, s * (3.1 - Math.abs(q)), '#E9FAFF'); }); c.restore(); if (Math.random() < .8) burst(b.x, b.y, h * .8 + 2, 2, [WET, '#fff', '#5BB8F5'], 24);
  }
  // Its head comes up next to the map first, so everybody knows who it is. Every third time it's cross, and shows its tail.
  function whale(front) {
    const t = now(), b = E.blowAt(t); if (!b || sim.t <= 0) return; const u = b.t - t, s = V.s; if (!b.tail && !front) { const k = clamp((3.2 - u) / .35, 0, 1) * clamp((u - 1.75) / .4, 0, 1); if (k > 0) { const x = Math.cos(b.from) * (W.wideAt(t) + 8), y = Math.sin(b.from) * (W.deepAt(t) + 6); c.save(); c.translate(X(x), Y(y, -9 + 12 * k)); c.scale(x > 0 ? 1 : -1, 1); put('whale', 0, 0, s * 2.1); c.restore(); } return; }
    if (b.tail && Math.sin(b.a) > .3 === !!front) { const x = Math.cos(b.a) * (W.wideAt(t) + 9), y = Math.sin(b.a) * (W.deepAt(t) + 7), rise = clamp((2.4 - u) / .7, 0, 1), slap = u < .16 ? clamp((.16 - u) / .16, 0, 1) : 0, off = clamp((-u - 1.6) / .8, 0, 1), z = -26 + 26 * rise - off * 34; c.save(); c.translate(X(x), Y(y, z)); const f = x >= 0 ? -1 : 1; c.translate(0, s * slap * 7); c.rotate(f * slap * .42 + (calm ? 0 : Math.sin(V.time * 5) * .06)); const q = s * 2.6; c.beginPath(); c.moveTo(-q * 2.2, q * 16); c.quadraticCurveTo(-q * .9, q * .5, -q * .55, -q * 3.4); c.quadraticCurveTo(-q * 1.6, -q * 5.6, -q * 4.2, -q * 5.4); c.quadraticCurveTo(-q * 2.6, -q * 7.8, 0, -q * 5.7); c.quadraticCurveTo(q * 2.6, -q * 7.8, q * 4.2, -q * 5.4); c.quadraticCurveTo(q * 1.6, -q * 5.6, q * .55, -q * 3.4); c.quadraticCurveTo(q * .9, q * .5, q * 2.2, q * 16); c.closePath(); c.lineJoin = 'round'; c.lineWidth = s * 1.4; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = '#4A7DE8'; c.fill(); c.beginPath(); c.moveTo(0, -q * 5.4); c.lineTo(0, q * 15); c.lineWidth = q * .22; c.strokeStyle = '#2F5CC4'; c.stroke(); c.restore(); }
  }
  function shark(f, t) {
    const s = V.s, y0 = Y(f.y, -1.4), x = X(f.x), way = f.way * (Math.sin(f.a) > 0 ? -1 : 1), z = 1.5 * s * (f.hungry ? 1.35 + .12 * Math.sin(V.time * 22) : 1); for (let i = 2; i > 0; i--) { const p = t !== undefined && E.sharkAt(Math.max(0, t - i * .16)); if (p) { c.beginPath(); c.ellipse(X(p.x), Y(p.y, -1.4), s * (4 - i), s * (4 - i) * .42, 0, 0, TAU); c.lineWidth = s * .5; c.strokeStyle = `rgba(200,240,255,${.55 - i * .16})`; c.stroke(); } }
    c.beginPath(); c.ellipse(x, y0, s * 5.4, s * 2.1, 0, 0, TAU); c.fillStyle = 'rgba(143,216,255,.6)'; c.fill(); c.lineWidth = s * .5; c.strokeStyle = '#fff'; c.stroke(); c.save(); c.translate(x, y0 - z * 2.6 + Math.sin(V.time * 6) * s * .3); c.scale(way < 0 ? -1 : 1, 1); c.rotate(f.hungry ? -.12 : .08); c.scale(z, z); DRAW.shark(c); c.restore();
    if (f.hungry) { const m = y0 - z * 7.6; c.save(); c.translate(x, m); c.font = `900 ${s * 4.6}px "Google Sans Flex",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = s * 1.4; c.strokeStyle = '#fff'; c.strokeText('!', 0, 0); c.fillStyle = RED; c.fillText('!', 0, 0); c.restore(); }
  }
  // The whole head, teeth first.
  function jaws(a) { const k = Math.sin(Math.PI * clamp(a.age / a.life, 0, 1)), s = V.s * a.z, x = X(a.x), y = Y(a.y, -10 + 16 * k), open = a.age < a.life * .42 ? 1 : .15; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; const body = () => { c.beginPath(); c.moveTo(-3.3, 5); c.quadraticCurveTo(-3.6, -1, 0, -4.4); c.quadraticCurveTo(3.6, -1, 3.3, 5); c.closePath(); }; body(); c.lineWidth = .9; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = '#7B8FAE'; c.fill(); c.beginPath(); c.ellipse(0, 1.6, 2.35, .5 + 2.3 * open, 0, 0, TAU); c.fillStyle = '#8E1F3D'; c.fill(); c.save(); c.clip(); c.fillStyle = '#FF7DA0'; c.beginPath(); c.ellipse(0, 3.6 * open + .6, 1.4, 1, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (let i = -3; i < 4; i++) { const u = i * .72, h = (.5 + 2.3 * open); c.beginPath(); c.moveTo(u - .4, 1.6 - h); c.lineTo(u, 1.6 - h + 1.25); c.lineTo(u + .4, 1.6 - h); c.fill(); c.beginPath(); c.moveTo(u - .4, 1.6 + h); c.lineTo(u, 1.6 + h - 1.1); c.lineTo(u + .4, 1.6 + h); c.fill(); } c.restore(); [-1, 1].forEach((q) => { ball(q * 1.7, -1.7, .55, '#fff'); ball(q * 1.6, -1.6, .3, INK); }); c.restore(); }

  /* ---------- in somebody's hands ---------- */
  // x, y = the middle of the head, rh = half as wide as it is, v = the toy.
  function held(p, x, y, rh, s, lean) {
    const k = p.item; if (p.how === 'o' || p.how === 'f') return; if (k === 'pot') { c.save(); c.translate(x, y - rh * .72); c.rotate(lean * .8); c.scale(s * .98, -s * .8); DRAW.pot(c); c.restore(); return; } if (k === 'payong' || p.glide || (p.fly && p.vz < -10 && p.safe > .1 && p.z > 6)) { c.save(); c.translate(x + rh * .55, y - rh * .9); c.rotate(.16 + lean * .5); const o = p.glide || (p.fly && p.z > 6) ? 1.45 : .92; c.scale(s * o, s * o); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 5); c.lineCap = 'round'; c.lineWidth = .9; c.strokeStyle = CREAM; c.stroke(); c.lineWidth = .45; c.strokeStyle = INK; c.stroke(); canopy(c, 3.9); c.restore(); return; }
    if (!k || k === 'box') return; const a = Math.cos(p.dir) >= 0 ? 1 : -1, busy = acts.find((q) => q.id === p.id && q.k === 'sweep'); if (busy) return; put(k, x + a * rh * 1.35, y + rh * 1.0, s * .82, k === 'walis' ? a * .2 : 0, TEAMS[p.team].c); if (p.uses > 1) for (let i = 0; i < p.uses; i++) { ball(x + a * rh * 1.35 + (i - (p.uses - 1) / 2) * s * 1.3, y + rh * 1.0 + s * 4.3, s * .55, CREAM); ball(x + a * rh * 1.35 + (i - (p.uses - 1) / 2) * s * 1.3, y + rh * 1.0 + s * 4.3, s * .36, GOLD); }
  }
  // A present, over their head.
  const gift = (o, x, y, z, a = 0) => put(`gift${Math.round((o.n || 0) * 10) % 6}`, x, y, z, a);
  // Behind somebody who's posing: they're in the picture for good.
  function photo(x, y, w, h) { const s = V.s; c.save(); c.translate(x, y); c.rotate(-.05); c.fillStyle = 'rgba(20,8,30,.25)'; c.fillRect(-w / 2 - s * .7, -h - s * 1.6, w + s * 2, h + s * 5); c.fillStyle = '#fff'; c.fillRect(-w / 2 - s * 1.2, -h - s * 2, w + s * 2.4, h + s * 5); c.fillStyle = '#A3A9F8'; c.fillRect(-w / 2, -h - s * .8, w, h + s * .8); c.restore(); }

  /* ---------- the boxes ---------- */
  function crate(b, k) {
    const s = V.s, T = TEAMS[k], n = sim.goal.score[k], m = sim.goal.C.first, w0 = b.r * .92, x0 = X(b.x - w0), x1 = X(b.x + w0), yb = Y(b.y + w0 * .72), yt = Y(b.y - w0 * .72), h = 7 * s, hop = Math.max(0, (b.hop || 0)); b.hop = Math.max(0, hop - .06); const up = calm ? 0 : Math.sin(hop * Math.PI) * s * 1.6, top = yb - h - up, back = yt - h - up; c.lineJoin = 'round';
    const outer = () => { c.beginPath(); c.moveTo(x0, yb); c.lineTo(x0, top); c.lineTo(x0 + s * .5, back); c.lineTo(x1 - s * .5, back); c.lineTo(x1, top); c.lineTo(x1, yb); c.closePath(); }; outer(); c.lineWidth = s * 1.5; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = '#8A5A2B'; c.fill();
    // What's in it already looks over the edge.
    for (let i = 0; i < Math.min(5, n); i++) put(`gift${(i * 2 + k) % 6}`, x0 + (x1 - x0) * (.18 + .16 * i), (top + back) / 2 - s * (1 + (i % 2) * .8), s * .72, (i - 2) * .16); [[x0, -1], [x1, 1]].forEach(([x, q]) => { c.beginPath(); c.moveTo(x, top); c.lineTo(x - q * s * .5, back); c.lineTo(x + q * s * 2.6, back - s * .6); c.lineTo(x + q * s * 3.1, top - s * .4); c.closePath(); c.lineWidth = s * .8; c.strokeStyle = CREAM; c.stroke(); c.fillStyle = '#E3BC85'; c.fill(); });
    c.fillStyle = '#C9985C'; c.fillRect(x0, top, x1 - x0, yb - top); c.fillStyle = T.c; c.fillRect(x0, top + h * .2, x1 - x0, h * .6); c.fillStyle = CREAM; c.fillRect(x0, top + h * .16, x1 - x0, s * .34); c.fillRect(x0, top + h * .8, x1 - x0, s * .34); c.font = `900 ${h * .48}px "Google Sans Flex",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(`${n}/${m}`, (x0 + x1) / 2, top + h * .52);
  }
  // Whoever carries one sees which way home is.
  function home(p) { if (Mi) return Mi.home(p); const b = sim.goal.boxes[p.team], dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < 11) return; const g = Math.atan2(dy, dx), T = TEAMS[p.team]; for (let i = 0; i < 3; i++) { const u = 7 + i * 3.6; if (u > d - 7) return; c.save(); c.translate(X(p.x + dx / d * u), Y(p.y + dy / d * u, V.gz(p.x, p.y))); c.scale(1, K); c.rotate(g); const z = V.s * 1.7 * (calm ? 1 : 1 + .2 * Math.max(0, Math.sin(V.time * 9 - i * 1.1))); c.beginPath(); c.moveTo(-z * .5, -z); c.lineTo(z * .5, 0); c.lineTo(-z * .5, z); c.lineCap = c.lineJoin = 'round'; c.lineWidth = z * 1.15; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = z * .75; c.strokeStyle = T.c; c.stroke(); c.restore(); } }

  /* ---------- over everything ---------- */
  function snap(t, dt) {
    const o = E.titaAt(t); if (o && sim.t > 0 && !sim.over()) { const k = clamp((2.6 - o.to) / .4, 0, 1) * (o.to < 0 ? clamp((o.to + 1.3) / .35, 0, 1) : 1); if (k > 0) { /* she stands in a corner at the top, next to the map and not on it, so nobody is hidden */ const z = clamp(Math.min(V.h, V.w * 1.2) / 62, 8, 17), pt = V.pad[0], x = o.side > 0 ? V.w - z * 4.6 : z * 4.6, y = pt + z * 5 - (1 - k) * V.h * .5; c.save(); c.translate(x, y); if (!calm) c.rotate(Math.sin(V.time * 6) * .04); c.save(); c.scale(z, z); tita(c, clamp((1.5 - o.to) / .3, 0, 1)); c.restore(); if (o.to > 0) { const f = o.to < 1.5 ? `${Math.ceil(o.to / .5)}` : 'Picture!', q = z * (o.to < 1.5 ? 2.7 : 1.9), bx = -o.side * z * 5.2 * (f.length > 2 ? 1.35 : 1), by = -z * 1.5; c.font = `900 ${q}px "Google Sans Flex",system-ui,sans-serif`; const m = c.measureText(f).width; c.beginPath(); c.roundRect(bx - m / 2 - q * .5, by - q * .75, m + q, q * 1.5, q * .7); c.fillStyle = '#fff'; c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7A3FF2'; c.fillText(f, bx, by + q * .06); } c.restore();
      // The corners of the picture, for the last moment: stand still now.
      if (o.to < 1.5 && o.to > 0) { const m = Math.min(V.w, V.h), l = m * .09, i = m * .035 + (1 - k) * 9, th = Math.max(3, m * .008); c.lineCap = c.lineJoin = 'round'; c.lineWidth = th; c.strokeStyle = '#fff'; const [a, r, d, e] = [V.pad[0] * .6 + i, V.w - i, V.h - i, i]; [[e, a, 1, 1], [r, a, -1, 1], [e, d, 1, -1], [r, d, -1, -1]].forEach(([u, v, p, q]) => { c.beginPath(); c.moveTo(u + p * l, v); c.lineTo(u, v); c.lineTo(u, v + q * l); c.stroke(); }); c.font = `800 ${Math.max(15, m * .038)}px "Google Sans Flex",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const T0 = 'Stand still!', w0 = c.measureText(T0).width, yy = Math.max(V.pad[0] + m * .05, V.h < 500 ? 84 : 0), hh = Math.max(15, m * .038); c.beginPath(); c.roundRect(V.w / 2 - w0 / 2 - hh * .7, yy - hh * .85, w0 + hh * 1.4, hh * 1.7, hh); c.fillStyle = '#7A3FF2'; c.fill(); c.fillStyle = '#fff'; c.fillText(T0, V.w / 2, yy + hh * .05); } } }
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(calm ? .35 : .85, flash * 2.4)})`; c.fillRect(0, 0, V.w, V.h); flash = Math.max(0, flash - dt); }
  }
  function moves(dt) {
    for (let i = acts.length - 1; i >= 0; i--) {
      const a = acts[i]; a.age += dt; if (a.age > a.life) { acts.splice(i, 1); continue; } const k = a.age / a.life, s = V.s, p = sim.get(a.id);
      if (a.k === 'string' && p) { const q = a.by && sim.get(a.by), out = clamp(k / .3, 0, 1), hx = X(p.x), hy = Y(p.y, V.gz(p.x, p.y) + p.z + 5), tx = q ? X(q.x) : X(p.x + (a.x - p.x) * Math.sin(Math.PI * k)), ty = q ? Y(q.y, V.gz(q.x, q.y) + q.z + 5) : Y(p.y + (a.y - p.y) * Math.sin(Math.PI * k), 5), x = hx + (tx - hx) * (q ? out : 1), y = hy + (ty - hy) * (q ? out : 1); c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + x) / 2, (hy + y) / 2 + s * 3 * (1 - out), x, y); c.lineCap = 'round'; c.lineWidth = s * 1.1; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = s * .55; c.strokeStyle = '#7A3FF2'; c.stroke(); put('yoyo', x, y, s * .85, a.age * 22); }
      if (a.k === 'sweep' && p) { const g = a.a - 2.4 + k * TAU, x = X(p.x), y = Y(p.y, V.gz(p.x, p.y) + p.z + 1); c.save(); c.translate(x, y); c.scale(1, K); c.globalAlpha = 1 - k * k; c.beginPath(); c.arc(0, 0, s * 13 * (.75 + k * .25), g - 2.6, g); c.arc(0, 0, s * 6, g, g - 2.6, true); c.closePath(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.lineWidth = s * .7; c.strokeStyle = GOLD; c.beginPath(); c.arc(0, 0, s * 13 * (.75 + k * .25), g - 2.6, g); c.stroke(); c.restore(); put('walis', x + Math.cos(g) * s * 9, y + Math.sin(g) * s * 9 * K - s * 3, s * 1.35, g + Math.PI / 2 - .62 + Math.PI); }
      if (a.k === 'jaws') jaws(a);
    }
  }
  // Something happened. True = that was all, and shove-view.js needn't do anything.
  function react(e) {
    if (Mi && Mi.react(e)) return true; const p = e.id && sim.get(e.id), own = !me || e.id === me || e.by === me; switch (e.k) {
      case 'use': if (e.q === 1) acts.push({ k: 'string', id: e.id, by: e.by, x: e.x, y: e.y, age: 0, life: .42 }); if (e.q === 2) acts.push({ k: 'sweep', id: e.id, a: p ? p.dir : 0, age: 0, life: .36 }); return true;
      case 'grab': case 'open': burst(e.x, e.y, 6, own ? 12 : 5, [GOLD, '#fff', '#A67BFF'], 18); if (e.k === 'open') V.cry(e, e.q ? 'NICE!' : 'SOCKS!', e.q ? '#17A35B' : '#7A3FF2', .8); return true;
      case 'up': { const o = E.tramps.find((q) => Math.hypot(q.x - e.x, q.y - e.y) < 6); if (o) o.v = 1; puff(e.x, e.y, 5); return true; }
      case 'squash': if (p) state(p).flat = 1.15; burst(e.x, e.y, 3, 10, ['#fff', GOLD], 24); if (own) { V.cry(e, 'FLAT!', '#D9306D', .8); V.jolt(.8); } return true;
      case 'slip': burst(e.x, e.y, 2, 8, [GOLD, '#fff'], 22); if (own || !me) V.cry(e, 'WHEEE!', '#B8860B', .8); return true;
      case 'clang': burst(e.x, e.y, 9, 14, ['#E8EEF4', '#A9B8C8', GOLD], 28); V.cry(e, 'KLANG!', '#5B6B85', .85); if (own) V.jolt(.9); return true;
      case 'float': V.cry(e, 'NOT TODAY!', '#7A3FF2', 1); return true;
      case 'bear': if (e.q > .7) puff(e.x, e.y, 6); return true;
      case 'shoo': burst(e.x, e.y, 5, 10, ['#fff', GOLD, INK], 24); if (own) V.jolt(.5); return true;
      case 'chomp': acts.push({ k: 'jaws', x: e.x, y: e.y, age: 0, life: .75, z: 1.7 }); V.cry(e, 'CHOMP!', RED, 1); if (own) V.jolt(1.4); return true;
      case 'bite': acts.push({ k: 'jaws', x: e.x * 1.12, y: e.y * 1.12, age: 0, life: .8, z: 1.9 }); V.jolt(.7); return true;
      case 'pose': return true;
      case 'flash': flash = calm ? .2 : .42; return true;
      case 'spout': V.jolt(.9); burst(e.x, e.y, 6, 26, [WET, '#fff', '#5BB8F5'], 40); return true;
      case 'tail': V.jolt(2); burst(e.x, e.y, 4, 30, [WET, '#fff', '#5BB8F5'], 46); return true;
      case 'tier': V.crumb(e.x, e.y, 14); puff(e.x, e.y, 8); V.jolt(.6); return true;
      case 'plank': V.jolt(1.2); V.cry(e, 'BOING!', '#1E9E8C', .9); puff(e.x, e.y, 8); return true;
      case 'point': if (sim.goal.kind === 'pack') { const b = sim.goal.boxes[e.team]; b.hop = 1; burst(e.x, e.y, 9, 24, [TEAMS[e.team].c, TEAMS[e.team].hi, GOLD, '#fff'], 30); return true; } return false;
      case 'song': case 'smile': case 'lob': return true; default: return false;
    }
  }
  return {
    on: E.on || W.tiers.length > 0 || sim.goal.kind === 'pack' || !!Mi, carry: (p, o, ...q) => Mi && Mi.carry(p, o, ...q), floor, deck, hid, held, gift, photo, react, home,
    // Everything that stands on the map, with how far to the front it is.
    list(dt) { const t = now(), out = []; E.things.forEach((o) => { if (o.k === 'panda') { if (o.how !== 'away') out.push([o.how === 'fall' && o.y < 0 ? -999 : o.y, () => bear(o, dt), o]); } else out.push([o.y - 1, () => item(o), o]); }); const b = E.blowAt(t); if (b && !b.tail && t > b.t) out.push([b.y + 1, () => spout(b, t), b]); if (sim.goal.boxes.length) sim.goal.boxes.forEach((q, i) => out.push([q.y + 2, () => crate(q, i), q])); if (Mi) out.push(...Mi.list(step)); return out; },
    behind() { const t = now(), f = sim.t > 0 && E.sharkAt(t); whale(false); if (Mi) Mi.behind(); if (f && f.y <= 0) shark(f, t); }, before() { const t = now(), f = sim.t > 0 && E.sharkAt(t); whale(true); if (Mi) Mi.before(); if (f && f.y > 0) shark(f, t); },
    over(dt) { moves(dt); snap(now(), dt); }
  };
}
