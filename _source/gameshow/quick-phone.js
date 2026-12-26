// Tempo and Shade on a phone in the shared room. The clock and the tiles run here, on the phone, so a slow connection never changes a score.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { offBy, raced, halfOf, tilesFor } from './quick-rules.js';

export function makePlay(P) {
  const { G, big, esc, fmt } = P, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let first = null, firstTk = '', AC = null; // first = the first stop in a round with two
  const sent = () => { const v = P.mine(); return v && v.tk === P.st().tk ? v : null; };
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const tone = (L) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); L.forEach((q, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .06; o.type = 'triangle'; o.frequency.value = q; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .3); }); } catch { /* a silent phone */ } };
  // The room's clock says when the round starts. From then on this phone counts by itself, so a correction to the room's clock can't bend the time.
  const zero = (game) => { const st = P.st(), k = `${st.at}|${st.tk}|${st.t0}`; if (zero.k !== k) { zero.k = k; zero.t = performance.now() + st.t0 + G[game].leadSeconds * 1000 - P.now(); } return zero.t; };
  const since = (game) => (performance.now() - zero(game)) / 1000;
  const up = () => { const st = P.st(), v = sent(); return !!st && ((st.phase === 'clock' && !v) || (st.phase === 'race' && !(v && raced(v.text).end))); };
  const res = () => Object.values(P.st().res || {}).find((r) => r.pid === P.me);
  const ord = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
  const crowd = () => Object.values(P.st().res || {}).filter((r) => !r.none).length > 1;

  function tempo(base) {
    const st = P.st(), s = st.r.s, tw = st.tw;
    if (st.phase === 'done') { const r = res(); return { key: `${base}|done`, html: !r || r.none ? big('⏱️', 'No stop this time', 'Next round!') : big(r.off <= .15 ? '🎯' : r.place === 1 && crowd() ? '🎉' : '⏱️', r.off === 0 ? 'Dead on!' : `${r.off.toFixed(2)} ${tw ? 'off' : +r.said > s ? 'too late' : 'too early'}`, `+${fmt(r.p)} points${crowd() ? `. ${r.place === 1 ? 'The closest!' : `${ord(r.place)} closest`}` : ''}`) }; }
    if (sent()) return { key: `${base}|in`, html: big('🤫', 'Locked in', 'Shh. Others are still counting.') };
    if (firstTk !== st.tk) { firstTk = st.tk; first = null; }
    const ask = tw === 'twice' ? `${halfOf(s)}.00, then ${s}.00` : `${s}.00`;
    return {
      key: `${base}|clock${st.tk}`,
      html: `<div class="tp" id="tp"><p class="hint">${P.badge()}<span id="task">${tw === 'twice' ? 'Stop twice, at' : tw === 'down' ? 'Stop at zero, from' : 'Stop at'}</span></p><h1 class="tgoal" id="tgoal">${ask}</h1><div class="tdig" id="tdig"></div><p class="tnote" id="tnote"></p><div class="stop off" id="stop">STOP</div></div>`,
      bind: () => {
        const box = $('tp'); let last = '';
        const loop = () => {
          if (!box.isConnected) return; requestAnimationFrame(loop); const t = since('tempo'), n = Math.ceil(-t);
          const show = t < 0 ? (n <= 3 ? String(n) : '') : t < 2 && tw !== 'blind' ? (tw === 'down' ? s - t : t).toFixed(2) : '?';
          if (show !== last) { if (t < 0 && show) buzz(20); last = show; $('tdig').textContent = show; $('tdig').classList.toggle('dark', show === '?'); }
          $('stop').classList.toggle('off', t < 0);
          const note = t < 0 ? (n > 3 ? 'Get your thumb ready' : '') : t > s + G.tempo.lateSeconds ? 'Out of time' : first !== null ? `Got it. Now stop at ${s}.00` : show === '?' ? 'Keep counting…' : ''; if ($('tnote').textContent !== note) $('tnote').textContent = note;
        }; loop();
        box.onpointerdown = (e) => {
          e.preventDefault(); if (e.isPrimary === false) return; const t = Math.round(since('tempo') * 100) / 100; if (t < .3 || t > s + G.tempo.lateSeconds || sent()) return;
          if (tw === 'twice' && first === null) { first = t; buzz(40); tone([880]); return; }
          if (tw === 'twice' && t - first < .4) return; // one tap is one stop
          buzz([40, 40, 40]); tone([660, 990]); P.send({ tk: st.tk, t: P.now(), text: tw === 'twice' ? `${first.toFixed(2)}+${t.toFixed(2)}` : t.toFixed(2) });
        };
      }
    };
  }

  function shade(base) {
    const st = P.st(), S = G.shade;
    if (st.phase === 'done') { const r = res(); return { key: `${base}|done`, html: !r || r.none ? big('👀', 'Next round!') : big(r.place === 1 && crowd() ? '🎉' : '👀', `${r.n} tile${r.n === 1 ? '' : 's'}`, `+${fmt(r.p)} points${crowd() ? `. ${r.place === 1 ? 'The most!' : `${ord(r.place)} place`}` : ''}`) }; }
    const v = sent(), had = raced(v && v.text); if (had.end) return { key: `${base}|end`, html: big('⏰', `${had.n} tile${had.n === 1 ? '' : 's'}`, 'Time’s up! Waiting for the others.') };
    return {
      key: `${base}|race${st.tk}`,
      html: '<div class="sp" id="sp"><div class="sbar"><b id="sn">0</b><span id="sk"></span><b id="st"></b></div><div class="sline"><i id="sl"></i></div><div class="sbox" id="sbox"><div class="tdig" id="tdig"></div><div class="sgrid" id="sgrid"></div></div></div>',
      bind: () => {
        let { n, w } = had, T = null, over = false, wait = 0; const g = $('sgrid'), box = $('sp');
        const NAME = { shade: 'Different shade', shape: 'Different shape', move: 'One is moving' }, left = () => S.seconds - since('shade') - w * S.wrong;
        const tell = (end) => { clearTimeout(wait); wait = 0; P.send({ tk: st.tk, t: P.now(), text: `${n},${w}${end ? ',1' : ''}` }); }, soon = () => { if (!wait) wait = setTimeout(() => { wait = 0; if (!over && P.st() && P.st().tk === st.tk && P.st().phase === 'race') tell(); }, 500); };
        const fit = () => { const r = $('sbox').getBoundingClientRect(); g.style.setProperty('--z', `${Math.floor(Math.min(r.width, r.height, 620))}px`); };
        const deal = () => { T = tilesFor(st.r.seed, n, P.me, calm); g.style.gridTemplate = `repeat(${T.k},minmax(0,1fr))/repeat(${T.k},minmax(0,1fr))`; g.innerHTML = Array.from({ length: T.k * T.k }, (_, i) => { const o = i === T.odd; return `<i data-i="${i}" class="${o && T.kind === 'move' ? 'mv' : ''}" style="background:hsl(${T.hue},${T.sat}%,${(o && T.kind === 'shade' ? T.up : T.L).toFixed(1)}%);${o && T.kind === 'shape' ? `border-radius:${T.round.toFixed(1)}%;` : ''}--a:${T.way.toFixed(1)}%"></i>`; }).join(''); $('sn').textContent = n; $('sk').textContent = NAME[T.kind]; };
        const loop = () => {
          if (!box.isConnected) { clearTimeout(wait); return; } requestAnimationFrame(loop); const t = since('shade'), l = left(); if (over) return;
          const show = t < 0 ? (-t <= 3 ? String(Math.ceil(-t)) : 'Ready?') : ''; if ($('tdig').textContent !== show) { $('tdig').textContent = show; $('tdig').classList.toggle('word', show === 'Ready?'); if (show) buzz(20); }
          if (t >= 0 && !T) { fit(); deal(); } const c = String(Math.max(0, Math.ceil(Math.min(l, S.seconds)))); if ($('st').textContent !== c) $('st').textContent = c; $('sl').style.transform = `scaleX(${Math.max(0, Math.min(1, l / S.seconds))})`; box.classList.toggle('late', l <= 6);
          if (t >= 0 && l <= 0) { over = true; buzz(120); tone([523, 392]); tell(true); }
        }; loop(); addEventListener('resize', () => { if (g.isConnected) fit(); });
        g.onpointerdown = (e) => {
          const i = e.target.dataset && e.target.dataset.i; if (i === undefined || !T || over || left() <= 0) return; e.preventDefault();
          if (+i === T.odd) { n++; buzz(15); tone([523 * Math.pow(1.03, Math.min(n, 28)), 784 * Math.pow(1.03, Math.min(n, 28))]); deal(); soon(); } else { w++; buzz([50, 30, 50]); tone([196]); soon(); if (!calm) g.animate([0, -12, 10, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), 350); }
        };
      }
    };
  }
  return { up, tone, view: (type, base) => (type === 'tempo' ? tempo : shade)(base) };
}
