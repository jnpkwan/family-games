// The sound of Zest: the same band and effects as every game (../sound/), plus what only a sword and fruit can do. Browsers keep it off until somebody taps.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1, .4); setInterval(() => { try { if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } };
  let airy = 0;
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    // The blade in the air: higher the faster.
    swing(v) { go(({ puff }) => { const t = ctx.currentTime; if (t < airy) return; airy = t + .16; const k = Math.min(1, v); puff(0, .2, .1 + .16 * k, 'bandpass', 500 + 500 * k, 2200 + 2600 * k, 2.2, .07); }); },
    // Through the skin, then the juice. big = a heavy one.
    cut(big) { go(({ puff, note }) => { puff(0, .06, .42, 'highpass', 3200, 7000, .8, .002); note(big ? 190 : 300 + Math.random() * 90, .012, .11, .34, 'sine', big ? 70 : 120); puff(.03, .15, .3, 'bandpass', 900 + Math.random() * 500, 340, 1.1, .01); puff(.08 + Math.random() * .04, .06, .12, 'bandpass', 1900, 800, 4, .01); }); },
    durian() { go(({ puff, note }) => { note(150, 0, .5, .4, 'sawtooth', 62, 700); puff(0, .7, .34, 'lowpass', 900, 160, .8, .01); note(82, .02, .5, .4, 'sine', 48); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
