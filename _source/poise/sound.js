// The sound of Poise: the same band and effects as every game (../sound/), plus ice, tongs and somebody who snores. Browsers keep it off until somebody taps.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9) {
  let ctx = null, P = null, off = false, want = null, scraped = 0;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'heist'); P.desk.room(1.3, .45); setInterval(() => { try { if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } };
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    grab: () => go(({ puff, note }) => { note(1650, 0, .05, .16, 'triangle', 1250); note(2300, .03, .07, .1, 'sine'); puff(0, .03, .2, 'highpass', 4000); }),
    // A ball that rubs along the wall: a warning, before anything happens.
    scrape: () => go(({ puff }) => { const t = ctx.currentTime; if (t < scraped) return; scraped = t + .11; puff(0, .12, .34, 'bandpass', 2600 + Math.random() * 900, 1700, 5, .01); }),
    crack: () => go(({ puff, note }) => { puff(0, .05, .8, 'highpass', 2200); [0, .035, .08, .13].forEach((t, i) => { puff(t, .05, .5 - i * .08, 'bandpass', 3400 - i * 600, 1200, 2, .001); note(980 - i * 170, t, .07, .2, 'square', 300, 3000); }); note(150, 0, .32, .4, 'sawtooth', 62, 800); }),
    out: (gold) => go(({ note }) => { [0, 4, 7, 12].slice(0, gold ? 4 : 3).forEach((s, i) => { note(660 * 2 ** (s / 12), i * .07, .3, .2, 'triangle'); note(1320 * 2 ** (s / 12), i * .07, .22, .07, 'sine'); }); }),
    snore: () => go(({ puff, note }) => { puff(0, 1.1, .1, 'bandpass', 240, 420, 3, .35); note(64, .1, .9, .1, 'sawtooth', 84, 260); puff(1.5, 1, .07, 'bandpass', 900, 420, 1.5, .2); }),
    stir: () => go(({ note, puff }) => { note(92, 0, .5, .4, 'sawtooth', 150, 600); note(140, .35, .5, .3, 'sawtooth', 90, 600); puff(0, .7, .2, 'bandpass', 400, 900, 2, .1); [0, .28, .56, .84, 1.12].forEach((t) => note(880, t, .09, .13, 'square', 860, 2400)); }),
    look: () => go(({ note }) => { [0, .012].forEach((d) => { note(233, d, 2.3, .13, 'sawtooth', 236, 900); note(277, d, 2.3, .11, 'sawtooth', 280, 900); note(330, d, 2.3, .1, 'sawtooth', 334, 900); }); [0, .5, 1, 1.5, 2].forEach((t) => { note(70, t, .16, .55, 'sine', 42); note(64, t + .17, .14, .4, 'sine', 40); }); }),
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }
  };
}
