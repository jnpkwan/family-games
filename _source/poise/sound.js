// The sound of Flinch: the same band and effects as every game (../sound/), plus the buzz, the giggles and the hiccups. Browsers keep it off until somebody taps.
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
    steady: (v = 1) => go(({ note }) => { note(880, 0, .12, .14 * v, 'triangle'); note(1320, .05, .16, .1 * v, 'sine'); }),
    // The side of a channel: first a crackle, and then the buzz.
    scrape: (v = 1) => go(({ puff }) => { [0, .05, .09].forEach((t) => puff(t, .025, .2 * v, 'highpass', 3200, 5000, 1, .001)); }),
    zap: (v = 1) => go(({ note, puff }) => { [0, .055, .11, .165, .22].forEach((t, i) => { note(112 + (i % 2) * 14, t, .06, .34 * v, 'sawtooth', 96); note(224 + (i % 2) * 20, t, .05, .1 * v, 'square', 200); }); puff(0, .3, .16 * v, 'bandpass', 2400, 1200, 3, .002); }),
    tickle: (v = 1) => go(({ note }) => { note(1100 + Math.random() * 500, 0, .06, .15 * v, 'triangle', 1750); }),
    // Ha ha ha.
    laugh: () => go(({ note, puff }) => { [0, .16, .32, .48, .66, .86].forEach((t, i) => { const f = 330 - i * 16; note(f * 1.25, t, .12, .26, 'triangle', f); note(f * 2.5, t, .08, .07, 'sine', f * 2); puff(t, .07, .14, 'bandpass', 1100, 800, 2, .006); }); }),
    puff: () => go(({ note, puff }) => { puff(0, .8, .14, 'bandpass', 400, 1500, 2, .5); note(240, 0, .85, .12, 'sine', 560); note(300, 1, .05, .42, 'triangle', 760); note(760, 1.05, .07, .2, 'triangle', 420); }),
    stir: () => go(({ note, puff }) => { puff(0, .5, .12, 'bandpass', 300, 900, 2, .2); note(330, .1, .5, .16, 'sine', 420); [0, .09, .18].forEach((t) => note(1320, .9 + t, .05, .2, 'square', 1320)); }),
    hot: (v = 1) => go(({ puff, note }) => { puff(0, .45, .3 * v, 'highpass', 2500, 6000, 1, .01); note(900, 0, .18, .16 * v, 'triangle', 420); }),
    blow: (v = 1) => go(({ puff, note }) => { puff(0, .28, .34 * v, 'bandpass', 1400, 500, 1, .03); note(520, .2, .25, .2 * v, 'triangle', 180); }),
    light: (v = 1) => go(({ note }) => { [0, 7].forEach((s, i) => note(990 * 2 ** (s / 12), i * .06, .16, .16 * v, 'triangle')); }),
    alarm: () => go(({ note }) => { for (let i = 0; i < 12; i++) { note(i % 2 ? 1980 : 2480, i * .055, .05, .2, 'square'); note(i % 2 ? 990 : 1240, i * .055, .05, .12, 'triangle'); } }),
    toss: (v = 1) => go(({ puff, note }) => { puff(0, .5, .2 * v, 'bandpass', 700, 2200, 2, .04); note(520, 0, .7, .13 * v, 'sine', 1040); }),
    caught: (low, v = 1) => go(({ note, puff }) => { puff(0, .06, .3 * v, 'bandpass', 900, 500, 1.5, .001); [0, 7, 12].forEach((s, i) => note(700 * 2 ** (s / 12), i * .05, .16, .17 * v, 'triangle')); }),
    gulp: () => go(({ note }) => { note(320, 0, .14, .4, 'sine', 130); note(190, .16, .16, .4, 'sine', 90); }),
    wipe: (v = 1) => go(({ note }) => { note(300, 0, .05, .22 * v, 'triangle', 620); }),
    served: (big) => go(({ note, puff }) => { note(420, 0, .07, .3, 'sine', 900); puff(0, .03, .2, 'highpass', 2500, 4000, 1, .001); (big ? [0, 4, 7, 12, 16] : [0, 4, 7]).forEach((s, i) => { note(660 * 2 ** (s / 12), .05 + i * .07, .3, .2, 'triangle'); note(1320 * 2 ** (s / 12), .05 + i * .07, .22, .07, 'sine'); }); }),
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }
  };
}
