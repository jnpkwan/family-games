// The cards in the menu and the top of each game's page play their own game, over and over. Everything here follows from the clock,
// so a page that's drawn again carries on where it was.
import { demo as finding } from './find.js';
import { demo as stealing } from './steal.js';
import { demo as putting } from './pantry.js';
import { calm, slow } from './fx.js';
/* ---------- the computer plays the real thing, with the player's own bobblehead ---------- */
let cast = () => null; export const casting = (f) => { cast = f; };
const walking = (demo) => ({ still: 0, find: (e) => e._game || (e._game = { e, go: demo(e, () => cast(), !!e.closest('.stage,.count')), at: 0 }), draw(q, t) { const dt = q.at ? Math.min(.1, Math.max(0, t - q.at)) : 0; q.at = t; q.go(t, dt); } }), hunt = walking(finding), steal = walking(stealing), pantry = walking(putting);

const ALL = { hunt, steal, pantry };
// `still`: a game whose day hasn't come stands still.
export const live = (g, { still = false } = {}) => `<span class="live ${g}" data-live="${g}"${still ? ' data-still="1"' : ''} aria-hidden="true"></span>`;
// Only what's on the screen moves, and an old phone gets every other frame.
export function play(root) {
  const L = [...root.querySelectorAll('.live[data-live]')].map((e) => ({ k: ALL[e.dataset.live], q: ALL[e.dataset.live].find(e), e, seen: true, still: calm || !!e.dataset.still })); if (!L.length) return () => {};
  const eye = window.IntersectionObserver ? new IntersectionObserver((all) => all.forEach((x) => { const l = L.find((q) => q.e === x.target); if (l) l.seen = x.isIntersecting; }), { rootMargin: '60px' }) : null; if (eye) L.forEach((l) => eye.observe(l.e));
  const pose = () => L.forEach((l) => { if (l.still) l.k.draw(l.q, l.k.still); }); pose(); const drawn = [600, 1600, 3000].map((ms) => setTimeout(pose, ms)); // (a still one waits for its pictures) addEventListener('resize', pose);
  let on = L.some((l) => !l.still), skip = false; const step = () => { if (!on) return; requestAnimationFrame(step); if (document.hidden || (slow() && (skip = !skip))) return; const t = performance.now() / 1000; L.forEach((l) => { if (l.seen && !l.still) l.k.draw(l.q, t); }); }; if (on) step();
  return () => { on = false; drawn.forEach(clearTimeout); removeEventListener('resize', pose); if (eye) eye.disconnect(); };
}
