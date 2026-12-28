// The ending, in motion. First the suspense: a light hops between the three generations, slower and slower, and stops on the winner. Then their color
// takes over the screen, the words land one by one, and every selfie of the team shoots up like a rocket and bursts at its place. After that it never
// stands still: the rays turn, the faces float, a wave runs through the team, and confetti keeps falling. Phones set to "reduce motion" get the finished poster.
import { calm, countUp, jump, rain, cannon, shell, spray, later, slow } from './fx.js';
import { sfx } from './sound.js';
export const showy = !calm && !!Element.prototype.animate;
const UP = 'cubic-bezier(.16,.9,.3,1)', POP = 'cubic-bezier(.3,1.5,.45,1)', mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, near = ([, y]) => y > -40 && y < innerHeight + 40;

// The light. `wins`: which of them win (more than one in a tie). done() is called when it's time for the poster.
export function hop(app, wins, done) {
  const L = [...app.querySelectorAll('.hop')], N = 17, last = L.indexOf(wins[0]); let over = false, t = 700;
  const light = (on) => L.forEach((e) => e.classList.toggle('on', on.includes(e))), end = () => { if (over) return; over = true; app.onclick = null; done(); };
  for (let i = 0; i < N; i++) { later(() => { light([L[(((last - (N - 1 - i)) % 3) + 3) % 3]]); sfx.play('tick'); sfx.buzz(8); }, t); t += 85 + (i / N) ** 2.4 * 520; }
  later(() => { light(wins); L.forEach((e) => { if (!wins.includes(e)) e.classList.add('lost'); }); sfx.play('hit'); sfx.buzz(120); wins.forEach((e) => { jump(e, 1.35); shell(...mid(e), 110); }); }, t + 120);
  later(end, t + 1150); later(() => { app.onclick = end; }, 500); // a tap skips it
}

// One selfie, from the bottom of the screen to its place on the poster.
function fly(li, k, home) {
  const d = li.firstElementChild, rays = li.querySelector('.rays'), at = home || mid(li), side = k % 2 ? 1 : -1; if (!near(at)) { li.classList.add('lit'); return; }
  const dx = innerWidth / 2 - at[0] + side * innerWidth * .18, dy = innerHeight - at[1] + 90, MS = 780;
  d.animate([{ transform: `translate(${dx}px,${dy}px) scale(.4) rotate(${side * -50}deg)`, opacity: 1 }, { transform: `translate(${dx * .08}px,-22px) scale(1.18) rotate(${side * 6}deg)`, opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: MS, easing: UP });
  li.classList.add('up'); sfx.play('touch');
  const t0 = performance.now(); let was = 0; const trail = (t) => { if (t - t0 > MS * .6 || !li.isConnected) return; requestAnimationFrame(trail); if (t - was < 32) return; was = t; const [x, y] = mid(d); spray(Array.from({ length: slow() ? 1 : 4 }, () => ({ x: x + (Math.random() - .5) * 14, y: y + 14, u: (Math.random() - .5) * 60, v: 60 + Math.random() * 140, l: .3 + Math.random() * .5, g: 120, k: 1.2, s: 1.8 + Math.random() * 1.6, c: ['#FFFFFF', '#FFF3CF', '#F0D68A'][Math.floor(Math.random() * 3)] }))); }; requestAnimationFrame(trail);
  later(() => { li.classList.add('lit'); rays.animate([{ transform: 'scale(.4) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1.22) rotate(6deg)', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: UP }); shell(...mid(li), slow() ? 18 : 40); sfx.play('pop', k + 1); sfx.buzz(15); }, MS * .72);
}
const cheer = (li) => { const s = li.querySelector('span'); s.animate([{ transform: 'none' }, { transform: 'translateY(6%) scale(1.06,.9)', offset: .18 }, { transform: 'translateY(-34%) scale(.98,1.06)', offset: .48, easing: 'ease-in' }, { transform: 'scale(1.08,.92)', offset: .8 }, { transform: 'none' }], { duration: 720, easing: 'ease-out' }); };
// When something further down comes into view, it makes its own entrance.
const seen = (e, go) => { if (!e) return; if (!window.IntersectionObserver) { go(); return; } const o = new IntersectionObserver((L) => { if (L.some((x) => x.isIntersecting)) { o.disconnect(); go(); } }, { threshold: .35 }); o.observe(e); };

// What never stops: a wave through the words and the team, a burst now and then, and confetti. Tapping a selfie sets it off.
export function goOn(app) {
  if (!showy) return; const W = [...app.querySelectorAll('h1 .w')], F = [...app.querySelectorAll('.wall li')], here = (f) => () => { if (F[0] && F[0].isConnected && !document.hidden) f(); }; app.classList.add('alive'); rain();
  const wave = () => { W.forEach((w, i) => later(here(() => jump(w, 1.12)), i * 90)); F.forEach((li, k) => { if (near(mid(li))) later(here(() => cheer(li)), 260 + k * Math.min(90, 1400 / F.length)); }); }; wave(); later(here(wave), 5200, true); later(here(() => { const V = F.filter((li) => near(mid(li))); if (!V.length) return; shell(...mid(V[Math.floor(Math.random() * V.length)]), slow() ? 16 : 44); }), 1500, true);
  F.forEach((li) => { li.onclick = () => { cheer(li); li.querySelector('.rays').animate([{ transform: 'none' }, { transform: 'scale(1.35) rotate(60deg)' }, { transform: 'rotate(120deg)' }], { duration: 900, easing: UP }); shell(...mid(li), 90); sfx.play('pop', 5); }; });
}
// landed() is called on the last word: that's when the music starts.
export function celebrate(app, score, landed) {
  const W = [...app.querySelectorAll('h1 .w')], F = [...app.querySelectorAll('.wall li')], pts = app.querySelector('.pts'), pt = pts.querySelector('b'), here = (f) => () => { if (pts.isConnected) f(); };
  if (!showy) { landed(); countUp(pt, score); sfx.play('cheer'); return; }
  app.classList.add('showy'); pt.textContent = '0'; let t = 480;
  // The words
  W.forEach((w, i) => { const lastOne = i === W.length - 1; if (lastOne) t += 160; later(here(() => { w.classList.add('up'); w.animate([{ transform: 'scale(3.2) rotate(-6deg)', opacity: 0 }, { transform: 'scale(.9) rotate(1deg)', opacity: 1, offset: .62 }, { transform: 'none', opacity: 1 }], { duration: lastOne ? 460 : 340, easing: 'cubic-bezier(.4,0,.5,1)' }); later(here(() => { sfx.play(lastOne ? 'hit' : 'tick'); sfx.buzz(lastOne ? 90 : 25); app.animate([[0, 0], [-5, 4], [5, -3], [-3, -3], [2, 2], [0, 0]].map(([x, y]) => ({ transform: `translate(${x * (lastOne ? 1.6 : .6)}px,${y * (lastOne ? 1.6 : .6)}px)` })), { duration: lastOne ? 380 : 200 }); if (lastOne) { cannon(); landed(); sfx.play('boom'); sfx.play('cheer'); } }), 220); }), t); t += 230; });
  // The score, and then the team, one after the other
  t += 260; later(here(() => { pts.classList.add('up'); pts.animate([{ transform: 'translateY(1.4rem) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: POP }); countUp(pt, score, 1100); later(here(() => jump(pt, 1.22)), 1080); }), t);
  t += 520; const gap = Math.max(70, Math.min(260, 3000 / F.length)); F.forEach((li, k) => later(here(() => fly(li, k)), t + k * gap)); t += F.length * gap + 900;
  // The ribbons are pinned on, one by one
  const B = [...app.querySelectorAll('.wall .rib')], each = Math.min(420, 1800 / (B.length || 1)); B.forEach((r, i) => later(here(() => { r.classList.add('up'); r.animate([{ transform: 'translateY(-60%) scale(2.6) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.85) rotate(6deg)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.4,0,.5,1)' }); later(here(() => { if (near(mid(r))) shell(...mid(r), 26, r.classList.contains('gold') ? '#F6CF4E' : '#D8574B'); sfx.play('bells'); }), 260); }), t + i * each)); if (B.length) t += B.length * each + 500;
  later(here(() => goOn(app)), t);
  // The three best players, third place first
  const H = [...app.querySelectorAll('.top3 li')], back = [...H].sort((a, b) => b.className.localeCompare(a.className)); seen(H[0] && H[0].parentNode, () => back.forEach((li, i) => later(here(() => {
    const first = li.classList.contains('m1'), pic = li.querySelector('.pic'), hat = li.querySelector('.crown'), n = li.querySelector('strong'); li.classList.add('up'); countUp(n, +n.textContent.replace(/\D/g, ''), 900); sfx.play(first ? 'best' : 'pop', i); sfx.buzz(first ? 80 : 20);
    pic.animate([{ transform: 'translateY(70%) scale(.2) rotate(-160deg)', opacity: 0 }, { transform: 'scale(1.16) rotate(8deg)', opacity: 1, offset: .65 }, { transform: 'none', opacity: 1 }], { duration: first ? 820 : 640, easing: UP }); [...li.children].slice(1).forEach((e, k) => e.animate([{ transform: 'translateY(1rem)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 160 + k * 70, easing: UP, fill: 'backwards' }));
    later(here(() => shell(...mid(pic), first ? 110 : 46, ['#F6CF4E', '#E4EAED', '#D99A6C'][+li.className[1] - 1])), 420); if (hat) hat.animate([{ transform: 'translateY(-14rem) rotate(-50deg)', opacity: 0 }, { transform: 'translateY(0) rotate(0) scale(1.25,.75)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 520, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'backwards' });
  }), 100 + i * Math.min(520, 2600 / H.length)))); H.forEach((li) => { li.onclick = () => { jump(li.querySelector('.pic'), 1.25); shell(...mid(li.querySelector('.pic')), 90); sfx.play('pop', 5); }; });
  // The podium comes up, third place first, and the champions slide in
  const P = [...app.querySelectorAll('.podium li')], C = [...app.querySelectorAll('.best li')];
  seen(P[0] && P[0].parentNode, () => [...P].sort((a, b) => a.offsetHeight - b.offsetHeight).forEach((li, i, all) => later(here(() => { li.classList.add('up'); li.firstElementChild.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(-5%)', offset: .7 }, { transform: 'none' }], { duration: 800, easing: UP }); const b = li.querySelector('b'); if (/\d/.test(b.textContent)) countUp(b, +b.textContent.replace(/\D/g, ''), 800); sfx.play(i === all.length - 1 ? 'hit' : 'tick'); if (i === all.length - 1) later(here(() => { const [x, y] = mid(li); shell(x, y - 60, 90); shell(x - 70, y - 90, 50); shell(x + 70, y - 90, 50); }), 420); }), 120 + i * 420)));
  C.forEach((li, i) => seen(li, () => later(here(() => { li.classList.add('up'); li.animate([{ transform: `translateX(${i % 2 ? 60 : -60}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: UP }); li.querySelector('.face').animate([{ transform: 'rotate(-200deg) scale(.3)' }, { transform: 'none' }], { duration: 820, easing: POP }); const b = li.querySelector('strong'); countUp(b, +b.textContent.replace(/\D/g, ''), 900); sfx.play('touch'); }), 90 * i)));
}
