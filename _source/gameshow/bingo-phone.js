// Quint on a phone in the shared room: this player's card, the numbers as they come, and the button to call it.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { COLS5, HUES, SHAPES, FREE, ball, best, shapeSVG, turnShapes, cardFor, callText, step, lastDraw, winnersOf, prizes, colOf } from './bingo-rules.js';
import { makeDrum } from './bingo-drum.js';

const KEY = 'gameshow-quint';
export function makeCard(P) {
  const { G, big, fmt } = P, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let my = { tk: '', d: [], w: -1 }; // what's marked in this round, and the free square if that's the twist. Kept on the phone, so a reload doesn't lose it
  const load = (tk) => { if (my.tk === tk) return; my = { tk, d: [], w: -1 }; try { const o = JSON.parse(sessionStorage.getItem(KEY) || '{}'); if (o.tk === tk && o.me === P.me && Array.isArray(o.d)) my = { tk, d: o.d, w: o.w }; } catch { /* a fresh card */ } };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign({ me: P.me }, my))); } catch { /* until the page closes */ } };
  const called = () => { const v = P.mine(), st = P.st(); return !!v && v.tk === st.tk && !!v.text; };
  const inIt = () => { const st = P.st(); return (st.cards || []).includes(P.me) && !winnersOf(st).includes(P.me); };
  const up = () => { const st = P.st(); return !!st && ['drum', 'check'].includes(st.phase) && inIt(); };
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const togo = () => best(P.st().r.k, (i) => my.d.includes(i));

  function done(base) {
    const st = P.st(), r = Object.values(st.res || {}).find((x) => x.pid === P.me), crowd = Object.values(st.res || {}).length > 1; if (!r) return { key: `${base}|done`, html: big('🎱', 'Next round!') };
    if (r.place) return { key: `${base}|done`, html: big('🎉', `${P.NAMES.bingo}!`, `+${fmt(r.p)} points${crowd ? `. ${['First', 'Second', 'Third'][r.place - 1]} to call it` : ` in ${r.n} numbers`}`) };
    return { key: `${base}|done`, html: big('🎱', r.need ? `${r.need} to go` : 'You had it!', `${r.p ? `So close: +${fmt(r.p)} points` : 'Next round!'}`) };
  }
  function view(base) {
    const st = P.st(); if (st.phase === 'done') return done(base); load(st.tk);
    if (!(st.cards || []).includes(P.me)) return { key: `${base}|wait`, html: big('🎱', 'You’re in for the next round', 'This one had already started.') };
    if (!inIt()) { const i = st.wins.findIndex((g) => g.p.some((x) => x.pid === P.me)), left = prizes(st, G.bingo) - st.wins.length; return { key: `${base}|won${left}`, html: big('🎉', `${P.NAMES.bingo}!`, `${['First', 'Second', 'Third'][i]} to call it. ${left > 0 ? `${left} more prize${left > 1 ? 's' : ''} to go.` : ''}`) }; }
    const S = SHAPES[st.r.k], card = cardFor(st.r.seed, P.me);
    return {
      key: `${base}|card${st.tk}`,
      html: `<div class="qc" id="qc"><div class="qtop${P.alone() ? ' own' : ''}">${P.alone() ? '<canvas id="qdrum"></canvas>' : ''}<div class="qball" id="qball"></div><div class="qside"><p id="qsay"></p><div class="qlast" id="qlast"></div></div><div class="qshape">${shapeSVG(st.r.k)}<span>${S.name}</span></div></div><div class="qbox" id="qbox"><div class="qcard" id="qcard">${COLS5.map((l, k) => `<b style="--c:${HUES[k]}" data-k="${k}">${l}</b>`).join('')}${card.map((n, i) => `<button type="button" data-i="${i}" style="--c:${HUES[i % 5]};--t:${(i * 47) % 40 - 20}deg"${n ? '' : ' class="free" aria-label="Free square"'}>${n || '★'}</button>`).join('')}</div></div><button type="button" class="go qcall" id="qcall" disabled></button></div>`,
      bind: () => bind(card), live: () => live(card)
    };
  }
  turnShapes();
  let seen = '', drum = null; // with no big screen to look at, the drum turns on every phone
  function bind(card) {
    seen = ''; if (drum) drum.stop(); drum = $('qdrum') ? makeDrum($('qdrum'), HUES, calm) : null; const box = $('qbox'), g = $('qcard'), fit = () => { const w = box.clientWidth, h = box.clientHeight; g.style.setProperty('--z', `${Math.floor(Math.min((w - 8) / 5, (h - 8) / 5.55))}px`); };
    fit(); new ResizeObserver(fit).observe(box);
    g.onpointerdown = (e) => {
      const b = e.target.closest('button'), st = P.st(); if (!b || !up()) return; e.preventDefault(); const i = +b.dataset.i, n = card[i]; if (!n) return;
      if (my.d.includes(i)) { if (i === my.w) { my.w = -1; my.d = my.d.filter((x) => x !== i); save(); live(card); } return; } // the free one can still move
      const ok = st.balls.includes(n), free = !ok && st.tw === 'wild' && my.w < 0;
      if (!ok && !free) { buzz([40, 30, 40]); P.tone([196]); if (!calm) b.animate([0, -7, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320); return; }
      if (free) my.w = i; my.d = my.d.concat(i); save(); buzz(18); P.tone(free ? [784, 1175] : [392 + colOf(n) * 66]); live(card);
      if (!togo().need) { buzz([60, 50, 60, 50, 120]); P.tone([523, 659, 784, 1047]); }
    };
    $('qcall').onclick = () => { const st = P.st(); if (!up() || togo().need) return; buzz([40, 40, 200]); P.send({ tk: st.tk, t: P.now(), text: callText(my.w) }); };
  }
  function live(card) {
    const st = P.st(), L = lastDraw(st), box = $('qball'); if (!box) return;
    // If the number they marked for free gets called after all, they have their free one back.
    if (my.w >= 0 && st.balls.includes(card[my.w])) { my.w = -1; save(); }
    const sig = `${st.balls.length}`; if (seen !== sig) {
      const fresh = seen !== '' && L.length; seen = sig; box.className = `qball n${L.length}`; box.innerHTML = L.length ? L.map((n) => ball(n)).join('') : `<em><b>${st.open}</b></em>`;
      const old = st.balls.slice(st.open, st.balls.length - L.length).slice(-5).reverse(); $('qlast').innerHTML = old.map((n) => ball(n)).join('');
      if (!calm && fresh) {
        [...box.children].forEach((e, i) => e.animate([{ transform: 'translateX(-240%) rotate(-420deg) scale(.6)' }, { transform: 'translateX(9%) rotate(18deg) scale(1.1)', offset: .66, easing: 'ease-out' }, { transform: 'none' }], { duration: 820, delay: i * 420, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' }));
        [...$('qlast').children].forEach((e, i) => e.animate([{ transform: `translateX(-${i ? 100 : 60}%) rotate(-90deg)`, opacity: i ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' }));
        L.forEach((n, i) => { const h = document.querySelector(`#qcard [data-k="${colOf(n)}"]`); h.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.25)' }, { transform: 'none' }], { duration: 520, delay: 620 + i * 420, easing: 'ease-in-out' }); });
      } else if (!L.length && !calm) shower(st);
      if (drum) { drum.set(Array.from({ length: 75 }, (_, i) => i + 1).filter((n) => !st.balls.includes(n))); if (fresh) drum.pop(); }
      if (fresh) buzz(12);
    }
    if (drum) drum.rest(!!st.hold || st.phase !== 'drum');
    box.style.setProperty('--wait', `${st.limit}ms`); const run = `${st.t0}|${st.limit}|${st.phase}`; if (box._r !== run) { box._r = run; box.classList.remove('run'); box.style.setProperty('--gone', `${Math.min(0, st.t0 - P.now())}ms`); if (st.phase === 'drum' && st.limit) { void box.offsetWidth; box.classList.add('run'); } }
    // A number that's been up for two draws lights up on the card, so nobody loses because they looked away. The ones that dropped at the start light up at once.
    const old = new Set(st.balls.slice(0, Math.max(st.open, st.balls.length - 2 * step(st)))), t = togo(), near = t.need === 1 && !calm;
    document.querySelectorAll('#qcard button').forEach((b, i) => { const on = i === FREE || my.d.includes(i), cls = `${i === FREE ? 'free ' : ''}${on ? 'in ' : ''}${i === my.w ? 'wild ' : ''}${!on && old.has(card[i]) ? 'miss ' : ''}${!t.need && t.way.includes(i) ? 'made' : near && !on && t.way.includes(i) ? 'near' : ''}`.trim(); if (b.className !== cls) b.className = cls; });
    const say = st.hold ? 'The drum is resting' : st.phase === 'check' ? `<b>${P.nameOf(st.by)}</b> calls it! Have it too? Tap now` : st.phase === 'won' ? `<b>${st.wins[st.wins.length - 1].p.map((x) => P.nameOf(x.pid)).join(' & ')}</b> got it. Next number coming up` : !L.length ? `<b>${st.open} numbers to start.</b> Tap the ones on your card!` : st.balls.length >= 75 ? 'That was the last number' : st.tw === 'wild' && my.w < 0 ? '<b>Mark any one square for free</b>' : ''; const e = $('qsay'); if (e._h !== say) { e._h = say; e.innerHTML = say; } $('qlast').hidden = !!say && st.phase !== 'drum' || !L.length;
    const c = $('qcall'), sent = called() && P.now() - P.mine().t < 6000, label = sent ? 'Checking your card…' : t.need ? `${t.need} to go` : `${P.NAMES.bingo}!`; if (c.textContent !== label) c.textContent = label; c.disabled = sent || !!t.need || !up(); c.classList.toggle('hot', !c.disabled);
  }
  // The first numbers all come down at once, over the card.
  function shower(st) { const host = $('qc'), w = host.clientWidth, h = host.clientHeight; if (P.now() - st.t0 > 3000) return; st.balls.slice(0, 16).forEach((n, i) => { const o = document.createElement('div'); o.className = 'qfall'; o.innerHTML = ball(n); host.append(o); const x = Math.random() * (w - 52), r = Math.random() * 500 - 250; o.animate([{ transform: `translate(${x}px,-90px) rotate(0)` }, { transform: `translate(${x + r / 10}px,${h + 60}px) rotate(${r}deg)` }], { duration: 1100 + Math.random() * 500, delay: i * 70, easing: 'cubic-bezier(.4,.1,.8,.7)', fill: 'both' }).onfinish = () => o.remove(); }); }
  return { up, view: (type, base) => view(base) };
}
