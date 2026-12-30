// The sound of Flight: when it's on, and what plays. The music is Flight's own (tune.js); the desk and the effects are the ones every game shares (../sound/). All of it is made in code.
import { makePlayer } from '../sound/player.js';
import { playTune, tuneStep } from './tune.js';
import { onPause } from './still.js';
const LOUD = 1.57;      // the same as in every other game; the limiter keeps it from cracking
let ctx, P, iced = false, muted = false, quiet = false, on = false, n = 0, next = 0, where = { mood: 'home', seed: 'home', risk: 0 };
// Always on when somebody opens the game. Turned off, it stays off in this tab, so a refresh doesn't wake the room.
try { muted = sessionStorage.getItem('last-seen-in-muted') === '1'; } catch { /* no storage */ }

/** still = no music, only the effects: that's a phone. */
function start(still) {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }      // an iPhone says 'interrupted' after a call or a lock
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); P = makePlayer(ctx, ctx.destination, muted || iced ? 0 : LOUD, 'trail'); P.desk.room(1.6, .6); quiet = still === true; } catch (e) { console.warn('No sound', e); ctx = P = null; return; }
  ctx.onstatechange = () => document.dispatchEvent(new Event('soundstate'));
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (!quiet) setInterval(() => { try { tune(); } catch { /* never stop the game */ } }, 80);
}
/** Writes the music a moment ahead, so it never stumbles. */
function tune() {
  const now = ctx.currentTime, go = ctx.state === 'running' && !muted && !iced && !document.hidden; if (go !== on) { on = go; P.desk.fade(go); }
  if (!on) return; if (next < now) next = now + .06;
  while (next < now + .28) { playTune(P.desk, where.mood, where.seed, where.risk, n++, next); next += tuneStep(where.mood, where.risk); }
}
/** Change the music to suit a place, and speed it up as time runs out (danger 0, 1 or 2). */
export function setMood(key, seed, danger = 0) { where = { mood: key, seed, risk: danger }; }
let heard = -1e9;
const run = f => { if (!P || muted || iced || ctx.state === 'interrupted') return; try { heard = performance.now(); f(); } catch { /* never stop the game */ } };
const play = name => x => run(() => P.kit.play(name, x));
const NAMES = ['key', 'step', 'oops', 'welcome', 'arrive', 'bang', 'coo', 'jet', 'stamp', 'alarm', 'giggle', 'thunk', 'chime', 'win', 'lose'];
export const sfx = Object.assign(Object.fromEntries(NAMES.map(n => [n, play(n)])), {
  /** A plain tap, unless that same tap already made a sound of its own. */
  touch() { if (performance.now() - heard > 80) run(() => P.kit.play('touch')); },
  tick: play('second'),
  // A voice made of little chirps: v is [pitch, wobble, sound, milliseconds per word], n is how many words.
  babble(v, n) { run(() => { const { note } = P.tools; P.desk.duck(.35, Math.min(n, 60) * v[3] / 1000); for (let i = 0; i < Math.min(n, 60); i++) { const f = v[0] * (1 + (Math.random() - .5) * .35 * v[1]); note(f, i * v[3] / 1000, Math.min(.16, v[3] / 1000 * .85), v[2] === 'sine' ? .23 : v[2] === 'triangle' ? .17 : .06, v[2], f * (i % 3 ? 1.12 : .8)); } }); },
});
export const music = { wake: start, asleep: () => !ctx || ctx.state !== 'running' };
export const isMuted = () => muted;
export function setMuted(v) { muted = v; if (P) P.volume(v || iced ? 0 : LOUD); try { sessionStorage.setItem('last-seen-in-muted', v ? '1' : '0'); } catch { /* no storage */ } }
// Paused: silence, also for a witness in the middle of a sentence.
onPause(f => { iced = f; if (P) P.volume(f || muted ? 0 : LOUD); });
