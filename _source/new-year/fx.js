// Fireworks, foam and small movements. Phones set to "reduce motion" get only the quiet ones.
export const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const can = () => !calm && !!document.body.animate, HUES = ['#FFD266', '#FF6B7A', '#7FD8FF', '#FFFFFF', '#9BF0B8', '#FF9A3D'];
let cv = null, g = null, bits = [], raf = 0, last = 0;
function frame(t) {
  const d = Math.min(.04, (t - last) / 1000 || .016), R = cv.width / innerWidth; last = t; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => (b.l -= d) > 0); bits.forEach((b) => { b.v += b.g * d; b.u *= 1 - b.k * d; b.v *= 1 - b.k * d; const x = b.x, y = b.y; b.x += b.u * d; b.y += b.v * d; g.globalAlpha = Math.min(1, b.l * 1.6); g.strokeStyle = g.fillStyle = b.c; if (b.line) { g.lineWidth = b.s; g.beginPath(); g.moveTo(x - (b.x - x) * 2.5, y - (b.y - y) * 2.5); g.lineTo(b.x, b.y); g.stroke(); } else { g.beginPath(); g.arc(b.x, b.y, b.s * Math.min(1, .3 + b.l), 0, 6.3); g.fill(); } });
  g.globalAlpha = 1; if (bits.length) raf = requestAnimationFrame(frame); else { raf = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
}
function spray(list) {
  if (calm) return; if (!cv) { cv = document.createElement('canvas'); cv.className = 'sky'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); g = cv.getContext('2d'); }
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
