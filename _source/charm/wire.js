// What a phone tells the big screen about its broom, and back. Never more than 80 characters, because the database takes no more.
//   phone: <which round they're ready for, 9 = they've had enough of the practice (1)><number of the last tap (2)><where it points now, see ../pointer/wire.js>
// The number of the last tap goes along with every message, so a lost one loses nothing, and no tap counts twice.
import { pack, unpack } from '../pointer/wire.js';
const KEEP = 6, MANY = 1296;
export const nextTap = (n) => (n + 1) % MANY, since = (a, b) => (a - b + MANY) % MANY;
export const packBroom = (wish, tap, how, no, rtt, L) => wish + tap.toString(36).padStart(2, '0') + pack(how, no, rtt, L.slice(-KEEP));
export function unpackBroom(text) { const m = /^([0-9])([0-9a-z]{2})(.+)$/.exec(String(text)), u = m && unpack(m[3]); return u && { ...u, wish: +m[1], tap: parseInt(m[2], 36) }; }
// The big screen to one phone. me = f flying, p a frog. aim = the rival a tap would zap now. sick = a friend who waits to be freed. is = what else is true, added up: 1 their next zap is a big one, 2 they wear the crown, 4 they're hidden in a cloud, 8 the giant frog is coming. kind = which round it is, see places.js. last = 1 when points count twice, 2 when the next zap wins. us, them = the points. wait = everybody waits for this phone to be ready.
const KEYS = ['phase', 'side', 'me', 'aim', 'sick', 'is', 'last', 'round', 'kind', 'us', 'them', 'hits', 'frees', 'won', 'all', 'wait'], WORDS = ['phase', 'me'], NAMES = ['aim', 'sick'];
export const tellPack = (o) => KEYS.map((k) => (NAMES.includes(k) ? [...String(o[k] || '').replace(/\|/g, '')].slice(0, 10).join('') : o[k] === undefined ? '' : +o[k] === +o[k] && typeof o[k] !== 'string' ? +o[k] : o[k])).join('|');
export function tellRead(text) { const p = String(text).split('|'); return p.length === KEYS.length ? Object.fromEntries(KEYS.map((k, i) => [k, NAMES.includes(k) ? p[i] : WORDS.includes(k) ? p[i].replace(/[^a-z]/g, '') : +p[i] || 0])) : null; }
