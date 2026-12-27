// Easel (doodle in the code) on a phone in the shared room: three words to pick from, the paper to draw on, or the blanks to guess on.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { WORDS, COLORS, WIDTHS, RUBBER, SIDE, makePaper, makePen, pieces, inkAt, inkText, judgeGuess, onBlanks, spotOn } from './doodle-rules.js';
import { PENCIL } from './common.js';
import { makePaint } from './doodle-paint.js';

export function makeSketch(P) {
  const { big, esc, fmt } = P, $ = (id) => document.getElementById(id), buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  let color = 0, width = 0, tries = [], triesTk = '', word = ''; // tries = my own guesses in this drawing; word = the one I'm typing
  const mine = () => P.st().turn === P.me, sent = () => { const v = P.mine(); return v && v.tk === P.st().tk ? v : null; }, got = () => (P.st().got || {})[P.me];
  const up = () => { const st = P.st(); return st.phase === 'pick' ? mine() && !sent() : st.phase === 'draw' ? mine() || !got() : false; };
  const pay = () => (P.points()[P.st().key] || {})[P.me] || 0;
  // The blanks. data-i = the place in the word, counting the spaces.
  const maskHTML = () => { const m = String(P.st().mask || ''); let at = 0; return m.split(' ').map((w) => { const from = at; at += w.length + 1; return `<span>${[...w].map((c, k) => `<i data-i="${from + k}" class="${c === '_' ? 'off' : /[A-Z0-9]/.test(c) ? '' : 'mark'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`; }).join(''); };
  // What I'm typing, on top of them.
  function fill() {
    const e = $('dmask'), box = $('dguess'); if (!e || !box) return; const o = onBlanks(String(P.st().mask || ''), word), on = document.activeElement === box;
    e.querySelectorAll('i.off').forEach((c) => { const i = +c.dataset.i, t = o.at[i] || ''; if (c.textContent !== t) { c.textContent = t; c.classList.toggle('typed', !!t); } c.classList.toggle('next', on && i === o.next); });
    let m = e.querySelector('.more'); if (!m && o.more) { m = document.createElement('span'); m.className = 'more'; e.append(m); } if (m) { if (o.more) m.innerHTML = [...o.more].map((c) => `<i class="typed">${esc(c)}</i>`).join(''); else m.remove(); }
    $('dform').classList.toggle('on', on); $('dform').classList.toggle('some', !!word.trim());
  }
  // Paint flies here too: out of the finger of the artist, and with a big screen in the room out of the artist's face on everybody else's phone, in the color they're using right now.
  let paint = null; const box = (q) => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); };
  const wet = () => paint || (paint = makePaint({ after: $('card'), calm: matchMedia('(prefers-reduced-motion:reduce)').matches, size: () => Math.min(innerWidth, innerHeight, 700) * .062, keep: () => ['.dg>.hint', '.dyours', '#dmask', '#dnote', '#dtries', '#dgot', '#dpaper', '.dtools', '.wait h1', '.wait p', '#head'].map(box) }));
  const middle = (q) => { const r = box(q); return r ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight / 3]; }, any = () => 1 + Math.floor(Math.random() * 7);
  // Something moves on the screens where people wait.
  const idle = (n) => { const e = document.querySelector('.wait'); if (!e) return; if (n) wet().burst(box('.wait .em') || box('.wait'), n, 1.2); const t = setInterval(() => { if (!e.isConnected) { clearInterval(t); return; } wet().fling(...middle('.wait .em'), any()); }, 1100); };
  function splashes(el) {
    let had = null; watch(el, (v) => { const t = inkText(v, P.st().tk), old = had; had = t.length; if (old === null || t.length <= old) return; const c = Math.max(0, +t[t.lastIndexOf('!') + 1] || 0), f = $('dface'); for (let i = 0; i < Math.min(3, Math.ceil((t.length - old) / 24)); i++) wet().fling(...middle(f ? '#dface' : '.wait .em'), c, { wait: i * .09 }); if (f) { f.classList.add('busy'); clearTimeout(f._t); f._t = setTimeout(() => f.classList.remove('busy'), 700); } });
  }
  // Follows the drawing for as long as this page shows it.
  const watch = (el, f) => { const st = P.st(), off = P.on(`ans/${inkAt(st.key)}`, (v) => { if (!el.isConnected) { setTimeout(() => off && off()); return; } f(v); }); const look = setInterval(() => { if (!el.isConnected) { clearInterval(look); off(); } }, 1000); };

  function view(base) {
    const st = P.st(), who = P.nameOf(st.turn), alone = P.alone();
    if (st.phase === 'pick') {
      if (!mine() || sent()) return { key: `${base}|wait${st.turn}${sent() ? 1 : 0}`, html: big(mine() ? PENCIL : P.av(st.turn), mine() ? 'Get ready…' : `${who} is picking what to draw`, mine() ? '' : 'Guess it as soon as you see it.'), bind: () => idle(0) };
      return { key: `${base}|pick${st.tk}`, html: `<div class="dpick"><p class="hint">${P.badge()}You’re the artist</p><h1>Pick what to draw</h1>${Object.values(st.offer).map((w, i) => `<button type="button" class="word" data-w="${i}">${esc(WORDS[w].text)}</button>`).join('')}<p class="hint">Don’t say it out loud.</p></div>`, bind: () => { buzz([40, 60, 40]); document.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => P.send({ tk: st.tk, text: b.dataset.w, t: P.now() }); }); } };
    }
    if (st.phase === 'done') {
      const p = pay(), n = Object.keys(st.got || {}).length; if (!st.word) return { key: `${base}|done`, html: big(PENCIL, 'On to the next one') };
      if (mine()) return { key: `${base}|done${p}`, html: big(n ? '🎉' : '🙈', n ? (n === st.of ? 'Everybody got it!' : `${n} of ${st.of} got it`) : 'Nobody got it', p ? `+${fmt(p)} points for your drawing` : ''), bind: () => idle(n ? 16 : 0) };
      return { key: `${base}|done${p}`, html: big(got() ? '🎉' : PENCIL, `It was ${esc(st.word)}`, p ? `+${fmt(p)} points` : ''), bind: () => idle(got() ? 12 : 0) };
    }
    if (mine()) return artist(base);
    if (got()) return { key: `${base}|got`, html: big('🎉', 'You got it!', `+${fmt(got())} points. Don’t tell anyone.`), bind: () => { idle(18); const e = document.querySelector('.wait'); if (e && !alone) splashes(e); } };
    if (triesTk !== st.tk) { triesTk = st.tk; tries = []; word = ''; }
    return {
      key: `${base}|guess${st.tk}`,
      html: `<div class="dg${alone ? ' own' : ''}" id="dg">${alone ? '' : `<div class="dface" id="dface" aria-hidden="true">${P.av(st.turn)}${PENCIL}</div>`}<p class="hint">${P.badge()}What is ${who} drawing?</p><form id="dform"><div class="dfill"><div class="dmask" id="dmask" aria-hidden="true"></div><input id="dguess" maxlength="60" aria-label="Type your guess" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"></div><button><span>Guess</span><span class="tap">Tap to type</span></button></form><p class="dnote" id="dnote" aria-live="polite"></p>${alone ? '<div class="dcell"><div class="dpaper"><canvas id="paper"></canvas></div></div>' : '<div class="dtries" id="dtries"></div>'}</div>`,
      live: () => { const m = maskHTML(), e = $('dmask'); if (e && e._h !== m) { e._h = m; e.innerHTML = m; e.classList.toggle('long', st.mask.length > 17); e.classList.toggle('longer', st.mask.length > 28); e.style.setProperty('--n', Math.max(...st.mask.split(' ').map((w) => w.length))); } fill(); },
      bind: () => {
        const box = $('dguess'), note = $('dnote'), list = $('dtries'); let clear = 0, last = 0; box.value = word;
        const show = () => { if (list) list.innerHTML = tries.slice(-6).reverse().map(([t, k]) => `<span class="${k ? 'near' : ''}">${esc(t)}</span>`).join(''); }; show();
        const guess = () => {
          // Both what was typed and the blanks as they stand count, whichever is better: the letters already there may have been left out. Everybody sees it the way it was typed, unless some letters are already there.
          const w = WORDS[P.st().w], raw = word.trim(), laid = onBlanks(P.st().mask, word).text, t = judgeGuess(raw, w) > judgeGuess(laid, w) || (judgeGuess(raw, w) === judgeGuess(laid, w) && !/[A-Z0-9]/.test(P.st().mask)) ? raw : laid, k = judgeGuess(t, w); if (!t) return; box.value = word = ''; fill();
          // Every guess has a later time than the one before, because that's how the big screen tells them apart.
          last = Math.max(P.now(), last + 1); P.send({ tk: st.tk, text: t, t: last }); tries.push([t, k]); show();
          clearTimeout(clear); note.className = `dnote ${['no', 'near', 'yes'][k]}`; note.textContent = k === 2 ? 'Yes!' : k ? `“${t}” is so close!` : `Not “${t}”`; clear = setTimeout(() => { note.textContent = ''; }, 2600); buzz(k ? [30, 40, 30] : 25); P.tone(k === 2 ? [523, 659, 784, 1047] : k ? [523, 622] : [196]);
          if (!k) $('dmask').animate([0, -8, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 300);
        };
        box.oninput = () => {
          const more = box.value.length > word.length; word = box.value; fill(); if (more) { P.sfx.play('key'); const L = document.querySelectorAll('#dmask .typed'); if (L.length) { const r = L[L.length - 1].getBoundingClientRect(); wet().fling(r.left + r.width / 2, r.top, any(), { reach: innerHeight * .4, big: .6 }); } }
          // The right word goes by itself, as soon as its last letter is in.
          const w = WORDS[P.st().w], o = onBlanks(P.st().mask, word); if (spotOn(word, w) || spotOn(o.text, w) || (o.full && !o.more && judgeGuess(o.text, w) === 2)) guess();
        };
        const end = () => { const n = box.value.length; if (box.selectionStart !== n || box.selectionEnd !== n) box.setSelectionRange(n, n); }; // letters go on at the end, because the blanks don't show where else
        box.onfocus = () => { fill(); setTimeout(end); }; box.onblur = fill; box.onselect = box.onkeyup = box.onclick = end;
        $('dform').onsubmit = (e) => { e.preventDefault(); box.focus(); if (word.trim()) guess(); };
        $('dg').onclick = (e) => { if (!e.target.closest('button,.dcell')) box.focus(); }; if (matchMedia('(hover:hover) and (pointer:fine)').matches) box.focus();
        if (!alone) splashes($('dface')); if (alone) { const paper = makePaper($('paper')); let first = true; watch($('paper'), (v) => { paper.all(inkText(v, st.tk), first); first = false; }); }
      }
    };
  }

  function artist(base) {
    const st = P.st(), one = st.tw === 'one', blind = st.tw === 'blind';
    return {
      key: `${base}|draw${st.tk}`,
      html: `<div class="da"><p class="hint dyours">${P.badge()}Draw <b>${esc(WORDS[st.w].text)}</b></p><div class="dcell"><div class="dpaper" id="dpaper"><canvas id="paper"></canvas>${blind ? '<p class="dblind">You can’t see your lines.<br>Everybody else can.</p>' : ''}</div></div><div class="dtools"><div class="dcolors">${COLORS.map((c, i) => (i === RUBBER ? '' : `<button type="button" data-c="${i}" style="--c:${c}" aria-label="Color ${i + 1}"></button>`)).join('')}<button type="button" data-c="${RUBBER}" class="rub" aria-label="Eraser">Erase</button></div><div class="dacts">${WIDTHS.map((w, i) => `<button type="button" data-s="${i}" aria-label="${['Thin', 'Medium', 'Thick'][i]}"><i style="--d:${[6, 13, 24][i]}px"></i></button>`).join('')}<button type="button" class="txt" id="dundo">Undo</button><button type="button" class="txt" id="dclear">Clear</button></div></div><p class="dgot" id="dgot"></p></div>`,
      live: () => { const L = Object.keys(P.st().got || {}), n = L.length, e = $('dgot'); if (!e || (e._n || 0) === n) return; e._n = n; e.innerHTML = n ? `<span class="dhave">${L.slice(-6).map((p) => P.av(p)).join('')}</span> ${n > 1 ? `${n} people have` : `${P.nameOf(L[0])} has`} it!` : ''; if (n) { buzz(30); P.tone([659, 880]); wet().burst(box('#dgot'), 8, .9); } },
      bind: () => {
        buzz([40, 60, 40]); const c = $('paper'), paper = makePaper(c, { blind }), pen = makePen(), path = `ans/${inkAt(st.key)}`; let n = -1, out = '', down = null, lx = 0, ly = 0, lines = 0;
        const pick = () => { document.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', +b.dataset.c === color)); document.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('on', +b.dataset.s === width)); };
        if (color === RUBBER) color = 0; pick();
        document.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { color = +b.dataset.c; pick(); P.sfx.ink(color, 420, 1); }; }); document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { width = +b.dataset.s; pick(); }; });
        // What was drawn before this page was reloaded comes back first. From then on this phone is ahead of the room.
        watch(c, (v) => { if (n >= 0) return; const old = inkText(v, st.tk); n = Object.keys(v || {}).filter((k) => v[k] && v[k].tk === st.tk).length; paper.all(old, true); lines = paper.count(); });
        let far = 0, px = 0, py = 0; const put = (s) => { out += s; paper.add(s, true); };
        // Every color has its own sound, and higher up is a higher note. The host's own phone hears it from the page behind.
        const hum = (y, x) => { $('dpaper').style.setProperty('--ink', COLORS[color]); far += Math.hypot(x - px, y - py); px = x; py = y; if (far > 120) { far = 0; const r = c.getBoundingClientRect(); wet().fling(r.left + x / SIDE * r.width, r.top + y / SIDE * r.height, color, { big: .8 }); } if (!P.seat) P.sfx.ink(color, y, P.alone() ? 1 : .5); };
        const flush = () => { if (!out || n < 0) return; const now = P.now(), up = {}; pieces(out).forEach((t) => { up[`a${String(n++).padStart(4, '0')}`] = { tk: st.tk, t: now, text: t }; }); out = ''; P.update(path, up); };
        const timer = setInterval(() => { if (!c.isConnected) { clearInterval(timer); paper.stop(); return; } flush(); }, 200);
        const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SIDE, (e.clientY - r.top) / r.height * SIDE]; };
        c.onpointerdown = (e) => {
          e.preventDefault(); if (down !== null || n < 0 || n > 2500) return; if (one && lines) { $('dgot')._n = 0; $('dgot').textContent = 'One line only. Clear it to start over.'; return; }
          down = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { /* fine */ } [lx, ly] = at(e); put(pen.down(color, color === RUBBER ? Math.max(1, width) : width, lx, ly)); px = lx; py = ly; far += 50; hum(ly, lx); lines++; const b = $('dpaper').querySelector('.dblind'); if (b) b.remove();
        };
        const move = (e) => { if (e.pointerId !== down) return; e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach((q) => { const [x, y] = at(q); if (Math.hypot(x - lx, y - ly) < 5) return; lx = x; ly = y; put(pen.to(x, y)); hum(y, x); }); };
        c.onpointermove = move; c.onpointerup = c.onpointercancel = (e) => { if (e.pointerId === down) { down = null; flush(); } };
        ['touchstart', 'touchmove'].forEach((k) => c.addEventListener(k, (e) => e.preventDefault(), { passive: false })); // iPhones: no scrolling, no magnifier
        $('dundo').onclick = () => { if (down === null && lines) { lines--; put('('); P.sfx.play('undo'); } }; $('dclear').onclick = () => { if (down === null && lines) { lines = 0; put(')'); P.sfx.play('crumple'); } };
      }
    };
  }
  return { up, view };
}
