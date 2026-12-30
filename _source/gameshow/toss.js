// Toss-up on the big screen: a round of Carat that became a game of its own. There's a clue, the answer fills up letter by letter by itself, and whoever types it first takes the round.
// What it pays, how fast it goes and how long a wrong answer costs are Carat's own numbers (tossMost and the rest under wheel in gameshow/content.js), and so are its puzzles and packs (draw.js), so neither game repeats the other's.
// host.js owns the room and the run of show. It passes in what this needs as H.
import { QUICK, isQuick, SETTLE, POP, hide, solves, tossWorth, xText, ranking, gameAt } from './common.js';

const HOLD = 500;   // somebody has it: this long the board waits, in case somebody else was faster but their phone wasn't
const READ = 1800;  // time to read the clue before the first letter
export function makeToss(H) {
  const W = H.G.wheel, { esc, fmt } = H, $ = (id) => document.getElementById(id), hidden = (m) => (m.match(/_/g) || []).length;
  const answer = () => String(((H.meta().now || {}).p || {}).text || '').toUpperCase();

  /* ---------- the referee ---------- */
  let since = 0; // when the first right answer came in
  function start(s, base) {
    const p = H.puzzle(s.r.id), mask = hide(p.text), x = s.r.x > 1 ? s.r.x : undefined; since = 0; H.remember('wheel', p); H.setMeta('now', { p });
    H.put(Object.assign(base, { phase: 'toss', hint: p.hint, mask, x, no: 1, tk: H.tk(), tries: {}, said: [], t0: base.t0 + READ, limit: Math.max(900, Math.min(2200, W.tossSeconds * 1000 / hidden(mask))) }), true);
  }
  function finish(pid) {
    const st = H.st(), p = H.meta().now.p, pay = pid ? tossWorth(st) : 0; since = 0;
    H.setPts(st.key, pid ? { [pid]: pay } : {}); H.finished(st.key, Object.assign({ t: p.hint }, pid ? { b: pay, to: [pid] } : {}));
    H.put({ phase: 'done', was: st.mask, mask: p.text.toUpperCase(), hint: [p.hint, p.ref].filter(Boolean).join(' · '), won: pid || '', pay, limit: 0, t0: H.now(), said: undefined });
  }
  function ref(now) {
    const st = H.st(); if (st.phase !== 'toss') return; const T = st.tries || {}, a = H.ans()[st.key] || {}, text = answer();
    const news = H.joined().map((p) => ({ p, v: a[p], w: T[p] || {} })).filter(({ v, w }) => v && v.tk === st.tk && v.text && v.t > (w.t || 0) && !(w.until > st.no)).sort((x, y) => x.v.t - y.v.t);
    const [good, bad] = [true, false].map((ok) => news.filter(({ v }) => solves(v.text, text) === ok));
    if (bad.length) H.put({ tries: Object.assign({}, T, ...bad.map(({ p, v }) => ({ [p]: { t: v.t, until: st.no + W.lockTurns } }))), said: Object.values(st.said || {}).concat(bad.map(({ p, v }) => ({ p, t: v.t, x: String(v.text).slice(0, 40) }))).slice(-8) });
    if (good.length) { since = since || now; if (now > since + HOLD) finish(good[0].p); return; } since = 0;
    if (now <= st.t0 + st.limit) return; const at = [...st.mask].map((c, i) => (c === '_' ? i : -1)).filter((i) => i >= 0); if (at.length < 2) return finish();
    const i = at[Math.floor(Math.random() * at.length)]; H.put({ mask: st.mask.slice(0, i) + text[i] + st.mask.slice(i + 1), no: st.no + 1, t0: now });
  }

  /* ---------- the screen ---------- */
  let told = '', faces = '', was = 0;
  function build(el, s) {
    const x = s.r.x || 1; told = faces = ''; was = 0; document.body.dataset.stake = x;
    el.innerHTML = `<div class="tu"><p class="eyebrow">${H.eyebrow()}${x > 1 ? `<span class="tw cbx">${xText(x)} points</span>` : ''}</p><h2 id="hint"></h2><div class="discs" id="discs"></div><div class="tuf" id="tuf"></div></div>`; if (H.st().phase === 'toss') H.sfx('lead');
  }
  const set = (e, h) => { if (e._h === h) return false; e._h = h; e.innerHTML = h; return true; };
  const rise = (e, i = 0) => { if (!H.calm) e.animate([{ transform: 'translateY(60%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: i * 80, easing: SETTLE, fill: 'backwards' }); };
  // Everybody who plays. A wrong answer pops up over whoever said it, and they sit out the next letters.
  function crowd(st) {
    const L = H.joined(), T = st.tries || {}, box = $('tur'); if (!box) return;
    if (faces !== L.join()) { faces = L.join(); box.style.setProperty('--n', Math.max(4, L.length > 10 ? Math.ceil(L.length / 2) : L.length)); box.classList.toggle('many', L.length > 10); box.innerHTML = L.map((p) => `<span data-p="${esc(p)}"><i>${H.face(p)}</i><b>${H.nameOf(p)}</b></span>`).join(''); }
    [...box.children].forEach((e) => e.classList.toggle('out', ((T[e.dataset.p] || {}).until || 0) > st.no));
    const S = Object.values(st.said || {}), last = S[S.length - 1], id = last ? last.p + last.t : ''; if (!id || id === told) return; const first = !told && H.now() - last.t > 3000; told = id; if (first) return;
    const e = [...box.children].find((x) => x.dataset.p === last.p), b = document.createElement('q'), r = e && e.getBoundingClientRect(); if (!e) return; H.sfx('nope');
    b.textContent = last.x; b.className = 'tuq'; b.style.setProperty('--at', `${Math.round(r.left + r.width / 2)}px`); b.style.bottom = `${Math.round(innerHeight - r.top - e.firstChild.offsetHeight * .8)}px`; /* over the face, so it never hides a letter */ document.querySelectorAll('.tuq').forEach((q) => q.remove()); $('tuf').append(b);
    { const w = b.offsetWidth / 2 + 12, x = Math.max(w, Math.min(innerWidth - w, r.left + r.width / 2)); b.style.left = `${Math.round(x)}px`; }
    if (!H.calm) e.firstChild.animate([0, -9, 8, -5, 0].map((x) => ({ transform: `translateX(${x}%)` })), 380); H.later(2600, () => b.remove());
  }
  function result(st) {
    const W0 = st.won && H.joined().includes(st.won) ? st.won : '', R = ranking(H.players(), Object.fromEntries(Object.entries(H.points()).filter(([k]) => gameAt(k) === 'toss'))).filter((r) => r.score).slice(0, 5);
    const h = `<div class="tuwin">${st.won ? `<i>${W0 ? H.face(W0) : ''}</i><div><h3>${W0 ? H.nameOf(W0) : 'Somebody'} got it!</h3><p>+${fmt(st.pay)}</p></div>` : '<div><h3>Nobody got it</h3></div>'}</div>${R.length && H.joined().length > 1 ? `<ol class="tutop">${R.map((r) => `<li class="${r.pid === st.won ? 'now' : ''}"><em>${r.place}</em>${H.who(r.pid)}<b>${fmt(r.score)}</b></li>`).join('')}</ol>` : ''}`;
    if (!set($('tuf'), h)) return; const fresh = H.now() - st.t0 < 2500; [...$('tuf').children].forEach(rise); if (!fresh) return;
    if (!st.won) return H.sfx('time'); H.sfx('toot'); H.later(700, () => H.sfx('bells')); H.boom('#discs', 120, 2.2); H.later(350, () => H.boom('.tuwin i', 60, 1.6));
  }
  function live() {
    const st = H.st(); if (!$('discs')) return; if ($('hint').textContent !== st.hint) $('hint').textContent = st.hint;
    if (st.phase === 'done') { H.tiles(); return result(st); }
    if (set($('tuf'), `<div class="tuw"><small>First to type it wins</small><b id="tuw"></b></div><div class="tur" id="tur"></div>`)) faces = '';
    H.tiles(); const v = tossWorth(st), e = $('tuw'); if (was !== v) { e.textContent = fmt(v); if (was && !H.calm) e.animate([{ transform: 'translateY(-.18em) scale(1.06)', color: '#FFD15C' }, { transform: 'none' }], { duration: 500, easing: POP }); was = v; } crowd(st);
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st(), w = (st.tries || {})[p] || {}; if (st.phase !== 'toss' || w.until > st.no || !due(`${st.tk}${p}${w.t || ''}`, 7000, 70000)) return null;
    return { tk: st.tk, t: now, text: Math.random() < .5 ? answer() : ['Jingle all the way', 'Adobo', 'My cousin', 'Karaoke night'][Math.floor(Math.random() * 4)] };
  }
  return { is: isQuick, all: QUICK, start, finish: () => finish(), ref, build, live, bot, racing: () => false };
}
