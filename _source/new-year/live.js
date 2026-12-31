// The cards in the menu and the top of each game's page play their own game, over and over. Everything here follows from the clock,
// so a page that's drawn again carries on where it was.
import { demo as stealing } from './steal.js';
import { demo as putting } from './pantry.js';
import { COKES } from './draw/coke.js';
import { HUNT } from './content.js';
import { calm, slow } from './fx.js';
/* global PICS */
const clamp = (x) => Math.max(0, Math.min(1, x)), soft = (x) => { const v = clamp(x); return v * v * (3 - 2 * v); }, out = (x) => 1 - (1 - clamp(x)) ** 3;
const over = (x) => { const v = clamp(x) - 1; return 1 + 2.7 * v ** 3 + 1.7 * v * v; }; // a bit too far, and back

/* ---------- the two walking games: the computer plays the real thing, with the player's own bobblehead ---------- */
let cast = () => null; export const casting = (f) => { cast = f; };
const walking = (demo) => ({ html: () => '', still: 0, find: (e) => e._game || (e._game = { e, go: demo(e, () => cast(), !!e.closest('.stage,.count')), at: 0 }), draw(q, t) { const dt = q.at ? Math.min(.1, Math.max(0, t - q.at)) : 0; q.at = t; q.go(t, dt); } }), steal = walking(stealing), pantry = walking(putting);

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

const ALL = { hunt, steal, pantry };
// `still`: a game whose day hasn't come stands still.
export const live = (g, { big = false, map = HUNT.maps[0].id, still = false } = {}) => `<span class="live ${g}" data-live="${g}"${still ? ' data-still="1"' : ''} aria-hidden="true">${ALL[g].html(big, map)}</span>`;
// Only what's on the screen moves, and an old phone gets every other frame.
export function play(root) {
  const L = [...root.querySelectorAll('.live[data-live]')].map((e) => ({ k: ALL[e.dataset.live], q: ALL[e.dataset.live].find(e), e, seen: true, still: calm || !!e.dataset.still })); if (!L.length) return () => {};
  const eye = window.IntersectionObserver ? new IntersectionObserver((all) => all.forEach((x) => { const l = L.find((q) => q.e === x.target); if (l) l.seen = x.isIntersecting; }), { rootMargin: '60px' }) : null; if (eye) L.forEach((l) => eye.observe(l.e));
  const pose = () => L.forEach((l) => { if (l.still) l.k.draw(l.q, l.k.still); }); pose(); const drawn = [600, 1600, 3000].map((ms) => setTimeout(pose, ms)); // (a still one waits for its pictures) addEventListener('resize', pose);
  let on = L.some((l) => !l.still), skip = false; const step = () => { if (!on) return; requestAnimationFrame(step); if (document.hidden || (slow() && (skip = !skip))) return; const t = performance.now() / 1000; L.forEach((l) => { if (l.seen && !l.still) l.k.draw(l.q, t); }); }; if (on) step();
  return () => { on = false; drawn.forEach(clearTimeout); removeEventListener('resize', pose); if (eye) eye.disconnect(); };
}
