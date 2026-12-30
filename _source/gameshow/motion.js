// Projector motion: floating answers that bump into each other, bursts, confetti and snow.
import { setTimeout, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
export const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- arena: things pop in, then drift, bounce off the walls and off each other ---------- */
export function makeArena(onPop) {
  let box = null, bodies = new Map(), raf = 0, last = 0, W = 0, H = 0, checked = 0;
  const measure = (b) => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; };
  // Shrink the type when it gets crowded, so there's always room to move and nothing sits on top of anything.
  function refit() {
    if (!box) return;
    W = box.clientWidth; H = box.clientHeight;
    let k = 1;
    for (let i = 0; i < 12; i++) {
      box.style.setProperty('--fit', k.toFixed(3)); bodies.forEach(measure);
      let area = 0, wide = 0, tall = 0; bodies.forEach((b) => { area += (b.w + 14) * (b.h + 14); wide = Math.max(wide, b.w); tall = Math.max(tall, b.h); });
      if ((area <= W * H * .5 && wide < W && tall < H) || k < .4) break;
      k *= .92;
    }
  }
  // The emptiest of a few random spots.
  function spot(b) {
    let best = null, score = -1e9;
    for (let i = 0; i < 24; i++) {
      const x = rnd(b.w / 2, Math.max(b.w / 2, W - b.w / 2)), y = rnd(b.h / 2, Math.max(b.h / 2, H - b.h / 2)); let d = 1e9;
      bodies.forEach((o) => { if (o !== b && o.x != null) d = Math.min(d, Math.max(Math.abs(o.x - x) - (o.w + b.w) / 2, Math.abs(o.y - y) - (o.h + b.h) / 2)); });
      if (d > score) { score = d; best = [x, y]; }
    }
    [b.x, b.y] = best;
  }
  function set(el, items) {
    if (el !== box) { clear(); box = el; }
    if (!box) return;
    const want = new Set(items.map((i) => i.id)), fresh = []; let changed = false;
    bodies.forEach((b, id) => { if (!want.has(id)) { b.el.remove(); bodies.delete(id); changed = true; } });
    items.forEach((it) => {
      let b = bodies.get(it.id);
      if (!b) {
        const out = document.createElement('div'); out.className = 'float'; out.dataset.id = it.id; out.innerHTML = '<div class="pop"></div>';
        box.appendChild(out);
        const a = rnd(0, TAU), v = rnd(45, 85);
        b = { el: out, in: out.firstChild, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, TAU), speed: v, html: null };
        bodies.set(it.id, b); fresh.push(b);
      }
      if (b.html !== it.html || b.size !== it.size) {
        const again = b.html !== null;
        b.html = it.html; b.size = it.size; b.in.className = `pop ${it.cls || ''}`; b.in.innerHTML = it.html; b.el.style.setProperty('--size', it.size || 1); changed = true;
        if (again) { b.in.style.animation = 'none'; void b.in.offsetWidth; b.in.style.animation = 'bumped .5s cubic-bezier(.34,1.56,.64,1)'; if (onPop) popAt(b); }
      }
    });
    if (changed) refit();
    fresh.forEach((b) => { spot(b); place(b); if (onPop) popAt(b); });
    if (!raf && bodies.size) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  function popAt(b) { const q = box.getBoundingClientRect(); onPop(q.left + b.x, q.top + b.y); }
  function place(b) { b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px,0) rotate(${(Math.sin(b.r) * 3).toFixed(2)}deg)`; }
  function step(now) {
    raf = 0; if (!box || !box.isConnected || !bodies.size) return;
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    // Plugging in a projector or going full screen changes every size: keep checking.
    if (now - checked > 400) { checked = now; let off = box.clientWidth !== W || box.clientHeight !== H; bodies.forEach((b) => { if (b.el.offsetWidth !== b.w || b.el.offsetHeight !== b.h) off = true; }); if (off) refit(); }
    const L = [...bodies.values()];
    L.forEach((b) => {
      b.r += dt * 1.3;
      const a = Math.atan2(b.vy, b.vx) + Math.sin(b.r * .7) * dt * .9, v = Math.hypot(b.vx, b.vy), s = v + (b.speed - v) * Math.min(1, dt * 1.5);
      b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; b.x += b.vx * dt; b.y += b.vy * dt;
    });
    for (let n = 0; n < 6; n++) {
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const p = L[i], q = L[j], dx = q.x - p.x, dy = q.y - p.y, ox = (p.w + q.w) / 2 + 8 - Math.abs(dx), oy = (p.h + q.h) / 2 + 8 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        // Push apart along the shorter way out, and bounce.
        if (ox < oy) { const s = dx < 0 ? -1 : 1; p.x -= s * ox * .5; q.x += s * ox * .5; if ((q.vx - p.vx) * s < 0) [p.vx, q.vx] = [q.vx, p.vx]; } else { const s = dy < 0 ? -1 : 1; p.y -= s * oy * .5; q.y += s * oy * .5; const u = (dx || p.speed - q.speed) < 0 ? -1 : 1, e = Math.min(ox, 5) * .3; p.x -= u * e; q.x += u * e; /* pinned top or bottom: slide out sideways */ if ((q.vy - p.vy) * s < 0) [p.vy, q.vy] = [q.vy, p.vy]; }
      }
      L.forEach((b) => {
        const x0 = b.w / 2, x1 = W - b.w / 2, y0 = b.h / 2, y1 = H - b.h / 2;
        if (b.x < x0) { b.x = x0; b.vx = Math.abs(b.vx); } else if (b.x > x1) { b.x = Math.max(x0, x1); b.vx = -Math.abs(b.vx); }
        if (b.y < y0) { b.y = y0; b.vy = Math.abs(b.vy); } else if (b.y > y1) { b.y = Math.max(y0, y1); b.vy = -Math.abs(b.vy); }
      });
    }
    L.forEach(place);
    raf = requestAnimationFrame(step);
  }
  function clear(leave) { cancelAnimationFrame(raf); raf = 0; if (!leave) bodies.forEach((b) => b.el.remove()); /* leave = they fade away with the screen they're on */ bodies = new Map(); box = null; }
  // Where everything is on screen right now, so the next screen can fly in from there.
  function where() { const o = {}; if (!box || !box.isConnected) return o; const q = box.getBoundingClientRect(); bodies.forEach((b, id) => { o[id] = [q.left + b.x, q.top + b.y]; }); return o; }
  addEventListener('resize', () => refit());
  return { set, clear, where };
}

// Move elements from where they were to where they are now, one after the other.
export function flyFrom(els, from) {
  els.forEach((e, i) => {
    const r = e.getBoundingClientRect(), f = from(e, i), dx = f ? f[0] - r.left - r.width / 2 : 0, dy = f ? f[1] - r.top - r.height / 2 : 60;
    e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${f ? 1.1 : .2})`, opacity: f ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 750, delay: i * 35, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'backwards' });
  });
}
// Only words count up: a bobblehead has a data-n of its own (bobble.js), and writing a number in there wipes out the whole person.
export function countUp(els, wait = 0, D = 1500) {
  const t0 = performance.now() + wait, L = [...els].filter((e) => !(e instanceof SVGElement)).map((e) => ({ e, n: +e.dataset.n || 0, a: +e.dataset.from || 0 }));
  const go = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / D)), q = 1 - (1 - k) ** 3; L.forEach(({ e, n, a }) => { e.textContent = Math.round(a + (n - a) * q).toLocaleString('en-US'); }); if (k < 1 && L.some(({ e }) => e.isConnected)) requestAnimationFrame(go); };
  requestAnimationFrame(go);
}

/* ---------- bursts and confetti, on the canvas in front ---------- */
const PAPER = ['#FFFFFF', '#FFD15C', '#FF8A7A', '#8FB8FF', '#C9A2FF', '#7FE3C0'];
// A snowflake, drawn once and stamped wherever it's needed.
function flake() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.translate(32, 32); x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; x.shadowColor = 'rgba(80,50,40,.55)'; x.shadowBlur = 5;
  for (let i = 0; i < 6; i++) { x.rotate(TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -25); x.moveTo(-8, -20); x.lineTo(0, -12); x.lineTo(8, -20); x.stroke(); }
  return c;
}
const stamps = {};
// Emoji are slow to draw as text, so each one is drawn once too.
function stampOf(e) {
  if (stamps[e]) return stamps[e];
  if (e === '*') return (stamps[e] = flake());
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 48, 52);
  return (stamps[e] = c);
}
export function makeFx(c, petals, words) { // petals = colours, for a burst of those instead of paper. words = what they never fly in front of
  let W = [], seen = 0; const look = (t) => { if (words && t - seen > 120) { seen = t; W = [...document.querySelectorAll(words)].map((e) => e.getBoundingClientRect()).filter((r) => r.width); } }, over = (q) => W.some((r) => q.x > r.left - 14 && q.x < r.right + 14 && q.y > r.top - 12 && q.y < r.bottom + 12);
  const x = c.getContext('2d'); let P = [], raf = 0, last = 0, rain = 0;
  const size = () => { c.width = innerWidth; c.height = innerHeight; }; size(); addEventListener('resize', size);
  const add = (o) => { if (P.length < 460) P.push(Object.assign({ w: rnd(6, 12), h: rnd(8, 16), r: rnd(0, TAU), vr: rnd(-7, 7), p: rnd(0, TAU), c: (petals || PAPER)[Math.floor(rnd(0, (petals || PAPER).length))] }, o)); };
  function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function burst(px, py, n = 14, power = 1) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(120, 420) * power; add({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * power, g: 620, life: rnd(.6, 1.2) * Math.max(1, power) }); } go(); }
  // Paper shot up out of a bottom corner: side 0 = left, 1 = right.
  function cannon(side, n = 60) { const W = c.width, H = c.height; for (let i = 0; i < n; i++) { const a = rnd(.95, 1.5), v = rnd(.55, 1.5) * H; add({ x: side ? W + 10 : -10, y: H + 10, vx: Math.cos(a) * v * (side ? -1.5 : 1.5), vy: -Math.sin(a) * v, g: H * .95, w: rnd(8, 16), h: rnd(10, 22), life: rnd(1.6, 2.8) }); } go(); }
  function loop(t) {
    raf = 0; const dt = Math.min(.04, (t - last) / 1000); last = t; look(t);
    x.clearRect(0, 0, c.width, c.height);
    if (rain && P.length < 240) for (let i = 0; i < 4; i++) add({ x: rnd(0, c.width), y: -20, vx: rnd(-30, 30), vy: rnd(130, 300), g: 0, life: 12 });
    P = P.filter((q) => (q.life -= dt) > 0 && q.y < c.height + 30);
    P.forEach((q) => { q.vy += q.g * dt; q.x += (q.vx + Math.sin(q.p) * 30) * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.p += dt * 3; if (words) { q.a = over(q) ? 0 : Math.min(1, (q.a || 0) + dt * 6); if (!q.a) return; } x.save(); x.globalAlpha = Math.min(1, q.life * 3) * (words ? q.a : 1); x.translate(q.x, q.y); x.rotate(q.r); if (q.im) x.drawImage(q.im, -q.w / 2, -q.w / 2, q.w, q.w); else if (q.dot) { x.fillStyle = '#FFFBF3'; x.beginPath(); x.arc(0, 0, q.w, 0, TAU); x.fill(); } else { x.scale(1, Math.cos(q.p * (petals ? .7 : 1.6))); x.fillStyle = q.c; if (petals) { const w = q.w * 1.3, h = q.h * .9; x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(0, -h * 1.3, w, 0); x.quadraticCurveTo(0, h * 1.3, -w, 0); x.fill(); } else x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); } x.restore(); });
    if (P.length || rain) raf = requestAnimationFrame(loop);
  }
  // Snowflakes flying out of a point.
  function flakes(px, py, n = 9) { if (calm) return; const im = stampOf('*'); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(90, 330); add({ im, w: rnd(16, 38), x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 260, vr: rnd(-3, 3), life: rnd(.7, 1.4) }); } go(); }
  // Emoji tumbling down from the top.
  function shower(e, n = 26) { if (calm) return; const im = stampOf(e); for (let i = 0; i < n; i++) add({ im, w: rnd(.03, .06) * c.width, x: rnd(0, c.width), y: -rnd(40, c.height * .9), vx: rnd(-20, 20), vy: rnd(280, 460), g: 160, vr: rnd(-1.6, 1.6), life: 5 }); go(); }
  // Snow kicked up behind something moving right.
  function spray(px, py, n = 3) { if (calm || P.length > 260) return; for (let i = 0; i < n; i++) add({ dot: true, w: rnd(1.5, 4.5), x: px, y: py, vx: -rnd(60, 240), vy: -rnd(20, 150), g: 420, life: rnd(.3, .65) }); go(); }
  // A gust of snow blowing across the whole screen.
  function gust(n = 60) { if (calm) return; for (let i = 0; i < n; i++) add({ dot: true, w: rnd(2, 6), x: -rnd(0, c.width * .5), y: rnd(-40, c.height), vx: rnd(1.3, 2.3) * c.width, vy: rnd(-40, 120), g: 0, life: 1.1 }); go(); }
  return { burst, cannon, flakes, shower, spray, gust, rain(on) { rain = on ? 1 : 0; if (on) go(); else P = P.filter((q) => q.g); } };
}
// Quiet snow behind everything.
export function snow(c) {
  const x = c.getContext('2d'); let F = [], more = 0;
  const size = () => { c.width = innerWidth / 2; c.height = innerHeight / 2; F = Array.from({ length: 190 }, () => ({ x: rnd(0, c.width), y: rnd(0, c.height), r: rnd(.7, 2.4), v: rnd(8, 26), p: rnd(0, TAU) })); };
  size(); addEventListener('resize', size); let last = performance.now();
  (function loop(t) { const dt = Math.min(.05, Math.max(0, ((t || last) - last) / 1000)); last = t || last; x.clearRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(255,251,243,.5)'; x.beginPath(); F.forEach((f, i) => { if (i >= (more ? 190 : 70)) return; f.y += f.v * (more ? 2 : 1) * dt; f.p += dt; f.x += Math.sin(f.p) * 8 * dt; if (f.y > c.height + 4) { f.y = -4; f.x = rnd(0, c.width); } x.moveTo(f.x + f.r, f.y); x.arc(f.x, f.y, f.r, 0, TAU); }); x.fill(); requestAnimationFrame(loop); })();
  return (on) => { more = on ? 1 : 0; };
}

/* ---------- the big moments ---------- */
// A number or a word that slams in and leaves again. It never takes a tap.
export function slam(host, text, ms = 560, cls = '') {
  if (!host) return;
  const e = document.createElement('div'); e.className = `slam ${cls}`; e.innerHTML = `<b>${text}</b>`; host.appendChild(e);
  // Comes into focus, holds, and falls back out of focus.
  const b = e.firstChild; if (b.animate && !calm) b.animate([{ transform: 'scale(.7)', opacity: 0, filter: 'blur(18px)' }, { transform: 'scale(1.04)', opacity: 1, filter: 'blur(0)', offset: .2, easing: 'ease-out' }, { transform: 'scale(1)', opacity: 1, filter: 'blur(0)', offset: .34 }, { transform: 'scale(1)', opacity: 1, filter: 'blur(0)', offset: .76, easing: 'ease-in' }, { transform: 'scale(.9)', opacity: 0, filter: 'blur(14px)' }], { duration: ms, easing: 'ease-out', fill: 'both' });
  setTimeout(() => e.remove(), ms);
}
// Points on the move: gold coins that fly from one place to another, in an arc.
export function coins(from, to, n = 16) {
  if (!from || !to || calm || !from.animate) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return;
  const mid = (r) => [r.left + r.width / 2, r.top + r.height / 2], [x0, y0] = mid(a), [x1, y1] = mid(b), lift = Math.max(70, Math.abs(x1 - x0) * .28), size = Math.max(16, Math.min(innerWidth, innerHeight) * .032);
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'), j = () => (Math.random() - .5), sx = x0 + j() * a.width * .5, sy = y0 + j() * a.height * .4, ex = x1 + j() * b.width * .5, ey = y1 + j() * b.height * .3, at = (x, y, s, r) => `translate(${x}px,${y}px) scale(${s}) rotateY(${r}deg)`;
    e.className = 'coin'; e.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px`; document.body.append(e);
    e.animate([{ transform: at(sx, sy, .3, 0), opacity: 0 }, { transform: at(sx, sy, 1.1, 180), opacity: 1, offset: .14, easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: at((sx + ex) / 2, Math.min(sy, ey) - lift * (.7 + Math.random() * .6), 1.2, 540), opacity: 1, offset: .55, easing: 'cubic-bezier(.4,0,.7,1)' }, { transform: at(ex, ey, .9, 900), opacity: 1, offset: .94 }, { transform: at(ex, ey, .2, 940), opacity: 0 }], { duration: 1150 + Math.random() * 250, delay: i * 38, fill: 'both' }).onfinish = () => e.remove();
  }
}
// A title that lands one letter at a time. Words never break in the middle.
export function letters(h) {
  if (!h || calm) return;
  const words = h.textContent.split(' '); let i = 0; h.textContent = '';
  words.forEach((w, n) => { if (n) h.append(' '); const o = document.createElement('span'); o.className = 'wd'; [...w].forEach((c) => { const l = document.createElement('i'); l.className = 'lt1'; l.style.setProperty('--n', i++); l.textContent = c; o.append(l); }); h.append(o); });
}
