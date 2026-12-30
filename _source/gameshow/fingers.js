// Fingers on a picture: one moves it, two zoom it, and a short touch is a tap. The mouse and the trackpad do the same (pinch or ⌃ scroll zooms, scrolling moves).
// This only says what the fingers do, in pixels on the screen. The game decides what that means for its picture.
// o = { can(e): may this finger start, start(e): the first one is down, move(dx, dy), zoom(times, x, y): around the point between the fingers, tap(x, y, e), rest(): everything has come to a stop, calm: no gliding }
import { setTimeout, clearTimeout, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
const SLOP = 10; // a finger that moves less than this was tapping
export function fingers(el, o) {
  const F = new Map(); let far = 0, gap = 0, mid = null, vx = 0, vy = 0, last = 0, raf = 0, wheel = 0;
  const between = () => { const [a, b] = [...F.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
  const still = () => { cancelAnimationFrame(raf); raf = 0; vx = vy = 0; }, take = () => { if (F.size === 2) { mid = between(); gap = mid.d; } else mid = null; };
  el.addEventListener('pointerdown', (e) => {
    if (F.size > 1 || (e.pointerType === 'mouse' && e.button) || !o.can(e)) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ }
    still(); clearTimeout(wheel); F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size === 1) { far = 0; o.start(e); } else far = 99; take(); last = performance.now();
  });
  el.addEventListener('pointermove', (e) => {
    const p = F.get(e.pointerId); if (!p) return; const q = [e.clientX, e.clientY], dx = q[0] - p[0], dy = q[1] - p[1];
    if (far < SLOP) { far = Math.hypot(dx, dy); if (far < SLOP) return; F.set(e.pointerId, q); last = performance.now(); return; } // from here on it's a drag, and it starts without a jump
    F.set(e.pointerId, q); const at = performance.now(), dt = Math.max(4, at - last); last = at;
    if (F.size === 2) { const m = between(); o.move(m.x - mid.x, m.y - mid.y); o.zoom(m.d / gap, m.x, m.y); mid = m; gap = m.d; vx = vy = 0; } else { o.move(dx, dy); vx = vx * .5 + dx / dt * .5; vy = vy * .5 + dy / dt * .5; }
  });
  const up = (e) => {
    if (!F.delete(e.pointerId)) return; if (F.size) { vx = vy = 0; return take(); }
    if (far < SLOP) { if (e.type === 'pointerup') o.tap(e.clientX, e.clientY, e); return o.rest(); }
    if (o.calm || performance.now() - last > 90 || Math.hypot(vx, vy) < .05) return o.rest();
    // It glides on a little.
    let was = performance.now(); const glide = (at) => { const dt = Math.min(50, Math.max(1, at - was)); was = at; o.move(vx * dt, vy * dt); const f = Math.pow(.994, dt); vx *= f; vy *= f; if (Math.hypot(vx, vy) < .02) { still(); return o.rest(); } raf = requestAnimationFrame(glide); }; raf = requestAnimationFrame(glide);
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  // Safari on a Mac tells about a pinch on the trackpad in its own way. An iPhone does too, but there the two fingers above have it already.
  let was = 1; ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => el.addEventListener(n, (e) => { e.preventDefault(); if (F.size || !o.can(e)) return; if (n === 'gesturestart') { still(); was = 1; return o.start(e); } if (n === 'gestureend') return o.rest(); o.zoom(e.scale / was, e.clientX, e.clientY); was = e.scale; }));
  el.addEventListener('wheel', (e) => { if (!o.can(e)) return; e.preventDefault(); still(); o.start(e); if (e.ctrlKey) o.zoom(Math.exp(-e.deltaY * .01), e.clientX, e.clientY); else o.move(-e.deltaX, -e.deltaY); clearTimeout(wheel); wheel = setTimeout(o.rest, 160); }, { passive: false });
}
