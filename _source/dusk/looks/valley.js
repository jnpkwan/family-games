// How Light the valley looks: fireworks on their way up, the big ones, and what happens when they burst.
import { where, sizeOf, R } from '../rounds/valley.js';
import * as art from '../art.js';
export function valley(S) {
  const { fx, sx, snd, say, note, bloom, puff, glad } = S; let help = 0;
  return {
    event(e, t) {
      const f = e.f, p = S.P[e.pid], c = S.color(e.pid), T = art.TEAMS[e.team];
      if (e.type === 'burst') {
        const k = f.big ? 9 : f.power, n = e.turned.length, s = f.big ? .46 : .13 + k * .014 + (f.both ? .03 : 0); bloom(e.x, e.y, f.both || f.big ? [T.color, '#FFFFFF'] : [T.color], s, f.shape); if (k > 5) bloom(e.x, e.y, ['#FFFFFF'], s * .5, 'small'); S.flash(T.color, f.big ? 2.4 : 1); snd.burst(f.big ? 1.8 : .5 + k * .09); if (f.big) snd.play('sparkle');
        S.turn(e); e.by.forEach(glad); if (f.big) note(`${T.name} takes ${n} lights!`); else if (n > 5) say(e.x, e.y - .03, `${f.both ? 'Together! ' : ''}${e.took > n * .6 ? `${n} stolen` : `+${n}`}`, T.color, .85 + Math.min(.6, n / 70));
      }
      if (e.type === 'claim' || e.type === 'pump') snd.pump(f.power); if (e.type === 'steal') { say(e.x, e.y - .09, 'Stolen!', c, .9); snd.steal(); glad(e.pid); puff(e.x, e.y, c, 12, .09); } if (e.type === 'push') { snd.pump(Math.abs(f.pull) * 12); puff(e.x, e.y, c, 5, .035); }
      if (e.type === 'alone' && t > help && !(p && p.bot)) { help = t + 1; say(e.x, e.y - .1, 'Get a teammate!', c, 1.05); snd.miss(); } if (e.type === 'bigUp') { note(e.last ? 'Last big one! All together!' : 'A big one! Tap it together!'); snd.play('climb'); } if (e.type === 'fizz') puff(e.x, e.y, '#E9A7D6', 7, .045);
    },
    draw(t) {
      const H = S.H; for (const f of S.game.things) {
        if (t < f.t0) continue; const q = where(f, t), s = t - f.t0, left = f.up + f.hang - s, r = sizeOf(f) * H; if (f.big) { art.bigOne(fx, f, q.x * H, q.y * H, r, t, left); if (left < 6) S.text(sx, q.x * H, (q.y + f.r * 2.05) * H, String(Math.ceil(left)), H * .05, '#FFFFFF'); continue; }
        const tail = []; if (s < f.up) for (let i = 0; i < 12; i++) { const b = where(f, t - i * .022); tail.push([(b.x + Math.sin(i * 1.9 + t * 30) * .0016 * i * .5) * H, b.y * H + r * .7]); } art.rising(fx, f, q.x * H, q.y * H, r, tail, f.a * Math.sin(s * 2), left, R.most); if (!f.heard) { f.heard = true; snd.rise(); }
      }
    }
  };
}
