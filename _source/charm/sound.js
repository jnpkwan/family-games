// The sound of Charm: the same band and effects as every game (../sound/), plus what only brooms and frogs can do. Browsers keep it off until somebody taps.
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
    // Ribbit: two short croaks, the second one goes up.
    frog(mine) { go(({ note, puff }) => { if (!mine && !often('frog', .25)) return; const v = mine ? 1 : .45; puff(0, .1, .25 * v, 'lowpass', 900, 200, .9, .003); [[0, 190, 260], [.13, 230, 430]].forEach(([t, a, b]) => { for (let i = 0; i < 3; i++) note(a, t + i * .028, .03, .34 * v, 'sawtooth', b, 1300); note(a / 2, t, .1, .24 * v, 'square', b / 2, 800); }); }); },
    pop() { go(({ note, puff }) => { if (!often('pop', .08)) return; note(420, 0, .07, .34, 'sine', 1500); puff(0, .05, .24, 'highpass', 2500); note(880, .07, .2, .14, 'triangle', 1320); }); },
    block() { go(({ note }) => { note(587, 0, .3, .2, 'triangle', 560); note(880, .01, .26, .1, 'sine'); }); },
    // What places and surprises sound like: a mushroom, a hollow tree, and the giant frog on its way.
    boing(mine) { go(({ note }) => { if (!often('boing', mine ? .06 : .16)) return; const v = mine ? 1 : .35; note(150, 0, .26, .36 * v, 'sine', 520); note(300, .03, .2, .12 * v, 'triangle', 900); }); },
    port(mine) { go(({ note, puff }) => { if (!often('port', mine ? .06 : .2)) return; const v = mine ? 1 : .35; puff(0, .22, .2 * v, 'bandpass', 500, 2600, 1.4, .02); note(520, .05, .18, .16 * v, 'sine', 1100); note(1560, .16, .2, .08 * v, 'triangle'); }); },
    rumble() { go(({ note, puff }) => { [0, .34].forEach((t, k) => { for (let i = 0; i < 4; i++) note(70 + k * 18, t + i * .05, .05, .5, 'sawtooth', 110 + k * 50, 600); puff(t, .2, .28, 'lowpass', 240, 90, .8, .01); }); }); },
    // A tap that does something. k = how close it is to done, 0 to 1.
    tap(k) { go(({ note }) => { if (often('tap', .035)) note(300 + 620 * k, 0, .06, .2, 'square', 240 + 560 * k, 2400); }); },
    miss() { go(({ puff }) => { if (often('miss', .12)) puff(0, .22, .2, 'lowpass', 900, 240, .8, .02); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
