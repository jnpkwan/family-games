// Every tap on a button that moves the game along counts.
// A browser throws a tap away when the thumb slides a little on the glass (Start gets hit in a hurry), and when the page was drawn again between finger down and finger up, because then the button under it is a new one.
// Both looked like a button that sometimes does nothing. So when a finger goes down and up on the same button and no click follows, this one clicks it after all.
// A finger that scrolls, leaves the button or stays down for long means something else, and is left alone. Used by every page of every game, Flight and the New Year game too.
const SURE = '.dock button,#how button,button.go,.smgot,.hsgot,[data-ready],[data-again],[data-pass],[data-skip],[data-do],.dk-start button,#paused button,#go,.cta,.go button,button[data-go],button[data-act]:not([data-act=ev])';
const NEAR = 24, LONG = 1500, LATE = 90; // how far past its edge still counts, how long a tap can take, and how long a real click gets to come first
export function sureTaps() {
  const at = (x) => (x && x.closest ? x.closest(SURE) : null), say = (b) => b.id || JSON.stringify(Object.assign({}, b.dataset)) + b.textContent.replace(/[\d\s]+/g, ''); // which button it is, also after the page was drawn again. The seconds on it may have changed
  let down = null, wait = 0, deaf = 0;
  // A sideways slide is never a scroll here. Without this the browser takes the finger away, and the tap with it. First in the page, so a button's own rule (none: no slide at all) wins.
  const css = document.createElement('style'); css.textContent = `${SURE}{touch-action:pan-y pinch-zoom}`; document.head.prepend(css);
  addEventListener('pointerdown', (e) => { const b = e.isPrimary !== false && !e.button ? at(e.target) : null; down = b && !b.disabled ? { b, id: e.pointerId, t: performance.now(), is: say(b) } : null; }, true);
  addEventListener('pointercancel', () => { down = null; }, true);
  addEventListener('pointerup', (e) => {
    const d = down; down = null; if (!d || d.id !== e.pointerId || performance.now() - d.t > LONG) return;
    const same = (b) => b && b.isConnected && !b.disabled && !b.closest('[inert]') && say(b) === d.is, over = (b) => { const r = b.getBoundingClientRect(); return e.clientX > r.left - NEAR && e.clientX < r.right + NEAR && e.clientY > r.top - NEAR && e.clientY < r.bottom + NEAR; };
    clearTimeout(wait); wait = setTimeout(() => { wait = 0; const b = same(d.b) ? d.b : at(document.elementFromPoint(e.clientX, e.clientY)); if (!same(b) || !over(b)) return; deaf = performance.now() + 400; b.click(); }, LATE);
  }, true);
  // The real click came: nothing to do. If it comes after all, when this one has clicked already, it doesn't count twice.
  addEventListener('click', (e) => { if (!e.isTrusted || !at(e.target)) return; if (performance.now() < deaf) { deaf = 0; e.stopImmediatePropagation(); e.preventDefault(); } else if (wait) { clearTimeout(wait); wait = 0; } }, true);
}
