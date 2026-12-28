// How one screen becomes the next. The old one is lifted off the page and leaves while the new one arrives, so nothing
// blinks. Going deeper moves left, going back moves right. A selfie opens into a poster and folds back into the selfie,
// and a game's card grows into the top of its page. Phones set to "reduce motion" simply change screens.
import { calm } from './fx.js';
const can = !calm && !!Element.prototype.animate, OUT = 'cubic-bezier(.22,1,.36,1)', SOFT = 'cubic-bezier(.4,0,.2,1)';
const DEEP = ['load', 'gate', 'drum', 'home', 'gens', 'same', 'selfie', 'hi', 'menu', 'board', 'intro', 'warm', 'rules', 'result', 'won', 'me'], FACE = '.star span,.shutter.has,.total .face span,.hop.on';
const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
const run = (e, frames, duration, easing = OUT, delay = 0) => { try { return e.animate(frames, { duration, easing, delay, fill: 'both' }); } catch { return null; } };
let ghost = null, end = 0, timer = 0;
const clear = () => { clearTimeout(timer); if (ghost) ghost.remove(); ghost = null; };
export const settled = () => new Promise((ok) => setTimeout(ok, Math.max(0, end - performance.now())));

// Before the change: takes the old screen off `app`. `sky` is a sky that stays where it is because the next screen has it too.
export function lift(app, was, { sky, bare, tapped }) {
  clear(); if (!can || !was || was === 'play') return null;
  const R = app.getBoundingClientRect(), old = { was, face: box(app.querySelector(FACE)), card: tapped && tapped.classList.contains('game') ? box(tapped) : null };
  if (bare) return old;
  ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.style.cssText = app.style.cssText; ghost.setAttribute('aria-hidden', 'true'); const page = document.createElement('div'); page.className = app.className.replace(/\bin\b/, ''); page.dataset.screen = was; page.style.cssText = `${app.style.cssText};position:absolute;margin:0;top:${R.top}px;left:${R.left}px;width:${R.width}px`;
  [...app.childNodes].forEach((n) => { if (n === sky) return; if (n.classList && (n.classList.contains('sky') || n.classList.contains('flat'))) { old.back = n; ghost.appendChild(n); } else page.appendChild(n); });
  page.querySelectorAll('[id]').forEach((n) => { if (!/^rk/.test(n.id)) n.removeAttribute('id'); }); // the rockets need theirs for their shine
  ghost.appendChild(page); old.page = page; return old;
}

// After the change: the old screen leaves and the new one comes in.
export function land(app, old, name) {
  if (!can || !old || name === 'play') { clear(); return; }
  const flat = app.querySelector('.flat'), sky = app.querySelector('.sky'), kids = [...app.children].filter((e) => e !== flat && e !== sky && !e.classList.contains('crews')), dir = DEEP.indexOf(name) < DEEP.indexOf(old.was) ? -1 : 1, face = app.querySelector(FACE), at = box(face), far = Math.hypot(innerWidth, innerHeight), g = ghost;
  // Only what's on the screen moves. A long list would be too much for an old phone.
  const arrive = (x, y, ms, delay) => kids.forEach((e) => { const r = e.getBoundingClientRect(); if (r.top > innerHeight || r.height > innerHeight * 2.5) return; const a = run(e, [{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }], ms, OUT, delay); if (a) a.onfinish = () => a.cancel(); });
  let ms = 480;
  if (g) document.body.appendChild(g);
  if (flat && !(old.back && old.back.classList.contains('flat'))) { // into a poster
    const c = old.face || { left: innerWidth / 2, top: innerHeight * .34, width: 0, height: 0 }, x = c.left + c.width / 2, y = c.top + c.height / 2; ms = 720;
    if (g) { g.classList.add('under'); run(old.page, [{ opacity: 1 }, { opacity: 0 }], 260, SOFT); }
    const f = run(flat, [{ clipPath: `circle(${c.width / 2}px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], ms, 'cubic-bezier(.3,.1,.1,1)'); if (f) f.onfinish = () => f.cancel();
    if (old.face && at) { // the selfie flies to its new place, and the rest follows it
      face.parentNode.classList.add('flown'); kids.splice(kids.findIndex((e) => e.contains(face)), 1);
      const a = run(face, [{ transform: `translate(${x - at.left - at.width / 2}px,${y - at.top - at.height / 2}px) scale(${c.width / at.width})` }, { transform: 'none' }], 640, OUT); if (a) a.onfinish = () => a.cancel();
    }
    arrive(0, 22, 560, 200);
  } else if (g && old.back && old.back.classList.contains('flat') && at && !flat) { // out of a poster, back into the selfie
    const x = at.left + at.width / 2, y = at.top + at.height / 2; ms = 560; run(old.page, [{ opacity: 1 }, { opacity: 0 }], 180, SOFT);
    run(g, [{ clipPath: `circle(${far}px at ${x}px ${y}px)` }, { clipPath: `circle(${at.width / 2}px at ${x}px ${y}px)`, opacity: 1, offset: .92 }, { clipPath: `circle(${at.width / 2}px at ${x}px ${y}px)`, opacity: 0 }], ms, 'cubic-bezier(.5,0,.15,1)');
  } else {
    const stage = old.card && box(app.querySelector('.stage'));
    if (g) { run(old.page, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${stage ? 0 : dir * -26}px)` }], 220, SOFT); if (old.back) run(old.back, [{ opacity: 1 }, { opacity: 0 }], 420, SOFT); }
    if (sky && old.back !== sky && !old.kept) { const a = run(sky, [{ opacity: 0 }, { opacity: 1 }], 420, SOFT); if (a) a.onfinish = () => a.cancel(); }
    if (stage) { // the card grows into the top of its page
      const s = app.querySelector('.stage'), c = old.card, a = run(s, [{ transform: `translateY(${c.top - stage.top - (stage.height - c.height) / 2}px)`, clipPath: `inset(${Math.max(0, (stage.height - c.height) / 2)}px ${c.left - stage.left}px round 24px)` }, { transform: 'none', clipPath: 'inset(0px 0px round 0px)' }], 620, OUT); if (a) a.onfinish = () => a.cancel();
      const holder = kids.findIndex((e) => e.contains(s)); kids.splice(holder, 1, ...[...s.parentNode.children].filter((e) => e !== s)); ms = 620; arrive(0, 26, 520, 130);
    } else arrive(dir * 30, 0, 460, g ? 70 : 0);
  }
  end = performance.now() + ms + 80; if (g) timer = setTimeout(() => { if (ghost === g) clear(); }, ms + 60);
}
