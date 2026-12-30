// Toss-up on a phone: the clue, the answer as it fills up, what it's worth right now, and a box to type it in. The rules are in toss.js.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { tossWorth, xText, boardOf } from './common.js';

export function makeRace(P) {
  const { esc, fmt, big } = P, $ = (id) => document.getElementById(id); let draft = '', at = '', last = 0, told = 0;
  const mine = () => { const v = P.mine(), st = P.st(); return v && v.tk === st.tk ? v : null; }, my = () => (P.st().tries || {})[P.me] || {}, out = () => Math.max(0, (my().until || 0) - P.st().no);
  const waits = () => { const v = mine(); return !!v && v.t > (my().t || 0); }; // sent, and not judged yet
  const tiles = () => boardOf(P.st()).split(' ').map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : /[A-Z0-9]/.test(c) ? '' : 'mark'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('');
  const up = () => P.st().phase === 'toss';

  function view(base) {
    const st = P.st();
    if (st.phase === 'done') {
      const won = st.won === P.me, ans = `<b class="ans">${esc(st.mask)}</b>`; draft = '';
      return { key: `${base}|done`, html: big(won ? '🎉' : P.art, won ? 'You got it!' : st.won ? `${P.nameOf(st.won)} got it` : 'Nobody got it', won ? `+${fmt(st.pay)} points` : P.alone() ? ans : '') };
    }
    if (at !== st.tk) { at = st.tk; draft = ''; told = my().t || 0; }
    const L = st.mask.split(' '), many = st.mask.length;
    return {
      key: `${base}|race${st.tk}`,
      html: `<div class="tup" style="--n:${Math.max(...L.map((w) => w.length))};--t:${many}"><p class="hint">${st.x > 1 ? `<b class="tw cbx">${xText(st.x)}</b> ` : ''}<span>${esc(st.hint)}</span></p><div class="mask" id="mask"></div><p class="tuv"><small>First one wins</small><b id="tuv"></b></p><form id="tuform"><input id="tuin" maxlength="60" placeholder="Know it? Type it!" aria-label="Type the answer" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button>Send</button></form><p class="tun" id="tun" aria-live="polite"></p></div>`,
      live: () => {
        const s = P.st(), e = $('mask'), m = tiles(); if (!e) return; if (e._h !== m) { e._h = m; e.innerHTML = m; } const v = fmt(tossWorth(s)); if ($('tuv').textContent !== v) $('tuv').textContent = v;
        const n = out(), w = waits(), form = $('tuform'); form.classList.toggle('shut', !!(n || w)); form.querySelector('button').disabled = !!(n || w);
        $('tun').textContent = w ? 'Checking…' : n ? `Not quite. Try again in ${n} letter${n > 1 ? 's' : ''}` : '';
        // It was wrong. The box and the keyboard stay, so they can be ready when their time is over.
        if (my().t && my().t !== told) { told = my().t; P.near('nope'); if (navigator.vibrate) navigator.vibrate(60); $('tuform').animate([0, -9, 8, -5, 0].map((x) => ({ transform: `translateX(${x}px)` })), 320); }
      },
      bind: () => {
        const box = $('tuin'), form = $('tuform'); box.value = draft; box.oninput = () => { draft = box.value; };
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
