// How Lantern river looks: a mountain with a river down its face, rocks in it, and paper lanterns in both teams' colors.
import { RR, course } from '../rounds/river.js';
import * as art from '../art.js';
import { INK, TAU } from './draw.js';
export function river(S) {
  const { fx, snd, say, puff, glad, game: G } = S, rings = [], flow = Array.from({ length: 30 }, (_, i) => ({ u: ((i * 37) % 19) / 9.5 - 1, k: (i * 17 % 30) / 30 })); let pic = null, size = '';
  // The mountain and the river don't move, so they're one picture.
  const ground = () => {
    const key = `${S.W}x${S.H}x${G.left}x${G.round && G.round.rocks ? G.round.rocks.map((o) => o.u.toFixed(2)).join() : ''}`; if (key === size) return pic; size = key; const H = S.H, c = document.createElement('canvas'); c.width = S.W; c.height = Math.round(H * .8); const x = c.getContext('2d'), mid = course(G, RR.top).x * H, side = (s, off, from = RR.top, to = .8) => { const L = []; for (let i = 0; i <= 50; i++) { const y = from + (to - from) * i / 50, q = course(G, Math.min(RR.end, y)); L.push([(q.x + s * (q.w + off * q.s)) * H, y * H]); } return L; };
    const g = x.createLinearGradient(0, H * .18, 0, H * .72); g.addColorStop(0, '#8A1B7C'); g.addColorStop(.5, '#6A1262'); g.addColorStop(1, '#4A0D48'); x.fillStyle = g; x.beginPath(); x.moveTo(mid - H * 1.05, H * .8); x.quadraticCurveTo(mid - H * .5, H * .5, mid - H * .24, H * .24); x.lineTo(mid - H * .13, H * .215); x.lineTo(mid - H * .05, H * .235); x.lineTo(mid + H * .07, H * .205); x.lineTo(mid + H * .22, H * .25); x.quadraticCurveTo(mid + H * .5, H * .52, mid + H * 1.05, H * .8); x.fill();
    const band = (off, color) => { x.beginPath(); side(-1, off).forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); side(1, off).reverse().forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fillStyle = color; x.fill(); }; band(.034, '#B14A9F'); band(.016, '#F58AD0'); const w = x.createLinearGradient(0, H * RR.top, 0, H * RR.end); w.addColorStop(0, '#5B2A8C'); w.addColorStop(1, '#2A0C4E'); band(0, w);
    const r = ((s) => () => { s = (s * 9301 + 49297) % 233280; return s / 233280; })(11); for (let i = 0; i < 26; i++) { const y = .3 + r() * .34, q = course(G, y), s = i % 2 ? 1 : -1, X = (q.x + s * (q.w + .05 + r() * .16)) * H, Y = y * H, h = H * (.022 + .035 * (y - .25)); x.fillStyle = '#3A083A'; x.beginPath(); x.moveTo(X, Y - h * 1.6); x.quadraticCurveTo(X + h * .25, Y - h * .5, X + h * .55, Y); x.lineTo(X - h * .55, Y); x.quadraticCurveTo(X - h * .25, Y - h * .5, X, Y - h * 1.6); x.fill(); }
    (G.round && G.round.rocks || []).forEach((o) => { const X = o.x * H, Y = o.y * H, q = o.r * H; x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(X, Y + q * .35, q * 1.35, q * .62, 0, 0, TAU); x.fill(); x.fillStyle = '#26052A'; x.beginPath(); x.moveTo(X - q * 1.05, Y + q * .4); x.quadraticCurveTo(X - q * (.9 + o.kind * .1), Y - q * .5, X - q * .2, Y - q * (.95 + .1 * o.kind)); x.quadraticCurveTo(X + q * .7, Y - q * .9, X + q * 1.05, Y + q * .4); x.quadraticCurveTo(X, Y + q * .85, X - q * 1.05, Y + q * .4); x.fill(); x.fillStyle = '#7C1870'; x.beginPath(); x.ellipse(X - q * .2, Y - q * .45, q * .42, q * .2, -.4, 0, TAU); x.fill(); });
    return (pic = c);
  };
  const lantern = (X, Y, r, k, t) => {
    const T = art.TEAMS[k], x = fx, f = 1 + .05 * Math.sin(t * 9), body = (o) => { x.beginPath(); x.moveTo(-r * .42, -r * 1.5 - o); x.lineTo(r * .42, -r * 1.5 - o); x.bezierCurveTo(r * .95 + o, -r * 1.3 - o, r * .95 + o, r * .05 + o, r * .42, r * .25 + o); x.lineTo(-r * .42, r * .25 + o); x.bezierCurveTo(-r * .95 - o, r * .05 + o, -r * .95 - o, -r * 1.3 - o, -r * .42, -r * 1.5 - o); x.closePath(); }; art.shine(x, T.color, X, Y - r * .6, r * 3 * f, .7); x.save(); x.translate(X, Y); x.rotate(Math.sin(t * 2.1) * .06);
    // A leaf to float on, the paper, its ribs and two dark caps.
    for (const [q, c] of [[1.12, '#fff'], [.98, T.dark]]) { x.fillStyle = c; x.beginPath(); x.ellipse(0, r * .34, r * q, r * q * .36, 0, 0, TAU); x.fill(); } body(r * .1); x.fillStyle = '#fff'; x.fill(); body(0); const g = x.createRadialGradient(0, -r * .5, r * .08, 0, -r * .6, r * 1.05); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.45, T.soft); g.addColorStop(1, T.color); x.fillStyle = g; x.fill();
    x.strokeStyle = T.dark; x.globalAlpha = .4; x.lineWidth = r * .06; for (const [y, w] of [[-1.1, .68], [-.72, .79], [-.34, .78], [0, .62]]) { x.beginPath(); x.moveTo(-r * w, r * y); x.quadraticCurveTo(0, r * (y + .14), r * w, r * y); x.stroke(); } x.globalAlpha = 1; x.fillStyle = INK; for (const y of [-1.66, .16]) { x.beginPath(); x.roundRect(-r * .46, r * y, r * .92, r * .2, r * .08); x.fill(); } x.restore();
  };
  return {
    event(e, t) {
      const f = e.f, T = art.TEAMS[e.team], bot = (S.P[e.pid] || {}).bot;
      if (e.type === 'puff') { rings.push({ x: e.x, y: e.y, t }); if (rings.length > 50) rings.shift(); snd.blow(bot ? .4 : 1); } if (e.type === 'raft' && !e.less) { snd.steal(); say(e.x, e.y - .07, f.n > 2 ? `Raft of ${f.n}!` : 'Raft!', T.color, .85); puff(e.x, e.y, T.color, 8, .05); }
      if (e.type === 'sunk') { snd.splash(); puff(e.x, e.y, '#BFF3FF', 12, .06); say(e.x, e.y - .06, e.wet ? 'Splash!' : 'On the rocks!', '#BFF3FF', .75); e.by.forEach(glad); }
      if (e.type === 'home') { S.turn({ ...e, y: e.y }); S.flash(T.color, f.n > 1 ? 1.6 : .9); snd.land(f.n > 1); e.by.forEach(glad); puff(e.x, e.y, T.color, 14, .08); say(e.x, e.y - .09, f.n > 1 ? `Raft! +${e.turned.length}` : `+${e.turned.length}`, T.color, 1 + f.n * .1); if (f.n > 1) S.bloom(e.x, e.y - .12, [T.color, '#FFFFFF'], .12 + f.n * .03, 'ring'); }
    },
    draw(t) {
      const H = S.H; if (S.game.kind !== 'river') return; fx.drawImage(ground(), 0, 0); fx.fillStyle = '#F7A6DC'; for (const q of flow) { const k = (q.k + t * .05) % 1, y = RR.top + (RR.end - RR.top) * k, c = course(G, y); fx.globalAlpha = .3 * Math.sin(k * Math.PI); fx.beginPath(); fx.ellipse((c.x + q.u * .86 * c.w) * H, y * H, H * .022 * c.s, H * .0022 * c.s, 0, 0, TAU); fx.fill(); } fx.globalAlpha = 1;
      for (let i = rings.length - 1; i >= 0; i--) { const a = rings[i], k = (t - a.t) / .5; if (k >= 1) { rings.splice(i, 1); continue; } fx.globalAlpha = .7 * (1 - k); fx.strokeStyle = '#fff'; fx.lineWidth = H * .004; for (const q of [1, .6]) { fx.beginPath(); fx.ellipse(a.x * H, a.y * H, H * .11 * q * k ** .5, H * .07 * q * k ** .5, 0, 0, TAU); fx.stroke(); } } fx.globalAlpha = 1;
      for (const f of S.game.things.slice().sort((a, b) => a.y - b.y)) { const r = RR.r * course(G, f.y).s * H * 1.15, X = f.x * H, Y = f.y * H + Math.sin(t * 2.4 + f.a) * r * .08, n = f.n; if (n > 1) { fx.fillStyle = '#fff'; fx.beginPath(); fx.ellipse(X, Y + r * .55, r * (.62 + n * .78), r * .55, 0, 0, TAU); fx.fill(); fx.fillStyle = INK; fx.beginPath(); fx.ellipse(X, Y + r * .55, r * (.5 + n * .78), r * .4, 0, 0, TAU); fx.fill(); } for (let i = 0; i < n; i++) lantern(X + (i - (n - 1) / 2) * r * 1.5, Y - (i % 2) * r * .12, r * (n > 1 ? .9 : 1), f.team, t + i); }
    }
  };
}
