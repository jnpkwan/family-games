// A browser may keep an old copy of a page after a release, and an old player page does not understand a new game. So each page knows its own
// version (put in by the build), and gets the new one by itself, the way every page does (../basics/newest.js).
export const VERSION = 'BUILD-VERSION';
/** The same page of the same release, whatever this browser has kept. */
export const pinned = url => { const u = new URL(url); u.searchParams.set('v', VERSION); return u.href; };
let look = () => {};
/** What asks for the newest version right now: basics() hands it back. */
export const asker = f => { look = f || look; };
/** Someone else in the game runs another version. Then it is worth asking right away. */
export const heardVersion = v => { if (v && v !== VERSION && v !== heardVersion.v) { heardVersion.v = v; look(); } };
