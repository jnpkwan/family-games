// The sound of Gust: the same band and effects as every game (../sound/), plus the wind, and who lives in its places. Browsers keep it off until somebody taps.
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
    // One breath. k = how strong. It never sounds the same twice, and it's soft, because there are many.
    blow(k = 1) { go(({ puff }) => { if (k < .2 || !now('blow', .2)) return; const f = 520 + Math.random() * 380; puff(0, .2 + .1 * k, .11 * k, 'bandpass', f, f * 2.3, 1.1, .03); }); },
    /** Two of a team at the same lantern: a third on top. */
    both() { go(({ note }) => { if (!now('both', .16)) return; note(523, 0, .14, .07, 'triangle'); note(659, .03, .18, .07, 'triangle'); }); },
    // A lantern is home. n = how far the village is, 0 to 1: the more houses are lit, the higher it rings.
    home(n = 0, big = false) { go(({ note }) => { const f = 392 * 2 ** (Math.round(n * 12) / 12); [1, 1.26, 1.5, big ? 2 : 0].forEach((q, i) => q && note(f * q, i * .07, .3, .13, 'triangle')); note(f * 2, .16, .5, .05, 'sine'); }); },
    /** The phone's own tap. */
    puff(k = 1) { go(({ puff, note }) => { const f = 700 + Math.random() * 300; puff(0, .08 + .16 * k, .06 + .22 * k, 'bandpass', f, f * (1.4 + 1.4 * k), .9, .008); if (k > .9) note(600, 0, .09, .05, 'sine', 900); }); },
    gust() { go(({ puff, note }) => { puff(0, .18, .32, 'lowpass', 500, 2400, .7, .02); puff(.04, .75, .3, 'bandpass', 1700, 380, .8, .03); note(190, 0, .4, .1, 'sine', 420); }); },
    whoosh(k = 1) { go(({ puff }) => { if (now('whoosh', .12)) puff(0, .5 * k, .2, 'bandpass', 420, 1600, .9, .12); }); },
    miss() { go(({ puff }) => { if (now('miss', .1)) puff(0, .14, .06, 'bandpass', 900, 420, 1, .01); }); },
    // A cloud swallows the plane: a deep gulp, and then the air goes up and up until somebody has to yell.
    gulp(k = 1) { go(({ note, puff }) => { if (!now('gulp', .4)) return; note(330, 0, .34, .3 * k, 'sine', 62); note(165, .02, .4, .2 * k, 'triangle', 48); puff(0, .3, .3 * k, 'lowpass', 1400, 160, .9, .01); puff(.42, 1.1, .24 * k, 'bandpass', 260, 2400, 1.1, .5); [392, 494, 587, 784].forEach((f, i) => note(f, .55 + i * .2, .24, .07 * k, 'triangle', f * 1.06)); }); },
    dodge() { go(({ puff, note }) => { if (!now('dodge', .15)) return; puff(0, .26, .26, 'bandpass', 900, 3200, .8, .01); note(440, 0, .2, .08, 'triangle', 880); }); },
    steal() { go(({ note }) => { if (!now('steal', .12)) return; note(523, 0, .12, .1, 'triangle', 784); note(1047, .07, .2, .09, 'triangle'); }); },
    low() { go(({ note, puff }) => { if (!now('low', .15)) return; note(240, 0, .2, .1, 'sine', 120); puff(0, .1, .1, 'lowpass', 600, 200, .7, .004); }); },
    out() { go(({ puff }) => { if (now('out', .2)) puff(0, .4, .1, 'highpass', 2600, 5200, .8, .01); }); },
    bump(k = 1) { go(({ note, puff }) => { if (!now('bump', .08)) return; note(210, 0, .1, .09 * k, 'triangle', 130); puff(0, .05, .1 * k, 'lowpass', 900, 300, .7, .002); }); },
    spring() { go(({ puff, note }) => { if (!now('spring', .1)) return; puff(0, .9, .26, 'bandpass', 500, 2600, .7, .06); note(160, 0, .5, .1, 'sine', 420); for (let i = 0; i < 5; i++) note(700 + Math.random() * 900, .2 + i * .07, .06, .04, 'sine', 1500); }); },
    creak(v = 1) { go(({ note }) => { if (now('creak', .07)) note(150 + 40 * Math.min(4, v), 0, .12, .09, 'triangle', 210 + 40 * Math.min(4, v)); }); },
    growl(k = 1) { go(({ puff }) => { if (now('growl', .18)) puff(0, .9, .26 * k, 'lowpass', 210, 90, 1, .2); }); },
    thunder() { go(({ note, puff }) => { if (!now('thunder', .1)) return; puff(0, .08, .5, 'highpass', 1500, 5000, .7, .002); puff(.03, 1.1, .5, 'lowpass', 900, 70, .7, .004); note(90, 0, .5, .35, 'sine', 32); }); },
    get off() { return off; }, mute(v) { off = v; if (P) P.volume(off ? 0 : loud); if (!v) start(); }, get asleep() { return !ctx || ctx.state !== 'running'; }
  };
}
