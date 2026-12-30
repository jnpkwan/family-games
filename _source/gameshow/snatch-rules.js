// Snatch: capture the flag for two teams. Half of the field lies in daylight and belongs to Sun, the other half lies in moonlight and belongs to Moon.
// This file has the draw of a game, and how phones and the big screen talk. The places are in snatch-maps.js, the match itself in snatch-sim.js, how it looks in snatch-view.js, the referee in snatch.js, the controls in snatch-phone.js.
import { keep, leastSeen } from './seen.js';
import { MAPS } from './snatch-maps.js';
import { drawWild } from './snatch-chaos.js';
export const W = 160, H = 80;
export const TEAMS = [{ name: 'Sun', c: '#FFC62E', dark: '#8A5F00' }, { name: 'Moon', c: '#7C87FF', dark: '#2B2A8C' }];
export const HOME = [[15, H / 2], [W - 15, H / 2]], GUARD = 10.5, GOAL = 8; // where the flags stand, how close their own team may come, and how close is home
export { MAPS };
export const mapOf = (m) => MAPS[m] || MAPS.school;
export const GOALS = { two: ['Steal their flag', 'Bring it back to your own half.'] }, AIM = 'Steal their flag. Bring it home.', RULE = 'On your half, you tag them. On theirs, they tag you.'; // (snatch-sim.js can also play with one flag in the middle, 'one'. That made people ask what to do, so no round is drawn with it)
export const short = (n) => { const L = [...String(n)]; return L.length > 12 ? `${L.slice(0, 11).join('').trim()}…` : L.join(''); }; // on the field. The result shows names whole
// The winner's number first.
export const tally = (st) => { const s = st.score || [0, 0]; return st.close ? 'Nobody got it home, but they carried it further' : st.win < 0 ? s[0] ? `${s[0]} flag${s[0] === 1 ? '' : 's'} each` : 'Nobody got a flag home' : `${s[st.win]} flag${s[st.win] === 1 ? '' : 's'} to ${s[1 - st.win]}`; };
const mix = (L) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
keep('snatch', { all: Object.keys(MAPS), of: (st) => (st.r && !st.secs && MAPS[st.r.m] && ['run', 'done'].includes(st.phase) ? [st.r.m] : []) });
// Five places nobody here has played, as long as there are any (seen.js). The first is one where nothing can hurt you. The rule is the same in all of them, and every round after the first has a twist, never the same one twice. And in the middle of every round something happens (w, snatch-chaos.js).
export function drawSnatch(G, saw, want = []) {
  const all = Object.keys(MAPS), ours = mix(all.filter((m) => want.includes(m))), L = [...ours, ...leastSeen(all.filter((m) => !ours.includes(m)), saw)], S = G.snatch, i = L.slice(0, S.rounds).findIndex((m) => MAPS[m].calm), maps = L.slice(0, S.rounds), tw = mix(Object.keys(S.twists));
  if (i > 0) maps.unshift(maps.splice(i, 1)[0]); else if (i < 0 && !want.length) { const c = L.find((m) => MAPS[m].calm); maps.pop(); maps.unshift(c); }
  return { rounds: maps.map((m, k) => Object.assign({ m, g: 'two', w: drawWild(m) }, G.twists && k && tw.length ? { tw: tw.splice(Math.max(0, tw.findIndex((t) => t !== MAPS[m].like)), 1)[0] } : {})) };
}

/* ---------- what goes back and forth ---------- */
// A phone sends its thumb and its button: which way (0-255), how far (0-100), how often the button was pressed, and how long a message takes.
export const packPad = (p, ms = 0) => [Math.round(((p.a / (Math.PI * 2)) % 1 + 1) % 1 * 255), Math.round(Math.min(1, p.m) * 100), p.n % 256, Math.round(ms)].join();
export const readPad = (t) => { const [a, m, n, ms] = String(t).split(',').map(Number); return [a, m, n].every((x) => x >= 0 && x < 256) ? { a: a / 255 * Math.PI * 2, m: Math.min(1, m / 100), n, ms: ms || 0 } : null; };
// The big screen tells each phone how its own player is doing.
//   dash = how full (0-100), dead = seconds until it's back, by = who tagged it, flag = it's carrying one, held = frozen or locked up, away = it's on their side, big = it's the giant, tags, grabs, wins = how many so far
export const packMe = (p, away) => ['M', Math.round(p.dash * 100), p.dead > 0 ? Math.ceil(p.dead) : 0, p.by || '', p.flag >= 0 ? 1 : 0, p.held ? 1 : 0, away ? 1 : 0, p.tags, p.grabs, p.wins, p.stun > 0 ? 1 : 0, p.big ? 1 : 0].join();
export const readMe = (t) => { const [, dash, dead, by, flag, held, away, tags, grabs, wins, stun, big] = String(t).split(','); return { dash: +dash || 0, dead: +dead || 0, by, flag: +flag || 0, held: +held || 0, away: +away || 0, tags: +tags || 0, grabs: +grabs || 0, wins: +wins || 0, stun: +stun || 0, big: +big || 0 }; };
