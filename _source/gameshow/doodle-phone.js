// Easel (doodle in the code) on a phone in the shared room: three words to pick from, the paper to draw on, or the blanks to guess on.
// phone.js follows the room and draws the page. It passes in what this needs as P.
import { setTimeout, clearTimeout, setInterval } from './pause.js';
import { WORDS, COLORS, WIDTHS, RUBBER, SIDE, across, along, makePaper, makePen, pieces, inkAt, inkText, judgeGuess, onBlanks, spotOn, sheets, draws } from './doodle-rules.js';
import { PENCIL } from './common.js';
import { turnNote } from './turn-note.js';
import { makePaint } from './doodle-paint.js';
import { HAVOC, KINDS, DUEL, messOf, jolt, havoc } from './doodle-havoc.js';

const NUM = ['', '', 'two', 'three', 'four', 'five', 'six'];
export function makeSketch(P) {
  const { big, esc, fmt } = P, $ = (id) => document.getElementById(id), buzz = (p) => { if (navigator.vibrate) navigator.vibrate(p); };
  let color = 0, width = 0, tries = [], triesTk = '', word = ''; // tries = my own guesses in this drawing; word = the one I'm typing
  // Several people can draw at once (st.all), each on their own paper. my() = mine, all() = there's more than one.
  const mine = () => draws(P.st(), P.me), all = () => !!P.st().all, my = () => sheets(P.st()).find((x) => x.p === P.me) || sheets(P.st())[0], sent = () => { const v = P.mine(); return v && v.tk === P.st().tk ? v : null; }, got = () => (P.st().got || {})[P.me];
  // Pass the pencil: the other artists know the word, so they don't guess. They wait for the pencil.
  const crew = () => Object.values(P.st().crew || {}), waits = () => !mine() && crew().includes(P.me); // never with four at once: then everybody in the crew has a pencil
  // Whoever got it has one thing to throw at the drawing. With no big screen the page goes back to the drawing after that, or after ten seconds.
  let since = 0, sinceTk = '', shot = ''; const armed = () => { const st = P.st(); if (st.phase !== 'draw' || !got() || shot === st.tk || messOf(st).some((m) => m.p === P.me)) return false; if (sinceTk !== st.tk) { sinceTk = st.tk; since = P.now(); } return !P.alone() || P.now() < since + 10000; };
  const up = () => { const st = P.st(); return st.phase === 'pick' ? mine() && !sent() : st.phase === 'draw' ? mine() || (waits() ? P.now() < st.t0 + 5000 : !got() || armed()) : false; };
  const names = (L) => L.map((p) => P.nameOf(p)).join(', ').replace(/, ([^,]*)$/, ' and $1');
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
  function splashes(el, key, face = '#dface') {
    let had = null; watch(el, (v) => { const t = inkText(v, P.st().tk), old = had; had = t.length; if (old === null || t.length <= old) return; const c = Math.max(0, +t[t.lastIndexOf('!') + 1] || 0), f = document.querySelector(face); for (let i = 0; i < Math.min(3, Math.ceil((t.length - old) / 24)); i++) wet().fling(...middle(f ? face : '.wait .em'), c, { wait: i * .09 }); if (f) { f.classList.add('busy'); clearTimeout(f._t); f._t = setTimeout(() => f.classList.remove('busy'), 700); } }, key);
  }
  const allSplashes = (el) => sheets(P.st()).forEach((x) => splashes(el, x.key, all() ? `#dface [data-q="${x.i}"]` : '#dface'));
  // Follows the drawing for as long as this page shows it.
  const watch = (el, f, key = P.st().key) => { const off = P.on(`ans/${inkAt(key)}`, (v) => { if (!el.isConnected) { setTimeout(() => off && off()); return; } f(v); }); const look = setInterval(() => { if (!el.isConnected) { clearInterval(look); off(); } }, 1000); };

  function view(base) {
    const st = P.st(), who = P.nameOf(st.turn), alone = P.alone();
    if (st.phase === 'pick') {
      if (!mine() || sent()) return { key: `${base}|wait${st.turn}${sent() ? 1 : 0}`, html: big(mine() || all() ? PENCIL : P.av(st.turn), mine() ? 'Get ready…' : all() ? 'They’re picking what to draw' : `${who} is picking what to draw`, mine() ? '' : 'Guess it as soon as you see it.'), bind: () => idle(0) };
      return { key: `${base}|pick${st.tk}`, html: `<div class="dpick"><p class="hint">${P.badge()}${all() ? `You’re one of ${NUM[crew().length] || ''} artists` : 'You’re the artist'}</p><h1>Pick what to draw</h1>${Object.values(st.offer).map((w, i) => `<button type="button" class="word" data-w="${i}">${esc(WORDS[w].text)}</button>`).join('')}<p class="hint">${all() ? `The first tap picks it for ${crew().length === 2 ? 'both' : `all ${NUM[crew().length] || ''}`} of you.` : 'Don’t say it out loud.'}</p>${alone ? '' : turnNote('Turn your phone sideways for wider paper')}</div>`, bind: () => { buzz([40, 60, 40]); document.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => P.send({ tk: st.tk, text: b.dataset.w, t: P.now() }); }); } };
    }
    if (st.phase === 'done') {
      const p = pay(), n = Object.keys(st.got || {}).length; if (!st.word) return { key: `${base}|done`, html: big(PENCIL, 'On to the next one') };
      if (mine() || waits()) return { key: `${base}|done${p}`, html: big(n ? '🎉' : '🙈', n ? (n === st.of ? 'Everybody got it!' : `${n} of ${st.of} got it`) : 'Nobody got it', p ? `+${fmt(p)} points for your drawing` : ''), bind: () => idle(n ? 16 : 0) };
      return { key: `${base}|done${p}`, html: big(got() ? '🎉' : PENCIL, `It was ${esc(st.word)}`, p ? `+${fmt(p)} points` : ''), bind: () => idle(got() ? 12 : 0) };
    }
    if (mine()) return artist(base);
    if (waits()) return { key: `${base}|crew${st.tk}`, html: `<div class="wait"><div class="em">${PENCIL}</div><p>You’re all drawing</p><h1>${esc(WORDS[st.w].text)}</h1><p id="dnext"></p></div>`, live: () => { const L = crew(), n = L.indexOf(P.me) - st.leg % L.length, t = (n + L.length) % L.length === 1 ? 'You’re next. Get ready!' : `${P.nameOf(P.st().turn)} has the pencil`, e = $('dnext'); if (e && e.textContent !== t) e.textContent = t; }, bind: () => idle(0) };
    if (got()) {
      const can = armed(), m = messOf(st).find((x) => x.p === P.me) || (shot === st.tk ? {} : null), yes = `+${fmt(got())} points. Don’t tell anyone.`, still = () => { const e = document.querySelector('.wait'); if (e && !alone) allSplashes(e); };
      if (!can) return { key: `${base}|got`, html: big(m ? '😈' : '🎉', m ? 'Take that!' : 'You got it!', yes), bind: () => { idle(m ? 6 : 18); still(); } };
      return { key: `${base}|arm`, html: `<div class="wait darm"><h1>You got it!</h1><p>${yes}</p><p class="dwhat">Now make it harder for the rest. You get one.</p><div class="dmesses">${KINDS.map((k) => `<button type="button" data-mess="${k}"><b>${HAVOC[k].name}</b><span>${HAVOC[k].does}</span></button>`).join('')}</div></div>`,
        bind: () => { wet().burst(box('.wait h1'), 18, 1.2); still(); document.querySelectorAll('[data-mess]').forEach((b) => { b.onclick = () => { if (shot === st.tk) return; shot = st.tk; buzz([60, 40, 120]); P.sfx.play(HAVOC[b.dataset.mess].sound); P.send({ tk: st.tk, text: `*${b.dataset.mess}`, t: P.now() }); }; }); } };
    }
    if (triesTk !== st.tk) { triesTk = st.tk; tries = []; word = ''; }
    return {
      key: `${base}|guess${st.tk}`,
      html: `<div class="dg${alone ? ' own' : ''}" id="dg">${alone ? '' : `<div class="dface${all() ? ' many' : ''}" style="--k:${crew().length}" id="dface" aria-hidden="true">${all() ? crew().map((p, i) => `<span data-q="${i}">${P.av(p)}</span>`).join('') : P.av(st.turn)}${PENCIL}</div>`}<p class="hint">${P.badge()}${all() ? 'What are they drawing?' : crew().length ? `What are ${names(crew())} drawing?` : `What is ${who} drawing?`}</p><form id="dform"><div class="dfill"><div class="dmask" id="dmask" aria-hidden="true"></div><input id="dguess" maxlength="60" aria-label="Type your guess" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"></div><button><span>Guess</span><span class="tap">Tap to type</span></button></form><p class="dnote" id="dnote" aria-live="polite"></p>${alone ? `<div class="dcell">${all() ? `<div class="dfour" data-k="${sheets(st).length}" style="--k:${crew().length}">${crew().map((p) => `<button type="button" class="dq" aria-label="${P.nameOf(p)}"><span class="dqc"><span class="dpaper"><canvas></canvas></span></span></button>`).join('')}</div>` : '<div class="dpaper" id="dpaper"><canvas id="paper"></canvas></div>'}</div>` : '<div class="dtries" id="dtries"></div>'}</div>`,
      live: () => { const m = maskHTML(), e = $('dmask'); if (e && e._h !== m) { e._h = m; e.innerHTML = m; e.classList.toggle('long', st.mask.length > 17); e.classList.toggle('longer', st.mask.length > 28); e.style.setProperty('--n', Math.max(...st.mask.split(' ').map((w) => w.length))); } fill(); const s = P.st(); if (alone) document.querySelectorAll('.dg .dpaper').forEach((p, q) => { p.classList.toggle('turning', s.tw === 'spin'); havoc(p, s, P.now(), { q: s.all ? q : undefined, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, told: (x, h) => { if (!P.seat) P.sfx.play(h.sound); const n = $('dnote'); if (n && !n.textContent) { const t = `${x.p ? P.nameOf(x.p) : 'Somebody'} ${s.all ? h.hit(P.nameOf(crew()[x.q])) : h.did}`; n.className = 'dnote near'; n.innerHTML = t; const had = n.textContent; setTimeout(() => { if (n.textContent === had) n.textContent = ''; }, 2600); } } }); }); },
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
        // Slow typists: just before the time is up, what they have goes in as it is.
        const bell = setInterval(() => { if (!box.isConnected) { clearInterval(bell); return; } const s = P.st(), left = s.limit ? s.t0 + s.limit - P.now() : 9e9; if (s.phase === 'draw' && s.tk === st.tk && left < 600 && left > -600 && word.trim()) guess(); }, 100);
        $('dform').onsubmit = (e) => { e.preventDefault(); box.focus({ preventScroll: true }); if (word.trim()) guess(); };
        $('dg').onclick = (e) => { if (!e.target.closest('button,.dcell')) box.focus({ preventScroll: true }); };
        // Four small drawings: a tap makes one big, and another tap brings the rest back. The keyboard stays as it is.
        document.querySelectorAll('.dg .dq').forEach((q) => { q.onpointerdown = (e) => { if (document.activeElement === box) e.preventDefault(); }; q.onclick = () => { const on = !q.classList.contains('on'), F = q.parentNode; [...F.children].forEach((x) => x.classList.toggle('on', on && x === q)); F.classList.toggle('zoom', on); }; }); if (matchMedia('(hover:hover) and (pointer:fine)').matches) box.focus({ preventScroll: true });
        if (!alone) allSplashes($('dface')); else [...document.querySelectorAll('.dg .dpaper canvas')].forEach((c, i) => { const paper = makePaper(c); paper.fade(st.tw === 'fade'); let first = true; watch(c, (v) => { paper.all(inkText(v, st.tk), first); first = false; }, sheets(st)[i].key); });
      }
    };
  }

  // Two players: the artist's one throw. The row stays when it's gone, so the paper keeps its size in the middle of a line.
  function duel() {
    const e = $('dduel'); if (!e) return; const st = P.st(), gone = shot === st.tk || messOf(st).some((m) => m.p === P.me), who = P.rival(), t = gone ? 'Thrown!' : `Throw one at ${who}`; if (e._h === t) return; e._h = t; e.firstChild.innerHTML = t; e.classList.toggle('gone', gone); e.querySelectorAll('button').forEach((b) => { b.disabled = gone; });
  }
  // With a big screen the paper is as wide as the phone when it's held sideways, and so it is on the big screen. The same question as in doodle.css.
  const side = matchMedia('(max-height:500px) and (min-width:520px) and (min-aspect-ratio:1/1)');
  function artist(base) {
    const st = P.st(), one = st.tw === 'one', blind = st.tw === 'blind', mirror = st.tw === 'mirror', giant = st.tw === 'giant'; if (giant) width = 2;
    return {
      key: `${base}|draw${st.tk}|${st.leg || 0}`,
      html: `<div class="da${P.alone() ? '' : ' far'}" style="--n:${Math.max(4, ...WORDS[st.w].text.split(/[ -]/).map((x) => x.length))};--t:${WORDS[st.w].text.length}"><p class="hint dyours">${P.badge()}Draw <b>${esc(WORDS[st.w].text)}</b></p><div class="dcell"><div class="dpaper" id="dpaper"><canvas id="paper"></canvas>${blind ? '<p class="dblind">You can’t see your lines.<br>Everybody else can.</p>' : ''}</div></div><div class="dtools"><div class="dcolors">${COLORS.map((c, i) => (i === RUBBER ? '' : `<button type="button" data-c="${i}" style="--c:${c}" aria-label="Color ${i + 1}"></button>`)).join('')}<button type="button" data-c="${RUBBER}" class="rub" aria-label="Eraser">Erase</button></div><div class="dacts">${giant ? '' : WIDTHS.map((w, i) => `<button type="button" data-s="${i}" aria-label="${['Thin', 'Medium', 'Thick'][i]}"><i style="--d:${[6, 13, 24][i]}px"></i></button>`).join('')}<button type="button" class="txt" id="dundo">Undo</button><button type="button" class="txt" id="dclear">Clear</button></div>${st.duel ? `<div class="dduel" id="dduel"><span></span>${DUEL.map((k) => `<button type="button" data-mess="${k}">${HAVOC[k].name}</button>`).join('')}</div>` : ''}</div>${st.try ? '<button type="button" class="go dgot" id="dtried">I’m done</button>' : '<p class="dgot" id="dgot"></p>'}</div>`,
      live: () => {
        const e = $('dgot'); if (!e) return; duel();
        // The artist hears about it when somebody makes trouble. The paper here stays as it is, except for a shaking hand.
        const seen = e._m || (e._m = new Set()); messOf(P.st(), all() ? my().i : undefined).forEach((m) => {
          if (seen.has(m.t)) return; seen.add(m.t); if (P.now() > m.t + 2500) return; const h = HAVOC[m.k]; e.innerHTML = `<b class="dhey">${m.p === P.me ? 'You' : m.p ? P.nameOf(m.p) : 'Somebody'} ${h.did.replace('the artist', 'your hand')}</b>`;
          if (m.p !== P.me) P.sfx.play(h.sound); buzz(m.k === 'quake' ? [90, 40, 90, 40, 160, 40, 90] : [60, 40, 60]); if (m.k === 'quake') $('dpaper').animate([0, -7, 8, -6, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420, iterations: 3, composite: 'add' });
          e._till = P.now() + 2500; setTimeout(have, 2600);
        });
        // Who has it, under the drawing.
        function have() { const L = Object.keys(P.st().got || {}), n = L.length; if (!e.isConnected || P.now() < (e._till || 0)) return; const more = n > (e._n || 0); if (!more && !e._till) return; e._till = 0; e._n = n; e.innerHTML = n ? `<span class="dhave">${L.slice(-6).map((p) => P.av(p)).join('')}</span> ${n > 1 ? `${n} people have` : `${P.nameOf(L[0])} has`} it!` : ''; if (more) { buzz(30); P.tone([659, 880]); wet().burst(box('#dgot'), 8, .9); } }
        have();
      },
      bind: () => {
        buzz([40, 60, 40]); const c = $('paper'), sheet = $('dpaper'), pen = makePen(), paper = makePaper(c, { blind, turned: (wide) => { sheet.classList.toggle('wide', wide); pen.wide(wide); } }), path = `ans/${inkAt(my().key)}`; let n = -1, out = '', down = null, lx = 0, ly = 0, lines = 0;
        const pick = () => { document.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', +b.dataset.c === color)); document.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('on', +b.dataset.s === width)); };
        if (color === RUBBER) color = 0; pick();
        document.querySelectorAll('#dduel [data-mess]').forEach((b) => { b.onclick = () => { if (shot === st.tk || P.st().phase !== 'draw') return; shot = st.tk; buzz([60, 40, 120]); P.sfx.play(HAVOC[b.dataset.mess].sound); P.send({ tk: st.tk, text: `*${b.dataset.mess}`, t: P.now() }); b.classList.add('on'); duel(); }; });
        document.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { color = +b.dataset.c; pick(); P.sfx.ink(color, 420, 1); }; }); document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { width = +b.dataset.s; pick(); }; });
        let far = 0, px = 0, py = 0; const put = (s) => { out += s; paper.add(s, true); };
        // Turned sideways the paper gets wider. Turned back it stays that way as long as there's something on it, so nothing falls off.
        function turn() { if (n < 0 || !c.isConnected || P.alone()) return; const want = side.matches; if (want === paper.wide() || (!want && lines)) return; down = null; put(want ? '<' : '>'); }
        const turned = () => { if (c.isConnected) { down = null; turn(); } else side.removeEventListener('change', turned); }; side.addEventListener('change', turned);
        // Every color has its own sound, and higher up is a higher note. The host's own phone hears it from the page behind.
        const hum = (y, x) => { $('dpaper').style.setProperty('--ink', COLORS[color]); far += Math.hypot(x - px, y - py); px = x; py = y; if (far > 120) { far = 0; const r = c.getBoundingClientRect(); wet().fling(r.left + across(x, paper.wide()) * r.width, r.top + y / SIDE * r.height, color, { big: .8 }); } if (!P.seat) P.sfx.ink(color, y, P.alone() ? 1 : .5); };
        const flush = () => { if (!out || n < 0) return; const now = P.now(), up = {}; pieces(out).forEach((t) => { up[`a${String(n++).padStart(4, '0')}`] = { tk: st.tk, t: now, text: t }; }); out = ''; P.update(path, up); };
        const timer = setInterval(() => { if (!c.isConnected) { clearInterval(timer); paper.stop(); return; } flush(); }, 200);
        const at = (e) => { const r = c.getBoundingClientRect(), x = along((e.clientX - r.left) / r.width, paper.wide()), y = (e.clientY - r.top) / r.height * SIDE, [a, b] = jolt(P.st(), P.now(), all() ? my().i : undefined); return [(mirror ? SIDE - x : x) + a, y + b]; };
        if (st.tw === 'shrink') $('dpaper').animate([{ transform: 'none' }, { transform: 'scale(.24)' }], { duration: st.limit, fill: 'both' }).currentTime = P.now() - st.t0;
        if (st.crew) P.sfx.play('turn'); if (st.tw === 'fade') paper.fade(true);
        // What was drawn before this page was reloaded comes back first. From then on this phone is ahead of the room.
        watch(c, (v) => { if (n >= 0) return; const old = inkText(v, st.tk); n = Math.max((st.leg || 0) * 400, Object.keys(v || {}).filter((k) => v[k] && v[k].tk === st.tk).length); // the next artist leaves room for what the last one was still sending
          paper.all(old, true); lines = paper.count(); turn(); }, my().key);
        c.onpointerdown = (e) => {
          e.preventDefault(); if (down !== null || n < 0 || n > (st.crew ? 9900 : 2500)) return; if (one && lines) { $('dgot')._till = 1; $('dgot').textContent = 'One line only. Clear it to start over.'; return; }
          down = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { /* fine */ } [lx, ly] = at(e); put(pen.down(color, color === RUBBER ? Math.max(1, width) : width, lx, ly)); px = lx; py = ly; far += 50; hum(ly, lx); lines++; const b = $('dpaper').querySelector('.dblind'); if (b) b.remove();
        };
        const move = (e) => { if (e.pointerId !== down) return; e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach((q) => { const [x, y] = at(q); if (Math.hypot(x - lx, y - ly) < 5) return; lx = x; ly = y; put(pen.to(x, y)); hum(y, x); }); };
        c.onpointermove = move; c.onpointerup = c.onpointercancel = (e) => { if (e.pointerId === down) { down = null; flush(); } };
        ['touchstart', 'touchmove'].forEach((k) => c.addEventListener(k, (e) => e.preventDefault(), { passive: false })); // iPhones: no scrolling, no magnifier
        if (st.try) $('dtried').onclick = () => P.send({ tk: st.tk, t: P.now(), text: 'done' });
        $('dundo').onclick = () => { if (down === null && lines) { lines--; put('('); P.sfx.play('undo'); turn(); } }; $('dclear').onclick = () => { if (down === null && lines) { lines = 0; put(')'); P.sfx.play('crumple'); turn(); } };
      }
    };
  }
  return { up, view };
}
