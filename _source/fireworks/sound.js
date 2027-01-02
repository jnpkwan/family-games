// The sound of Spark: the same band and effects as every game (../sound/), plus what only fireworks can do. Browsers keep it off until somebody taps.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1, .4); setInterval(() => { try { if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } };
  const free = {}, now = (k, every) => { const t = ctx.currentTime; if (t < (free[k] || 0)) return false; free[k] = t + every; return true; }; // many at once sound like a few, or it's only noise
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    // On its way up: a thin whistle.
    rise() { go(({ note, puff }) => { if (!now('rise', .22)) return; const f = 620 + Math.random() * 260; note(f, 0, .8, .035, 'sine', f * 2.1); puff(0, .5, .05, 'bandpass', 1400, 3200, 1.4, .06); }); },
    // size: .5 a small one, 1, or 1.8 the biggest. A thump in the chest, then it crackles.
    burst(size = 1) { go(({ note, puff }) => { if (!now('burst', size > 1.3 ? .05 : .07)) return; const k = Math.min(1.5, size); note(130 - 30 * k, 0, .28 + .2 * k, .3 * k, 'sine', 38); puff(0, .22 + .3 * k, .26 * k, 'lowpass', 1500, 180, .7, .003); if (!now('crackle', .12)) return; for (let i = 0; i < 5 + 7 * k; i++) puff(.14 + Math.random() * (.35 + .4 * k), .025, .05 + Math.random() * .06, 'highpass', 3200 + Math.random() * 3500, 0, 1, .002); }); },
    lit() { go(({ note }) => { note(784, 0, .3, .14, 'triangle'); note(1175, .06, .4, .12, 'triangle'); }); },
    // The phone's own tap: a match being struck.
    strike() { go(({ puff, note }) => { puff(0, .09, .22, 'highpass', 2600, 6000, .8, .003); note(880, 0, .07, .07, 'triangle', 1320); }); },
    miss() { go(({ puff }) => { if (now('miss', .1)) puff(0, .14, .07, 'bandpass', 900, 420, 1, .01); }); },
    lantern() { go(({ note, puff }) => { note(392, 0, .4, .2, 'sine', 262); note(330, .16, .5, .2, 'sine', 196); puff(0, .6, .14, 'lowpass', 900, 200, .7, .04); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
