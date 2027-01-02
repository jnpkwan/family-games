// How Wake the forest looks: giant animals asleep on the ridge, the ring that closes in with every breath, each team's drum around them, and the walk they take.
import { FR } from '../rounds/forest.js';
import * as art from '../art.js';
import { halves, INK, TAU } from './draw.js';
// Every animal in a circle of 1, facing us. up = awake. Each part gets a white edge first, so they stand out like the people do.
function animal(x, kind, up) {
  const P = [], oval = (a, b, c, d, r = 0) => (o) => x.ellipse(a, b, c + o, d + o, r, 0, TAU), add = (f, c) => P.push([f, c]), TONE = { bear: ['#B0607E', '#F3C3CF', '#8A4363'], elephant: ['#A79BE0', '#D9D2FA', '#7E70C2'], carabao: ['#75609F', '#B9A7DC', '#523F7A'], tarsier: ['#D08A78', '#F8D9C6', '#A3604F'] }[kind], [main, soft, dark] = TONE;
  add(oval(-.42, .84, .24, .16), dark); add(oval(.42, .84, .24, .16), dark); add(oval(0, .36, .74, .58), main);
  if (kind === 'bear') for (const s of [-1, 1]) add(oval(s * .46, -.68, .21, .21), main); if (kind === 'elephant') for (const s of [-1, 1]) add(oval(s * .7, -.2, .36, .46, s * .2), dark); if (kind === 'tarsier') for (const s of [-1, 1]) add(oval(s * .58, -.55, .2, .33, s * .6), main);
  if (kind === 'carabao') { for (const s of [-1, 1]) { add((o) => { x.moveTo(s * .3, -.62 - o); x.quadraticCurveTo(s * .86, -.64 - o, s * (.84 + o), -.9 - o); x.quadraticCurveTo(s * (1.06 + o), -.4 + o, s * .36, -.34 + o); x.closePath(); }, '#F7E6EE'); add(oval(s * .62, -.2, .22, .12, s * .4), dark); } }
  add(oval(0, -.18, .58, .52), main); for (const [f] of P) { x.beginPath(); f(.075); x.fillStyle = '#fff'; x.fill(); } for (const [f, c] of P) { x.beginPath(); f(0); x.fillStyle = c; x.fill(); }
  const dot = (a, b, c, d, color, r = 0) => { x.beginPath(); x.ellipse(a, b, c, d, r, 0, TAU); x.fillStyle = color; x.fill(); }; dot(0, .5, .44, .36, soft); if (kind === 'bear') for (const s of [-1, 1]) dot(s * .46, -.68, .11, .11, soft); if (kind === 'elephant') for (const s of [-1, 1]) dot(s * .74, -.18, .22, .31, soft, s * .2); if (kind === 'tarsier') for (const s of [-1, 1]) dot(s * .58, -.55, .1, .22, soft, s * .6);
  const E = kind === 'tarsier' ? [.24, .22] : [.25, .09]; for (const s of [-1, 1]) { if (up) { if (kind === 'tarsier') dot(s * E[0], -.2, .21, .21, '#FFF1B0'); dot(s * E[0], -.2, kind === 'tarsier' ? .12 : .075, kind === 'tarsier' ? .13 : .09, INK); dot(s * E[0] + .025, -.235, .03, .03, '#fff'); } else { if (kind === 'tarsier') dot(s * E[0], -.2, .2, .2, soft); x.beginPath(); x.arc(s * E[0], -.24, .1, .25, Math.PI - .25); x.strokeStyle = INK; x.lineWidth = .045; x.lineCap = 'round'; x.stroke(); } dot(s * .42, -.02, .08, .05, '#F58AD0'); }
  if (kind === 'elephant') { x.lineCap = 'round'; for (const [w, c] of [[.34, '#fff'], [.22, main]]) { x.beginPath(); x.moveTo(0, .0); if (up) x.bezierCurveTo(.02, .5, .5, .42, .46, .02); else x.bezierCurveTo(0, .35, .05, .5, .22, .52); x.strokeStyle = c; x.lineWidth = w; if (c === '#fff') x.globalAlpha = .55; x.stroke(); x.globalAlpha = 1; } }
  else { dot(0, .08, kind === 'carabao' ? .33 : .22, kind === 'carabao' ? .2 : .16, soft); if (kind === 'carabao') { dot(-.13, .06, .04, .05, dark); dot(.13, .06, .04, .05, dark); } else dot(0, .0, kind === 'tarsier' ? .05 : .09, kind === 'tarsier' ? .035 : .06, INK); x.beginPath(); if (up) { x.arc(0, .1, .07, 0, Math.PI); x.closePath(); x.fillStyle = '#8E1049'; x.fill(); } else { x.arc(0, .1, .05, .3, Math.PI - .3); x.strokeStyle = INK; x.lineWidth = .035; x.stroke(); } }
}
const PX = 190, PAD = 1.4, pics = {}, pic = (kind, up) => pics[kind + up] || (pics[kind + up] = (() => { const c = document.createElement('canvas'); c.width = c.height = PX * PAD * 2; const x = c.getContext('2d'); x.translate(PX * PAD, PX * PAD); x.scale(PX, PX); animal(x, kind, up); return c; })());
export function forest(S) {
  const { fx, sx, snd, say, note, puff, glad, game: G } = S, dust = [], told = []; let help = 0; const stamp = (k, up, r) => fx.drawImage(pic(k, up), -r * PAD, -r * PAD, r * PAD * 2, r * PAD * 2), NAME = { bear: 'The bear', elephant: 'The elephant', carabao: 'The carabao', tarsier: 'The tarsier' };
  return {
    event(e, t) {
      const f = e.f, T = art.TEAMS[e.team], p = S.P[e.pid], c = S.color(e.pid), bot = p && p.bot;
      if (e.type === 'beat') { snd.drum(e.best ? 1 : .6, p ? p.team : 0); puff(e.x, e.y, c, e.best ? 8 : 4, .05); if (!bot && e.best && t > (told[p.team] || 0)) { told[p.team] = t + (G.live().length > 8 ? .9 : .2); say(e.x, e.y - .09, e.mates ? 'Together!' : 'Perfect!', c, .8); } glad(e.pid); } if (e.type === 'off' && !bot && t > help) { help = t + .6; say(e.x, e.y - .09, e.late ? 'Too late' : 'Too soon', '#FFFFFF', .75); snd.miss(); }
      if (e.type === 'woke') { note(`${NAME[f.kind]} walks for ${T.name}!`); S.flash(T.color, 1.8); snd.play('fanfare'); e.by.forEach(glad); } if (e.type === 'stomp') { snd.stomp(); S.turn({ ...e, quick: true }); dust.push({ x: f.x, t, c: T.color }); } if (e.type === 'hush') { say(e.x, e.y - .2, 'Brr! Half the drum is gone', '#BFF3FF', .85); } if (e.type === 'asleep') puff(e.x, .66, '#FFE3F4', 12, .09);
    },
    draw() { /* they sit in front of the hill */ },
    over(t) {
      const H = S.H; if (G.kind !== 'forest') return; for (const f of G.things) {
        if (f.state !== 'sleep') continue; const pop = Math.min(1, Math.max(0, t - f.t0 + .6) * 2.5), X = f.x * H, Y = f.y * H, r = f.r * H, b = (((t - f.t0) % f.per) + f.per) % f.per / f.per, breath = Math.cos(b * TAU), hit = Math.max(0, 1 - (t - f.hitT) * 6); fx.save(); fx.translate(X, Y + r * .95); fx.scale(pop * (1 + .02 * breath), pop * (1 + .045 * breath + hit * .04)); fx.translate(0, -r * .95); stamp(f.kind, false, r * .98); fx.restore();
        halves(sx, X, Y, r * 1.28, H * .013, f.drum[0] / f.need, f.drum[1] / f.need); const q = r * (1.28 + 1.05 * (1 - b)), near = Math.min(b, 1 - b) * f.per < FR.good; sx.globalAlpha = Math.min(1, .25 + b); sx.strokeStyle = near ? '#FFFFFF' : '#FFD9F0'; sx.lineWidth = H * (near ? .009 : .005); sx.beginPath(); sx.arc(X, Y, b < .12 ? r * 1.28 : q, 0, TAU); sx.stroke(); sx.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; S.text(sx, X + r * (.75 + k * .5), Y - r * (.85 + k * .75), 'z', H * (.02 + .022 * k), '#FFFFFF', Math.sin(k * Math.PI) * .9); }
      }
      for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i], k = (t - d.t) / .6; if (k >= 1) { dust.splice(i, 1); continue; } fx.globalAlpha = .8 * (1 - k); fx.fillStyle = d.c; for (let j = -3; j <= 3; j++) { fx.beginPath(); fx.arc((d.x + j * .03 * (.4 + k)) * H, (.755 - Math.abs(Math.sin(j * 2.1)) * .05 * k) * H, H * .012 * (1 - k * .5), 0, TAU); fx.fill(); } } fx.globalAlpha = 1;
      for (const f of G.things) { if (f.state !== 'awake') continue; const k = t - f.wokeT, r = f.r * H * 1.05, T = art.TEAMS[f.walks], rise = Math.min(1, k / .7), step = k > .7 ? Math.abs(Math.sin((k - .7) * 9)) : 0, Y = (f.y + (.645 - f.y) * rise - Math.sin(rise * Math.PI) * .12 - step * .022) * H; art.shine(fx, T.color, f.x * H, Y, r * 2.3, .75); fx.save(); fx.translate(f.x * H, Y); fx.rotate(k > .7 ? Math.sin((k - .7) * 9) * .1 : 0); stamp(f.kind, true, r); fx.restore(); }
    }
  };
}
