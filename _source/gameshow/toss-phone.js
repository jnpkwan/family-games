// Glint on a phone: the clue, the answer as it fills up, what it's worth right now, and a box to type it in. The rules are in toss.js.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { requestAnimationFrame } from './pause.js';
import { tossShare, boardOf } from './common.js';

export function makeRace(P) {
  const { esc, fmt, big } = P, $ = (id) => document.getElementById(id); let draft = '', at = '', last = 0, told = 0;
  const mine = () => { const v = P.mine(), st = P.st(); return v && v.tk === st.tk ? v : null; }, my = () => (P.st().tries || {})[P.me] || {}, out = () => Math.max(0, (my().until || 0) - P.st().no);
  const waits = () => { const v = mine(); return !!v && v.t > (my().t || 0); }; // sent, and not judged yet
  const tiles = () => boardOf(P.st()).split(' ').map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : /[A-Z0-9]/.test(c) ? '' : 'mark'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('');
  // The letters are as big as the room they have: whole words, in as many rows as it takes.
  function size() {
    const e = $('mask'); if (!e || !e.clientHeight) return; const W = e.clientWidth - 2, H = e.clientHeight - 2, L = P.st().mask.split(' ').map((w) => w.length), k = `${W}|${H}|${L}`; if (e._k === k) return; e._k = k;
    const fits = (m) => { let rows = 1, x = 0; for (const n of L) { const w = n * (m + 3) - 3; if (w > W) return false; if (x && x + m * .5 + w > W) { rows++; x = 0; } x += (x ? m * .5 : 0) + w; } return rows * m + (rows - 1) * m * .2 <= H; };
    let m = innerWidth < 700 ? 46 : 72; while (m > 12 && !fits(m)) m--; e.style.setProperty('--m', `${m}px`);
  }
  addEventListener('resize', () => requestAnimationFrame(size)); if (window.ResizeObserver) { const o = new ResizeObserver(size); P.seen = (e) => { o.disconnect(); o.observe(e); }; }
  const got = () => P.st().got || [], up = () => P.st().phase === 'toss' && !got().includes(P.me);

  function view(base) {
    const st = P.st();
    if (st.phase === 'done') {
      const won = st.won === P.me, ans = `<b class="ans">${esc(st.mask)}</b>`, i = (st.more || []).findIndex(([p]) => p === P.me); draft = '';
      if (i >= 0) return { key: `${base}|done`, html: big(P.dance(), i ? 'Third to get it!' : 'Second to get it!', `+${fmt(st.more[i][1])} points`) };
      return { key: `${base}|done`, html: big(won ? P.dance() : P.art, won ? 'You got it!' : st.won ? `${P.nameOf(st.won)} got it` : 'Nobody got it', won ? `+${fmt(st.pay)} points` : P.alone() ? ans : '') };
    }
    if (got().includes(P.me)) { const i = got().indexOf(P.me); return { key: `${base}|got${st.tk}`, html: big(P.dance(), i ? 'You got it too!' : 'You got it first!', `+${fmt(tossShare(st, i))} points`) }; }
    if (at !== st.tk) { at = st.tk; draft = ''; told = my().t || 0; }
    return {
      key: `${base}|race${st.tk}`,
      html: `<div class="tup" ><p class="hint"><span>${esc(st.hint)}</span></p><div class="mask" id="mask"></div><div class="tus"><p class="tuv"><small id="tuh">First one wins</small><b id="tuv"></b></p><p class="tun" id="tun" aria-live="polite"></p></div><form id="tuform"><input id="tuin" maxlength="60" placeholder="Know it? Type it!" aria-label="Type the answer" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button>Send</button></form></div>`,
      live: () => {
        const s = P.st(), e = $('mask'), m = tiles(); if (!e) return; if (e._h !== m) { e._h = m; e.innerHTML = m; size(); } const k = (s.got || []).length, v = fmt(tossShare(s, k)), h = k ? `${P.nameOf(s.got[0])} got it! ${k > 1 ? 'Third' : 'Second'} gets` : 'First one wins'; if ($('tuh')._h !== h) { $('tuh')._h = h; $('tuh').innerHTML = h; if (k && navigator.vibrate) navigator.vibrate(40); } if ($('tuv').textContent !== v) $('tuv').textContent = v;
        const n = out(), w = waits(), form = $('tuform'); form.classList.toggle('shut', !!(n || w)); form.querySelector('button').disabled = !!(n || w);
        $('tun').textContent = w ? 'Checking…' : n ? ((s.got || []).length ? 'Not quite. Next round!' : `Not quite. Try again in ${n} letter${n > 1 ? 's' : ''}`) : '';
        // It was wrong. The box and the keyboard stay, so they can be ready when their time is over.
        if (my().t && my().t !== told) { told = my().t; P.near('nope'); if (navigator.vibrate) navigator.vibrate(60); $('tuform').animate([0, -9, 8, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320); }
      },
      bind: () => {
        const box = $('tuin'), form = $('tuform'); if (P.seen) P.seen($('mask')); box.value = draft; box.oninput = () => { draft = box.value; };
        // Pressing the button would close the keyboard, and the next try would need another tap.
        form.onmousedown = (e) => { if (e.target.closest('button')) e.preventDefault(); };
        form.onsubmit = (e) => {
          e.preventDefault(); const t = draft.trim(); if (!t || out() || waits() || !up()) return; draft = box.value = '';
          last = Math.max(P.now(), last + 1); P.sfx('send'); P.send({ tk: P.st().tk, t: last, text: t }); // every answer has a later time than the one before, because that's how the big screen tells them apart
        };
      }
    };
  }
  return { view, up };
}
