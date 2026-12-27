// Easel (doodle in the code) on a phone in the shared room: three words to pick from, the paper to draw on, or the box to guess in.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { WORDS, COLORS, WIDTHS, RUBBER, SIDE, makePaper, makePen, pieces, inkAt, inkText, judgeGuess } from './doodle-rules.js';
import { PENCIL } from './common.js';

export function makeSketch(P) {
  const { big, esc, fmt } = P, $ = (id) => document.getElementById(id), buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  let color = 0, width = 0, tries = [], triesTk = '', word = ''; // tries = my own guesses in this drawing; word = the one I'm typing
  const mine = () => P.st().turn === P.me, sent = () => { const v = P.mine(); return v && v.tk === P.st().tk ? v : null; }, got = () => (P.st().got || {})[P.me];
  const up = () => { const st = P.st(); return st.phase === 'pick' ? mine() && !sent() : st.phase === 'draw' ? mine() || !got() : false; };
  const pay = () => (P.points()[P.st().key] || {})[P.me] || 0;
  const maskHTML = () => String(P.st().mask || '').split(' ').map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : /[A-Z0-9]/.test(c) ? '' : 'mark'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('');
  // Follows the drawing for as long as this page shows it.
  const watch = (el, f) => { const st = P.st(), off = P.on(`ans/${inkAt(st.key)}`, (v) => { if (!el.isConnected) { setTimeout(() => off && off()); return; } f(v); }); const look = setInterval(() => { if (!el.isConnected) { clearInterval(look); off(); } }, 1000); };

  function view(base) {
    const st = P.st(), who = P.nameOf(st.turn), alone = P.alone();
    if (st.phase === 'pick') {
      if (!mine() || sent()) return { key: `${base}|wait${st.turn}${sent() ? 1 : 0}`, html: big(mine() ? PENCIL : P.av(st.turn), mine() ? 'Get ready…' : `${who} is picking what to draw`, mine() ? '' : 'Guess it as soon as you see it.') };
      return { key: `${base}|pick${st.tk}`, html: `<div class="dpick"><p class="hint">${P.badge()}You’re the artist</p><h1>Pick what to draw</h1>${Object.values(st.offer).map((w, i) => `<button type="button" class="word" data-w="${i}">${esc(WORDS[w].text)}</button>`).join('')}<p class="hint">Don’t say it out loud.</p></div>`, bind: () => { buzz([40, 60, 40]); document.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => P.send({ tk: st.tk, text: b.dataset.w, t: P.now() }); }); } };
    }
    if (st.phase === 'done') {
      const p = pay(), n = Object.keys(st.got || {}).length; if (!st.word) return { key: `${base}|done`, html: big(PENCIL, 'On to the next one') };
      if (mine()) return { key: `${base}|done${p}`, html: big(n ? '🎉' : '🙈', n ? (n === st.of ? 'Everybody got it!' : `${n} of ${st.of} got it`) : 'Nobody got it', p ? `+${fmt(p)} points for your drawing` : '') };
      return { key: `${base}|done${p}`, html: big(got() ? '🎉' : PENCIL, `It was ${esc(st.word)}`, p ? `+${fmt(p)} points` : '') };
    }
    if (mine()) return artist(base);
    if (got()) return { key: `${base}|got`, html: big('🎉', 'You got it!', `+${fmt(got())} points. Don’t tell anyone.`) };
    if (triesTk !== st.tk) { triesTk = st.tk; tries = []; word = ''; }
    return {
      key: `${base}|guess${st.tk}`,
      html: `<div class="dg${alone ? ' own' : ''}"><p class="hint">${P.badge()}What is ${who} drawing?</p><div class="dmask" id="dmask"></div><form id="dform"><input id="dguess" maxlength="60" placeholder="Type your guess" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button>Guess</button></form><p class="dnote" id="dnote" aria-live="polite"></p>${alone ? '<div class="dcell"><div class="dpaper"><canvas id="paper"></canvas></div></div>' : `<div class="dtries" id="dtries"></div><div class="dlook">${PENCIL}<p>Watch the big screen</p></div>`}</div>`,
      live: () => { const m = maskHTML(), e = $('dmask'); if (e && e._h !== m) { e._h = m; e.innerHTML = m; e.classList.toggle('long', st.mask.length > 17); e.style.setProperty('--n', Math.max(...st.mask.split(' ').map((w) => w.length))); } },
      bind: () => {
        const box = $('dguess'), note = $('dnote'), list = $('dtries'); let clear = 0, last = 0; box.value = word;
        const show = () => { if (list) list.innerHTML = tries.slice(-6).reverse().map(([t, k]) => `<span class="${k ? 'near' : ''}">${esc(t)}</span>`).join(''); }; show();
        box.oninput = () => { word = box.value; };
        $('dform').onsubmit = (e) => {
          e.preventDefault(); const t = box.value.trim(); if (!t) return; box.value = word = ''; box.focus(); const k = judgeGuess(t, WORDS[P.st().w]);
          // Every guess has a later time than the one before, because that's how the big screen tells them apart.
          last = Math.max(P.now(), last + 1); P.send({ tk: st.tk, text: t, t: last }); tries.push([t, k]); show();
          clearTimeout(clear); note.className = `dnote ${['no', 'near', 'yes'][k]}`; note.textContent = k === 2 ? 'Yes!' : k ? `“${t}” is so close!` : `Not “${t}”`; clear = setTimeout(() => { note.textContent = ''; }, 2600); buzz(k ? [30, 40, 30] : 25); P.tone(k === 2 ? [523, 659, 784, 1047] : k ? [523, 622] : [196]);
          if (!k) $('dform').animate([0, -8, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 300);
        };
        if (alone) { const paper = makePaper($('paper')); let first = true; watch($('paper'), (v) => { paper.all(inkText(v, st.tk), first); first = false; }); }
      }
    };
  }

  function artist(base) {
    const st = P.st(), one = st.tw === 'one', blind = st.tw === 'blind';
    return {
      key: `${base}|draw${st.tk}`,
      html: `<div class="da"><p class="hint dyours">${P.badge()}Draw <b>${esc(WORDS[st.w].text)}</b></p><div class="dcell"><div class="dpaper" id="dpaper"><canvas id="paper"></canvas>${blind ? '<p class="dblind">You can’t see your lines.<br>Everybody else can.</p>' : ''}</div></div><div class="dtools"><div class="dcolors">${COLORS.map((c, i) => (i === RUBBER ? '' : `<button type="button" data-c="${i}" style="--c:${c}" aria-label="Color ${i + 1}"></button>`)).join('')}<button type="button" data-c="${RUBBER}" class="rub" aria-label="Eraser">Erase</button></div><div class="dacts">${WIDTHS.map((w, i) => `<button type="button" data-s="${i}" aria-label="${['Thin', 'Medium', 'Thick'][i]}"><i style="--d:${[6, 13, 24][i]}px"></i></button>`).join('')}<button type="button" class="txt" id="dundo">Undo</button><button type="button" class="txt" id="dclear">Clear</button></div></div><p class="dgot" id="dgot"></p></div>`,
      live: () => { const n = Object.keys(P.st().got || {}).length, t = n ? `${n} ${n > 1 ? 'people have' : 'person has'} it!` : ''; const e = $('dgot'); if (e && e.textContent !== t) { e.textContent = t; if (n) buzz(30); } },
      bind: () => {
        buzz([40, 60, 40]); const c = $('paper'), paper = makePaper(c, { blind }), pen = makePen(), path = `ans/${inkAt(st.key)}`; let n = -1, out = '', down = null, lx = 0, ly = 0, lines = 0;
        const pick = () => { document.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', +b.dataset.c === color)); document.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('on', +b.dataset.s === width)); };
        if (color === RUBBER) color = 0; pick();
        document.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { color = +b.dataset.c; pick(); }; }); document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { width = +b.dataset.s; pick(); }; });
        // What was drawn before this page was reloaded comes back first. From then on this phone is ahead of the room.
        watch(c, (v) => { if (n >= 0) return; const old = inkText(v, st.tk); n = Object.keys(v || {}).filter((k) => v[k] && v[k].tk === st.tk).length; paper.all(old, true); lines = paper.count(); });
        const put = (s) => { out += s; paper.add(s, true); };
        const flush = () => { if (!out || n < 0) return; const now = P.now(), up = {}; pieces(out).forEach((t) => { up[`a${String(n++).padStart(4, '0')}`] = { tk: st.tk, t: now, text: t }; }); out = ''; P.update(path, up); };
        const timer = setInterval(() => { if (!c.isConnected) { clearInterval(timer); paper.stop(); return; } flush(); }, 200);
        const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SIDE, (e.clientY - r.top) / r.height * SIDE]; };
        c.onpointerdown = (e) => {
          e.preventDefault(); if (down !== null || n < 0 || n > 2500) return; if (one && lines) { $('dgot').textContent = 'One line only. Clear it to start over.'; return; }
          down = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { /* fine */ } [lx, ly] = at(e); put(pen.down(color, color === RUBBER ? Math.max(1, width) : width, lx, ly)); lines++; const b = $('dpaper').querySelector('.dblind'); if (b) b.remove();
        };
        const move = (e) => { if (e.pointerId !== down) return; e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach((q) => { const [x, y] = at(q); if (Math.hypot(x - lx, y - ly) < 5) return; lx = x; ly = y; put(pen.to(x, y)); }); };
        c.onpointermove = move; c.onpointerup = c.onpointercancel = (e) => { if (e.pointerId === down) { down = null; flush(); } };
        ['touchstart', 'touchmove'].forEach((k) => c.addEventListener(k, (e) => e.preventDefault(), { passive: false })); // iPhones: no scrolling, no magnifier
        $('dundo').onclick = () => { if (down === null && lines) { lines--; put('('); } }; $('dclear').onclick = () => { if (down === null && lines) { lines = 0; put(')'); $('dgot').textContent = ''; } };
      }
    };
  }
  return { up, view };
}
