// What the host's phone tells the big screen while it's the remote, and back. Anybody with the room's code can write in the room, so everything from the phone is signed with the key that only the host's phone has (../gameshow/desk-wire.js).
//   phone: <where it points, as in every pointer game (../pointer/wire.js)>~<number of the last thing it did>.<the last three things, oldest first>
//   Each thing goes along with every message, so a lost one loses nothing, and its number keeps it from counting twice.
//     t = a tap   h = held Host, so the round has to wait   g = go on with the round   u, d = a swipe: further up or down the page
//   big screen: <this page's own mark>|<mode>|<game>|<its room>|<q when it has no sound yet>|<what a tap would press>
//     mode: r = the remote may press anything, p = a round is on, so it can't, h = the round waits for the host, s = a round that somebody plays on the big screen itself (Flight)
import { pack, unpack } from '../pointer/wire.js';
import { sign, FRESH } from '../gameshow/desk-wire.js';
export const KEEP = 3, ROUND = 36 ** 3, OPS = 'thgud'; const LONG = 78;
/** The place in the room for it. Not ans/rtc-…, because a game answers those itself. */
export const spot = (from) => `ans/rmt-${from}`;
/** tide-link.js with its messages at a place of their own. */
export const through = (net, more = {}) => { const fix = (p) => p.replace('ans/rtc-', 'ans/rmt-'); return Object.assign({ on: (p, f) => net.on(fix(p), f), update: (p, v) => net.update(fix(p), v), remove: (p) => Promise.resolve(net.remove(fix(p))).catch(() => { /* only the big screen's own page may clear it, and nothing old counts anyway (proven) */ }) }, more); };
export const say = (how, no, rtt, L, n, did) => `${pack(how, no, rtt, L)}~${(n % ROUND).toString(36)}.${did.slice(-KEEP).join('')}`;
export function read(text) { const m = /^([^~]*)~([0-9a-z]{1,3})\.([thgud]{0,3})$/.exec(String(text)), u = m && unpack(m[1]); return u ? Object.assign(u, { n: parseInt(m[2], 36), did: [...m[3]] }) : null; }
/** What's new since number was. Nothing when this page has only just heard of the phone, so a tap meant for the page before never lands on this one. */
export const fresh = (u, was) => { if (was === null) return []; const k = (u.n - was + ROUND) % ROUND; return k > 0 && k < 200 ? u.did.slice(-Math.min(k, KEEP)) : []; };
export const tell = (o) => [o.mark, o.mode, o.game || '', o.room || '', o.quiet ? 'q' : '', String(o.lit || '').replace(/[|\s]+/g, ' ').trim()].join('|').slice(0, LONG);
export function told(text) { const p = String(text).split('|'); return p.length === 6 && /^[rphs]$/.test(p[1]) ? { mark: p[0], mode: p[1], game: p[2], room: p[3], quiet: p[4] === 'q', lit: p[5] } : null; }
/** The first word over a new line: it's really the host's phone. */
export const hello = async (key, room, from, t) => `hi.${t}.${await sign(key, room, from, t, 'pointer')}`;
export async function greets(text, key, room, from, now) { const m = /^hi\.(\d{10,16})\.([0-9a-f]{16})$/.exec(String(text)); return !!(m && key && Math.abs(now - m[1]) < FRESH && (await sign(key, room, from, +m[1], 'pointer')) === m[2]); }
/** A message that took the slower way, through the room. */
export const proven = async (j, key, room, from, now) => !!(j && key && typeof j.text === 'string' && typeof j.t === 'number' && Math.abs(now - j.t) < FRESH && (await sign(key, room, from, j.t, j.text)) === j.tk);
