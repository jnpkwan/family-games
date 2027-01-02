// What a phone tells the big screen about its wand, and back. Never more than 80 characters, because the database takes no more.
//   phone: <which round they're ready for, 9 = they've had enough of the practice, and 10 more while they're drawing (1)><number of the last drawing (2)><how many things it may be (1)><each of those: which spell (1) and how good (1)><where it points now, see ../pointer/wire.js>
// The last drawing goes along with every message, so a lost one loses nothing, and its number keeps it from counting twice.
import { pack, unpack } from '../pointer/wire.js';
const KEEP = 6, MANY = 1296, ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const MOST = 5, nextCast = (n) => (n + 1) % MANY, since = (a, b) => (a - b + MANY) % MANY;
export const packWand = (wish, pen, cast, G, how, no, rtt, L) => `${(wish + (pen ? 10 : 0)).toString(36)}${cast.toString(36).padStart(2, '0')}${Math.min(MOST, G.length)}${G.slice(0, MOST).map(([k, v]) => ABC[k] + Math.round(Math.max(0, Math.min(1, v)) * 35).toString(36)).join('')}${pack(how, no, rtt, L.slice(-KEEP))}`;
export function unpackWand(text) {
  const s = String(text), m = /^([0-9a-j])([0-9a-z]{2})([0-5])/.exec(s); if (!m) return null; const n = +m[3], G = []; for (let i = 0; i < n; i++) { const k = ABC.indexOf(s[4 + i * 2] || '-'), v = parseInt(s[5 + i * 2], 36); if (k < 0 || !(v >= 0)) return null; G.push([k, v / 35]); }
  const u = unpack(s.slice(4 + n * 2)), w = parseInt(m[1], 36); return u && { ...u, wish: w % 10, pen: w > 9, cast: parseInt(m[2], 36), G };
}
// The big screen to one phone. ask = the spell they have to yell, plus one (0 = none right now), and left = the seconds it still has. dare = what the dragon dares everybody to draw, plus one. 100 = the full moon, and everybody draws one, 200 = this one has drawn theirs, 300 = the dragon has just sneezed.
// no, how, what = what came of their drawing with that number (cast in rules.js). helped, who = how many of their own spells were cast, and who did the last one. who is also who was quicker (how = double or after). wait = everybody waits for this phone to be ready, and in a round: they missed two and haven't touched it, so the computer plays for them.
const KEYS = ['phase', 'side', 'round', 'ask', 'left', 'dare', 'no', 'how', 'what', 'helped', 'who', 'missed', 'casts', 'won', 'all', 'wait'], WORDS = ['phase', 'how'];
export const tellPack = (o) => KEYS.map((k) => (k === 'who' ? [...String(o[k] || '').replace(/\|/g, '')].slice(0, 12).join('') : WORDS.includes(k) ? o[k] || '' : +o[k] || 0)).join('|');
export function tellRead(text) { const p = String(text).split('|'); return p.length === KEYS.length ? Object.fromEntries(KEYS.map((k, i) => [k, k === 'who' ? p[i] : WORDS.includes(k) ? p[i].replace(/[^a-z]/g, '') : +p[i] || 0])) : null; }
