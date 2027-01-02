// The sound of Conjure: the same band and effects as every game (../sound/), plus what only lines of light and sleeping creatures can do. Browsers keep it off until somebody taps.
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1, .5); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } }, last = {}, often = (k, s) => { const t = ctx.currentTime; if (t < (last[k] || 0)) return false; last[k] = t + s; return true; };
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    /** A line is done. k = the how manieth it is, so a creature sounds like a tune that grows. gold = two people did it. mine = somebody here did it, not the computer: louder. */
    line(k, gold, mine) { go(({ note }) => { if (!mine && !often('line', .09)) return; const v = mine ? 1 : .32, T = [0, 2, 4, 7, 9], f = 392 * 2 ** ((T[k % 5] + 12 * (Math.floor(k / 5) % 3)) / 12); note(f, 0, .5, .2 * v, 'triangle'); note(f * 2, .03, .6, .1 * v, 'sine'); if (gold) { note(f * 1.5, .09, .6, .16 * v, 'triangle'); note(f * 3, .12, .7, .08 * v, 'sine'); } }); },
    /** The light runs along a line: soft little ticks that climb. k = how far it is, 0 to 1. */
    trace(k) { go(({ note }) => { if (often('trace', .07)) note(520 + 620 * k, 0, .07, .075, 'sine', 560 + 700 * k); }); },
    grip() { go(({ note }) => { note(660, 0, .09, .16, 'triangle', 990); }); },
    // The creature wakes up: a deep growl that opens, and a shimmer on top.
    roar() { go(({ note, puff }) => { for (let i = 0; i < 9; i++) note(74 + i * 9 + (i % 2) * 7, .05 + i * .075, .13, .34, 'sawtooth', 60 + i * 8, 420 + i * 130); puff(.05, .95, .34, 'lowpass', 260, 1500, .8, .2); [0, 4, 7, 12, 16, 19].forEach((n, i) => note(523 * 2 ** (n / 12), .5 + i * .06, .7, .11, 'sine')); }); },
    blow() { go(({ puff }) => { puff(0, .8, .36, 'bandpass', 420, 2400, .7, .12); puff(.25, .7, .26, 'highpass', 1800, 600, .6, .1); }); },
    throw(mine) { go(({ note, puff }) => { const v = mine ? 1 : .45; puff(0, .34, .24 * v, 'bandpass', 700, 3000, 1.1, .03); note(700, 0, .3, .13 * v, 'sine', 1700); }); },
    crash(n) { go(({ note, puff }) => { puff(0, .3, .34, 'lowpass', 1400, 160, .8, .004); for (let i = 0; i < 3 + n * 2; i++) note(2500 - i * 210, i * .035, .14, .1, 'triangle', 1900 - i * 180); }); },
    pop() { go(({ note, puff }) => { if (!often('pop', .08)) return; note(420, 0, .07, .34, 'sine', 1500); puff(0, .05, .24, 'highpass', 2500); note(880, .07, .2, .14, 'triangle', 1320); }); },
    miss() { go(({ puff }) => { if (often('miss', .12)) puff(0, .22, .2, 'lowpass', 900, 240, .8, .02); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
