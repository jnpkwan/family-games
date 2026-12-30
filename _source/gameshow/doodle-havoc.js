// What happens to a drawing in Easel when somebody makes trouble. Whoever has guessed it gets one thing to throw, and in Total mayhem they come by themselves.
// The big screen keeps the list (st.mess = who, what, when). Every screen that shows the drawing plays it from there, so everybody sees the same.
import { setTimeout } from './pause.js';
import { splashOf } from './doodle-paint.js';
import { COLORS } from './doodle-rules.js';

// name = on the button, does = under it, did = what the big screen says, hit = the same when there are four drawings and it lands on one of them (m.q = which), ms = how long it lasts, sound = from sound.js
export const HAVOC = {
  splat: { name: 'Splat', does: 'Throw paint on it', did: 'threw paint on it!', hit: (n) => `threw paint at ${n}!`, ms: 7000, sound: 'splat' },
  quake: { name: 'Shake', does: 'Shake the artist’s hand', did: 'shook the artist!', hit: (n) => `shook ${n}!`, ms: 6000, sound: 'crash' },
  spin: { name: 'Spin', does: 'Send it round and round', did: 'spun it around!', hit: (n) => `spun ${n} around!`, ms: 6000, sound: 'whoosh' },
  dark: { name: 'Lights out', does: 'Leave them a flashlight', did: 'turned off the lights!', hit: (n) => `blinded ${n}!`, ms: 7000, sound: 'night' }
};
// With two players nobody is left to bother once the word is guessed. So there the artist gets the throw, at the one who's guessing (st.duel). A shaking hand would only be their own.
export const DUEL = ['splat', 'spin', 'dark'];
export const KINDS = Object.keys(HAVOC), messOf = (st, q) => Object.values(st.mess || {}).filter((m) => q === undefined || m.q === undefined || m.q === q);
/** With four drawings: the one that has had the least trouble so far. */
export function target(st) { const n = Object.values(st.crew || {}).map(() => Math.random() * .9); Object.values(st.mess || {}).forEach((m) => { n[m.q] += 1; }); return n.indexOf(Math.min(...n)); }
/** How far the pencil is off right now, in the paper's own units. The artist's phone adds it to every point. */
export function jolt(st, now, q) {
  const a = (st.tw === 'shaky' ? 26 : 0) + (messOf(st, q).some((m) => m.k === 'quake' && now >= m.t && now < m.t + HAVOC.quake.ms) ? 48 : 0); if (!a) return [0, 0];
  return [a * (Math.sin(now / 61) + Math.sin(now / 37 + 1)) / 2, a * (Math.sin(now / 53 + 2) + Math.sin(now / 29)) / 2];
}
/** The drawing is over: everything lets go of the paper, so everybody can see it. */
export function letGo(paper) {
  paper.querySelectorAll('.dmess').forEach((e) => { e.getAnimations().forEach((a) => a.cancel()); e.animate([{ opacity: 1 }, { opacity: 0 }], 350); setTimeout(() => e.remove(), 330); }); [paper, paper.querySelector('canvas')].forEach((e) => { (e._run || []).forEach((a) => a.cancel()); e._run = []; });
}
/** Plays what's new on this paper (.dpaper), and picks up in the middle after a reload. Tells about each new one once. */
export function havoc(paper, st, now, { calm, q, told = () => {} } = {}) {
  const seen = paper._mess || (paper._mess = new Set());
  messOf(st, q).forEach((m) => {
    const id = m.p + m.t, h = HAVOC[m.k], gone = Math.max(0, now - m.t); if (!h || seen.has(id)) return; // a phone whose clock runs a bit behind plays it right away, or it would miss it
    seen.add(id); if (gone > h.ms) return; if (gone < 2500) told(m, h);
    const opt = { duration: h.ms }, run = (e, frames, o = {}) => { const a = e.animate(frames, Object.assign({}, opt, o)); a.currentTime = gone; (e._run = e._run || []).push(a); return a; }, layer = (cls) => { const e = document.createElement('div'); e.className = `dmess ${cls}`; paper.append(e); setTimeout(() => e.remove(), h.ms - gone); return e; };
    // The same spots on every screen: they come out of the time it was thrown.
    let s = Math.floor(m.t) % 9973; const rnd = (a, b) => { s = (s * 1103 + 377) % 9973; return a + s / 9973 * (b - a); };
    if (m.k === 'splat') {
      const e = layer('paint'), size = paper.clientHeight;
      for (let i = 0; i < 4; i++) { const c = splashOf(COLORS[1 + Math.floor(rnd(0, 7))], size * rnd(.1, .15)); c.style.cssText = `left:${rnd(16, 84)}%;top:${rnd(18, 78)}%;width:${c.width / paper.clientWidth * 100}%`; e.append(c); if (!calm) { const a = c.animate([{ transform: 'translate(-50%,-50%) scale(.1)' }, { transform: 'translate(-50%,-50%) scale(1.15)', offset: .7 }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 260, delay: i * 110, fill: 'backwards' }); a.currentTime = gone; } }
      run(e, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(3%)', offset: .75 }, { opacity: 0, transform: 'translateY(22%)' }]);
    }
    if (m.k === 'dark') run(layer('night'), [{ transform: 'translate(-20%,12%)', opacity: 0 }, { transform: 'translate(-12%,-8%)', opacity: 1, offset: .03 }, { transform: 'translate(16%,-14%)', offset: .3 }, { transform: 'translate(10%,15%)', offset: .52 }, { transform: 'translate(-16%,10%)', offset: .74 }, { transform: 'translate(4%,-4%)', opacity: 1, offset: .93 }, { transform: 'none', opacity: 0 }], { easing: 'ease-in-out' });
    if (calm) return;
    if (m.k === 'quake') { const n = 46, c = paper.querySelector('canvas'); run(c, Array.from({ length: n + 1 }, (_, i) => { const k = i === 0 || i === n ? 0 : 1 - i / n * .6; return { transform: `translate(${rnd(-3.4, 3.4) * k}%,${rnd(-3.4, 3.4) * k}%) rotate(${rnd(-4, 4) * k}deg)` }; })); }
    const far = paper.classList.contains('wide') ? .58 : .68; // a wide one needs more room to turn
    if (m.k === 'spin') run(paper, [{ transform: 'rotate(0) scale(1)' }, { transform: `rotate(120deg) scale(${far})`, offset: .15 }, { transform: `rotate(960deg) scale(${far})`, offset: .85 }, { transform: 'rotate(1080deg) scale(1)' }], { easing: 'cubic-bezier(.4,0,.5,1)' });
  });
}
