// What makes a round of Tempo odd. Tempo's own page gets this from build-home.mjs, the shared room through quick-rules.js.
// A round is { s: the time to stop at, x: a number to vary it by, was: the time it showed first (only in a change of plan) }.
export const CHANGE = 2.6; // seconds in, the plan changes
export const halfOf = (s) => Math.floor(s / 2); // the first stop in a round with two
const shuffled = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The times there are to stop at. Whole seconds come first; the halves are for the third and fourth game of a night, so nobody gets the same time twice.
export const TIMES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5];
export const TWISTS = ['twice', 'blind', 'down', 'liar', 'noise', 'flee', 'swap'];
const NIGHT = 12 * 36e5; // ms. What was played in the last twelve hours was tonight
// `n` different times. last(key) = when somebody here last had it, 0 = never. What nobody had tonight comes first, and after that what was longest ago. sum = what they should add up to, if anything.
export function pickTimes(n, last = () => 0, sum = 0) {
  const now = Date.now(), had = TIMES.filter((s) => now - last(s) < NIGHT).sort((a, b) => last(a) - last(b)), cost = (s) => (had.includes(s) ? 1000 + 10 * had.indexOf(s) : s % 1 ? 1 : 0), L = shuffled(TIMES).sort((a, b) => cost(a) - cost(b));
  if (!sum) return shuffled(L.slice(0, n));
  // As close to the sum as it gets without bringing one back.
  let best = null, low = Infinity; const go = (i, got, left, c) => { if (c >= low) return; if (got.length === n) { const all = c + Math.abs(left) * 20; if (all < low) { low = all; best = got; } return; } for (let k = i; k < L.length; k++) go(k + 1, [...got, L[k]], left - L[k], c + cost(L[k])); };
  go(0, [], sum, 0); return shuffled(best);
}
/** The twists in the order to use them: what was longest ago comes first. */
export const pickTwists = (last = () => 0, kinds = TWISTS) => shuffled(kinds).sort((a, b) => last(a) - last(b));
// Gives `n` of these rounds a twist, all different and never the first one. Some need a bit of time to happen in. kinds = which, the first ones first.
export function twistRounds(rounds, kinds, n) {
  const at = shuffled(rounds.map((r, i) => i).slice(1)).slice(0, n), can = (k, r) => (k === 'twice' ? r.s >= 7 : k === 'swap' ? r.s >= 6 : true); let bag = [...kinds];
  at.sort((a, b) => rounds[a].s - rounds[b].s).forEach((i) => { const r = rounds[i], tw = bag.find((k) => can(k, r)); if (!tw) return; bag = bag.filter((k) => k !== tw); r.tw = tw; r.x = Math.floor(Math.random() * 1000); if (tw === 'swap') { const L = [4, 5, 6, 7, 8, 9, 10, 11, 12].filter((w) => Math.abs(w - r.s) > 1); r.was = L[r.x % L.length]; } });
  return rounds;
}
export const goal = (t, r) => (r.tw === 'swap' && t < CHANGE ? r.was : r.s); // what to stop at, as far as anybody knows
// What the clock shows t seconds in. '?' = it's hidden.
export function face(t, r) {
  if (r.tw === 'liar') return (t < 2 ? t : 2 + (t - 2) * [.55, 1.5, .7, 1.75][r.x % 4] + .22 * Math.sin((t - 2) * 2)).toFixed(2); // it never hides. The first two seconds are right, to get the beat from
  if (r.tw === 'noise' && t >= 2) { const i = Math.floor(t / .62 + .35 * Math.sin(t * 2.3 + r.x)); return (Math.abs(Math.sin((i + 1) * 78.233 + r.x) * 43758.5453) % 14).toFixed(2); }
  return t < 2 && r.tw !== 'blind' ? (r.tw === 'down' ? r.s - t : t).toFixed(2) : '?';
}
// Where the runaway button is, as parts of the room it has: [across, down]. It jumps about every second and a half, in a beat that never has it jump just as you want to stop:
// it has been still for .8 seconds by then, and stays for another half. Nothing gives that away, because the beat is the same all along.
export const spot = (t, { s, x }) => { const hop = s / (Math.round(s / 1.6 - .58) + .58), i = Math.max(0, Math.floor(t / hop)), q = (k) => Math.abs(Math.sin((i + 1) * k + x) * 9973.13) % 1; return i ? [q(12.9898), q(37.719)] : [.5, 1]; };
