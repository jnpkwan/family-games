// How a game of Chorus ends: each team sends one player into the final round. Both get the same six questions and the same clock, each on their own phone, and every answer pays double.
// What they score goes on top of what their team has, and the higher total takes the trophy. So whoever is behind can still win, and nobody loses a point.
// Somebody who plays alone answers all six by themselves, for a bonus.
// The big screen runs it and judges it. Phases: pick (who plays), ready, quick (both type), tally (the answers open, question by question), done (the trophy). Phones: fast() in phone.js.
// st.duo = [player of team 0, of team 1], '' = nobody yet. st.i = how far each of them is, st.g = their answers. A phone's answer to question n has the ticket fastTk(st, n).
import { esc, fmt, match, boardFor } from './common.js';
import { fastTk } from './feud-chaos.js';
import { hear } from './heard.js';
import { av } from './faces.js';
import { sign } from './turn-sign.js';
import { hooray, lineUp, rival, SET } from './feud-stage.js';

export const TROPHY = '<svg class="cup" viewBox="0 0 120 130" aria-hidden="true"><path d="M26 22H6Q4 58 38 62M94 22H114Q116 58 82 62" fill="none" stroke="#E69A14" stroke-width="9" stroke-linecap="round"/><path d="M22 8H98Q98 78 60 82Q22 78 22 8Z" fill="#FFD257"/><path d="M34 14H48Q46 54 56 72Q34 58 34 14Z" fill="#FFF3C4"/><path d="M52 80H68V100H52Z" fill="#E69A14"/><path d="M34 98H86V112H34Z" fill="#FFD257"/><path d="M26 110H94V126H26Z" fill="#8A3A12"/><path d="M60 24l6 13 14 1.500-10.500 9.500 3 14L60 55l-12.500 7 3-14L40 38.500 54 37Z" fill="#fff"/></svg>';
export const FAST = 'f-fast';
// The database drops empty lists, so a reloaded page gets them back here.
const gOf = (st) => [0, 1].map((h) => Object.values((st.g || [])[h] || {})), iOf = (st) => [0, 1].map((h) => (st.i || [])[h] || 0);

export function makeFast(H) {
  const F = H.F, qs = () => H.cur().qs, N = () => qs().length, name = (p) => H.nameOf(p), sum = (L) => L.reduce((n, a) => n + (a ? a.pts : 0), 0);
  const isSolo = (st) => !!st.solo, hands = (st) => (isSolo(st) ? [st.team] : [0, 1]), pay = (st) => (isSolo(st) ? 1 : F.fastPays);
  // What each team took home in the rounds of this game.
  function totals() { const n = [0, 0], log = H.log(); H.rounds().forEach((k) => { const x = log[k]; if (x && x.b && x.w >= 0) n[x.w] += x.b; }); return n; }
  const each = (t) => (H.side(t).length > 1 ? ' each' : '');
  function start(s, base) {
    const up = [0, 1].map((t) => H.side(t).length), one = up[0] + up[1] < 2, t = one && !up[0] ? 1 : 0, more = { was: totals(), g: [[], []], i: [0, 0], r: 0, tk: H.tk() };
    if (one) { const me = H.side(t)[0] || '', duo = ['', '']; duo[t] = me; return H.put(Object.assign(base, more, { phase: 'ready', solo: 1, team: t, duo, full: true, limit: 4200 }), true); } // on your own there's nobody to choose from
    H.put(Object.assign(base, more, { phase: 'pick', duo: ['', ''], limit: F.pickSeconds * 1000 }), true);
  }
  const ready = () => H.put({ phase: 'ready', msg: null, t0: H.now(), limit: 5200 });
  const go = () => H.put({ phase: 'quick', qn: qs().map((q) => q.q), i: [0, 0], g: [[], []], tk: H.tk(), t0: H.now(), limit: F.fastSeconds * 1000 });
  const tally = () => H.put({ phase: 'tally', r: 0, qn: undefined, msg: null, t0: H.now(), limit: 1900 });
  const scored = (st, text, i) => { const B = boardFor(qs()[i]), n = text ? match(text, B) : -1; return { text, n, pts: n >= 0 ? B[n].pts * pay(st) : 0 }; };
  const sums = (st, n = N()) => { const g = gOf(st), was = st.was || [0, 0]; return [0, 1].map((h) => (isSolo(st) ? 0 : was[h] || 0) + sum(g[h].slice(0, n))); };
  const goal = () => F.goal;
  // More points wins. The same number: whoever did better just now, then whoever was done first.
  function winner(st) {
    if (isSolo(st)) return st.team; const T = sums(st), g = gOf(st).map(sum), f = [0, 1].map((h) => (st.f || {})[`h${h}`] || 9e15);
    return T[0] !== T[1] ? (T[0] > T[1] ? 0 : 1) : g[0] !== g[1] ? (g[0] > g[1] ? 0 : 1) : f[1] < f[0] ? 1 : 0;
  }
  function end() {
    const st = H.st(), w = winner(st), pts = {}, hit = isSolo(st) && sums(st)[w] >= goal(), won = gOf(st).map((L) => sum(L) + (hit ? F.goalBonus : 0));
    hands(st).forEach((t) => H.side(t).forEach((p) => { pts[p] = won[t]; }));
    H.setPts(st.key, pts); H.finished(st.key, { t: 'The final round', w }); H.put({ phase: 'done', won: w, bank: isSolo(st) ? won[w] : sums(st)[w], hit, limit: 0, t0: H.now(), msg: { k: 'champ' } });
  }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit, late = now > st.t0 + st.limit + 700;
    if (st.phase === 'pick') {
      const L = [0, 1].map((t) => H.side(t)); if (!L[0].length || !L[1].length) { H.even(); return; }
      const duo = [0, 1].map((t) => { const in_ = (st.duo || [])[t]; if (in_ && L[t].includes(in_)) return in_; const a = L[t].map(H.typed).filter((x) => x && x.text === 'go').sort((x, y) => x.t - y.t)[0]; return a ? a.pid : over ? H.line(L[t])[0] || '' : ''; });
      if (duo.join() !== (st.duo || []).join()) return H.put(duo.every(Boolean) ? { duo, full: true, t0: now, limit: 1800 } : { duo, full: undefined }); if (over && st.full) ready();
    } else if (st.phase === 'ready') { if (over) go(); } else if (st.phase === 'quick') {
      const i = iOf(st), g = gOf(st), f = Object.assign({}, st.f); let news = false;
      hands(st).forEach((h) => {
        const p = st.duo[h], a = p && H.sent(p); if (i[h] >= N()) return;
        if (!H.players()[p]) i[h] = N(); else if (a && a.tk === fastTk(st, i[h])) { g[h][i[h]] = scored(st, String(a.text || '').trim().slice(0, 60), i[h]); i[h]++; } else return;
        news = true; if (i[h] >= N()) f[`h${h}`] = now;
      });
      if (news) H.put({ g, i, f }); if (late || hands(st).every((h) => i[h] >= N())) tally();
    } else if (st.phase === 'tally' && over) {
      if (st.r < N()) return H.put({ r: st.r + 1, t0: now, limit: st.r + 1 === N() ? 4200 : isSolo(st) ? 1900 : 3000 }); end();
    }
  }
  const skip = () => { const st = H.st(); if (st.phase === 'quick') tally(); else if (st.phase === 'pick') H.put({ limit: 1 }); };
  // The host can send somebody in from the big screen too.
  const pick = (p) => { const st = H.st(), t = H.side(0).includes(p) ? 0 : 1; if (st.phase !== 'pick' || st.full) return; const duo = [...st.duo]; duo[t] = duo[t] === p ? '' : p; H.put(duo.every(Boolean) ? { duo, full: true, t0: H.now(), limit: 1800 } : { duo }); };
  // A good answer that got nothing: the host taps it and says which one it was.
  function fix(h, i) {
    const st = H.st(), a = gOf(st)[h][i]; if (!a || !a.text || a.pts || !(st.phase === 'done' || (st.phase === 'tally' && i < st.r)) || document.querySelector('.choose')) return; const B = boardFor(qs()[i]), e = document.createElement('div'); e.className = 'choose';
    const rest = Math.max(1500, st.t0 + st.limit - H.now()), timed = st.limit; if (timed) H.put({ limit: 0 });
    e.innerHTML = `<div class="which"><h2>Which one is “${esc(a.text)}”?</h2><div class="row">${B.map((b, n) => `<button type="button" data-n="${n}">${esc(b.text)}<small>${b.pts * pay(st)}</small></button>`).join('')}</div><button type="button" data-n="">Never mind</button></div>`; document.body.append(e);
    e.onclick = (ev) => { const b = ev.target.closest('[data-n]'); if (!b) return; e.remove(); const back = timed ? { limit: rest, t0: H.now() } : {}; if (b.dataset.n === '') { if (timed) H.put(back); return; } const n = +b.dataset.n, g = gOf(H.st()); g[h][i] = { text: a.text, n, pts: B[n].pts * pay(st) }; hear(qs()[i].q, B[n].text, a.text); H.put(Object.assign({ g }, back)); if (H.st().phase === 'done') end(); };
  }

  /* ---------- what the room sees ---------- */
  let was = '', open = {}, bowed = false, shown = '';
  function build(el) {
    was = ''; open = {}; bowed = false; shown = '';
    const L = hands(H.st()), one = L.length < 2;
    el.innerHTML = `<div class="ff fast${one ? ' one' : ''}">${SET}<i class="fbeam b0"></i><i class="fbeam b1"></i><p class="eyebrow"><b>${esc(H.NAME)}</b> The final round</p><h1 class="q" id="fsay"></h1><div class="fst"><div class="fhd"><span></span>${L.map((h) => `<b id="fh${h}" class="t${h}"></b>`).join('')}</div>${qs().map((q, i) => `<div class="frw" id="fr${i}"><span>${esc(q.q)}</span>${L.map((h) => `<button type="button" data-fix="${h}.${i}"><b></b><em></em></button>`).join('')}</div>`).join('')}</div>${one ? '<div class="foot"><p class="talk" id="talk"></p><div class="fgl"><i id="fbar"></i><span id="fgoal"></span><b id="bank">0</b></div></div>' : ''}<div class="fmid" id="mid"></div></div>`;
  }
  const $ = (id) => document.getElementById(id), html = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
  const lead = (T) => { const d = Math.abs(T[0] - T[1]); return d ? `${H.team(T[0] > T[1] ? 0 : 1)} leads by ${fmt(d)}.` : 'It’s a tie.'; };
  function live() {
    const st = H.st(), first = !was, sig = `${st.phase}.${st.r}.${(st.duo || []).join()}`, fresh = sig !== was, ph = st.phase, was0 = was; was = sig;
    const L = hands(st), one = L.length < 2, duo = st.duo || ['', ''], g = gOf(st), at = iOf(st), P = H.players();
    L.forEach((h) => { const p = duo[h], e = $(`fh${h}`), t = `<i>${p ? av(P[p]) : ''}</i><span>${p ? brief(name(p)) : H.team(h)}</span>${one ? '' : `<strong id="ft${h}">0</strong>`}`; if (e._h !== t) { e._h = t; e.innerHTML = t; } });
    const N1 = ph === 'done' ? N() : ph === 'tally' ? st.r : 0;
    qs().forEach((_, i) => {
      const row = $(`fr${i}`); row.classList.toggle('now', ph === 'tally' && st.r - 1 === i); row.classList.toggle('past', ph === 'tally' && i < st.r - 1);
      L.forEach((h, c) => {
        const e = row.children[1 + c], a = g[h][i], on = i < N1, k = !on ? (a || ph === 'tally' ? 'fin' : ph === 'quick' && i === at[h] ? 'ftyp' : '') : `${a && a.text}.${a ? a.pts : 0}`, id = `${h}.${i}`; if (e._k === k) return; const flip = on && !first && open[id] === undefined; e._k = k;
        if (k === 'fin' && ph === 'quick' && !first) H.sfx('pop');
        const show = () => {
          e.className = on ? `fon${a && a.pts ? ' fgood' : ''}` : k; e.children[0].textContent = on ? (a && a.text) || 'No answer' : k === 'fin' ? '● ● ●' : ''; e.children[1].textContent = ''; H.fit(e.children[0]); if (!on) return;
          const pts = a ? a.pts : 0, land = () => { e.classList.add('fpaid'); e.children[1].textContent = pts; H.fit(e.children[0]); if (!flip) return; if (pts) { H.sfx(pts >= 400 * pay(st) ? 'yes' : 'open'); H.coins(e, $(one ? 'bank' : `ft${h}`), Math.min(14, 3 + pts / 80 | 0)); if (pts >= 500 * pay(st)) H.yell('Top answer!', 1200); } else H.sfx('buzz'); open[id] = 2; count(); };
          if (flip) { H.sfx('pop'); e.animate([{ transform: 'rotateX(-80deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'ease-out' }); H.later(700, land); } else { open[id] = 2; land(); }
        };
        if (on) open[id] = open[id] || 1; if (flip && c) H.later(1100, show); else show(); // one after the other, so the room can follow
      });
    });
    // The totals count up as each answer lands, not before.
    function count(all) {
      const s = H.st(), G = gOf(s), base = s.was || [0, 0], T = [0, 1].map((h) => (one ? 0 : base[h] || 0) + G[h].reduce((n, a, i) => n + (a && (all || open[`${h}.${i}`] === 2) ? a.pts : 0), 0));
      if (!one) { L.forEach((h) => { if ($(`ft${h}`)) H.roll($(`ft${h}`), T[h]); $(`fh${h}`).classList.toggle('ahead', T[h] > T[1 - h]); }); return; }
      const t = T[st.team], b = $('fbar'); if (!b) return; H.roll($('bank'), t); b.style.width = `${Math.min(100, t / goal() * 100)}%`;
      const hit = t >= goal(), e = b.parentNode; if (hit && !e.classList.contains('hit') && !first && s.phase !== 'done') H.later(250, () => { H.yell(`+${fmt(F.goalBonus)} bonus!`, 1500); H.sfx('fanfare5'); H.sfx('cheer'); H.cannons(true, true, 90); }); e.classList.toggle('hit', hit);
    }
    if (first || ph !== 'tally') count(ph === 'done');
    L.forEach((h) => H.fit($(`fh${h}`).children[1]));
    html($('fsay'), one ? `${N()} quick questions for the trophy` : ph === 'tally' && st.r === N() ? 'Last one!' : ph === 'tally' ? 'How did they do?' : `${N()} quick questions, double points`);
    if (one) { html($('fgoal'), `${fmt(goal())} wins a bonus`); const p = duo[st.team]; H.talk(ph === 'quick' ? sign({ face: av(P[p]), name: name(p), label: `Question ${Math.min(N(), at[st.team] + 1)} of ${N()}` }) : ph === 'tally' ? `How did <b>${name(p)}</b> do?` : ph === 'done' ? `${fmt(st.bank)} points. What a finish!` : `<b>${name(p)}</b> is next`, ph === 'done' ? 'good' : ''); }
    let k = '', h = '';
    if (ph === 'pick') {
      k = `pick${duo.join()}|${H.side(0).join()}|${H.side(1).join()}`; const T = sums(st, 0), wait = [0, 1].filter((t) => !duo[t]);
      h = `<div class="fvol two"><h2>The final round!</h2><p>${lead(T)} ${wait.length ? `${wait.length > 1 ? 'One player from each team' : `One player from ${H.team(wait[0])}`}: tap “I’ll go” on your phone` : 'Here they come!'}</p><section>${[0, 1].map((t) => `<div class="fsd t${t}"><h3>${H.team(t)}</h3><div>${H.side(t).map((q) => `<button type="button" data-duo="${esc(q)}" class="${duo[t] === q ? 'on' : ''}"><i>${av(P[q])}</i><b>${name(q)}</b></button>`).join('')}</div></div>`).join('')}</section></div>`;
    }
    if (ph === 'ready') { k = 'ready'; h = `<div class="fvol one${one ? '' : ' duo2'}"><div class="fvs">${L.map((t) => `<div class="t${t}"><i>${rival(P[duo[t]], t)}</i><h2><span style="font-size:${Math.min(1, 6.2 / Math.max(...name(duo[t]).split(' ').map((w) => w.length)))}em">${name(duo[t])}</span></h2></div>`).join('<strong>VS</strong>')}</div><p>${N()} questions, ${F.fastSeconds} seconds. ${one ? 'First thing that comes to mind!' : 'Both at once, double points!'}</p></div>`; }
    if (ph === 'done' && (bowed || first)) {
      bowed = true; const T = sums(st), back = !one && (st.was || [0, 0])[st.won] < (st.was || [0, 0])[1 - st.won]; k = `champ${st.won}.${T.join()}`;
      h = hooray(H.side(st.won), P, st.won, one ? 'You did it!' : `${H.team(st.won)} wins it all!`, one ? `+${fmt(st.bank)} points` : `${back ? 'What a comeback! ' : ''}${fmt(T[st.won])} to ${fmt(T[1 - st.won])}`, TROPHY);
    }
    const e = $('mid'); if (shown !== k) { shown = k; e.classList.toggle('fup', !!k); document.querySelector('.ff').classList.toggle('bows', !!k); if (h) { e.innerHTML = h; if (ph === 'done') lineUp(e); if (ph === 'pick') crowd(e.firstChild); } }
    if (!fresh || first) return;
    if (ph === 'pick') H.sfx('pop'); if (ph === 'ready') H.sfx('horn'); if (ph === 'quick') H.sfx('go'); if (ph === 'tally' && !st.r) H.sfx('cue');
    if (ph === 'done' && !was0.startsWith('done')) champions();
  }
  const brief = (n) => { const w = n.split(' ')[0]; return n.length > 9 && w.length > 2 ? w : n; };
  // Two big teams on a small screen: everybody gets smaller until all of them fit.
  function crowd(v) { const a = v.querySelector('h2'), b = v.querySelector('section'), L = v.querySelectorAll('.fsd div'), R = v.getBoundingClientRect(); for (let z = 1; z > .45 && (b.getBoundingClientRect().bottom > R.bottom || a.getBoundingClientRect().top < R.top); z -= .05) L.forEach((x) => { x.style.zoom = z - .05; }); }
  // Drums, then the trophy. It stays up until the host moves on, and the room keeps celebrating.
  function champions() {
    H.drum(2200); H.later(2300, () => { bowed = true; live(); H.sfx('fanfare'); H.sfx('cheer'); H.rain(true); H.cannons(true, true, 130); });
    for (let i = 0; i < 14; i++) H.later(4300 + i * 2100, () => { H.cannons(i % 2 === 0, i % 2 === 1, 80); H.sfx(i % 3 ? 'pop' : 'cheer'); }); H.later(34000, () => H.rain(false));
  }
  function bot(now, isBot, due) {
    const st = H.st(), say = (p, tk, text) => H.answer(p, { tk, t: now, text });
    if (st.phase === 'pick' && !st.full) [0, 1].filter((t) => !st.duo[t]).forEach((t) => H.side(t).filter(isBot).forEach((p) => { if (due(`${st.tk}${p}`, 1500, 9000)) say(p, st.tk, 'go'); }));
    if (st.phase === 'quick') hands(st).forEach((h) => { const p = st.duo[h], i = iOf(st)[h], k = fastTk(st, i); if (i < N() && isBot(p) && (H.sent(p) || {}).tk !== k && due(`${k}${h}`, 1800, 6500)) { const B = boardFor(qs()[i]); say(p, k, Math.random() < .75 ? B[Math.floor(Math.random() * B.length)].text : 'A giraffe'); } });
  }
  return { start, ref, skip, pick, fix, build, live, bot };
}
