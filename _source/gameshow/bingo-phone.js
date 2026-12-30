// Petal on a phone in the shared room: this player's card, the numbers as they come, and the button to call it.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout } from './pause.js';
import { COLS5, HUES, SHAPES, FREE, bloom, bunch, best, shapeSVG, turnShapes, cardsFor, cardState, calls, markText, marksIn, lastDraw, winnersOf, prizes, colOf, pickOf, pickText, picked, isCall, miniCard, timeLeft, midOf } from './bingo-rules.js';
import { flower, drift, PETALS, BUTTERFLY } from './quint-flowers.js';

const KEY = 'gameshow-quint';
export function makeCard(P) {
  const { G, big, fmt } = P, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let my = { tk: '', d: [], w: -1, k: '', out: 0 }; // what's marked in this round, the free square if that's the twist, and what was kept from which call ('4:17' = the fourth call, square 17). Kept on the phone, so a reload doesn't lose it
  const load = (tk) => { if (my.tk === tk) return; my = { tk, d: [], w: -1, k: '', out: 0 }; try { const o = JSON.parse(sessionStorage.getItem(KEY) || '{}'); if (o.tk === tk && o.me === P.me && Array.isArray(o.d)) my = { tk, d: o.d, w: o.w, k: o.k || '', out: o.out || 0 }; } catch { /* a fresh card */ }
    const v = P.mine(); if (!my.d.length && v && v.tk === tk && picked(v.text) < 0) Object.assign(my, marksIn(v.text)); }; // another tab, or the phone forgot: the room still knows
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.assign({ me: P.me }, my))); } catch { /* until the page closes */ } };
  const called = () => { const v = P.mine(), st = P.st(); return !!v && v.tk === st.tk && isCall(v.text); };
  // The card they've picked so far, while everybody's picking.
  let kept = { tk: '', c: -1 }; const choice = () => { const v = P.mine(), st = P.st(); return kept.tk === st.tk ? kept.c : v && v.tk === st.tk ? picked(v.text) : -1; };
  let hintTo = {}; // the clue they tapped, and until when the line under it says where to look
  const inIt = () => { const st = P.st(); return (st.cards || []).includes(P.me) && !winnersOf(st).includes(P.me); };
  const up = () => { const st = P.st(); return !!st && (st.phase === 'pick' || (['drum', 'check'].includes(st.phase) && inIt())); };
  const label = () => { const st = P.st(); return st && st.phase === 'pick' ? 'My cards' : !st || st.phase === 'done' || !(st.cards || []).includes(P.me) ? '' : inIt() ? 'My card' : 'My flowers'; }; // what the button that opens this page says
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const kept1 = (st) => { const [n, i] = my.k.split(':'); return n === `${calls(st)}` && calls(st) ? +i : -1; }; // the square kept from this call
  const late = (st) => !!st.a && !!st.limit && calls(st) > 0 && P.now() > st.t0 + st.limit - G.bingo.tellSeconds * 1000; // the answers are being told
  const tell = (kind) => P.send({ tk: P.st().tk, t: P.now(), text: markText(kind, my.d, my.w, my.out) });
  const spent = (st) => !!st.a && (P.now() < my.no || (my.out > 0 && my.out === calls(st))); // the one try for this clue is gone
  const togo = () => best(P.st().r.k, (i) => my.d.includes(i));

  // The bouquet this phone won.
  const mine = (st) => { const c = cardState(st, P.me, ((st.wins || []).flatMap((g) => g.p).find((x) => x.pid === P.me) || {}).m); return bunch(c.card, c.way, st); };
  function done(base) {
    const st = P.st(), r = Object.values(st.res || {}).find((x) => x.pid === P.me), crowd = Object.values(st.res || {}).length > 1; if (!r) return { key: `${base}|done`, html: big(flower(4), 'Next round!') };
    if (r.place) return { key: `${base}|done`, html: big(mine(st), `${P.NAMES.bingo}!`, `+${fmt(r.p)} points${crowd ? `. ${['First', 'Second', 'Third'][r.place - 1]} to call it` : ` in ${r.n} calls`}`) };
    return { key: `${base}|done`, html: big(flower(r.need % 5), r.need ? `${r.need} to go` : 'You had it!', `${r.p ? `So close: +${fmt(r.p)} points` : 'Next round!'}`) };
  }
  function view(base) {
    const st = P.st(); if (st.phase === 'done') return done(base); if (st.phase === 'pick') return picks(base); load(st.tk);
    if (!(st.cards || []).includes(P.me)) return { key: `${base}|wait`, html: big(flower(1), 'You’re in for the next round', 'This one had already started.') };
    if (!inIt()) { const i = st.wins.findIndex((g) => g.p.some((x) => x.pid === P.me)), left = prizes(st, G.bingo) - st.wins.length; return { key: `${base}|won${left}`, html: big(mine(st), `${P.NAMES.bingo}!`, `${['First', 'Second', 'Third'][i]} to call it. ${left > 0 ? `${left} more prize${left > 1 ? 's' : ''} to go.` : ''}`) }; }
    const S = SHAPES[st.r.k], card = cardsFor(st, P.me)[pickOf(st, P.me)];
    return {
      key: `${base}|card${st.tk}`,
      html: `<div class="qc${st.a ? ' wq' : ''}" id="qc"><div class="qtop${P.alone() ? ' own' : ''}"><div class="qnow" id="qnow"></div><div class="qside"><p id="qsay"></p></div><div class="qshape">${shapeSVG(st.r.k)}<span>${S.name}</span></div></div><div class="qbox" id="qbox"><div class="qcard" id="qcard">${COLS5.map((l, k) => `<b style="--c:${HUES[k]}" data-k="${k}">${l}</b>`).join('')}${card.map((n, i) => `<button type="button" data-i="${i}" style="--c:${HUES[i % 5]};--r:${i * 23}deg"${n ? '' : ' class="free" aria-label="Free square"'}>${n ? flower(i % 5, midOf(st, n)) : BUTTERFLY}</button>`).join('')}</div></div><button type="button" class="go qcall" id="qcall" disabled></button>${drift(7, true)}</div>`,
      bind: () => bind(card), live: () => live(card)
    };
  }
  // Three cards, with the first numbers already in flower. Which one is closest?
  function picks(base) {
    const st = P.st(), S = SHAPES[st.r.k];
    return {
      key: `${base}|pick${st.tk}`,
      html: `<div class="qc qpick"><div class="qtop3">${shapeSVG(st.r.k)}<div><h1>Pick a card</h1><p><b>${S.name}.</b> ${S.how}.</p></div><i class="tline" id="qline"></i></div><div class="qtrio" id="qtrio">${cardsFor(st, P.me).map((card, c) => `<button type="button" class="qmini" data-c="${c}" style="--i:${c}" aria-label="Card ${c + 1}">${miniCard(card, st.r.k, st.balls)}</button>`).join('')}</div><p class="qhint" id="qhint"></p>${drift(7, true)}</div>`,
      bind: bindPicks, live: livePicks
    };
  }
  // As big as they fit: next to each other, two above one, or one above the other if that's clearly bigger.
  function bindPicks() {
    const box = $('qtrio'), gap = 14, fit = () => {
      const w = box.clientWidth - 12, h = box.clientHeight - 12, [s, n] = [[Math.min((w - 2 * gap) / 3, h), 3], [Math.min((w - gap) / 2, (h - gap) / 2), 2], [Math.min(w, (h - 2 * gap) / 3), 1, .85]].sort((a, b) => b[0] * (b[2] || 1) - a[0] * (a[2] || 1))[0];
      box.style.setProperty('--s', `${Math.floor(s)}px`); box.style.setProperty('--n', n);
    };
    fit(); new ResizeObserver(fit).observe(box);
    box.onclick = (e) => {
      const b = e.target.closest('.qmini'), st = P.st(); if (!b || st.phase !== 'pick') return; const c = +b.dataset.c; if (c === choice()) return;
      kept = { tk: st.tk, c }; buzz(18); P.tone([523, 784]); P.send({ tk: st.tk, t: P.now(), text: pickText(c) }); livePicks();
      if (!calm) b.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.09) rotate(2deg)', offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
    };
  }
  function livePicks() {
    const st = P.st(), box = $('qtrio'); if (!box) return; const c = choice(); timeLeft($('qline'), st, P.now());
    box.classList.toggle('kept', c >= 0); [...box.children].forEach((b, i) => { b.classList.toggle('mine', i === c); b.setAttribute('aria-pressed', i === c); });
    const say = c >= 0 ? 'This one’s yours. You can still change it.' : st.a ? 'Flowers are answers you get for free. Which card is closest?' : 'Flowers are numbers already called. Which card is closest?'; if ($('qhint').textContent !== say) $('qhint').textContent = say;
  }
  turnShapes();
  let seen = '', hint = 0;
  function bind(card) {
    seen = ''; const box = $('qbox'), g = $('qcard'), fit = () => { const w = box.clientWidth, h = box.clientHeight; const z = Math.floor(Math.min((w - 10) / 5, (h - 10) / 5.5)); g.style.setProperty('--z', `${z}px`); g.style.setProperty('--x', `${P.st().a ? Math.floor(Math.min((w - 10) / 5, z * 1.6)) : z}px`); /* words get squares that are wider than they're high, where there's room */ };
    fit(); new ResizeObserver(fit).observe(box);
    g.onpointerdown = (e) => {
      const b = e.target.closest('button'), st = P.st(); if (!b || !up()) return; e.preventDefault(); const i = +b.dataset.i, n = card[i]; if (!n) return;
      const now = lastDraw(st), one = kept1(st), first = st.balls.slice(0, st.open).includes(n), ok = first || (now.includes(n) && !late(st) && !spent(st)), drop = (x) => { my.d = my.d.filter((q) => q !== x); };
      if (my.d.includes(i)) { if (i === my.w) { my.w = -1; drop(i); if (st.a && !st.try && now.length) my.out = calls(st); /* or the free one would be a way to try them all */ } else if (i === one && !st.a) { my.k = ''; drop(i); } else return; save(); tell('M'); live(card); return; } // the free one can still move, and so can the one from this call
      const free = !ok && st.tw === 'wild' && my.w < 0;
      if (st.a && !ok && !free) { if (spent(st) || !now.length || late(st) || one >= 0) return; if (st.try) my.no = P.now() + 2000; else { my.out = calls(st); save(); tell('M'); } live(card); setTimeout(() => { if ($('qcard') === g) live(card); }, 2050); } // one try for every clue, or somebody could just tap down the column. While they practice it's only two seconds
      if (!ok && !free) { buzz([40, 30, 40]); P.tone([196]); if (!calm) b.animate([0, -7, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320); return; }
      if (free) my.w = i; else if (!first) { if (one >= 0) drop(one); my.k = `${calls(st)}:${i}`; } // only one from every call: the other one closes again
      my.d = my.d.concat(i); save(); tell('M'); buzz(18); P.tone(free ? [784, 1175] : [392 + colOf(n) * 66]); live(card); open(b);
      if (!togo().need) { buzz([60, 50, 60, 50, 120]); P.tone([523, 659, 784, 1047]); }
    };
    // The clue and the flowers on top aren't buttons, but people try. They point to where it goes: down their column.
    $('qnow').onclick = (e) => { const st = P.st(), k = [...$('qnow').children].findIndex((x) => x.contains(e.target)), n = lastDraw(st)[k]; if (!n) return; hintTo = { n, until: P.now() + 2600 }; buzz(12); live(card); setTimeout(() => { if ($('qcard') === g) live(card); }, 2650);
      if (!calm) [document.querySelector(`#qcard [data-k="${colOf(n)}"]`), ...[...g.querySelectorAll('button')].filter((b) => b.dataset.i % 5 === colOf(n))].forEach((b, i) => b.animate([{ transform: 'none' }, { transform: 'translateY(-7%) scale(1.09)' }, { transform: 'none' }], { duration: 460, delay: i * 80, easing: 'ease-in-out' })); };
    $('qcall').onclick = () => { if (!up() || togo().need) return; buzz([40, 40, 200]); P.tone([784, 988, 1175, 1568]); tell('Q'); };
  }
  function live(card) {
    const st = P.st(), L = lastDraw(st), box = $('qnow'); if (!box) return;
    const sig = `${st.balls.length}`; if (seen !== sig) {
      const fresh = seen !== '' && L.length; seen = sig; clearTimeout(hint); if (L.length) hint = setTimeout(() => { if ($('qnow') === box) live(card); }, Math.max(0, st.t0 + st.limit * (st.a ? 1 : .5) - (st.a ? G.bingo.tellSeconds * 1000 : 0) - P.now()) + 60); box.className = `qnow n${L.length}`; document.querySelector('.qtop').classList.toggle('three', !st.a && !!L.length); box.innerHTML = !L.length ? flower(3, '', 'lf') : st.a ? L.map((n, i) => `<div class="qq">${flower(colOf(n), COLS5[colOf(n)], 'lf')}<p style="--l:${st.q[i][1].length}"><small>${P.esc(st.q[i][0])}</small>${P.esc(st.q[i][1])}</p></div>`).join('') : L.map((n) => bloom(n, 'lf')).join(''); if (st.a) $('qc').classList.toggle('asks', !!L.length);
      if (!calm && fresh) {
        const h = box.offsetHeight; if (st.a) [...box.children].forEach((e, i) => e.animate([{ transform: `translateX(${30 + i * 20}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: i * 200, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); else [...box.children].forEach((e, i) => e.animate([{ transform: `translate(${h * 2.1}px,${-h * .5}px) rotate(300deg) scale(.2)`, easing: 'cubic-bezier(.3,.3,.5,1)' }, { transform: `translate(${h * .5}px,${-h * .3}px) rotate(80deg) scale(.6)`, offset: .45, easing: 'cubic-bezier(.5,0,.4,1)' }, { transform: 'rotate(-8deg) scale(1.12)', offset: .8, easing: 'ease-out' }, { transform: 'none' }], { duration: 1050, delay: i * 420, fill: 'backwards' }));
        L.forEach((n, i) => { const h = document.querySelector(`#qcard [data-k="${colOf(n)}"]`); h.animate([{ transform: 'none' }, { transform: 'translateY(-14%) scale(1.25)' }, { transform: 'none' }], { duration: 520, delay: 850 + i * 420, easing: 'ease-in-out' }); });
      } else if (!L.length && !calm) shower(st);
      if (fresh) { buzz(12); P.near('bloom'); }
    }
    timeLeft(box, st.phase === 'drum' ? st : { limit: 0 }, P.now());
    // Halfway through a call the ones that are on the card light up, so nobody loses because they looked away. Not with a pack: there you have to know. The ones from the start light up at once.
    const one = kept1(st), first = st.balls.slice(0, st.open), half = !st.a && L.length && st.phase === 'drum' && one < 0 && P.now() > st.t0 + st.limit * .5, lit = new Set(half ? first.concat(L) : first), t = togo(), near = t.need === 1 && !calm, none = (half || (st.a && L.length)) && !L.some((n) => card.includes(n)), to = hintTo.n && L.includes(hintTo.n) && P.now() < hintTo.until ? COLS5[colOf(hintTo.n)] : '', over = late(st), todo = first.some((n) => card.includes(n) && !my.d.includes(card.indexOf(n))), wrong = spent(st);
    document.querySelectorAll('#qcard button').forEach((b, i) => { const on = i === FREE || my.d.includes(i), cls = `${i === FREE ? 'free ' : ''}${on ? 'in ' : ''}${i === my.w ? 'wild ' : ''}${i === one ? 'new ' : ''}${!on && lit.has(card[i]) ? 'miss ' : ''}${!t.need && t.way.includes(i) ? 'made' : near && !on && t.way.includes(i) ? 'near' : ''}`.trim(); if (b.className.replace(' bloom', '') !== cls) b.className = cls; });
    [...box.children].forEach((e, i) => e.classList.toggle('gone', one >= 0 && card[one] !== L[i])); // what they didn't keep fades
    const say = st.phase === 'check' ? `<b>${P.nameOf(st.by)}</b> calls it! Have it too? Tap now` : st.phase === 'won' ? `<b>${st.wins[st.wins.length - 1].p.map((x) => P.nameOf(x.pid)).join(' & ')}</b> got it. ${st.a ? 'Next clue' : 'Three more'} coming up` : !L.length ? (todo ? '<b>Tap the ones that light up.</b>' : `<b>Get ready.</b> ${st.a ? 'The first clue is' : 'Three flowers are'} coming`) : !t.need ? '<b>Tap the big button!</b>' : todo ? '<b>Tap the ones that light up.</b>' : wrong ? `<b>Not that one!</b> ${st.try ? 'In the game you get one try' : 'One try for every clue'}` : one >= 0 ? (st.a ? '<b>That’s right!</b> The next clue is coming' : '<b>That’s yours.</b> Tap to swap') : st.a && none ? '<b>Not on your card this time.</b>' : over ? 'Too late for this one' : to ? `Look under the <b>${to}</b> on your card` : st.a && st.tw === 'wild' && my.w < 0 ? '<b>Find the answer.</b> Or mark any one for free' : st.tw === 'wild' && my.w < 0 ? '<b>Keep one.</b> And mark any one square for free' : none ? 'None of these are yours' : st.a ? '<b>Find the answer on your card</b>' : '<b>Keep one.</b> Which do you need?'; const e = $('qsay'); if (e._h !== say) { e._h = say; e.innerHTML = say; } $('qcard').classList.toggle('no', wrong);
    const c = $('qcall'), sent = called() && P.now() - P.mine().t < 6000, label = sent ? 'Checking your card…' : t.need ? `${t.need} to go` : `${P.NAMES.bingo}!`; if (c.textContent !== label) c.textContent = label; c.disabled = sent || !!t.need || !up(); c.classList.toggle('hot', !c.disabled);
  }
  // A tap that's right: the flower opens, and a few loose petals fly off it.
  function open(b) {
    if (calm) return; b.classList.add('bloom'); setTimeout(() => b.classList.remove('bloom'), 700); const host = $('qc'), q = host.getBoundingClientRect(), r = b.getBoundingClientRect(), c = PETALS[b.dataset.i % 5];
    for (let i = 0; i < 7; i++) { const o = document.createElement('i'), a = i / 7 * 6.3 + Math.random(), d = r.width * (.8 + Math.random() * .7); o.className = 'qpet'; o.style.cssText = `left:${r.left - q.left + r.width / 2 - 7}px;top:${r.top - q.top + r.height / 2 - 5}px;background:${c}`; host.append(o); o.animate([{ transform: `rotate(${a}rad) scale(.4)` }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${a + 2}rad)`, offset: .5, opacity: 1, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 46}px) rotate(${a + 4}rad)`, opacity: 0 }], { duration: 850 + Math.random() * 250, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => o.remove(); }
  }
  // The first numbers all come down at once, over the card.
  function shower(st) { const host = $('qc'), w = host.clientWidth, h = host.clientHeight; if (P.now() - st.t0 > 3000) return; st.balls.slice(0, 16).forEach((n, i) => { const o = document.createElement('div'); o.className = 'qfall'; o.innerHTML = st.a ? flower(colOf(n)) : bloom(n); host.append(o); const x = Math.random() * (w - 58), r = Math.random() * 500 - 250; o.animate([{ transform: `translate(${x}px,-90px) rotate(0)` }, { transform: `translate(${x + 26}px,${h * .45}px) rotate(${r / 2}deg)`, offset: .5 }, { transform: `translate(${x - 14}px,${h + 60}px) rotate(${r}deg)` }], { duration: 1700 + Math.random() * 700, delay: i * 90, easing: 'cubic-bezier(.4,.2,.8,.8)', fill: 'both' }).onfinish = () => o.remove(); }); }
  return { up, label, view: (type, base) => view(base) };
}
