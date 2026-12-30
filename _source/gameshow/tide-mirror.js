// The battle as a phone sees it when there's no big screen. The phone that leads runs the real one and tells the rest (tide-wire.js). This turns what it says back into
// something tide-view.js can draw: everybody glides from one word to the next, a tenth of a second behind. Your own player doesn't wait: it moves the moment your thumb does,
// by the same rules, and is nudged back to where the leader says it is.
import { performance } from './pause.js';
import { makeSim, CW, CH, N } from './tide-sim.js';
import { CELL } from './tide-rules.js';
import { readAll, readPaint, readLine, readNews, fromText, stampOf } from './tide-wire.js';
const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function makeMirror({ who, crew, map, goal, tw, T, me, at }) {
  const base = makeSim({ people: who.map(([id, team]) => ({ id, team, bot: id.startsWith('cpu-') })), map, goal, tw, T }), { tex, solid, P } = base, stamp = stampOf(at), real = new Uint8Array(N), hold = new Uint8Array(N), B = {}, shots = [], waves = [], drops = [];
  let list = who, no = crew, now = 0, off = null, gap = .05, lastAt = 0, share = base.share(), events = [], full = false, past = [], dry = 0, heard = 0, lastNews = -1, old = {};
  const mine = () => base.get(me); let look = 0; base.setClock(() => now + (off || 0));
  for (let i = 0, j = 0; i < N; i++, j += 4) real[i] = tex[j] > 127 ? 1 : tex[j + 1] > 127 ? 2 : 0;

  /* ---------- what the leader says ---------- */
  function all(v) {
    const m = readAll(v); if (m.stamp !== stamp || m.crew !== (no & 255)) return; heard = performance.now();
    const o = m.t - now; if (off === null || Math.abs(o - off) > .6) off = o; else off += (o - off) * .08; if (m.t > lastAt) { if (lastAt && m.t - lastAt < 2) gap = gap * .85 + (m.t - lastAt) * .15; lastAt = m.t; } else if (m.t < lastAt - .5) { lastAt = m.t; past = []; Object.keys(B).forEach((k) => delete B[k]); full = false; } /* the leader's page was reloaded, and the round goes on from a moment ago */ else if (m.t < lastAt - .02) return;
    share = m.share; drops.length = 0; if (m.drop) drops.push(m.drop);
    m.L.forEach((s, i) => { const w = list[m.from + i], p = w && base.get(w[0]); if (!p) return; s.t = m.t; const L = B[p.id] = B[p.id] || []; L.push(s); if (L.length > 8) L.shift(); if (p.id === me) correct(p, s); });
  }
  // Where was I when the leader last heard from me? The difference is worked in a little at a time, so it never shows.
  // A small difference stays, most of all while I stand still: nothing should move that I didn't move.
  let lag = .06; function correct(p, s) {
    p.ink = s.ink; p.wave = s.wave; if (s.dead || p.dead > 0) { const born = p.dead > 0 && !s.dead; p.dead = s.dead; if (s.dead || born) { p.hop = null; p.kx = p.ky = 0; p.x = s.x; p.y = s.y; p.vx = p.vy = 0; past = []; if (born) p.dir = s.dir; } return; }
    let q = past[0]; for (const h of past) if (h.t <= now - lag) q = h; else break; if (!q) { p.x = s.x; p.y = s.y; return; }
    const ex = s.x - q.x, ey = s.y - q.y, d = Math.hypot(ex, ey); if (d < (p.in.m > .05 ? .7 : 2)) return; const k = d > 10 ? 1 : d > 4 ? .35 : .14; p.x += ex * k; p.y += ey * k; past.forEach((h) => { h.x += ex * k; h.y += ey * k; });
  }
  function news(s) { readNews(s, list).forEach((e) => { if (e.k === 'wave') waves.push({ x: e.x, y: e.y, a: e.a, gone: 0, team: e.team, by: base.get(e.id) || {} }); events.push(e); }); }
  // From a straight line: bytes, or a text.
  function hear(d) {
    if (typeof d === 'string') { if (d[0] === 'E') { const i = d.indexOf('|'); if (+d.slice(1, i) === stamp) news(d.slice(i + 1)); } return; }
    const v = new Uint8Array(d); if (v[1] !== stamp) return; if (v[0] === 1) return all(v); if (v[0] === 3) full = true; if (full) readPaint(v, real);
  }
  // From the database: pieces that change one at a time.
  function pieces(o) {
    const L = []; Object.keys(o || {}).forEach((k) => { const v = o[k]; if (!v || !v.text || old[k] === v.text + v.tk) return; old[k] = v.text + v.tk; const [s, n] = String(v.tk).split('.'); if (+s !== stamp) return; if (k[0] === 's') all(fromText(v.text)); else if (k[0] === 'y') { full = true; readLine(v.text, +k.slice(1), real); } else if (k[0] === 'e') L.push([+n, v.text]); });
    L.sort((a, b) => a[0] - b[0]).forEach(([n, t]) => { if (n > lastNews) { if (lastNews >= 0 || L.length < 3) news(t); lastNews = n; } });
  }

  /* ---------- in between ---------- */
  // Paint that this phone puts down itself is there at once. If the leader doesn't agree, it goes again.
  function dab(k, x, y, r) { base.paint(k, x, y, r); const x0 = clamp(Math.floor((x - r - 1) / CELL), 0, CW - 1), x1 = clamp(Math.ceil((x + r + 1) / CELL), 0, CW - 1), y0 = clamp(Math.floor((y - r - 1) / CELL), 0, CH - 1), y1 = clamp(Math.ceil((y + r + 1) / CELL), 0, CH - 1); for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) hold[b * CW + a] = 9; }
  function agree() { for (let i = 0, j = 0; i < N; i++, j += 4) { if (solid[i]) continue; if (tex[j + 2]) tex[j + 2] = tex[j + 2] > 7 ? tex[j + 2] - 7 : 0; if (hold[i]) { hold[i]--; continue; } const c = real[i], is = tex[j] > 127 ? 1 : tex[j + 1] > 127 ? 2 : 0; if (c === is) continue; tex[j] = c === 1 ? 255 : 0; tex[j + 1] = c === 2 ? 255 : 0; if (c) tex[j + 2] = 255; } }
  const fire = (p, a) => { shots.push(...base.launch(p, a)); p.shot = now; if (p.id === me) events.push({ k: 'shot', id: p.id, team: p.team }); };
  function other(p, dt, t) {
    const L = B[p.id]; if (!L || !L.length) return; let i = L.length - 1; while (i > 0 && L[i].t > t) i--; const a = L[i], b = L[i + 1] || a; let x, y;
    if (b === a) { const c = L[i - 1], k = clamp(t - a.t, 0, .14); if (c && a.t > c.t && !a.dead && Math.hypot(a.x - c.x, a.y - c.y) < 9) { p.vx = (a.x - c.x) / (a.t - c.t); p.vy = (a.y - c.y) / (a.t - c.t); } else p.vx = p.vy = 0; x = a.x + p.vx * k; y = a.y + p.vy * k; p.dir += turnTo(p.dir, a.dir) * Math.min(1, dt * 16); }
    else { const k = clamp((t - a.t) / (b.t - a.t), 0, 1), jump = Math.hypot(b.x - a.x, b.y - a.y) > 14 || a.dead; x = jump ? b.x : lerp(a.x, b.x, k); y = jump ? b.y : lerp(a.y, b.y, k); p.vx = jump ? 0 : (b.x - a.x) / (b.t - a.t); p.vy = jump ? 0 : (b.y - a.y) / (b.t - a.t); p.dir = a.dir + turnTo(a.dir, b.dir) * k; }
    p.x = x; p.y = y; const s = b.dead || a.dead ? b : a; p.dead = s.dead; p.hp = s.hp; p.safe = s.safe; p.big = s.big ? 9 : 0; p.wave = s.wave; p.away = s.away; p.kit = s.kit; p.cool -= dt; if (s.aim !== null && !p.dead && p.cool <= 0) fire(p, s.aim);
  }
  function self(p, dt, pad, on) {
    const L = B[me], s = L && L[L.length - 1]; if (s) { p.hp = s.hp; p.safe = s.safe; p.big = s.big ? 9 : 0; p.kit = s.kit; p.away = false; } if (p.dead > 0) { p.dead = Math.max(.01, p.dead - dt * .5); return; } p.in = pad; p.cool -= dt; if (!on) return;
    const firing = pad.fire && p.ink >= base.kit(p).shotInk; base.run(p, dt, base.under(p.x, p.y), firing); if (firing && !p.hop && p.cool <= 0) fire(p, base.aim(p)); if (!p.hop && Math.hypot(p.vx, p.vy) > 2) dab(p.team, p.x, p.y, p.r * base.wide(p)); past.push({ t: now, x: p.x, y: p.y }); if (past.length > 90) past.shift();
  }
  // on = the round is going. rtt = there and back, in milliseconds.
  function step(dt, pad, on, rtt) {
    now += dt; lag = clamp((rtt || 240) / 1000 + .035, .04, .5); const t = now + (off || 0) - clamp(gap * 1.6 + .03, .09, .7); P.forEach((p) => (p.id === me ? self(p, dt, pad, on) : other(p, dt, t)));
    for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i], hit = base.glide(s, dt); if (hit || s.far <= 0 || P.some((q) => q.team !== s.team && !(q.dead > 0) && Math.hypot(q.x - s.x, q.y - s.y) < q.r + .8)) { events.push({ k: 'plop', team: s.team, x: s.x, y: s.y, big: s.boom }); shots.splice(i, 1); } }
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i], d = T.waveSpeed * dt; w.gone += d; w.x += Math.cos(w.a) * d; w.y += Math.sin(w.a) * d; if (w.gone > T.waveFar) waves.splice(i, 1); }
    look += dt; if (look > .1) { look = 0; base.place(); events.push(...base.news()); }
    dry += dt; if (dry > .05) { dry = Math.min(.05, dry - .05); agree(); }
  }
  // Somebody came in or left.
  function crewIs(L, n) { if (n === no) return; no = n; list = L; P.slice().forEach((p) => { if (!L.some(([id]) => id === p.id)) { base.remove(p.id); delete B[p.id]; } }); L.forEach(([id, team]) => { const p = base.get(id); if (!p) base.add({ id, team, bot: id.startsWith('cpu-') }); else p.team = team; }); }
  const sim = Object.assign({}, base, { shots, waves, drops, share: () => share, take: () => { const e = events; events = []; return e; } }); Object.defineProperty(sim, 't', { get: () => now }); Object.defineProperty(sim, 'holder', { get: () => base.holder });
  return { sim, step, hear, pieces, crew: crewIs, stamp, me: mine, get full() { return full; }, get quiet() { return performance.now() - heard; }, again() { full = false; } };
}
