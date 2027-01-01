// The signs in Haul. Every odd thing either helps you or works against you, and there are only two kinds of sign: gold with a star helps, red with a ! is trouble. Each says what to do, right where it is.
// TWIST is the same in one line, for the page before a round and for the phones when it starts.
import { LOOSE, tide, lava } from './movers-sim.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), FONT = '-apple-system,BlinkMacSystemFont,"Game Inter",Roboto,"Segoe UI",Arial,sans-serif';
export const TWIST = { // 1 = it helps, 0 = it's trouble
  hallway: [0, 'Long things only fit through end first.'], street: [0, 'They honk, then they drive by. Wait for them.'], flood: [1, 'Push big things into the water. They get lighter.'], parking: [0, 'The truck moves. Look where it is first.'], doors: [0, 'One door opens, the other shuts. Use the open one.'],
  belts: [1, 'Drop things on the middle belt.'], farm: [0, 'The animals run. Chase one until it’s tired.'], wax: [1, 'Push big things alone. They slide.'], chute: [1, 'Push things into the hole.'], ghost: [0, 'A ghost steals things. Walk into it.'], brownout: [0, 'The lights go out. You have a flashlight.'],
  tramp: [1, 'Drop things on a trampoline.'], wind: [1, 'Wind blowing to the truck? Let go.'], dog: [0, 'Stay out of the circle when Bantay’s awake.'], spin: [1, 'Put things on the turning floor.'], ledge: [1, 'Push things off the front edge.'], moon: [1, 'Carry or throw anything by yourself.'],
  shrink: [1, 'Pull big things into the machine.'], mat: [0, 'The door shuts. Keep a yellow mat pressed.'], maze: [1, 'Throw small things over the hedges.'], ferry: [0, 'Things slide when you let go. Hold on.'], train: [1, 'Leave things on the track.'], homesick: [0, 'Never leave things outside. They walk home.'],
  castle: [0, 'Bridge up? Throw small things over.'], xmas: [1, 'Put things on the sleigh.'], spooky: [1, 'Pot glowing? Drink, and be a giant.'], school: [0, 'She’s looking? Stand still in the hallway.'], hospital: [1, 'Fill the stretcher, then push it.'],
  zoo: [1, 'Bring things to the elephant.'], island: [1, 'Drop things on the sand. The wave takes them.'], volcano: [0, 'The floor glows, then burns. Get off it.'], picnic: [1, 'Leave things in the hand’s shadow.'], candy: [0, 'Syrup makes you slow. Go around it.'], reef: [1, 'Step into the bubbles and float over walls.']
};
export const chip = (good) => `<i class="mvtw ${good ? 'good' : 'bad'}">${good ? 'Helps you' : 'Watch out'}</i>`;
// What counts as using it: after a few times everybody knows, and the sign goes away.
const USE = { belts: 'load', chute: 'chute', tramp: 'boing', spin: 'load', ledge: 'land', shrink: 'zap', maze: 'swish', train: 'hopon', reef: 'bubble', flood: 'load' };

export function makeSigns(V) {
  const { M, K, calm, X, Y } = V, h = M.h; let used = 0, time = 0, there = [];
  const react = (e) => { if (e.k === USE[h]) used++; };
  // a, b = where, in tiles. z = how high above it.
  function sign(text, good, a, b, z = 0, big = 1) {
    if (good && (X(a) < 0 || X(a) > V.W)) return; /* whatever it's about isn't in the picture */ const { x, t, W } = V, s = Math.max(t * .36, 11 * V.dpr) * big * (calm ? 1 : 1 + .035 * Math.sin(time * 5)); x.font = `800 ${s}px ${FONT}`; const w = x.measureText(text).width, H = s * 1.62, wide = w + s * 2.25, u = clamp(X(a) - wide / 2, t * .08, Math.max(t * .08, W - wide - t * .08)), v = Y(b, z) - H / 2, c = good ? '#FFC93C' : '#D42A1E', ink = good ? '#3A1A10' : '#fff', cx = u + H / 2, cy = v + H / 2;
    if (there.some(([p, q, r]) => u < p + r && p < u + wide && Math.abs(v - q) < H)) return; there.push([u, v, wide]); x.fillStyle = 'rgba(40,10,30,.3)'; V.round(u, v + s * .16, wide, H, H / 2); x.fill(); x.fillStyle = c; V.round(u, v, wide, H, H / 2); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = s * .14; x.stroke(); x.fillStyle = good ? '#3A1A10' : '#fff'; x.beginPath(); x.arc(cx, cy, s * .55, 0, TAU); x.fill();
    x.fillStyle = c; x.beginPath(); if (good) for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + i * Math.PI / 5, r = s * (i % 2 ? .17 : .4); x.lineTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r); } else { V.round(cx - s * .09, cy - s * .36, s * .18, s * .44, s * .08); x.fill(); x.beginPath(); x.arc(cx, cy + s * .25, s * .11, 0, TAU); } x.closePath(); x.fill();
    x.fillStyle = ink; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(text, u + H * .5 + s * .8, cy + s * .05); x.textAlign = 'center';
  }
  const mid = (k) => { const L = M.walls.filter((w) => w.kind === k); return L.length ? [L.reduce((n, w) => n + w.x, 0) / L.length, L[0].y] : null; };
  // G = the weather. Puts today's signs on top of everything.
  function stand(n, over, G, dt) {
    time += dt; there = []; const put = (...a) => over.push(() => sign(...a)), fresh = used < 4 && n.t < 75, cx = M.w / 2 - .5, yard = M.truck.y - 1.15, of = (a, b = a) => n.ghosts.filter((g) => g[3] >= a && g[3] <= b);
    if (fresh) {
      if (h === 'belts') put('Drop things here', 1, M.belts.filter((b) => b[2] === 'v').reduce((s, b, i, L) => s + b[0] / L.length, 0), Math.min(...M.belts.map((b) => b[1])) + .6);
      M.chutes.forEach(([a, b]) => put('Push things in', 1, a, b, .9)); M.tramps.forEach(([a, b]) => put('Drop things here', 1, a, b, 1.05)); if (M.spin) put('Put things here', 1, M.spin[0], M.spin[1]);
      if (M.ledges) { const e = mid('ledge'); if (e) put('Push things off here', 1, e[0], e[1] - .1); } if (M.zap) put('Makes big things tiny', 1, M.zap[0], M.zap[1], 1.9); if (h === 'maze') put('Throw small things over', 1, cx, yard - 1);
      if (M.track) put('Leave things on the track', 1, cx, M.truck.y - 1.9); M.vents.forEach(([a, b]) => put('Step in and float', 1, a, b, 1.5)); if (h === 'flood') { const a = M.rows.findIndex((r) => r[0] === '~'); if (a >= 0) put('Big things float here', 1, cx, a + .3); }
    }
    if (M.mats.length && n.a) M.mats.forEach(([a, b]) => { if (!n.P.some((p) => Math.hypot(p.x - a, p.y - b) < .7)) put('Stand here', 1, a, b, 1); });
    if (n.horn && M.road.length > 1 && !K.go) put('Jeepney! Stay off the street', 0, cx, M.road[n.horn - 1] || M.road[0], 0, 1.1); if (n.horn && K.go) put('The truck is moving!', 0, M.truck.x + n.tx + M.truck.w / 2 - .5, M.truck.y - .5, 1.5, 1.1);
    if (!K.go && !M.bridge && M.road.length < 2 && K.every && K.every - n.t % K.every < 1.8) put('The doors are switching!', 0, cx, yard + .2, 0, 1.1);
    if (M.bridge) { if (n.a) put('Bridge’s up! Throw small things over', 1, cx, M.bridge[2] - 1, .3); else if (n.horn) put('The bridge is going up!', 0, cx, M.bridge[2] - 1, .3, 1.1); }
    of(2).forEach(([a, b]) => put('Walk into the ghost!', 1, a, b, 1.5)); if (M.dog && of(5).length) put('He’s awake! Stay out of the circle', 0, M.dog[0], M.dog[1] - M.dog[2] * .8);
    if (h === 'wind' && n.t < 90 && Math.abs(G.wind) > .25) { if (G.wind > 0) put('Let go! The wind helps', 1, cx, yard); else put('Hold on! It’s blowing back', 0, cx, yard); }
    if (K.sway && n.t < 60 && Math.abs(G.tilt) > .2) put('Hold on, things slide!', 0, cx, yard);
    if (M.lava.length) { const L = lava(M, n.t), [a, b, w, d] = L.z; if (L.st) put(L.st === 1 ? 'Get off! It’s about to burn' : 'Lava! Stay out', 0, a + w / 2 - .5, b + d / 2 - .5, 0, 1.1); }
    if (M.wave) { const s = tide(n.t).st; if (s === 1 || s === 2) put('Let go! The wave takes it to the boat', 1, cx, yard, 0, 1.15); else if (!s && n.t < 9) put('Leave things on the sand', 1, cx, yard); }
    if (M.hand) of(19).forEach(([a, b]) => put('Leave it here, free lift', 1, a, b)); of(17).forEach(([a, b]) => put('Give me anything!', 1, a, b, 3.05)); if (M.goo.length && n.t < 40) M.goo.slice(0, 2).forEach(([a, b]) => put('Sticky! Go around', 0, a, b));
    if (M.brew) of(13).forEach(([a, b]) => put('Drink me, be a giant', 1, a, b, 1.95)); of(14).forEach(([a, b]) => { const on = n.I.filter((it) => it.st === LOOSE && it.z > .3 && Math.hypot(it.x - a, it.y - b) < 1.2).length; put(on ? `${on} on. One more?` : 'Put things on me', 1, a, b, 1.8); });
    if (M.teach) { of(10).forEach(([a, b]) => put('She’s turning around!', 0, cx, b - .9, 0, 1.1)); of(11).forEach(([a, b]) => put('Stand still in the hallway!', 0, cx, b - .9, 0, 1.25)); }
    let first = 0; M.carts.length && n.I.forEach((it, i) => { if (!V.cart(i) || it.n) return; const on = n.I.filter((o) => o.st === LOOSE && o.z > .3 && Math.hypot(o.x - it.x, o.y - it.y) < 1).length; if (on || (n.t < 30 && V.cart(i) && !first++)) put(on > 2 ? 'Push me to the truck!' : on ? `${on} of 4 on me` : 'Put small things on me', 1, it.x, it.y, 1.5); });
    if (n.plate) put('Touch it, get fast!', 1, n.plate[0], n.plate[1], 1.7); of(7).forEach(([a, b]) => put('Walk into her!', 1, a, b, 3.9));
  }
  return { react, stand };
}
