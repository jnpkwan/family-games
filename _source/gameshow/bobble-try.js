// A page to try the bobblehead with your own face, before or outside a game (gameshow/bobble.html). Nothing leaves the phone and nothing is saved.
import { makeBobbles, CUP } from './bobble.js';
import { getReady } from './cut.js';
import { takeHead } from './faces.js';
import { start as basics } from './fresh.js';

const $ = (id) => document.getElementById(id), POSES = [['stand', 'Wait'], ['walk', 'Walk'], ['carry', 'Carry'], ['cheer', 'Cheer'], ['trophy', 'Win'], ['dance', 'Dance'], ['sulk', 'Sulk']], SHIRTS = ['#E2435C', '#2F74D0', '#19A37A', '#F29F1F', '#8A55D7'];
let face = '', pose = 'stand', shirt = 0, busy = false; const bob = makeBobbles({ url: (p) => (p === 'me' ? face : ''), letter: () => 'Y' });
basics({ title: 'Bobbleheads', ready: (quiet) => quiet() && !face && !busy });
getReady('cut/').catch(() => { /* asked again with the photo */ });

const cup = new Image(); cup.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -80 100 90" width="300" height="270">${CUP}</svg>`)}`;
const sofa = (x) => { x.lineJoin = 'round'; const r = (a, b, w, h, c, q = 9) => { x.beginPath(); x.moveTo(a + q, b); x.arcTo(a + w, b, a + w, b + h, q); x.arcTo(a + w, b + h, a, b + h, q); x.arcTo(a, b + h, a, b, q); x.arcTo(a, b, a + w, b, q); x.closePath(); x.fillStyle = c; x.fill(); }; r(-20, -44, 112, 78, '#fff', 14); r(-10, -34, 92, 44, '#C2571F'); r(-14, -10, 100, 32, '#E8762F'); r(-14, -18, 20, 42, '#D2641F'); r(66, -18, 20, 42, '#D2641F'); };
const c = $('stage'), x = c.getContext('2d'); let where = 0, last = 0;
function frame(ms) {
  requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, t - last), k = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; last = t; if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); const H = Math.min(h * .8, w * .84), y = h * .94, go = pose === 'walk' || pose === 'carry'; where = go ? where + dt * .8 : 0; const wide = Math.max(0, w - H * .8) / 2 / H, a = wide && go ? Math.sin(where / wide * .7) * wide : 0, v = go ? Math.cos(where / (wide || 1) * .7) : 0;
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(w / 2 + a * H, y, H * .22, H * .035, 0, 0, 7); x.fill(); x.globalAlpha = busy ? .35 : 1;
  bob.draw(x, 'me', w / 2 + a * H, y, H, { t, pose: pose, step: go ? where * 11 : 0, vx: v * 1.2, dir: go ? (v < 0 ? -1 : 1) : 0, shirt: SHIRTS[shirt], held: pose === 'trophy' ? (q) => q.drawImage(cup, -50, -80, 100, 90) : pose === 'carry' ? (q) => { if (v < 0) q.scale(-1, 1); sofa(q); } : null }); x.globalAlpha = 1;
}
requestAnimationFrame(frame);
$('poses').innerHTML = POSES.map(([p, n]) => `<button type="button" data-p="${p}">${n}</button>`).join('') + '<button type="button" data-shirt>Shirt</button>';
const mark = () => $('poses').querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === pose)); mark();
$('poses').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) pose = b.dataset.p; else shirt = (shirt + 1) % SHIRTS.length; mark(); };

const picker = (camera) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.hidden = true; if (camera) i.setAttribute('capture', 'user'); document.body.append(i); i.onchange = () => { const f = i.files[0]; i.value = ''; if (f) take(f); }; return i; }, cam = picker(true), album = picker(false);
$('cam').onclick = () => cam.click(); $('album').onclick = () => album.click();
async function take(f) {
  busy = true; $('cam').disabled = true; $('say').textContent = 'Cutting you out…'; const t0 = performance.now();
  try {
    const { d, cut } = await takeHead(f, 'cut/'); if (face) URL.revokeObjectURL(face); face = URL.createObjectURL(await (await fetch(d)).blob()); bob.forget('me'); window.TOOK = { ms: Math.round(performance.now() - t0), cut, size: d.length };
    $('say').textContent = 'Tap a button to see yourself move.'; pose = 'cheer'; setTimeout(() => { if (pose === 'cheer') { pose = 'stand'; mark(); } }, 2600); mark(); $('poses').hidden = false; $('big').textContent = 'That’s you!'; $('cam').textContent = 'Take another'; $('album').hidden = true;
  } catch (e) { $('say').textContent = 'That photo didn’t work. Try another.'; window.TOOK = { err: String(e.stack || e) }; }
  busy = false; $('cam').disabled = false;
}
