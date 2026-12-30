// The people in Movers, and nothing else: how a mover is drawn on the floor, as everybody's own bobblehead (bobs in faces.js). So how they look can change in this one place.
import { bobs } from './faces.js';
import { TEAMS } from './movers-rules.js';
export { crew, doll } from './movers-doll.js';
const FACE = 100; // how much of a head fits in its circle
export const TALL = 1.5; // how tall a mover is, in tiles
// One mover as a picture of its own, for a phone's page.
export const faceOf = (id) => `<img src="${bobs.src(id)}" alt="">`;
export const who = (id, team = 0, pose = 'stand') => bobs.svg(id, { shirt: TEAMS[team].c, pose, cls: 'cook' });

// Somebody's face in a circle, for the arrow that points at what's next for them.
export function faceOn(x, id, a, b, r) { const h = bobs.head(id); if (!h || !h.c) return; x.save(); x.beginPath(); x.arc(a, b, r, 0, Math.PI * 2); x.clip(); const s = r * 2 / FACE; x.drawImage(h.c, a - h.size * s / 2, b - h.size * s / 2, h.size * s, h.size * s); x.restore(); }

// p = one mover in a snapshot, m = how it moved lately ({ go, joy, vx, v }), a,g = where its feet are, t = a tile. carry(x) draws what's in its hands, around 0,0. mood = cheer or sulk, once the round is over.
export function drawMover(x, { p, m, a, g, t, team, time, calm, carry, mood }) {
  const H = t * TALL, sx = Math.cos(p.dir), sy = Math.sin(p.dir), side = Math.abs(sx) > .38 ? Math.sign(sx) : 0, held = p.held >= 0 && !p.big && carry, away = sy < -.6 && !side, pull = p.strain && !calm ? Math.sin(time * 34) * t * .016 : 0, k = H / 200;
  const pose = p.down ? 'down' : m.joy > 0 || mood === 'cheer' ? 'cheer' : mood || (p.big ? (side ? 'push' : 'carry') : held ? 'carry' : m.go > .3 ? 'walk' : 'stand'), going = m.go > .3 && !calm;
  // Walking away from us, what they carry is on their other side.
  if (held && away) { x.save(); x.translate(a, g - H * .3); carry(x); x.restore(); }
  bobs.draw(x, p.id, a + pull, g, H, { t: time, pose, shirt: TEAMS[team].c, dir: side, vx: calm ? 0 : m.vx / TALL, step: going ? m.step : 0, held: held && !away ? (c) => { c.scale(1 / k, 1 / k); if (!side) c.translate(0, H * .27); else c.translate(0, H * .02); carry(c); } : null });
}
