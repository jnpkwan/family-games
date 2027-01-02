// What a phone tells the big screen about its wand, and back. Never more than 80 characters, because the database takes no more.
//   phone: <pen: 0 up, 1 drawing><number of the last spell (2)><how good it was as each of the six shapes (6)><where it points, see ../pointer/wire.js>
// The last spell goes along with every message, so a lost one loses nothing, and its number keeps it from counting twice.
import { pack, unpack } from '../pointer/wire.js';
const C = '0123456789abcdefghijklmnopqrstuvwxyz', KEEP = 7, MANY = 1296;
export const nextCast = (n) => (n + 1) % MANY;
export const packWand = (pen, no, scores, ...aim) => { aim[3] = aim[3].slice(-KEEP); return `${pen ? 1 : 0}${no.toString(36).padStart(2, '0')}${[0, 1, 2, 3, 4, 5].map((i) => C[Math.round(((scores || [])[i] || 0) * 35)]).join('')}${pack(...aim)}`; };
export function unpackWand(text) { const m = /^([01])([0-9a-z]{2})([0-9a-z]{6})(.+)$/.exec(String(text)), u = m && unpack(m[4]); return u && { ...u, pen: m[1] === '1', cast: parseInt(m[2], 36), scores: m[3] === '000000' ? null : [...m[3]].map((c) => C.indexOf(c) / 35) }; }
// The big screen to one phone.
const KEYS = ['phase', 'side', 'may', 'want', 'left', 'of', 'out', 'how', 'cast', 'what', 'rune', 'us', 'them', 'ours', 'theirs', 'won', 'hits', 'blocks'], WORDS = ['phase', 'how', 'what'];
export const tellPack = (o) => KEYS.map((k) => (o[k] === undefined ? '' : o[k])).join('|');
export function tellRead(text) { const p = String(text).split('|'); return p.length === KEYS.length ? Object.fromEntries(KEYS.map((k, i) => [k, WORDS.includes(k) ? p[i].replace(/[^a-z]/g, '') : +p[i] || 0])) : null; }
