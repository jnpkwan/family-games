// Spark, the warm-up. It lives in the lobby, so there's nothing to start: whoever has joined is playing, and Next ends it.
// Each phone shows somebody else's face. The two find each other and hold their thumbs down together: that's a spark, and it stays
// on the big screen as a line between them. Then both phones ask the same three this-or-that questions, and off to the next person.
//  - ans/spark-to/<player> is what the big screen tells one phone, so a phone never downloads anybody else's
//  - ans/spark/<player> is what that phone says back. Both are short text, which the database rules already allow
import { calm } from './motion.js';
export const ASK = 3;

/* ---------- the short messages ---------- */
// kind: find (go and look), go (the questions), rest (sat one out)
export const packTo = (d) => [d.tk, d.kind, d.who || '', (d.qs || []).join(',')].join('|');
export function readTo(v) { const [tk, kind, who, qs] = String((v && v.text) || '').split('|'); return tk && kind ? { tk, kind, who, qs: qs ? qs.split(',').map(Number) : [] } : null; }
// down = thumb on the glass, picks = the answers so far ('ab…'), taps = how often they rang their light, act = skip or in
export const packSay = (r) => [r.tk || '', r.down ? 1 : 0, r.picks || '', r.taps || 0, r.act || ''].join('|');
export function readSay(v) { const [tk = '', down, picks = '', taps, act = ''] = String((v && v.text) || '').split('|'); return { tk, down: down === '1', picks: picks.replace(/[^ab]/g, '').slice(0, ASK), taps: +taps || 0, act }; }
export const same = (a, b) => { let n = 0; for (let i = 0; i < ASK; i++) if (a[i] && a[i] === b[i]) n++; return n; };

/* ---------- who meets whom ---------- */
const HOLD = 500, LOOK = 75e3, TALK = 45e3, STAY = 8000, BREATH = 1800, PATIENCE = 12e3;
// io: tell(pid, d or null), questions = how many there are, met(a, b), tuned(a, b, n), save(lines)
export function makeMatch(io, lines = []) {
  const pairs = new Map(), of = {}, since = {}, rest = {}, used = {}, L = lines;
  const count = (a, b) => L.filter((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a)).length;
  const id = () => Math.random().toString(36).slice(2, 9);
  // Questions neither of them has had yet, as far as possible.
  function pick(a, b) {
    const ua = used[a] || (used[a] = {}), ub = used[b] || (used[b] = {}), all = Array.from({ length: io.questions }, (_, i) => [(ua[i] || 0) + (ub[i] || 0), Math.random(), i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, ASK).map((x) => x[2]);
    all.forEach((i) => { ua[i] = (ua[i] || 0) + 1; ub[i] = (ub[i] || 0) + 1; }); return all;
  }
  function part(p, now) { pairs.delete(p.tk); [p.a, p.b].forEach((x) => { delete of[x]; since[x] = now; }); }
  const free = (x) => io.tell(x, null);
  function tick(now, here, said) {
    const up = new Set(here); let moved = false;
    pairs.forEach((p) => {
      const A = said(p.a), B = said(p.b), a = A.tk === p.tk ? A : {}, b = B.tk === p.tk ? B : {};
      if (a.down) p.ha = 1; if (b.down) p.hb = 1;
      // Somebody left or locked their phone: the other one gets a new partner. A finished pair just finishes.
      if (!p.done && (!up.has(p.a) || !up.has(p.b))) { part(p, now); free(p.a); free(p.b); moved = true; return; }
      if (p.kind === 'find') {
        if (a.act === 'skip' || b.act === 'skip') { p.off = 1; last[p.a] = p.b; last[p.b] = p.a; part(p, now); free(p.a); free(p.b); moved = true; return; }
        if (a.down && b.down) { p.both = p.both || now; if (now - p.both >= HOLD) { p.kind = 'go'; p.t = now; p.qs = pick(p.a, p.b); io.tell(p.a, { tk: p.tk, kind: 'go', who: p.b, qs: p.qs }); io.tell(p.b, { tk: p.tk, kind: 'go', who: p.a, qs: p.qs }); io.met(p.a, p.b); moved = true; } } else p.both = 0;
        // Nobody has to play. Whoever never tried is left in peace until they ask to come back.
        if (p.kind === 'find' && now - p.t > LOOK) { part(p, now); [[p.a, p.ha], [p.b, p.hb]].forEach(([x, tried]) => { if (tried) free(x); else { rest[x] = id(); io.tell(x, { tk: rest[x], kind: 'rest' }); } }); moved = true; }
      } else if (!p.done) {
        const pa = a.picks || '', pb = b.picks || '';
        if ((pa.length >= ASK && pb.length >= ASK) || now - p.t > TALK) { p.done = now; p.n = same(pa, pb); L.push([p.a, p.b, p.n]); io.save(L); io.tuned(p.a, p.b, p.n); moved = true; }
      } else if (now - p.done > STAY) { part(p, now); if (up.has(p.a)) free(p.a); if (up.has(p.b)) free(p.b); moved = true; }
    });
    here.forEach((x) => { if (rest[x]) { const r = said(x); if (r.tk === rest[x] && r.act === 'in') { delete rest[x]; since[x] = now - BREATH; free(x); } } });
    Object.keys(since).forEach((x) => { if (!up.has(x) && !of[x]) delete since[x]; });
    here.forEach((x) => { if (since[x] === undefined && !of[x]) since[x] = now; });
    const idle = here.filter((x) => !of[x] && !rest[x] && now - since[x] >= BREATH).sort((x, y) => since[x] - since[y]), able = here.filter((x) => !rest[x]).length;
    while (idle.length > 1) {
      const a = idle.shift(), best = idle.map((b) => [count(a, b) + (last[a] === b ? .5 : 0), Math.random(), b]).sort((x, y) => x[0] - y[0] || x[1] - y[1])[0], b = best[2];
      // Met before, and somebody new may be free in a moment: give it a little time.
      if (best[0] && able > 2 && now - since[a] < PATIENCE && here.some((x) => x !== a && of[x] && !count(a, x))) continue;
      idle.splice(idle.indexOf(b), 1); const p = { tk: id(), a, b, kind: 'find', t: now }; pairs.set(p.tk, p); of[a] = of[b] = p.tk; delete last[a]; delete last[b];
      io.tell(a, { tk: p.tk, kind: 'find', who: b }); io.tell(b, { tk: p.tk, kind: 'find', who: a }); moved = true;
    }
    return moved;
  }
  const last = {};
  return { tick, pairs: () => [...pairs.values()], lines: L };
}

/* ---------- the big screen: every face is a light, every meeting a line between two of them ---------- */
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
export function makeSky() {
  let box = null, cv = null, x = null, W = 0, H = 0, D = 90, raf = 0, last = 0, checked = 0, T = 0, links = [], live = [];
  const N = new Map(), rings = [], dust = [];
  function size() {
    if (!box) return; const w = box.clientWidth, h = box.clientHeight, r = Math.min(2, devicePixelRatio || 1);
    if (w !== W || h !== H) { const kx = W ? w / W : 1, ky = H ? h / H : 1; N.forEach((n) => { n.x *= kx; n.y *= ky; }); W = w; H = h; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); }
    const n = Math.max(1, N.size); D = Math.max(30, Math.min(Math.min(W, H) * .3, Math.sqrt(W * H * .15 / n))); box.style.setProperty('--d', `${D.toFixed(1)}px`); box.classList.toggle('far', D < 46);
  }
  function set(el, items) {
    if (el !== box) { clear(); box = el; cv = document.createElement('canvas'); cv.className = 'sky'; box.appendChild(cv); x = cv.getContext('2d'); }
    const want = new Set(items.map((i) => i.id)); let changed = !W;
    N.forEach((n, id) => { if (!want.has(id)) { n.el.remove(); N.delete(id); changed = true; } });
    items.forEach((it) => {
      let n = N.get(it.id);
      if (!n) { const e = document.createElement('div'); e.className = 'float light'; e.dataset.id = it.id; box.appendChild(e); n = { id: it.id, el: e, x: rnd(.25, .75) * (box.clientWidth || 1), y: rnd(.25, .75) * (box.clientHeight || 1), vx: 0, vy: 0, p: rnd(0, TAU), hot: 0, born: 1 }; N.set(it.id, n); changed = true; }
      if (n.html !== it.html) { n.html = it.html; e2(n, it.html); }
      n.el.classList.toggle('rest', !!it.dim);
    });
    if (changed) size();
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  const e2 = (n, h) => { n.el.innerHTML = h; };
  const ring = (id, gold) => { const n = N.get(id); if (!n) return; n.hot = 1; if (rings.length < 80) rings.push({ n, t: 0, gold }); };
  // Two lights touch: a flash where they meet, and sparks.
  function meet(a, b, gold) {
    const p = N.get(a), q = N.get(b); if (!p || !q) return; p.hot = q.hot = 1; const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; rings.push({ x: mx, y: my, t: 0, gold, big: 1 });
    if (!calm) for (let i = 0; i < (gold ? 60 : 34); i++) { const g = rnd(0, TAU), v = rnd(.6, 4.2) * D; dust.push({ x: mx, y: my, vx: Math.cos(g) * v, vy: Math.sin(g) * v, l: rnd(.5, 1.3), gold: gold || Math.random() < .3, s: rnd(1.5, 4) }); }
  }
  function step(now) {
    raf = 0; if (!box || !box.isConnected) return; const dt = Math.min(.04, (now - last) / 1000); last = now; T += dt;
    if (now - checked > 400) { checked = now; size(); }
    const A = [...N.values()], lab = D * .42, pad = D * .5;
    // Lights keep their distance, lines pull a little, and a pair with both thumbs down flies together.
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const p = A[i], q = A[j], dx = q.x - p.x || .1, dy = (q.y - p.y || .1) * .82, d = Math.hypot(dx, dy), near = p.pull === q.id ? D * 1.02 : D * 1.75; if (d >= near) continue;
      const f = (near - d) / near * D * 13 * dt; p.vx -= dx / d * f; p.vy -= dy / d * f; q.vx += dx / d * f; q.vy += dy / d * f;
    }
    A.forEach((n) => { n.pull = ''; });
    live.forEach((l) => { const p = N.get(l.a), q = N.get(l.b); if (!p || !q) return; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, close = l.close, rest = close ? D * 1.08 : D * 2.6, k = (close ? 9 : 1.1) * (d - rest) * dt; if (close) { p.pull = q.id; q.pull = p.id; } if (d > rest) { p.vx += dx / d * k; p.vy += dy / d * k; q.vx -= dx / d * k; q.vy -= dy / d * k; } });
    A.forEach((n) => {
      n.p += dt * .5; const drift = calm ? 0 : D * .16;
      n.vx += (Math.cos(n.p + n.y * .004) * drift + (W / 2 - n.x) * .05) * dt; n.vy += (Math.sin(n.p * 1.3 + n.x * .004) * drift + (H / 2 - n.y) * .05) * dt;
      const k = Math.exp(-dt * 1.9); n.vx *= k; n.vy *= k; n.x += n.vx * dt; n.y += n.vy * dt;
      const wall = Math.max(pad, n.wide || 0); if (n.x < wall) { n.x = wall; n.vx = Math.abs(n.vx) * .5; } if (n.x > W - wall) { n.x = W - wall; n.vx = -Math.abs(n.vx) * .5; } if (n.y < pad + 4) { n.y = pad + 4; n.vy = Math.abs(n.vy) * .5; } if (n.y > H - pad - lab) { n.y = H - pad - lab; n.vy = -Math.abs(n.vy) * .5; }
      n.hot = Math.max(0, n.hot - dt * 1.6); n.born = Math.max(0, n.born - dt * 1.8); const b = 1 - n.born, s = (1 - (1 - b) ** 3) * (1 + n.hot * .16);
      n.el.style.transform = `translate3d(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
    });
    draw(A, dt); raf = requestAnimationFrame(step);
  }
  function draw(A, dt) {
    x.clearRect(0, 0, W, H); x.lineCap = 'round';
    // Everybody's own glow, so the crowd reads as a sky.
    A.forEach((n) => { const r = D * (1 + n.hot * .7), g = x.createRadialGradient(n.x, n.y, D * .3, n.x, n.y, r); g.addColorStop(0, `rgba(255,240,205,${(.34 + n.hot * .5).toFixed(3)})`); g.addColorStop(1, 'rgba(255,240,205,0)'); x.fillStyle = g; x.beginPath(); x.arc(n.x, n.y, r, 0, TAU); x.fill(); });
    links.forEach((l, i) => {
      const p = N.get(l[0]), q = N.get(l[1]); if (!p || !q) return; const age = links.length - i, a = Math.max(.16, .95 - age * .55 / Math.max(12, N.size)), gold = l[2] >= ASK;
      x.strokeStyle = gold ? `rgba(255,209,92,${a})` : `rgba(255,255,255,${a * (.45 + l[2] * .16)})`; x.lineWidth = Math.max(1.2, D * (gold ? .05 : .018 + l[2] * .009)); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke();
    });
    live.forEach((l) => {
      const p = N.get(l.a), q = N.get(l.b); if (!p || !q) return;
      if (l.kind === 'find') { x.strokeStyle = `rgba(255,255,255,${l.close ? .95 : .5})`; x.lineWidth = Math.max(2, D * .035); x.setLineDash([.1, D * .13]); x.lineDashOffset = calm ? 0 : -T * D * .3; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); x.setLineDash([]); return; }
      x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = Math.max(2, D * .04); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke();
      if (!calm) [0, .5].forEach((o) => { const k = (T * .7 + o) % 1, z = Math.sin(k * Math.PI), u = (T * .7 + o) % 2 < 1 ? k : 1 - k; x.fillStyle = `rgba(255,209,92,${z})`; x.beginPath(); x.arc(p.x + (q.x - p.x) * u, p.y + (q.y - p.y) * u, D * .06, 0, TAU); x.fill(); });
    });
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt * (r.big ? 1.1 : 1.6); if (r.t >= 1) { rings.splice(i, 1); continue; } const o = 1 - (1 - r.t) ** 3; x.strokeStyle = r.gold ? `rgba(255,209,92,${1 - r.t})` : `rgba(255,255,255,${(1 - r.t) * .9})`; x.lineWidth = D * .06 * (1 - r.t) + 1; x.beginPath(); x.arc(r.n ? r.n.x : r.x, r.n ? r.n.y : r.y, D * (r.big ? .3 + o * 2.2 : .5 + o * .75), 0, TAU); x.stroke(); }
    for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.l -= dt; if (d.l <= 0) { dust.splice(i, 1); continue; } const k = Math.exp(-dt * 2.4); d.vx *= k; d.vy *= k; d.x += d.vx * dt; d.y += d.vy * dt; x.fillStyle = d.gold ? `rgba(255,209,92,${Math.min(1, d.l * 2)})` : `rgba(255,255,255,${Math.min(1, d.l * 2)})`; x.beginPath(); x.arc(d.x, d.y, d.s * Math.min(1, d.l * 1.6), 0, TAU); x.fill(); }
  }
  function clear() { cancelAnimationFrame(raf); raf = 0; N.forEach((n) => n.el.remove()); N.clear(); if (cv) cv.remove(); box = null; W = H = 0; rings.length = dust.length = 0; live = []; }
  return { set, clear, ring, meet, net(l, p) { links = l; live = p; } };
}
