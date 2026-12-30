// Seek on the big screen: the scene, the clue, who has found it, and the referee. The hunting happens on the phones (seek-phone.js).
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for Tempo and Shade.
import { setInterval } from './pause.js';
import { QUICK, isQuick } from './quick-rules.js';
import { makeRows } from './quick.js';
import { PLACES, cluesFor, clueText, pictureOf, hintFor, sceneOf, foundIn, wrongIn, seekPoints, wasFirst, rulesAt } from './seek-rules.js';
import { makeView } from './seek-view.js';
import { troubleFor } from './seek-chaos.js';

export function makeSeek(H) {
  const rows = makeRows(H), { G, fmt } = H, $ = (id) => document.getElementById(id);
  let T = G.seek; // this round's numbers: see set()
  const set = (st) => { T = rulesAt(G.seek, st); };
  const list = (pid) => { const v = (H.ans()[H.st().key] || {})[pid]; return v && v.tk === H.st().tk ? foundIn(v.text) : []; };
  const got = (pid, n) => { const s = list(pid)[n]; return typeof s === 'number' ? s : null; }, clues = (st) => cluesFor(st.r.w, st.r.seed, T.clues, st.tw, T.ask);
  // The first clue of a round waits a little longer, so everybody can take in the scene.
  const lead = (st) => (st.n ? T.leadSeconds : T.firstSeconds) * 1000;

  /* ---------- the referee ---------- */
  function start(s, base) { set(base); if (s.r.tw) base.tw = s.r.tw; H.put(H.announce(Object.assign(base, { phase: 'look', r: s.r, n: 0, tk: H.tk(), limit: (T.firstSeconds + T.seconds) * 1000 })), true); }
  // Whoever was first is written down when the answer comes up, so every phone can say so. Not when there's nobody to beat, and not for a bluff: that has its own bonus.
  function show() {
    const st = H.st(); set(st); const F = H.joined().map((p) => [p, got(p, st.n)]).filter((x) => x[1] !== null), m = Math.min(...F.map((x) => x[1])), L = H.joined().length > 1 && !clues(st)[st.n].gone ? F.filter((x) => x[1] === m).map((x) => x[0]) : [];
    H.put(Object.assign({ phase: 'show', t0: H.now(), limit: T.showSeconds * 1000, left: undefined }, L.length ? { won: Object.assign({}, st.won, { [`c${st.n}`]: L.join() }) } : {}));
  }
  function onward() { const st = H.st(); if (st.n + 1 >= clues(st).length) finish(); else H.put({ phase: 'look', n: st.n + 1, t0: H.now(), limit: (T.leadSeconds + T.seconds) * 1000 }); }
  function finish() {
    const st = H.st(); set(st); const g = st.tw === 'gone' ? clues(st).findIndex((q) => q.gone) : -1, calls = H.joined().map((p) => got(p, g)).filter((s) => s !== null), quick = H.joined().length > 1 ? Math.min(...calls) : -1;
    // In No-show the first to call the bluff gets extra, and wrong calls cost.
    const L = H.joined().map((pid) => { const F = list(pid).slice(0, T.clues).filter((s) => s !== null), v = (H.ans()[st.key] || {})[pid], bad = st.tw === 'gone' && v && v.tk === st.tk ? wrongIn(v.text).slice(0, T.clues).filter(Boolean).length : 0; return { pid, n: F.length, s: Math.round(F.reduce((a, b) => a + b, 0) * 10) / 10, p: Math.max(0, F.reduce((a, s) => a + seekPoints(s, T), 0) + clues(st).filter((_, i) => wasFirst(st, i, pid)).length * T.ahead + (got(pid, g) === quick ? T.bluff : 0) - bad * T.wrongCall), none: !((H.ans()[st.key] || {})[pid] || {}).text }; });
    const good = L.filter((r) => r.n), top = Math.max(0, ...good.map((r) => r.p)), pts = {}, best = L.length > 1 ? good.filter((r) => r.p === top) : [];
    best.forEach((r) => { r.p += T.first; r.top = 1; }); good.forEach((r) => { pts[r.pid] = r.p; });
    good.sort((a, b) => b.p - a.p); good.forEach((r, i) => { r.place = i && good[i - 1].p === r.p ? good[i - 1].place : i + 1; });
    H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: PLACES[st.r.w].name }, best.length ? { b: T.first, to: best.map((r) => r.pid) } : {})); H.put({ phase: 'done', res: good.concat(L.filter((r) => !r.n)), limit: 0, t0: H.now() });
  }
  let allIn = '', since = 0, told = 0;
  function ref(now) {
    const st = H.st(); set(st); const over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; }
    if (st.phase === 'show') { if (over) onward(); return; } if (st.phase !== 'look') return;
    const L = H.around(), F = H.joined().map((p) => got(p, st.n)).filter((s) => s !== null), id = `${st.at}|${st.n}`;
    // Trouble, for everybody at once or for nobody: not anymore when somebody has it already.
    const after = L.length > 1 ? T.troubleAt : T.troubleAfter; if (after && !F.length && (!st.fuss || st.fuss.n !== st.n) && now > st.t0 + lead(st) + after * 1000 && troubleFor(st, T, clues(st)[st.n].c)) return void H.put({ fuss: { n: st.n, t: now } });
    if (now > st.t0 + st.limit + 900) return show(); // the last finds need a moment to arrive
    if (L.length && L.every((p) => got(p, st.n) !== null)) { if (allIn !== id) { allIn = id; since = now; } if (now > since + 700) show(); return; } allIn = '';
    // Once somebody has it, the others have a little longer.
    if (F.length && !st.hurry) { const to = lead(st) + (Math.min(...F) + T.moreSeconds) * 1000; if (to < st.limit) return void H.put({ hurry: st.n + 1, limit: Math.max(to, now - st.t0 + 3000) }); }
    else if (st.hurry && st.hurry !== st.n + 1) return void H.put({ hurry: undefined });
    // Once most of them have it, the last ones get a few seconds. Nobody with a find sits and waits for long.
    if (L.length > 2 && F.length * 5 >= L.length * 3 && st.last !== st.n + 1) return void H.put({ last: st.n + 1, limit: Math.min(st.limit, now - st.t0 + T.lastSeconds * 1000) });
    // Who's still looking, for the phones that are done.
    const left = F.length ? `${st.n}|${L.filter((p) => got(p, st.n) === null).join()}` : undefined; if (left !== st.left && now > told + 700) { told = now; H.put({ left }); }
  }

  /* ---------- the screen ---------- */
  let view = null, was = {};
  function build(el, s) {
    if (view) view.stop(); view = null; was = {};
    el.innerHTML = `<div class="sk"><canvas id="skv" aria-hidden="true"></canvas><div class="skc"><p class="eyebrow">${H.eyebrow()}</p><h1 id="skq"></h1><p class="skd" id="skd"></p></div><div class="skw" id="skw"></div></div>`;
    // The screen only draws again when something happens in the room. The hint, and the picture that goes away, come from the clock.
    const box = $('skq'), tick = setInterval(() => { if (box.isConnected && $('skq') === box) live(s); else clearInterval(tick); }, 250);
    view = makeView($('skv'), { now: H.now, calm: H.calm, wide: true, seen: H.seen, lid: () => { const c = document.querySelector('.skc'); return c ? c.offsetTop + c.offsetHeight + 12 : 0; } });
  }
  // No-show: until the one that's missing has been, every clue could be the bluff, so there are no hints.
  const bluffing = (st, C) => st.tw === 'gone' && st.n <= C.findIndex((q) => q.gone);
  const names = (L) => (L.length > 3 ? `${L.length} people` : L.map((p) => H.nameOf(p)).join(' & '));
  function live(s) {
    const st = H.st(), box = $('skq'); set(st); if (st.phase === 'done') { if (was.phase !== 'done') { was.phase = 'done'; results(s); } return; } if (!box || !view || !st.r) return;
    if (!was.up) { was.up = 1; view.show(sceneOf(st.r.w, st.r.seed, T.clues, st.tw, T.ask), ['flip', 'dark', 'rush'].includes(st.tw) ? st.tw : '', 0, !st.n && H.now() - st.t0 < 1500); }
    const C = clues(st), q = C[st.n], F = H.joined().map((pid) => ({ pid, s: got(pid, st.n) })).filter((x) => x.s !== null).sort((a, b) => a.s - b.s), t = H.now() - st.t0 - lead(st), glance = st.tw === 'peek' && st.phase === 'look' ? (t < T.peekSeconds * 1000 ? 2 : 1) : 0, sig = `${st.n}|${st.phase}|${glance}`;
    if (was.sig !== sig) {
      was.sig = sig; const text = clueText(q.c), out = st.phase === 'show'; box.innerHTML = glance ? (glance === 2 ? pictureOf(q.c, st.r.w) : 'I spy <b>what you just saw</b>') : out && q.gone ? `<b>${text[0].toUpperCase() + text.slice(1)}</b> was never there` : `${out ? '' : 'I spy '}<b>${out ? text[0].toUpperCase() + text.slice(1) : text}</b>`;
      if (out) { if (q.to >= 0 && F.length) view.run(q.at, q.to, null, true); view.spot(q.to >= 0 && F.length ? q.to : q.at); H.sfx(F.length ? 'toot' : 'time'); } else if (glance !== 1) { view.spot(-1); H.sfx('ding'); }
      if (!H.calm) box.animate([{ transform: 'translateY(.4em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: H.SETTLE });
    }
    const fuss = st.phase === 'look' && st.fuss && st.fuss.n === st.n && H.now() < st.fuss.t + T.troubleSeconds * 1000; if (fuss && was.fuss !== st.fuss.t) { was.fuss = st.fuss.t; H.sfx('time'); }
    $('skv').classList.toggle('flashes', st.tw === 'grey' && st.phase === 'look');
    const d = C.map((_, i) => `<i class="${i < st.n ? 'was' : i === st.n ? 'on' : ''}"></i>`).join('') + (st.phase === 'show' ? `<span>${F.length ? `${names(F.slice(0, 1).map((x) => x.pid))} ${q.gone ? 'called the bluff first' : `${st.tw === 'run' ? 'caught it' : 'found it'} first${st.won && st.won[`c${st.n}`] ? `, +${T.ahead}` : ''}`}` : q.gone ? 'Nobody called it' : st.tw === 'run' ? 'It got away' : 'Nobody found it'}</span>` : F.length ? `<span>${names(F.slice(0, 1).map((x) => x.pid))} ${st.tw === 'gone' ? 'has it' : st.tw === 'run' ? 'caught it' : 'found it'}! Who’s next?</span>` : fuss ? `<span>${T.trouble[troubleFor(st, T, q.c)].replace(/!.*/, '!')}</span>` : `<span>${T.hintSeconds && t > T.hintSeconds * 1000 ? bluffing(st, C) ? 'Is it even there?' : hintFor(sceneOf(st.r.w, st.r.seed, T.clues, st.tw, T.ask), q.at, st.tw === 'flip') : PLACES[st.r.w].name}</span>`);
    if ($('skd')._h !== d) { $('skd')._h = d; $('skd').innerHTML = d; }
    const h = F.map((x) => `<span>${H.who(x.pid)}<b>${x.s.toFixed(1)}</b></span>`).join(''), e = $('skw'); if (e._h !== h) { if (F.length > (was.f || 0) && st.phase === 'look') H.sfx('pop'); e._h = h; e.innerHTML = h; e.classList.toggle('many', F.length > 8); } was.f = F.length;
  }
  function results(s) {
    if (view) view.stop(); view = null; const st = H.st(), L = Object.values(st.res || {}), good = L.filter((r) => r.n), win = good.filter((r) => r.place === 1), all = T.clues;
    const head = !good.length ? 'Nobody found a thing' : L.length === 1 ? (good[0].n === all ? 'You found them all!' : `${good[0].n} of ${all} found`) : `${names(win.map((r) => r.pid))} had the sharpest eyes`, root = document.querySelector('.sk'); if (!root) return;
    root.className = 'qk seek'; root.innerHTML = `<p class="eyebrow">${H.eyebrow()}</p><div class="qmid"><h1 class="qh">${head}</h1><p class="qwas">${PLACES[st.r.w].name}</p><div class="qrows" id="qrows"></div></div>`;
    const most = Math.max(1, ...good.map((r) => r.p)); rows($('qrows'), L.map((r) => ({ pid: r.pid, place: r.place || '', none: !r.n, top: r.place === 1, w: (r.p || 0) / most * 100, val: r.p ? `+${fmt(r.p)}` : '0', sub: r.none ? 'Didn’t find any' : `${r.n} of ${all}` })));
    if (win.length && H.now() - st.t0 < 3000) { H.sfx('toot'); H.boom('.qrow.top', 90, 2); } else if (!win.length) H.sfx('time');
  }

  /* ---------- pretend players, for a rehearsal ---------- */
  function bot(p, now, due) {
    const st = H.st(); set(st); if (st.phase !== 'look' || got(p, st.n) !== null) return null; const s = (now - st.t0 - lead(st)) / 1000; if (!due(`${st.tk}${p}${st.n}`, lead(st) + 9000, lead(st) + (T.seconds - 12) * 1000)) return null;
    const L = list(p).slice(0, st.n); while (L.length < st.n) L.push(null); return { tk: st.tk, t: now, text: L.concat(Math.max(.5, s)).map((x) => (x === null ? '-' : x.toFixed(1))).join(',') };
  }
  // Next goes to the next clue, and from the last one to the scores.
  const nextIs = (st) => (st.phase === 'look' ? 'Show ›' : st.phase === 'show' ? 'Next ›' : ''), step = () => (H.st().phase === 'look' ? show() : onward());
  return { is: isQuick, all: QUICK, start, finish, ref, build, live, bot, nextIs, step, racing: (st, now) => st.phase === 'look' && now >= st.t0 + lead(st) };
}
