// The paint around an Easel drawing. Drops fly off the pencil, land on the wall behind everything, run down a little and dry up.
// One canvas for the whole page, behind it (the big screen and every phone have their own). It only works while there's paint to move.
import { setTimeout, requestAnimationFrame, performance } from './pause.js';
import { COLORS, RUBBER } from './doodle-rules.js';

const rnd = (a, b) => a + Math.random() * (b - a), HOLD = 7, DRY = 5, MOST = 34; // seconds a splash stays, seconds it takes to fade, how many at once
/** One splash, drawn once: a lump with fingers, drops around it, and a bit of shine. Everything in units of its radius. */
export function splashOf(color, r) {
  const c = document.createElement('canvas'), s = c.width = c.height = Math.ceil(r * 5), g = c.getContext('2d'); g.translate(s / 2, s / 2); g.scale(r, r); g.fillStyle = color;
  const n = 9 + Math.floor(rnd(0, 5)), turn = rnd(0, 6.3); g.beginPath();
  for (let i = 0; i <= n; i++) { const a = turn + i / n * 6.283, b = a - 3.1416 / n, out = i % n ? .92 : 1, k = i === n ? .92 : out; if (!i) g.moveTo(Math.cos(a) * k, Math.sin(a) * k); else { const far = rnd(.55, 1.5); g.bezierCurveTo(Math.cos(b - .12) * far, Math.sin(b - .12) * far, Math.cos(b + .12) * far, Math.sin(b + .12) * far, Math.cos(a) * .92, Math.sin(a) * .92); } }
  g.fill(); g.beginPath(); g.arc(0, 0, .86, 0, 7); g.fill();
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), d = rnd(1.25, 2.2), q = rnd(.05, .2) * (2.6 - d); g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, q * 1.5, q, a, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .1; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, .62, 3.5, 4.5); g.stroke(); return c;
}

/** size = how big a splash gets, in pixels. keep() = the rectangles that have to stay clean, because somebody reads there. */
export function makePaint({ after, calm, size = () => 30, keep = () => [] }) {
  let c = document.getElementById('dsplat'); if (!c) { c = document.createElement('canvas'); c.id = 'dsplat'; c.setAttribute('aria-hidden', 'true'); after.after(c); }
  const g = c.getContext('2d'); let L = [], raf = 0, last = 0, dpr = 1;
  const fit = () => { dpr = Math.min(1.5, devicePixelRatio || 1); const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
  const clean = (x, y, r) => !keep().some((q) => q && x > q.left - r && x < q.right + r && y > q.top - r && y < q.bottom + r);
  function frame(ms) {
    raf = 0; const t = ms / 1000; last = t; fit(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); let busy = false;
    L = L.filter((p) => t - p.t0 < p.fly + HOLD + DRY);
    L.forEach((p) => {
      const a = t - p.t0; if (a < 0) { busy = true; return; }
      if (a < p.fly) { // in the air: a drop, stretched along its way
        busy = true; const k = a / p.fly, x = p.x + (p.tx - p.x) * k, y = p.y + (p.ty - p.y) * k - Math.sin(k * 3.1416) * p.up, vx = (p.tx - p.x), vy = (p.ty - p.y) - Math.cos(k * 3.1416) * 3.1416 * p.up, d = p.r * .34;
        g.save(); g.translate(x, y); g.rotate(Math.atan2(vy, vx)); g.fillStyle = p.color; g.beginPath(); g.ellipse(0, 0, d * 1.5, d * .8, 0, 0, 7); g.fill(); g.restore(); return;
      }
      const b = a - p.fly, pop = b < .3 ? 1 + Math.sin(b / .3 * 3.1416) * .22 - (1 - Math.min(1, b / .09)) * .75 : 1, fade = Math.min(1, (HOLD + DRY - b) / DRY), run = 1 - Math.exp(-b * 1.1); busy = busy || b < 4 || fade < 1;
      g.globalAlpha = fade * .95; g.fillStyle = p.color; if (b > .2) p.runs.forEach(([dx, w, len]) => { const y = p.ty + p.r * .5, h = len * p.r * run; g.beginPath(); g.moveTo(p.tx + (dx - w * 1.6) * p.r, y); g.quadraticCurveTo(p.tx + (dx - w) * p.r, y + h * .3, p.tx + (dx - w) * p.r, y + h); g.arc(p.tx + dx * p.r, y + h, w * p.r, 3.1416, 0, true); g.quadraticCurveTo(p.tx + (dx + w) * p.r, y + h * .3, p.tx + (dx + w * 1.6) * p.r, y); g.fill(); });
      p.im = p.im || splashOf(p.color, p.r * dpr); const s = p.r * 5 * pop; g.drawImage(p.im, p.tx - s / 2, p.ty - s / 2, s, s); g.globalAlpha = 1;
    });
    if (busy) raf = requestAnimationFrame(frame); else if (L.length) raf = setTimeout(() => { raf = requestAnimationFrame(frame); }, 120);
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  /** A drop of this color (its number) flies from x, y. Without a place to land it finds one itself; reach = how far, in pixels. */
  function fling(x, y, color, { reach = 0, wait = 0, big = 1, to } = {}) {
    if (calm || document.hidden || color === RUBBER) return; if (!color) color = 1 + Math.floor(rnd(0, 7)); // black would only make the wall dirty
    const r = size() * big * rnd(.55, 1.25); let at = to;
    for (let i = 0; i < 14 && !at; i++) { const a = rnd(0, 6.283), d = reach ? reach * rnd(.5, 1.2) : 0, q = reach ? [x + Math.cos(a) * d, y + Math.sin(a) * d] : [rnd(0, innerWidth), rnd(0, innerHeight)]; if (q[0] > 0 && q[0] < innerWidth && q[1] > 0 && q[1] < innerHeight && clean(q[0], q[1], r * .8)) at = q; }
    if (!at) return; const far = Math.hypot(at[0] - x, at[1] - y), runs = Array.from({ length: Math.random() < .6 ? 1 + Math.floor(rnd(0, 3)) : 0 }, () => [rnd(-.6, .6), rnd(.07, .15), rnd(.8, 3.2)]);
    if (L.length >= MOST) L.shift(); const now = performance.now() / 1000; L.push({ x, y, tx: at[0], ty: at[1], r, runs, color: COLORS[color] || COLORS[1], fly: Math.max(.22, Math.min(.75, far / 900)), up: Math.min(120, far * .28), t0: Math.max(last, now) + wait }); go();
  }
  return {
    fling,
    /** Many at once, out of the middle of a rectangle. */
    burst(q, n = 12, big = 1.2) { if (q) for (let i = 0; i < n; i++) fling(q.left + q.width / 2, q.top + q.height / 2, 1 + i % 7, { big, wait: i * .05 }); },
    clear() { L = []; go(); }
  };
}
