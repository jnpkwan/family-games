// The moving picture on the page before a round: this map's twist, played by the computer's movers, over and over. After that, the surprise that's coming, if there is one.
// CLIPS says which moment of which game shows it best: [what's in the house, from second, for how long, x, y, x2, y2]. x, y = what it looks at, in tiles; with x2, y2 it follows along to there.
// Whoever changes the rules or a map looks at all of these again (tests/demo.cjs makes one picture of them).
import { setTimeout, requestAnimationFrame, cancelAnimationFrame } from './pause.js';
import { makeHouse, LOOSE } from './movers-sim.js';
import { makeView } from './movers-view.js';
import { rng, surprises } from './movers-rules.js';
export const CLIPS = {
  hallway: [5, 7.4, 6.4, 3, 5, 3, 7], street: [1, 11.6, 4.6, 5, 7], flood: [1, 2, 5, 6, 7], parking: [1, 14, 5.4, 5, 8], doors: [1, 6.9, 4.6, 5.5, 7], belts: [3, 7.5, 4.6, 5, 4, 5, 7], farm: [2, .2, 5, 5, 6], wax: [1, 2.4, 4, 5, 4, 5, 7], chute: [3, 6.9, 4.6, 8.5, 2.6, 8, 7], ghost: [3, 9.2, 5, 6, 4], brownout: [1, 8, 5, 5, 5],
  tramp: [2, 2, 4.6, 8, 7], wind: [1, 2, 5, 6, 7], dog: [1, 5.6, 5, 6, 6], spin: [3, 6.5, 4.6, 5, 5], ledge: [3, 3, 5, 3, 7], moon: [2, 3.6, 4.4, 3, 5, 5.5, 7], shrink: [4, 2.9, 5, 2.5, 3], mat: [1, .2, 5, 5, 6], maze: [3, 3.4, 4.6, 5, 7], ferry: [1, .9, 4.8, 6, 5], train: [1, 7.6, 6, 10, 4, 7, 2], homesick: [10, 5, 5.5, 7, 6],
  castle: [1, 8.4, 5.6, 6, 7], xmas: [5, 3.4, 5.4, 6, 2, 6, 6], spooky: [2, 3.6, 5, 5, 3], school: [1, 5.6, 5, 5, 3], hospital: [9, 6, 5, 4, 2, 5, 7], zoo: [3, 2, 5, 5, 6], island: [1, 9.2, 5, 6, 8], volcano: [2, 3, 5, 3, 6], picnic: [4, 4, 5.4, 1, 2, 4, 6], candy: [1, 5, 5, 3, 6], reef: [4, 4.6, 5, 5, 4, 3, 7]
};
// The surprises: when it comes, for how long, x, y. Auntie needs something in the truck to take back, so she comes later.
const WHEN = { rain: [1.8, 5, 6, 7], tita: [10, 6.5, 6, 7], quake: [1.8, 5, 6, 5], snack: [1.8, 5.5, 6, 5], gift: [1.8, 5, 6, 7] }, step = 1 / 60, SIZE = 4;
// T = the rules. still = it only moves when it's told to (a test). tell(i) = which one is on now: 0 = the twist, then the surprises.
export function makeDemo({ canvas, r, T, team = 0, calm = false, tell = () => 0, still = false }) {
  const RULES = Object.assign({}, T, (T.levels || {}).medium), list = []; if (CLIPS[r.h]) list.push({ c: CLIPS[r.h], x: [] }); surprises(r.x).forEach(([, k]) => { const [at, long, a, b] = WHEN[k]; list.push({ c: [r.s % 97, at - .1, long, a, b], x: [[at, k]] }); }); if (!list.length) return null;
  let on = -1, k = null, v = null, kept = null, luck = null, owed = 0, raf = 0, last = 0, over = false;
  function next(i) {
    on = i; const { c, x } = list[i]; luck = rng(5); k = makeHouse({ team, h: r.h, seed: c[0], T: RULES, n: SIZE, x, rnd: () => luck(), crew: Array.from({ length: SIZE }, (_, j) => ({ id: `cpu-${team}${j}`, bot: true })) }); kept = null; owed = 0; look(); tell(i);
  }
  function look() { const { c } = list[on], eye = { x: c[3], y: c[4] }; v = makeView({ canvas, M: k.M, kinds: k.I.map((q) => q.k), team, look: () => ({ name: '' }), calm, zoom: 8.4, eye, more: list[on].x }); v.eye = eye; canvas._sig = ''; }
  const size = () => v.size(canvas.clientWidth, canvas.clientHeight);
  // Nobody here ever leaves a thing outside. To show what happens then, one is put there.
  function leave() { const it = k.I.find((q) => q.st === LOOSE && !q.heavy && !q.by.length); if (!it) return; it.x = it.c[0].x = 9; it.y = it.c[0].y = 7.6; it.moved = k.t - 2.6; }
  // Up to the moment it starts, a bit at a time so the page stays smooth. Then it's kept, and every next time starts from there.
  function ready() { const c = list[on].c; for (let i = 0; i < 110 && k.t < c[1]; i++) { k.step(step); k.take(); } if (k.t < c[1]) return false; if (!kept) { if (r.h === 'homesick' && !on) leave(); kept = JSON.stringify(k.save()); luck = rng(7); size(); canvas.classList.add('on'); } return true; }
  function play(dt) {
    const { c } = list[on], f = Math.min(1, (k.t - c[1]) / c[2]), e = f * f * (3 - 2 * f); if (c.length > 5) { v.eye.x = c[3] + (c[5] - c[3]) * e; v.eye.y = c[4] + (c[6] - c[4]) * e; } if (k.plate) { v.eye.x = k.plate[0]; v.eye.y = k.plate[1]; } owed = Math.min(owed + dt, .1); while (owed >= step) { owed -= step; k.step(step); k.take().forEach(v.react); } size(); v.frame(k.snap(), dt); return f >= 1;
  }
  // It fades for a moment, then goes on to the next one, or starts again.
  let held = false; const again = () => { held = true; canvas.classList.remove('on'); setTimeout(() => { if (over) return; held = false; if (list.length > 1) return next((on + 1) % list.length); k.load(JSON.parse(kept)); luck = rng(7); look(); size(); canvas.classList.add('on'); }, 260); };
  const stop = () => { over = true; cancelAnimationFrame(raf); };
  function loop(ms) { if (over) return; if (!canvas.isConnected) return stop(); raf = requestAnimationFrame(loop); const dt = Math.min(.05, last ? (ms - last) / 1000 : 0); last = ms; if (!held && (kept || ready()) && play(dt)) again(); }
  next(0); if (!still) raf = requestAnimationFrame(loop);
  return { stop, list, next, ready, play };
}
// On a page that has the words (tells) and a canvas for it: the words of whatever it's showing are marked.
export function showTwist(box, o) { const canvas = box.querySelector('#mvdemo'); return canvas && makeDemo(Object.assign({ canvas, tell: (i) => box.querySelectorAll('.mvtell li').forEach((e, j, L) => e.classList.toggle('on', L.length > 1 && i === j)) }, o)); }
