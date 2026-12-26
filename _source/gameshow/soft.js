// Soft changes. Nothing on a screen is swapped in one blink: what was there stays for a moment and fades away, on top of what replaces it.
// Used by the big screen, the phones, and Flight (last-seen-in). With "reduce motion" on, everything here steps aside.
const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const every = (e) => [e, ...e.querySelectorAll('*')];
// Nobody should find a part of the old screen by its name. #hint becomes .w-hint, which the style sheets know too. Inside a drawing the names stay: its colors are looked up by them.
const nameless = (L) => L.forEach((e) => { if (e.id && !e.ownerSVGElement) { e.classList.add(`w-${e.id}`); e.removeAttribute('id'); } });
const go = (e, ms, to) => {
  e.classList.add('passing'); e.inert = true; e.setAttribute('aria-hidden', 'true'); e.style.pointerEvents = 'none';
  e.animate([{ opacity: getComputedStyle(e).opacity }, Object.assign({ opacity: 0 }, to)], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  setTimeout(() => e.remove(), ms); return e;
};

// Call this just before drawing a part again. A copy of how it looks right now fades away over it.
// keep = colors that are about to change around it. rise = how long the new one takes to come up. up = how far the page is about to scroll back.
export function fadeFrom(el, { ms = 280, to = {}, rise = 0, up = 0, keep = [] } = {}) {
  if (calm || document.hidden || !el || !el.offsetWidth) return;
  const c = el.cloneNode(true), A = every(el), B = every(c), at = new Map(A.map((e, i) => [e, B[i]])), runs = new Map();
  // Whatever is moving goes on from where it is: a copy would start over.
  el.getAnimations({ subtree: true }).forEach((a) => {
    const t = a.effect && a.effect.target, b = at.get(t); if (!b) return;
    if (a.animationName) runs.set(a.animationName + (a.effect.pseudoElement || '') + B.indexOf(b), a.currentTime); else if (!a.effect.pseudoElement) { const s = getComputedStyle(t); b.style.opacity = s.opacity; b.style.transform = s.transform; b.style.filter = s.filter; }
  });
  A.forEach((e, i) => { if (e.tagName === 'CANVAS' && e.width && e.height) { const x = B[i].getContext('2d'); if (x) x.drawImage(e, 0, 0); } else if (e.tagName === 'INPUT') B[i].value = e.value; });
  // The page around it may be about to change its look, so the copy keeps its own.
  const now = getComputedStyle(el), fixed = now.position === 'fixed'; ['--soft', '--glass', '--glass2', 'padding', 'gap', 'color', ...keep].forEach((k) => c.style.setProperty(k, now.getPropertyValue(k)));
  if (!fixed) Object.assign(c.style, { position: 'absolute', boxSizing: 'border-box', margin: 0, left: `${el.offsetLeft}px`, top: `${el.offsetTop - up}px`, right: 'auto', bottom: 'auto', width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, minHeight: 0, maxWidth: 'none', maxHeight: 'none' });
  nameless(B); el.after(c);
  c.getAnimations({ subtree: true }).forEach((a) => { const t = a.effect && runs.get(a.animationName + (a.effect.pseudoElement || '') + B.indexOf(a.effect.target)); if (t != null) a.currentTime = t; else try { a.finish(); } catch { /* one that never ends */ } });
  A.forEach((e, i) => { if (e.scrollTop) B[i].scrollTop = e.scrollTop; });
  if (rise) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: rise, easing: 'ease-out' });
  return go(c, ms, to);
}

// A whole screen makes way for the next one: the old one stays exactly as it is, still moving, and an empty one takes its place. Returns the empty one.
export function nextScreen(old, ms, to) {
  const n = old.cloneNode(false); n.className = old.classList[0] || ''; if (calm || document.hidden) { old.replaceWith(n); return n; }
  nameless(every(old)); old.before(n); go(old, ms, to); return n;
}

// On to another page: one color comes up over everything, and the next page starts on that color.
export function onward(paint, then) {
  if (calm) return then(); const e = document.createElement('div'); e.className = 'onward'; e.style.cssText = 'position:fixed;inset:0;z-index:99'; e.style.background = paint; document.body.append(e);
  e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); setTimeout(then, 300);
}
// The games page closes that color back into the game's own card (home.js).
export const homeward = (game, paint, then) => { try { sessionStorage.setItem('party-from', JSON.stringify({ g: game, c: paint })); } catch { /* it just opens */ } onward(paint, then); };
addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.onward').forEach((x) => x.remove()); });
// Color to the same color needs no melt of its own: for a moment, that one could show plain white.
addEventListener('pageswap', (e) => { if (document.querySelector('.onward')) e.viewTransition?.skipTransition(); });
