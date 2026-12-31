// The Coke hunt. The other two games are in steal.js and pantry.js. run.warm is a practice round: shorter, on a map of its own, and never saved. A game gets the box to play in, where it left off (if the page was closed halfway), and a way to say it's done.
import { HUNT } from './content.js';
import { huntPoints } from './score.js';
import { SPOTS } from './spots.js';
import { COKES } from './draw/coke.js';
import { sfx } from './sound.js';
import { calm, foam, jump, shell } from './fx.js';
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const every = (fn) => { let on = true; const step = () => { if (on) { fn(); requestAnimationFrame(step); } }; requestAnimationFrame(step); return () => { on = false; }; };

/* ---------- the Coke hunt ---------- */
/* global PICS -- changes with the maps (build-new-year.mjs), so no phone shows an old map with the new Cokes. */
const spriteOf = (k) => { const [art, w, h] = COKES[k]; return `<svg viewBox="${-w / 2 - 2} ${-h - 2} ${w + 4} ${h + 4}" aria-hidden="true">${art}</svg>`; };
export { spriteOf };
const picks = (id) => { const [W, H, COLS, ROWS] = SPOTS[id].size, PW = W / COLS, PH = Math.floor(H / ROWS); return Array.from({ length: COLS * ROWS }, (_, i) => ({ src: `pics/${id}-${i % COLS}-${Math.floor(i / COLS)}.webp?${PICS}`, x: (i % COLS) * PW, y: Math.floor(i / COLS) * PH, w: PW, h: Math.floor(i / COLS) === ROWS - 1 ? H - PH * (ROWS - 1) : PH })); };
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}).then(() => ok(i)) : ok(i)); i.onerror = no; i.src = src; });
// The whole picture first, and only then the clock. Phones that can't show the pieces get it in one.
export async function fetchPicture(id, tell = () => {}) {
  let n = 0; const L = picks(id);
  try { await Promise.all(L.map(async (t) => { let i; try { i = await image(t.src); } catch { i = await image(`${t.src}-again`); } t.img = i; tell(++n / L.length); })); return L; }
  catch { const i = await image(`pics/${id}-all-small.jpg?${PICS}`); tell(1); const [w, h] = SPOTS[id].size; return [{ x: 0, y: 0, w, h, img: i }]; }
}
// run = { t0, w: seconds of wrong taps, f: which ones were found }.
export function hunt(box, run, save, done, me, pieces) {
  const map = run.warm ? HUNT.warm : HUNT.maps[run.n], { cokes, fakes, size: [W, H] } = SPOTS[map.id], f = run.f = run.f || []; run.t0 = run.t0 || Date.now(); run.w = run.w || 0; save();
  let over = false, since = Date.now(), hint = -1, tock = 0, stray = 0;
  const isGold = (i) => cokes[i].k.startsWith('gold');
  box.innerHTML = `<div class="hu"><div class="hutop"><div class="huline"><b id="hun"></b><b id="hut"></b></div><div class="caps" id="hucaps">${cokes.map((c, i) => `<i${i === cokes.length - 1 ? ' class="g"' : ''}></i>`).join('')}</div></div><div class="hupic" id="hup"><div class="hupan" id="huq"></div><button type="button" class="point" id="huh" hidden aria-label="Show me"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><p class="ping" id="hus" aria-live="polite"></p><button type="button" class="quit" id="huend" hidden>I’m done</button><div class="zoom"><button type="button" id="huin" aria-label="Closer"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button type="button" id="huout" aria-label="Farther"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button></div></div></div>`;
  const $ = (i) => box.querySelector(`#${i}`), P = $('hup'), Q = $('huq'), left = () => HUNT.seconds - (Date.now() - run.t0) / 1000 - run.w;
  Q.style.width = `${W}px`; Q.style.height = `${H}px`;
  pieces.forEach((t) => { t.img.style.cssText = `left:${t.x}px;top:${t.y}px;width:${t.w + .6}px;height:${t.h + .6}px`; t.img.alt = ''; t.img.draggable = false; Q.appendChild(t.img); });
  /* moving around: one finger drags, two pinch, and the wheel zooms */
  let s = 1, x = 0, y = 0, vw = 0, vh = 0, least = .3, vx = 0, vy = 0, glide = 0; const MOST = 2.2;
  const lim = () => { s = Math.max(least, Math.min(MOST, s)); x = W * s <= vw ? (vw - W * s) / 2 : Math.max(vw - W * s - 80, Math.min(0, x)); y = H * s <= vh ? (vh - H * s) / 2 : Math.max(vh - H * s - 72, Math.min(56, y)); }; // a bit past the edge, so the buttons and the messages never cover one
  const draw = () => { lim(); Q.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`; point(); };
  const about = (k, cx, cy) => { const n = Math.max(least, Math.min(MOST, s * k)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; draw(); };
  const fit = () => { const r = P.getBoundingClientRect(), mx = vw ? (vw / 2 - x) / s : 0, my = vw ? (vh / 2 - y) / s : 0, fresh = !vw; vw = r.width; vh = r.height; least = Math.min(1.2, Math.max(vw / W, vh / H, .42)); if (fresh) { s = Math.max(least, Math.min(1, vw / 480)); x = (vw - W * s) / 2; y = (vh - H * s) / 2; } else { x = vw / 2 - mx * s; y = vh / 2 - my * s; } draw(); };
  const F = new Map(); let gone = 0, t1 = 0, far = 0, lx = 0, ly = 0, lt = 0; const spot = (e) => { const r = P.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (i, p) => { F.set(i, p); glide = 0; vx = vy = 0; if (F.size === 1) { gone = 0; t1 = Date.now(); [lx, ly] = p; } else gone = 99; far = 0; };
  const move = (i, p) => { const o = F.get(i); if (!o) return; if (F.size === 1) { const dx = p[0] - o[0], dy = p[1] - o[1]; gone = Math.max(gone, Math.hypot(p[0] - lx, p[1] - ly)); F.set(i, p); if (gone > 9) { x += dx; y += dy; const n = performance.now(), dt = Math.max(8, n - lt); lt = n; vx = vx * .6 + dx / dt * .4; vy = vy * .6 + dy / dt * .4; draw(); } } else { F.set(i, p); const [a, b] = [...F.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (far) about(d / far, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); far = d; } };
  const up = (i, ok) => { const p = F.get(i); if (!p) return; F.delete(i); far = 0; if (F.size) return; if (ok && gone <= 9 && Date.now() - t1 < 700) look(p); else if (gone > 9 && gone < 99 && performance.now() - lt < 70 && Math.hypot(vx, vy) > .12) { glide = 1; let t = performance.now(); const roll = (n) => { if (!glide || over) return; const d = Math.min(40, n - t); t = n; x += vx * d; y += vy * d; const k = Math.pow(.9955, d); vx *= k; vy *= k; draw(); if (Math.hypot(vx, vy) > .02) requestAnimationFrame(roll); }; requestAnimationFrame(roll); } };
  if (window.PointerEvent) { P.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || e.button > 0) return; try { P.setPointerCapture(e.pointerId); } catch { /* fine */ } down(e.pointerId, spot(e)); }); P.addEventListener('pointermove', (e) => move(e.pointerId, spot(e))); P.addEventListener('pointerup', (e) => up(e.pointerId, true)); P.addEventListener('pointercancel', (e) => up(e.pointerId, false)); }
  else ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach((n, k) => P.addEventListener(n, (e) => { if (e.target.closest('button')) return; e.preventDefault(); [...e.changedTouches].forEach((t) => (k === 0 ? down(t.identifier, spot(t)) : k === 1 ? move(t.identifier, spot(t)) : up(t.identifier, k === 2))); }, { passive: false }));
  ['touchstart', 'touchmove'].forEach((n) => P.addEventListener(n, (e) => { if (!e.target.closest('button') && e.cancelable) e.preventDefault(); }, { passive: false }));
  P.addEventListener('wheel', (e) => { e.preventDefault(); const p = spot(e); about(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), p[0], p[1]); }, { passive: false });
  const ease = (k) => { const s1 = Math.max(least, Math.min(MOST, s * k)), s0 = s, t0 = performance.now(), step = (t) => { const v = Math.min(1, (t - t0) / 200); about((s0 + (s1 - s0) * v) / s, vw / 2, vh / 2); if (v < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  $('huin').onclick = () => ease(1.45); $('huout').onclick = () => ease(1 / 1.45);
  /* looking */
  const say = (t, ms = 1500) => { const e = $('hus'); e.textContent = t; clearTimeout(say.t); if (t) say.t = setTimeout(() => { e.textContent = ''; }, ms); };
  const near = (L, px, py, not) => { let best = -1, d0 = 1e9; L.forEach((c, i) => { if (not && not(i)) return; const px2 = Math.max(6, 24 / s - c.w / 2), py2 = Math.max(6, 24 / s - c.h / 2), dx = Math.max(0, Math.abs(px - c.x) - c.w / 2), dy = Math.max(0, Math.abs(py - c.y) - c.h / 2); if (dx <= px2 && dy <= py2) { const d = Math.hypot(dx, dy) + Math.hypot(px - c.x, py - c.y) * .01; if (d < d0) { d0 = d; best = i; } } }); return [best, d0]; };
  const mark = (i, fresh) => { const c = cokes[i], g = isGold(i), e = document.createElement('div'), r = Math.max(24, Math.max(c.w, c.h) * .72); e.className = `got${g ? ' g' : ''}${fresh ? ' new' : ''}`; e.style.cssText = `left:${c.x - r}px;top:${c.y - r}px;width:${2 * r}px;height:${2 * r}px`; e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'; Q.appendChild(e); const cap = $('hucaps').children[g ? cokes.length - 1 : f.filter((q) => !isGold(q)).indexOf(i)]; if (cap) cap.classList.add('on'); return cap; };
  const count = () => { $('hun').textContent = `${f.length} of ${cokes.length}`; };
  const quiet = () => { hint = -1; const o = Q.querySelector('.glint'); if (o) o.remove(); $('huh').hidden = true; };
  function look([px, py]) {
    if (over) return; const X = (px - x) / s, Y = (py - y) / s, [i, d] = near(cokes, X, Y, (k) => f.includes(k)), [j, d2] = near(fakes, X, Y), r = P.getBoundingClientRect();
    if (i >= 0 && (j < 0 || d <= d2)) {
      f.push(i); save(); since = Date.now(); quiet(); const g = isGold(i), sx = x + cokes[i].x * s + r.left, sy = y + cokes[i].y * s + r.top; sfx.play('pop', f.length); sfx.buzz(g ? 80 : 25); foam(sx, sy, g); fly(i, sx, sy, mark(i, true)); count(); jump($('hun'), 1.25);
      if (g) { say('The golden Coke!', 2200); setTimeout(() => { sfx.play('best'); shell(sx, sy, 90); }, 150); } else if (f.length === cokes.length - 1) say('One more!'); else if (f.length === cokes.length / 2) say('Halfway!');
      if (f.length === cokes.length) end(); return;
    }
    if (j >= 0) { run.w += HUNT.wrong; save(); sfx.play('bad'); sfx.buzz(60); say(`${fakes[j].say} −${HUNT.wrong} seconds`, 1900); P.classList.remove('no'); void P.offsetWidth; P.classList.add('no'); return; }
    // Tapping all over the place costs a little too.
    const n = Date.now(); if (cokes.some((c, k) => f.includes(k) && Math.hypot(c.x - X, c.y - Y) < 40)) return; stray = n - look.t < 900 ? stray + 1 : 1; look.t = n; if (stray >= 8) { stray = 0; run.w += HUNT.wrong; save(); sfx.play('bad'); say(`No wild tapping! −${HUNT.wrong} seconds`, 1900); }
  }
  look.t = 0;
  function fly(i, sx, sy, cap) { if (calm || !cap || !document.body.animate) return; const e = document.createElement('div'), r = cap.getBoundingClientRect(); e.className = 'fly'; e.innerHTML = spriteOf(cokes[i].k); e.style.left = `${sx}px`; e.style.top = `${sy}px`; document.body.appendChild(e); const dx = r.left + r.width / 2 - sx, dy = r.top + r.height / 2 - sy; e.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 1 }, { transform: 'translate(-50%,-90%) scale(1.3) rotate(-10deg)', opacity: 1, offset: .35 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.18) rotate(200deg)`, opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }); setTimeout(() => { e.remove(); jump(cap, 1.8); }, 760); }
  // After a while without a find, one of them sparkles, and an arrow on the edge says where.
  function point() { const b = $('huh'); if (hint < 0 || over) { b.hidden = true; return; } const c = cokes[hint], a = x + c.x * s, d = y + c.y * s, seen = a > 14 && a < vw - 14 && d > 14 && d < vh - 14; b.hidden = seen; if (!seen) { const an = Math.atan2(d - vh / 2, a - vw / 2), k = Math.min((vw / 2 - 40) / Math.abs(Math.cos(an) || .001), (vh / 2 - 40) / Math.abs(Math.sin(an) || .001)); b.style.transform = `translate(${(vw / 2 + Math.cos(an) * k - 28).toFixed(0)}px,${(vh / 2 + Math.sin(an) * k - 28).toFixed(0)}px) rotate(${(an * 57.3).toFixed(0)}deg)`; } }
  $('huh').onclick = () => { if (hint < 0) return; const c = cokes[hint], x0 = x, y0 = y, x1 = vw / 2 - c.x * s, y1 = vh / 2 - c.y * s, t0 = performance.now(), step = (t) => { const v = Math.min(1, (t - t0) / 420), k = 1 - (1 - v) ** 3; x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k; draw(); if (v < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  function help() { const todo = cokes.map((c, i) => i).filter((i) => !f.includes(i) && !isGold(i)); hint = todo.length ? todo[(f.length * 7 + (run.n || 0)) % todo.length] : cokes.findIndex((c, i) => !f.includes(i)); const c = cokes[hint], e = document.createElement('div'); e.className = 'glint'; e.style.cssText = `left:${c.x}px;top:${c.y}px`; e.innerHTML = '<i></i><i></i>'; Q.appendChild(e); sfx.play('sparkle'); say('Stuck? One of them is sparkling.', 2600); point(); }
  function end(gaveUp) { if (over) return; over = true; quiet(); $('huend').hidden = true; const gold = f.some((i) => isGold(i)), red = f.length - (gold ? 1 : 0), used = Math.min(HUNT.seconds, HUNT.seconds - left()); if (f.length === cokes.length) { sfx.play('best'); shell(); shell(); } else { sfx.play('time'); say(gaveUp ? 'Good hunting!' : 'Time’s up!', 3000); } setTimeout(() => done(run.warm ? 0 : huntPoints(red, gold, used, map), `${red},${gold ? 1 : 0},${used.toFixed(1)}`, { red, gold, s: used }), 1500); }
  // For whoever has had enough: after a while they can stop with what they've found.
  let sure = 0; $('huend').onclick = () => { if (Date.now() - sure < 4000) { end(1); return; } sure = Date.now(); $('huend').textContent = 'Sure? Tap again'; setTimeout(() => { if (!over) $('huend').textContent = 'I’m done'; }, 4000); };
  f.forEach((i) => mark(i)); count(); addEventListener('resize', fit); fit(); setTimeout(fit, 80);
  const stop = every(() => { if (over) return; const t = left(), e = $('hut'), r = Math.max(0, Math.ceil(t)); if (e._r !== r) { e._r = r; e.textContent = clock(r); e.className = r <= 30 ? 'late' : ''; if (r < HUNT.seconds - 45) $('huend').hidden = false; if (r <= 5 && r && r !== tock) { tock = r; sfx.play('tick'); } } if (t <= 0) { end(); return; } if (hint < 0 && Date.now() - since > HUNT.help * 1000) help(); });
  return () => { stop(); over = true; removeEventListener('resize', fit); document.querySelectorAll('.fly').forEach((e) => e.remove()); };
}
