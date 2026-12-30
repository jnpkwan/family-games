// Pause: the same one as in every other game (../gameshow/pause.js). While it's on, Flight's own clock stands still, and with it the emergencies,
// Last call, the votes, the witness who is talking, every animation and the music. Whatever belongs to the case takes its time from here:
//   now() instead of Date.now(), later() and unlater() instead of setTimeout and clearTimeout, frame() and ticks() for things that move.
// What has to go on (the room, who is here, the little notes) keeps using the browser's own.
import * as PAUSE from '../gameshow/pause.js';
export const now = () => PAUSE.gameTime(Date.now());
export const later = PAUSE.setTimeout;
export const unlater = PAUSE.clearTimeout;
export const frame = PAUSE.requestAnimationFrame;
export const ticks = () => PAUSE.performance.now();
/** Nothing moves: paused, or in the three seconds before it goes on. */
export const frozen = PAUSE.frozen;
/** Somebody has to press Go on. */
export const paused = PAUSE.paused;
export const follow = PAUSE.follow;
export const stop = PAUSE.stop;
export const goOn = PAUSE.goOn;
export const onPause = PAUSE.onPause;
/** The same two for a phone, which only follows. */
export const stopHere = () => PAUSE.follow(PAUSE.stop());
export const goOnIn = ms => PAUSE.follow(PAUSE.goOn(ms));
export const COUNT = 3000;
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13M16 5.5v13" stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
export const holdButton = (cls = '') => `<button type="button" class="hold ${cls}" data-act="hold" aria-label="Pause">${ICON}</button>`;
/** The sheet over everything. It hides the game, so nobody can study a clue while the clock stands still. page() = what it says. Gives back what to call when that changes. */
export function makeCover(page) {
  const e = document.createElement('dialog'); e.id = 'paused'; document.body.append(e); let was = '';
  const show = () => {
    const f = frozen(), n = PAUSE.comingBack(), h = !f ? '' : n ? `<b class="pz-n" role="status">${n}</b>` : page();
    if (f) { e.classList.toggle('through', !!n); if (h !== was) e.innerHTML = h; was = h; if (!e.open) e.showModal(); } else { was = ''; if (e.open) e.close(); }
  };
  e.addEventListener('cancel', x => x.preventDefault());
  e.addEventListener('close', () => { if (frozen()) show(); });      // some browsers close it on a second Escape, whatever we say
  onPause(show); return show;
}
