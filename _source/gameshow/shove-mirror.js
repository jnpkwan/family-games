// The fight as a phone sees it when there's no big screen. The phone that leads runs the real one and tells the rest (shove-wire.js). This turns what it says back into
// something shove-view.js can draw: everybody glides from one word to the next, a tenth of a second behind. Your own toy doesn't wait: it moves the moment your thumb does,
// by the same rules, and is nudged back to where the leader says it is. When it gets shoved, the leader decides.
import { performance } from './pause.js';
import { makeSim } from './shove-sim.js';
import { R } from './shove-rules.js';
import { readAll, readGoal, readThings, readHeld, readNews, fromText, stampOf } from './shove-wire.js';
const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function makeMirror({ who, crew, map, seed, n, T, skill, trial, goal, extra, me, at }) {
  const base = makeSim({ people: who.map(([id, team]) => ({ id, team, bot: id.startsWith('cpu-') })), map, seed, n, T, skill, trial, goal, extra }), { P, shoes } = base, about = [], lie = [], high = (s, t) => (s.how === 'u' ? base.W.high(s.x, s.y, t) : 0), stamp = stampOf(at), B = {};
  let list = who, no = crew, now = 0, off = null, gap = .045, lastAt = 0, events = [], full = false, past = [], heard = performance.now(), lastNews = -1, old = {}, seen = 0, rough = 0, tard = .02, due = [0, 0], clock = null, since = 0;

  /* ---------- what the leader says ---------- */
  function all(v) {
    const m = readAll(v); if (m.stamp !== stamp || m.crew !== (no & 255)) return; heard = performance.now(); full = true;
    const o = m.t - now; if (off === null || Math.abs(o - off) > .6) { off = o; tard = 0; } else { /* how late the late ones are: on bad wifi the picture stays a little further behind, so there's always a next word to glide to */ const e = off - o; off += (o - off) * (e < 0 ? .4 : .04); tard = e > tard ? tard + (e - tard) * .5 : Math.max(0, tard - .0006); } if (m.t > lastAt) { if (lastAt && m.t - lastAt < 2) gap = gap * .85 + (m.t - lastAt) * .15; lastAt = m.t; }
    else if (m.t < lastAt - .5) { lastAt = m.t; lastNews = -1; about.length = lie.length = 0; rest = null; past = []; Object.keys(B).forEach((k) => delete B[k]); } // the leader's page was reloaded, and the round goes on from a moment ago
    else if (m.t < lastAt - .02) return;
    m.L.forEach((s, i) => { const w = list[m.from + i], p = w && base.get(w[0]); if (!p) return; s.t = m.t; const L = B[p.id] = B[p.id] || []; L.push(s); if (L.length > 8) L.shift(); if (p.id === me) correct(p, s); });
  }
  let lag = .06; const calm = (s) => s.how === 'u' && Math.hypot(s.kx, s.ky) < 7 && !(s.daze && !s.dash) && s.z - high(s, base.t) < 4;
  // Where was I when the leader last heard from me? The difference is worked in a little at a time, so it never shows.
  function correct(p, s) {
    if (!calm(s)) { rough = now + .12; due = [0, 0]; return; } if (rough > now) return; if (!past.length) return; const at = s.t - off - lag; if (at < past[0].t) return; /* from before I had my feet on the floor again */ let i = past.length - 1; while (i > 0 && past[i].t > at) i--; const a = past[i], b = past[i + 1] || a, u = b === a ? 0 : clamp((at - a.t) / (b.t - a.t), 0, 1);
    // What's left to make up. It's worked in between the pictures (settle), and never in one go unless it's far off.
    const ex = s.x - lerp(a.x, b.x, u), ey = s.y - lerp(a.y, b.y, u), d = Math.hypot(ex, ey), free = p.in.m > .05 ? .5 : 1; if (d > 34) { move(p, ex, ey); due = [0, 0]; return; } const k = d > free ? (d - free) / d : 0; due = [ex * k, ey * k];
  }
  const move = (p, x, y) => { p.x += x; p.y += y; past.forEach((h) => { h.x += x; h.y += y; }); };
  function settle(p, dt) { const d = Math.hypot(...due); if (d < .02) return; const k = 1 - Math.exp(-dt * (d > 6 ? 12 : d > 2.5 ? 8 : 5)), x = due[0] * k, y = due[1] * k; if (base.W.solid(p.x + x, p.y + y, base.t) || d > 5) move(p, x, y); due = [due[0] - x, due[1] - y]; }
  function news(s) {
    readNews(s, list).forEach((e) => {
      if (e.k === 'throw') { const p = base.get(e.id); if (p) shoes.push({ x0: p.x, y0: p.y, x: e.x, y: e.y, t: 0, by: p.id, team: p.team }); } if (e.k === 'slap') { const i = shoes.findIndex((o) => o.by === e.id); if (i >= 0) shoes.splice(i, 1); }
      // My own shove was already there when I let go of the button.
      if (e.k === 'shove' && e.id === me && now - seen < 1) return; if (e.k === 'hit' && e.by === me) { const p = base.get(me); if (p && p.dash) { p.dash = null; p.vx = p.vy = 0; } } events.push(e);
    });
  }
  function hear(d) { if (typeof d === 'string') { if (d[0] === 'E') { const i = d.indexOf('|'); if (+d.slice(1, i) === stamp) news(d.slice(i + 1)); } return; } const v = new Uint8Array(d); if (v[0] === 1 && v[1] === stamp) all(v); if ((v[0] === 2 || v[0] === 5) && v[1] === stamp) goals(v); if (v[0] === 3 && v[1] === stamp) lies(v); if (v[0] === 4 && v[1] === stamp) held(v); }
  // The second half of it can come before or after the first one, or not at all.
  let rest = null; function goals(v) { const m = readGoal(v), l = about[about.length - 1]; if (m.crew !== (no & 255) || (l && m.t < l.t)) return; if (m.from) { rest = m; if (l) l.L.splice(m.from, 99, ...m.L); return; } if (rest && m.L.length === rest.from) m.L.push(...rest.L); about.push(m); if (about.length > 8) about.shift(); }
  // What lies around, and what everybody holds.
  let part = null; function lies(v) { const m = readThings(v), l = lie[lie.length - 1]; if (m.crew !== (no & 255) || (l && m.t <= l.t)) return; if (m.L.length < m.all) { if (!part || part.t !== m.t) part = { t: m.t, L: [], n: 0 }; m.L.forEach((o, i) => { if (!part.L[m.from + i]) part.n++; part.L[m.from + i] = o; }); if (part.n < m.all) return; m.L = part.L; part = null; } lie.push(m); if (lie.length > 8) lie.shift(); }
  function held(v) { const m = readHeld(v); if (m.crew !== (no & 255)) return; m.L.forEach((h, i) => { const p = list[i] && base.get(list[i][0]); if (p) Object.assign(p, h); }); }
  function litter(t) { if (!lie.length) return; let i = lie.length - 1; while (i > 0 && lie[i].t > t) i--; const a = lie[i], b = lie[i + 1] || a, k = b === a ? 0 : clamp((t - a.t) / Math.max(.001, b.t - a.t), 0, 1), on = b === a ? clamp(t - a.t, 0, .12) : 0; base.ex.show(b.L.map((o) => { const q = a.L.find((x) => x.k === o.k && x.i === o.i) || o, jump = Math.hypot(o.x - q.x, o.y - q.y) > 22 || Math.abs(o.z - q.z) > 40; return jump ? o : Object.assign({}, o, { x: lerp(q.x, o.x, k) + o.vx * on, y: lerp(q.y, o.y, k) + o.vy * on, z: lerp(q.z, o.z, k) }); })); }
  // The ball and the crown glide the same way as everybody else.
  function thing(t) { if (!about.length) return; let i = about.length - 1; while (i > 0 && about[i].t > t) i--; const a = about[i], b = about[i + 1] || a, k = b === a ? 0 : clamp((t - a.t) / Math.max(.001, b.t - a.t), 0, 1), on = b === a ? clamp(t - a.t, 0, .12) : 0; base.goal.show(Object.assign({}, b, { L: b.L.map((o, j) => { const q = a.L[j] || o, jump = Math.hypot(o.x - q.x, o.y - q.y) > 22 || Math.abs(o.z - q.z) > 40; return jump ? o : Object.assign({}, o, { x: lerp(q.x, o.x, k) + o.vx * on, y: lerp(q.y, o.y, k) + o.vy * on, z: lerp(q.z, o.z, k) }); }) }), list); }
  // From the database: pieces that change one at a time.
  function pieces(o) { const L = []; Object.keys(o || {}).forEach((k) => { const v = o[k]; if (!v || !v.text || old[k] === v.text + v.tk) return; old[k] = v.text + v.tk; const [s, m] = String(v.tk).split('.'); if (+s !== stamp) return; if (k[0] === 's') all(fromText(v.text)); else if (k[0] === 'g') goals(fromText(v.text)); else if (k === 'x0') held(fromText(v.text)); else if (k[0] === 'x') lies(fromText(v.text)); else if (k[0] === 'e') L.push([+m, v.text]); }); L.sort((a, b) => a[0] - b[0]).forEach(([m, t]) => { if (m > lastNews) { if (lastNews >= 0 || L.length < 3) news(t); lastNews = m; } }); }

  /* ---------- in between ---------- */
  function wear(p, s) { p.how = s.how; p.air = s.air; p.held = s.held; p.away = s.away; p.safe = s.safe; p.daze = s.daze; p.load = s.how === 'u' ? s.n : 0; p.n = s.how === 'u' ? 0 : s.n; if (p.dash ? !s.dash : s.dash) p.dash = s.dash ? { a: s.dir, q: 0, t: 1, v: 0, hit: [] } : null; if (s.how === 'h') { const ox = -Math.cos(s.dir), oy = -Math.sin(s.dir); p.hang = { x: s.x - ox * R * .8, y: s.y - oy * R * .8, ox, oy, left: s.left }; } else p.hang = null; if (s.how === 'o') p.sa = turnTo(0, s.dir + Math.PI); }
  function other(p, dt, t) {
    const L = B[p.id]; if (!L || !L.length) return; let i = L.length - 1; while (i > 0 && L[i].t > t) i--; const a = L[i], b = L[i + 1] || a, far = b !== a && (Math.hypot(b.x - a.x, b.y - a.y) > Math.max(16, 8 + Math.max(Math.hypot(a.kx, a.ky), Math.hypot(b.kx, b.ky)) * (b.t - a.t) * 1.3) || Math.abs(a.z - b.z) > 40); wear(p, !far && b.how !== a.how && t - a.t < b.t - t ? a : b);
    if (b === a) { const k = clamp(t - a.t, 0, .12), m = a.how === 'u' || a.how === 'f' ? 1 : 0; p.x = a.x + (a.vx + a.kx) * k * m; p.y = a.y + (a.vy + a.ky) * k * m; p.z = a.z; p.dir += turnTo(p.dir, a.dir) * Math.min(1, dt * 16); } else { const k = clamp((t - a.t) / (b.t - a.t), 0, 1), jump = far; p.x = jump ? b.x : lerp(a.x, b.x, k); p.y = jump ? b.y : lerp(a.y, b.y, k); p.z = jump ? b.z : lerp(a.z, b.z, k); p.dir = a.dir + turnTo(a.dir, b.dir) * k; } p.vx = b.vx; p.vy = b.vy; p.kx = b.kx; p.ky = b.ky; floor(p, t);
  }
  // The height comes from the bottom floor, and on an upper level a toy counts it from there.
  function floor(p, t) { p.lv = high(p, t); if (p.lv) p.z = Math.max(0, p.z - p.lv); }
  function self(p, dt, pad, on) {
    const L = B[me], s = L && L[L.length - 1]; p.in = pad; if (!s) return; p.away = false; if (!calm(s) || rough > now || (s.away && pad.m < .05 && !pad.fire)) {
      // Shoved, hanging or out: the leader knows, and I follow it as closely as I can. The same when the phone was put down and the computer plays for me. A press still has to count once I'm back.
      if (s.how === 'o' && p.how === 'o') { /* out: I steer my own saucer, and it drifts to where the leader has it */ wear(p, Object.assign({}, s, { dir: p.sa + Math.PI })); if (pad.m > .1 && !base.calm) p.sa += clamp(turnTo(p.sa, pad.a) * 3, -1, 1) * pad.m * 1.5 * dt; p.sa += turnTo(p.sa, s.dir + Math.PI) * (1 - Math.exp(-dt * (pad.m > .1 && !base.calm ? 1.5 : 4))); p.x = Math.cos(p.sa) * (base.W.wideAt(base.t) + 11); p.y = Math.sin(p.sa) * (base.W.deepAt(base.t) + 11); p.z = lerp(p.z, s.z, 1 - Math.exp(-dt * 8)); p.dir = p.sa + Math.PI; p.vx = p.vy = p.kx = p.ky = 0; p.taps = pad.taps; past = []; since = 0; return; }
      since = past.length ? 0 : since + dt; const k = 1 - Math.exp(-dt * Math.min(14, 5 + since * 90)), go = s.how === 'u' || s.how === 'f' ? 1 : 0, old = clamp(now + off - s.t, 0, .2) * go, x = s.x + (s.kx + s.vx) * old, y = s.y + (s.ky + s.vy) * old, jump = Math.hypot(x - p.x, y - p.y) > 26; wear(p, s); /* along with it, and the rest is made up on the way */ p.x = jump ? x : lerp(p.x + (s.kx + s.vx) * dt * go * (old < .2 ? 1 : 0), x, k); p.y = jump ? y : lerp(p.y + (s.ky + s.vy) * dt * go * (old < .2 ? 1 : 0), y, k); p.z = Math.abs(s.z - p.z - (p.lv || 0)) > 30 ? s.z : lerp(p.z + (p.lv || 0), s.z, k); floor(p, base.t); p.dir += turnTo(p.dir, s.dir) * k; p.vx = s.vx; p.vy = s.vy; p.kx = s.kx; p.ky = s.ky; p.taps = pad.taps; past = []; return;
    }
    if (p.how !== 'u') { p.how = 'u'; p.hang = null; p.n = 0; p.lv = high(s, base.t); p.z = Math.max(0, s.z - p.lv); p.dash = null; p.taps = pad.taps; } if (!on) { p.vx = p.vy = 0; p.x = s.x; p.y = s.y; p.dir = s.dir; p.taps = pad.taps; return; } p.safe = s.safe; const had = p.dash; base.walk(p, dt, true); settle(p, dt); if (p.dash && !had) seen = now; base.take().forEach((e) => { if (e.k === 'shove') events.push(e); }); past.push({ t: now, x: p.x, y: p.y }); if (past.length > 90) past.shift();
  }
  // on = the round is going. rtt = there and back, in milliseconds.
  function step(dt, pad, on, rtt) {
    now += dt; lag = clamp((rtt || 240) / 1000 + .035, .04, .5); const t0 = base.t, goal0 = now + (off || 0) - clamp(gap * 1.15 + tard + .012, .06, .7); /* the clock never jumps, it only runs a little faster or slower */ clock = clock === null || off === null || Math.abs(goal0 - clock) > .5 ? goal0 : clock + dt + clamp((goal0 - clock - dt) * Math.min(1, dt * 4), -dt * .25, dt * .25); const t = Math.max(0, clock); base.t = off === null ? 0 : Math.max(t0 - .3, t); P.forEach((p) => (p.id === me ? self(p, dt, pad, on) : other(p, dt, t))); base.tip(dt); thing(t); litter(t);
    if (base.t > t0) events.push(...base.world(t0, base.t)); for (let i = shoes.length - 1; i >= 0; i--) { shoes[i].t += dt / T.throwTime; if (shoes[i].t > 1.5) shoes.splice(i, 1); }
  }
  // Somebody came in or left.
  function crewIs(L, m) { if (m === no) return; no = m; list = L; P.slice().forEach((p) => { if (!L.some(([id]) => id === p.id)) { base.remove(p.id); delete B[p.id]; } }); L.forEach(([id, team]) => { const p = base.get(id); if (!p) base.add({ id, team, bot: id.startsWith('cpu-') }); else p.team = team; }); }
  const sim = Object.create(base, { take: { value: () => { const e = events; events = []; return e; } } });
  return { sim, step, hear, pieces, crew: crewIs, stamp, get full() { return full; }, get quiet() { return performance.now() - heard; }, again() { full = false; } };
}
