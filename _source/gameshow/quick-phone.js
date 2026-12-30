// Tempo and Shade on a phone in the shared room. The clock and the tiles run here, on the phone, so a slow connection never changes a score.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout, requestAnimationFrame, performance } from './pause.js';
import { raced } from './quick-rules.js';
import { GOAL, KINDS, timed } from './shade-rules.js';
import { CHAOS, SENT, SENTFOR, GOLD, makeBoards } from './chaos.js';
import { face, goal, halfOf, spot } from './tempo-twists.js';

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
  // The big screen shows third, second and first, one by one. A phone keeps it to itself until then.
  const drum = (ask, html) => (crowd() && !calm && P.now() - P.st().t0 < 1500 ? `<p class="drum">${ask}</p>${html}` : html);

  function tempo(base) {
    const st = P.st(), s = st.r.s, tw = st.tw;
    if (st.phase === 'done') { const r = res(); return { key: `${base}|done`, html: !r || r.none ? big('⏱️', 'No stop this time', 'Next round!') : drum('Who was closest?', big(r.off <= .15 ? '🎯' : r.place === 1 && crowd() ? '🎉' : '⏱️', r.off === 0 ? 'Dead on!' : `${r.off.toFixed(2)} ${tw === 'twice' ? 'off' : +r.said > s ? 'too late' : 'too early'}`, `+${fmt(r.p)} points${crowd() ? `. ${r.place === 1 ? 'The closest!' : `${ord(r.place)} closest`}` : ''}`)) }; }
    if (sent()) return { key: `${base}|in`, html: big('🤫', 'Locked in', 'Shh. Others are still counting.') };
    if (firstTk !== `${st.tk}|${st.t0}`) { firstTk = `${st.tk}|${st.t0}`; first = null; } // t0 is new after a pause: it starts over
    const ask = (t) => (tw === 'twice' ? `${halfOf(s)}.00, then ${s.toFixed(2)}` : goal(t, st.r).toFixed(2)), flee = tw === 'flee';
    return {
      key: `${base}|clock${st.tk}`,
      html: `<div class="tp${flee ? ' flee' : ''}" id="tp"><p class="hint">${P.badge()}<span id="task">${tw === 'twice' ? 'Stop twice, at' : tw === 'down' ? 'Stop at zero, from' : 'Stop at'}</span></p><h1 class="tgoal" id="tgoal" style="--n:${ask(0).length}">${ask(since('tempo'))}</h1><div class="tdig" id="tdig"></div><p class="tnote" id="tnote"></p>${flee ? '<div class="pen"><div class="stop off" id="stop">STOP</div></div>' : '<div class="stop off" id="stop">STOP</div>'}</div>`,
      bind: () => {
        const box = $('tp'), alone = /try/.test(st.key); let last = '', hop = ''; // in the real rounds a stop makes no sound, or the others would hear when to
        const loop = () => {
          if (!box.isConnected) return; requestAnimationFrame(loop); const t = since('tempo'), n = Math.ceil(-t);
          const show = t < 0 ? (n <= 3 ? String(n) : '') : face(t, st.r), want = ask(t);
          if ($('tgoal').textContent !== want) { $('tgoal').textContent = want; buzz([60, 40, 60]); tone([440, 330]); if (!calm) $('tgoal').animate([{ transform: 'scale(1.5)', color: '#FFD15C' }, { transform: 'none' }], 700); }
          if (flee && t >= 0) { const at = spot(t, st.r).map((q) => q.toFixed(3)).join(); if (at !== hop) { hop = at; const [a, b] = at.split(','), S = $('stop'), r = S.parentNode.getBoundingClientRect(); S.style.transform = `translate(${(a * (r.width - S.offsetWidth)).toFixed(0)}px,${(b * (r.height - S.offsetHeight)).toFixed(0)}px)`; } }
          if (show !== last) { if (t < 0 && show) { buzz(20); P.near('beep'); } else if (last && t >= 0 && t < 1 && /^\d$/.test(last)) P.near('go'); last = show; $('tdig').textContent = show; $('tdig').classList.toggle('dark', show === '?'); }
          $('stop').classList.toggle('off', t < 0);
          const note = t < 0 ? (n > 3 ? 'Get your thumb ready' : '') : t > s + G.tempo.lateSeconds ? 'Out of time' : first !== null ? `Got it. Now stop at ${s.toFixed(2)}` : show === '?' || (t >= 2 && tw) ? `${tw === 'liar' ? 'It’s lying. Tap at' : 'Keep counting. Tap at'} ${tw === 'down' ? 'zero' : tw === 'twice' ? `${halfOf(s)}.00` : ask(t)}` : ''; if ($('tnote').textContent !== note) $('tnote').textContent = note;
        }; loop();
        box.onpointerdown = (e) => {
          e.preventDefault(); if (e.isPrimary === false || !e.target.closest('#stop')) return; /* only the button stops the clock */ const t = Math.round(since('tempo') * 100) / 100; if (t < .3 || t > s + G.tempo.lateSeconds || sent()) return;
          if (tw === 'twice' && first === null) { first = t; buzz(40); if (alone) tone([880]); return; }
          if (tw === 'twice' && t - first < .4) return; // one tap is one stop
          buzz([40, 40, 40]); if (alone) tone([660, 990]); P.send({ tk: st.tk, t: P.now(), text: tw === 'twice' ? `${first.toFixed(2)}+${t.toFixed(2)}` : t.toFixed(2) });
        };
      }
    };
  }

  function shade(base) {
    const st = P.st(), S = G.shade, all = st.goal || GOAL; // the practice round has only a few
    if (st.phase === 'done') { const r = res(); return { key: `${base}|done`, html: !r || r.none ? big('👀', 'Next round!') : drum('Who was fastest?', big(r.place === 1 && crowd() ? '🎉' : '👀', r.time ? timed(r.time) : `${r.n} of ${GOAL}`, `+${fmt(r.p)} points${crowd() ? `. ${r.place === 1 ? (r.time ? 'The fastest!' : 'You got furthest!') : `${ord(r.place)} place`}` : ''}`)) }; }
    const v = sent(), had = raced(v && v.text); if (had.end) return { key: `${base}|end`, html: had.time ? big('🏁', timed(had.time), `All ${GOAL}! Waiting for the others.`) : big('⏰', `${had.n} of ${GOAL}`, 'Time’s up! Waiting for the others.') };
    return {
      key: `${base}|race${st.tk}`,
      html: '<div class="sp" id="sp"><div class="sbar"><b id="sn">0</b><span id="sk"></span><b id="st"></b><em id="sw"></em></div><div class="sline"><i id="sl"></i></div><div class="sbox" id="sbox"><div class="tdig" id="tdig"></div><div class="sgrid" id="sgrid"></div></div></div>',
      bind: () => {
        let { n, w, b } = had, on = false, over = false, wait = 0, last = 0, hit = 0, zapped = null, say = null; const g = $('sgrid'), box = $('sp'), B = makeBoards(g, $('sbox'), 'i', calm, S.wrong); let late = 0, toldLast = false;
        // The clock counts up, with golden tiles taken off. A wrong tap costs time by itself: the board freezes. The room ends the round: after a while, or soon after somebody has them all.
        const spent = () => since('shade') - b * GOLD, left = () => (P.st().limit || 0) / 1000 - S.leadSeconds - since('shade');
        const tell = (end) => { clearTimeout(wait); wait = 0; P.send({ tk: st.tk, t: P.now(), text: `${n},${w},${end ? 1 : 0},${n >= all ? Math.max(.1, spent()).toFixed(1) : 0},${b}` }); }, soon = () => { if (!wait) wait = setTimeout(() => { wait = 0; if (!over && P.st() && P.st().tk === st.tk && P.st().phase === 'race') tell(); }, 500); };
        const fit = () => { const r = $('sbox').getBoundingClientRect(); g.style.setProperty('--z', `${Math.floor(Math.min(r.width, r.height, 620))}px`); };
        // Under what's odd: a message for a moment, or else what's wild about this board.
        const line = (t, ms = 2600) => { say = { t, till: performance.now() + ms }; }, words = () => { if (say && performance.now() > say.till) say = null; const h = say ? say.t : [esc(CHAOS[B.wild] || ''), late ? `${late} seconds left` : ''].filter(Boolean).join(' · '), e = $('sw'); if (e._h !== h) { e._h = h; e.innerHTML = h; } };
        const deal = () => { on = true; B.deal(st.r.seed, n, P.me); $('sn').textContent = `${n}/${all}`; $('sk').textContent = KINDS[B.kind]; $('sl').style.transform = `scaleX(${n / all})`; if (B.wild) tone([330, 440, 587]); };
        // Trouble from the others. It goes around, so everybody gets some (zap in quick.js).
        const trouble = () => { const z = P.st().zap; if (!z || !z.to || z.no === hit || P.now() > z.at + SENTFOR * 1000) return; hit = z.no; if (z.to.includes(P.me)) { zapped = { k: z.k, till: performance.now() + SENTFOR * 1000 }; line(`${P.nameOf(z.by)} sent you ${SENT[z.k]}!`, 3500); buzz([80, 50, 80]); tone([220, 165]); } else if (z.by === P.me) line(`You sent ${z.to.length > 1 ? `${z.to.length} people` : P.nameOf(z.to[0])} ${SENT[z.k]}!`, 3500); };
        const loop = () => {
          if (!box.isConnected) { clearTimeout(wait); return; } requestAnimationFrame(loop); const t = since('shade'), l = left(); if (over) return;
          const show = t < 0 ? (-t <= 3 ? String(Math.ceil(-t)) : 'Ready?') : ''; if ($('tdig').textContent !== show) { $('tdig').textContent = show; $('tdig').classList.toggle('sready', show === 'Ready?'); if (show) buzz(20); if (/\d/.test(show)) P.near('beep'); else if (!show && t < 1) P.near('go'); }
          if (t >= 0 && !on) { fit(); deal(); } if (on) { trouble(); if (zapped && performance.now() > zapped.till) zapped = null; B.tick(zapped ? zapped.k : ''); words(); } else if (!$('sk').textContent) { $('sk').textContent = 'Tap the odd tile'; $('sw').textContent = `Wrong tap: frozen for ${S.wrong} s`; } const c = String(Math.floor(Math.max(0, t < 0 ? 0 : spent()))), s = Math.ceil(l); if ($('st').textContent !== c) $('st').textContent = c; if (P.st().last && !toldLast && t >= 0) { toldLast = true; line(`${s} seconds left! ${P.nameOf(P.st().last)} is done`, 4000); buzz([60, 40, 60]); tone([660, 880]); }
          if (t >= 0 && s <= 10 && s > 0 && s !== last) { last = late = s; if (s <= 5) P.near('tick'); } box.classList.toggle('late', t >= 0 && l <= 10);
          if (t >= 0 && l <= 0) { over = true; buzz(120); tone([523, 392]); tell(true); }
        }; loop(); addEventListener('resize', () => { if (g.isConnected) fit(); });
        g.onpointerdown = (e) => {
          const i = e.target.dataset && e.target.dataset.i; if (i === undefined || !on || over || left() <= 0) return; e.preventDefault(); const hit1 = B.tap(+i); if (!hit1) return;
          if (hit1 === 'one') { buzz(15); tone([660]); line('One more!', 1500); } else if (hit1 !== 'no') { n++; say = null; if (hit1 === 'gold') { b++; line(`−${GOLD} seconds!`, 1400); tone([988, 1319]); } buzz(15); if (n >= all) { over = true; tone([523, 659, 784, 1047]); return tell(true); } tone([523 * Math.pow(1.03, Math.min(n, 28)), 784 * Math.pow(1.03, Math.min(n, 28))]); deal(); soon(); } else { w++; line(`Wrong tile! Frozen for ${S.wrong} s`, S.wrong * 1000); buzz([50, 30, 50]); tone([196]); soon(); if (!calm) g.animate([0, -12, 10, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), 350); }
        };
      }
    };
  }
  return { up, tone, view: (type, base) => (type === 'tempo' ? tempo : shade)(base) };
}
