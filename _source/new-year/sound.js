// The sound of Battle of the Chiew Generations: when it's on, and what plays. The music, the instruments and the effects are in ../sound/, all made in code.
// Browsers keep it off until the first tap. Nothing here may ever stop a game: if sound isn't available, every call does nothing.
// It's always on when the page opens. The speaker turns it off for this visit.
import { makePlayer } from '../sound/player.js';
import { SCORES } from '../sound/scores.js';
import { SPEEDS } from './bump.js';
import './win.js';
import './evening.js';
const LOUD = 1.57, HOLD = { best: 1.6 }, OWN = { pop: 'cork', horn: 'horns' };
let muted = false, ctx = null, P = null, song = null, quiet = false;      // song = what the music asks (see band)

// Phones can cut the sound off halfway: a call, the camera, the lock screen, or for no reason they give. So it's checked all the time, and put right by itself.
let out = null, ear = null, heard = 0, moved = 0, clock = -1, asked = 0, fixes = 0, frozen = false; const wave = new Float32Array(2048);
// The band and its instruments, from scratch, on the sound the page already has.
function hire() { if (out) out.disconnect(); out = ctx.createGain(); ear = ctx.createAnalyser(); ear.fftSize = 2048; out.connect(ctx.destination); out.connect(ear); P = makePlayer(ctx, out, muted ? 0 : LOUD, 'party'); P.desk.room(1.2, .4); heard = performance.now(); }
function open(AC) { const old = ctx; ctx = new AC(); clock = -1; moved = performance.now(); frozen = false; hire(); if (old) old.close().catch(() => {}); }
function unlock() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ctx) { if (navigator.audioSession) navigator.audioSession.type = 'playback'; open(AC); setInterval(beat, 80); } // playback: so an iPhone plays it with the ring switch off too
    else if (frozen) open(AC); // it said it was playing, but its clock stood still. Only a tap may start a new one
    if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { console.warn('No sound', e); }
}
function beat() {
  try {
    const t = performance.now(), here = !document.hidden; if (!here) { heard = moved = t; return; }
    if (ctx.state !== 'running') { heard = moved = t; if (t - asked > 1000) { asked = t; ctx.resume().catch(() => {}); } return; }
    if (ctx.currentTime !== clock) { clock = ctx.currentTime; moved = t; } else if (t - moved > 1500) { frozen = true; heard = t; return; }
    const on = !muted && song, s = on && song(), level = on && !quiet ? s.level : 0; if (on && s.tune === 'bump') SCORES.bump.bpm = SPEEDS[s.round % SPEEDS.length]; P.band(level, on && s.tune);
    try { if (on) P.tick(); } catch { const b = P.beat; if (b) { b.n++; b.next += b.step; } } // one note that can't be played never holds up the rest
    // Asked for music, but there's nothing to hear: start the band over.
    if (level) { ear.getFloatTimeDomainData(wave); if (wave.some((v) => Math.abs(v) > .001)) { heard = t; fixes = 0; } else if (t - heard > 2600 * (1 + fixes)) { fixes = Math.min(9, fixes + 1); hire(); } } else heard = t;
  } catch { /* never stop the game */ }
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
