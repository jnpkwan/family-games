// What a page needs to make sound: the desk, the band and the effects, in one. The pages' own files only decide when.
import { makeDesk } from './desk.js';
import { playStep, stepLength, songSteps } from './band.js';
import { SETS } from './scores.js';
import { playRoam, roamStep } from './roam.js';
import { makeKit, makeTools } from './kits.js';

/** ctx = the page's sound, to = where it goes, loud = the volume to start with, game = whose effects. */
export function makePlayer(ctx, to, loud, game) {
  const D = makeDesk(ctx, to, loud), T = makeTools(D), kit = makeKit(D, T); kit.use(game); let on = null, hush = 0;
  // Where several songs take turns (SETS): which one is on, and where it was when the sound went off, so it goes on from that bar.
  const spots = {}, KEEP = (id) => `songs-${id}`, turnTo = (id, k) => { try { localStorage.setItem(KEEP(id), k); } catch { /* private mode */ } };
  const spot = (id) => { if (!spots[id]) { let k = 0; try { k = Number(localStorage.getItem(KEEP(id))) || 0; } catch { /* private mode */ } spots[id] = { k: k % SETS[id].length, n: 0 }; turnTo(id, (spots[id].k + 1) % SETS[id].length); } return spots[id]; };
  // Under Tempo's clock: a few soft notes that slowly come and go, all from one scale, so any of them fit together, and now and then a bell.
  // Nothing in it can be counted. A new one comes when another has died away, each lasts as long as chance has it, and no two are a bit out of tune, because that would throb.
  let voices = [];
  function air(at) {
    const now = performance.now() / 1000 + at; voices = voices.filter((v) => v.end > now);
    if (voices.length <= 5) { const free = [-5, 2, 4, 7, 9, 11, 14, 16, 19].filter((k) => !voices.some((v) => v.k === k)), k = free[Math.floor(Math.random() * free.length)], len = 3.5 + Math.random() * 5; voices.push({ k, end: now + len * (.6 + Math.random() * .25) }); T.swell(261.6 * 2 ** (k / 12), at + Math.random() * .3, len, (k < 5 ? .034 : .025) * 1.35); }
    if (Math.random() < .06) D.hit(D.strip('air', 1, 0, .5), 'celesta', 67 + [0, 4, 7, 12, 16][Math.floor(Math.random() * 5)], ctx.currentTime + at + Math.random() * .3, .1);
  }
  const P = {
    desk: D, tools: T, kit,
    /** Plays music from now on, or changes it. level: 0 off, .25 nothing with a beat, .5 light, 1 the whole band, 2 the last stretch, 3 a party. id = whose. flavor = the place somebody is in. For Flight: id 'trail', flavor = { mood, seed, risk }. */
    band(level, id, flavor) {
      if (!level) { if (on) D.fade(false); on = null; return; } if (on && on.id === id) { on.level = level; on.flavor = flavor; return; }
      D.fade(true); on = { id, level, flavor, n: 0, next: 0, step: .1, song: id }; if (SETS[id]) { const at = spot(id); on.song = SETS[id][at.k]; on.n = at.n; }
    },
    /** The music waits this many seconds, for a drumroll or a tune of its own. */
    wait(secs) { hush = ctx.currentTime + secs; },
    /** Called about ten times a second: writes the music a moment ahead, so it never stumbles. */
    tick() {
      if (!on) return; const now = ctx.currentTime; if (on.next < now) on.next = now + .06;
      while (on.next < now + .28) {
        const roam = on.id === 'trail', f = on.flavor || {}; if (on.next > hush) { if (roam) playRoam(D, f.mood || 'home', f.seed || 'home', f.risk || 0, on.n, on.next); else if (on.level < .5) air(on.next - now); else playStep(D, on.song, on.n, on.next, on.level, on.flavor); }
        on.n++; on.step = roam ? roamStep(f.mood || 'home', f.risk || 0) : stepLength(on.song, on.level); on.next += on.step;
        if (SETS[on.id]) { const at = spot(on.id), L = SETS[on.id]; if (on.n >= songSteps(on.song)) { at.k = (at.k + 1) % L.length; on.song = L[at.k]; on.n = 0; turnTo(on.id, (at.k + 1) % L.length); } at.n = on.n - on.n % 16; }
      }
    },
    get beat() { return on; },
    volume(v) { D.volume.gain.setTargetAtTime(v, ctx.currentTime, .02); }
  };
  return P;
}
