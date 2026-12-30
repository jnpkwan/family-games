// The picture in Seek: draws a scene on a canvas, moves what moves in it, and lets you drag it around and tap things.
// Everything's place comes from the room's clock, so it's the same on every phone.
import { setTimeout, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { landOf, baseOf } from './seek-scenes.js';
import { W, H } from './seek-kit.js';

const S = Math.sin, TAU = Math.PI * 2, PAD = 4, SIDE = 2048;

/* ---------- drawing everything once, onto a few big sheets ---------- */
const picture = (svg, pw, ph) => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); i.onload = () => { const k = document.createElement('canvas'); k.width = pw; k.height = ph; k.getContext('2d').drawImage(i, 0, 0, pw, ph); URL.revokeObjectURL(u); ok(k); }; i.onerror = no; i.src = u; });
// L = what's in the scene. sharp = how many pixels go into one unit. go = whether anybody still wants it.
export async function bake(L, sharp, go = () => true) {
  const at = new Map(), all = []; L.forEach((it) => { if (!it.a) return; const o = at.get(it.a); if (o) { o.s = Math.max(o.s, it.s); return; } const s = { a: it.a, bw: it.w + PAD * 2, up: it.h + PAD, bh: it.h + it.d + PAD * 2, s: it.s }; at.set(it.a, s); all.push(s); });
  all.forEach((s) => { s.k = Math.min(s.s * sharp, SIDE / s.bw, SIDE / s.bh); s.pw = Math.ceil(s.bw * s.k); s.ph = Math.ceil(s.bh * s.k); }); all.sort((a, b) => b.ph - a.ph);
  const pages = []; let pg = null, x = 0, y = 0, row = 0; all.forEach((s) => { if (pg && x + s.pw > SIDE) { x = 0; y += row; row = 0; } if (!pg || y + s.ph > SIDE) { pg = []; pages.push(pg); x = y = row = 0; } s.p = pages.length - 1; s.x = x; s.y = y; x += s.pw + 1; row = Math.max(row, s.ph + 1); pg.push(s); pg.h = y + row; });
  const sheets = []; for (const g of pages) { if (!go()) { sheets.forEach(drop); return null; } const ph = Math.min(SIDE, g.h); sheets.push(await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE}" height="${ph}" viewBox="0 0 ${SIDE} ${ph}">${g.map((s) => `<svg x="${s.x}" y="${s.y}" width="${s.pw}" height="${s.ph}" overflow="hidden"><g transform="scale(${s.k}) translate(${s.bw / 2} ${s.up})">${s.a}</g></svg>`).join('')}</svg>`, SIDE, ph)); g.forEach((s) => { s.cv = sheets[sheets.length - 1]; }); }
  return { at, sheets };
}
export async function floor(w, k) { const out = [], n = 2, pw = Math.round(W / n * k), ph = Math.round(H * k), art = landOf(w); for (let i = 0; i < n; i++) out.push(await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${i * W / n} 0 ${W / n} ${H}">${art}</svg>`, pw, ph)); return out; }
// The same again but sharper, for the part somebody has zoomed in on. B = the sheets for the whole scene: only what can be better than there is drawn again.
async function closeUp(name, L, B, x0, y0, x1, y1, sharp, go) {
  const X = Math.max(0, x0), Y = Math.max(0, y0), w = Math.min(W, x1) - X, h = Math.min(H, y1) - Y, k = Math.min(sharp, SIDE / w, SIDE / h), land = await picture(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="${X} ${Y} ${w} ${h}">${landOf(name)}</svg>`, Math.round(w * k), Math.round(h * k)); if (!go()) { drop(land); return null; }
  const more = await bake(L.filter((it) => { const s = B.at.get(it.a); return s && meets(it, x0, y0, x1, y1) && Math.min(it.s * sharp, SIDE / s.bw, SIDE / s.bh) > s.k * 1.2; }), sharp, go); if (!more || !go()) { drop(land); if (more) more.sheets.forEach(drop); return null; }
  return { land, x: X, y: Y, w, h, x0, y0, x1, y1, sharp, at: new Map([...B.at, ...more.at]), sheets: more.sheets };
}
const drop = (cv) => { cv.width = cv.height = 0; }; // an iPhone only gives back a picture's memory when it's made empty

/* ---------- where things are right now ---------- */
export function pose(it, t) {
  const q = t + it.ph; switch (it.m) {
    case 'turn': return [it.x, it.y, t * .1]; case 'orbit': { const a = t * .1 + it.k * TAU; return [it.x + Math.cos(a) * it.R, it.y + S(a) * it.R, S(q) * .05]; }
    case 'swing': return [it.x, it.y, S(q * 1.3) * (it.h > 100 ? .16 : .05)]; case 'float': return [it.x + S(q * .4) * 5, it.y + S(q * .9) * 2.5, S(q * .7) * .025]; case 'bob': return [it.x, it.y + S(t * 1.6 + it.ph) * 11, 0]; case 'sway': return [it.x, it.y, S(q * .9) * .014];
  }
  // Rush hour: back and forth past where they'd stand, with a little hop at every step.
  if (it.rush) return [it.x + rushX(it, t), it.y - Math.abs(S(t * 7 + it.ph)) * 5 * it.s, S(t * 7 + it.ph) * .06];
  return it.slot ? [it.x, it.y, S(q * 1.4) * .03] : [it.x, it.y, 0];
}
const PACE = 58, rushX = (it, t) => PACE * S(t * it.rush + it.ph * 5);
export function put(g, it, t, B, big = 1, up = 0) { const s = B.at.get(it.a); if (!s) return; const [x, y, a] = pose(it, t), f = it.f * it.s * big; g.save(); g.translate(x, y - up); if (a) g.rotate(a); g.scale(f, it.s * big); g.drawImage(s.cv, s.x, s.y, s.pw, s.ph, -s.bw / 2, -s.up, s.bw, s.bh); g.restore(); }
export const meets = (o, x0, y0, x1, y1) => o.x + o.w * o.s / 2 > x0 && o.x - o.w * o.s / 2 < x1 && o.y + o.d * o.s > y0 && o.y - o.h * o.s < y1;
const INSIDE = /hotel|barn|lodge|museum|house|attic|loft|roof|seats|stall|stage|train|wagons|cable|castle/;
export function paint(g, L, t, B, land, x0, y0, x1, y1, not = -1, near = null) {
  if (land) land.forEach((q, i) => g.drawImage(q, i * W / 2, 0, W / 2 + .5, H)); if (near) g.drawImage(near.land, near.x, near.y, near.w, near.h); if (!B) return;
  g.fillStyle = 'rgba(50,40,30,.16)'; g.beginPath(); for (const it of L) if (it.slot && it.a && !it.m && it.z - it.y < 40 && it.y - it.z < 40 && !INSIDE.test(it.slot.area) && meets(it, x0, y0, x1, y1)) { const w = Math.min(34, it.w * it.s * .36), x = it.x + (it.rush ? rushX(it, t) : 0); g.moveTo(x + w + 3, it.y); g.ellipse(x + 3, it.y, w, 4.5, 0, 0, TAU); } g.fill();
  for (const it of L) { const m = it.m === 'orbit' ? 200 : it.rush ? PACE + 14 : 14; if (it.a && it.i !== not && meets(it, x0 - m, y0 - m, x1 + m, y1 + m)) put(g, it, t, B); }
}

/* ---------- the view ---------- */
// o = { now, calm, seen: is anybody looking, wide: shows the whole width and wanders (the big screen), lid, foot and side: how much of the top, the bottom and the right something lies over, tap(list, x, y) }
const MOST = 3.2; // how far in you can go, from the size it starts at
export function makeView(cv, o) {
  const c = cv.getContext('2d', { alpha: false }), cam = { x: W / 2, y: 1100, z: 1 }; let w = 0, h = 0, dpr = 1, z0 = 1, sc = null, want = null, B = null, land = null, tw = '', turned = false, raf = 0, dead = false, ask = 0, busy = false, gone = 0;
  let close = null, closing = false, still = 0, kept = 0; // close = the sharper pictures of what's zoomed in on. kept = how far this player had zoomed
  let light = null, held = null, up = 0, ran = [], runner = null; const WHAT = ['a', 'w', 'h', 'd', 'o', 'who', 'find', 'near'];
  let vx = 0, vy = 0, flight = null, spot = -1, spotAt = 0, puffs = [], last = 0, drawn = 0, wander = 0; const mine = new Set(), fingers = new Map();
  const lid = () => (o.lid ? o.lid() : 0), foot = () => (o.foot ? o.foot() : 0), side = () => (o.side ? o.side() : 0), flipped = () => (tw === 'flip') !== turned, least = () => (w > h ? w / W : Math.max(w / W, Math.min(.36, h / H)));
  const mid = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  function clamp() { cam.z = Math.max(least(), Math.min(o.wide ? z0 * 2.1 : z0 * MOST, cam.z)); const hw = w / 2 / cam.z, hh = h / 2 / cam.z, [a, b] = flipped() ? [foot(), lid()] : [lid(), foot()], e = side() / cam.z, [l, q] = flipped() ? [e, 0] : [0, e]; cam.x = mid(cam.x, hw - l, W - hw + q); cam.y = mid(cam.y, hh - a / cam.z, H - hh + b / cam.z); }
  function size() {
    if (!cv.offsetWidth) return; w = cv.offsetWidth; h = cv.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const was = z0; z0 = o.wide ? Math.max(w / W, Math.min(1, w / W * 1.5)) : Math.max(.8, Math.min(1.3, Math.sqrt(w * h / 38e4))); cam.z = cam.z / was * z0; clamp(); if (!dead) draw();
  }
  const ro = new ResizeObserver(size); ro.observe(cv);
  const now = () => (o.calm ? 0 : (o.now() / 1000) % 864000);
  function world() { c.setTransform(dpr, 0, 0, dpr, 0, 0); if (flipped()) { c.translate(w, h); c.scale(-1, -1); } c.translate(w / 2, h / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }
  function draw() {
    if (!w) return; const [top, low] = sc ? baseOf(sc.place) : ['#A6D672', '#A6D672']; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = low; c.fillRect(0, 0, w, h); if (!sc) return; const t = now(), hw = w / 2 / cam.z, hh = h / 2 / cam.z; world(); c.fillStyle = top; c.fillRect(-900, -3000, W + 1800, 3020);
    const D = close || B; paint(c, sc.L, t, D, land, cam.x - hw, cam.y - hh, cam.x + hw, cam.y + hh, spot, close);
    // Beside the scene, where the bar stands when an iPhone is held sideways, the ground and the sky go on.
    if (land && side()) land.forEach((q, i) => c.drawImage(q, i ? q.width - 2 : 0, 0, 2, q.height, i ? W - 1 : -399, 0, 400, H)); if (!B) return;
    if (runner) { const it = runner, k = Math.min(1, (performance.now() - it.at) / it.ms), hop = Math.abs(S(k * Math.PI * it.hops)); put(c, Object.assign({}, it, { x: it.x0 + (it.x1 - it.x0) * k, y: it.y0 + (it.y1 - it.y0) * k, m: '', slot: null }), t, D, 1.15, hop * 34); }
    // Lights out: only what's in the light can be seen. It flickers before it goes.
    if (tw === 'dark' && spot < 0 && !lit()) { const [x, y] = light || [w / 2, (h - foot() + lid()) / 2], r = beam(); c.setTransform(dpr, 0, 0, dpr, 0, 0); const m = c.createRadialGradient(x, y, r * .55, x, y, r); m.addColorStop(0, 'rgba(8,9,26,0)'); m.addColorStop(.7, 'rgba(8,9,26,.55)'); m.addColorStop(1, 'rgba(8,9,26,.985)'); c.fillStyle = m; c.fillRect(0, 0, w, h); world(); }
    const at = performance.now(); mine.forEach((i) => { if (i !== spot) ring(sc.L[i], t, 1); });
    if (spot >= 0) { const k = Math.min(1, (at - spotAt) / 500), it = sc.L[spot], [x, y] = pose(it, t), R = radius(it); put(c, it, t, D); c.fillStyle = tw === 'dark' ? `rgba(8,9,26,${.86 + .08 * k})` : `rgba(24,16,20,${.6 * k})`; c.beginPath(); c.rect(-3000, -3000, 9000, 9000); c.arc(x, y - it.h * it.s / 2, R * (2.4 - 1.4 * k), 0, TAU, true); c.fill(); put(c, it, t, D, 1 + .16 * k, o.calm ? 0 : Math.abs(S((at - spotAt) / 260)) * 9 * k); ring(it, t, 2.4 - 1.4 * k); }
    puffs = puffs.filter((q) => { const k = (at - q.at) / (q.dust ? 620 : q.good ? 900 : 480); if (k >= 1) return false; if (k < 0) return true; if (q.dust) { c.globalAlpha = .75 * (1 - k); c.fillStyle = '#fff'; c.beginPath(); [-1, 0, 1].forEach((i) => { const X = q.x + i * (9 + 12 * k), Y = q.y - 4 - (i ? 4 : 10) * k; c.moveTo(X + 7 + 6 * k, Y); c.arc(X, Y, 7 + 6 * k, 0, TAU); }); c.fill(); c.globalAlpha = 1; return true; } if (q.good) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, d = (18 + 74 * (1 - (1 - k) ** 3)) / cam.z; c.fillStyle = ['#fff', '#C7E64F', '#FF8DBF', '#2C74E8'][i % 4]; c.globalAlpha = 1 - k * k; c.beginPath(); c.arc(q.x + Math.cos(a) * d, q.y + S(a) * d, (7 - 4 * k) / cam.z, 0, TAU); c.fill(); } } else { const e = 15 / cam.z; c.globalAlpha = 1 - k * k; [['#fff', 10], ['#E5342B', 5.5]].forEach(([f, b]) => { c.strokeStyle = f; c.lineWidth = b / cam.z; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x - e, q.y - e); c.lineTo(q.x + e, q.y + e); c.moveTo(q.x + e, q.y - e); c.lineTo(q.x - e, q.y + e); c.stroke(); }); } c.globalAlpha = 1; return true; });
  }
  const beam = () => Math.min(w, h - foot() - lid()) * (o.wide ? .26 : .34), lit = () => { const k = performance.now() - up; return k < 0 && !(k > -340 && k < -250) && !(k > -140 && k < -80); };
  const radius = (it) => Math.max(it.w, it.h) * it.s * .5 + 11;
  function ring(it, t, k) { const [x, y] = pose(it, t); [['rgba(30,20,20,.35)', 11], ['#fff', 7]].forEach(([f, b]) => { c.strokeStyle = f; c.lineWidth = b / cam.z; c.beginPath(); c.arc(x, y - it.h * it.s / 2, radius(it) * k, 0, TAU); c.stroke(); }); }
  const blur = () => { if (close) { close.sheets.forEach(drop); drop(close.land); close = null; } };
  // Once the picture has stopped moving, what's on the screen is drawn again as sharp as this zoom needs.
  async function sharpen(at) {
    if (closing || !B || o.wide) return; const need = Math.min(4, cam.z * dpr), hw = w / 2 / cam.z, hh = h / 2 / cam.z, x0 = Math.max(0, cam.x - hw), y0 = Math.max(0, cam.y - hh), x1 = Math.min(W, cam.x + hw), y1 = Math.min(H, cam.y + hh);
    if (need < z0 * dpr * 1.3) return blur(); if (close && close.sharp > need * .8 && x0 >= close.x0 && y0 >= close.y0 && x1 <= close.x1 && y1 <= close.y1) return; if (at - still < 160) return;
    closing = true; const n = ask, go = () => n === ask && !dead && !!B, mx = hw * .4, my = hh * .4; try { const q = await closeUp(want.name, sc.L, B, x0 - mx, y0 - my, x1 + mx, y1 + my, need, go); if (q && go()) { blur(); close = q; draw(); } else if (q) { q.sheets.forEach(drop); drop(q.land); } } catch { still = performance.now() + 3000; /* it stays a little soft for now */ } closing = false;
  }
  const free = () => { blur(); if (B) B.sheets.forEach(drop); if (land) land.forEach(drop); B = land = null; };
  // Draws the sheets. It waits until somebody's looking, and lets go of them when nobody is, because two full scenes are a lot for a phone.
  async function load() {
    if (busy || B || !want) return; busy = true; const n = ask, me = want, go = () => n === ask && !dead, sharp = o.wide ? Math.min(1.6, Math.max(1, z0 * dpr * 1.1)) : Math.min(1.5, z0 * dpr);
    try { const g = await floor(me.name, o.wide ? 1.1 : 1.2); if (go()) { land = g; draw(); const b = await bake(me.sc.L, sharp, go); if (b && go()) { B = b; draw(); if (o.ready) o.ready(); } else if (b) b.sheets.forEach(drop); } else g.forEach(drop); } catch { /* the next look tries again */ } busy = false;
  }
  function loop(at) {
    if (dead) return; if (!cv.isConnected) return stop(); raf = requestAnimationFrame(loop); const dt = Math.min(50, at - last || 16); last = at;
    if (document.hidden || (o.seen && !o.seen())) { if (B && !busy && (gone = gone || at) && at - gone > 2500) free(); return; } gone = 0; if (!B) load(); if (fingers.size || flight || Math.abs(vx) > .02 || Math.abs(vy) > .02) still = at; sharpen(at);
    // A finger held near the edge takes the light, and the view, further that way.
    if (held && tw === 'dark' && !flight && spot < 0) { const z = 74, pull = (v, n) => (v < z ? (v - z) / z : v > n - z ? (v - n + z) / z : 0), f = foot(); cam.x += pull(held[0], w - side()) * dt * .75 / cam.z; cam.y += pull(held[1] - lid(), h - f - lid()) * dt * .75 / cam.z; clamp(); }
    if (tw === 'dark' && o.wide) light = [w * (.5 + .36 * S(at / 2900)), lid() + (h - lid()) * (.46 + .3 * S(at / 2100 + 1))];
    if (flight) { const k = Math.min(1, Math.max(0, performance.now() - flight.at) / flight.ms), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; ['x', 'y', 'z'].forEach((q) => { cam[q] = flight.a[q] + (flight.b[q] - flight.a[q]) * e; }); clamp(); if (k >= 1) flight = null; }
    else if (o.wide && spot < 0) { if (!o.calm) { wander += dt / 1000; cam.z = z0; const over = lid() / cam.z, y0 = h / 2 / cam.z - over, y1 = H - h / 2 / cam.z, x0 = w / 2 / cam.z, x1 = W - x0; cam.y = y0 + (y1 - y0) * (.5 - .5 * Math.cos(wander * .13)); cam.x = x0 + (x1 - x0) * (.5 + .5 * S(wander * .083)); clamp(); } }
    else if (!fingers.size && (Math.abs(vx) > .01 || Math.abs(vy) > .01)) { cam.x -= vx * dt; cam.y -= vy * dt; const f = Math.pow(.9955, dt); vx *= f; vy *= f; clamp(); }
    // While nobody drags it, half the frames will do. It's easier on the battery.
    else if (!fingers.size && !puffs.length && !runner && !(tw === 'dark' && at - lastMove < 200) && spot < 0 && at - drawn < (o.calm ? 250 : 30)) return; drawn = at; draw();
  }
  const local = (e) => { const r = cv.getBoundingClientRect(), k = cv.offsetWidth / (r.width || 1); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const toWorld = (x, y) => { const s = flipped() ? -1 : 1; return [cam.x + s * (x - w / 2) / cam.z, cam.y + s * (y - h / 2) / cam.z]; };
  // Everything under a finger, with a little room around it.
  function under(X, Y) { const t = now(), m = 9 / cam.z; return sc.L.filter((it) => { if (!it.a) return false; const [x, y] = pose(it, t); return Math.abs(X - x) < it.w * it.s / 2 + m && Y > y - it.h * it.s - m && Y < y + m; }); }
  let moved = 0, lastMove = 0;
  // Zooms to z and keeps the spot that was under one point of the screen under another: p = where it was, q = where it goes.
  function zoom(z, p, q = p) { const [X, Y] = toWorld(...p); cam.z = z; clamp(); const [x, y] = toWorld(...q); cam.x += X - x; cam.y += Y - y; clamp(); kept = cam.z; flight = null; vx = vy = 0; }
  const pair = () => { const [a, b] = [...fingers.values()]; return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], gap: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
  function down(e) { if (o.wide || !sc) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ } fingers.set(e.pointerId, local(e)); vx = vy = 0; held = null; if (spot < 0) flight = null; if (fingers.size === 1) moved = 0; else moved = 99; lastMove = performance.now(); }
  // In the dark a finger is the light. A mouse is the light by itself, and drags as always.
  const torch = (e) => tw === 'dark' && e.pointerType !== 'mouse';
  function drag(e) {
    if (tw === 'dark' && e.pointerType === 'mouse') { light = local(e); lastMove = performance.now(); }
    const p = fingers.get(e.pointerId); if (!p) return; const was = fingers.size > 1 ? pair() : null, q = local(e), s = flipped() ? -1 : 1, dx = (q[0] - p[0]) * s, dy = (q[1] - p[1]) * s; fingers.set(e.pointerId, q); moved += Math.hypot(dx, dy); if (spot >= 0 || moved < 10) return; if (torch(e) && fingers.size === 1) { if (flight) return; held = q; light = [q[0], q[1] - 44]; lastMove = performance.now(); return; } held = null; if (was) { const is = pair(); lastMove = performance.now(); return zoom(cam.z * is.gap / was.gap, was.at, is.at); } const at = performance.now(), dt = Math.max(4, at - lastMove); lastMove = at;
    cam.x -= dx / cam.z; cam.y -= dy / cam.z; vx = vx * .5 + dx / cam.z / dt * .5; vy = vy * .5 + dy / cam.z / dt * .5; clamp();
  }
  function lift(e) { if (!fingers.delete(e.pointerId)) return; held = null; if (tw === 'dark' && moved < 10) { light = local(e); lastMove = performance.now(); } if (performance.now() - lastMove > 90) vx = vy = 0; if (moved < 10 && e.type === 'pointerup' && spot < 0 && B && o.tap) { const [X, Y] = toWorld(...local(e)); o.tap(under(X, Y), X, Y); } }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', drag); cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
  cv.addEventListener('wheel', (e) => { if (o.wide || spot >= 0) return; e.preventDefault(); const s = flipped() ? -1 : 1; if (e.ctrlKey) zoom(cam.z * Math.exp(-e.deltaY * .01), local(e)); else { cam.x += s * e.deltaX / cam.z; cam.y += s * e.deltaY / cam.z; } flight = null; clamp(); }, { passive: false });
  // A Mac's trackpad in Safari has its own way of saying it's being pinched. An iPhone says it too, but there the fingers have already done it.
  let pinch = 1; cv.addEventListener('gesturestart', (e) => { e.preventDefault(); pinch = 1; }); cv.addEventListener('gesturechange', (e) => { e.preventDefault(); if (o.wide || !sc || spot >= 0 || fingers.size) return; zoom(cam.z * e.scale / pinch, local(e)); pinch = e.scale; });
  const go = (x, y, z, ms) => { const a = Object.assign({}, cam); vx = vy = 0; Object.assign(cam, { x, y, z }); clamp(); const b = Object.assign({}, cam); if (o.calm || !ms) { flight = null; return; } Object.assign(cam, a); flight = { a, b, at: performance.now(), ms }; };
  // Puts back whoever ran off, so the scene is as it was the next time it's shown.
  function back() { ran.splice(0).reverse().forEach(([it, was]) => WHAT.forEach((k, i) => { it[k] = was[i]; })); runner = null; if (sc) sc.L.forEach((it) => { it.rush = 0; }); }
  function stop() { dead = true; back(); cancelAnimationFrame(raf); ro.disconnect(); free(); }
  size(); raf = requestAnimationFrame(loop);
  return {
    // The + and − buttons: closer to the middle of what can be seen, or back.
    step(n) { if (!sc || o.wide || spot >= 0) return; const a = Object.assign({}, cam); if (flight) Object.assign(cam, flight.b); zoom(cam.z * n, [(w - side()) / 2, (lid() + h - foot()) / 2]); const b = Object.assign({}, cam); Object.assign(cam, a); go(b.x, b.y, b.z, 240); },
    ends: () => { const z = flight ? flight.b.z : cam.z; return [z <= least() * 1.01, z >= z0 * MOST * .99]; },
    stop, move: (dx, dy) => { const s = flipped() ? -1 : 1; go(cam.x + s * dx / cam.z, cam.y + s * dy / cam.z, cam.z, 260); },
    // Puts up a scene. first = where the first clue is, so nobody starts on top of it. from = comes in from high up, so everybody sees what there is.
    show(scene, twist, first, from) { const name = scene.place, seed = scene.no; ask++; back(); tw = twist || ''; turned = false; if (tw === 'rush') scene.L.forEach((it) => { if (it.slot && it.a && !it.m && !INSIDE.test(it.slot.area)) it.rush = .55 + (it.ph % 1) * .5; }); light = held = null; up = from && tw === 'dark' ? performance.now() + (o.calm ? 1500 : 3000) : 0; free(); kept = 0; sc = scene; want = { name, sc }; spot = -1; mine.clear(); if (!w) size(); if (!o.wide && w) { const f = sc.L[first] || { x: 0, y: 0 }, s = [[520, 800], [1400, 1150], [2300, 1150], [600, 1500], [2200, 1550], [1400, 1650]].map((a) => [Math.hypot(a[0] - f.x, a[1] - f.y), a]).filter((a) => a[0] > 900), [x, y] = s[seed % s.length][1]; go(x, y, z0, 0); if (from && !o.calm) { const b = Object.assign({}, cam); cam.z = least(); clamp(); flight = { a: Object.assign({}, cam), b, at: performance.now() + 1500, ms: 1700 }; } } load(); },
    spot(i, ms = 750) { if (i === spot) return; spot = i; if (i < 0) { if (o.wide) wander = 0; else go(cam.x, cam.y, kept || z0, 500); return; } spotAt = performance.now(); const it = sc.L[i], z = o.wide ? Math.min(2, z0 * 1.7) : z0 * 1.35; go(it.x + (flipped() ? -1 : 1) * side() / 2 / z, it.y - it.h * it.s / 2 + (flipped() ? -1 : 1) * (foot() - lid()) / 2 / z, z, ms); },
    // Runs from one hiding place to the other. then = it's there.
    run(i, j, then, now_) { const A = sc.L[i], C = sc.L[j], keep = (it) => WHAT.map((k) => it[k]), a = keep(A), far = Math.hypot(C.x - A.x, C.y - A.y); ran.push([A, a], [C, keep(C)]); const me = Object.assign({}, A); A.a = ''; A.find = undefined; const land_ = () => { WHAT.forEach((k, n) => { C[k] = a[n]; }); runner = null; if (then) then(); }; if (now_ || o.calm) return land_(); const ms = Math.max(850, far * 1.25), hops = Math.round(far / 85); runner = Object.assign(me, { x0: A.x, y0: A.y, x1: C.x, y1: C.y, at: performance.now(), ms, hops, f: C.x < A.x ? -1 : 1 }); const s0 = sc; for (let k = 0; k < hops; k++) puffs.push({ dust: 1, x: A.x + (C.x - A.x) * k / hops, y: A.y + (C.y - A.y) * k / hops, at: performance.now() + ms * k / hops }); setTimeout(() => { if (!dead && sc === s0 && runner) land_(); }, ms); },
    // Turns the whole picture on its head, or back, around the middle of the screen.
    turn(on) { if (on === turned || !sc) return; turned = on; vx = vy = 0; clamp(); draw(); if (!o.calm) cv.animate([{ transform: 'rotate(180deg)' }, { transform: 'rotate(20deg) scale(.94)', offset: .7 }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); },
    near: (i, X, Y) => { const it = sc.L[i], [x, y] = pose(it, now()); return Math.hypot(X - x, Y - (y - it.h * it.s / 2)) * Math.min(cam.z, z0) < 78; },
    mark(i) { if (i < 0) mine.clear(); else mine.add(i); }, puff: (x, y, good) => puffs.push({ x, y, good, at: performance.now() }), get scene() { return sc; }, at: (i) => { const it = sc.L[i], [x, y] = pose(it, now()), s = flipped() ? -1 : 1; return [w / 2 + s * (x - cam.x) * cam.z, h / 2 + s * (y - it.h * it.s / 2 - cam.y) * cam.z]; }, ready: () => !!B, zoomed: () => kept > 0, sharp: () => !!close, cam
  };
}
