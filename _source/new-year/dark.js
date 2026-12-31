// The dark, and the flashlight in it: all of Where's My Coke?, and a few seconds of Home Sweet Coke!.
// It's painted small and drawn big, which makes the edges of the light soft and keeps old phones quick.
import { flash } from './find-sim.js';
import { calm } from './fx.js';
const TAU = Math.PI * 2, NIGHT = '9,12,32';
export function makeDark() {
  const c = document.createElement('canvas'), y = c.getContext('2d'), Q = 6; let ang = -Math.PI / 2, beam = 1;
  const hole = (a, b, r, k, from = 0) => { const g = y.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(from, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; };
  return (g, S, now, dt, deep) => {
    const { me } = S, t = g.t / Q, W = Math.ceil(g.W / Q), H = Math.ceil(g.H / Q), K = S.K || {}, light = flash(S.t, S.every), reach = K.light || 1; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    let turn = (me.dir - ang) % TAU; if (turn > Math.PI) turn -= TAU; if (turn < -Math.PI) turn += TAU; ang += turn * Math.min(1, dt * 9); beam += ((S.out > 0 ? (calm ? .15 : Math.sin(now * 40) > .5 ? .5 : .1) : 1) - beam) * Math.min(1, dt * 14);
    y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, W, H); y.fillStyle = `rgba(${NIGHT},${(deep * (1 - .82 * light)).toFixed(3)})`; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'destination-out';
    const a = g.X(me.x) / Q, b = g.Y(me.y, .7) / Q, r = (1.1 + .75 * beam) * (.5 + reach / 2) * t; hole(a, b, r, .95, .45); y.beginPath(); y.arc(a, b, r, 0, TAU); y.fill();
    const far = 4.6 * reach * t; [.66, .52, .38].forEach((w) => { hole(a, b, far, .62 * beam, .5); y.beginPath(); y.moveTo(a, b); y.arc(a, b, far, ang - w, ang + w); y.closePath(); y.fill(); });
    S.roam.forEach((k) => { if (k.k !== 'kid' || (k.has >= 0 && !S.I[k.has].got)) return; const p = g.X(k.x) / Q, q = g.Y(k.y, 1.2) / Q, z = (1.05 + (calm ? 0 : Math.sin(now * 23 + k.n * 5) * .07)) * t; hole(p, q, z, .7, .2); y.beginPath(); y.arc(p, q, z, 0, TAU); y.fill(); });
    const { x } = g; x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, W * Q, H * Q);
    const A = g.X(me.x), B = g.Y(me.y, .7), G = x.createRadialGradient(A, B, 0, A, B, 4.6 * reach * g.t); G.addColorStop(0, `rgba(255,214,130,${.2 * beam})`); G.addColorStop(1, 'rgba(255,214,130,0)'); x.fillStyle = G; x.beginPath(); x.moveTo(A, B); x.arc(A, B, 4.6 * reach * g.t, ang - .55, ang + .55); x.closePath(); x.fill();
  };
}
