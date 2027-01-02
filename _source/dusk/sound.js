// The sound of Dusk: the same band and effects as every game (../sound/), plus what only fireworks can do. Browsers keep it off until somebody taps.
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1, .4); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } };
  const free = {}, now = (k, every) => { const t = ctx.currentTime; if (t < (free[k] || 0)) return false; free[k] = t + every; return true; }; // many at once sound like a few, or it's only noise
  return {
    start, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    // On its way up: a thin whistle.
    rise() { go(({ note, puff }) => { if (!now('rise', .22)) return; const f = 620 + Math.random() * 260; note(f, 0, .8, .035, 'sine', f * 2.1); puff(0, .5, .05, 'bandpass', 1400, 3200, 1.4, .06); }); },
    // size: .5 a small one, 1, or 1.8 the biggest. A thump in the chest, then it crackles.
    burst(size = 1) { go(({ note, puff }) => { if (!now('burst', size > 1.3 ? .05 : .07)) return; const k = Math.min(1.5, size); note(130 - 30 * k, 0, .28 + .2 * k, .3 * k, 'sine', 38); puff(0, .22 + .3 * k, .26 * k, 'lowpass', 1500, 180, .7, .003); if (!now('crackle', .12)) return; for (let i = 0; i < 5 + 7 * k; i++) puff(.14 + Math.random() * (.35 + .4 * k), .025, .05 + Math.random() * .06, 'highpass', 3200 + Math.random() * 3500, 0, 1, .002); }); },
    // The phone's own tap: a match being struck.
    strike() { go(({ puff, note }) => { puff(0, .09, .22, 'highpass', 2600, 6000, .8, .003); note(880, 0, .07, .07, 'triangle', 1320); }); },
    miss() { go(({ puff }) => { if (now('miss', .1)) puff(0, .14, .07, 'bandpass', 900, 420, 1, .01); }); },
// One of theirs is ours now.
    steal() { go(({ note }) => { if (!now('steal', .09)) return; note(523, 0, .12, .13, 'triangle', 784); note(1047, .07, .2, .12, 'triangle'); }); },
    pump(k) { go(({ note }) => { if (now('pump', .05)) note(330 * 2 ** (k / 7), 0, .09, .07, 'triangle'); }); },
    toss() { go(({ puff, note }) => { puff(0, .3, .12, 'bandpass', 500, 1500, 1.2, .05); note(300, 0, .26, .06, 'sine', 620); }); },
    splash() { go(({ puff, note }) => { puff(0, .12, .4, 'lowpass', 1800, 500, .7, .003); puff(.05, .5, .22, 'bandpass', 1500, 500, .8, .01); for (let i = 0; i < 5; i++) note(700 + Math.random() * 900, .1 + i * .06, .06, .05, 'sine', 1500); }); },
    fill() { go(({ note }) => { note(240, 0, .6, .07, 'sine', 560); }); },
    // A puff of air, and a panda that sits down.
    blow(k = 1) { go(({ puff }) => { if (now('blow', .05)) puff(0, .2, .1 * k, 'bandpass', 700 + Math.random() * 300, 1700, 1.1, .03); }); },
    land(big) { go(({ note, puff }) => { puff(0, .16, .25, 'lowpass', 700, 200, .7, .003); [523, 659, 784, big ? 1047 : 0].forEach((f, i) => f && note(f, .06 + i * .08, .22, .12, 'triangle')); }); },
    rain(k = 1) { go(({ puff }) => { if (now('rain', .07)) puff(0, .22, .12 * k, 'bandpass', 2600 + Math.random() * 1400, 1200, .8, .01); }); },
    growl(k = 1) { go(({ puff }) => { if (now('growl', .18)) puff(0, .5, .22 * k, 'lowpass', 190, 90, 1, .08); }); },
    thunder() { go(({ note, puff }) => { if (!now('thunder', .1)) return; puff(0, .08, .5, 'highpass', 1500, 5000, .7, .002); puff(.03, 1.1, .5, 'lowpass', 900, 70, .7, .004); note(90, 0, .5, .35, 'sine', 32); }); },
    drum(k = 1, team = 0) { go(({ note, puff }) => { if (!now(`drum${team}`, .07)) return; note(team ? 190 : 140, 0, .2, .3 * k, 'sine', team ? 90 : 62); puff(0, .05, .1 * k, 'lowpass', 1400, 400, .7, .002); }); },
    stomp() { go(({ note, puff }) => { if (!now('stomp', .12)) return; note(95, 0, .25, .36, 'sine', 36); puff(0, .18, .22, 'lowpass', 500, 120, .7, .003); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
