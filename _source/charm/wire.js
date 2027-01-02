// What a phone tells the big screen about its broom, and back. Never more than 80 characters, because the database takes no more.
//   phone: <which round they're ready for, 9 = they've had enough of the practice, and 10 more while their thumb is down (1)><number of the last tap (2)><where it points now, see ../pointer/wire.js>
// The number of the last tap goes along with every message, so a lost one loses nothing, and no tap counts twice. The same goes for the thumb.
import { pack, unpack } from '../pointer/wire.js';
const KEEP = 6, MANY = 1296;
export const nextTap = (n) => (n + 1) % MANY, since = (a, b) => (a - b + MANY) % MANY;
export const packBroom = (wish, down, tap, how, no, rtt, L) => (wish + (down ? 10 : 0)).toString(36) + tap.toString(36).padStart(2, '0') + pack(how, no, rtt, L.slice(-KEEP));
export function unpackBroom(text) { const m = /^([0-9a-j])([0-9a-z]{2})(.+)$/.exec(String(text)), u = m && unpack(m[3]), w = m && parseInt(m[1], 36); return u && { ...u, wish: w % 10, down: w > 9, tap: parseInt(m[2], 36) }; }
// The big screen to one phone. me = what they can do now (state in rules.js). friend = who waits at the other end of their golden line. last = 1 when dawn is close. kind = whose clue is on the card. lines, caught = what they did. broke = how often something broke their side's drawing. won, all = who took it, and whether that was the match. wait = everybody waits for this phone to be ready.
const KEYS = ['phase', 'side', 'me', 'friend', 'last', 'round', 'kind', 'lines', 'caught', 'broke', 'won', 'woke', 'all', 'wait'], WORDS = ['phase', 'me'];
export const tellPack = (o) => KEYS.map((k) => (k === 'friend' ? [...String(o[k] || '').replace(/\|/g, '')].slice(0, 12).join('') : WORDS.includes(k) ? o[k] || '' : +o[k] || 0)).join('|');
export function tellRead(text) { const p = String(text).split('|'); return p.length === KEYS.length ? Object.fromEntries(KEYS.map((k, i) => [k, k === 'friend' ? p[i] : WORDS.includes(k) ? p[i].replace(/[^a-z]/g, '') : +p[i] || 0])) : null; }
