// Easel (doodle in the code) on the big screen. One player picks a word and draws it on their phone; this shows the drawing as it grows, judges what the others type,
// and hands out the points. host.js owns the room and the run of show. It passes in what this needs as H.
import { setTimeout, clearTimeout, setInterval, performance } from './pause.js';
import { fadeFrom } from './soft.js';
import { QUICK, isQuick, PENCIL, PENCIL_MAN, DOODLES } from './common.js';
import { WORDS, artistsFor, makePaper, makePen, pieces, inkAt, inkText, judgeGuess, guessPays, artistPays, sheets, SIDE, across, COLORS, RUBBER } from './doodle-rules.js';
import { makePaint } from './doodle-paint.js';
import { makeWall } from './doodle-wall.js';
import { sign } from './turn-sign.js';
import { HAVOC, KINDS, DUEL, messOf, havoc, letGo, target } from './doodle-havoc.js';

export function makeDoodle(H) {
  const { G, esc, fmt, hide } = H, D = G.doodle, $ = (id) => document.getElementById(id);
  const letters = (t) => t.replace(/[^a-z]/gi, '').length;

  /* ---------- the referee ---------- */
  let heard = {}, allIn = 0; // heard = the last guess judged from each player, so none is judged twice
  // How many draw at the same time: one for every three players (artistsFor). At least half of the people who are here guess.
  const artists = () => { const up = H.around(H.joined()).length, n = Math.min(artistsFor(H.joined().length, D), Math.floor(up / 2)); return n > 1 ? n : 1; };
  // Whoever has drawn the least, and is here, in new groups every time (nextCrew). not = players who can't be picked.
  function gather(L, k, not = L) { const up = H.around(H.joined()), out = [...L]; while (out.length < k) { const C = H.takeCrew(k - out.length, up.filter((p) => !out.includes(p) && !not.includes(p))); if (!C.length) break; out.push(...C); } return out; }
  const turn = () => { const k = artists(), L = k > 1 ? H.takeCrew(k) : [H.takeTurn() || '']; return { phase: 'pick', turn: L[0] || '', tk: H.tk(), limit: D.pickSeconds * 1000, got: {}, said: [], mess: [], crew: k > 1 ? L : null, all: k > 1 ? 1 : undefined, leg: 0 }; };
  const wipe = (key) => { H.wipe(inkAt(key)); for (let i = 0; i < D.artists; i++) if (H.ans()[inkAt(`${key}-${i}`)]) H.wipe(inkAt(`${key}-${i}`)); };
  // Pass the pencil has more artists than the one who's drawing right now (turn). With four at a time (all) everybody in the crew is.
  const crewOf = (st) => (st.crew ? Object.values(st.crew) : [st.turn]), artist = (st, p) => crewOf(st).includes(p);
  function start(s, base) {
    const t = turn(); if (s.n === s.of) base.fin = 1; if (s.r.tw) base.tw = s.r.tw === 'relay' && (t.all || H.joined().length < 4) ? 'shaky' : s.r.tw; heard = {}; allIn = 0; wipe(s.key); s.r.w.forEach((i) => H.remember('doodle', WORDS[i]));
    H.put(H.announce(Object.assign(base, t, { offer: s.r.w })), true);
  }
  // Somebody else draws instead. Once the drawing has begun they get three other words, because everybody has seen a part of it.
  function pass() { const st = H.st(), W = st.phase === 'draw' ? H.moreWords(Object.values(st.offer)) : [], offer = W.length === 3 ? W : st.offer; if (offer === W) W.forEach((i) => H.remember('doodle', WORDS[i])); heard = {}; allIn = 0; wipe(st.key); H.put(Object.assign(turn(), { offer, t0: H.now(), w: undefined, mask: undefined, used: undefined })); }
  // Skip player. If somebody has guessed it already the round is over instead, and they keep their points: the same as when the artist leaves.
  const skip = () => { const st = H.st(); if (st.phase === 'draw' && Object.keys(st.got || {}).length) finish(); else pass(); };
  const drawFor = () => (H.st().tw === 'rush' ? D.quickSeconds : D.drawSeconds) * 1000;
  function draw(w) {
    const st = H.st(), more = {}; allIn = 0;
    // Four at a time: whoever has left makes place for somebody who's here, before the first line.
    if (st.all) { const C = crewOf(st), up = H.around(H.joined()), L = gather(C.filter((p) => up.includes(p)), C.length, C); if (L.length) Object.assign(more, { crew: L, turn: L[0] }); }
    else if (st.tw === 'relay') { const L = H.around(H.joined().filter((p) => p !== st.turn)).sort(() => Math.random() - .5).slice(0, Math.max(0, Math.min(D.relayArtists - 1, H.joined().length - 3))); if (L.length) Object.assign(more, { crew: [st.turn].concat(L), leg: 0, legT: H.now() }); }
    H.put(Object.assign(more, { phase: 'draw', duel: H.around(H.joined().filter((p) => p !== st.turn)).length === 1 && !more.crew ? 1 : undefined, w, offer: H.st().offer, used: '', mask: hide(WORDS[w].text), t0: H.now(), limit: drawFor() }));
  }
  // A letter shows up now and then, for whoever is stuck. Short words get fewer.
  function hint(now) {
    const st = H.st(), t = WORDS[st.w].text.toUpperCase(), most = letters(t) < 4 ? 0 : letters(t) < 6 ? 1 : 2, due = D.hints.filter((x) => now > st.t0 + st.limit * x).length;
    if (st.used.length >= Math.min(most, due)) return; const L = [...new Set(t.replace(/[^A-Z]/g, ''))].filter((c) => !st.used.includes(c)).sort((a, b) => t.split(a).length - t.split(b).length); if (L.length < 2) return;
    const once = L.filter((c) => t.split(c).length === t.split(L[0]).length), used = st.used + once[Math.floor(Math.random() * once.length)]; H.put({ used, mask: hide(t, used) });
  }
  function hear() {
    const st = H.st(), word = WORDS[st.w], a = H.ans()[st.key] || {}, got = Object.assign({}, st.got); let said = Object.values(st.said || {}), any = false;
    Object.entries(a).filter(([p, v]) => v && v.tk === st.tk && v.text && !artist(st, p) && !got[p] && heard[p] !== v.t && H.joined().includes(p) && v.t <= st.t0 + st.limit + 300).sort((x, y) => x[1].t - y[1].t).forEach(([p, v]) => {
      heard[p] = v.t; const k = judgeGuess(v.text, word); if (said.some((x) => x.p === p && x.t === v.t)) return; any = true;
      if (k === 2) got[p] = guessPays(v.t - st.t0, st.limit, D) + (Object.keys(got).length ? 0 : D.first);
      said = said.concat(k === 2 ? { p, k, t: v.t } : { p, k, t: v.t, x: String(v.text).slice(0, 28) }).slice(-12);
    });
    // Whoever got it has one thing to throw at the drawing. With two players it's the artist who has it.
    const may = (p, k) => got[p] || (st.duel && p === st.turn && DUEL.includes(k)), mess = messOf(st); Object.entries(a).forEach(([p, v]) => { const k = v && v.tk === st.tk && String(v.text).charAt(0) === '*' ? v.text.slice(1) : ''; if (!HAVOC[k] || !may(p, k) || mess.some((m) => m.p === p) || !H.joined().includes(p)) return; any = true; const q = st.all ? target(Object.assign({}, st, { mess })) : undefined; mess.push({ p, k, t: H.now(), q }); said = said.concat({ p, k: 3, t: v.t, x: k, q }).slice(-12); });
    if (any) H.put({ got, said, mess }); return any;
  }
  const guessers = () => { const st = H.st(), up = H.around(H.joined().filter((p) => !artist(st, p))); return [...new Set(up.concat(Object.keys(st.got || {})))]; };
  function finish() {
    const st = H.st(), got = st.got || {}, n = Object.keys(got).length, all = guessers().length, pts = Object.assign({}, got), word = st.phase === 'draw' ? WORDS[st.w].text : '', pay = artistPays(n, all, D);
    if (pay) crewOf(st).forEach((p) => { if (H.joined().includes(p)) pts[p] = pay; });
    const first = Object.keys(got).sort((a, b) => got[b] - got[a])[0]; // the first one always has the most
    H.setPts(st.key, pts); H.finished(st.key, Object.assign(word ? { t: word, a: crewOf(st), tk: st.tk, all: st.all } : {}, first ? { b: D.first, to: [first] } : {}));
    H.put({ phase: 'done', word, of: all, pay, limit: 0, t0: H.now(), mask: word.toUpperCase() });
  }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; }
    if (!['pick', 'draw'].includes(st.phase)) return;
    const here = (st.all ? crewOf(st) : [st.turn]).some((p) => H.joined().includes(p) && H.awake(p));
    if (st.phase === 'pick') {
      if (!H.joined().length) return; if (!here) { if (!st.turn || now > st.t0 + 1500) pass(); return; }
      const a = H.ans()[st.key] || {}, o = Object.values(st.offer), v = (st.all ? crewOf(st) : [st.turn]).map((p) => a[p]).filter((x) => x && x.tk === st.tk && o[+x.text] !== undefined).sort((x, y) => x.t - y.t)[0], i = v ? +v.text : NaN; // with four artists the first tap picks it for all of them
      if (o[i] !== undefined) draw(o[i]); else if (now > st.t0 + st.limit + 700) draw(o[Math.floor(Math.random() * o.length)]); return;
    }
    if (hear()) return; const n = Object.keys(st.got || {}).length;
    if (st.crew && !st.all && (!here || now > st.legT + D.relaySeconds * 1000)) { // the pencil goes to the next artist who's still there
      const C = crewOf(st); for (let i = 1; i <= C.length; i++) { const p = C[(st.leg + i) % C.length]; if (p !== st.turn && H.joined().includes(p) && H.awake(p)) return H.put({ turn: p, leg: st.leg + i, legT: now }); }
    }
    if (!here) return n ? finish() : pass(); // the artist left
    if (st.tw === 'mayhem') { const L = messOf(st), last = L.filter((m) => !m.p).pop(); if (now > (last ? last.t : st.t0 - 2000) + D.mayhemSeconds * (st.all ? 500 : 1000) && now < st.t0 + st.limit - 3000) { const K = KINDS.filter((k) => !last || k !== last.k); return H.put({ mess: L.concat({ p: '', k: K[Math.floor(Math.random() * K.length)], t: now, q: st.all ? target(st) : undefined }).slice(-30) }); } }
    const L = guessers(); if (now > st.t0 + st.limit + 900) return finish(); // the last guesses need a moment to arrive
    if (L.length && L.every((p) => st.got[p])) { allIn = allIn || now; if (now > allIn + 1100) finish(); return; } allIn = 0; hint(now);
  }

  /* ---------- the screen ---------- */
  let S = [], laid = '', was = {}, loud = { i: 0, t: 0 }; // S = the papers that are up: one, or one for each of the people who draw the same word
  const box = (q) => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); }, inner = (r) => r && r.width && { left: r.left + r.width * .04, right: r.right - r.width * .04, top: r.top + r.height * .04, bottom: r.bottom - r.height * .04 };
  const paint = makePaint({ after: $('deco'), calm: H.calm, size: () => Math.min(innerWidth, innerHeight) * .034, keep: () => [...S.map((s) => inner(s.el.getBoundingClientRect())), ...[...document.querySelectorAll('.dq figcaption')].map((e) => e.getBoundingClientRect()), box('#dtop'), box('.dd .eyebrow'), box('#dcap'), box('.dfeed.done')] });
  const wall = makeWall(H, paint); // the gallery after the last drawing
  const any = () => 1 + Math.floor(Math.random() * 7); // a color that isn't black, brown or white
  // The pencil that follows the line, and a sound for every stroke.
  function drawn(s, what, l, x, y) {
    const { el, pen: p, paper } = s, t = performance.now(), mute = loud.i !== s.i && t - loud.t < 700; if (!mute) loud = { i: s.i, t }; // four pencils at once are only noise, so one of them is heard at a time
    if (what === 'undo' || what === 'clear') { if (!mute) H.sfx(what === 'undo' ? 'undo' : 'crumple'); return; }
    if (!mute) H.pen(l.c, y); el.style.setProperty('--ink', COLORS[l.c]);
    // The longer the line, the more paint flies off it.
    s.far += what === 'down' ? 60 : Math.hypot(x - s.x, y - s.y); s.x = x; s.y = y; if (s.far > 130 * S.length) { s.far = 0; const r = el.getBoundingClientRect(); paint.fling(r.left + across(x, paper.wide()) * r.width, r.top + y / SIDE * r.height, l.c); }
    p.style.setProperty('--ink', COLORS[l.c]); p.classList.toggle('rub', l.c === RUBBER); p.style.transform = `translate(${across(x, paper.wide()) * 100}%,${y / SIDE * 100}%)`; p.classList.add('on'); clearTimeout(s.idle); s.idle = setTimeout(() => p.classList.remove('on'), 900);
  }
  function build(el, s) {
    was = {}; laid = ''; paint.clear();
    el.innerHTML = `<div class="dd"><p class="eyebrow"><b>${H.NAMES.doodle}</b> ${H.st().all ? 'Round' : 'Drawing'} ${s.n} of ${s.of}${H.level()}${H.badge()}</p><div class="dcell" id="dcell"></div><div class="dcap" id="dcap"></div><div class="dside" id="dside"><div class="dtop" id="dtop"></div><div class="dfeed" id="dfeed"></div><div class="dcrowd" id="dcrowd" aria-hidden="true"></div></div></div>`;
    papers();
    // Paint keeps flying while somebody picks a word. In the last 15 seconds everything moves faster.
    const me = $('dcell'), tick = setInterval(() => { if (!me.isConnected) { clearInterval(tick); return; } const st = H.st(), r = S[Math.floor(Math.random() * S.length)].el.getBoundingClientRect(); me.closest('.dd').classList.toggle('hot', st.phase === 'draw' && !!st.limit && H.now() > st.t0 + st.limit - 15000); if (st.phase === 'pick') paint.fling(r.left + r.width / 2, r.top + r.height / 2, any()); }, 700);
  }
  // One paper as big as it gets, or four of them with the names of the artists. It starts over when other people draw.
  function papers() {
    const st = H.st(), L = sheets(st), sig = st.all ? L.map((x) => x.p).join() : '1'; if (laid === sig) return; laid = sig; S.forEach((s) => s.paper.stop());
    const one = (x) => `<div class="dpaper"${x.i ? '' : ' id="dpaper"'}><canvas${x.i ? '' : ' id="paper"'}></canvas><div class="dpen"><svg viewBox="0 0 100 100"><g transform="scale(.3)">${PENCIL_MAN}</g></svg></div><div class="dwait">${PENCIL}</div></div>`;
    $('dcell').innerHTML = st.all ? `<div class="dfour" data-k="${L.length}" style="--k:${L.length}">${L.map((x) => `<figure class="dq"><div class="dqc">${one(x)}</div><figcaption>${H.who(x.p)}</figcaption></figure>`).join('')}</div>` : one(L[0]); $('dcell').closest('.dd').classList.toggle('four', !!st.all);
    S = [...$('dcell').querySelectorAll('.dpaper')].map((el, i) => { const s = { i, el, pen: el.querySelector('.dpen'), wait: el.querySelector('.dwait'), idle: 0, far: 0, x: 0, y: 0 }; s.paper = makePaper(el.querySelector('canvas'), { drawn: (...a) => drawn(s, ...a), turned: (wide) => el.classList.toggle('wide', wide) }); return s; }); // wide when it's drawn on a phone held sideways
  }
  const tiles = (m) => `<div class="dmask" style="--n:${Math.max(...m.split(' ').map((w) => w.length))}">${m.split(' ').map((w, n) => `<span>${[...w].map((c, i) => `<i style="--i:${n * 3 + i}" class="${c === '_' ? 'off' : /[A-Z0-9]/.test(c) ? '' : 'mark'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('')}</div>`;
  const set = (e, h) => { if (e._h === h) return false; e._h = h; e.innerHTML = h; return true; };
  const rise = (e, i = 0) => { if (!H.calm) e.animate([{ transform: 'translateY(60%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: i * 70, easing: H.SETTLE, fill: 'backwards' }); };
  // Everybody who guesses stands along the bottom, moving to the music. A guess makes them hop, and whoever got it keeps jumping.
  function crowd(st, got) {
    const e = $('dcrowd'); if (st.phase === 'done') return; e._n = null; e.hidden = false; const L = H.joined().filter((p) => !artist(st, p)), sig = L.join(); if (e._s !== sig) { e._s = sig; e.innerHTML = L.map((p, i) => `<span data-p="${esc(p)}" style="--i:${i % 5}">${H.face(p, 'stand')}</span>`).join(''); e.style.setProperty('--n', Math.min(10, Math.max(5, L.length))); }
    [...e.children].forEach((c) => c.classList.toggle('yes', !!got[c.dataset.p]));
  }
  const faceOf = (p) => [...$('dcrowd').children].find((e) => e.dataset.p === p);
  // A guess flies up out of the face of whoever typed it.
  function fly(e, p) {
    const f = faceOf(p); if (H.calm || !f) return rise(e); const a = f.getBoundingClientRect(), b = e.getBoundingClientRect(), v = f.firstChild;
    e.animate([{ transform: `translate(${a.left + a.width / 2 - b.left}px,${a.top - b.top}px) scale(.2)`, opacity: 0, transformOrigin: '0 50%' }, { transform: 'none', opacity: 1, transformOrigin: '0 50%' }], { duration: 520, easing: H.SETTLE, fill: 'backwards' });
    if (v) v.animate([{ transform: 'none' }, { transform: 'scale(1.15,.8)', offset: .15 }, { transform: 'translateY(-70%) scale(.95,1.1) rotate(8deg)', offset: .45 }, { transform: 'scale(1.12,.86)', offset: .8 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
  }
  function live() {
    const st = H.st(), top = $('dtop'), feed = $('dfeed'); if (!top) return; const fresh = was.phase !== st.phase || was.tk !== st.tk, first = !was.phase; was.phase = st.phase; was.tk = st.tk;
    papers(); sheets(st).forEach(({ i, key }) => {
      const s = S[i]; s.wait.hidden = st.phase !== 'pick'; s.paper.all(inkText(H.ans()[inkAt(key)], st.tk), first); s.paper.fade(st.tw === 'fade' && st.phase === 'draw');
      s.el.classList.toggle('turning', st.tw === 'spin' && st.phase === 'draw'); if (st.phase === 'draw') havoc(s.el, st, H.now(), { calm: H.calm, q: st.all ? i : undefined, told: (m, h) => H.sfx(h.sound) });
    });
    // Who draws after this. When that's several people it's a list instead of a sign.
    const N = String(st.nx || '').split(',').filter((p) => p && p !== st.turn && H.joined().includes(p)), nx = N[0] || '', soon = (t) => (N.length > 1 ? `<div class="dsoon"><small>${t}</small><b>${N.map((p) => H.nameOf(p)).join(', ')}</b></div>` : ''), all = !!st.all, C = crewOf(st);
    const turnSign = (label) => sign({ face: H.face(st.turn), name: H.nameOf(st.turn), label, next: N.length === 1 && H.who(nx) }) + soon('Drawing next');
    if (st.phase === 'pick' && all) H.caller.call({ key: `${st.key}|${st.tk}`, many: C.map((p) => ({ face: H.face(p, 'cheer'), name: H.nameOf(p) })), line: C.length === 2 ? 'You’re both drawing!' : 'You’re all drawing!' }, H.now() - st.t0 > 1500);
    else if (st.phase === 'pick' && st.turn) H.caller.call({ key: `${st.key}|${st.tk}`, face: H.face(st.turn, 'cheer'), name: H.nameOf(st.turn), line: nx ? `You’re drawing! Then ${H.nameOf(nx)}` : 'You’re drawing!' }, H.now() - st.t0 > 1500); else H.caller.clear(true);
    const by = `<b>${H.who(st.turn)}</b>`, got = st.got || {}, n = Object.keys(got).length;
    if (fresh && !first) { fadeFrom(top); fadeFrom(feed); } crowd(st, got);
    if (st.phase === 'pick') { set(top, all ? `<h1>They’re picking what to draw</h1>${soon('Drawing next')}` : st.turn ? turnSign('Picking what to draw') : '<h1>Waiting for players</h1>'); set(feed, ''); }
    if (st.phase === 'draw') {
      set(top, all ? `${tiles(st.mask)}${soon('Drawing next')}` : `${turnSign('Drawing now')}${tiles(st.mask)}`); if (!fresh && (was.mask !== st.mask || was.turn !== st.turn)) H.sfx(was.mask !== st.mask ? 'ding' : 'baton'); was.mask = st.mask; was.turn = st.turn;
      const L = Object.values(st.said || {}).slice(-12), old = new Set([...feed.children].map((e) => e.dataset.id)), sig = L.map((x) => x.p + x.t).join();
      if (feed._s !== sig || fresh) {
        feed._h = feed._s = sig; const at = new Map([...feed.children].map((e) => [e.dataset.id, e.getBoundingClientRect().top]));
        feed.innerHTML = L.map((x) => `<p data-p="${esc(x.p)}" data-id="${esc(x.p)}${x.t}" class="${['', 'near', 'yes', 'threw'][x.k]}">${H.who(x.p)} <span>${x.k === 2 ? 'got it!' : x.k === 3 ? (all && C[x.q] ? HAVOC[x.x].hit(H.nameOf(C[x.q])) : HAVOC[x.x].did) : esc(x.x)}</span>${x.k === 1 ? '<em>So close!</em>' : ''}</p>`).join('');
        [...feed.children].forEach((e) => { const id = e.dataset.id; if (!old.has(id)) { if (first) return; fly(e, e.dataset.p); } else if (!H.calm) { const d = at.get(id) - e.getBoundingClientRect().top; if (Math.abs(d) > 1) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 450, easing: H.SETTLE }); } });
        const news = L.filter((x) => !old.has(x.p + x.t)); if (!first && news.length) { if (news.some((x) => x.k === 2)) { H.sfx('bells'); H.boom('.dfeed .yes:last-of-type', 46, 1.4); const f = faceOf(news.filter((x) => x.k === 2).pop().p); if (f) paint.burst(f.getBoundingClientRect(), 9, 1); } else if (news.every((x) => x.k < 3)) H.sfx(news.some((x) => x.k) ? 'sparkle' : 'pop'); }
      }
    }
    if (st.phase === 'done') {
      const L = Object.entries(got).sort((a, b) => b[1] - a[1]), h = `${st.word ? `<p class="dwho">${all ? '<b>They all</b>' : st.crew ? `<b>${crewOf(st).map((p) => H.nameOf(p)).join(', ').replace(/, ([^,]*)$/, ' & $1')}</b>` : by} drew</p><h1 class="dword${st.word.length > 17 ? ' long' : ''}" style="--n:${Math.max(...st.word.split(' ').map((w) => w.length))};--t:${st.word.length}">${esc(st.word)}</h1>` : '<h1>On to the next one</h1>'}<p class="dsum"><span>${!st.word ? '' : n ? (n === st.of ? 'Everybody got it!' : `${n} of ${st.of}<i> got it</i>`) : 'Nobody got it'}</span><b class="dnx" id="dnx"></b></p>`;
      if (set(top, h)) { S.forEach((s) => letGo(s.el)); [...top.children].forEach(rise); if (!first && st.word) { H.sfx(n ? 'toot' : 'time'); paint.clear(); if (n) { H.boom(all ? '#dcell' : '#dpaper', 110, 2.1); S.forEach((s) => paint.burst(s.el.getBoundingClientRect(), all ? 6 : 16, 1.3)); } } }
      const rows = (st.pay ? (all ? [['', st.pay, 1]] : C.map((p) => [p, st.pay, 1])) : []).concat(L), r = rows.map(([p, v, a]) => `<p class="${a ? 'art' : p && H.isMe(p) ? 'mine' : ''}">${p ? H.who(p) : 'Every artist'}<b>+${fmt(v)}</b></p>`).join('');
      if (set(feed, r)) { feed._s = ''; [...feed.children].forEach((e, i) => rise(e, i + 2)); }
      // Who draws after this, where the players stood. A long list of points goes first: then it's a small one beside the count. (offsetTop, because the rows are still sliding in.)
      const c = $('dcrowd'); feed.className = `dfeed done${rows.length > (all ? 5 : 9) ? ' lots' : ''}`; if (c._n !== N.join()) { c._n = N.join(); c._s = null; c.innerHTML = N.length > 1 ? soon('Drawing next') : nx ? sign({ face: H.face(nx), name: H.nameOf(nx), label: 'Draws next' }) : ''; c.hidden = false; if (nx) { rise(c, 6); H.later(80, () => { if (!c.isConnected || !c._n) return; const d = $('dside'), low = (e) => e.offsetTop + e.offsetHeight; c.hidden = false; c.hidden = low([...feed.children].filter((e) => e.offsetHeight).pop() || feed) > low(feed) + 2 || low(c) > low(d) + 2; $('dnx').innerHTML = !c.hidden ? '' : N.length > 1 ? `Next: ${N.map((p) => H.nameOf(p)).join(', ')}` : `Next ${H.who(nx)}`; }); } }
    }
    // Beside a wide paper there's little room, so the word goes under it, like the name of a painting (doodle.css shows one or the other).
    const t = st.phase === 'draw' ? st.mask : st.phase === 'done' ? st.word || '' : '', cap = $('dcap'), m = Math.max(...t.split(' ').map((w) => w.length), t.length > 18 ? Math.ceil(t.length / 2) + 3 : t.length); cap.closest('.dd').classList.toggle('lengthy', t.length > 18); cap.closest('.dd').classList.toggle('endless', t.length > 30); cap.style.setProperty('--m', Math.max(m, 5)); cap.style.setProperty('--t', t.length || 1);
    set(cap, !t ? '' : st.phase === 'draw' ? tiles(t) : `<h1>${esc(t)}</h1>`);
    feed.className = `dfeed ${st.phase}${feed.children.length > (all && st.phase === 'done' ? 5 : 9) ? ' lots' : ''}`; S.forEach((s) => s.el.classList.toggle('won', st.phase === 'done' && n > 0));
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  let plan = {};
  // A sketch from the opening screen, whatever the word is.
  function sketchOf() {
    const pen = makePen(), s = document.createElementNS('http://www.w3.org/2000/svg', 'path'), d = DOODLES[Math.floor(Math.random() * DOODLES.length)], k = SIDE / 100;
    return d.d.map((x) => { s.setAttribute('d', x); const n = s.getTotalLength(), p = s.getPointAtLength(0); let t = pen.down(d.c, 0, p.x * k, p.y * k); for (let i = 2; i <= n; i += 2) { const q = s.getPointAtLength(i); t += pen.to(q.x * k, q.y * k); } return t; }).join('');
  }
  function bot(p, now, due) {
    const st = H.st(); if (H.type() === 'ending') return wall.bot(p, now, due);
    if (st.phase === 'pick') return (st.all ? p === crewOf(st)[1] : p === st.turn) && due(st.tk, 1500, 4000) ? { tk: st.tk, t: now, text: String(Math.floor(Math.random() * 3)) } : null;
    if (st.phase !== 'draw') return null;
    const my = sheets(st).find((x) => x.p === p);
    if (my) { const w = plan[my.i] && plan[my.i].tk === st.tk ? plan[my.i] : (plan[my.i] = { tk: st.tk, n: 0, L: pieces(sketchOf()) }); if (w.n < w.L.length && due(`${my.key}${st.tk}ink${w.n}`, 250, 420)) H.ink(my.key, { [`a${String(w.n).padStart(4, '0')}`]: { tk: st.tk, t: now, text: w.L[w.n++] } }); return null; }
    if (artist(st, p)) return null; if (st.got[p]) return due(`${st.tk}${p}throw`, 1500, 9000) ? { tk: st.tk, t: now, text: `*${KINDS[Math.floor(Math.random() * KINDS.length)]}` } : null; const n = (heard[p] && Object.values(st.said).filter((x) => x.p === p).length) || 0; if (!due(`${st.tk}${p}${n}${heard[p] || ''}`, 4000, 26000)) return null;
    return { tk: st.tk, t: now, text: Math.random() < .45 ? WORDS[st.w].text : WORDS[Math.floor(Math.random() * WORDS.length)].text };
  }
  return { is: isQuick, all: QUICK, start, finish, ref, build, live, bot, racing: (st) => ['draw', 'vote'].includes(st.phase), more: (st) => st.phase === 'vote', asks: (st) => (st.phase === 'vote' ? 'Count the votes now?' : ''), wall, skips: (st) => ['pick', 'draw'].includes(st.phase), skip, artists };
}
