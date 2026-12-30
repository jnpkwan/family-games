// Which sound goes with what (sound/kits.js), and how much of it. Ten cooks chopping would drown everything, so what they do all the time is only heard now and then: the rest is for what matters.
import { performance } from './pause.js';
const LOUD = { take: 'tap', put: 'tap', plate: 'clink', plop: 'plop', throw: 'whoosh', catch: 'pop', order: 'slip', serve: 'till', lost: 'nope', mad: 'oops', done: 'ding', warn: 'beep', fire: 'blaze', out: 'steam', trap: 'whoosh', steal: 'meow', shoo: 'meow', chop: 'chop', cut: 'pop', wash: 'splash', clean: 'clink', scrape: 'scrape', wave: 'swell', horn: 'honk', bump: 'bonk', smash: 'crash', slide: 'slide', bin: 'tap' };
// Mango's dishes ring the till, Ube's play three notes, so everybody hears whose it was.
const UBE = { serve: 'good' }, GAP = { chop: 380, scrape: 450, splash: 450, tap: 160, plop: 160, pop: 160 };
/** One for every page that makes sound. Gives the sound for something that happened in a kitchen, or nothing when it was heard a moment ago. */
export function makeEars() {
  const last = {};
  return (kind, team) => { const n = (team && UBE[kind]) || LOUD[kind]; if (!n) return ''; const t = performance.now(); if (GAP[n] && t - (last[n] || -1e9) < GAP[n]) return ''; last[n] = t; return n; };
}
