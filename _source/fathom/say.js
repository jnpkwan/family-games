// What the big screen and a phone say to each other, besides where it points (../pointer/wire.js). Both have to fit in the 80 characters the database takes.
// The big screen to one phone: <phase>|<crew>|<job>|<mood>|<seconds until they have to go up>|<where this crew is on the big screen, 1 to 99 from left to right>|<meters deep>|<points>|<dive>|<place at the end>|<1 = you're the last one who isn't ready>|<which place, the number in sites.js>
// Only the one with the air is told that, in seconds. Nobody else sees it.
export const tellPack = (o) => [o.phase, o.team, o.job, o.mood, o.air, o.lane || 0, o.deep, o.pts, o.dive, o.place, o.wait, o.site || 0].join('|');
export function tellRead(s) { const p = String(s).split('|'); if (p.length !== 12) return null; const n = (i) => +p[i] || 0; return { phase: p[0], team: n(1), job: p[2], mood: p[3], air: n(4), lane: n(5), deep: n(6), pts: n(7), dive: n(8), place: n(9), wait: n(10), site: n(11) }; }
// Taps, and the wish for another crew, are counted, and the count goes along with every message, so a lost one loses nothing.
export const ROUND = 1296;
export const bitPack = (text, wish, taps = 0) => `${text}~${wish % 10}${(taps % ROUND).toString(36).padStart(2, '0')}`;
export function bitRead(s) { const m = /^(.*?)(?:~(\d)([0-9a-z]{2})?)?$/.exec(String(s)); return { text: m ? m[1] : '', wish: m && m[2] ? +m[2] : 0, taps: m && m[3] ? parseInt(m[3], 36) : 0 }; }
