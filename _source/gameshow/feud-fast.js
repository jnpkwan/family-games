// How a game of Chorus ends: the team that's ahead sends two players into the final round. Six questions, one clock each, and every answer pays by how high it ranks.
// The second player hears the same questions and can't repeat an answer. Then the whole team gets the trophy.
// The big screen runs it and judges it. Phases: pick (who plays), ready, quick (typing), tally (the answers open one by one), done (the trophy). Phones: fast() in phone.js.
import { esc, fmt, match, norm, boardFor } from './common.js';
import { hear } from './heard.js';
import { av } from './faces.js';
import { sign } from './turn-sign.js';
import { hooray, lineUp, rival, SET } from './feud-stage.js';

export const TROPHY = '<svg class="cup" viewBox="0 0 120 130" aria-hidden="true"><path d="M26 22H6Q4 58 38 62M94 22H114Q116 58 82 62" fill="none" stroke="#E69A14" stroke-width="9" stroke-linecap="round"/><path d="M22 8H98Q98 78 60 82Q22 78 22 8Z" fill="#FFD257"/><path d="M34 14H48Q46 54 56 72Q34 58 34 14Z" fill="#FFF3C4"/><path d="M52 80H68V100H52Z" fill="#E69A14"/><path d="M34 98H86V112H34Z" fill="#FFD257"/><path d="M26 110H94V126H26Z" fill="#8A3A12"/><path d="M60 24l6 13 14 1.500-10.500 9.500 3 14L60 55l-12.500 7 3-14L40 38.500 54 37Z" fill="#fff"/></svg>';
export const FAST = 'f-fast';

export function makeFast(H) {
  const F = H.F, qs = () => H.cur().qs, N = () => qs().length, name = (p) => H.nameOf(p), sum = (L) => L.reduce((n, a) => n + (a ? a.pts : 0), 0);
  const goalOf = (st) => (st.duo.length > 1 ? F.goal : F.goal / 2);
  // What each team took home in the rounds of this game. The one with more plays the final.
  function totals() { const n = [0, 0], log = H.log(); H.rounds().forEach((k) => { const x = log[k]; if (x && x.b && x.w !== undefined) n[x.w] += x.b; }); return n; }
  const alone = () => H.side(0).length + H.side(1).length < 2, each = () => (H.side(H.st().team).length > 1 ? ' each' : '');
  function start(s, base) {
    const n = totals(), up = [0, 1].map((t) => H.side(t).length), t = !up[0] ? 1 : !up[1] ? 0 : n[0] === n[1] ? Math.floor(Math.random() * 2) : n[0] > n[1] ? 0 : 1;
    const me = alone() && H.side(t)[0]; if (me) return H.put(Object.assign(base, { phase: 'ready', team: t, was: n, duo: [me], full: true, turn: me, g: [[], []], h: 0, r: 0, i: 0, tk: H.tk(), limit: 4200 }), true); // on your own there's nobody to choose from
    H.put(Object.assign(base, { phase: 'pick', team: t, was: n, duo: [], g: [[], []], h: 0, r: 0, i: 0, tk: H.tk(), limit: F.pickSeconds * 1000 }), true);
  }
  const need = (st) => Math.min(2, H.side(st.team).length);
  const ready = (h, more) => H.put(Object.assign({ phase: 'ready', h, turn: H.st().duo[h], r: 0, i: 0, msg: null, t0: H.now(), limit: 4200 }, more));
  const go = () => { const { h } = H.st(); H.put({ phase: 'quick', i: 0, q: qs()[0].q, tk: H.tk(), t0: H.now(), limit: (h ? F.fastSecond : F.fastFirst) * 1000 }); };
  const tally = () => H.put({ phase: 'tally', r: 0, q: undefined, msg: null, t0: H.now(), limit: 1500 });
  function answer(text) {
    const st = H.st(), { h, i } = st, B = boardFor(qs()[i]), n = text ? match(text, B) : -1, one = h ? st.g[0][i] : null;
    if (one && one.text && text && (n >= 0 ? n === one.n : norm(text) === norm(one.text))) return H.put({ tk: H.tk(), msg: { k: 'dup', text } });
    const g = st.g.map((L) => [...L]); g[h][i] = { text, n, pts: n >= 0 ? B[n].pts : 0 };
    if (i + 1 < N()) H.put({ g, i: i + 1, q: qs()[i + 1].q, tk: H.tk(), msg: null }); else { H.put({ g }); tally(); }
  }
  function end() {
    const st = H.st(), L = H.side(st.team), got = sum(st.g[0]) + sum(st.g[1]), hit = got >= goalOf(st), all = got + (hit ? F.goalBonus : 0), pts = {}; L.forEach((p) => { pts[p] = all; });
    H.setPts(st.key, pts); H.finished(st.key, { t: 'The final round', b: all, to: L, w: st.team }); H.put({ phase: 'done', won: st.team, bank: all, hit, limit: 0, t0: H.now(), msg: { k: 'champ' } });
  }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit, late = now > st.t0 + st.limit + 700;
    if (st.phase === 'pick') {
      const L = H.side(st.team); if (!L.length) { if (H.side(1 - st.team).length) H.put({ team: 1 - st.team, duo: [], tk: H.tk(), t0: now }); return; }
      const in_ = st.duo.filter((p) => L.includes(p)), more = L.map(H.typed).filter((a) => a && a.text === 'go' && !in_.includes(a.pid)).sort((a, b) => a.t - b.t).map((a) => a.pid); let duo = in_.concat(more).slice(0, 2);
      if (over && !st.full) duo = duo.concat(H.line(L).filter((p) => !duo.includes(p))).slice(0, 2);
      if (duo.join() !== st.duo.join()) return H.put(duo.length >= need(st) ? { duo, full: true, t0: now, limit: 1800 } : { duo }); if (over && st.full) ready(0);
    } else if (st.phase === 'ready') { if (over) go(); } else if (st.phase === 'quick') {
      if (!H.players()[st.turn]) return tally(); const a = H.typed(st.turn); if (a) return answer(a.text.trim()); if (late) tally();
    } else if (st.phase === 'tally' && over) {
      if (st.r < N()) return H.put({ r: st.r + 1, t0: now, limit: st.r + 1 === N() ? 3200 : 1900 });
      if (!st.h && st.duo.length > 1) ready(1); else end();
    }
  }
  const skip = () => { const st = H.st(); if (st.phase === 'quick') answer(''); else if (st.phase === 'pick') H.put({ limit: 1 }); };
  // The host can send somebody in from the big screen too.
  const pick = (p) => { const st = H.st(); if (st.phase !== 'pick' || st.full) return; const duo = st.duo.includes(p) ? st.duo.filter((x) => x !== p) : st.duo.concat(p).slice(-2); H.put(duo.length >= need(st) ? { duo, full: true, t0: H.now(), limit: 1800 } : { duo }); };
  // A good answer that got nothing: the host taps it and says which one it was.
  function fix(h, i) {
    const st = H.st(), a = (st.g[h] || [])[i]; if (!a || !a.text || a.pts || !['tally', 'done'].includes(st.phase)) return; const B = boardFor(qs()[i]), taken = ((st.g[1 - h] || [])[i] || {}).n, e = document.createElement('div'); e.className = 'choose';
    const rest = Math.max(1500, st.t0 + st.limit - H.now()), timed = st.limit; if (timed) H.put({ limit: 0 });
    e.innerHTML = `<div class="which"><h2>Which one is “${esc(a.text)}”?</h2><div class="row">${B.map((b, n) => (n === taken ? '' : `<button type="button" data-n="${n}">${esc(b.text)}<small>${b.pts}</small></button>`)).join('')}</div><button type="button" data-n="">Never mind</button></div>`; document.body.append(e);
    e.onclick = (ev) => { const b = ev.target.closest('[data-n]'); if (!b) return; e.remove(); const back = timed ? { limit: rest, t0: H.now() } : {}; if (b.dataset.n === '') { if (timed) H.put(back); return; } const n = +b.dataset.n, g = H.st().g.map((L) => [...L]); g[h][i] = { text: a.text, n, pts: B[n].pts }; hear(qs()[i].q, B[n].text, a.text); H.put(Object.assign({ g }, back)); if (H.st().phase === 'done') end(); };
  }

  /* ---------- what the room sees ---------- */
  let was = '', open = {}, bowed = false;
  function build(el) {
    was = ''; open = {}; bowed = false;
    el.innerHTML = `<div class="ff fast">${SET}<i class="fbeam b0"></i><i class="fbeam b1"></i><p class="eyebrow"><b>${esc(H.NAME)}</b> The final round</p><h1 class="q">${N()} quick questions for the trophy</h1><div class="fst"><div class="fhd"><span></span><b id="fh0"></b><b id="fh1"></b></div>${qs().map((q, i) => `<div class="frw" id="fr${i}"><span>${esc(q.q)}</span><button type="button" data-fix="0.${i}"><b></b><em></em></button><button type="button" data-fix="1.${i}"><b></b><em></em></button></div>`).join('')}</div><div class="foot"><p class="talk" id="talk"></p><div class="fgl"><i id="fbar"></i><span id="fgoal"></span><b id="bank">0</b></div></div><div class="fmid" id="mid"></div></div>`;
  }
  const $ = (id) => document.getElementById(id), html = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  function live() {
    const st = H.st(), first = !was, sig = `${st.phase}.${st.h}.${st.r}.${st.i}.${st.tk}.${(st.msg || {}).k || ''}`, fresh = sig !== was, ph = st.phase, was0 = was; was = sig; const team = H.team(st.team), goal = goalOf(st);
    [0, 1].forEach((h) => { const p = st.duo[h], e = $(`fh${h}`); html(e, p ? `${av(H.players()[p])}<span>${name(p)}</span>` : ''); e.classList.toggle('on', st.h === h && ['ready', 'quick', 'tally'].includes(ph)); });
    const shown = (h) => (h < st.h || ph === 'done' ? N() : h === st.h && ph === 'tally' ? st.r : 0);
    qs().forEach((_, i) => {
      const row = $(`fr${i}`); row.classList.toggle('now', (ph === 'quick' && st.i === i) || (ph === 'tally' && st.r - 1 === i));
      [0, 1].forEach((h) => {
        const e = row.children[1 + h], a = st.g[h][i], on = i < shown(h), k = !on ? (a || (ph === 'tally' && h === st.h) ? 'fin' : ph === 'quick' && h === st.h && i === st.i ? 'ftyp' : '') : `${a && a.text}.${a ? a.pts : 0}`, id = `${h}.${i}`; if (e._k === k) return; const flip = on && !first && open[id] === undefined; e._k = k;
        e.className = on ? `fon${a && a.pts ? ' fgood' : ''}` : k; e.children[0].textContent = on ? (a && a.text) || 'No answer' : k === 'fin' ? '● ● ●' : ''; e.children[1].textContent = ''; H.fit(e.children[0]);
        if (!on) return; const pts = a ? a.pts : 0, land = () => { e.classList.add('fpaid'); e.children[1].textContent = pts; H.fit(e.children[0]); if (!flip) return; if (pts) { H.sfx(pts >= 400 ? 'yes' : 'open'); H.coins(e, $('bank'), Math.min(14, 3 + pts / 50 | 0)); if (pts >= 500) H.yell('Top answer!', 1200); } else H.sfx('nope'); count(); }; open[id] = 1;
        if (flip) { H.sfx('pop'); e.animate([{ transform: 'rotateX(-80deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'ease-out' }); H.later(850, land); } else land();
      });
    });
    function count() {
      const s = H.st(), n = (h) => (h < s.h || s.phase === 'done' ? N() : h === s.h && s.phase === 'tally' ? s.r : 0), t = sum(s.g[0].slice(0, n(0))) + sum(s.g[1].slice(0, n(1))), b = $('fbar'); if (!b) return; H.roll($('bank'), t); b.style.width = `${Math.min(100, t / goal * 100)}%`;
      const hit = t >= goal, e = b.parentNode; if (hit && !e.classList.contains('hit') && !first && s.phase !== 'done') H.later(250, () => { H.yell(`+${fmt(F.goalBonus)} bonus!`, 1500); H.sfx('fanfare5'); H.sfx('cheer'); H.cannons(true, true, 90); }); e.classList.toggle('hit', hit);
    }
    if (first || ph !== 'tally') count(); html($('fgoal'), `${fmt(goal)} wins a bonus`);
    const p = st.turn, left = need(st) - st.duo.length;
    H.talk(ph === 'pick' ? `${team} plays the final round!` : ph === 'ready' ? `<b>${name(p)}</b> is next` : ph === 'quick' ? ((st.msg || {}).k === 'dup' ? `“${esc(st.msg.text)}” is taken. <b>${name(p)}</b>, say something else!` : sign({ face: av(H.players()[p]), name: name(p), label: `Question ${st.i + 1} of ${N()}`, next: !st.h && st.duo[1] ? name(st.duo[1]) : '' })) : ph === 'tally' ? `How did <b>${name(p)}</b> do?` : alone() ? `${fmt(st.bank)} points. What a finish!` : `${team} takes ${fmt(st.bank)} points${each()}!`, ph === 'done' ? 'good' : (st.msg || {}).k === 'dup' ? 'bad' : '');
    let k = '', h = '';
    if (ph === 'pick') { k = `pick${st.duo.join()}${H.side(st.team).join()}`; h = `<div class="fvol t${st.team}"><h2>${team} plays the final!</h2><p>${left > 0 ? `${left === 2 ? 'Two players' : st.duo.length ? 'One more player' : 'One player'}: tap “I’ll go” on your phone` : 'Here they come!'}</p><div>${H.side(st.team).map((q) => `<button type="button" data-duo="${esc(q)}" class="${st.duo.includes(q) ? 'on' : ''}"><i>${av(H.players()[q])}</i><b>${name(q)}</b></button>`).join('')}</div></div>`; }
    if (ph === 'ready') { k = `ready${st.h}`; h = `<div class="fvol one t${st.team}"><i>${rival(H.players()[p], st.team)}</i><h2>${name(p)}, get ready!</h2><p>${st.h ? 'Same questions. You can’t repeat an answer.' : `${N()} questions, ${F.fastFirst} seconds. First thing that comes to mind!`}</p></div>`; }
    if (ph === 'done' && (bowed || first)) { bowed = true; k = `champ${st.bank}`; h = hooray(H.side(st.team), H.players(), st.team, alone() ? 'You did it!' : `${team} wins it all!`, `+${fmt(st.bank)} points${each()}`, TROPHY); }
    const e = $('mid'); if (e._k !== k) { e._k = k; e.classList.toggle('fup', !!k); document.querySelector('.ff').classList.toggle('bows', !!k); if (h) { e.innerHTML = h; lineUp(e); } }
    if (!fresh || first) return;
    if (ph === 'pick') H.sfx('pop'); if (ph === 'ready') H.sfx('horn'); if (ph === 'quick') H.sfx((st.msg || {}).k === 'dup' ? 'nope' : st.i ? 'open' : 'go'); if (ph === 'tally' && !st.r) H.sfx('lead');
    if (ph === 'done' && !was0.startsWith('done')) champions();
  }
  // Drums, then the trophy. It stays up until the host moves on, and the room keeps celebrating.
  function champions() {
    H.drum(2200); H.later(2300, () => { bowed = true; live(); H.sfx('fanfare'); H.sfx('cheer'); H.rain(true); H.cannons(true, true, 130); });
    for (let i = 0; i < 14; i++) H.later(4300 + i * 2100, () => { H.cannons(i % 2 === 0, i % 2 === 1, 80); H.sfx(i % 3 ? 'pop' : 'cheer'); }); H.later(34000, () => H.rain(false));
  }
  function bot(now, isBot, due) {
    const st = H.st(), say = (p, text) => H.answer(p, { tk: st.tk, t: now, text });
    if (st.phase === 'pick' && !st.full) H.side(st.team).filter(isBot).forEach((p) => { if (due(`${st.tk}${p}`, 1500, 9000)) say(p, 'go'); });
    if (st.phase === 'quick' && isBot(st.turn) && !H.typed(st.turn) && due(st.tk, 900, 2600)) { const B = boardFor(qs()[st.i]); say(st.turn, Math.random() < .75 ? B[Math.floor(Math.random() * B.length)].text : 'A giraffe'); }
  }
  return { start, ref, skip, pick, fix, build, live, bot };
}
