// Tempo and Shade on a phone in the shared room. The clock and the tiles run here, on the phone, so a slow connection never changes a score.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { offBy, raced, halfOf } from './quick-rules.js';
import { GOAL, STUCK, KINDS, board, tiles, timed } from './shade-rules.js';

export function makePlay(P) {
  const { G, big, esc, fmt } = P, $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let first = null, firstTk = ''; // first = the first stop in a round with two
  const sent = () => { const v = P.mine(); return v && v.tk === P.st().tk ? v : null; };
  const buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  const tone = (L) => P.tones(L);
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
      html: `<div class="tp" id="tp"><p class="hint">${P.badge()}<span id="task">${tw === 'twice' ? 'Stop twice, at' : tw === 'down' ? 'Stop at zero, from' : 'Stop at'}</span></p><h1 class="tgoal" id="tgoal" style="--n:${ask.length}">${ask}</h1><div class="tdig" id="tdig"></div><p class="tnote" id="tnote"></p><div class="stop off" id="stop">STOP</div></div>`,
      bind: () => {
        const box = $('tp'); let last = '';
        const loop = () => {
          if (!box.isConnected) return; requestAnimationFrame(loop); const t = since('tempo'), n = Math.ceil(-t);
          const show = t < 0 ? (n <= 3 ? String(n) : '') : t < 2 && tw !== 'blind' ? (tw === 'down' ? s - t : t).toFixed(2) : '?';
          if (show !== last) { if (t < 0 && show) { buzz(20); P.near('beep'); } else if (last && t >= 0 && t < 1 && /^\d$/.test(last)) P.near('go'); last = show; $('tdig').textContent = show; $('tdig').classList.toggle('dark', show === '?'); }
          $('stop').classList.toggle('off', t < 0);
          const note = t < 0 ? (n > 3 ? 'Get your thumb ready' : '') : t > s + G.tempo.lateSeconds ? 'Out of time' : first !== null ? `Got it. Now stop at ${s}.00` : show === '?' ? `Keep counting. Tap at ${tw === 'down' ? 'zero' : tw === 'twice' && first === null ? `${halfOf(s)}.00` : `${s}.00`}` : ''; if ($('tnote').textContent !== note) $('tnote').textContent = note;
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
    if (st.phase === 'done') { const r = res(); return { key: `${base}|done`, html: !r || r.none ? big('👀', 'Next round!') : big(r.place === 1 && crowd() ? '🎉' : '👀', r.time ? timed(r.time) : `${r.n} of ${GOAL}`, `+${fmt(r.p)} points${crowd() ? `. ${r.place === 1 ? (r.time ? 'The fastest!' : 'You got furthest!') : `${ord(r.place)} place`}` : ''}`) }; }
    const v = sent(), had = raced(v && v.text); if (had.end) return { key: `${base}|end`, html: had.time ? big('🏁', timed(had.time), `All ${GOAL}! Waiting for the others.`) : big('⏰', `${had.n} of ${GOAL}`, 'Time’s up! Waiting for the others.') };
    return {
      key: `${base}|race${st.tk}`,
      html: '<div class="sp" id="sp"><div class="sbar"><b id="sn">0</b><span id="sk"></span><b id="st"></b></div><div class="sline"><i id="sl"></i></div><div class="sbox" id="sbox"><div class="tdig" id="tdig"></div><div class="sgrid" id="sgrid"></div></div></div>',
      bind: () => {
        let { n, w } = had, T = null, over = false, wait = 0, last = 0, dealt = 0; const g = $('sgrid'), box = $('sp');
        // The clock counts up, wrong taps included. The room ends the round: after a while, or soon after somebody has them all.
        const spent = () => since('shade') + w * S.wrong, left = () => (P.st().limit || 0) / 1000 - S.leadSeconds - since('shade');
        const tell = (end) => { clearTimeout(wait); wait = 0; P.send({ tk: st.tk, t: P.now(), text: `${n},${w}${end ? ',1' : ''}${n >= GOAL ? `,${spent().toFixed(1)}` : ''}` }); }, soon = () => { if (!wait) wait = setTimeout(() => { wait = 0; if (!over && P.st() && P.st().tk === st.tk && P.st().phase === 'race') tell(); }, 500); };
        const fit = () => { const r = $('sbox').getBoundingClientRect(); g.style.setProperty('--z', `${Math.floor(Math.min(r.width, r.height, 620))}px`); };
        const deal = () => { T = board(st.r.seed, n, P.me, calm); g.style.gridTemplate = `repeat(${T.side},minmax(0,1fr))/repeat(${T.side},minmax(0,1fr))`; g.innerHTML = tiles(T); $('sn').textContent = `${n}/${GOAL}`; $('sk').textContent = KINDS[T.kind]; $('sl').style.transform = `scaleX(${n / GOAL})`; dealt = performance.now(); };
        const loop = () => {
          if (!box.isConnected) { clearTimeout(wait); return; } requestAnimationFrame(loop); const t = since('shade'), l = left(); if (over) return;
          const show = t < 0 ? (-t <= 3 ? String(Math.ceil(-t)) : 'Ready?') : ''; if ($('tdig').textContent !== show) { $('tdig').textContent = show; $('tdig').classList.toggle('word', show === 'Ready?'); if (show) buzz(20); if (/\d/.test(show)) P.near('beep'); else if (!show && t < 1) P.near('go'); }
          if (t >= 0 && !T) { fit(); deal(); } else if (t < 0 && !$('sk').textContent) $('sk').textContent = 'Tap the odd tile'; const c = String(Math.floor(Math.max(0, t < 0 ? 0 : spent()))), s = Math.ceil(l); if ($('st').textContent !== c) $('st').textContent = c; if (t >= 0 && s <= 10 && s > 0 && s !== last) { last = s; $('sk').textContent = `${s} left`; if (s <= 5) P.near('tick'); } box.classList.toggle('late', t >= 0 && l <= 10); if (T && performance.now() - dealt > STUCK * 1000) g.children[T.odd].classList.add('tell');
          if (t >= 0 && l <= 0) { over = true; buzz(120); tone([523, 392]); tell(true); }
        }; loop(); addEventListener('resize', () => { if (g.isConnected) fit(); });
        g.onpointerdown = (e) => {
          const i = e.target.dataset && e.target.dataset.i; if (i === undefined || !T || over || left() <= 0) return; e.preventDefault();
          if (+i === T.odd) { n++; buzz(15); if (n >= GOAL) { over = true; tone([523, 659, 784, 1047]); return tell(true); } tone([523 * Math.pow(1.03, Math.min(n, 28)), 784 * Math.pow(1.03, Math.min(n, 28))]); deal(); soon(); } else { w++; buzz([50, 30, 50]); tone([196]); soon(); if (!calm) g.animate([0, -12, 10, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), 350); }
        };
      }
    };
  }
  return { up, tone, view: (type, base) => (type === 'tempo' ? tempo : shade)(base) };
}
