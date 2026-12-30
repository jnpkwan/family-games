// A pencil that draws a small picture, line by line. The opening screen and the home page both use it. No imports: the home page takes it in as it is.
// box = an svg with <g class="ink"> and <g class="pen">. strokes = the lines, as path data. Runs done() when it's finished.
import { requestAnimationFrame } from './pause.js';
export function sketch(box, strokes, color, ms, done) {
  const ink = box.querySelector('.ink'), pen = box.querySelector('.pen'); ink.setAttribute('stroke', color); ink.innerHTML = strokes.map((d) => `<path d="${d}"/>`).join('');
  const L = [...ink.children].map((e) => ({ e, n: e.getTotalLength() })), all = L.reduce((t, l) => t + l.n, 0); let t0 = 0;
  L.forEach(({ e, n }) => { e.style.strokeDasharray = `${n} ${n + 9}`; e.style.strokeDashoffset = n; e.style.visibility = 'hidden'; });
  const step = (now) => {
    if (!box.isConnected) return; t0 = t0 || now; let left = Math.min(1, (now - t0) / ms) * all;
    for (const { e, n } of L) { const k = Math.max(0, Math.min(n, left)); left -= n; if (k <= 0) break; e.style.visibility = ''; e.style.strokeDashoffset = n - k; if (left < 0) { const p = e.getPointAtLength(k); pen.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${24 + Math.sin(now / 90) * 4})`); } }
    if (now - t0 < ms) requestAnimationFrame(step); else done();
  };
  requestAnimationFrame(step);
}
