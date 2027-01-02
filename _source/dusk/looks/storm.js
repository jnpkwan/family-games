// How Thunderstorm looks: dark clouds that glow brighter the closer they are to striking, the light people have collected, and the lightning.
import { TR } from '../rounds/storm.js';
import * as art from '../art.js';
import { cloud, rope, TAU } from './draw.js';
export function storm(S) {
  const { fx, sx, snd, say, puff, glad, game: G } = S, bolts = []; let grow = 0;
  const bolt = (x, y) => { const L = [[x, y]]; let a = x; for (let i = 1; i <= 7; i++) { a += (Math.random() - .5) * .09; L.push([a, y + (.73 - y) * i / 7]); } return L; };
  return {
    event(e, t) {
      const f = e.f, T = art.TEAMS[e.team], p = S.P[e.pid];
      if (e.type === 'grab') snd.fill(); if (e.type === 'anger') { snd.growl(.4); puff(e.x, e.y, '#FFF1B0', 4, .035); }
      if (e.type === 'bank') { const n = e.turned.length; S.turn({ ...e, later: 0 }); glad(e.pid); snd.land(e.much > 5); if (e.much > 4) S.flash(T.color, 1); const g = G.people[e.pid] || e; if (n) say(g.x, g.y - .05, e.much > 7 ? `Wow! +${n}` : `+${n}`, T.color, .8 + Math.min(.7, e.much / 12)); }
      if (e.type === 'strike') { bolts.push({ t, L: bolt(f.x, f.y + .03) }, { t, L: bolt(f.x, f.y + .03) }); S.flash('#FFFFFF', 3.4); snd.thunder(); e.by.forEach(glad); if (e.hit.length) { const g = G.people[e.hit[0]] || f; say(e.hit.length > 1 ? f.x : g.x, (e.hit.length > 1 ? f.y : g.y) - .12, e.hit.length > 1 ? `${e.hit.length} zapped!` : `${(S.P[e.hit[0]] || {}).name || ''} is zapped!`, '#FFF1B0', 1.1); e.hit.forEach((k) => { const q = G.people[k]; if (q) puff(q.x, q.y, '#FFF1B0', 12, .08); }); } }
    },
    draw(t) {
      const H = S.H; if (G.kind !== 'storm') return; if (t > grow && G.things.some((f) => G.round.tense(f) > .72)) { grow = t + .7; snd.growl(.9); }
      for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i], k = (t - b.t) / .4; if (k >= 1) { bolts.splice(i, 1); continue; } fx.save(); fx.lineJoin = 'round'; fx.lineCap = 'round'; fx.globalAlpha = k < .15 || (k > .25 && k < .5) ? 1 : 1 - k; for (const [c, w] of [['#FFC93C', .022], ['#FFFFFF', .01]]) { fx.strokeStyle = c; fx.lineWidth = H * w * (1 - k * .5); fx.beginPath(); b.L.forEach(([x, y], j) => fx[j ? 'lineTo' : 'moveTo'](x * H, y * H)); fx.stroke(); } fx.restore(); }
      for (const f of G.things) {
        const k = G.round.tense(f), pop = Math.min(1, (t - f.t0) * 2.5), sh = k > .55 ? (k - .55) * .03 : 0, X = (f.x + Math.sin(t * 47) * sh) * H, Y = (f.y + Math.cos(t * 53) * sh + Math.sin(t + f.a) * .005) * H, r = TR.r * H * (1 + .12 * k) * pop, blink = k > .7 && Math.sin(t * (14 + k * 26)) > .2, L = G.round.holders(f);
        art.shine(fx, '#FFE08A', X, Y, r * (1.4 + 1.3 * k), .15 + .75 * k * (blink ? 1 : .75)); for (const p of L) rope(fx, X, Y + r * .2, p.x * H, p.y * H, S.color(p.pid), H * (.005 + .0006 * (p.bag || 0)), -t * 2);
        fx.save(); fx.translate(X, Y); const mix = (a, b, q) => { const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = n(a), B = n(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * q)).join()})`; }; const two = (a, b, c) => (k < .5 ? mix(a, b, k * 2) : mix(b, c, k * 2 - 1)); cloud(fx, r, blink ? '#FFF1B0' : two('#6B3A8C', '#A8388F', '#F58AD0'), blink ? '#FFC93C' : two('#2E0F4E', '#D9418F', '#FFC93C')); 
        fx.fillStyle = blink ? '#A01C8A' : '#FFC93C'; fx.beginPath(); const q = r * .42; fx.moveTo(q * .25, -q); fx.lineTo(-q * .55, q * .18); fx.lineTo(-q * .02, q * .18); fx.lineTo(-q * .25, q); fx.lineTo(q * .55, -q * .2); fx.lineTo(q * .04, -q * .2); fx.closePath(); fx.lineJoin = 'round'; fx.lineWidth = q * .22; fx.strokeStyle = '#fff'; fx.stroke(); fx.fill(); fx.restore();
      }
      // What each of them has collected so far, next to their pointer.
      for (const p of G.live()) { const n = p.holds && p.grab ? Math.round(Math.min(TR.cap, p.bag || 0) * TR.part * G.total) : 0; if (!n) continue; const r = H * (.012 + .0022 * Math.min(TR.cap, p.bag)), X = p.x * H, Y = (p.y + .075) * H; art.shine(sx, S.color(p.pid), X, Y, r * 2.6, .8); sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(X, Y, r * 1.25, 0, TAU); sx.fill(); sx.fillStyle = S.color(p.pid); sx.beginPath(); sx.arc(X, Y, r, 0, TAU); sx.fill(); S.text(sx, X + r * 1.3 + H * .03, Y, String(n), H * .036, '#FFFFFF'); }
    }
  };
}
