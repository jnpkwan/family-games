// The sound of Charm: the same band and effects as every game (../sound/), plus what only wands can do. Browsers keep it off until somebody taps.
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1, .5); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } }, last = {}, often = (k, s) => { const t = ctx.currentTime; if (t < (last[k] || 0)) return false; last[k] = t + s; return true; };
  const HIT = {
    bubble: ({ note }) => { [0, .07, .15, .24].forEach((t, i) => note(300 + i * 170, t, .12, .26, 'sine', 760 + i * 190)); },
    panda: ({ note }) => { [0, .17].forEach((t) => { note(150, t, .13, .42, 'sawtooth', 250, 1100); note(74, t, .14, .32, 'square', 110, 700); }); },
    flip: ({ note }) => { [0, .13, .26, .39].forEach((t, i) => note(i % 2 ? 420 : 760, t, .15, .22, 'triangle', i % 2 ? 760 : 420)); },
    tiny: ({ note }) => { note(1300, 0, .55, .28, 'triangle', 150); note(1960, .05, .5, .1, 'sine', 300); }
  };
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    // The tip of a wand that draws: little sparks, higher the faster.
    spark(v) { go(({ note }) => { if (!often('spark', .075)) return; const k = Math.min(1, v); note([1046, 1175, 1318, 1568, 1760][Math.floor(Math.random() * 5)] * (1 + k), 0, .09, .05 + .05 * k, 'sine'); }); },
    cast(great) { go(({ note, puff }) => { puff(0, .34, .26, 'bandpass', 600, great ? 4200 : 2600, 1.6, .04); note(great ? 660 : 440, 0, .24, .2, 'triangle', great ? 1760 : 990); if (great) [0, .06, .12].forEach((t, i) => note(1318 * (1 + i * .25), .12 + t, .26, .1, 'sine')); }); },
    block(back) { go(({ note, puff }) => { puff(0, .09, .4, 'highpass', 2600, 5200, .8, .002); note(back ? 880 : 587, 0, .34, .24, 'triangle', back ? 1480 : 560); note(back ? 1320 : 880, .01, .3, .12, 'sine'); }); },
    hit(how) { go((T) => { T.puff(0, .2, .4, 'lowpass', 900, 200, .9, .003); (HIT[how] || HIT.flip)(T); }); },
    // A tap that does something. k = how close it is to done, 0 to 1.
    tap(k) { go(({ note }) => { if (often('tap', .035)) note(300 + 620 * k, 0, .06, .2, 'square', 240 + 560 * k, 2400); }); },
    miss() { go(({ puff }) => { if (often('miss', .12)) puff(0, .22, .2, 'lowpass', 900, 240, .8, .02); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
