// A big word over the kitchen: 3, 2, 1, Cook!, Lights out! It lands, stays a moment, and goes.
export function shout(box, t, k, ms, calm) {
  if (!box) return; box.innerHTML = `<b class="${k < 0 ? '' : `t${k}`}${/[^ ]{7}/.test(t) ? ' long' : ''}">${t}</b>`; const e = box.firstChild;
  e.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }] : [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1, offset: .26 }, { transform: 'scale(1.03)', opacity: 1, offset: .84 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { if (e.isConnected) e.remove(); };
}
