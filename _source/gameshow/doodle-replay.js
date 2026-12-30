// A finished Easel drawing that draws itself again, line by line, waits a while, and starts over. The gallery on the big screen and the vote on the phones use it.
import { requestAnimationFrame } from './pause.js';
import { COLORS, WIDTHS, linesOf, isWide, lay } from './doodle-rules.js';

const LIFT = 5, WASH = 450; // lifting the pencil takes as long as this many steps. WASH = milliseconds until the paper is white again
const all = new Set(); let raf = 0;
const run = (t) => { raf = 0; all.forEach((r) => { if (r.c.isConnected) r.step(t); else all.delete(r); }); if (all.size) raf = requestAnimationFrame(run); };

/** ms = the shortest and the longest a drawing takes, rest = how long it stays, wait = before the first line, all in milliseconds. pen(line, x, y) follows the pencil; without a line it's gone. */
export function makeReplay(c, text, { ms = [1800, 4200], rest = 6000, wait = 0, calm, pen = () => {} } = {}) {
  const g = c.getContext('2d'), L = linesOf(text), U = []; L.forEach((l) => { for (let i = 0; i < l.p.length / 2; i++) U.push([l, i]); for (let i = 0; i < LIFT; i++) U.push(null); });
  const long = Math.max(ms[0], Math.min(ms[1], U.length * 13)); const wide = isWide(text); let at = 0, from = 0, k = 0, X = 0, Y = 0, busy = false;
  // One small piece of a line. All of them together are the same curve as on the paper it was drawn on (makePaper).
  const piece = ([l, i]) => {
    const p = l.p, n = p.length / 2, x = (j) => p[j * 2] * k + X, y = (j) => p[j * 2 + 1] * k + Y; g.strokeStyle = g.fillStyle = COLORS[l.c] || COLORS[0]; g.lineWidth = (WIDTHS[l.w] || WIDTHS[0]) * k; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (!i) { g.arc(x(0), y(0), g.lineWidth / 2, 0, 7); g.fill(); return; }
    if (i === 1) g.moveTo(x(0), y(0)); else g.moveTo((x(i - 1) + x(i)) / 2, (y(i - 1) + y(i)) / 2);
    if (i < n - 1) g.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 1)) / 2, (y(i) + y(i + 1)) / 2); else g.lineTo(x(i), y(i)); g.stroke();
  };
  const white = (a = 1) => { g.globalAlpha = a; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; };
  const size = () => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w || !h || (k && w === c.width && h === c.height)) return; c.width = w; c.height = h; ({ k, x: X, y: Y } = lay(w, h, wide)); white(); for (let i = 0; i < at; i++) if (U[i]) piece(U[i]); };
  const off = () => { if (busy) { busy = false; pen(null); } };
  const r = {
    c, step(t) {
      size(); if (!k) return; from = from || t + wait; const gone = t - from; if (gone < 0) return;
      if (gone < long || at < U.length) {
        const to = calm ? U.length : Math.min(U.length, Math.ceil(U.length * gone / long)); let last = null; if (!at) white(); for (; at < to; at++) if (U[at]) { piece(U[at]); last = U[at]; }
        if (last && !calm) { busy = true; pen(last[0], last[0].p[last[1] * 2], last[0].p[last[1] * 2 + 1]); } if (at === U.length) off(); return;
      }
      off(); if (calm || gone < long + rest) return; if (gone < long + rest + WASH) return white(.2); white(); at = 0; from = t;
    }
  };
  all.add(r); if (!raf) raf = requestAnimationFrame(run); return { ms: long, stop: () => { all.delete(r); off(); } };
}
