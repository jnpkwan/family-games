// Glint on a phone: the clue, the answer as it fills up, what it's worth right now, and a box to type it in. The rules are in toss.js.
// There's no button to send it: what they type goes to the big screen as they go, and that takes it the moment it's right.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { requestAnimationFrame, setTimeout, clearTimeout } from './pause.js';
import { tossShare, boardOf } from './common.js';

export function makeRace(P) {
  const { esc, fmt, big } = P, $ = (id) => document.getElementById(id); let draft = '', at = '', last = 0, went = 0, wait = 0, hush = 0;
  // At most five times a second, and always with the last letter they typed. t is when they typed it, so a slow connection doesn't cost them the round.
  const EVERY = 200;
  function pass() {
    const st = P.st(), tk = st.tk; last = Math.max(P.now(), last + 1); const v = { tk, t: last, text: draft.trim() }, go = () => { wait = 0; if (!up() || P.st().tk !== tk) return; went = P.now(); P.send(v); };
    clearTimeout(wait); const ms = went + EVERY - P.now(); if (ms <= 0 || ms > EVERY) go(); else wait = setTimeout(go, ms);
  }
  // The big screen says it's nearly right, and they haven't typed anything since.
  const close = () => { const m = P.mine(), st = P.st(), y = (st.tries || {})[P.me]; return !!m && m.tk === st.tk && !!y && y.t === m.t && m.t === last; };
  const tell = () => { const say = close() ? 'So close! Check the spelling' : P.now() > hush && P.now() < hush + 2400 ? 'Not it yet. Keep trying' : '', e = $('tun'); if (e && e.textContent !== say) { if (say) P.near('sparkle'); e.textContent = say; } };
  const tiles = () => boardOf(P.st()).split(' ').map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : /[A-Z0-9]/.test(c) ? '' : 'mark'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('');
  // The letters are as big as the room they have: whole words, in as many rows as it takes.
  // Only on Glint's own page: Carat's board is called 'mask' too, and has its sizes from the stylesheet.
  function size() {
    const e = $('mask'); if (!e || !e.clientHeight || !e.closest('.tup')) return; const W = e.clientWidth - 2, H = e.clientHeight - 2, L = P.st().mask.split(' ').map((w) => w.length), k = `${W}|${H}|${L}`; if (e._k === k) return; e._k = k;
    const gap = parseFloat(getComputedStyle(e.firstElementChild || e).columnGap) || 0; // an iPad has more room between the letters
    const fits = (m) => { let rows = 1, x = 0; for (const n of L) { const w = n * (m + gap) - gap; if (w > W) return false; if (x && x + m * .5 + w > W) { rows++; x = 0; } x += (x ? m * .5 : 0) + w; } return rows * m + (rows - 1) * m * .2 <= H; };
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
    if (at !== st.tk) { at = st.tk; draft = ''; hush = 0; }
    return {
      key: `${base}|race${st.tk}`,
      html: `<div class="tup" ><p class="hint"><span>${esc(st.hint)}</span></p><div class="mask" id="mask"></div><div class="tus"><p class="tuv"><small id="tuh">First one wins</small><b id="tuv"></b></p><p class="tun" id="tun" aria-live="polite"></p></div><form id="tuform"><input id="tuin" maxlength="60" placeholder="Know it? Just type it" aria-label="Type the answer" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"></form></div>`,
      live: () => {
        const s = P.st(), e = $('mask'), m = tiles(); if (!e) return; if (e._h !== m) { e._h = m; e.innerHTML = m; size(); } const k = (s.got || []).length, v = fmt(tossShare(s, k)), h = k ? `${P.nameOf(s.got[0])} got it! ${k > 1 ? 'Third' : 'Second'} gets` : 'First one wins'; if ($('tuh')._h !== h) { $('tuh')._h = h; $('tuh').innerHTML = h; if (k && navigator.vibrate) navigator.vibrate(40); } if ($('tuv').textContent !== v) $('tuv').textContent = v;
        tell();
      },
      bind: () => {
        const box = $('tuin'); if (P.seen) P.seen($('mask')); box.value = draft; box.oninput = () => { draft = box.value; hush = 0; pass(); };
        // The key on the keyboard does nothing but answer: if it were right, they'd have won already. The keyboard stays up.
        $('tuform').onsubmit = (e) => { e.preventDefault(); if (!draft.trim() || !up()) return; hush = P.now() + 1200; P.sfx('touch'); setTimeout(tell, 1250); setTimeout(tell, 3650); }; // by then the big screen has had a look
      }
    };
  }
  return { view, up };
}
