// How Falling star looks: stars in the middle of the sky, both teams' sides, and a tail when one comes down.
import { SR } from '../rounds/stars.js';
import * as art from '../art.js';
import { star, face, rope } from './draw.js';
export function stars(S) {
  const { fx, sx, snd, say, note, puff, glad, game: G } = S, falls = []; let help = 0, heave = 0; const col = (f) => { const d = (f.x - G.left - G.W / 2) / (G.W / 2 - SR.goal); return d < -.16 ? 0 : d > .16 ? 1 : -1; };
  return {
    event(e, t) {
      const f = e.f, T = art.TEAMS[e.team], p = S.P[e.pid], c = S.color(e.pid);
      if (e.type === 'tug') { snd.pump(2 + e.together * 3); puff(e.x, e.y, c, e.together ? 6 : 3, .04); if (e.together && t > heave) { heave = t + 1.6; say(f.x, f.y - f.r - .07, 'Together!', c, .85); } if (e.held && !(p && p.bot) && t > help) { help = t + 1.4; say(f.x, f.y - f.r - .07, 'They’re holding on!', c, .85); } }
      if (e.type === 'alone' && !(p && p.bot) && t > help) { help = t + 1; say(e.x, e.y - .1, 'Get a teammate!', c, 1.05); snd.miss(); } if (e.type === 'bigUp') { note('A giant star! All together!'); snd.play('climb'); } if (e.type === 'faded') puff(e.x, e.y, '#FFE3F4', 10, .07); if (e.type === 'grab') snd.fill();
      if (e.type === 'fell') { const side = e.team ? 1 : -1, n = e.turned.length; falls.push({ x0: e.x, y0: e.y, x1: e.x + side * .03, y1: .7, t, r: f.r, c: T.color }); S.turn({ ...e, later: .25 }); S.flash(T.color, f.big ? 2.2 : 1); snd.burst(f.big ? 1.7 : .9); snd.play('sparkle'); e.by.forEach(glad); if (f.big) note(`${T.name} pulls it down! +${n}`); else say(e.x - side * .06, e.y - .06, `+${n}`, T.color, 1.15); }
    },
    draw(t) {
      const H = S.H; if (G.kind !== 'stars') return; for (const k of [0, 1]) { const w = SR.goal * H, X = k ? (G.left + G.W) * H : G.left * H, g = fx.createLinearGradient(X, 0, X + (k ? -w : w), 0), c = art.TEAMS[k].color; g.addColorStop(0, art.rgba(c, .5)); g.addColorStop(1, art.rgba(c, .06)); fx.fillStyle = g; fx.fillRect(k ? X - w : X, 0, w, H * .8); fx.strokeStyle = c; fx.lineWidth = H * .005; fx.setLineDash([H * .018, H * .016]); fx.lineDashOffset = t * H * .03 * (k ? 1 : -1); fx.beginPath(); const Q = k ? X - w : X + w; fx.moveTo(Q, H * .13); fx.lineTo(Q, H * .66); fx.stroke(); fx.setLineDash([]); }
      for (let i = falls.length - 1; i >= 0; i--) { const q = falls[i], k = (t - q.t) / .45; if (k >= 1) { S.bloom(q.x1, q.y1 - .04, [q.c, '#FFFFFF'], .1 + q.r, 'star'); falls.splice(i, 1); continue; } const at = (u) => [(q.x0 + (q.x1 - q.x0) * u) * H, (q.y0 + (q.y1 - q.y0) * u * u) * H], [X, Y] = at(k), [A, B] = at(Math.max(0, k - .35)); fx.strokeStyle = q.c; fx.lineCap = 'round'; fx.globalAlpha = .7; fx.lineWidth = q.r * H * .8; fx.beginPath(); fx.moveTo(A, B); fx.lineTo(X, Y); fx.stroke(); fx.globalAlpha = 1; fx.save(); fx.translate(X, Y); fx.rotate(k * 5); star(fx, q.r * H * .8, q.c); fx.restore(); }
      for (const f of G.things) {
        const k = col(f), T = art.TEAMS[k], X = f.x * H, Y = f.y * H, r = f.r * H, age = (t - f.t0) / f.hang, pop = Math.min(1, (t - f.t0) * 3), late = age > .75 ? .5 + .5 * Math.sin(t * 14) : 1; for (const p of G.round.holders(f)) rope(fx, p.x * H, p.y * H, X, Y, S.color(p.pid), H * .0065, t); art.shine(fx, T ? T.color : '#FFF1B0', X, Y, r * 2.9, .75 * late);
        fx.save(); fx.translate(X, Y); fx.scale(pop, pop); fx.rotate(Math.sin(t * 1.7 + f.a) * .1 + f.vx * .5 + (t - f.tugT < .12 ? (f.tugK ? 1 : -1) * .09 : 0)); star(fx, r, T ? T.color : '#FFF1D6'); fx.translate(0, r * .02); face(fx, r * 1.15, { open: G.round.holders(f).length > 0 || t - f.tugT < .5 }); fx.restore(); if (age > .6) S.text(sx, X, Y + r * 1.75, String(Math.ceil(f.hang - (t - f.t0))), H * .036, '#FFFFFF');
      }
    }
  };
}
