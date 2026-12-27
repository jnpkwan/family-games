// Fireworks, foam and small movements. Phones set to "reduce motion" get only the quiet ones.
export const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const can = () => !calm && !!document.body.animate, HUES = ['#FFC42E', '#FF6B8B', '#3FE0D0', '#FFFFFF', '#C79BFF', '#FF9A3D'];
let cv = null, g = null, bits = [], raf = 0, last = 0;
function frame(t) {
  const d = Math.min(.04, (t - last) / 1000 || .016), R = cv.width / innerWidth; last = t; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => (b.l -= d) > 0); bits.forEach((b) => { b.v += b.g * d; b.u *= 1 - b.k * d; b.v *= 1 - b.k * d; const x = b.x, y = b.y; b.x += b.u * d; b.y += b.v * d; g.globalAlpha = Math.min(1, b.l * 1.6); g.strokeStyle = g.fillStyle = b.c; if (b.line) { g.lineWidth = b.s; g.beginPath(); g.moveTo(x - (b.x - x) * 2.5, y - (b.y - y) * 2.5); g.lineTo(b.x, b.y); g.stroke(); } else { g.beginPath(); g.arc(b.x, b.y, b.s * Math.min(1, .3 + b.l), 0, 6.3); g.fill(); } });
  g.globalAlpha = 1; if (bits.length) raf = requestAnimationFrame(frame); else { raf = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
}
function spray(list) {
  if (calm) return; if (!cv) { cv = document.createElement('canvas'); cv.className = 'sparks'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); g = cv.getContext('2d'); }
  const R = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * R) || cv.height !== Math.round(innerHeight * R)) { cv.width = Math.round(innerWidth * R); cv.height = Math.round(innerHeight * R); }
  bits = bits.concat(list).slice(-900); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
// One shell bursting at x, y.
export function shell(x = innerWidth * (.15 + Math.random() * .7), y = innerHeight * (.12 + Math.random() * .35), n = 70) {
  const c = HUES[Math.floor(Math.random() * HUES.length)], c2 = HUES[Math.floor(Math.random() * HUES.length)], v = 190 + Math.random() * 150;
  spray(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, k = v * (i % 3 ? 1 : .55) * (.92 + Math.random() * .16); return { x, y, u: Math.cos(a) * k, v: Math.sin(a) * k, l: .9 + Math.random() * .5, g: 90, k: 1.6, s: 2.4, c: i % 3 ? c : c2, line: 1 }; }));
}
let due = [];
export const endShow = () => { due.forEach(clearTimeout); due = []; };
export function show(n, each = () => {}) { if (calm) return; for (let i = 0; i < n; i++) due.push(setTimeout(() => { if (document.hidden) return; shell(); each(); }, i * 420 + Math.random() * 160)); }
// Foam, out of a bottle that has just been opened.
export const foam = (x, y, gold) => spray(Array.from({ length: gold ? 60 : 26 }, (_, i) => { const a = -1.57 + (Math.random() - .5) * (gold ? 4 : 1.7), v = 120 + Math.random() * 260; return { x, y, u: Math.cos(a) * v, v: Math.sin(a) * v, l: .45 + Math.random() * .5, g: 620, k: .8, s: 2 + Math.random() * 4, c: gold && i % 2 ? '#FFD266' : ['#FFF6E6', '#FFFFFF', '#D9A876'][i % 3] }; }));
export const jump = (el, how = 1.2) => { if (el && can()) el.animate([{ transform: `scale(${how})` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,1.35,.45,1)' }); };
export function countUp(el, to, ms = 900) {
  if (!el) return; const say = (n) => { el.textContent = Math.round(n).toLocaleString('en-US'); }; if (!can() || to < 5) { say(to); return; }
  const t0 = performance.now(), step = (t) => { const x = Math.min(1, Math.max(0, (t - t0) / ms)); say(to * (1 - (1 - x) ** 3)); if (x < 1 && el.isConnected) requestAnimationFrame(step); else say(to); }; requestAnimationFrame(step);
}

/* ---------- the sky ---------- */
// Fireworks behind the page, one shell after another, drawn into whatever they're given. They rest when nobody's looking.
const FIRE = ['#FFC42E', '#FF6B8B', '#3FE0D0', '#FFF3D0', '#FF9A3D', '#C79BFF'];
export function sky(host, { low = .5 } = {}) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); host.insertBefore(cv, host.firstChild); if (!g) return () => {};
  let W = 0, H = 0, P = [], up = [], glow = [], next = 0, last = 0, raf = 0, slow = 0, on = true;
  const fit = () => { const R = Math.min(1.5, devicePixelRatio || 1), w = host.clientWidth, h = host.clientHeight; if (w === W && h === H) return; W = w; H = h; cv.width = Math.round(W * R); cv.height = Math.round(H * R); g.setTransform(R, 0, 0, R, 0, 0); g.lineCap = 'round'; };
  const pick = () => FIRE[Math.floor(Math.random() * FIRE.length)];
  function burst(x, y) {
    const a = pick(), b = pick(), kind = Math.random(), big = Math.min(W, 520) * (.24 + Math.random() * .16); glow.push({ x, y, r: big * .9, l: 1, c: a });
    if (kind < .3) for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283, v = big * (1.5 + Math.random() * .5); P.push({ x, y, u: Math.cos(t) * v, v: Math.sin(t) * v - 20, l: 1.9 + Math.random() * .7, k: 1.9, g: 62, c: '#FFD978', s: 2, m: .2 }); } // a willow
    else { const n = kind < .55 ? 22 : 40; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + (i % 2) * .05, v = big * 2.3 * (kind < .55 ? 1 : i % 2 ? 1 : .56); P.push({ x, y, u: Math.cos(t) * v, v: Math.sin(t) * v, l: 1.05 + Math.random() * .35, k: 2.1, g: 34, c: i % 2 ? a : b, s: 2.4, m: .15, d: 1 }); } }
  }
  function paint(d) {
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    glow = glow.filter((o) => (o.l -= d * 1.5) > 0); glow.forEach((o) => { const q = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r); q.addColorStop(0, o.c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .3 * o.l; g.fillStyle = q; g.fillRect(o.x - o.r, o.y - o.r, o.r * 2, o.r * 2); });
    up = up.filter((o) => { o.t += d / o.n; if (o.t >= 1) { burst(o.x1, o.y1); return false; } const k = 1 - (1 - o.t) ** 2, x = o.x0 + (o.x1 - o.x0) * k, y = H + (o.y1 - H) * k; g.globalAlpha = .9 * (1 - o.t * .5); g.strokeStyle = '#FFE9A8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34 * (1 - o.t) + 4); g.stroke(); return true; });
    P = P.filter((b) => (b.l -= d) > 0); P.forEach((b) => { b.v += b.g * d; const f = Math.max(0, 1 - b.k * d); b.u *= f; b.v *= f; b.x += b.u * d; b.y += b.v * d; g.globalAlpha = Math.min(1, b.l * 1.4); g.strokeStyle = g.fillStyle = b.c; g.lineWidth = b.s; g.beginPath(); g.moveTo(b.x - b.u * b.m, b.y - b.v * b.m); g.lineTo(b.x, b.y); g.stroke(); if (b.d) { g.beginPath(); g.arc(b.x, b.y, 2.2, 0, 6.3); g.fill(); } });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  const spot = () => [W * (.12 + Math.random() * .76), H * (.08 + Math.random() * low)];
  // Phones set to "reduce motion" get a picture of it.
  if (calm) { fit(); [[.2, .16], [.78, .12], [.55, .34]].forEach(([x, y]) => burst(W * x, H * y * low * 2)); for (let i = 0; i < 16; i++) paint(.03); return () => {}; }
  function tick(t) {
    if (!on) return; raf = requestAnimationFrame(tick); if (t - last < 30) return; const gap = t - last, d = Math.min(.05, gap / 1000); last = t;
    if (document.hidden || host.getBoundingClientRect().bottom < 0) return; fit(); slow = gap < 900 ? slow * .95 + (gap > 70 ? 1 : 0) : slow; // an old phone that can't keep up gets fewer of them
    if (t > next && P.length < 190) { const [x, y] = spot(); up.push({ x0: x + (Math.random() - .5) * 60, x1: x, y1: y, t: 0, n: .8 + Math.random() * .3 }); next = t + (slow > 6 ? 4200 : 650 + Math.random() * 950); }
    paint(d);
  }
  fit(); { const [x, y] = spot(); burst(x, y); } raf = requestAnimationFrame(tick); return () => { on = false; cancelAnimationFrame(raf); };
}
