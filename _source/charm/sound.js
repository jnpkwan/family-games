// The sound of Conjure: the same band and effects as every game (../sound/), plus what only spells and a grumpy dragon can do. Browsers keep it off until somebody taps.
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'charm'); P.desk.room(1, .5); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } }, last = {}, often = (k, s) => { const t = ctx.currentTime; if (t < (last[k] || 0)) return false; last[k] = t + s; return true; };
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    /** A wand draws: soft sparkles, higher when it goes faster. */
    draw(k) { go(({ note }) => { if (!often('draw', .055)) return; const f = [1047, 1175, 1319, 1568, 1760, 2093][Math.floor(Math.random() * 6)]; note(f * (1 + .25 * Math.min(1, k)), 0, .16, .05 + .05 * Math.min(1, k), 'sine'); }); },
    /** A drawing comes alive. mine = somebody here did it, not the computer: louder. */
    cast(mine, big) { go(({ note, puff }) => { if (!big && !often('cast', .22)) return; const v = mine ? 1 : .4; [0, 4, 7, 11, 14, 19].forEach((n, i) => { note(523 * 2 ** (n / 12), i * .05, .5, .15 * v, 'triangle'); note(1046 * 2 ** (n / 12), .03 + i * .05, .55, .06 * v, 'sine'); }); puff(.05, .5, .12 * v, 'highpass', 1500, 7000, .5, .1); if (big) [0, 7, 12].forEach((n) => note(261 * 2 ** (n / 12), .1, .8, .2, 'triangle')); }); },
    /** Somebody needs a spell: a bubble comes out of the cauldron. */
    ask() { go(({ note }) => { if (often('ask', .3)) { note(260, 0, .1, .22, 'sine', 620); note(430, .09, .1, .16, 'sine', 900); } }); },
    /** It hits the dragon. */
    hit(big) { go(({ note, puff }) => { if (!big && !often('hit', .35)) return; note(150, 0, .2, .4, 'sine', 60); puff(0, .14, .3, 'lowpass', 1600, 300, .8, .003); note(118, .07, big ? .5 : .22, .2, 'sawtooth', 78, 520); }); },
    stomp() { go(({ note, puff }) => { if (!often('stomp', .4)) return; [0, .2].forEach((d) => { note(88, d, .26, .5, 'sine', 38); puff(d, .2, .34, 'lowpass', 420, 90, .8, .004); }); note(96, .3, .55, .22, 'sawtooth', 62, 460); }); },
    roar() { go(({ note, puff }) => { for (let i = 0; i < 9; i++) note(74 + i * 9 + (i % 2) * 7, .05 + i * .075, .13, .34, 'sawtooth', 60 + i * 8, 420 + i * 130); puff(.05, .95, .34, 'lowpass', 260, 1500, .8, .2); }); },
    poof() { go(({ note, puff }) => { if (!often('poof', .3)) return; puff(0, .32, .3, 'bandpass', 900, 260, .8, .01); note(330, 0, .26, .14, 'triangle', 130); }); },
    /** The full moon comes out, and something far away sings to it. */
    howl() { go(({ note }) => { [[392, 0, .5, 587], [587, .42, 1.3, 440]].forEach(([f, d, l, to]) => { note(f, d, l, .2, 'sine', to); note(f * 2, d, l, .03, 'sine', to * 2); }); [0, 3, 7, 12, 15].forEach((n, i) => note(880 * 2 ** (n / 12), .3 + i * .09, .9, .07, 'triangle')); }); },
    /** Ah... choo! */
    sneeze() { go(({ note, puff }) => { note(150, 0, .2, .2, 'sawtooth', 230, 700); puff(.22, .5, .6, 'bandpass', 2600, 500, .7, .006); note(210, .22, .36, .35, 'sawtooth', 58, 800); [19, 14, 11, 7, 2].forEach((n, i) => note(523 * 2 ** (n / 12), .34 + i * .06, .25, .1, 'triangle')); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
