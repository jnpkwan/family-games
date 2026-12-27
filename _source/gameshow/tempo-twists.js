// What makes a round of Tempo odd. Tempo's own page gets this from build-home.mjs, the shared room through quick-rules.js.
// A round is { s: the time to stop at, x: a number to vary it by, was: the time it showed first (only in a change of plan) }.
export const CHANGE = 2.6; // seconds in, the plan changes
export const halfOf = (s) => Math.floor(s / 2); // the first stop in a round with two
const shuffled = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Gives `n` of these rounds a twist, all different and never the first one. Some need a bit of time to happen in.
export function twistRounds(rounds, kinds, n) {
  const at = shuffled(rounds.map((r, i) => i).slice(1)).slice(0, n), can = (k, r) => (k === 'twice' ? r.s >= 7 : k === 'swap' ? r.s >= 6 : true); let bag = shuffled(kinds);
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
