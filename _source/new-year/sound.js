// The sound of Battle of the Chiew Generations: when it's on, and what plays. The music, the instruments and the effects are in ../sound/, all made in code.
// Browsers keep it off until the first tap. Nothing here may ever stop a game: if sound isn't available, every call does nothing.
// It's always on when the page opens. The speaker turns it off for this visit.
import { makePlayer } from '../sound/player.js';
import { SCORES } from '../sound/scores.js';
import { SPEEDS } from './bump.js';
import './win.js';
const LOUD = 1.57, HOLD = { best: 1.6 }, OWN = { pop: 'cork', horn: 'horns' };
let muted = false, ctx = null, P = null, song = null, quiet = false;      // song = what the music asks (see band)

function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // so an iPhone plays it with the ring switch off too
      ctx = new AC(); P = makePlayer(ctx, ctx.destination, muted ? 0 : LOUD, 'party'); P.desk.room(1.2, .4);
      setInterval(() => { try { const on = ctx.state === 'running' && !muted && !document.hidden && song, s = on && song(); if (on && s.tune === 'bump') SCORES.bump.bpm = SPEEDS[s.round % SPEEDS.length]; P.band(on && !quiet ? s.level : 0, on && s.tune); if (on) P.tick(); } catch { /* never stop the game */ } }, 80);
    }
    if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { console.warn('No sound', e); ctx = P = null; }
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, unlock, true));
// Quiet when the phone is locked or the player looks at something else.
document.addEventListener('visibilitychange', () => { try { if (ctx && document.hidden) ctx.suspend(); else if (ctx) ctx.resume().catch(() => {}); } catch { /* fine */ } });
const run = (name, x) => { const n = OWN[name] || name; if (!P.kit.has(n)) return; if (HOLD[n]) P.wait(HOLD[n]); P.kit.play(n, x); };
export const sfx = {
  /** Background music. ask() is called all the time and says { tune, level }. */
  band(ask) { song = ask; },
  /** No music at all while somebody has to count in their head. */
  still(on) { quiet = on; },
  play(name, x) {
    try {
      if (muted || !P || document.hidden) return;
      if (ctx.state === 'running') { run(name, x); return; }
      // The very first tap: sound is only just waking up, so give it a moment.
      const asked = Date.now(), p = ctx.resume(); if (p && p.then) p.then(() => { try { if (!muted && ctx.state === 'running' && Date.now() - asked < 600) run(name, x); } catch { /* fine */ } }, () => {});
    } catch { /* never stop the game */ }
  },
  buzz(ms) { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch { /* fine */ } },
  get muted() { return muted; },
  mute(m) { muted = m; try { if (P) P.volume(m ? 0 : LOUD); } catch { /* fine */ } }
};
