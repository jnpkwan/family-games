// Seek on a phone in the shared room: the scene to drag around in, the clue, and the taps.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { PLACES, cluesFor, clueText, pictureOf, hintFor, fits, foundIn, seekPoints } from './seek-rules.js';
import { makeView } from './seek-view.js';

export function makeHunt(P) {
  const { G, fmt, big } = P, T = G.seek, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let view = null, zero = {}, off = 0, spotted = {}, was = ''; // off = when a wrong tap has been sat out. spotted = what this phone found, by clue
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const list = () => { const v = P.mine(), st = P.st(); return v && v.tk === st.tk ? foundIn(v.text) : []; }, mine = (n) => { const s = list()[n]; return typeof s === 'number' ? s : null; };
  const clues = (st) => cluesFor(st.r.w, st.r.seed, T.clues), lead = (st) => (st.n ? T.leadSeconds : T.firstSeconds) * 1000;
  // This phone counts by itself from the moment the clue is up, so a slow connection never costs a second.
  const since = () => { const st = P.st(), k = `${st.at}|${st.n}|${st.t0}`; if (zero.k !== k) zero = { k, t: performance.now() + st.t0 + lead(st) - P.now() }; return (performance.now() - zero.t) / 1000; };
  const up = () => { const st = P.st(); return !!st && ['look', 'show'].includes(st.phase); }, hunting = () => { const st = P.st(); return !!st && st.phase === 'look' && mine(st.n) === null && since() >= 0; };

  function done(base) {
    const st = P.st(), L = Object.values(st.res || {}), r = L.find((x) => x.pid === P.me), art = P.art; if (!r) return { key: `${base}|done`, html: big(art, 'Next round!') };
    return { key: `${base}|done`, html: big(art, r.n ? (r.n === T.clues ? 'You found them all!' : `${r.n} of ${T.clues} found`) : 'None this time', r.p ? `+${fmt(r.p)} points${r.top ? '. The sharpest eyes!' : ''}` : 'Next round!') };
  }
  function view_(base) {
    const st = P.st(); if (st.phase === 'done') { if (view) { view.stop(); view = null; } return done(base); }
    return {
      key: `${base}|hunt${st.tk}`,
      html: '<div class="hunt" id="hunt"><div class="hq" id="hq"><p id="hs"></p><h1 id="hc"></h1></div><div class="hdots" id="hd"></div><div class="hbox" id="hbox"><canvas id="hv"></canvas></div></div>',
      bind, live
    };
  }
  function bind() {
    if (view) view.stop(); const st = P.st(); off = 0; spotted = {}; was = '';
    const bar = () => (document.documentElement.classList.contains('seat') && !matchMedia('(max-height:500px) and (min-aspect-ratio:1/1)').matches ? 78 : 0); // the host's bar and the Board button lie over the bottom of the picture
    view = makeView($('hv'), { now: P.now, calm, tap, foot: bar, seen: () => !document.documentElement.classList.contains('see') }); if (/[?&]demo/.test(location.search)) window.__seek = view; // a rehearsal can be played by a test
    view.show(st.r.w, st.r.seed, st.tw, clues(st)[st.n].at, st.n === 0 && P.now() - st.t0 < 1500);
    document.onkeydown = document.onkeydown || ((e) => { const d = { ArrowLeft: [-160, 0], ArrowRight: [160, 0], ArrowUp: [0, -160], ArrowDown: [0, 160] }[e.key]; if (d && view && $('hv')) { e.preventDefault(); view.move(...d); } });
  }
  function tap(L, x, y) {
    const st = P.st(); if (!st || st.phase !== 'look' || mine(st.n) !== null || performance.now() < off) return; const q = clues(st)[st.n], hit = L.filter((it) => fits(it, q.c)).pop();
    if (!hit) { off = performance.now() + T.wrong * 1000; view.puff(x, y, false); buzz([40, 30, 40]); P.tone([196]); const b = $('hbox'); b.style.setProperty('--off', `${T.wrong}s`); b.classList.remove('off'); void b.offsetWidth; b.classList.add('off'); setTimeout(() => b.classList.remove('off'), T.wrong * 1000); return; }
    const s = Math.max(.1, since()), F = list().slice(0, st.n); while (F.length < st.n) F.push(null); spotted[st.n] = hit.i; view.mark(hit.i); view.puff(x, y, true); buzz([40, 40, 120]); P.tone([523, 659, 784, 1047]);
    P.send({ tk: st.tk, t: P.now(), text: F.concat(s).map((v) => (v === null ? '-' : v.toFixed(1))).join(',') });
  }
  const set = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  function live() {
    const st = P.st(); if (!$('hunt') || !view || !up()) return; const C = clues(st), q = C[st.n], s = mine(st.n), out = st.phase === 'show', text = clueText(q.c), sig = `${st.n}|${st.phase}`;
    if (was !== sig) { was = sig; off = 0; $('hbox').classList.remove('off'); if (out) view.spot(spotted[st.n] === undefined ? q.at : spotted[st.n]); else { view.mark(-1); view.spot(-1); if (st.n) P.tone([659]); } $('hq').classList.toggle('found', false); if (!calm && !out) $('hc').animate([{ transform: 'translateY(.4em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' }); }
    const Q = text[0].toUpperCase() + text.slice(1), glance = st.tw === 'peek' && !out && s === null ? (since() < T.peekSeconds ? 2 : 1) : 0, stuck = !out && s === null && since() > T.hintSeconds;
    set('hs', s !== null ? `<b>Found it in ${s.toFixed(1)} seconds</b> +${fmt(seekPoints(s, T))}` : out ? '<b>There it was!</b>' : `${P.badge()}I spy`); set('hc', glance ? (glance === 2 ? `this one${pictureOf(q.c)}` : 'what you just saw') : s !== null || out ? Q : text); $('hq').classList.toggle('found', s !== null);
    set('hd', C.map((_, i) => `<i class="${mine(i) !== null ? 'got' : i < st.n || (i === st.n && out) ? 'miss' : i === st.n ? 'on' : ''}"></i>`).join('') + `<span>${out ? PLACES[st.r.w].name : s !== null ? (P.alone() && !st.hurry ? '' : 'Others are still looking') : stuck ? hintFor(st.r.w, st.r.seed, q.at, st.tw === 'flip') : st.hurry === st.n + 1 ? 'Somebody has it! Quick!' : PLACES[st.r.w].name}</span>`);
  }
  return { up, hunting, view: view_ };
}
