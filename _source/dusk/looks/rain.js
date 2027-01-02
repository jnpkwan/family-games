// How Rain chase looks: the teams' clouds, the ropes of whoever pulls them, and rain in a team's color.
import { CR } from '../rounds/rain.js';
import * as art from '../art.js';
import { cloud, face, rope, TAU } from './draw.js';
export function rain(S) {
  const { fx, snd, say, puff, glad, game: G } = S, drops = []; let help = 0, loud = 0;
  return {
    event(e, t) {
      const f = e.f, T = art.TEAMS[e.team], bot = (S.P[e.pid] || {}).bot;
      if (e.type === 'rain') { const n = e.both ? 9 : 5; for (let i = 0; i < n; i++) drops.push({ x: f.x + (Math.random() - .5) * CR.wide * 1.7, y: f.y + .05 + Math.random() * .03, t: t + Math.random() * .12, c: T.color }); if (drops.length > 260) drops.splice(0, drops.length - 260); S.turn({ ...e, quick: true }); snd.rain(bot ? .5 : 1); if (e.both && t > loud) { loud = t + 2.5; say(f.x, f.y - .14, 'Downpour!', T.color, .9); } glad(e.turned.length ? e.pid : ''); }
      if (e.type === 'blow') { snd.blow(1); puff(e.x, e.y, '#fff', 8, .06); } if (e.type === 'dried' && t > help && !bot) { help = t + 1.5; say(f.x, f.y - .13, 'Dry! Give it a moment', '#FFFFFF', .8); snd.miss(); } if (e.type === 'grab') { snd.pump(3); if (S.P[e.pid] && f.team !== S.P[e.pid].team) say(f.x, f.y - .14, 'Pulled away!', S.color(e.pid), .8); }
    },
    draw(t) {
      const H = S.H; if (G.kind !== 'rain') return; fx.save(); fx.lineCap = 'round'; for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i], k = (t - d.t) / .42; if (k >= 1) { drops.splice(i, 1); continue; } if (k < 0) continue; const y = d.y + (.74 - d.y) * k * k; fx.strokeStyle = d.c; fx.globalAlpha = .95; fx.lineWidth = H * .0046; fx.beginPath(); fx.moveTo(d.x * H, y * H); fx.lineTo(d.x * H, (y + .012 + .035 * k) * H); fx.stroke(); } fx.restore();
      for (const f of G.things) {
        const T = art.TEAMS[f.team], X = f.x * H, Y = (f.y + Math.sin(t * 1.3 + f.a) * .006) * H, wet = f.water, r = CR.r * H * (.8 + .25 * wet), hit = t - f.rainT < .15 ? .06 : 0; for (const p of G.round.holders(f)) rope(fx, p.x * H, p.y * H, X, Y + r * .2, S.color(p.pid), H * .006, t); art.shine(fx, T.color, X, Y, r * 2.1, .5);
        fx.save(); fx.translate(X, Y); fx.scale(1 + hit, 1 - hit); fx.rotate(Math.max(-.12, Math.min(.12, f.vx * .25))); cloud(fx, r, wet > .3 ? '#FFFFFF' : T.soft, wet < .1 ? '#F0E6F2' : T.color); fx.translate(0, r * .05); face(fx, r * 1.1, { open: G.round.holders(f).length > 0 }); fx.restore();
        // How much rain is left in it.
        const w = r * 1.5, h = H * .011, y = Y + r * .82; fx.fillStyle = '#fff'; fx.beginPath(); fx.roundRect(X - w / 2 - h * .35, y - h * .35, w + h * .7, h * 1.7, h); fx.fill(); fx.fillStyle = '#2E0631'; fx.beginPath(); fx.roundRect(X - w / 2, y, w, h, h / 2); fx.fill(); fx.fillStyle = T.color; if (wet > .04) { fx.beginPath(); fx.roundRect(X - w / 2, y, w * wet, h, h / 2); fx.fill(); }
      }
    }
  };
}
