// The match as a phone sees it when there's no big screen. The phone that leads runs the real one and tells the rest (snatch-wire.js). This turns what it says back into
// something snatch-view.js can draw: everybody glides from one word to the next, a tenth of a second behind. Your own player doesn't wait: it runs and dashes the moment your thumb does,
// by the same rules, and is nudged back to where the leader says it is.
import { performance } from './pause.js';
import { makeSim } from './snatch-sim.js';
import { readAll, readNews, fromText, stampOf } from './snatch-wire.js';
const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, turnTo = (a, b) => ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function makeMirror({ who, crew, map, goal, tw, wild, T, me, at }) {
  const base = makeSim({ people: who.map(([id, team]) => ({ id, team, bot: id.startsWith('cpu-') })), map, goal, tw, wild, T }), { P, flags } = base, stamp = stampOf(at), B = {};
  let list = who, no = crew, now = 0, off = null, gap = .05, lastAt = 0, lastFlag = 0, events = [], past = [], heard = 0, lastNews = -1, old = {}, presses = 0, cue = null, F = null;
  base.setClock(() => now + (off || 0));

  /* ---------- what the leader says ---------- */
  function all(v) {
    const m = readAll(v); if (m.stamp !== stamp || m.crew !== (no & 255)) return; heard = performance.now();
    const o = m.t - now; if (off === null || Math.abs(o - off) > .6) off = o; else off += (o - off) * .08; if (m.t > lastAt) { if (lastAt && m.t - lastAt < 2) gap = gap * .85 + (m.t - lastAt) * .15; lastAt = m.t; } else if (m.t < lastAt - .5) { lastAt = m.t; lastFlag = 0; Object.keys(B).forEach((k) => delete B[k]); } /* the leader's page was reloaded, and the round goes on from a moment ago */ else if (m.t < lastAt - .02) return;
    [0, 1].forEach((k) => { base.score[k] = m.score[k]; base.far[k] = m.far[k]; }); if (m.F.length && m.t >= lastFlag) { lastFlag = m.t; F = m.F; }
    m.L.forEach((s, i) => { const w = list[m.from + i], p = w && base.get(w[0]); if (!p) return; s.t = m.t; const L = B[p.id] = B[p.id] || []; L.push(s); if (L.length > 8) L.shift(); if (p.id === me) correct(p, s); });
  }
  // Where was I when the leader last heard from me? The difference is worked in a little at a time, so it never shows.
  // A small difference stays, most of all while I stand still: nothing should move that I didn't move.
  let lag = .06; function correct(p, s) {
    const born = p.dead > 0 && !s.dead, freed = p.held !== s.held; p.dead = s.dead; p.held = s.held; p.stun = s.stun; if (!p.big !== !s.big) base.big(p, s.big); p.safe = s.safe; p.flag = s.flag; p.slow = Math.max(s.slow, p.dash_ > 0 ? 0 : Math.min(p.slow, .1)); if (s.dash < .5 || s.dash > p.dash) p.dash = s.dash >= .99 && past.some((h) => h.t > now - lag - .15 && h.dash) ? p.dash : s.dash;
    if (s.dead || s.held || born || freed) { p.hop = null; p.kx = p.ky = 0; p.x = s.x; p.y = s.y; p.vx = p.vy = 0; p.dash_ = 0; past = []; if (born) p.dir = s.dir; return; }
    let q = past[0]; for (const h of past) if (h.t <= now - lag) q = h; else break; if (!q) { p.x = s.x; p.y = s.y; return; }
    const ex = s.x - q.x, ey = s.y - q.y, d = Math.hypot(ex, ey); if (d < (p.in.m > .05 ? .7 : 2)) return; const k = d > 12 ? 1 : d > 4 ? .35 : .14; p.x += ex * k; p.y += ey * k; past.forEach((h) => { h.x += ex * k; h.y += ey * k; });
  }
  const news = (s) => { events.push(...readNews(s, list)); };
  // From a straight line: bytes, or a text.
  function hear(d) { if (typeof d === 'string') { if (d[0] === 'E') { const i = d.indexOf('|'); if (+d.slice(1, i) === stamp) news(d.slice(i + 1)); } return; } const v = new Uint8Array(d); if (v[0] === 1 && v[1] === stamp) all(v); }
  // From the database: pieces that change one at a time.
  function pieces(o) {
    const L = []; Object.keys(o || {}).forEach((k) => { const v = o[k]; if (!v || !v.text || old[k] === v.text + v.tk) return; old[k] = v.text + v.tk; const [s, n] = String(v.tk).split('.'); if (+s !== stamp) return; if (k[0] === 's' || k[0] === 'f') all(fromText(v.text)); else if (k[0] === 'e') L.push([+n, v.text]); });
    L.sort((a, b) => a[0] - b[0]).forEach(([n, t]) => { if (n > lastNews) { if (lastNews >= 0 || L.length < 3) news(t); lastNews = n; } });
  }

  /* ---------- in between ---------- */
  function other(p, dt, t) {
    const L = B[p.id]; if (!L || !L.length) return; let i = L.length - 1; while (i > 0 && L[i].t > t) i--; const a = L[i], b = L[i + 1] || a, was = p.dead > 0; let x, y;
    if (b === a) { const c = L[i - 1], k = clamp(t - a.t, 0, .12); if (c && a.t > c.t && !a.dead && Math.hypot(a.x - c.x, a.y - c.y) < 9) { p.vx = (a.x - c.x) / (a.t - c.t); p.vy = (a.y - c.y) / (a.t - c.t); } else p.vx = p.vy = 0; x = a.x + p.vx * k; y = a.y + p.vy * k; p.dir += turnTo(p.dir, a.dir) * Math.min(1, dt * 16); }
    else { const k = clamp((t - a.t) / (b.t - a.t), 0, 1), jump = Math.hypot(b.x - a.x, b.y - a.y) > 14 || a.dead; x = jump ? b.x : lerp(a.x, b.x, k); y = jump ? b.y : lerp(a.y, b.y, k); p.vx = jump ? 0 : (b.x - a.x) / (b.t - a.t); p.vy = jump ? 0 : (b.y - a.y) / (b.t - a.t); p.dir = a.dir + turnTo(a.dir, b.dir) * k; }
    p.x = x; p.y = y; const s = b.dead || a.dead ? b : a; if (!s.dead) p.dead = 0; else if (!was) p.dead = T.backSeconds; else p.dead = Math.max(.05, p.dead - dt); p.safe = s.safe; p.stun = s.stun; p.away = s.away; p.held = s.held; p.flag = s.flag; p.dash = s.dash; p.dash_ = s.dashing ? .1 : 0; p.slow = s.slow; if (!p.big !== !s.big) base.big(p, s.big); p.hop = s.hop >= 0 ? { t: s.hop } : null;
  }
  function self(p, dt, pad, on) {
    if (p.dead > 0) { p.dead = Math.max(.01, p.dead - dt * .5); return; } p.in = pad; if (!on || p.held) { presses = pad.n; return; } ['safe', 'stun', 'slow', 'lift'].forEach((k) => { p[k] = Math.max(0, (p[k] || 0) - dt); }); base.fill(p, dt);
    let dashed = false; if (pad.n !== presses) { presses = pad.n; if (p.flag < 0 && p.dash >= 1 && !(p.stun > 0) && !p.hop) { base.leap(p); dashed = true; events.push({ k: 'dash', id: p.id, team: p.team, x: p.x, y: p.y }); } }
    base.run(p, dt); p.landed = p.warped = p.boing = false; past.push({ t: now, x: p.x, y: p.y, dash: dashed }); if (past.length > 90) past.shift();
  }
  // Where the flags are: with whoever has them, or where the leader last saw them.
  function carry(dt) {
    if (!F) return; F.forEach((s, i) => { const f = flags[i]; if (!f) return; const w = s.by >= 0 && list[s.by], p = w && base.get(w[0]); f.back = s.at === 'loose' ? s.k : 0; if (s.at === 'held' && p) { f.at = 'held'; f.by = p.id; p.flag = i; f.x = p.x; f.y = p.y; return; } f.by = ''; if (f.at !== s.at) { f.at = s.at; f.k = s.k; f.x = s.x; f.y = s.y; } else { const k = Math.min(1, dt * 14); f.x = lerp(f.x, s.x, k); f.y = lerp(f.y, s.y, k); f.k = s.at === 'air' ? clamp(f.k + dt / Math.max(.2, s.s / 60), 0, 1) : s.k; } f.s = s.s / 60; f.t = s.s / 10; });
    P.forEach((p) => { if (p.flag >= 0 && !(flags[p.flag] && flags[p.flag].by === p.id)) p.flag = -1; });
  }
  // on = the round is going. rtt = there and back, in milliseconds.
  function step(dt, pad, on, rtt) {
    now += dt; lag = clamp((rtt || 240) / 1000 + .035, .04, .5); const t = now + (off || 0) - clamp(gap * 1.6 + .03, .09, .7); P.forEach((p) => (p.id === me ? self(p, dt, pad, on) : other(p, dt, t))); carry(dt);
    const q = off === null ? null : base.nature.cue(now + off), id = q ? q.id : null; if (id !== cue) { cue = id; if (q && on) events.push({ k: 'cue', say: q.say }); }
  }
  // Somebody came in or left.
  function crewIs(L, n) { if (n === no) return; no = n; list = L; P.slice().forEach((p) => { if (!L.some(([id]) => id === p.id)) { base.remove(p.id); delete B[p.id]; } }); L.forEach(([id, team]) => { const p = base.get(id); if (!p) base.add({ id, team, bot: id.startsWith('cpu-') }); else p.team = team; }); }
  const sim = Object.assign({}, base, { take: () => { const e = events; events = []; return e; } }); Object.defineProperty(sim, 't', { get: () => now });
  return { sim, step, hear, pieces, crew: crewIs, stamp, get quiet() { return performance.now() - heard; } };
}
