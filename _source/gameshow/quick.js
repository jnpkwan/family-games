// Tempo and Shade on the big screen. Everybody plays at the same time on their own phone; this runs the round, shows who's in, and hands out the points.
// host.js owns the room and the run of show. It passes in what this needs as H.
import { requestAnimationFrame, cancelAnimationFrame } from './pause.js';
import { QUICK, isQuick, offBy, tempoPoints, raced, behind, shadePoints } from './quick-rules.js';
import { face, goal, halfOf } from './tempo-twists.js';
import { SENT, SENTFOR } from './chaos.js';
import { GOAL, clocked, timed } from './shade-rules.js';

// Rows that glide to their new place when the order changes.
export const makeRows = (H) => function rows(box, L) {
  const old = new Map([...box.children].map((e) => [e.dataset.pid, e.getBoundingClientRect()])); const cols = L.length > 16 && innerHeight <= 500 ? 3 : L.length > 8 ? 2 : 1; box.classList.toggle('lots', cols > 1); box.style.setProperty('--cols', cols); box.style.setProperty('--rows', Math.ceil(L.length / cols)); box.style.setProperty('--n', L.length);
  L.forEach((r, i) => {
    let e = [...box.children].find((x) => x.dataset.pid === r.pid);
    if (!e) { e = document.createElement('div'); e.className = 'qrow'; e.dataset.pid = r.pid; e.innerHTML = '<span class="pl"></span><span class="bn"></span><em></em><b></b><u><i></i></u>'; }
    if (box.children[i] !== e) box.insertBefore(e, box.children[i] || null);
    const set = (k, h) => { if (e.children[k]._h !== h) { e.children[k]._h = h; e.children[k].innerHTML = h; } }; set(0, r.place || ''); set(1, H.who(r.pid)); set(2, r.sub || ''); set(3, r.val);
    e.children[4].firstChild.style.width = `${Math.max(0, Math.min(100, r.w || 0))}%`; e.classList.toggle('top', !!r.top); e.classList.toggle('none', !!r.none); e.classList.toggle('me', document.body.dataset.me === r.pid);
  });
  [...box.children].slice(L.length).forEach((e) => e.remove());
  if (H.calm) return;
  [...box.children].forEach((e, i) => { const a = old.get(e.dataset.pid), b = e.getBoundingClientRect(); if (!a) e.animate([{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: i * 60, easing: H.SETTLE, fill: 'backwards' }); else if (Math.abs(a.top - b.top) > 2 || Math.abs(a.left - b.left) > 2) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 500, easing: H.SETTLE }); });
};

export function makeQuick(H) {
  const rows = makeRows(H);
  const { G, esc, fmt } = H, T = G.tempo, S = G.shade, $ = (id) => document.getElementById(id);
  const mine = (pid) => { const v = (H.ans()[H.st().key] || {})[pid]; return v && v.tk === H.st().tk ? v : null; };
  const lead = (type) => G[type].leadSeconds * 1000;

  /* ---------- the referee ---------- */
  function start(s, base) {
    if (s.r.tw) base.tw = s.r.tw;
    const seconds = s.type === 'tempo' ? s.r.s + T.lateSeconds : S.seconds;
    H.put(H.announce(Object.assign(base, { phase: s.type === 'tempo' ? 'clock' : 'race', r: s.r, tk: H.tk(), limit: lead(s.type) + seconds * 1000, zap: null })), true); allIn = 0;
  }
  function finish() {
    const st = H.st(), tempo = H.type() === 'tempo', L = H.joined(), pts = {};
    const rows = L.map((pid) => { const v = mine(pid); if (!v) return { pid, none: 1 }; if (tempo) { const off = offBy(v.text, st); return off === null ? { pid, none: 1 } : { pid, off, said: String(v.text).slice(0, 12), p: tempoPoints(off, T, st.tw) }; } const { n, time } = raced(v.text); return Object.assign({ pid, n, p: shadePoints({ n, time }, S) }, time ? { time } : {}); });
    const good = rows.filter((r) => !r.none), rank = tempo ? (r) => r.off : behind, top = Math.min(...good.map(rank));
    // The best one gets a bit extra, shared by a tie. Not when somebody plays alone.
    if (good.length > 1) good.forEach((r) => { if (rank(r) === top && (tempo || r.n)) { r.p += G[H.type()].first; r.top = 1; } });
    good.forEach((r) => { if (r.p) pts[r.pid] = r.p; });
    good.sort((a, b) => rank(a) - rank(b)); good.forEach((r, i) => { const q = good[i - 1]; r.place = q && rank(q) === rank(r) ? q.place : i + 1; });
    H.setPts(st.key, pts); const best = good.filter((r) => r.top).map((r) => r.pid); H.finished(st.key, Object.assign(tempo ? { t: `${askLine(st)} ${target(st)}` } : {}, best.length ? { b: G[H.type()].first, to: best } : {})); H.put({ phase: 'done', res: good.concat(rows.filter((r) => r.none)), limit: 0, t0: H.now() });
  }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; }
    if (!['clock', 'race'].includes(st.phase)) return;
    const L = H.around(), done = (p) => { const v = mine(p); return v && (H.type() === 'tempo' || raced(v.text).end); };
    // Somebody has all of Shade's tiles: the others get a last stretch, so nobody waits long.
    if (st.phase === 'race' && !st.last && L.some((p) => raced((mine(p) || {}).text).time)) { const soon = now - st.t0 + S.lastSeconds * 1000; H.put({ last: 1, limit: Math.min(st.limit, soon) }); return; }
    if (st.phase === 'race' && S.zap && L.length > 1) zap(now, L);
    if (now > st.t0 + st.limit + 1200) finish(); // the last answers need a moment to arrive
    else if (L.length && L.every(done)) { allIn = allIn || now; if (now > allIn + 900) finish(); } else allIn = 0;
  }
  let allIn = 0;
  // Nobody can stop counting in their head halfway and go on fairly. After a pause everybody who's still counting starts that one over; who has stopped already keeps it.
  const unpause = (st) => (st.phase === 'clock' ? { t0: H.now() } : null);
  // Shade's trouble goes around: every time it's for whoever has had the least of it so far, the ones in front first, so nobody is left out and nobody gets it all.
  // It comes from whoever is furthest behind of the others. In a bigger group more people get it at once. had = how often everybody has had it.
  function zap(now, L) {
    const st = H.st(), no = Math.floor((now - st.t0 - lead('shade')) / 1000 / S.zap); if (no < 1 || no <= ((st.zap || {}).no || 0)) return;
    const run = L.map((pid) => Object.assign({ pid }, raced((mine(pid) || {}).text))).filter((r) => !r.end).sort((a, b) => behind(a) - behind(b)), had = (st.zap || {}).had || {}, times = (r) => had[r.pid] || 0;
    const to = [...run].sort((a, b) => times(a) - times(b) || behind(a) - behind(b)).slice(0, Math.min(run.length - 1, Math.ceil(run.length / 3))).map((r) => r.pid), by = run.filter((r) => !to.includes(r.pid)).pop(), all = Object.keys(SENT).filter((k) => k !== (st.zap || {}).k);
    H.put({ zap: to.length ? { no, at: now, by: by.pid, to, k: all[Math.floor(Math.random() * all.length)], had: Object.assign({}, had, Object.fromEntries(to.map((p) => [p, (had[p] || 0) + 1]))) } : { no, k: (st.zap || {}).k || '', had } });
  }

  /* ---------- the screen ---------- */
  let raf = 0, sec = null, was = {};
  function build(el, s) {
    const st = H.st(); sec = null; was = {}; cancelAnimationFrame(raf);
    el.innerHTML = `<div class="qk ${s.type}"><p class="eyebrow"><b>${H.NAMES[s.type]}</b> Round ${s.n} of ${s.of}${H.badge()}</p><div class="qmid" id="qmid"></div></div>`;
    const loop = () => { if (!$('qmid')) return; raf = requestAnimationFrame(loop); if (['clock', 'race'].includes((H.st() || {}).phase)) digits(); }; loop();
    was.at = st.at;
  }
  const askLine = (st) => (st.tw === 'twice' ? 'Stop twice, at' : st.tw === 'down' ? 'Stop at zero, from' : 'Stop at'), target = (st, t = 99) => (st.tw === 'twice' ? `${halfOf(st.r.s)}.00 + ${st.r.s.toFixed(2)}` : goal(t, st.r).toFixed(2));
  // Three, two, one, then the clock itself. It hides here exactly when it hides on the phones.
  function digits() {
    const st = H.st(), e = $('qnum'); if (!e) return; const t = (H.now() - st.t0 - lead(H.type())) / 1000, tempo = H.type() === 'tempo';
    const n = t < 0 ? Math.ceil(-t) : -1; if (n !== sec) { if (n > 0 && n <= 3) H.sfx('beep'); if (n < 0 && sec !== null && t < 1) H.sfx('go'); sec = n; }
    const show = t < 0 ? (n <= 3 ? String(n) : '') : tempo ? face(t, st.r) : '';
    // The new time after a change of plan.
    const g = $('qgoal'), h = tempo && target(st, t); if (g && g.textContent !== h) { g.textContent = h; H.sfx('nope'); if (!H.calm) g.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 700, easing: H.SETTLE }); }
    if (e.textContent !== show) e.textContent = show; e.classList.toggle('dark', show === '?'); if (!tempo) { e.hidden = t >= 0; tell(st); }
  }
  // The headline of the race, which also says who sent whom some trouble.
  function tell(st) {
    const h = $('qtell'), z = st.zap && st.zap.to ? st.zap : null; if (!h) return; const say = z && H.now() < z.at + 4500 ? `${H.nameOf(z.by)} sent ${z.to.length > 1 ? `${z.to.length} people` : H.nameOf(z.to[0])} ${SENT[z.k]}!` : `First to ${GOAL}`; if (h._h !== say) { h._h = say; h.innerHTML = say; h.classList.toggle('news', !!z && !say.startsWith('First to')); if (!H.calm && z) h.animate([{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: H.SETTLE }); }
  }
  function live(s) {
    const st = H.st(), box = $('qmid'); if (!box) return; const tempo = s.type === 'tempo';
    if (was.phase !== st.phase) {
      was.phase = st.phase;
      if (st.phase === 'done') return results(box, tempo);
      box.innerHTML = tempo ? `<div class="qask"><p>${askLine(st)}</p><h1 id="qgoal">${target(st, (H.now() - st.t0 - lead(H.type())) / 1000)}</h1></div><div class="qnum" id="qnum"></div><div class="qin${H.joined().length > 9 ? ' many' : ''}" id="qin"></div>` : `<h1 class="qh" id="qtell">First to ${GOAL}</h1><div class="qrows" id="qrows"></div><div class="qnum over" id="qnum"></div>`;
    }
    if (st.phase === 'clock') {
      const L = H.joined(), h = L.map((p) => `<span class="${mine(p) ? 'in' : ''}">${H.who(p)}</span>`).join(''), n = L.filter(mine).length, e = $('qin'); if (e._h !== h) { if (e._n !== undefined && n > e._n) H.sfx('pop'); e._n = n; e._h = h; e.innerHTML = h; }
    }
    if (st.phase === 'race') {
      const L = H.joined().map((pid) => { const v = mine(pid); return Object.assign({ pid }, raced(v && v.text)); }).sort((a, b) => behind(a) - behind(b)), z = st.zap && st.zap.to && H.now() < st.zap.at + SENTFOR * 1000 ? st.zap : null, sig = L.map((r) => `${r.pid}${r.n}${r.end}`).join() + (z ? z.no : '');
      if (z && was.zap !== z.no) { was.zap = z.no; H.sfx('climb'); }
      if ($('qrows')._s !== sig) { $('qrows')._s = sig; rows($('qrows'), L.map((r) => ({ pid: r.pid, val: r.time ? timed(r.time) : r.n, sub: r.end && !r.time ? 'Time’s up' : z && z.to.includes(r.pid) ? `Got ${SENT[z.k]}` : '', w: r.n / GOAL * 100, top: r.n && behind(r) === behind(L[0]) }))); }
    }
  }
  function results(box, tempo) {
    const st = H.st(), L = Object.values(st.res || {}), good = L.filter((r) => !r.none), win = good.filter((r) => r.place === 1 && (tempo || r.n)), names = win.map((r) => H.nameOf(r.pid)), who = names.length > 3 ? `${names.length} people` : names.join(' & ');
    const head = !win.length ? (tempo ? 'Nobody stopped the clock' : 'Nobody found one') : good.length === 1 ? (tempo ? `${win[0].off.toFixed(2)} seconds off` : win[0].time ? `${clocked(win[0].time)}${win[0].time < 59.95 ? ' seconds' : ''}` : `${win[0].n} of ${GOAL}`) : tempo ? (win[0].off === 0 ? `Dead on! ${who}` : `${who} ${names.length > 1 ? 'were' : 'was'} closest`) : win[0].time ? `${who} ${names.length > 1 ? 'were' : 'was'} fastest` : `${who} got furthest`;
    box.innerHTML = `<h1 class="qh">${head}</h1>${tempo ? `<p class="qwas">The time was <b>${target(st)}</b></p>` : ''}<div class="qrows" id="qrows"></div>`;
    const most = Math.max(1, ...good.map((r) => r.p));
    rows($('qrows'), L.map((r) => (r.none ? { pid: r.pid, none: 1, val: '0', sub: tempo ? 'No stop' : 'Didn’t play' } : { pid: r.pid, place: r.place, top: r.place === 1, w: r.p / most * 100, val: `+${fmt(r.p)}`, sub: tempo ? r.said.split('+').map((x) => (+x).toFixed(2)).join(' + ') : r.time ? timed(r.time) : `${r.n} of ${GOAL}` })));
    if (win.length && H.now() - st.t0 < 3000) { H.sfx('toot'); H.boom('.qrow.top', 90, 2); } else if (!win.length) H.sfx('time');
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st(); if (!['clock', 'race'].includes(st.phase)) return null; const gone = (now - st.t0 - lead(H.type())) / 1000; if (gone < 0) return null; const v = mine(p), near = (s) => Math.max(0, s + (Math.random() + Math.random() - 1) * 1.6).toFixed(2);
    if (st.phase === 'clock') return !v && due(st.tk + p, (st.r.s - 1) * 1000, (st.r.s + 1.4) * 1000) ? { tk: st.tk, t: now, text: st.tw === 'twice' ? `${near(halfOf(st.r.s))}+${near(st.r.s)}` : near(st.r.s) } : null;
    if (st.phase !== 'race') return null; const r = raced(v && v.text), end = gone >= (st.limit - lead('shade')) / 1000 - 1; if (r.end || (!end && !due(st.tk + p + r.n, 900, 2600))) return null;
    return { tk: st.tk, t: now, text: r.n + 1 >= GOAL && !end ? `${GOAL},0,1,${gone.toFixed(1)}` : `${r.n + (end ? 0 : 1)},0${end ? ',1' : ''}` };
  }
  return { unpause, is: isQuick, all: QUICK, start, finish, ref, build, live, bot, racing: (st, now) => st.phase === 'race' && now >= st.t0 + lead('shade') };
}
