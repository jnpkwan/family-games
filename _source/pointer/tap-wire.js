// What a phone says in a game with taps: where it points, as in every pointer game (wire.js), and behind that its last taps. Each tap goes along with every message for a while, so a lost message loses none,
// and its number keeps the big screen from counting it twice. Five readings and three taps fit in the 80 characters the database takes.
//   <readings>~<number of the last tap>.<taps, oldest first>   One tap: across (3), down (3), how long before the last reading, or now (2, in steps of 8 ms, plus KIND for every step of its kind: a game can have taps of more than one kind, and says itself what they mean)
import { pack as readings, unpack as readingsOf } from './wire.js';
export const TAPS = 3, KEEP = 1500, FEW = 5, KIND = 400; const MID = 36 ** 3 / 2, N36 = (n, w) => Math.max(0, Math.min(36 ** w - 1, Math.round(n))).toString(36).padStart(w, '0');
/** taps = [{ no, x, y, t, kind }], oldest first. kind is 0 when it's left out, 2 at most. 3 works as well, but then t means nothing. */
export function pack(how, no, rtt, L, taps = [], now = 0) {
  const T = taps.filter((a) => now - a.t < KEEP).slice(-TAPS), head = readings(T.length > 2 ? how[0] : how, no, rtt, L.slice(-FEW)); if (!T.length) return head; const at = L.length ? L[L.length - 1].t : T[T.length - 1].t;
  return `${head}~${(T[T.length - 1].no % 36 ** 3).toString(36)}.${T.map((a) => N36(a.x * 100 + MID, 3) + N36(a.y * 100 + MID, 3) + N36(Math.max(0, Math.min(KIND - 1, (at - a.t) / 8 + 64)) + (a.kind || 0) * KIND, 2)).join('')}`;
}
export function unpack(text) {
  const [head, tail] = String(text).split('~'), u = readingsOf(head); if (!u) return null; const m = /^([0-9a-z]{1,3})\.((?:[0-9a-z]{8}){1,3})$/.exec(tail || ''), at = u.list.length ? u.list[u.list.length - 1].t : null; u.taps = []; if (!m) return u;
  const no = parseInt(m[1], 36), T = m[2].match(/.{8}/g); u.taps = T.map((s, i) => ({ no: no - (T.length - 1 - i), x: (parseInt(s.slice(0, 3), 36) - MID) / 100, y: (parseInt(s.slice(3, 6), 36) - MID) / 100, kind: Math.floor(parseInt(s.slice(6), 36) / KIND), t: at === null ? null : at - (parseInt(s.slice(6), 36) % KIND - 64) * 8 })); return u;
}
