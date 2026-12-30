// The end of Easel on the big screen: a gallery. Every drawing hangs on one wall and draws itself again and again, the players walk past underneath, and everybody votes for the funniest.
// The votes jump up onto the pictures one by one, and the winner comes off the wall. With two players it's the wall without the vote. It's an honor, not points.
import { setTimeout, clearTimeout, setInterval } from './pause.js';
import { WALL, hung, inOrder, countGap, countMs, inkAt, inkText, linesOf, isWide, across, WIDE, COLORS, SIDE, RUBBER } from './doodle-rules.js';
import { makeReplay } from './doodle-replay.js';
import { PENCIL_MAN } from './common.js';

const OPEN = 600, SCENE = 4800; // with several artists: milliseconds until the first round is up, and how long each one stays
const HANG = 850, gapOf = (n) => Math.min(HANG, 7000 / n); // milliseconds between two pictures going up. A wall full of them goes faster
const ROSE = `<svg class="wrose" viewBox="0 0 100 140" aria-hidden="true"><path d="M30 78L16 134L36 122L48 138L54 84ZM70 78L84 134L64 122L52 138L46 84Z" fill="#C01E62"/><path d="M50 84L48 138L36 122L30 78Z" fill="#8E1048" opacity=".45"/><path d="${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, b = (i + .5) / 16 * 6.283, c = (i + 1) / 16 * 6.283, p = (t, r) => `${(50 + Math.cos(t) * r).toFixed(1)} ${(50 + Math.sin(t) * r).toFixed(1)}`; return `${i ? '' : `M${p(a, 43)}`}Q${p(b, 54)} ${p(c, 43)}`; }).join('')}Z" fill="#FFC52E"/><circle cx="50" cy="50" r="33" fill="#fff"/><path d="M34 45Q39 37 44 45M56 45Q61 37 66 45" fill="none" stroke="#1D1D1F" stroke-width="4" stroke-linecap="round"/><path d="M32 53H68Q66 73 50 73T32 53Z" fill="#1D1D1F"/><path d="M41 69Q50 60 59 69Q55 73 50 73T41 69Z" fill="#F2557A"/></svg>`;

export function makeWall(H, paint) {
  const { G, esc } = H, D = G.doodle, $ = (id) => document.getElementById(id);
  const ink = (d) => inkText(H.ans()[inkAt(d.k)], d.tk), art = () => { const L = Object.values(H.st().L || {}); return hung((H.meta() || {}).log).filter((d) => L.includes(d.k)); };
  const names = (L) => L.map((p) => H.nameOf(p)).join(', ').replace(/, ([^,]*)$/, ' & $1');

  /* ---------- the referee ---------- */
  let allIn = 0;
  // false = nothing was drawn, so there's no gallery
  function start(base) {
    H.wipe(WALL); allIn = 0; const L = hung((H.meta() || {}).log).filter((d) => linesOf(ink(d)).length); if (!L.length) return false;
    H.put(Object.assign(base, { phase: 'hang', tk: H.tk(), L: L.map((d) => d.k), limit: many(L) ? OPEN + sets(L).length * SCENE : 1600 + L.length * gapOf(L.length) + 4200 }), true); return true;
  }
  // Nobody votes for their own drawing.
  const may = (p, L) => L.some((d) => !d.by.includes(p));
  function votes() { const st = H.st(), a = H.ans()[WALL] || {}, L = art(), V = {}; H.joined().forEach((p) => { const v = a[p], d = v && v.tk === st.tk && L.find((x) => x.k === v.text); if (d && !d.by.includes(p)) V[p] = d.k; }); return V; }
  function count() {
    const V = votes(), n = {}; Object.values(V).forEach((k) => { n[k] = (n[k] || 0) + 1; }); const most = Math.max(0, ...Object.values(n));
    H.put({ phase: 'done', t0: H.now(), limit: 0, votes: V, win: Object.keys(n).filter((k) => n[k] === most).sort(inOrder) });
  }
  // On to what comes next: the vote, or the winner.
  function step() {
    const st = H.st(); if (st.phase === 'vote') return count(); if (st.phase !== 'hang') return;
    H.put(art().length > 1 && H.joined().length > 2 ? { phase: 'vote', t0: H.now(), limit: D.voteSeconds * 1000 } : { phase: 'done', t0: H.now(), limit: 0 });
  }
  const voters = () => { const L = art(); return H.joined().filter((p) => may(p, L)); };
  function ref(now) {
    const st = H.st(); if (st.phase === 'hang') { if (now > st.t0 + st.limit) step(); return; } if (st.phase !== 'vote') return;
    const V = votes(), L = H.around(voters()); if (now > st.t0 + st.limit + 700) return count();
    if (L.length && L.every((p) => V[p])) { allIn = allIn || now; if (now > allIn + 1300) count(); } else allIn = 0; // a moment to change your mind
  }
  // Pretend players, in a rehearsal.
  const bot = (p, now, due) => { const st = H.st(); if (st.phase !== 'vote' || !due(`${st.tk}${p}`, 2500, 14000)) return null; const L = art().filter((d) => !d.by.includes(p)); return L.length ? { tk: st.tk, t: now, text: L[Math.floor(Math.random() ** 1.7 * L.length)].k } : null; };

  /* ---------- the wall ---------- */
  const by = (d) => { const l = d.by.filter((p) => H.joined().includes(p)); return l.length > 2 ? `${H.nameOf(l[0])} +${l.length - 1}` : l.length ? names(l) : '&nbsp;'; };
  // How many letters wide a word is under its picture: a long one goes on two lines.
  const wide = (w) => (w.length < 16 ? w.length : Math.max(Math.ceil(w.length / 2) + 2, ...w.split(' ').map((x) => x.length)));
  // Several people drew the same word. Then there are too many pictures for one wall: they'd be the size of a stamp. So the gallery shows one round at a time, as big as the wall allows (scene),
  // first all of them once, and again and again while everybody votes. In the end only what got votes hangs there. sets = the rounds, each with its pictures.
  const sets = (L) => L.reduce((R, d) => { const k = d.k.split('-')[1], r = R[R.length - 1]; if (r && r.k === k) r.L.push(d); else R.push({ k, L: [d] }); return R; }, []), many = (L) => sets(L).some((r) => r.L.length > 1);
  let was = '', shown = '', L = [], first = true;
  const broad = (d) => isWide(ink(d));
  const frame = (d, cls) => `<div class="wfr ${cls}"><div class="wpaper${broad(d) ? ' wide' : ''}"><canvas></canvas><div class="dpen"><svg viewBox="0 0 100 100"><g transform="scale(.3)">${PENCIL_MAN}</g></svg></div></div></div>`;
  // The picture draws itself, with the pencil on it. While it does, its light is on.
  function replay(e, d, o) {
    const pen = e.querySelector('.dpen'); return makeReplay(e.querySelector('canvas'), ink(d), Object.assign({ calm: H.calm, pen: (l, x, y) => { e.classList.toggle('on', !!l); pen.classList.toggle('on', !!l); if (!l) return; pen.style.setProperty('--ink', COLORS[l.c]); pen.classList.toggle('rub', l.c === RUBBER); pen.style.transform = `translate(${across(x, broad(d)) * 100}%,${y / SIDE * 100}%)`; } }, o));
  }
  // One picture on its string. word = it says what it is, or the word stands above all of them.
  const art1 = (d, i, word) => `<figure class="wart" data-k="${d.k}" style="--i:${i};--r:${[-1.2, .8, -.5, 1.3, -.9, .6, 1.1, -.7][i % 8]}deg;--n:${wide(d.word)};--s:${broad(d) ? WIDE : 1}"><svg class="wstr" viewBox="0 0 100 22" aria-hidden="true"><path d="M14 22L50 4L86 22"/><circle cx="50" cy="4" r="3"/></svg>${frame(d, `f${i % 6}`)}<div class="wgot"></div><figcaption>${word ? `<b>${esc(d.word)}</b>` : ''}<span>${by(d)}</span></figcaption></figure>`;
  // As big as they can be: try every number in a row. A wide drawing takes more room, so every one gets its share of its own row.
  function fit(box, L) {
    const W = box.clientWidth, T = box.clientHeight, n = L.length, S = L.map((d) => (broad(d) ? WIDE : 1) + .16), cap = box.querySelector('figcaption').offsetHeight, u = cap / 6; if (!W || !T) return; let best = [0, 1];
    const rows = (c) => S.reduce((R, x, i) => { if (i % c) R[R.length - 1].push(x); else R.push([x]); return R; }, []), sum = (r) => r.reduce((t, x) => t + x, 0);
    for (let c = 1; c <= n; c++) { const R = rows(c), a = Math.min(...R.map((r) => (W - r.length * u * 1.4) / sum(r)), (T / R.length - cap - u * .6) / 1.32); if (a > best[0]) best = [a, c]; }
    const [a, c] = best, R = rows(c); box.style.setProperty('--a', `${Math.floor(a)}px`);
    R.forEach((r, k) => { const full = k ? Math.max(sum(r), sum(R[0]) * r.length / c) : sum(r), gap = (W - 1 - a * full) / (r.length * 2); r.forEach((x, i) => { box.children[k * c + i].style.margin = `0 ${gap.toFixed(1)}px`; box.children[k * c + i].style.width = `${(a * x).toFixed(1)}px`; }); });
    const spare = T - R.length * (a * 1.32 + cap); box.style.setProperty('--dy', n > 2 && R.length === 1 ? `${Math.max(0, Math.min(spare * .5, a * .26))}px` : '0px'); // one row with room to spare: up, down, up, down
  }
  // Hangs the pictures in L in box. drop = they come down on their strings one by one, the first after wait milliseconds.
  function hang(box, L, { word = true, drop = false, wait = 0, gap = 0, rest = (i) => 5200 + i * 900, ms } = {}) {
    box.className = `whang${word && L.some((d) => d.word.length > 15) ? ' long' : ''}`; box.innerHTML = L.map((d, i) => art1(d, i, word)).join('');
    const again = () => { if (box.isConnected) fit(box, L); else ro.disconnect(); }, ro = new ResizeObserver(again); ro.observe(box); fit(box, L);
    [...box.querySelectorAll('.wart')].forEach((e, i) => {
      const t = drop ? Math.max(0, wait + i * gap) : i * 260; replay(e, L[i], { wait: t + (drop ? 520 : 0), rest: rest(i), ms }); if (!drop) return;
      e.animate([{ transform: 'translateY(-130vh) rotate(0)', offset: 0 }, { transform: 'translateY(0) rotate(5deg)', offset: .42, easing: 'ease-in-out' }, { transform: 'rotate(-3.4deg)', offset: .6, easing: 'ease-in-out' }, { transform: 'rotate(2deg)', offset: .76, easing: 'ease-in-out' }, { transform: 'rotate(-.8deg)', offset: .9, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1500, delay: t, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' });
      H.later(t + 560, () => { if (!e.isConnected) return; H.sfx('clack'); const r = e.getBoundingClientRect(); paint.fling(r.left + r.width / 2, r.top + r.height / 2, 1 + i % 7); });
    });
  }
  // One round at a time. Which one goes by the clock, so a page that was reloaded is at the same one as everybody else.
  let scene = '';
  function show() {
    const st = H.st(), e = $('wshow'); if (!e) return; const R = sets(L), gone = H.now() - st.t0, i = st.phase === 'hang' ? Math.max(0, Math.min(R.length - 1, Math.floor((gone - OPEN) / SCENE))) : Math.floor(Math.max(0, gone) / SCENE) % R.length, k = `${st.phase}${i}`;
    if (scene === k || !R[i]) return; const was1 = scene, same = R.length === 1 && was1; scene = k; if (same) return; const r = R[i], old = e.lastElementChild, x = document.createElement('div'); x.className = 'wscene'; x.innerHTML = `<h2 style="--n:${wide(r.L[0].word)}">${esc(r.L[0].word)}</h2><div></div>`; e.append(x);
    if (old) { if (H.calm) old.remove(); else { old.animate([{ transform: 'none' }, { transform: 'translateY(-115%) rotate(-2deg)' }], { duration: 480, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); setTimeout(() => old.remove(), 470); } }
    const fly = !H.calm && (old || !first); hang(x.lastElementChild, r.L, { word: false, drop: fly, wait: old ? 260 : 0, gap: 130, rest: () => 6e4, ms: [900, 2300] }); if (fly) x.firstElementChild.animate([{ transform: 'translateY(60%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: old ? 260 : 0, easing: H.SETTLE, fill: 'backwards' });
  }
  function build(el) {
    const st = H.st(), gone = H.now() - st.t0, fresh = st.phase === 'hang' && gone < 2500 && !H.calm; L = art(); was = shown = scene = ''; first = !fresh; paint.clear();
    el.innerHTML = `<div class="expo" id="wall"><div class="wtop" id="wtop"></div><div class="wmid" id="wmid"></div><div class="wfloor" id="wfloor" aria-hidden="true"></div></div>`; middle(fresh, gone);
    if (fresh) H.sfx('start'); stroll();
  }
  // What's between the title and the floor: one round after the other, or everything there is to see on one wall.
  function middle(fresh, gone = 0) {
    const st = H.st(), e = $('wmid'), voted = Object.values(st.votes || {}); if (many(L) && !voted.length) { if ($('wshow')) return show(); e.innerHTML = '<div class="wshow" id="wshow"></div>'; scene = ''; show(); const me = $('wshow'), t = setInterval(() => { if (me.isConnected) show(); else clearInterval(t); }, 200); return; }
    if ($('whang')) return; e.innerHTML = '<div id="whang"></div>'; const P = many(L) ? L.filter((d) => voted.includes(d.k)) : L; if (P.length) hang($('whang'), P, { drop: fresh, wait: 900 - gone, gap: gapOf(P.length) });
  }
  // The visitors: everybody walks up and down in front of the pictures. Whoever has voted jumps for joy.
  function stroll() {
    const f = $('wfloor'), t = setInterval(() => { if (!f.isConnected) { clearInterval(t); return; } if (H.calm || document.hidden) return; const E = [...f.children].filter((e) => !e.classList.contains('up') && !e.classList.contains('walk')); if (E.length) walk(E[Math.floor(Math.random() * E.length)]); }, 620);
  }
  function walk(e, to = 3 + Math.random() * 94) { const d = Math.abs(to - (e._x || 0)), s = Math.max(.6, d / 14); e.classList.toggle('left', to < e._x); e._x = to; e.style.transitionDuration = `${s}s`; e.style.left = `${to}%`; e.classList.add('walk'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('walk'), s * 1000); }
  function visitors(V, done) {
    const f = $('wfloor'), J = H.joined(), sig = J.join(); if (f._s !== sig) { f._s = sig; const had = new Map([...f.children].map((e) => [e.dataset.p, e])); J.forEach((p, i) => { if (had.has(p)) { had.delete(p); return; } const e = document.createElement('span'); e.dataset.p = p; e.innerHTML = `<i>${H.face(p, 'stand')}</i>`; e._x = (i + .5) / J.length * 94 + 3; e.style.left = `${e._x}%`; e.style.setProperty('--i', i % 7); f.append(e); }); had.forEach((e) => e.remove()); f.style.setProperty('--n', Math.max(6, J.length)); }
    [...f.children].forEach((e) => { const y = !done && !!V[e.dataset.p]; if (y && !e.classList.contains('yes') && !first) { H.sfx('pop'); H.boom(`#wfloor [data-p="${CSS.escape(e.dataset.p)}"]`, 14, .8); } e.classList.toggle('yes', y); });
  }
  const title = (h, p) => { const e = $('wtop'), t = `<p class="eyebrow"><b>${H.NAMES.doodle}</b> The gallery</p><h1>${h}</h1><p class="wsub">${p}</p>`; if (e._h === t) return; const same = e._t === h; e._h = t; e._t = h; e.innerHTML = t; if (!same && !H.calm) [...e.children].forEach((x, i) => x.animate([{ transform: 'translateY(50%) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: i * 70, easing: H.SETTLE, fill: 'backwards' })); };

  /* ---------- the count ---------- */
  // A vote jumps from the floor onto the picture.
  function land(p, k, n, quiet) {
    const from = document.querySelector(`#wfloor [data-p="${CSS.escape(p)}"]`), box = document.querySelector(`.wart[data-k="${k}"] .wgot`); if (!box || box.querySelector(`[data-p="${CSS.escape(p)}"]`)) return;
    const e = document.createElement('i'); e.dataset.p = p; e.innerHTML = H.face(p); box.append(e); box.style.setProperty('--c', box.children.length); const a = from && from.getBoundingClientRect(), b = e.getBoundingClientRect(); if (from) from.classList.add('up'); if (quiet) return; H.sfx('ding');
    if (a && !H.calm) e.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'translateY(-60%) scale(1.5) rotate(-14deg)', offset: .72 }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.3,.7,.4,1)' });
    H.later(480, () => { const f = box.parentNode.querySelector('.wfr'); if (!H.calm) f.animate([0, 2.4, -1.8, 1, 0].map((r) => ({ transform: `rotate(calc(var(--r) + ${r}deg))` })), 460); });
  }
  function tally(st) {
    const V = Object.entries(st.votes || {}).filter(([p]) => H.joined().includes(p)), n = V.length, W = Object.values(st.win || {}), end = countMs(Object.keys(st.votes || {}).length), gone = H.now() - st.t0; if (!n || !W.length) return;
    V.sort(() => Math.random() - .5); const i = V.findIndex(([, k]) => W.includes(k)); V.push(V.splice(i, 1)[0]); // a vote for the winner comes last
    if (gone > end - 400) { V.forEach(([p, k], j) => land(p, k, j, true)); return crown(st, gone < end + 3000); }
    V.forEach(([p, k], j) => H.later(Math.max(0, 1500 + j * countGap(n) - gone), () => land(p, k, j))); H.later(Math.max(0, end - 1000 - gone), () => H.roll(900)); H.later(end - gone, () => crown(st, true));
  }
  // The winner comes off the wall, big, and draws itself once more.
  function crown(st, loud) {
    const wall = $('wall'); if (!wall || wall.querySelector('.wwin')) return; const W = Object.values(st.win).map((k) => L.find((d) => d.k === k)).filter(Boolean), n = Object.values(st.votes).filter((k) => k === W[0].k).length, one = W.length === 1;
    const who = (d) => { const by = d.by.filter((p) => H.joined().includes(p)); return by.length ? `<p class="wby">${by.slice(0, 3).map((p) => H.face(p)).join('')} <b>${names(by)}</b></p>` : ''; }, votesText = `${n} vote${n > 1 ? 's' : ''}${one ? '' : ' each'}`;
    const e = document.createElement('div'); e.className = `wwin${one ? '' : ' even'}${W.some(broad) ? ' broad' : ''}`; e.style.setProperty('--k', W.length);
    e.innerHTML = `<div class="wrow">${W.slice(0, 4).map((d) => `<div class="wbig${broad(d) ? ' wide' : ''}" data-k="${d.k}">${frame(d, 'f0')}${ROSE}${one ? '' : `<p class="wword">${esc(d.word)}</p>${who(d)}`}</div>`).join('')}</div><div class="wtell"><p class="eyebrow">${one ? 'The funniest drawing' : `${votesText}`}</p>${one ? `<h1 style="--n:${Math.max(...W[0].word.split(' ').map((w) => w.length))}">${esc(W[0].word)}</h1>${who(W[0])}<p class="wsum">${votesText}</p>` : `<h1>${W.length > 4 ? `${W.length} drawings share it!` : 'They share it!'}</h1>`}</div>`;
    wall.append(e); wall.classList.add('over');
    [...e.querySelectorAll('.wbig')].forEach((b, i) => {
      const f = b.querySelector('.wfr'), a = document.querySelector(`.wart[data-k="${b.dataset.k}"] .wfr`); replay(b, W[i], { wait: loud ? 1100 : 0, rest: 4000, ms: [2600, 5200] }); if (!a) return; const x = a.getBoundingClientRect(), y = f.getBoundingClientRect(); a.closest('.wart').classList.add('off');
      if (!H.calm && loud) f.animate([{ transform: `translate(${x.left + x.width / 2 - y.left - y.width / 2}px,${x.top + x.height / 2 - y.top - y.height / 2}px) scale(${x.width / y.width})` }, { transform: 'scale(1.06) rotate(-2deg)', offset: .7 }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.3,.7,.3,1)' });
    });
    if (!loud) return; H.sfx('fanfare'); H.rain(true); H.later(9000, () => H.rain(false));
    [500, 1300, 2200].forEach((t) => H.later(t, () => { H.boom('.wbig', 100, 2.2); const r = e.querySelector('.wbig').getBoundingClientRect(); paint.burst(r, 12, 1.3); }));
  }

  function live() {
    const st = H.st(); if (!$('wall')) return; const V = st.phase === 'vote' ? votes() : st.phase === 'done' ? st.votes || {} : {}, k = `${st.phase}`, any = Object.keys(st.votes || {}).length;
    visitors(V, st.phase === 'done'); const all = voters().length;
    if (st.phase === 'vote') title('Which one is the funniest?', `Vote on your phone. <b>${Object.keys(V).length} of ${all}</b> voted`);
    else if (st.phase === 'done' && any) title('The votes are in…', '&nbsp;'); else title('The gallery is open!', st.phase === 'done' && st.votes ? 'Nobody could choose, so they all win' : L.length > 1 ? 'Look what you drew' : 'Look at that');
    if (k !== was) { if (was) middle(); was = k; if (st.phase === 'vote' && !first) H.sfx('bells'); if (st.phase === 'done' && shown !== st.tk) { shown = st.tk; if (any) tally(st); else if (!first) H.sfx('toot'); } } first = false;
  }
  return { start, ref, step, bot, build, live, open: () => ['hang', 'vote'].includes(H.st().phase) };
}
