// Glint on the big screen: Carat's Toss-up as a game of its own. There's a clue, the answer fills up letter by letter by itself, and whoever types it first takes the round.
// There's nothing to send. A phone passes on what's being typed as it goes (toss-phone.js), and this page takes it the moment it's right. A wrong answer costs nothing and is never on the screen, because a nearly right one would give it away.
// What it pays and how fast it goes are Carat's own numbers (tossMost and the rest under wheel in gameshow/content.js), and so are its puzzles and packs (draw.js), so neither game repeats the other's.
// host.js owns the room and the run of show. It passes in what this needs as H.
import { QUICK, isQuick, SETTLE, POP, hide, solves, nearly, titleOf, tossWorth, tossShare, ranking, gameAt } from './common.js';

const HOLD = 500;   // somebody has it: this long the board waits, in case somebody else was faster but their phone wasn't
const STUCK = 1200; // nobody has typed for this long: then their phone says if they're close
const READ = 1800;  // time to read the clue before the first letter
export function makeToss(H) {
  const W = H.G.wheel, { esc, fmt } = H, $ = (id) => document.getElementById(id), hidden = (m) => (m.match(/_/g) || []).length;
  const answer = () => String(((H.meta().now || {}).p || {}).text || '').toUpperCase(), wanted = () => [answer(), titleOf((H.meta().now || {}).p)].filter(Boolean); // all that counts as right

  /* ---------- the referee ---------- */
  let since = 0, hit = {}; // when the first right answer came in, and who was right and when, also if they typed on: "Hello" counts for somebody on their way to "Hello by Adele"
  function start(s, base) {
    const p = H.puzzle(s.r.id), mask = hide(p.text); since = 0; hit = {}; H.remember('wheel', p); H.setMeta('now', { p });
    H.put(Object.assign(base, { phase: 'toss', hint: p.hint, mask, no: 1, tk: H.tk(), tries: {}, t0: base.t0 + READ, limit: Math.max(900, Math.min(2200, W.tossSeconds * 1000 / hidden(mask))) }), true);
  }
  // How many can score in this round: one fewer than there are people, so being quick always counts.
  const places = () => Math.max(1, Math.min(1 + H.G.toss.shares.length, H.joined().length - 1));
  // got = who had it right, the first one first.
  function finish(got = H.st().got || []) {
    const st = H.st(), p = H.meta().now.p, L = got.map((pid, i) => [pid, tossShare(st, i)]), [pid, pay] = L[0] || ['', 0]; since = 0;
    H.setPts(st.key, Object.fromEntries(L)); H.finished(st.key, Object.assign({ t: p.hint }, pid ? { b: pay, to: [pid] } : {}));
    H.put({ phase: 'done', was: st.mask, mask: p.text.toUpperCase(), hint: [p.hint, p.ref].filter(Boolean).join(' · '), won: pid, pay, more: L.length > 1 ? L.slice(1) : undefined, limit: 0, t0: H.now(), got: undefined, open: undefined });
  }
  function ref(now) {
    const st = H.st(); if (st.phase !== 'toss') return; const T = st.tries || {}, a = H.ans()[st.key] || {}, text = answer(), got = st.got || [];
    const right = wanted(), fits = (f) => ({ v }) => right.some((w) => f(v.text, w)), news = H.joined().filter((p) => !got.includes(p)).map((p) => ({ p, v: a[p] })).filter(({ v }) => v && v.tk === st.tk && v.text);
    news.filter(fits(solves)).forEach(({ p, v }) => { if (hit.tk !== st.tk) hit = { tk: st.tk, at: {} }; if (hit.at[p] === undefined) hit.at[p] = v.t; });
    const good = hit.tk === st.tk ? news.filter(({ p }) => hit.at[p] !== undefined).sort((x, y) => hit.at[x.p] - hit.at[y.p]) : [];
    const near = news.filter(({ p, v }) => v.t > ((T[p] || {}).t || 0) && now - v.t > STUCK).filter(fits(nearly)); if (near.length) H.put({ tries: Object.assign({}, T, ...near.map(({ p, v }) => ({ [p]: { t: v.t } }))) });
    if (good.length) {
      since = since || now; if (now <= since + HOLD) return; since = 0;
      const all = got.concat(good.map(({ p }) => p)).slice(0, places()); if (all.length >= places()) return finish(all);
      // Somebody has it. The letters stop, and for a few seconds the next ones can still score.
      return H.put({ got: all, open: got.length ? st.open : now + H.G.toss.nextSeconds * 1000 });
    }
    since = 0; if (got.length) { if (now > st.open + 700) finish(); return; }
    if (now <= st.t0 + st.limit) return; const at = [...st.mask].map((c, i) => (c === '_' ? i : -1)).filter((i) => i >= 0); if (at.length < 2) return finish([]);
    const i = at[Math.floor(Math.random() * at.length)]; H.put({ mask: st.mask.slice(0, i) + text[i] + st.mask.slice(i + 1), no: st.no + 1, t0: now });
  }

  /* ---------- the screen ---------- */
  let faces = '', was = 0;
  function build(el, s) {
    faces = ''; was = 0; document.body.dataset.stake = 1;
    el.innerHTML = `<div class="tu"><p class="eyebrow">${H.eyebrow()}</p><h2 id="hint"></h2><div class="discs" id="discs"></div><div class="tuf" id="tuf"></div></div>`; if (H.st().phase === 'toss') H.sfx('lead');
  }
  const set = (e, h) => { if (e._h === h) return false; e._h = h; e.innerHTML = h; return true; };
  const rise = (e, i = 0) => { if (!H.calm) e.animate([{ transform: 'translateY(60%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: i * 80, easing: SETTLE, fill: 'backwards' }); };
  // Everybody who plays, and who has it already.
  function crowd(st) {
    const L = H.joined(), box = $('tur'); if (!box) return;
    if (faces !== L.join()) { faces = L.join(); box.style.setProperty('--n', Math.max(4, L.length > 10 ? Math.ceil(L.length / 2) : L.length)); box.classList.toggle('many', L.length > 10); box.innerHTML = L.map((p) => `<span data-p="${esc(p)}"><i>${H.face(p)}</i><b>${H.nameOf(p)}</b></span>`).join(''); }
    [...box.children].forEach((e) => { const i = (st.got || []).indexOf(e.dataset.p), g = i >= 0; if (g && !e.classList.contains('got')) { H.sfx(i ? 'pop' : 'toot'); H.later(20, () => H.boom(`.tur [data-p="${e.dataset.p}"] i`, 50, 1.4)); } e.classList.toggle('got', g); });
  }
  function result(st) {
    const W0 = st.won && H.joined().includes(st.won) ? st.won : '', R = ranking(H.players(), Object.fromEntries(Object.entries(H.points()).filter(([k]) => gameAt(k) === 'toss'))).filter((r) => r.score).slice(0, 5);
    const h = `<div class="tuwin">${st.won ? `<i>${W0 ? H.face(W0) : ''}</i><div><h3>${W0 ? H.nameOf(W0) : 'Somebody'} got it!</h3><p>+${fmt(st.pay)}</p>${(st.more || []).length ? `<p class="tumore">${st.more.map(([p, n]) => `<span>${H.who(p)} <b>+${fmt(n)}</b></span>`).join('')}</p>` : ''}</div>` : '<div><h3>Nobody got it</h3></div>'}</div>${R.length && H.joined().length > 1 ? `<ol class="tutop">${R.map((r) => `<li class="${r.pid === st.won ? 'now' : ''}"><em>${r.place}</em>${H.who(r.pid)}<b>${fmt(r.score)}</b></li>`).join('')}</ol>` : ''}`;
    if (!set($('tuf'), h)) return; const fresh = H.now() - st.t0 < 2500; [...$('tuf').children].forEach(rise); if (!fresh) return;
    if (!st.won) return H.sfx('time'); if (H.joined().length < 3) H.sfx('toot'); H.later(H.joined().length < 3 ? 700 : 100, () => H.sfx('bells')); H.boom('#discs', 120, 2.2); H.later(350, () => H.boom('.tuwin i', 60, 1.6));
  }
  function live() {
    const st = H.st(); if (!$('discs')) return; if ($('hint').textContent !== st.hint) $('hint').textContent = st.hint;
    if (st.phase === 'done') { H.tiles(); return result(st); }
    if (set($('tuf'), `<div class="tuw"><small id="tuh"></small><b id="tuw"></b></div><div class="tur" id="tur"></div>`)) faces = '';
    H.tiles(); const got = st.got || [], n = got.length, v = tossShare(st, n), e = $('tuw'), say = n ? `${H.nameOf(got[0])} got it! ${n > 1 ? 'Third' : 'Second'} place, quick:` : 'First to type it wins'; if ($('tuh')._h !== say) { $('tuh')._h = say; $('tuh').innerHTML = say; } if (was !== v) { e.textContent = fmt(v); if (was && !H.calm) e.animate([{ transform: 'translateY(-.18em) scale(1.06)', color: '#FFD15C' }, { transform: 'none' }], { duration: 500, easing: POP }); was = v; } crowd(st);
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st(); return st.phase === 'toss' && !(st.got || []).includes(p) && due(`${st.tk}${p}`, 9000, 80000) ? { tk: st.tk, t: now, text: answer() } : null;
  }
  return { is: isQuick, all: QUICK, start, finish: () => finish(), ref, build, live, bot, racing: () => false };
}
