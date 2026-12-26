// The glass drum: every number that's still in it, tumbling on a jet of air. Drawn on a canvas, with real bounces.
import { COLS5, colOf } from './bingo-rules.js';
const TAU = Math.PI * 2, RAD = .092; // one ball, with the drum's own radius as 1

// One picture for each ball, drawn once at the size it's needed.
function paint(n, px, color) {
  const c = document.createElement('canvas'), r = px / 2; c.width = c.height = Math.ceil(px); const x = c.getContext('2d'); x.translate(r, r);
  const g = x.createRadialGradient(-r * .35, -r * .45, r * .05, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(.22, color); g.addColorStop(1, color); x.fillStyle = color; x.beginPath(); x.arc(0, 0, r * .97, 0, TAU); x.fill(); x.globalAlpha = .55; x.fillStyle = g; x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r * .62, 0, TAU); x.fill(); x.fillStyle = '#1D1D1F'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${r * .7}px -apple-system,"Game Inter",sans-serif`; x.fillText(n, 0, r * .05); return c;
}
export function makeDrum(cv, hues, calm) {
  const x = cv.getContext('2d'); let L = [], raf = 0, last = 0, W = 0, R = 0, resting = false, dead = false, gust = 0, pics = {}, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); const w = Math.round(cv.clientWidth * dpr); if (!w || w === W) return; W = cv.width = cv.height = w; R = W / 2 * .965; pics = {}; if (!raf) draw(); };
  const ro = new ResizeObserver(size); ro.observe(cv);
  const spot = (n) => { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * .8; return { n, x: Math.cos(a) * d, y: Math.sin(a) * d * .7 + .2, vx: 0, vy: 0, a: Math.random() * TAU, w: 0 }; };
  function move(dt) {
    gust = Math.max(0, gust - dt); const blow = (resting ? 0 : 7.6) + (gust ? 7 : 0), D = RAD * 2;
    L.forEach((b) => {
      // Gravity, and a jet up the middle that wanders a little. What it lifts comes down along the glass.
      const jet = Math.max(0, 1 - Math.abs(b.x - Math.sin(last / 900) * .18) / .42); b.vy += (3.4 - jet * blow * (.6 + Math.random() * .8)) * dt; b.vx += ((Math.random() - .5) * (resting ? 0 : 3)) * dt; const k = Math.pow(resting ? .35 : .7, dt); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
    });
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const p = L[i], q = L[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy; if (d2 >= D * D || !d2) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = (D - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
      const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (v < 0) { const f = v * .86; p.vx += nx * f; p.vy += ny * f; q.vx -= nx * f; q.vy -= ny * f; const t = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx; p.w += t * .8; q.w += t * .8; }
    }
    const E = 1 - RAD; L.forEach((b) => { const d = Math.hypot(b.x, b.y); if (d > E) { const nx = b.x / d, ny = b.y / d, v = b.vx * nx + b.vy * ny; b.x = nx * E; b.y = ny * E; if (v > 0) { b.vx -= nx * v * 1.6; b.vy -= ny * v * 1.6; } b.w = (b.vx * -ny + b.vy * nx) * 5; } b.w *= .995; });
  }
  function draw() {
    if (!W) return; const c = W / 2, px = RAD * 2 * R; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W);
    let g = x.createRadialGradient(c, c, R * .2, c, c, R); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(.86, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,.34)'); x.fillStyle = g; x.beginPath(); x.arc(c, c, R, 0, TAU); x.fill();
    L.forEach((b) => { const im = pics[b.n] || (pics[b.n] = paint(b.n, px, hues[colOf(b.n)])); x.setTransform(Math.cos(b.a), Math.sin(b.a), -Math.sin(b.a), Math.cos(b.a), c + b.x * R, c + b.y * R); x.drawImage(im, -px / 2, -px / 2); });
    x.setTransform(1, 0, 0, 1, 0, 0); x.lineWidth = R * .022; x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(c, c, R - x.lineWidth / 2, 0, TAU); x.stroke();
    x.lineCap = 'round'; x.lineWidth = R * .05; x.strokeStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(c, c, R * .87, Math.PI * 1.1, Math.PI * 1.36); x.stroke(); x.beginPath(); x.arc(c, c, R * .87, Math.PI * 1.41, Math.PI * 1.44); x.stroke();
  }
  let idle = 0;
  function loop(t) { raf = 0; if (dead || !cv.isConnected) return; const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; for (let i = 0; i < 2; i++) move(dt / 2); draw(); idle = resting ? idle + dt : 0; if (idle < 2.5) raf = requestAnimationFrame(loop); }
  const go = () => { if (!raf && !calm && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  return {
    letters: COLS5,
    set(ns) { const want = new Set(ns); L = L.filter((b) => want.has(b.n)); const have = new Set(L.map((b) => b.n)); ns.forEach((n) => { if (!have.has(n)) L.push(spot(n)); }); if (calm) for (let i = 0; i < 90; i++) { resting = true; move(.03); } size(); if (calm) draw(); else go(); },
    // The numbers that come out next leave through the top. Returns how high that is, on the page.
    pop() { gust = .5; const r = cv.getBoundingClientRect(); return r.top + r.height * .03; },
    rest(v) { if (v === resting) return; resting = v; idle = 0; go(); },
    stop() { dead = true; ro.disconnect(); cancelAnimationFrame(raf); }
  };
}
