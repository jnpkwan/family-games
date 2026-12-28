// The cards in the menu and the top of each game's page play their own game, over and over. Everything here follows from the clock,
// so a page that's drawn again carries on where it was. Nothing in them gives a real round away: the times, tiles and Cokes are made up.
import { COKES } from './draw/coke.js';
import { HUNT } from './content.js';
import { calm, slow } from './fx.js';
/* global PICS */
const clamp = (x) => Math.max(0, Math.min(1, x)), soft = (x) => { const v = clamp(x); return v * v * (3 - 2 * v); }, out = (x) => 1 - (1 - clamp(x)) ** 3;
const over = (x) => { const v = clamp(x) - 1; return 1 + 2.7 * v ** 3 + 1.7 * v * v; }; // a bit too far, and back

/* ---------- Tempo: a stopwatch that runs, hides, and is stopped just in time ---------- */
const TICKS = Array.from({ length: 60 }, (_, i) => { const a = i * Math.PI / 30, r = i % 5 ? 86 : 82, at = (d) => `${(100 + Math.sin(a) * d).toFixed(1)} ${(100 - Math.cos(a) * d).toFixed(1)}`; return `<path d="M${at(r)}L${at(93)}"${i % 5 ? '' : ' class="h"'}/>`; }).join('');
const STOPS = [[5, 5.02, 197], [7, 6.98, 200], [4, 4.11, 189]];
const tempo = {
  html: () => `<span class="lv-dial"><svg viewBox="0 0 200 200"><circle class="disc" cx="100" cy="100" r="97"/><g class="ticks">${TICKS}</g><g transform="rotate(-90 100 100)"><circle class="ring" cx="100" cy="100" r="72" pathLength="100" stroke-dasharray="0 100"/></g></svg><i class="wave"></i><i class="wave"></i><b>0.00</b><small></small></span>`,
  still: 1.62,
  // For each stop: 2 seconds in sight, the rest hidden, then the reveal.
  draw(q, t) {
    let i = 0, u = t % STOPS.reduce((n, s) => n + s[1] + 3, 0); while (u > STOPS[i][1] + 3) { u -= STOPS[i][1] + 3; i++; }
    const [goal, stop, p] = STOPS[i], said = u >= stop, dark = !said && u >= 2, state = said ? 'said' : dark ? 'dark' : 'run'; if (q.e.dataset.s !== state) q.e.dataset.s = state;
    const n = said ? stop.toFixed(2) : dark ? '?' : u.toFixed(2); if (q.n !== n) { q.b.textContent = n; q.n = n; } const s = said ? `+${p} points` : `Stop at ${goal}.00`; if (q.s !== s) { q.sm.textContent = s; q.s = s; }
    q.ring.setAttribute('stroke-dasharray', said || !dark ? `${(said ? out((u - stop) / .6) * p / 2 : u * 50).toFixed(1)} 100` : '7 9.667'); q.ring.setAttribute('transform', dark ? `rotate(${(u * 40).toFixed(1)} 100 100)` : ''); q.ring.style.opacity = dark ? .35 : 1;
    q.b.style.transform = `scale(${said ? (1.35 - .35 * over((u - stop) / .45)).toFixed(3) : dark ? (1 + .07 * Math.sin(u * 2.3) * Math.sin(u * 3.7)).toFixed(3) : 1})`;
    q.w.forEach((w, k) => { const v = said ? clamp((u - stop - k * .18) / 1.1) : 0; w.style.transform = `scale(${(.6 + out(v) * 1.1).toFixed(3)})`; w.style.opacity = said ? ((1 - v) * .7).toFixed(2) : 0; });
  },
  find: (e) => ({ e, b: e.querySelector('b'), sm: e.querySelector('small'), ring: e.querySelector('.ring'), w: [...e.querySelectorAll('.wave')] })
};

/* ---------- Shade: the odd tile is tapped, and the next color runs out from under the finger ---------- */
const HUES = [[344, 30, 45], [205, 28, 44], [150, 20, 45], [8, 48, 58], [270, 20, 47], [40, 56, 52]], COLS = 6, TURN = 1.9, ODD = [9, 16, 7, 14, 10, 13, 8, 15];
const shade = {
  html: (big) => { const rows = big ? 6 : 4; return `<span class="lv-tiles" style="--rows:${rows}">${'<i></i>'.repeat(COLS * rows)}</span><i class="lv-tap"></i>`; },
  still: .9,
  draw(q, t) {
    const n = Math.floor(t / TURN), u = t - n * TURN, odd = ODD[n % ODD.length], was = ODD[(n + ODD.length - 1) % ODD.length], hue = HUES[n % HUES.length], old = HUES[(n + HUES.length - 1) % HUES.length], hsl = (c, up) => `hsl(${c[0]},${c[1]}%,${c[2] + up}%)`;
    q.tiles.forEach((e, i) => {
      const d = Math.hypot(i % COLS - was % COLS, Math.floor(i / COLS) - Math.floor(was / COLS)), v = clamp((u - d * .05) / .36), now = v > .5, color = hsl(now ? hue : old, now ? (i === odd ? 15 : 0) : (i === was ? 15 : 0));
      if (e._c !== color) { e.style.background = color; e._c = color; } const flip = v < .5 ? 1 - v * 2 : over(v * 2 - 1), s = `scale(${(.55 + .45 * flip).toFixed(3)})`; if (e._s !== s) { e.style.transform = s; e._s = s; }
    });
    // the finger that taps it
    const c = q.tiles[odd], tap = clamp((u - 1.35) / .5), x = c.offsetLeft + c.offsetWidth / 2, y = c.offsetTop + c.offsetHeight / 2; q.tap.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${(1.5 - .7 * soft(tap * 1.6)).toFixed(3)})`; q.tap.style.opacity = u < 1.35 ? 0 : Math.min(1, tap * 5).toFixed(2);
  },
  find: (e) => ({ e, tiles: [...e.querySelectorAll('.lv-tiles i')], tap: e.querySelector('.lv-tap') })
};

/* ---------- the hunt: a magnifying glass wanders over the map, and finds one ---------- */
const SPOT = [[.22, .3, 'can'], [.74, .42, 'bottle'], [.46, .62, 'can'], [.8, .2, 'goldbottle'], [.3, .55, 'bottle']], LEG = 2.8;
const sprite = (k) => { const [art, w, h] = COKES[k]; return `<svg viewBox="${-w / 2 - 2} ${-h - 2} ${w + 4} ${h + 4}">${art}</svg>`; };
const hunt = {
  html: (big, map) => { const pic = `<img src="pics/${map}-view-small.jpg?${PICS}" alt="" draggable="false">`; return `<span class="lv-map">${pic}</span><span class="lv-lens"><span>${pic}</span><em></em></span>`; },
  still: 2.1,
  draw(q, t) {
    const W = q.e.offsetWidth, H = q.e.offsetHeight, n = Math.floor(t / LEG), u = (t - n * LEG) / LEG, a = SPOT[n % SPOT.length], b = SPOT[(n + 1) % SPOT.length], g = soft(u / .52), found = clamp((u - .5) / .16), gone = clamp((u - .93) / .07);
    // the picture always covers its place, with some left over to wander in
    const pw = Math.max(W, H * 1.2) * 1.28, ph = pw / 1.2, mx = (W - pw) * (.5 + .5 * Math.sin(t * .13)), my = (H - ph) * (.5 + .5 * Math.sin(t * .17 + 1)); if (q.pw !== pw) { q.pics.forEach((i) => { i.style.width = `${pw}px`; i.style.height = `${ph}px`; }); q.pw = pw; }
    q.map.style.transform = `translate(${mx.toFixed(1)}px,${my.toFixed(1)}px)`;
    const D = q.lens.offsetWidth, room = .62, lx = W * (a[0] + (b[0] - a[0]) * g), ly = H * room * (a[1] + (b[1] - a[1]) * g) + H * .06 + Math.sin(g * Math.PI) * -H * .05, Z = 1.7;
    q.lens.style.transform = `translate(${(lx - D / 2).toFixed(1)}px,${(ly - D / 2).toFixed(1)}px) scale(${(1 + .1 * Math.sin(found * Math.PI)).toFixed(3)})`; q.in.style.transform = `translate(${(D / 2 - (lx - mx) * Z).toFixed(1)}px,${(D / 2 - (ly - my) * Z).toFixed(1)}px) scale(${Z})`;
    if (q.k !== b[2]) { q.em.innerHTML = sprite(b[2]); q.k = b[2]; } q.em.style.transform = `translate(-50%,-50%) rotate(${(8 - 16 * over(found)).toFixed(1)}deg) scale(${(over(found) * (1 - gone)).toFixed(3)})`; q.em.style.opacity = u < .5 ? 0 : 1;
  },
  find: (e) => ({ e, map: e.querySelector('.lv-map img'), lens: e.querySelector('.lv-lens'), in: e.querySelector('.lv-lens img'), em: e.querySelector('em'), pics: [...e.querySelectorAll('img')] })
};

const ALL = { tempo, shade, hunt };
// `still`: a game whose day hasn't come stands still.
export const live = (g, { big = false, map = HUNT.maps[0].id, still = false } = {}) => `<span class="live ${g}" data-live="${g}"${still ? ' data-still="1"' : ''} aria-hidden="true">${ALL[g].html(big, map)}</span>`;
// Only what's on the screen moves, and an old phone gets every other frame.
export function play(root) {
  const L = [...root.querySelectorAll('[data-live]')].map((e) => ({ k: ALL[e.dataset.live], q: ALL[e.dataset.live].find(e), e, seen: true, still: calm || !!e.dataset.still })); if (!L.length) return () => {};
  const eye = window.IntersectionObserver ? new IntersectionObserver((all) => all.forEach((x) => { const l = L.find((q) => q.e === x.target); if (l) l.seen = x.isIntersecting; }), { rootMargin: '60px' }) : null; if (eye) L.forEach((l) => eye.observe(l.e));
  const pose = () => L.forEach((l) => { if (l.still) l.k.draw(l.q, l.k.still); }); pose(); addEventListener('resize', pose);
  let on = L.some((l) => !l.still), skip = false; const step = () => { if (!on) return; requestAnimationFrame(step); if (document.hidden || (slow() && (skip = !skip))) return; const t = performance.now() / 1000; L.forEach((l) => { if (l.seen && !l.still) l.k.draw(l.q, t); }); }; if (on) step();
  return () => { on = false; removeEventListener('resize', pose); if (eye) eye.disconnect(); };
}
