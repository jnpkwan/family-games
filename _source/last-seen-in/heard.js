// WHAT THIS DEVICE HAS HEARD BEFORE: clues, "Good to know" lines and countries, in the order they came by.
// So a country that comes round again has something new to tell, and countries nobody has been to for a while come first.
// It lives next to the saved game, not inside it, because it has to outlast every case.
const KEY = 'last-seen-in-heard', KEPT = 6000;
let order = new Map(), n = 0;
const mark = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
try { for (const m of (localStorage.getItem(KEY) || '').split(' ')) if (m) order.set(m, ++n); } catch { /* private window: it remembers until the page closes */ }

/** 0 for something new, otherwise the higher the more recent. */
export const heard = t => order.get(mark(t)) || 0;
/** Put these at the recent end of the list. */
export function remember(...texts) {
  for (const t of texts) { const m = mark(t); order.delete(m); order.set(m, ++n); }
  try { localStorage.setItem(KEY, [...order.keys()].slice(-KEPT).join(' ')); } catch { /* same */ }
}
/** Something new from the first list that has it. Once it has all been heard, whatever was longest ago. */
export function newest(...lists) {
  for (const l of lists) { const a = l.filter(t => !heard(t)); if (a.length) return a[Math.floor(Math.random() * a.length)]; }
  return lists.flat().sort((a, b) => heard(a) - heard(b))[0];
}
