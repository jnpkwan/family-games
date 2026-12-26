// Quint on the big screen: the drum, the numbers, the 75 lights, and the referee. The cards are on the phones (bingo-phone.js).
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for Tempo and Shade.
import { COLS5, HUES, SHAPES, FREE, ball, best, shapeSVG, turnShapes, cardState, wildOf, step, lastDraw, winnersOf, prizes, prizeFor, firstFor, colOf } from './bingo-rules.js';
import { makeRows } from './quick.js';
import { QUICK, isQuick } from './quick-rules.js';
import { makeDrum } from './bingo-drum.js';

const PACE = 'gameshow-quint-pace', SPEEDS = { slow: 1.5, normal: 1, fast: .7 };
export function makeBingo(H) {
  const rows = makeRows(H), { G, fmt } = H, B = G.bingo, $ = (id) => document.getElementById(id);
  let speed = 'normal'; try { speed = localStorage.getItem(PACE) || speed; } catch { /* private mode */ } if (!SPEEDS[speed]) speed = 'normal';
  const pace = (st) => Math.round((step(st) > 1 ? B.pairSeconds : B.seconds) * SPEEDS[speed] * (st.tw === 'rush' ? .6 : 1) * 1000);
  const mine = (pid) => { const v = (H.ans()[H.st().key] || {})[pid]; return v && v.tk === H.st().tk && v.text ? v : null; };
  const playing = (st) => { const L = H.joined(); return (st.cards || []).filter((p) => L.includes(p)); }, still = (st) => { const w = winnersOf(st); return playing(st).filter((p) => !w.includes(p)); };

  /* ---------- the referee ---------- */
  const bag = (out) => { const L = []; for (let n = 1; n <= 75; n++) if (!out.includes(n)) L.push(n); return L; };
  const take = (out, n) => { const L = bag(out), got = []; while (n-- > 0 && L.length) got.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); return out.concat(got); };
  function start(s, base) {
    if (s.r.tw) base.tw = s.r.tw; const open = SHAPES[s.r.k].open;
    H.put(H.announce(Object.assign(base, { phase: 'drum', r: s.r, tk: H.tk(), cards: H.joined(), open, balls: take([], open), wins: [], limit: B.openSeconds * 1000 })), true);
  }
  function draw(st, now) { const balls = take(st.balls, step(st)); H.put({ phase: 'drum', balls, t0: now, limit: balls.length < 75 ? pace(st) : B.lastSeconds * 1000 }); }
  // Everybody whose call holds up against the numbers so far.
  const callers = (st) => still(st).filter((p) => { const v = mine(p); return v && cardState(st, p, wildOf(v.text, st)).need === 0; }).map((pid) => { const w = wildOf(mine(pid).text, st); return w >= 0 ? { pid, w } : { pid }; });
  const over = (st) => st.wins.length >= prizes(st, B) || !H.around(still(st)).length || !still(st).length;
  const paid = (st) => { const pts = {}; st.wins.forEach((g, i) => g.p.forEach(({ pid }) => { pts[pid] = prizeFor(st, B, i) + (i ? 0 : firstFor(st, B)); })); return pts; };
  function ref(now) {
    const st = H.st(), up = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (up) H.begin(); return; }
    if (st.phase === 'done' || st.hold) return;
    if (st.phase === 'drum') {
      // Whoever comes in while the round is young still gets a card.
      const late = H.joined().filter((p) => !st.cards.includes(p)); if (late.length && st.balls.length <= st.open + 3 * step(st)) return void H.put({ cards: st.cards.concat(late) });
      if (!playing(st).length) return; if (!still(st).length) return finish();
      const L = callers(st); if (L.length) return void H.put({ phase: 'check', by: L[0].pid, t0: now, limit: B.checkSeconds * 1000 });
      if (up) { if (st.balls.length >= 75) finish(); else draw(st, now); }
    } else if (st.phase === 'check' && up) {
      // Two people can have it on the same number. Whoever calls while the card is being checked shares the prize.
      const L = callers(st); if (!L.length) return void H.put({ phase: 'drum', t0: now, limit: pace(st) });
      const wins = st.wins.concat({ p: L, n: st.balls.length }); H.setPts(st.key, paid(Object.assign({}, st, { wins }))); H.put({ phase: 'won', wins, t0: now, limit: B.wonSeconds * 1000 });
    } else if (st.phase === 'won' && up) onward();
  }
  function onward() { const st = H.st(); if (over(st) || st.balls.length >= 75) finish(); else draw(st, H.now()); }
  function finish() {
    const st = H.st(), pts = paid(st), alone = playing(st).length < 2, rows = [];
    st.wins.forEach((g, i) => g.p.forEach(({ pid }) => { if (H.joined().includes(pid)) rows.push({ pid, place: i + 1, n: g.n, p: pts[pid] }); }));
    const rest = still(st).map((pid) => ({ pid, need: Math.max(0, cardState(st, pid).need) })).sort((a, b) => a.need - b.need);
    rest.forEach((r) => { r.p = alone ? 0 : r.need < 2 ? B.close[0] : B.close[r.need - 1] || 0; if (r.p) pts[r.pid] = r.p; rows.push(r); });
    H.setPts(st.key, pts); const first = st.wins[0], b = firstFor(st, B); H.finished(st.key, Object.assign({ t: SHAPES[st.r.k].name }, first && b ? { b, to: first.p.map((x) => x.pid) } : {}));
    H.put({ phase: 'done', res: rows, limit: 0, t0: H.now(), by: undefined, hold: undefined });
  }
  // The host's own two controls: hold the drum, and how fast it goes.
  const holds = () => { const st = H.st(); return !!st && st.phase === 'drum'; };
  function pause() { const st = H.st(); if (!holds()) return; if (st.hold) H.put({ hold: undefined, t0: H.now(), limit: st.hold }); else H.put({ hold: Math.max(1200, st.t0 + st.limit - H.now()), limit: 0 }); }
  function setSpeed(v) { if (!SPEEDS[v]) return; speed = v; try { localStorage.setItem(PACE, v); } catch { /* until the page closes */ } }
  const next = () => { if (H.st().phase !== 'won') return false; onward(); return true; };

  /* ---------- the screen ---------- */
  let drum = null, was = {}; turnShapes();
  function build(el, s) {
    const st = H.st(), S = SHAPES[st.r.k]; if (drum) drum.stop(); drum = null; was = { n: null, phase: '', wins: (st.wins || []).length };
    el.innerHTML = `<div class="bg"><div class="bhead"><div><p class="eyebrow"><b>${H.NAMES.bingo}</b> Round ${s.n} of ${s.of}${H.badge()}</p><h1>${S.name}</h1><p class="lede">${S.how}</p></div>${shapeSVG(st.r.k)}</div>
      <div class="bdrum" id="bdrum"><canvas id="bcv"></canvas><div class="bnow" id="bnow"></div></div><div class="brail" id="brail"></div>
      <div class="blights" id="blights">${COLS5.map((l, k) => `<b style="--c:${HUES[k]}">${l}</b>${Array.from({ length: 15 }, (_, i) => `<i data-n="${k * 15 + i + 1}" style="--c:${HUES[k]}">${k * 15 + i + 1}</i>`).join('')}`).join('')}</div>
      <div class="bfoot"><p class="talk" id="btalk"></p><div class="bprize" id="bprize"></div></div><div class="bwin" id="bwin" hidden></div></div>`;
    drum = makeDrum($('bcv'), HUES, H.calm); drum.set(bag(st.balls || []));
  }
  setInterval(() => { const st = H.st(); if (drum && st) drum.rest(!!st.hold || st.phase !== 'drum' || !H.seen()); }, 300);
  const say = (n) => H.say(`${COLS5[colOf(n)]}. ${n}.`);
  function light(n, i, wait) { const e = document.querySelector(`#blights [data-n="${n}"]`); if (!e || e.classList.contains('on')) return; e.classList.add('on'); if (H.calm || i === undefined) return; e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1, offset: .5 }, { transform: 'none' }], { duration: 620, delay: wait + i * 45, easing: 'ease-out', fill: 'backwards' }); }
  // A number leaves the top of the drum, flies at the room, and the one before it moves down to the row of last numbers.
  function reveal(st) {
    const L = lastDraw(st), box = $('bnow'); box.className = `bnow n${L.length}`; box.innerHTML = L.map((n) => ball(n)).join(''); const from = drum.pop(L);
    if (H.calm) return; const r = box.getBoundingClientRect();
    [...box.children].forEach((e, i) => { const q = e.getBoundingClientRect(), dx = r.left + r.width / 2 - q.left - q.width / 2, dy = from - q.top - q.height / 2; e.animate([{ transform: `translate(${dx}px,${dy}px) scale(.16) rotate(-300deg)`, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${dx * .5}px,${dy * 1.18}px) scale(.42) rotate(-150deg)`, offset: .34, easing: 'cubic-bezier(.5,0,.5,1)' }, { transform: 'scale(1.12) rotate(6deg)', offset: .74, easing: 'ease-out' }, { transform: 'none' }], { duration: 1050, delay: i * 420, fill: 'backwards' }); });
  }
  function rail(st) {
    const L = st.balls.slice(st.open, st.balls.length - lastDraw(st).length).slice(-7).reverse(), box = $('brail'); if (box._n === st.balls.length) return; const fresh = box._n !== undefined && box._n < st.balls.length; box._n = st.balls.length; box.innerHTML = L.map((n) => ball(n)).join('');
    if (fresh && !H.calm) [...box.children].forEach((e, i) => e.animate([{ transform: `translateX(${i ? -105 : -60}%) rotate(${i ? -90 : -160}deg) scale(${i ? 1 : .4})`, opacity: i ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: H.SETTLE }));
  }
  const names = (L) => (L.length > 3 ? `${L.length} people` : L.map((p) => `<b>${H.who(p)}</b>`).join(L.length === 2 ? ' and ' : ', '));
  // The room likes to know who's close. Somebody who has it and hasn't noticed is only hinted at.
  function chatter(st) {
    if (st.hold) return ['The drum is resting']; if (st.phase === 'check') return [`<b>${H.who(st.by)}</b> calls it! Checking the card…`, 'good'];
    if (st.balls.length === st.open) return [`${st.open} numbers to start. Mark yours!`]; const L = H.around(still(st)), now = L.map((p) => ({ p, need: cardState(st, p).need - (st.tw === 'wild' ? 1 : 0) }));
    const before = Object.assign({}, st, { balls: st.balls.slice(0, Math.max(st.open, st.balls.length - 2 * step(st))) });
    if (now.some((x) => x.need <= 0 && cardState(before, x.p).need - (st.tw === 'wild' ? 1 : 0) <= 0)) return ['Somebody has it and hasn’t noticed!', 'good'];
    if (st.balls.length >= 75) return ['That was the last number. Anybody?']; const one = now.filter((x) => x.need === 1).map((x) => x.p); if (one.length) return [`${names(one)} ${one.length > 1 ? 'need' : 'needs'} just one more`];
    return [`${st.balls.length} of 75 called`];
  }
  function live() {
    const st = H.st(); if (!$('bnow') || !st.balls) return; const fresh = was.n !== null && st.balls.length > was.n, first = was.n === null;
    if (st.phase === 'done') { if (was.phase !== 'done') { was.phase = 'done'; results(st); } return; }
    if (first || fresh) {
      const opening = st.balls.length === st.open; drum.set(bag(st.balls)); st.balls.forEach((n, i) => { if (first && opening && H.now() - st.at < 9000) light(n, i, 500); else if (fresh && i >= was.n) light(n, i - was.n, 900 + (i - was.n) * 380); else light(n); });
      if (opening) { $('bnow').className = 'bnow n0'; $('bnow').innerHTML = ''; if (!H.calm) for (let i = 0; i < Math.min(12, st.open); i++) H.later(500 + i * 90, () => H.sfx('pop')); }
      else if (fresh) { H.sfx('roll1'); reveal(st); lastDraw(st).forEach((n, i) => H.later(620 + i * 900, () => { if (!i) H.sfx('drop'); say(n); })); } else { $('bnow').className = `bnow n${lastDraw(st).length}`; $('bnow').innerHTML = lastDraw(st).map((n) => ball(n)).join(''); }
      was.n = st.balls.length; rail(st);
    }
    const sig = `${st.t0}|${st.limit}|${st.phase}`; if (was.sig !== sig) { was.sig = sig; const d = $('bdrum'); d.style.setProperty('--wait', `${st.limit}ms`); d.style.setProperty('--gone', `${Math.min(0, st.t0 - H.now())}ms`); d.classList.remove('run'); if (st.phase === 'drum' && st.limit) { void d.offsetWidth; d.classList.add('run'); } }
    const [t, cls = ''] = chatter(st), e = $('btalk'); if (e._h !== t) { e._h = t; e.innerHTML = t; e.className = `talk ${cls}`; if (!H.calm) e.animate([{ transform: 'translateY(.5em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: H.SETTLE }); }
    const left = prizes(st, B), p = Array.from({ length: left }, (_, i) => { const g = st.wins[i]; return `<span class="${g ? 'won' : i === st.wins.length ? 'up' : ''}">${g ? (g.p.length > 1 ? `${g.p.length} winners` : H.who(g.p[0].pid)) : `${['1st', '2nd', '3rd'][i]}`}<b>${fmt(prizeFor(st, B, i) + (i ? 0 : firstFor(st, B)))}</b></span>`; }).join(''); if ($('bprize')._h !== p) { $('bprize')._h = p; $('bprize').innerHTML = p; }
    if (was.phase !== st.phase) { was.phase = st.phase; const box = $('bwin'); if (st.phase === 'check' && !first) H.roll(B.checkSeconds * 1000 - 300); if (st.phase === 'won') won(box, st); else box.hidden = true; }
  }
  // The winning card, for everybody to check: the marked squares, then the ones that made it.
  function winCard(st, x) {
    const c = cardState(st, x.pid, x.w === undefined ? -1 : x.w), made = new Set(c.way); let k = 0;
    return `<div class="wcard"><div class="wname">${H.who(x.pid)}</div><div class="wgrid">${COLS5.map((l, i) => `<b style="--c:${HUES[i]}">${l}</b>`).join('')}${c.card.map((n, i) => `<i class="${n && !c.called.has(n) && i !== x.w ? '' : 'in'}${made.has(i) ? ' made' : ''}" style="--c:${HUES[i % 5]};--k:${made.has(i) ? k++ : 0}">${i === FREE ? '★' : n}</i>`).join('')}</div></div>`;
  }
  function won(box, st) {
    const g = st.wins[st.wins.length - 1], L = g.p, i = st.wins.length - 1, name = L.length > 3 ? `${L.length} people` : L.map((x) => H.nameOf(x.pid)).join(' & ');
    box.className = `bwin two${Math.min(4, L.length)}`; box.innerHTML = `<div class="wsay"><h1>${COLS5.map((c, n) => `<span style="--i:${n}">${n ? c.toLowerCase() : c}</span>`).join('')}!</h1><p>${name} got it in ${g.n} numbers</p><p class="wpay">+${fmt(prizeFor(st, B, i) + (i ? 0 : firstFor(st, B)))}${L.length > 1 ? ' each' : ''}</p></div><div class="wcards">${L.slice(0, 4).map((x) => winCard(st, x)).join('')}</div>`; box.hidden = false;
    if (H.now() - st.t0 < 3500) { H.sfx('fanfare5'); H.say(`${H.NAMES.bingo}!`); H.later(250, () => H.boom('.wcards', 120, 2.2)); H.later(900, () => H.boom('.wsay h1', 80, 1.8)); }
  }
  function results(st) {
    if (drum) drum.stop(); drum = null; const L = Object.values(st.res || {}), W = L.filter((r) => r.place), top = W.filter((r) => r.place === 1).map((r) => H.nameOf(r.pid)), S = SHAPES[st.r.k];
    const head = !W.length ? 'Nobody got it this time' : L.length === 1 ? `${S.name} in ${W[0].n} numbers` : `${top.length > 3 ? `${top.length} people` : top.join(' & ')} got it first`;
    const root = document.querySelector('.bg'); root.className = 'qk bingo'; root.innerHTML = `<p class="eyebrow">${H.eyebrow()}</p><div class="qmid"><h1 class="qh">${head}</h1><p class="qwas">${L.length === 1 && W.length ? S.how : S.name}</p><div class="qrows" id="qrows"></div></div>`;
    const most = Math.max(1, ...L.map((r) => r.p || 0)); rows($('qrows'), L.map((r) => ({ pid: r.pid, place: r.place || '', top: r.place === 1, w: (r.p || 0) / most * 100, val: r.p ? `+${fmt(r.p)}` : '0', sub: r.place ? `${r.n} numbers` : r.need ? `${r.need} to go` : 'Had it, didn’t call' })));
    if (W.length && H.now() - st.t0 < 3000) { H.sfx('toot'); H.boom('.qrow.top', 90, 2); } else if (!W.length) H.sfx('time');
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st(); if (st.phase !== 'drum' && st.phase !== 'check') return null; if (mine(p) || !still(st).includes(p)) return null;
    let w = -1; const c = cardState(st, p); if (c.need === 1 && st.tw === 'wild') w = c.way.find((i) => i !== FREE && !c.called.has(c.card[i])); else if (c.need) return null;
    return due(st.tk + p, 900, 4200) ? { tk: st.tk, t: now, text: w >= 0 ? `Q${w}` : 'Q' } : null;
  }
  return { is: isQuick, all: QUICK, start, finish, ref, build, live, bot, racing: () => false, next, pause, holds, setSpeed, speed: () => speed };
}
