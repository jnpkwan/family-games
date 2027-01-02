// What the big screen and a phone say to each other, besides where it points (../pointer/wire.js). Both have to fit in the 80 characters the database takes.
// The big screen to one phone: <phase>|<team>|<their points>|<the others' points>|<air, 0 to 100>|<mood>|<its number>|<meters deep>|<dive>|<won: 1, lost: -1, even: 0>
export const tellPack = (o) => [o.phase, o.team, o.us, o.them, Math.round(o.air * 100), o.mood, o.n, o.deep, o.dive, o.won].join('|');
export function tellRead(s) { const p = String(s).split('|'); if (p.length !== 10) return null; const n = (i) => +p[i] || 0; return { phase: p[0], team: n(1) ? 1 : 0, us: n(2), them: n(3), air: n(4) / 100, mood: p[5], n: n(6), deep: n(7), dive: n(8), won: n(9) }; }
// Taps, and the wish for the other team, are counted, and the count goes along with every message, so a lost one loses nothing.
export const ROUND = 1296;
export const bitPack = (text, wish, taps = 0) => `${text}~${wish % 10}${(taps % ROUND).toString(36).padStart(2, '0')}`;
export function bitRead(s) { const m = /^(.*?)(?:~(\d)([0-9a-z]{2})?)?$/.exec(String(s)); return { text: m ? m[1] : '', wish: m && m[2] ? +m[2] : 0, taps: m && m[3] ? parseInt(m[3], 36) : 0 }; }
