// Heist, in numbers. Thieves carry treasure out of a dark mansion; guards hunt them with a torch. A thief is only seen when light falls on them. Then the two teams swap.
// What it learned from: the ghost game in Nintendo Land (one screen of your own, light finds you, whoever hunts feels you come near) and the ScreamPark (catch as many as you can).
export const W = 28, H = 14;
export const TEAMS = [['Foxes', '#FF7A3D', '#B8420F'], ['Owls', '#1FB9A3', '#0B6B63']];
export const RUN = 4.6, GUARD = 4.3, BODY = .36, TOUCH = .76;            // tiles a second, half a body, how close is caught
export const LOAD = { 1: .96, 2: .86, 3: .72, 4: .6 };                      // how fast you still are with something small, middling, big, or the star
export const DASH = { len: .42, by: 1.95, wait: 3.6 };                      // a thief's button
export const BEAM = { max: 2.6, back: .42, reach: 9.5, half: .2, slow: .42, walk: .78 }; // a guard's button: seconds of light, how fast it comes back, how far, how wide, what it does to a thief
export const SAFE = 2.15, CELL = 1.15;                                      // how far guards stay from a way out, and from the cell
export const DROP = 11, FLASH = 24, STAR = 42;                              // seconds before dropped loot goes home by itself, between two lightning bolts, and before the end when the vault opens
export const NEAR = [5.2, 2.7];                                             // a thief on the move this near: "?" and "!"
// With a full house everybody's flashlight is a little shorter, or there'd be no dark left.
export const torch = (n) => { const k = Math.min(1, Math.max(0, (n - 4) / 6)); return { reach: 5.6 - 1.5 * k, half: .46 - .08 * k, glow: 1.25 }; };
// The more people, the longer everybody gets to breathe: how long a guard who caught somebody can't catch the next one, how long you sit in the cell before a teammate can open it, and how long nobody can touch you once you're out. In seconds, for a small game and for a full house.
export const calmer = (n) => { const k = Math.min(1, Math.max(0, (n - 3) / 6)); return { rest: 1 + 3.4 * k, stay: .7 + 3.6 * k, ghost: 1.6 + 1.6 * k }; };
// Your first time in the cell is short, the second one a bit longer.
export const TERM = [.35, .7];
export const pieces = (n) => Math.round(4 + n);                             // how much treasure stands about at once
// Three levels. jail = seconds in the cell, sees = how often a computer player looks up, pace = how fast it walks, nerve = how well it keeps out of the light and how well it hunts.
export const LEVELS = {
  easy: { jail: 5, sees: .55, pace: .74, nerve: .35, beam: .15, flash: 18, twist: .6 },
  medium: { jail: 7, sees: .3, pace: .88, nerve: .7, beam: .5, flash: 24, twist: 1 },
  hard: { jail: 10, sees: .16, pace: .98, nerve: 1, beam: .9, flash: 32, twist: 1.25 }
};
// In every mansion after the first there's chaos on top (their names: twists in content.js). cut = the lights go out, turns = four short turns, rush = faster, lock = the cell springs open, legs = the treasure walks.
export const CHAOS = ['cut', 'double', 'turns', 'rush', 'lock', 'legs'];
export const SUGAR = { by: 1.5, len: 4.5, wait: 9 }, HUG = { len: 1.7, wait: 9, nap: 4 };     // a donut, and a panda: how much faster, how long, and how long until the next one
export const CUT = { from: 14, every: 26, len: 5 }, LOCK = 20, FAST = 1.33;
// What there is to steal, straight out of a Filipino home. size: 1 fits in a pocket, 2 under an arm, 3 takes both.
export const LOOT = {
  ring: ['Lola’s ring', 1, 100], tin: ['Cookie tin of sewing things', 1, 100], tsinelas: ['Golden tsinelas', 1, 150], watch: ['Lolo’s watch', 1, 150], remote: ['Remote in plastic', 1, 100], mango: ['Golden mango', 1, 150],
  vase: ['Good vase', 2, 250], trophy: ['School trophy', 2, 250], mic: ['Karaoke mic', 2, 300], cooker: ['Rice cooker', 2, 250], ube: ['Last jar of ube', 2, 300], fan: ['Electric fan', 2, 250],
  spoon: ['Giant spoon and fork', 3, 500], painting: ['Family portrait', 3, 500], karaoke: ['Karaoke machine', 3, 600], lechon: ['Golden lechon', 3, 600],
  star: ['The big parol', 4, 1000]
};
// Who steals now: the Foxes first in the first mansion, the Owls first in the second. h = 0 before the swap, 1 after (up to 3 when there are four short turns).
export const robs = (st, h = st.h || 0) => ((+String(st.key).split('-')[1] || 1) - 1 + h) % 2;
// How many turns a mansion has, and how long one is: two long ones, or four short ones with Quick swaps.
export const turnsOf = (st) => (st.tw === 'turns' ? 4 : 2), spanOf = (st, C) => (st.tw === 'turns' ? C.turnSeconds || 45 : C.seconds);
export const KINDS = Object.keys(LOOT);
export const peso = (n) => `₱${Math.round(n).toLocaleString('en-US')}`;
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
