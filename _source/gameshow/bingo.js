// Petal on the big screen: the number that's up, the bed of 75, the bouquet, and the referee. The cards are on the phones (bingo-phone.js).
// With a pack (packs.js) a clue is up instead of a number, and the answers are on the cards. Just before the next one comes, the answer is told and its flower opens in the bed.
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for Tempo and Shade.
import { fadeFrom } from './soft.js';
import { COLS5, SHAPES, FREE, bloom, bunch, shapeSVG, turnShapes, cardState, wildOf, step, lastDraw, winnersOf, prizes, prizeFor, firstFor, colOf, cardsFor, best, pickText, picked, isCall, timeLeft, openClues, nextClue, midOf } from './bingo-rules.js';
import { makeRows } from './quick.js';
import { QUICK, isQuick } from './quick-rules.js';
import { drift, flower } from './quint-flowers.js';

const PACE = 'gameshow-quint-pace', SPEEDS = { slow: 1.5, normal: 1, fast: .7 };
export function makeBingo(H) {
  const rows = makeRows(H), { G, fmt } = H, B = G.bingo, $ = (id) => document.getElementById(id);
  let speed = 'normal'; try { speed = localStorage.getItem(PACE) || speed; } catch { /* private mode */ } if (!SPEEDS[speed]) speed = 'normal';
  const pace = (st) => Math.round((st.a ? (step(st) > 1 ? B.cluePair : B.clueSeconds) : step(st) > 1 ? B.pairSeconds : B.seconds) * SPEEDS[speed] * (st.tw !== 'rush' ? 1 : st.a ? .75 : .6) * 1000);
  // The pack's clues, and the numbers from the one shown longest ago to the one just shown, new ones in any order.
  const clue = (st, n) => H.clues(st.pk)[n - 1], sorted = (pk) => H.clues(pk).map((c, i) => ({ n: i + 1, at: H.shown('bingo', c), x: Math.random() })).sort((a, b) => a.at - b.at || a.x - b.x).map((c) => c.n);
  const mine = (pid) => { const v = (H.ans()[H.st().key] || {})[pid]; return v && v.tk === H.st().tk && v.text ? v : null; };
  const playing = (st) => { const L = H.joined(); return (st.cards || []).filter((p) => L.includes(p)); }, still = (st) => { const w = winnersOf(st); return playing(st).filter((p) => !w.includes(p)); };

  /* ---------- the referee ---------- */
  const bag = (out) => { const L = []; for (let n = 1; n <= 75; n++) if (!out.includes(n)) L.push(n); return L; };
  const take = (out, n) => { const L = bag(out), got = []; while (n-- > 0 && L.length) got.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); return out.concat(got); };
  function start(s, base) {
    if (s.r.tw) base.tw = s.r.tw; const W = base.pk && H.clues(base.pk), open = SHAPES[s.r.k][W ? 'clues' : 'open'], cards = H.joined();
    H.put(H.announce(Object.assign(base, { phase: 'pick', r: s.r, tk: H.tk(), cards, open, balls: W ? openClues(s.r.k, s.r.seed, cards, sorted(base.pk).reverse()) : take([], open), wins: [], limit: B.pickSeconds * 1000 }, W ? { a: W.map((c) => c.a) } : {})), true);
  }
  // The first numbers are out, and everybody keeps one of three cards. It's over a moment after the last one has picked, so they can still change their mind.
  const choice = (p) => { const v = mine(p); return v ? picked(v.text) : -1; };
  function picking(st, now, up) {
    const L = playing(st), late = H.joined().filter((p) => !st.cards.includes(p)), left = st.t0 + st.limit - now;
    if (late.length) return void H.put({ cards: st.cards.concat(late), t0: now, limit: Math.max(left, B.pickSeconds * 500) });
    if (!L.length) return; if (up) return deal(st, now); const here = H.around(L);
    if (here.length && here.every((p) => choice(p) >= 0) && left > B.sureSeconds * 1000) H.put({ t0: now, limit: B.sureSeconds * 1000 });
  }
  function deal(st, now) { const picks = {}; st.cards.forEach((p) => { picks[p] = Math.max(0, choice(p)); }); H.put({ phase: 'drum', picks, tk: H.tk(), t0: now, limit: B.openSeconds * 1000, hold: undefined }); }
  function clues(st) {
    const pool = sorted(st.pk), got = [], q = []; let balls = st.balls;
    while (q.length < step(st) && balls.length < 75) { const n = nextClue(Object.assign({}, st, { balls }), still(st), pool, balls.length + q.length); balls = balls.concat(n); got.push(n); const c = clue(st, n); H.remember('bingo', c); q.push([c.col, c.q]); }
    return { balls, q };
  }
  function draw(st, now) { const { balls, q } = st.a ? clues(st) : { balls: take(st.balls, step(st)) }; H.put(Object.assign(q ? { q } : {}, { phase: 'drum', balls, t0: now, limit: balls.length < 75 ? pace(st) : B.lastSeconds * 1000 })); }
  // Everybody whose call holds up against the numbers so far.
  const callers = (st) => still(st).filter((p) => { const v = mine(p); return v && isCall(v.text) && cardState(st, p, wildOf(v.text, st)).need === 0; }).map((pid) => { const w = wildOf(mine(pid).text, st); return w >= 0 ? { pid, w } : { pid }; });
  const over = (st) => st.wins.length >= prizes(st, B) || !H.around(still(st)).length || !still(st).length;
  const paid = (st) => { const pts = {}; st.wins.forEach((g, i) => g.p.forEach(({ pid }) => { pts[pid] = prizeFor(st, B, i) + (i ? 0 : firstFor(st, B)); })); return pts; };
  function ref(now) {
    const st = H.st(), up = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (up) H.begin(); return; }
    if (st.phase === 'done' || st.hold) return;
    if (st.phase === 'pick') return picking(st, now, up);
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
  // The host's own two controls: pause, and how fast the numbers come.
  const holds = () => { const st = H.st(); return !!st && ['pick', 'drum'].includes(st.phase); };
  function pause() { const st = H.st(); if (!holds()) return; if (st.hold) H.put({ hold: undefined, t0: H.now(), limit: st.hold }); else H.put({ hold: Math.max(1200, st.t0 + st.limit - H.now()), limit: 0 }); }
  function setSpeed(v) { if (!SPEEDS[v]) return; speed = v; try { localStorage.setItem(PACE, v); } catch { /* until the page closes */ } }
  const next = () => { if (H.st().phase === 'pick') { deal(H.st(), H.now()); return true; } if (H.st().phase !== 'won') return false; onward(); return true; };

  /* ---------- the screen ---------- */
  let was = {}; turnShapes();
  function build(el, s) {
    const st = H.st(), S = SHAPES[st.r.k]; was = { n: null, phase: '', wins: (st.wins || []).length };
    el.innerHTML = `<div class="bg${st.a ? ' wq' : ''}"><div class="bhead"><div><p class="eyebrow"><b>${H.NAMES.bingo}</b> Round ${s.n} of ${s.of}${H.level()}${H.badge()}</p><h1>${S.name}</h1><p class="lede">${S.how}</p></div>${shapeSVG(st.r.k)}</div>
      <div class="bsky" id="bsky"><div class="bnow" id="bnow"></div></div><div class="bside"><p class="talk" id="btalk"></p><div class="brail" id="brail"></div><div class="bprize" id="bprize"></div></div>
      <div class="bbed"><div class="${st.a ? 'bwords' : 'bgrid'}" id="bgrid">${st.a ? words(st) : COLS5.map((l, k) => `<b><span>${l}</span></b>${Array.from({ length: 15 }, (_, i) => `<i>${bloom(k * 15 + i + 1, 'shut').replace('<i ', `<i data-n="${k * 15 + i + 1}" `)}</i>`).join('')}`).join('')}</div></div>${drift(8)}<div class="bwin" id="bwin" hidden></div></div>`;
  }
  // With a pack the bed is a list: the answers so far, each behind the letter of its column.
  const words = (st) => COLS5.map((l, k) => `<div class="bw">${flower(k, l)}<small>${H.esc(H.clues(st.pk)[k * 15].col)}</small><div>${st.a.slice(k * 15, k * 15 + 15).map((w, i) => `<span class="chip shut" data-n="${k * 15 + i + 1}">${H.esc(w)}</span>`).join('')}</div></div>`).join('');
  // As big as the fullest row allows.
  const fits = (e) => { const c = [...e.children].filter((x) => x.offsetWidth), z = c[c.length - 1]; return !z || z.offsetTop + z.offsetHeight - c[0].offsetTop <= e.clientHeight && c.every((x) => x.offsetWidth <= e.clientWidth); }; // offsets, because a chip that is still popping in is bigger than it will be
  function fitWords() {
    const L = [...document.querySelectorAll('.bw>div')], bed = $('bgrid'); if (!L.length || !bed) return; let f = Math.min(L[0].clientHeight * .6, innerWidth * .026);
    for (let i = 0; i < 30; i++) { bed.style.setProperty('--f', `${f.toFixed(1)}px`); if (L.every(fits)) break; f *= .93; }
  }
  addEventListener('resize', () => { if (H.st() && H.st().a) fitWords(); });
  // While they pick: three cards on the breeze, and the time that's left.
  const FAN = `<div class="bfan"><div>${[1, 4, 3].map((k, i) => `<span style="--i:${i}">${flower(k)}</span>`).join('')}</div><p>Pick a card</p><i class="tline"></i></div>`;
  const say = (n) => H.say(`${COLS5[colOf(n)]}. ${n}.`);
  // The number's flower comes out in the bed.
  function light(n, i, wait) { const e = document.querySelector(`#bgrid [data-n="${n}"]`); if (!e || !e.classList.contains('shut')) return; const on = () => { e.classList.remove('shut'); if (e.matches('.chip')) fitWords(); }; if (H.calm || i === undefined) return on(); H.later(wait + i * 45, () => { on(); e.animate([{ transform: 'scale(.1) rotate(-200deg)' }, { transform: 'scale(1.45) rotate(14deg)', offset: .55 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' }); }); }
  // A flower comes down on the wind, turning, and settles in the middle. The one before it moves over to the row of last numbers.
  function reveal(st) {
    const L = lastDraw(st), box = $('bnow'); box.className = `bnow n${L.length}`; box.innerHTML = L.map((n) => bloom(n, 'lf', true)).join(''); if (H.calm) return; const h = box.offsetHeight;
    [...box.children].forEach((e, i) => { const s = i % 2 ? -1 : 1; e.animate([{ transform: `translate(${s * h * .9}px,${-h * 1.1}px) scale(.25) rotate(${s * 260}deg)`, easing: 'cubic-bezier(.3,.3,.5,1)' }, { transform: `translate(${-s * h * .22}px,${-h * .42}px) scale(.55) rotate(${s * 90}deg)`, offset: .45, easing: 'cubic-bezier(.5,0,.4,1)' }, { transform: 'scale(1.1) rotate(-5deg)', offset: .8, easing: 'ease-out' }, { transform: 'none' }], { duration: 1250, delay: i * 420, fill: 'backwards' }); });
  }
  const FREEBIES = (st) => `<div class="cfree"><p>${st.open} answers for free</p><small>Tap the ones that light up on your phone</small></div>`;
  // A clue with its column in front of it, so everybody knows where to look. The answer comes up in the same place.
  const asked = (st) => `<div class="cq c${st.q.length}">${st.q.map(([col, q], i) => { const n = lastDraw(st)[i]; return `<div data-q="${n}" style="--l:${q.length}">${flower(colOf(n), COLS5[colOf(n)], 'lf')}<div><small>${H.esc(col)}</small><p>${H.esc(q)}</p><b class="ca" style="--a:${st.a[n - 1].length}" hidden>${H.esc(st.a[n - 1])}</b></div></div>`; }).join('')}</div>`;
  // Shortly before the next clue the answer is told. told = how many numbers were out when that happened.
  let told = 0, timer = '';
  function tell(st, quiet) {
    if (told === st.balls.length) return; told = st.balls.length; lastDraw(st).forEach((n, i) => { light(n, quiet ? undefined : i, 0); const e = document.querySelector(`.cq [data-q="${n}"]`); if (!e) return; e.classList.add('told'); e.querySelector('.ca').hidden = false; });
    if (!quiet) { H.sfx('bloom'); H.say(lastDraw(st).map((n) => st.a[n - 1]).join('. ')); }
  }
  function soon(st) {
    const id = `${st.balls.length}|${st.t0}|${st.limit}`; if (timer === id || st.phase !== 'drum' || !st.limit || !lastDraw(st).length) return; timer = id;
    H.later(Math.max(0, st.t0 + st.limit - B.tellSeconds * 1000 - H.now()), () => { const now = H.st(); if (now && now.phase === 'drum' && `${now.balls.length}|${now.t0}|${now.limit}` === id) tell(now); });
  }
  function rail(st) {
    if (st.a) return; // the answers are in the bed
    const L = st.balls.slice(st.open, st.balls.length - lastDraw(st).length).slice(-5).reverse(), box = $('brail'); if (box._n === st.balls.length) return; const fresh = box._n !== undefined && box._n < st.balls.length; box._n = st.balls.length; box.innerHTML = L.map((n) => bloom(n)).join('');
    if (fresh && !H.calm) [...box.children].forEach((e, i) => e.animate([{ transform: `translateX(${i ? -105 : -60}%) rotate(${i ? -90 : -160}deg) scale(${i ? 1 : .4})`, opacity: i ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: H.SETTLE }));
  }
  const names = (L) => (L.length > 3 ? `${L.length} people` : L.map((p) => `<b>${H.who(p)}</b>`).join(L.length === 2 ? ' and ' : ', '));
  // The room likes to know who's close. Somebody who has it and hasn't noticed is only hinted at.
  function chatter(st) {
    if (st.hold) return ['Paused'];
    if (st.phase === 'pick') { const L = H.around(playing(st)), wait = L.filter((p) => choice(p) < 0); return !wait.length ? ['Everybody has a card!', 'good'] : L.length > 1 && wait.length < 3 ? [`Waiting for ${names(wait)}`] : L.length > 1 && wait.length < L.length ? [`<b>${L.length - wait.length} of ${L.length}</b> have a card`] : ['Which card is closest?']; } if (st.phase === 'check') return [`<b>${H.who(st.by)}</b> calls it! Checking the card…`, 'good'];
    if (st.balls.length === st.open) return [st.a ? 'The first clue is coming up' : `${st.open} numbers to start. Mark yours!`]; const L = H.around(still(st)), now = L.map((p) => ({ p, need: cardState(st, p).need - (st.tw === 'wild' ? 1 : 0) }));
    const before = Object.assign({}, st, { balls: st.balls.slice(0, Math.max(st.open, st.balls.length - 2 * step(st))) });
    if (now.some((x) => x.need <= 0 && cardState(before, x.p).need - (st.tw === 'wild' ? 1 : 0) <= 0)) return ['Somebody has it and hasn’t noticed!', 'good'];
    if (st.balls.length >= 75) return [`That was the last ${st.a ? 'clue' : 'number'}. Anybody?`]; const one = now.filter((x) => x.need === 1).map((x) => x.p); if (one.length) return [`${names(one)} ${one.length > 1 ? 'need' : 'needs'} just one more`];
    return [st.a ? 'Know it? Find it on your card!' : `${st.balls.length} of 75 called`];
  }
  function live() {
    const st = H.st(); if (!$('bnow') || !st.balls) return; const fresh = was.n !== null && st.balls.length > was.n, first = was.n === null;
    if (st.phase === 'done') { if (was.phase !== 'done') { was.phase = 'done'; results(st); } return; }
    if (first || fresh) {
      const opening = st.balls.length === st.open, up = st.a ? lastDraw(st) : []; if (st.a && fresh) was.n = Math.max(st.open, st.balls.length - 2 * step(st)); st.balls.forEach((n, i) => { if (up.includes(n)) return; if (first && opening && H.now() - st.at < 9000) light(n, i, 500); else if (fresh && i >= was.n) light(n, i - was.n, 900 + (i - was.n) * 380); else light(n); });
      if (opening) { $('bnow').className = 'bnow n0'; $('bnow').innerHTML = st.phase === 'pick' ? FAN : st.a ? FREEBIES(st) : ''; if (!H.calm) for (let i = 0; i < Math.min(12, st.open); i++) H.later(500 + i * 90, () => H.sfx('pop')); }
      else if (st.a) { told = 0; $('bnow').className = 'bnow'; $('bnow').innerHTML = asked(st); if (fresh) { H.sfx('breeze'); if (!H.calm) [...document.querySelectorAll('.cq>div')].forEach((e, i) => e.animate([{ transform: `translateY(${-e.offsetHeight * .4}px) rotate(${i ? 3 : -3}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: i * 240, easing: H.SETTLE, fill: 'backwards' })); H.say(st.q.map((c) => c[1]).join(' ')); } }
      else if (fresh) { H.sfx('breeze'); reveal(st); lastDraw(st).forEach((n, i) => H.later(620 + i * 900, () => { if (!i) H.sfx('bloom'); say(n); })); } else { $('bnow').className = `bnow n${lastDraw(st).length}`; $('bnow').innerHTML = lastDraw(st).map((n) => bloom(n, 'lf', true)).join(''); }
      was.n = st.balls.length; rail(st);
    }
    if (st.a) { soon(st); if (st.phase === 'won') tell(st, true); }
    const bar = document.querySelector('.bfan .tline'); if (bar) timeLeft(bar, st, H.now());
    const [t, cls = ''] = chatter(st), e = $('btalk'); if (e._h !== t) { e._h = t; e.innerHTML = t; e.className = `talk ${cls}`; if (!H.calm) e.animate([{ transform: 'translateY(.5em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: H.SETTLE }); }
    const left = prizes(st, B), p = Array.from({ length: left }, (_, i) => { const g = st.wins[i]; return `<span class="${g ? 'won' : i === st.wins.length ? 'up' : ''}">${g ? (g.p.length > 1 ? `${g.p.length} winners` : H.who(g.p[0].pid)) : `${['1st', '2nd', '3rd'][i]}`}<b>${fmt(prizeFor(st, B, i) + (i ? 0 : firstFor(st, B)))}</b></span>`; }).join(''); if ($('bprize')._h !== p) { $('bprize')._h = p; $('bprize').innerHTML = p; }
    if (was.phase !== st.phase) { was.phase = st.phase; const box = $('bwin'), fan = document.querySelector('.bfan'); if (fan && st.phase !== 'pick') { fadeFrom(fan, { ms: 420 }); fan.remove(); if (st.a && st.balls.length === st.open) $('bnow').innerHTML = FREEBIES(st); } if (st.phase === 'check' && !first) H.roll(B.checkSeconds * 1000 - 300); if (st.phase === 'won') won(box, st); else { if (!box.hidden) fadeFrom(box, { ms: 360 }); box.hidden = true; } }
  }
  // What they won: the flowers of their row with the numbers in them, so everybody can check.
  const prizeOf = (st, x) => { const c = cardState(st, x.pid, x.w === undefined ? -1 : x.w); return bunch(c.card, c.way, st); };
  function won(box, st) {
    const g = st.wins[st.wins.length - 1], L = g.p, i = st.wins.length - 1, name = L.length > 3 ? `${L.length} people` : L.map((x) => H.nameOf(x.pid)).join(' & ');
    box.className = `bwin two${Math.min(4, L.length)}`; box.innerHTML = `<div class="wsay"><h1>${COLS5.map((c, n) => `<span style="--i:${n}">${n ? c.toLowerCase() : c}</span>`).join('')}!</h1><p>${name} picked a bouquet</p><p class="wpay">+${fmt(prizeFor(st, B, i) + (i ? 0 : firstFor(st, B)))}${L.length > 1 ? ' each' : ''}</p></div><div class="wall">${L.slice(0, 4).map((x) => `<figure>${prizeOf(st, x)}${L.length > 1 ? `<figcaption>${H.who(x.pid)}</figcaption>` : ''}</figure>`).join('')}</div>${drift(12)}`; box.hidden = false;
    if (H.now() - st.t0 < 3500) { H.sfx('fanfare5'); H.say(`${H.NAMES.bingo}!`); H.later(250, () => H.boom('.wall', 120, 2.2)); H.later(900, () => H.boom('.wsay h1', 80, 1.8)); }
  }
  function results(st) {
    const L = Object.values(st.res || {}), W = L.filter((r) => r.place), top = W.filter((r) => r.place === 1).map((r) => H.nameOf(r.pid)), S = SHAPES[st.r.k];
    const head = !W.length ? 'Nobody got it this time' : L.length === 1 ? `${S.name} in ${W[0].n - (st.a ? st.open : 0)} ${st.a ? 'clues' : 'numbers'}` : `${top.length > 3 ? `${top.length} people` : top.join(' & ')} got it first`;
    const root = document.querySelector('.bg'); root.className = 'qk bingo'; root.innerHTML = `<p class="eyebrow">${H.eyebrow()}</p><div class="qmid"><h1 class="qh">${head}</h1><p class="qwas">${L.length === 1 && W.length ? S.how : S.name}</p><div class="qrows" id="qrows"></div></div>`;
    const most = Math.max(1, ...L.map((r) => r.p || 0)); rows($('qrows'), L.map((r) => ({ pid: r.pid, place: r.place || '', top: r.place === 1, w: (r.p || 0) / most * 100, val: r.p ? `+${fmt(r.p)}` : '0', sub: r.place ? (st.a ? `${r.n - st.open} clues` : `${r.n} numbers`) : r.need ? `${r.need} to go` : 'Had it, didn’t call' })));
    if (W.length && H.now() - st.t0 < 3000) { H.sfx('toot'); H.boom('.qrow.top', 90, 2); } else if (!W.length) H.sfx('time');
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st();
    if (st.phase === 'pick') { if (mine(p) || !due(st.tk + p, 2500, 9000)) return null; const L = cardsFor(st, p).map((c) => best(st.r.k, (q) => st.balls.includes(c[q])).need); return { tk: st.tk, t: now, text: pickText(L.indexOf(Math.min(...L))) }; }
    if (st.phase !== 'drum' && st.phase !== 'check') return null; if (mine(p) || !still(st).includes(p)) return null;
    let w = -1; const c = cardState(st, p); if (c.need === 1 && st.tw === 'wild') w = c.way.find((i) => i !== FREE && !c.called.has(c.card[i])); else if (c.need) return null;
    return due(st.tk + p, 900, 4200) ? { tk: st.tk, t: now, text: w >= 0 ? `Q${w}` : 'Q' } : null;
  }
  return { is: isQuick, all: QUICK, start, finish, ref, build, live, bot, racing: () => false, next, pause, holds, setSpeed, speed: () => speed };
}
