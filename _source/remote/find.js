// What's under the host's pointer, and what would be pressed if they tapped now. It works on every page without that page knowing about it.
const SEL = 'a[href],button,summary,label,[role=button],input[type=checkbox],input[type=radio]', NOT = 'select,textarea,input[type=range],input[type=text],input:not([type]),a[target=_blank],a[download],a[href^="mailto:"],[data-remote=off],[data-remote=off] *,[data-dk=close],[data-dk=unscore]'; // the last two end the night or clear the scores: nobody gets those back, so they stay with the mouse
const RINGS = [[.018, 8], [.036, 12], [.055, 14]]; // how far beside something still counts, in widths of the screen, and how many places it looks at on each ring
const frameOf = (e) => { try { return e.tagName === 'IFRAME' && e.contentDocument && e.contentDocument.body ? e.contentDocument : null; } catch { return null; } };
/** The element right there, also inside a page within the page (Tempo and Shade open that way). x0, y0 = where its page begins. */
export function at(x, y, doc = document, x0 = 0, y0 = 0) { const e = doc.elementFromPoint(x - x0, y - y0), d = e && frameOf(e); if (!d) return e && { e, x0, y0 }; const r = e.getBoundingClientRect(); return at(x, y, d, x0 + r.left + e.clientLeft, y0 + r.top + e.clientTop) || { e, x0, y0 }; }
const off = (e) => e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('[inert]') || /^full screen$/i.test((e.textContent || '').trim()); // a browser only goes full screen for a real click
function press(e) {
  const b = e.closest(SEL); if (b) return b.matches(NOT) || off(b) ? null : b; if (e.matches(NOT)) return null;
  const V = e.ownerDocument.defaultView, hand = (n) => n && n.nodeType === 1 && V.getComputedStyle(n).cursor === 'pointer'; if (!hand(e)) return null; while (hand(e.parentElement)) e = e.parentElement; return off(e) || e === e.ownerDocument.body || e === e.ownerDocument.documentElement ? null : e;
}
/** What a tap at this place presses: what's there, or the nearest thing around it. A hand isn't a mouse. */
export function aimed(x, y) {
  const there = at(x, y), own = there && press(there.e); if (own) return Object.assign({}, there, { e: own, far: 0 });
  for (const [r, n] of RINGS) for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, p = at(x + Math.cos(a) * r * innerWidth, y + Math.sin(a) * r * innerWidth), b = p && press(p.e); if (b) return Object.assign({}, p, { e: b, far: r }); }
  return null;
}
export const box = (t) => { const r = t.e.getBoundingClientRect(); return { x: r.left + t.x0, y: r.top + t.y0, w: r.width, h: r.height }; };
/** What it's called, for the phone. */
export function named(e) { const h = e.querySelector && e.querySelector('h1,h2,h3,b,strong'), t = e.getAttribute('aria-label') || (h && e.matches('a.card') && h.textContent) || (h && e.children.length > 1 && h.textContent) || e.textContent || ''; return t.replace(/[‹›]/g, '').replace(/\s+/g, ' ').trim().slice(0, 34); }
/** What moves when they want to see more of the page there. */
export function scroller(x, y) {
  const p = at(x, y); if (!p) return null; const V = p.e.ownerDocument.defaultView, root = p.e.ownerDocument.scrollingElement; for (let e = p.e; e && e !== root && e !== p.e.ownerDocument.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 6 && /auto|scroll/.test(V.getComputedStyle(e).overflowY)) return { e, top: e.getBoundingClientRect().top + p.y0, h: e.clientHeight };
  const fixed = [root, p.e.ownerDocument.body].some((e) => e && /hidden|clip/.test(V.getComputedStyle(e).overflowY)); return root && !fixed && root.scrollHeight > V.innerHeight + 6 ? { e: root, top: p.y0, h: V.innerHeight } : null;
}
