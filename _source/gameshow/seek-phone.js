// Seek on a phone in the shared room: the scene to drag around in, the clue, and the taps.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, setInterval, performance } from './pause.js';
import { cluesFor, clueText, pictureOf, hintFor, sceneOf, fits, foundIn, wrongIn, packed, seekPoints, wasFirst, rulesAt } from './seek-rules.js';
import { makeView } from './seek-view.js';
import { makeMess, troubleFor } from './seek-chaos.js';
import { minus, plus, zoomers } from './zoom-buttons.js';
import { noSwipeBack } from './edge.js';

export function makeHunt(P) {
  const { G, fmt, big } = P, state = () => { const st = P.st(); if (st) T = rulesAt(G.seek, st); return st; }, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let T = G.seek; // the numbers for this round's level
  let mess = null, hit_ = '', said = 0; // the mess over the picture, the clue that has had its trouble, and when it came
  let ends = null, view = null, zero = {}, off = 0, spotted = {}, was = '', ran = {}, busy = false; // off = when a wrong tap has been sat out. spotted = what this phone found, by clue
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const list = () => { const v = P.mine(), st = state(); return v && v.tk === st.tk ? foundIn(v.text) : []; }, mine = (n) => { const s = list()[n]; return typeof s === 'number' ? s : null; };
  const wrong = () => { const v = P.mine(), st = state(); return v && v.tk === st.tk ? wrongIn(v.text) : []; }; // calls that weren't right, in No-show
  const clues = (st) => cluesFor(st.r.w, st.r.seed, T.clues, st.tw, T.ask), bluffing = (st) => st.tw === 'gone' && st.n <= clues(st).findIndex((q) => q.gone), lead = (st) => (st.n ? T.leadSeconds : T.firstSeconds) * 1000;
  // This phone counts by itself from the moment the clue is up, so a slow connection never costs a second.
  const since = () => { const st = state(), k = `${st.at}|${st.n}|${st.t0}`; if (zero.k !== k) zero = { k, t: performance.now() + st.t0 + lead(st) - P.now() }; return (performance.now() - zero.t) / 1000; };
  const up = () => { const st = state(); return !!st && ['look', 'show'].includes(st.phase); }, hunting = () => { const st = state(); return !!st && st.phase === 'look' && mine(st.n) === null && since() >= 0; };

  function done(base) {
    const st = state(), L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), art = P.art; if (!r) return { key: `${base}|done`, html: big(art, 'Next round!') };
    return { key: `${base}|done`, html: big(art, r.n ? (r.n === T.clues ? 'You found them all!' : `${r.n} of ${T.clues} found`) : 'None this time', r.p ? `+${fmt(r.p)} points${r.top ? '. The sharpest eyes!' : ''}` : 'Next round!') };
  }
  function view_(base) {
    const st = state(); if (st.phase === 'done') { if (mess) { mess.stop(); mess = null; } if (view) { view.stop(); view = null; } return done(base); }
    return {
      key: `${base}|hunt${st.tk}`,
      html: '<div class="hunt" id="hunt"><div class="hbox" id="hbox"><canvas id="hv"></canvas></div><div class="hq" id="hq"><p id="hs"></p><div class="hdots" id="hd" aria-hidden="true"></div><h1 id="hc"></h1><button type="button" id="hno" hidden></button><p id="hh"></p></div><div class="hz" id="hz">' + plus + minus + '</div></div>',
      bind, live
    };
  }
  function bind() {
    if (mess) mess.stop(); if (view) view.stop(); const st = state(); hit_ = ''; off = 0; spotted = {}; was = ''; ran = {}; busy = false; $('hno').onclick = call;
    // The page only draws again when something happens in the room. The hint, and the picture that goes away, come from the clock.
    noSwipeBack($('hunt')); const box = $('hunt'), tick = setInterval(() => { if (box.isConnected) live(); else clearInterval(tick); }, 200);
    // What lies over the picture: the clue at the top, and the host's bar or the Board button at the bottom, or at the side when an iPhone is held sideways.
    const barred = () => document.documentElement.classList.contains('seat'), low = matchMedia('(max-height:500px) and (min-aspect-ratio:1/1)');
    const lid = () => { const c = $('hq'); return c ? c.offsetTop + c.offsetHeight + 8 : 0; }, foot = () => (barred() && !low.matches ? 78 : 0), side = () => (barred() && low.matches ? 108 : 0);
    view = makeView($('hv'), { now: P.now, calm, tap, lid, foot, side, seen: () => !document.documentElement.classList.contains('see') }); if (/[?&]demo/.test(location.search)) { window.__seek = view; window.__mess = () => mess; } // a rehearsal can be played by a test
    view.show(sceneOf(st.r.w, st.r.seed, T.clues, st.tw, T.ask), st.tw, clues(st)[st.n].at, st.n === 0 && P.now() - st.t0 < 1500);
    ends = zoomers($('hz'), (n) => view.step(n), () => view.ends());
    mess = makeMess($('hbox'), { calm, tone: P.tone, buzz, view: () => view, place: () => st.r.w }); if (st.tw === 'storm') mess.storm(true);
    document.onkeydown = document.onkeydown || ((e) => { const d = { ArrowLeft: [-160, 0], ArrowRight: [160, 0], ArrowUp: [0, -160], ArrowDown: [0, 160] }[e.key]; if (d && view && $('hv')) { e.preventDefault(); view.move(...d); } });
  }
  function tap(L, x, y) {
    const st = state(); if (!st || st.phase !== 'look' || mine(st.n) !== null || busy || performance.now() < off) return; const q = clues(st)[st.n], hit = L.filter((it) => fits(it, q.c)).pop();
    // Runaway: the first time you're on to it, it's off.
    if (q.to >= 0 && !ran[st.n] && (hit || view.near(q.at, x, y))) { const n = st.n; ran[n] = 1; busy = true; buzz([30, 30, 30, 30, 30]); P.tone([523, 784, 1175]); view.run(q.at, q.to, () => { busy = false; const s = state(); if (view && s && s.phase === 'show' && s.n === n) view.spot(q.to); }); return; }
    if (!hit) { off = performance.now() + T.wrong * 1000; view.puff(x, y, false); buzz([40, 30, 40]); P.tone([196]); const b = $('hbox'); $('hunt').style.setProperty('--off', `${T.wrong}s`); b.classList.remove('off'); void b.offsetWidth; b.classList.add('off'); setTimeout(() => b.classList.remove('off'), T.wrong * 1000); return; }
    spotted[st.n] = hit.i; view.mark(hit.i); view.puff(x, y, true); buzz([40, 40, 120]); P.tone([523, 659, 784, 1047]);
    mark(true);
  }
  // Found it, or called it: the time goes to the room. A wrong call goes too.
  function mark(good) { const st = state(), F = list().slice(0, st.n), X = wrong(); while (F.length < st.n) F.push(null); if (good) F.push(Math.max(.1, since())); else X[st.n] = true; P.send({ tk: st.tk, t: P.now(), text: packed(F, Array.from(X, Boolean)) }); }
  // No-show: 'It isn't here.'
  function call() {
    const st = state(); if (!st || st.phase !== 'look' || !bluffing(st) || since() < T.callSeconds || mine(st.n) !== null || wrong()[st.n]) return;
    if (clues(st)[st.n].gone) { buzz([40, 40, 120]); P.tone([523, 659, 784, 1047]); } else { buzz([40, 30, 40]); P.tone([196]); } mark(!!clues(st)[st.n].gone); live();
  }
  // Trouble comes once a clue, when the big screen says so, and it ends at the same moment on every phone.
  function trouble(st, s) {
    const id = `${st.at}|${st.n}`; if (st.phase !== 'look' || s !== null) { if (mess.kind) mess.clear(); return; }
    const F = st.fuss, left = F && F.n === st.n ? T.troubleSeconds - (P.now() - F.t) / 1000 : 0; if (hit_ === id || busy || left < 1.5) return; hit_ = id; const k = troubleFor(st, T, clues(st)[st.n].c); if (k && mess.start(k, left, st.r.seed * 5 + st.n)) said = performance.now();
  }
  const set = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  // Who's still looking, for whoever is done: 'Still looking: Ana, Ben and 4 more'.
  const others = (st) => { const [n, L = ''] = String(st.left || '').split('|'), W = Number(n) === st.n ? L.split(',').filter((p) => p && p !== P.me).map((p) => P.nameOf(p)) : []; return !W.length ? '' : `Still looking: ${W.length < 4 ? W.join(', ').replace(/, ([^,]*)$/, ' & $1') : `${W.slice(0, 2).join(', ')} and ${W.length - 2} more`}`; };
  // What this round has brought so far, for the points at the top. The bonus for the best of the round comes at the end.
  function sofar() { const st = state(); if (!st || st.try || !up()) return 0; const X = wrong(), C = clues(st), g = st.tw === 'gone' ? C.findIndex((q) => q.gone) : -1; return Math.max(0, C.reduce((a, _, i) => a + seekPoints(mine(i), T) + (wasFirst(st, i, P.me) ? T.ahead : 0) - (g >= 0 && X[i] ? T.wrongCall : 0), 0)); }
  function live() {
    const st = state(); if (!$('hunt') || !view || !up()) return; ends(); const C = clues(st), q = C[st.n], s = mine(st.n), out = st.phase === 'show', text = clueText(q.c), sig = `${st.n}|${st.phase}`; trouble(st, s); $('hbox').classList.toggle('flashes', st.tw === 'grey' && !out && s === null);
    if (was !== sig) { const fresh = !!was; was = sig; off = 0; $('hbox').classList.remove('off'); if (out && fresh) P.near(mine(st.n) !== null ? 'good' : 'time'); if (out) { if (!busy) view.spot(spotted[st.n] !== undefined ? spotted[st.n] : ran[st.n] ? q.to : q.at); } else { view.mark(-1); view.spot(-1); if (st.n || since() < 1.5) P.tone([659, 880]); } $('hq').classList.toggle('found', false); $('hq').classList.toggle('out', out); if (!calm && !out) $('hc').animate([{ transform: 'translateY(.4em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' }); }
    const Q = text[0].toUpperCase() + text.slice(1), glance = st.tw === 'peek' && !out && s === null ? (since() < T.peekSeconds ? 2 : 1) : 0, stuck = !out && s === null && T.hintSeconds > 0 && since() > T.hintSeconds;
    set('hs', s !== null ? `<b>${wasFirst(st, st.n, P.me) ? 'First! Found it' : q.gone ? 'Bluff called' : ran[st.n] ? 'Caught it' : 'Found it'} in ${s.toFixed(1)} s</b> +${fmt(seekPoints(s, T) + (wasFirst(st, st.n, P.me) ? T.ahead : 0))}` : out ? `<b>${q.gone ? 'It was a bluff!' : 'There it was!'}</b>` : ran[st.n] ? `${P.badge()}<b>It ran off!</b>` : `${P.badge()}I spy`); set('hc', glance ? (glance === 2 ? `this one${pictureOf(q.c, st.r.w)}` : 'what you just saw') : out && q.gone ? `${Q} was never there` : s !== null || out ? Q : text);
    const no = wrong()[st.n], b = $('hno'), can = bluffing(st) && !out && s === null; b.hidden = !can || since() < T.callSeconds; b.disabled = !!no; $('hq').classList.toggle('bluff', can); set('hno', no ? `It’s there! −${T.wrongCall}` : 'Not here!'); $('hq').classList.toggle('found', s !== null);
    set('hd', C.map((_, i) => `<i class="${mine(i) !== null ? 'got' : i < st.n || (i === st.n && out) ? 'miss' : i === st.n ? 'on' : ''}"></i>`).join(''));
    // A line under the clue, only when there's something to say.
    set('hh', out ? '' : mess.kind && performance.now() - said < 3500 ? T.trouble[mess.kind] : s !== null ? P.esc(others(st)) : busy ? 'Hey! It’s running!' : ran[st.n] ? 'Go after it!' : stuck && bluffing(st) ? 'Is it even there?' : stuck ? hintFor(view.scene, q.at, st.tw === 'flip') : st.hurry === st.n + 1 ? 'Somebody has it! Quick!' : '');
  }
  return { up, hunting, sofar, view: view_ };
}
