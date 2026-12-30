// Echo, which the code calls differ on the big screen: both pictures, how far everybody is, and the referee. The tapping happens on the phones (differ-phone.js).
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for the other games everybody plays at once.
import { setTimeout, clearTimeout } from './pause.js';
import { EIGHT, better, pairOf, restFor, rulesOf, seen, there } from './differ-rules.js';
import { makeRows } from './quick.js';
import { QUICK, isQuick } from './quick-rules.js';
import { flicker, frame, play } from './differ-look.js';
import { SEND, landing, makeMess, sendable, sends, thrown, troubleAt } from './differ-chaos.js';

export function makeDiffer(H) {
  const rows = makeRows(H), { G, fmt } = H, D = G.differ, $ = (id) => document.getElementById(id), LEAD = D.leadSeconds * 1000;
  const mine = (pid) => { const v = (H.ans()[H.st().key] || {})[pid]; return v && v.tk === H.st().tk && v.text ? v : null; }, of = (pid) => { const v = mine(pid); return Object.assign({ pid }, seen(v && v.text)); };

  const each = (st) => D.each * (st.tw === 'double' ? 2 : 1);

  /* ---------- the referee ---------- */
  function start(s, base) {
    if (D.twists[s.r.tw]) base.tw = s.r.tw; allIn = 0; had = null; const L = rulesOf(D, base.lv), r = base.lv ? Object.assign({}, s.r, { lv: base.lv }) : s.r;
    H.put(H.announce(Object.assign(base, { phase: 'look', r, tk: H.tk(), limit: LEAD + (s.r.tw === 'rush' ? L.rushSeconds : L.seconds) * 1000 })), true);
  }
  function finish() {
    const st = H.st(), L = H.joined().map(of), good = L.filter((r) => mine(r.pid)).sort(better), pts = {}, top = good[0];
    good.forEach((r, i) => { const q = good[i - 1]; r.p = r.n * each(st); r.place = q && !better(q, r) ? q.place : i + 1; });
    // The best one gets a bit extra, shared by a tie. Not when somebody plays alone.
    const best = good.length > 1 && top.n ? good.filter((r) => r.place === 1) : []; best.forEach((r) => { r.p += D.first; });
    good.forEach((r) => { if (r.p) pts[r.pid] = r.p; });
    H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: pairOf(st.r).name }, best.length ? { b: D.first, to: best.map((r) => r.pid) } : {}));
    H.put({ phase: 'done', limit: 0, t0: H.now(), res: good.map((r) => ({ pid: r.pid, n: r.n, at: r.at, p: r.p, place: r.place })).concat(L.filter((r) => !mine(r.pid)).map((r) => ({ pid: r.pid, none: 1 }))) });
  }
  let allIn = 0, had = null; // had = what everybody has found so far, for Payback
  // Payback: somebody found one, so everybody else gets trouble. Never more than one at a time.
  function payback(st, now) {
    const t = (now - st.t0 - LEAD) / 1000, L = H.joined().map(of), was = had; if (st.tw !== 'payback' || t < 0) return; if (was && st.hit && t < st.hit.t + D.paybackSeconds + restFor(D, H.around().length)) return;
    had = Object.fromEntries(L.map((r) => [r.pid, r.n])); const by = was && L.filter((r) => r.n > (was[r.pid] || 0)).sort((a, b) => a.at - b.at)[0]; if (by) H.put({ hit: { n: ((st.hit || {}).n || 0) + 1, by: by.pid, t: Math.round(t * 10) / 10 } });
  }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; }
    if (st.phase !== 'look') return; const L = H.around();
    if (now > st.t0 + st.limit + 1200) return finish(); // the last answers need a moment to arrive
    if (L.length && L.every((p) => mine(p) && of(p).end)) { allIn = allIn || now; if (now > allIn + 900) finish(); return; } allIn = 0;
    payback(st, now);
    // Somebody has all eight: the rest get a last look.
    if (!st.who) { const w = H.joined().map(of).filter((r) => r.n === EIGHT).sort(better)[0]; if (w) H.put({ who: w.pid, limit: Math.min(st.limit, now - st.t0 + D.lastSeconds * 1000) }); }
    else early(st, now);
  }
  // Whoever has all eight sends trouble to somebody who's still looking. Their phone learns from here who that is, and how far they are.
  function early(st, now) {
    const L = H.joined().map(of), t = (now - st.t0 - LEAD) / 1000, still = Object.fromEntries(H.around().map(of).filter((r) => !r.end).map((r) => [r.pid, r.n])), put = {};
    if (JSON.stringify(still) !== JSON.stringify(st.still || {})) put.still = still;
    const s = landing(st, D, t, (st.t0 + st.limit - now) / 1000, L.filter((r) => r.n === EIGHT && r.x).map((r) => ({ by: r.pid, v: thrown(r.x) })), (p) => p in still); if (s) put.sends = s; if (put.still || s) H.put(put);
  }

  /* ---------- the screen ---------- */
  let was = {}, P = null, mess = null, trouble = '';
  function build(el, s) {
    const st = H.st(); was = {}; trouble = said = ''; P = pairOf(st.r || s.r);
    el.innerHTML = `<div class="df"><div class="dfh"><p class="eyebrow">${H.eyebrow()}</p><h1 id="dfh"></h1></div><div class="dfp" id="dfp">${frame(P, st.tw)}<div class="dfn" id="dfn"></div></div><div class="dfw" id="dfw"></div></div>`; mess = makeMess($('dfp'), { calm: H.calm, buzz() {}, tone() {} });
    count(); move();
  }
  function move() { const e = $('dfp'), st = H.st(); if (!e) return; if (st.phase === 'look') { const t = (H.now() - st.t0 - LEAD) / 1000, L = H.joined().map(of); play(e, P, D, st.tw, t, { n: Math.max(0, ...L.map((r) => r.n)), last: Math.max(0, ...L.map((r) => r.at)), calm: H.calm }); const T = troubleAt(st, D, t), say = T ? `${T.by ? `From ${H.nameOf(T.by)}: ` : ''}${D.trouble[T.k].replace(/!.*/, '!')}` : ''; if (mess.set(T)) H.sfx('time'); if (say !== trouble) { trouble = say; live(); } } H.later(['search', 'fade'].includes(st.tw) ? 33 : 50, move); }
  function count() { const e = $('dfn'); if (!e) return; const st = H.st(); if (st.phase === 'look') { const n = Math.ceil((st.t0 + LEAD - H.now()) / 1000); if (n !== was.sec) { if (n > 0 && n <= 3) H.sfx('beep'); if (n <= 0 && was.sec > 0) H.sfx('go'); was.sec = n; e.textContent = n > 0 && n <= 3 ? n : ''; } $('dfp').classList.toggle('soon', n > 0); if (n <= 0) return; } H.later(80, count); }
  // Somebody who's done sent something: it flies to the one who gets it, and the headline says so.
  let said = '', saidT = 0; const flown = new Set();
  function fly(st) {
    const t = (H.now() - st.t0 - LEAD) / 1000; sends(st).forEach((s) => {
      const id = `${st.tk}${s.by}${s.n}`, h = SEND[s.k]; if (!h || flown.has(id)) return; flown.add(id); if (t > s.t + 3) return;
      said = h.did(H.nameOf(s.by), H.nameOf(s.to)); clearTimeout(saidT); saidT = setTimeout(() => { said = ''; live(); }, 3200); H.sfx('whoosh'); const [a, b] = [s.by, s.to].map((p) => document.querySelector(`#dfw [data-p="${p}"]`)); if (!a || !b) return; if (H.calm) return H.sfx('honk');
      const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), e = document.createElement('div'), at = (x, y, r, k) => `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${k})`, x0 = p.left + p.width / 2, x1 = q.left + q.width / 2, y0 = p.top, y1 = q.top + q.height / 2; e.className = 'dffly'; e.textContent = h.e; document.body.append(e);
      e.animate([{ transform: at(x0, y0, 0, .4), easing: 'ease-out' }, { transform: at((x0 + x1) / 2, Math.min(y0, y1) - innerHeight * .24, 180, 1.4), easing: 'ease-in', offset: .5 }, { transform: at(x1, y1, 360, .8) }], { duration: 850, fill: 'forwards' }).onfinish = () => { e.remove(); H.sfx('honk'); const c = document.querySelector(`#dfw [data-p="${s.to}"]`); if (c) c.animate(Array.from({ length: 13 }, (_, i) => ({ transform: `translateX(${(i % 2 ? 1 : -1) * (12 - i)}px)` })), 600); };
    });
  }
  function live() {
    const st = H.st(), box = $('dfw'); if (st.phase === 'done') { if (was.phase !== 'done') { was.phase = 'done'; results(st); } return; } if (!box) return; fly(st);
    if (was.phase !== st.phase) { was.phase = st.phase; count(); }
    const L = H.joined().map(of).sort(better), sum = L.reduce((n, r) => n + r.n, 0), h = L.map((r) => `<span data-p="${r.pid}" class="${r.n === EIGHT ? 'all' : ''}">${H.who(r.pid)}<b>${r.n}</b></span>`).join('');
    if (box._h !== h) { if (was.sum !== undefined && sum > was.sum) H.sfx('pop'); was.sum = sum; box._h = h; box.innerHTML = h; box.classList.toggle('many', L.length > 9); }
    const t = said || (st.who && L.length > 1) ? said || `${H.nameOf(st.who)} found all eight! Last look` : trouble || 'Find eight differences'; if ($('dfh')._h !== t) { if (st.who && !was.who) { was.who = 1; H.sfx('sparkle'); } $('dfh')._h = t; $('dfh').innerHTML = t; }
  }
  function results(st) {
    const L = Object.values(st.res || {}), good = L.filter((r) => !r.none), win = good.filter((r) => r.place === 1 && r.n), names = win.map((r) => H.nameOf(r.pid)), who = names.length > 3 ? `${names.length} people` : names.join(' & ');
    const head = !win.length ? 'Nobody found one' : L.length === 1 ? (win[0].n === EIGHT ? `All eight in ${Math.round(win[0].at)} seconds` : `You found ${win[0].n} of eight`) : win[0].n === EIGHT ? `${who} found all eight first` : `${who} found the most`;
    const root = document.querySelector('.df'); root.className = 'df end'; root.innerHTML = `<div class="dfh"><p class="eyebrow">${H.eyebrow()}</p><h1>${head}</h1></div><div class="dfe"><div class="dfs">${flicker(P)}</div><div class="qrows" id="qrows"></div></div>`;
    const most = Math.max(1, ...good.map((r) => r.p));
    rows($('qrows'), L.map((r) => (r.none ? { pid: r.pid, none: 1, val: '0', sub: 'Found none' } : { pid: r.pid, place: r.place, top: r.place === 1 && r.n, w: r.p / most * 100, val: r.p ? `+${fmt(r.p)}` : '0', sub: r.n === EIGHT ? `${Math.round(r.at)} seconds` : `${r.n} of ${EIGHT}` })));
    if (win.length && H.now() - st.t0 < 3000) { H.sfx('toot'); H.boom('.qrow.top', 90, 2); } else if (!win.length) H.sfx('time');
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st(); if (st.phase !== 'look') return null; const gone = (now - st.t0 - LEAD) / 1000; if (gone < 0) return null; const r = of(p);
    if (r.n === EIGHT) { const L = Object.keys(st.still || {}), K = sendable(st, D), n = ((thrown(r.x) || {}).n || 0) + 1; return L.length && due(`${st.tk}${p}x${n}`, 2500, 9000) ? { tk: st.tk, t: now, text: `${r.found.join('')},0,${r.at.toFixed(1)},1,${K[Math.floor(Math.random() * K.length)]}:${L[Math.floor(Math.random() * L.length)]}:${n}` } : null; }
    if (r.end) return null;
    if (!due(`${st.tk}${p}${r.n}`, 1800, 9000)) return null; const L = there(D, P, st.tw, gone).filter((i) => !r.found.includes(i)); if (!L.length) return null; const f = r.found.concat(L[Math.floor(Math.random() * L.length)]);
    return { tk: st.tk, t: now, text: `${f.join('')},0,${gone.toFixed(1)}` };
  }
  return { is: isQuick, all: QUICK, start, finish, ref, build, live, bot, racing: (st, now) => st.phase === 'look' && now >= st.t0 + LEAD, more: (st) => st.phase === 'look' };
}
