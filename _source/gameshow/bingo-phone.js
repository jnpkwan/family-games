// Petal on a phone in the shared room: this player's card, the numbers as they come, and the button to call it.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { COLS5, HUES, SHAPES, FREE, bloom, bunch, best, shapeSVG, turnShapes, cardFor, cardState, callText, step, lastDraw, winnersOf, prizes, colOf } from './bingo-rules.js';
import { flower, drift, PETALS, BUTTERFLY } from './quint-flowers.js';

const KEY = 'gameshow-quint';
export function makeCard(P) {
  const { G, big, fmt } = P, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let my = { tk: '', d: [], w: -1 }; // what's marked in this round, and the free square if that's the twist. Kept on the phone, so a reload doesn't lose it
  const load = (tk) => { if (my.tk === tk) return; my = { tk, d: [], w: -1 }; try { const o = JSON.parse(sessionStorage.getItem(KEY) || '{}'); if (o.tk === tk && o.me === P.me && Array.isArray(o.d)) my = { tk, d: o.d, w: o.w }; } catch { /* a fresh card */ } };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign({ me: P.me }, my))); } catch { /* until the page closes */ } };
  const called = () => { const v = P.mine(), st = P.st(); return !!v && v.tk === st.tk && !!v.text; };
  const inIt = () => { const st = P.st(); return (st.cards || []).includes(P.me) && !winnersOf(st).includes(P.me); };
  const up = () => { const st = P.st(); return !!st && ['drum', 'check'].includes(st.phase) && inIt(); };
  const label = () => { const st = P.st(); return !st || st.phase === 'done' || !(st.cards || []).includes(P.me) ? '' : inIt() ? 'My card' : 'My flowers'; }; // what the button that opens this page says
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const togo = () => best(P.st().r.k, (i) => my.d.includes(i));

  // The bouquet this phone won.
  const mine = (st) => { const c = cardState(st, P.me, my.w); return bunch(c.card, c.way); };
  function done(base) {
    const st = P.st(), r = Object.values(st.res || {}).find((x) => x.pid === P.me), crowd = Object.values(st.res || {}).length > 1; if (!r) return { key: `${base}|done`, html: big(flower(4), 'Next round!') };
    if (r.place) return { key: `${base}|done`, html: big(mine(st), `${P.NAMES.bingo}!`, `+${fmt(r.p)} points${crowd ? `. ${['First', 'Second', 'Third'][r.place - 1]} to call it` : ` in ${r.n} numbers`}`) };
    return { key: `${base}|done`, html: big(flower(r.need % 5), r.need ? `${r.need} to go` : 'You had it!', `${r.p ? `So close: +${fmt(r.p)} points` : 'Next round!'}`) };
  }
  function view(base) {
    const st = P.st(); if (st.phase === 'done') return done(base); load(st.tk);
    if (!(st.cards || []).includes(P.me)) return { key: `${base}|wait`, html: big(flower(1), 'You’re in for the next round', 'This one had already started.') };
    if (!inIt()) { const i = st.wins.findIndex((g) => g.p.some((x) => x.pid === P.me)), left = prizes(st, G.bingo) - st.wins.length; return { key: `${base}|won${left}`, html: big(mine(st), `${P.NAMES.bingo}!`, `${['First', 'Second', 'Third'][i]} to call it. ${left > 0 ? `${left} more prize${left > 1 ? 's' : ''} to go.` : ''}`) }; }
    const S = SHAPES[st.r.k], card = cardFor(st.r.seed, P.me);
    return {
      key: `${base}|card${st.tk}`,
      html: `<div class="qc" id="qc"><div class="qtop${P.alone() ? ' own' : ''}"><div class="qnow" id="qnow"></div><div class="qside"><p id="qsay"></p><div class="qlast" id="qlast"></div></div><div class="qshape">${shapeSVG(st.r.k)}<span>${S.name}</span></div></div><div class="qbox" id="qbox"><div class="qcard" id="qcard">${COLS5.map((l, k) => `<b style="--c:${HUES[k]}" data-k="${k}">${l}</b>`).join('')}${card.map((n, i) => `<button type="button" data-i="${i}" style="--c:${HUES[i % 5]};--r:${i * 23}deg"${n ? '' : ' class="free" aria-label="Free square"'}>${n ? flower(i % 5, n) : BUTTERFLY}</button>`).join('')}</div></div><button type="button" class="go qcall" id="qcall" disabled></button>${drift(7, true)}</div>`,
      bind: () => bind(card), live: () => live(card)
    };
  }
  turnShapes();
  let seen = '';
  function bind(card) {
    seen = ''; const box = $('qbox'), g = $('qcard'), fit = () => { const w = box.clientWidth, h = box.clientHeight; g.style.setProperty('--z', `${Math.floor(Math.min((w - 8) / 5, (h - 8) / 5.55))}px`); };
    fit(); new ResizeObserver(fit).observe(box);
    g.onpointerdown = (e) => {
      const b = e.target.closest('button'), st = P.st(); if (!b || !up()) return; e.preventDefault(); const i = +b.dataset.i, n = card[i]; if (!n) return;
      if (my.d.includes(i)) { if (i === my.w) { my.w = -1; my.d = my.d.filter((x) => x !== i); save(); live(card); } return; } // the free one can still move
      const ok = st.balls.includes(n), free = !ok && st.tw === 'wild' && my.w < 0;
      if (!ok && !free) { buzz([40, 30, 40]); P.tone([196]); if (!calm) b.animate([0, -7, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320); return; }
      if (free) my.w = i; my.d = my.d.concat(i); save(); buzz(18); P.tone(free ? [784, 1175] : [392 + colOf(n) * 66]); live(card); open(b);
      if (!togo().need) { buzz([60, 50, 60, 50, 120]); P.tone([523, 659, 784, 1047]); }
    };
    $('qcall').onclick = () => { const st = P.st(); if (!up() || togo().need) return; buzz([40, 40, 200]); P.tone([784, 988, 1175, 1568]); P.send({ tk: st.tk, t: P.now(), text: callText(my.w) }); };
  }
  function live(card) {
    const st = P.st(), L = lastDraw(st), box = $('qnow'); if (!box) return;
    // If the number they marked for free gets called after all, they have their free one back.
    if (my.w >= 0 && st.balls.includes(card[my.w])) { my.w = -1; save(); }
    const sig = `${st.balls.length}`; if (seen !== sig) {
      const fresh = seen !== '' && L.length; seen = sig; box.className = `qnow n${L.length}`; box.innerHTML = L.length ? L.map((n) => bloom(n, 'lf')).join('') : flower(3, '', 'lf');
      const old = st.balls.slice(st.open, st.balls.length - L.length).slice(-3).reverse(); $('qlast').innerHTML = old.map((n) => bloom(n)).join('');
      if (!calm && fresh) {
        const h = box.offsetHeight; [...box.children].forEach((e, i) => e.animate([{ transform: `translate(${h * 2.1}px,${-h * .5}px) rotate(300deg) scale(.2)`, easing: 'cubic-bezier(.3,.3,.5,1)' }, { transform: `translate(${h * .5}px,${-h * .3}px) rotate(80deg) scale(.6)`, offset: .45, easing: 'cubic-bezier(.5,0,.4,1)' }, { transform: 'rotate(-8deg) scale(1.12)', offset: .8, easing: 'ease-out' }, { transform: 'none' }], { duration: 1050, delay: i * 420, fill: 'backwards' }));
        [...$('qlast').children].forEach((e, i) => e.animate([{ transform: `translateX(-${i ? 100 : 60}%) rotate(-90deg)`, opacity: i ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' }));
        L.forEach((n, i) => { const h = document.querySelector(`#qcard [data-k="${colOf(n)}"]`); h.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.25)' }, { transform: 'none' }], { duration: 520, delay: 850 + i * 420, easing: 'ease-in-out' }); });
      } else if (!L.length && !calm) shower(st);
      if (fresh) { buzz(12); P.near('bloom'); }
    }
    box.style.setProperty('--wait', `${st.limit}ms`); const run = `${st.t0}|${st.limit}|${st.phase}`; if (box._r !== run) { box._r = run; box.classList.remove('run'); box.style.setProperty('--gone', `${Math.min(0, st.t0 - P.now())}ms`); if (st.phase === 'drum' && st.limit) { void box.offsetWidth; box.classList.add('run'); } }
    // A number that's been up for two draws lights up on the card, so nobody loses because they looked away. The ones that dropped at the start light up at once.
    const old = new Set(st.balls.slice(0, Math.max(st.open, st.balls.length - 2 * step(st)))), t = togo(), near = t.need === 1 && !calm;
    document.querySelectorAll('#qcard button').forEach((b, i) => { const on = i === FREE || my.d.includes(i), cls = `${i === FREE ? 'free ' : ''}${on ? 'in ' : ''}${i === my.w ? 'wild ' : ''}${!on && old.has(card[i]) ? 'miss ' : ''}${!t.need && t.way.includes(i) ? 'made' : near && !on && t.way.includes(i) ? 'near' : ''}`.trim(); if (b.className.replace(' bloom', '') !== cls) b.className = cls; });
    const say = st.hold ? 'Paused' : st.phase === 'check' ? `<b>${P.nameOf(st.by)}</b> calls it! Have it too? Tap now` : st.phase === 'won' ? `<b>${st.wins[st.wins.length - 1].p.map((x) => P.nameOf(x.pid)).join(' & ')}</b> got it. Next number coming up` : !L.length ? `<b>${st.open} numbers to start.</b> Tap the ones on your card!` : st.balls.length >= 75 ? 'That was the last number' : st.tw === 'wild' && my.w < 0 ? '<b>Mark any one square for free</b>' : P.alone() ? '' : t.need ? '<b>Have it? Tap it!</b>' : '<b>Tap the big button!</b>'; const e = $('qsay'); if (e._h !== say) { e._h = say; e.innerHTML = say; } $('qlast').hidden = !!say && st.phase !== 'drum' || !L.length;
    const c = $('qcall'), sent = called() && P.now() - P.mine().t < 6000, label = sent ? 'Checking your card…' : t.need ? `${t.need} to go` : `${P.NAMES.bingo}!`; if (c.textContent !== label) c.textContent = label; c.disabled = sent || !!t.need || !up(); c.classList.toggle('hot', !c.disabled);
  }
  // A tap that's right: the flower opens, and a few loose petals fly off it.
  function open(b) {
    if (calm) return; b.classList.add('bloom'); setTimeout(() => b.classList.remove('bloom'), 700); const host = $('qc'), q = host.getBoundingClientRect(), r = b.getBoundingClientRect(), c = PETALS[b.dataset.i % 5];
    for (let i = 0; i < 7; i++) { const o = document.createElement('i'), a = i / 7 * 6.3 + Math.random(), d = r.width * (.8 + Math.random() * .7); o.className = 'qpet'; o.style.cssText = `left:${r.left - q.left + r.width / 2 - 7}px;top:${r.top - q.top + r.height / 2 - 5}px;background:${c}`; host.append(o); o.animate([{ transform: `rotate(${a}rad) scale(.4)` }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${a + 2}rad)`, offset: .5, opacity: 1, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 46}px) rotate(${a + 4}rad)`, opacity: 0 }], { duration: 850 + Math.random() * 250, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => o.remove(); }
  }
  // The first numbers all come down at once, over the card.
  function shower(st) { const host = $('qc'), w = host.clientWidth, h = host.clientHeight; if (P.now() - st.t0 > 3000) return; st.balls.slice(0, 16).forEach((n, i) => { const o = document.createElement('div'); o.className = 'qfall'; o.innerHTML = bloom(n); host.append(o); const x = Math.random() * (w - 58), r = Math.random() * 500 - 250; o.animate([{ transform: `translate(${x}px,-90px) rotate(0)` }, { transform: `translate(${x + 26}px,${h * .45}px) rotate(${r / 2}deg)`, offset: .5 }, { transform: `translate(${x - 14}px,${h + 60}px) rotate(${r}deg)` }], { duration: 1700 + Math.random() * 700, delay: i * 90, easing: 'cubic-bezier(.4,.2,.8,.8)', fill: 'both' }).onfinish = () => o.remove(); }); }
  return { up, label, view: (type, base) => view(base) };
}
