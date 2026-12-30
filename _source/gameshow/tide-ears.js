// What Tide's places sound like: a jeepney that honks, a gate, a trapdoor, a bumper. Nobody sends any of it. The big screen and every phone work out for themselves what goes on (tide-nature.js), so they can hear it too.
// The effects themselves are in ../sound/kits.js.
import { performance } from './pause.js';
const HIT = { post: 'bumper', ball: 'cueball', puck: 'cueball', snow: 'thud', kart: 'bonk2', blow: '' };
const ALWAYS = { clock: ['second', 1], rain: ['rain', 8], whirl: ['swell', 7], lab: ['gurgle', 11] }; // what simply goes on all the time, every so many seconds
export const OUT = { jeep: 'slam', bowl: 'pins', trap: 'drop' }; // how somebody went, when it wasn't the other team
// What's said out loud a little before it happens (cue in tide-nature.js) has a sound of its own: the sea, the wind, the lights, the walkways.
export const cueOf = (M) => (M.wind ? 'gust' : M.dark ? 'poweroff' : M.belts && !M.flood ? 'gears' : M.how === 'rise' ? 'swell' : 'surge');

// me = only what happens to this player, and what everybody can see. Without it, everybody's.
export function makeEars(sim, play, me = '') {
  const M = sim.nature.M, last = {}, was = {}; let first = true;
  // Never the same thing twice in a row: twenty people and seven bumpers would only be noise.
  const ring = (n, gap = .22) => { const t = performance.now() / 1000; if (!n || t - (last[n] || -9) < gap) return; last[n] = t; play(n); };
  // Once, when something starts. The first look only sees how things stand.
  const edge = (k, on, n, gap) => { if (on && !was[k] && !first) ring(n, gap); was[k] = on; };
  return function hear() {
    const N = sim.now(), here = new Set();
    N.bodies.forEach((b) => { const k = `${b.k}${b.i}`; here.add(k); edge(k, true, b.k === 'jeep' ? 'honk' : b.k === 'bowl' ? 'rumble' : '', .8); }); Object.keys(was).forEach((k) => { if (/^(jeep|bowl)/.test(k) && !here.has(k)) was[k] = false; });
    N.movers.forEach((m, i) => { if (i < sim.nature.slides.length) return; const up = m[4] > -2.2; if (was[`gate${i}`] !== undefined && was[`gate${i}`] !== up) ring('gate', .6); was[`gate${i}`] = up; });
    N.traps.forEach((g, i) => { edge(`warn${i}`, g[5] > 0, 'creak', .6); edge(`trap${i}`, g[4] > .1, 'thunk', .4); });
    N.blows.forEach((b, i) => { edge(`soon${i}`, b.soon > 0, 'gurgle', .8); edge(`blow${i}`, b.on > 0, 'gush', .4); });
    sim.P.forEach((p) => {
      if (me && p.id !== me) return; const id = p.id;
      edge(`hop${id}`, !!p.hop, 'boing', .15); edge(`warp${id}`, p.warp > .6, 'warp', .2);
      if (p.knocked) { if (!first) ring(HIT[p.knocked], .12); p.knocked = ''; }
      if (sim.zapped) edge(`zap${id}`, !(p.dead > 0) && p.wave < 100 && sim.zapped(p), 'charge', .6);
    });
    const [n, every] = ALWAYS[sim.map] || []; if (n) { const k = Math.floor(sim.clock() / every); if (was.beat !== k && !first) ring(n, .5); was.beat = k; }
    if (M.bounce) { let n = 0; sim.shots.forEach((s) => { n = Math.max(n, s.hops && s.hops !== s.heard && (!me || (s.by && s.by.id === me)) ? 1 : 0); s.heard = s.hops; }); if (n) ring('plink', .6); }
    first = false;
  };
}
