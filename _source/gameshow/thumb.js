// The trackpad under a thumb, for every game that's steered with one: Tide, Simmer, Stealth, Eclipse, Brink and Haven.
// One finger steers. Another one takes over as soon as it slides further than the first, so it doesn't matter who lands before who lifts, or whether a palm rests on the glass.
// A phone sometimes forgets to say that a finger went up (a call, a notification pulled down). Then the next finger just takes over too: nobody is ever left with a player who won't move.
// down(e) = a finger starts to steer from here, move(e) = it slides, up(e) = nobody steers anymore.
const SLIDE = 8; // pixels: less is only a finger being put down
export function oneThumb(Z, { down, move, up }) {
  const F = new Map(); let id = null; const stop = (e) => { if (id === null) return; id = null; up(e); };
  const take = (e) => { stop(e); id = e.pointerId; F.forEach((f) => { f.d = 0; }); down(e); }, held = (e) => e.pointerType !== 'mouse' || e.buttons > 0;
  Z.onpointerdown = (e) => { try { Z.setPointerCapture(e.pointerId); } catch { /* fine */ } F.forEach((f) => { f.d = 0; }); F.set(e.pointerId, { x: e.clientX, y: e.clientY, d: 0 }); if (id === null || id === e.pointerId) take(e); };
  Z.onpointermove = (e) => {
    if (!F.has(e.pointerId)) { if (!held(e)) return; F.set(e.pointerId, { x: e.clientX, y: e.clientY, d: 0 }); }
    const f = F.get(e.pointerId); f.d += Math.hypot(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY;
    if (e.pointerId === id) return move(e); if (id === null || (f.d >= SLIDE && f.d > ((F.get(id) || {}).d || 0))) take(e);
  };
  Z.onpointerup = Z.onpointercancel = Z.onlostpointercapture = (e) => { F.delete(e.pointerId); if (e.pointerId === id) stop(e); };
  // No finger left on it, whatever was said about each of them.
  const none = (e) => { if (e.targetTouches.length) return; F.clear(); stop(e); }; Z.addEventListener('touchend', none); Z.addEventListener('touchcancel', none);
}
