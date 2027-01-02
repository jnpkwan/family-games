// What a phone tells the big screen about its wand, and back. Never more than 80 characters, because the database takes no more.
//   phone: <pen: 0 up, 1 drawing><number of the last shape (2)><which shape (1), - for none><number of the last tap (2)><where that tap pointed: across (3), down (3)><where it points now, see ../pointer/wire.js>
// The last shape and the last tap go along with every message, so a lost one loses nothing, and their numbers keep them from counting twice. When several taps come in one message, they all point where the last one did.
import { pack, unpack } from '../pointer/wire.js';
const KEEP = 5, MANY = 1296, MID = 36 ** 3 / 2, N36 = (n, w) => Math.max(0, Math.min(36 ** w - 1, Math.round(n))).toString(36).padStart(w, '0'), D36 = (s) => (parseInt(s, 36) - MID) / 100;
export const nextCast = (n) => (n + 1) % MANY, since = (a, b) => (a - b + MANY) % MANY;
export const packWand = (pen, no, rune, tap, ...aim) => { aim[3] = aim[3].slice(-KEEP); return `${pen ? 1 : 0}${N36(no, 2)}${rune < 0 ? '-' : rune}${N36(tap.no, 2)}${N36(tap.x * 100 + MID, 3)}${N36(tap.y * 100 + MID, 3)}${pack(...aim)}`; };
export function unpackWand(text) { const m = /^([01])([0-9a-z]{2})([0-5-])([0-9a-z]{2})([0-9a-z]{3})([0-9a-z]{3})(.+)$/.exec(String(text)), u = m && unpack(m[7]); return u && { ...u, pen: m[1] === '1', cast: parseInt(m[2], 36), rune: m[3] === '-' ? -1 : +m[3], tap: parseInt(m[4], 36), tx: D36(m[5]), ty: D36(m[6]) }; }
// The big screen to one phone. load = what the wand holds. on = the spells that stick, one bit each. pop = taps until the bubble bursts. aim = what a tap would do now: t throw, s swat, h help, '' nothing. name = to whom.
// mate = a shape a friend holds, good for a giant one. g = where the giant spell is, + is toward the others. self, of, them = how many are still themselves here, of how many, and over there.
const KEYS = ['phase', 'side', 'load', 'on', 'pop', 'aim', 'name', 'mate', 'g', 'cast', 'what', 'rune', 'self', 'of', 'them', 'hits', 'swats', 'frees', 'won', 'left'], WORDS = ['phase', 'aim', 'what'];
export const tellPack = (o) => KEYS.map((k) => (k === 'name' ? [...String(o.name || '').replace(/\|/g, '')].slice(0, 10).join('') : o[k] === undefined ? '' : o[k])).join('|');
export function tellRead(text) { const p = String(text).split('|'); return p.length === KEYS.length ? Object.fromEntries(KEYS.map((k, i) => [k, k === 'name' ? p[i] : WORDS.includes(k) ? p[i].replace(/[^a-z]/g, '') : +p[i] || 0])) : null; }
