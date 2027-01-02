// The sound of Poise: the same band and effects as every game (../sound/), plus cakes, cream and dancers. Browsers keep it off until somebody taps.
import { makePlayer } from '../sound/player.js';
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'bingo'); P.desk.room(1.3, .45); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } };
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    tick: () => go(({ note }) => { note(1250, 0, .05, .16, 'triangle', 900); }),
    take: () => go(({ puff, note }) => { note(1560, 0, .09, .14, 'triangle', 1700); note(2340, .03, .12, .07, 'sine'); puff(0, .03, .12, 'highpass', 4000); }),
    // A tap on somebody's cake: a wobble like jelly.
    wobble: (v = 1) => go(({ note }) => { [0, .07, .14].forEach((t, i) => note(300 - i * 40, t, .08, .24 * v / (1 + i * .5), 'sine', 420 - i * 50)); }),
    steady: (v = 1) => go(({ note }) => { note(880, 0, .12, .14 * v, 'triangle'); note(1320, .05, .16, .1 * v, 'sine'); }),
    fling: (v = 1) => go(({ puff, note }) => { puff(0, .45, .22 * v, 'bandpass', 500, 2600, 2, .05); note(420, 0, .4, .12 * v, 'triangle', 1250); }),
    toss: (v = 1) => go(({ puff, note }) => { puff(0, .5, .2 * v, 'bandpass', 700, 2200, 2, .04); note(520, 0, .7, .13 * v, 'sine', 1040); }),
    caught: (stolen, v = 1) => go(({ note }) => { (stolen ? [7, 3, 0] : [0, 7, 12]).forEach((s, i) => note(700 * 2 ** (s / 12), i * .06, .18, .2 * v, 'triangle')); }),
    wipe: (v = 1) => go(({ puff }) => { puff(0, .09, .3 * v, 'bandpass', 1500, 700, 2, .005); }),
    bump: (hard) => go(({ puff, note }) => { note(hard ? 130 : 180, 0, hard ? .22 : .1, hard ? .5 : .22, 'sine', 60); puff(0, .05, hard ? .4 : .16, 'bandpass', 900, 400, 1.5, .001); }),
    slip: () => go(({ note }) => { note(700, 0, .3, .16, 'triangle', 1500); note(1500, .28, .2, .12, 'triangle', 500); }),
    splat: (big) => go(({ puff, note }) => { puff(0, .09, .9, 'lowpass', 1800, 300, 1, .001); puff(.03, big ? .5 : .28, .55, 'bandpass', 700, 180, 1.4, .004); note(160, 0, big ? .4 : .2, big ? .6 : .4, 'sine', 48); [.1, .17, .27].slice(0, big ? 3 : 2).forEach((t) => puff(t, .05, .25, 'bandpass', 1100, 500, 3, .002)); }),
    served: (big) => go(({ note }) => { (big ? [0, 4, 7, 12, 16] : [0, 4, 7]).forEach((s, i) => { note(660 * 2 ** (s / 12), i * .07, .3, .2, 'triangle'); note(1320 * 2 ** (s / 12), i * .07, .22, .07, 'sine'); }); }),
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }
  };
}
