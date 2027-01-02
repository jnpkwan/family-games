// What a phone tells the big screen about its sword, and back. The database takes 80 characters at most, so one message fits in that, too.
//   phone: <how><number of the last reading>.<its time>.<round trip>.<readings, oldest first>   One reading: across (3), down (3), milliseconds before the last one (1, in fours)
//   how: a = not lined up yet, p = a sword, f = a finger on the glass, z = put away. While somebody sets their aim (setup.js) it says what they're pointing at: a = the middle, b, c and d = the spots 1, 2 and 3, e = done, this is where it landed.
//        The big screen gets how = 'a' for all of them, and step = 0 to 4, so a game only has to know who plays and who doesn't.
//   Now and then it ends in !<how wide the screen is for them, in tenths of a degree (2)><how far they missed the middle, in quarters of a degree (1)>
// Readings are sent again with the next ones, so a lost message loses nothing.
const N36 = (n, w) => Math.max(0, Math.min(36 ** w - 1, Math.round(n))).toString(36).padStart(w, '0'), FINE = 100, MID = 36 ** 3 / 2, WRAP = 36 ** 5;
export const MOST = 8;
export const sayWide = (wide, miss = 0) => `!${N36(wide * 10, 2)}${N36(miss * 4, 1)}`;
/** how = a letter, or a letter and how wide the screen is, as setup.js says it. */
export function pack(how, no, rtt, L) {
  const wide = how.length > 1 && (how[0] === 'e' || no % 16 === 0) ? how.slice(1) : ''; how = how[0];
  const last = L[L.length - 1]; if (!last) return `${how}${no.toString(36)}.0.0.${wide}`;
  return `${how}${no.toString(36)}.${(Math.round(last.t) % WRAP).toString(36)}.${Math.round(Math.min(999, rtt || 0)).toString(36)}.${L.slice(-MOST).map((s) => N36(s.x * FINE + MID, 3) + N36(s.y * FINE + MID, 3) + N36((last.t - s.t) / 4, 1)).join('')}${wide}`;
}
export function unpack(text) {
  const m = /^([a-fpz])([0-9a-z]+)\.([0-9a-z]+)\.([0-9a-z]+)\.((?:[0-9a-z]{7})*)(?:!([0-9a-z]{2})([0-9a-z]))?$/.exec(String(text)); if (!m) return null;
  const t = parseInt(m[3], 36), no = parseInt(m[2], 36), L = m[5].match(/.{7}/g) || [];
  const step = 'abcde'.indexOf(m[1]);
  return { how: step < 0 ? m[1] : 'a', step, ...(m[6] ? { wide: parseInt(m[6], 36) / 10, miss: parseInt(m[7], 36) / 4 } : {}), no, rtt: parseInt(m[4], 36), list: L.map((s, i) => ({ no: no - (L.length - 1 - i), x: (parseInt(s.slice(0, 3), 36) - MID) / FINE, y: (parseInt(s.slice(3, 6), 36) - MID) / FINE, t: t - parseInt(s[6], 36) * 4 })) };
}
// The big screen to one phone: <phase>|<points>|<cuts>|<durians>|<place>|<how many play>|<color>
export const tellPack = (o) => [o.phase, o.pts, o.cuts, o.bad, o.place, o.of, o.color].join('|');
export function tellRead(text) { const p = String(text).split('|'); return p.length < 7 ? null : { phase: p[0], pts: +p[1] || 0, cuts: +p[2] || 0, bad: +p[3] || 0, place: +p[4] || 0, of: +p[5] || 0, color: /^#[0-9A-F]{6}$/i.test(p[6]) ? p[6] : '' }; }

// A phone's clock on the big screen's own. The quickest message tells how far apart the two are, and how late the others were.
export function makeClock() {
  const B = []; let off = null; // the quickest of each second, for the last six
  return { hear(t, now) { const k = Math.floor(now / 1000), d = now - t, b = B[B.length - 1]; if (b && b[0] === k) b[1] = Math.min(b[1], d); else { B.push([k, d]); while (B[0][0] < k - 6) B.shift(); } off = B.reduce((m, x) => Math.min(m, x[1]), Infinity); return off; }, at: (t) => (off === null ? null : t + off) };
}
