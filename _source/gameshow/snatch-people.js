// The players of Snatch, and the flags. Everything is in steps, standing at (0, 0), with up being minus.
import { TEAMS } from './snatch-rules.js';
import { emblem, round } from './snatch-looks.js';
import { bobs } from './faces.js';
const TAU = Math.PI * 2, INK = '#1A1140'; export const SHIRT = ['#D39600', '#6A73FF'], RIM = ['#fff', '#fff'], CLOTH = ['#E2A400', '#7C87FF'];
export const NEUTRAL = { name: '', c: '#FF3D8B', dark: '#A3125A' }; // the one flag in the middle

export const HIGH = 13.4;
const UNIT = 200 / HIGH; // how tall somebody is, in steps, and how much of a bobblehead (200 tall) is one step

// Everybody is a bobblehead in the shirt of their team (bobble.js draws it). Here is what Snatch puts around it.
// o = { p, a (which way on the screen), v (how fast), t, up (in the air), size, my, flag (whose they carry, or null), ice, safe, prey, mood (cheer or sulk, when it's over) }
export function person(c, o) {
  const { p, a, v, t, size } = o, T = TEAMS[p.team], run = v > 1.5, cos = Math.cos(a), dash = p.dash_ > 0, held = p.held === 'jail', carrying = o.flag !== null, far = 1 - o.up * .02;
  c.fillStyle = 'rgba(26,17,64,.3)'; c.beginPath(); c.ellipse(0, .1, 2.5 * size * far, 1.2 * size * far, 0, 0, TAU); c.fill();
  // The spot they stand on: with rays for Sun, smooth for Moon, so nobody needs to know the colors. My own has a white edge, and so has somebody I can tag right now.
  c.save(); c.scale(size, size * .62); if (o.my || carrying || o.prey) { c.strokeStyle = '#fff'; c.lineWidth = .9; c.beginPath(); c.arc(0, 0, 4.6 + (o.prey || carrying ? Math.sin(t * 12) * .3 : 0), 0, TAU); c.stroke(); } c.strokeStyle = T.dark; c.lineWidth = 1.5; if (!p.team) c.setLineDash([1.6, .9]); c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.stroke(); c.strokeStyle = T.c; c.lineWidth = .95; c.stroke(); c.setLineDash([]); c.restore();
  c.save(); c.translate(0, -o.up); c.scale(size, size); if (p.stun > 0) c.rotate(Math.sin(t * 9) * .1 + .5 * (cos < 0 ? -1 : 1));
  // To the side unless they really go up or down. With a flag always to the side, so the pole stays off their face.
  const side = cos < 0 ? -1 : 1, dir = carrying || dash ? side : run && Math.abs(cos) > .35 ? side : 0;
  bobs.draw(c, p.id, 0, 0, HIGH, { t: o.ice ? 1 : t, vx: o.ice ? 0 : cos * v / HIGH, speed: run && !o.ice ? v / HIGH : 0, dir, shirt: SHIRT[p.team], rim: RIM[p.team], pose: o.mood || (carrying ? 'carry' : held ? 'sulk' : dash ? 'push' : undefined), held: carrying && !o.mood ? (x) => { x.translate(0, 26); x.scale(UNIT, UNIT); x.rotate(side * -.1 + Math.sin(t * 7) * .05); flag(x, o.flag, t * 1.6, 1.1, side); } : undefined });
  if (o.safe) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .4; c.globalAlpha = .5 + Math.sin(t * 10) * .3; c.beginPath(); c.ellipse(0, -6.6, 5.8, 7.8, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  if (p.stun > 0) { c.fillStyle = '#FFD93D'; for (let i = 0; i < 3; i++) { const w = t * 6 + i * TAU / 3; c.beginPath(); c.arc(Math.cos(w) * 4, -13.4 + Math.sin(w) * .9, .6, 0, TAU); c.fill(); } }
  if (o.ice) { c.fillStyle = 'rgba(150,226,255,.5)'; c.strokeStyle = '#fff'; c.lineWidth = .5; round(c, -4.9, -14.2, 9.8, 14.8, 1.6); c.fill(); c.stroke(); c.lineWidth = .8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.6, -9.6); c.lineTo(-1, -12.8); c.moveTo(-3.6, -6.8); c.lineTo(.6, -12); c.stroke(); }
  c.restore();
  // Over the head: this is me, and this one I can tag.
  if (o.my || o.prey) { const b = -(HIGH + 2.6) * size - o.up - Math.abs(Math.sin(t * 4)) * .8 - (carrying ? 2.4 : 0); c.fillStyle = o.prey ? '#FF3B30' : '#fff'; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = .8; c.beginPath(); c.moveTo(-1.7, b); c.lineTo(1.7, b); c.lineTo(0, b + 2.1); c.closePath(); c.stroke(); c.fill(); }
}
// The head alone, for the ghost that floats back to the base. z = how wide.
export function headAlone(c, pid, z, team) { const h = bobs.head(pid, SHIRT[team]); c.drawImage(h.c, -z / 2, -z / 2, z, z); }
// A flag on its pole. team = whose it is, -1 for the one in the middle. to = which way it waves.
export function flag(c, team, t, k = 1, to = 1) {
  const T = team < 0 ? NEUTRAL : TEAMS[team]; c.save(); c.scale(k * to, k); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -11); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.25; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = .7; c.stroke();
  const N = 8, wave = (i, e) => [.3 + i * .86, -10.6 + e + Math.sin(t * 6 - i * .75) * .12 * i]; c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(...wave(i, 0)); c.lineTo(wave(N, 0)[0] - 1.5, (wave(N, 0)[1] + wave(N, 4.9)[1]) / 2); for (let i = N; i >= 0; i--) c.lineTo(...wave(i, 4.9)); c.closePath(); c.strokeStyle = '#fff'; c.lineWidth = 2.1; c.stroke(); c.strokeStyle = INK; c.lineWidth = .9; c.stroke(); c.fillStyle = CLOTH[team] || T.c; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < N; i++) if (Math.sin(t * 6 - i * .75) > .35) { const [x, y] = wave(i, 0); c.fillRect(x, y - 1, .9, 7); } c.restore();
  const [x, y] = wave(3, 2.45); c.fillStyle = '#fff'; if (team < 0) { c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? .75 : 1.7, a = j / 10 * TAU - TAU / 4; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); } else { emblem(c, team, x, y, 1.75); c.fill('evenodd'); }
  c.fillStyle = '#FFD93D'; c.strokeStyle = INK; c.lineWidth = .4; c.beginPath(); c.arc(0, -11.3, .75, 0, TAU); c.fill(); c.stroke(); c.restore();
}
// For the result: whoever took the round, jumping on the edge of the card. The one with the most points stands in the middle.
export function crowd(st, most = 7) {
  const L = Object.values(st.res || {}).filter((r) => r.team === st.win).sort((a, b) => b.p - a.p).slice(0, most), M = []; L.forEach((r, i) => (i % 2 ? M.push(r) : M.unshift(r)));
  return L.length ? `<div class="cfx" aria-hidden="true">${M.map((r) => bobs.svg(r.pid, { pose: 'cheer', shirt: SHIRT[st.win] })).join('')}</div>` : '';
}
