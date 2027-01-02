// The sound of Abyss: the same band and effects as every game (../sound/), plus water. Browsers keep it off until somebody taps.
// boss = the page around this one, on the big screen (../family/big.js): one volume, one mute button, and it stops with the game.
import { makePlayer } from '../sound/player.js';
export function makeSound(loud = .9, boss = null) {
  let ctx = null, P = null, off = false, want = null;
  const start = () => { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (boss ? !boss.ctx : !AC) return; ctx = boss ? boss.ctx : new AC(); if (boss) loud = boss.loud; P = makePlayer(ctx, ctx.destination, off ? 0 : loud, 'party'); P.desk.room(1.8, .55); setInterval(() => { try { if (boss && boss.loud !== loud) { loud = boss.loud; P.volume(loud); } if (ctx.state === 'running' && !document.hidden) P.tick(); } catch (e) { console.warn(e); } }, 80); if (want) P.band(...want); } if (!boss && ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { console.warn('No sound', e); } };
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((n) => document.addEventListener(n, start, true));
  const go = (f) => { try { if (P && ctx.state === 'running' && !off) f(P.tools); } catch (e) { console.warn(e); } }, last = {}, every = (k, s, f) => go((T) => { if (ctx.currentTime - (last[k] || -9) < s) return; last[k] = ctx.currentTime; f(T); });
  // With four crews on the screen the little sounds take turns, and the loud ones come less often.
  let crowd = () => false; const SMALL = ['b', 'k', 'o', 'w'], lots = (k, s, f) => (crowd() ? every(SMALL.includes(k) ? 'small' : k, SMALL.includes(k) ? .32 : Math.max(.7, s * 2), f) : every(k, s, f));
  const blip = (note, at, f, v = .2) => note(f, at, .09, v, 'sine', f * 1.9);
  return {
    start, crowd(f) { crowd = f; }, play: (n) => go(() => { if (P.kit.has(n)) P.kit.play(n); }), band: (...a) => { want = a; if (P) P.band(...a); }, joins: (n) => go(() => P.kit.joins(n)),
    bubbles(n = 3) { lots('b', .12, ({ note }) => { for (let i = 0; i < n; i++) blip(note, i * .07 + Math.random() * .03, 320 + Math.random() * 380, .14); }); },
    splash() { every('s', .15, ({ puff }) => { puff(0, .34, .3, 'bandpass', 1500, 500, .8, .01); puff(.05, .22, .16, 'highpass', 3600, 5200, .7, .02); }); },
    // Worth more = more notes, going up.
    home(pts) { every('h', .05, ({ note }) => { const n = pts > 180 ? 5 : pts > 70 ? 4 : 2; for (let i = 0; i < n; i++) note(660 * 1.2599 ** i, i * .07, .22, .24, 'triangle'); }); },
    lose() { lots('l', .12, ({ puff, note }) => { note(420, 0, .36, .3, 'sine', 110); puff(0, .26, .26, 'bandpass', 900, 260, 1, .01); for (let i = 0; i < 4; i++) blip(note, .12 + i * .06, 260 + Math.random() * 300, .12); }); },
    swoosh() { lots('w', .05, ({ puff }) => { puff(0, .2, .26, 'bandpass', 500, 2200, .9, .01); }); },
    kick() { lots('k', .04, ({ note, puff }) => { note(150, 0, .09, .26, 'sine', 90); puff(0, .08, .12, 'bandpass', 800, 400, 1, .005); }); },
    steal() { lots('t', .1, ({ note, puff }) => { puff(0, .16, .24, 'bandpass', 700, 2600, 1, .01); note(330, 0, .12, .24, 'triangle', 660); note(880, .1, .12, .2, 'triangle'); }); },
    shoot() { lots('o', .04, ({ note, puff }) => { puff(0, .12, .24, 'highpass', 1800, 5200, .8, .004); note(700, 0, .1, .14, 'triangle', 240); }); },
    chase() { lots('c', .5, ({ note }) => { [0, .16, .32, .44].forEach((t) => note(98, t, .13, .34, 'sawtooth', 92, 500)); }); },
    ink() { go(({ puff, note }) => { puff(0, .8, .5, 'lowpass', 1200, 120, .9, .01); note(130, 0, .5, .34, 'sine', 46); }); },
    heart() { go(({ note }) => { note(62, 0, .14, .55, 'sine', 44); note(56, .2, .16, .42, 'sine', 40); }); },
    gasp() { go(({ puff, note }) => { puff(0, .5, .3, 'bandpass', 500, 2200, 1.2, .2); note(300, 0, .6, .2, 'sine', 90); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
