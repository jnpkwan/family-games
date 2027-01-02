// The sound of Charm: the same band and effects as every game (../sound/), plus what only brooms and pandas can do. Browsers keep it off until somebody taps.
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1, .5); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } }, last = {}, often = (k, s) => { const t = ctx.currentTime; if (t < (last[k] || 0)) return false; last[k] = t + s; return true; };
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    // mine = somebody here did it, not the computer: louder.
    zap(mine) { go(({ note, puff }) => { if (!mine && !often('zap', .12)) return; const v = mine ? 1 : .4; note(1320, 0, .16, .24 * v, 'triangle', 420); note(1980, 0, .09, .1 * v, 'sine', 900); puff(0, .12, .2 * v, 'bandpass', 3200, 900, 1.2, .004); }); },
    panda(mine) { go(({ note, puff }) => { if (!mine && !often('panda', .25)) return; const v = mine ? 1 : .45; puff(0, .14, .35 * v, 'lowpass', 900, 200, .9, .003); [0, .15].forEach((t) => { note(150, t, .12, .36 * v, 'sawtooth', 250, 1100); note(74, t, .13, .28 * v, 'square', 110, 700); }); }); },
    pop() { go(({ note, puff }) => { if (!often('pop', .08)) return; note(420, 0, .07, .34, 'sine', 1500); puff(0, .05, .24, 'highpass', 2500); note(880, .07, .2, .14, 'triangle', 1320); }); },
    block() { go(({ note }) => { note(587, 0, .3, .2, 'triangle', 560); note(880, .01, .26, .1, 'sine'); }); },
    // A tap that does something. k = how close it is to done, 0 to 1.
    tap(k) { go(({ note }) => { if (often('tap', .035)) note(300 + 620 * k, 0, .06, .2, 'square', 240 + 560 * k, 2400); }); },
    miss() { go(({ puff }) => { if (often('miss', .12)) puff(0, .22, .2, 'lowpass', 900, 240, .8, .02); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
