// Movers on the device that leads: the referee, both houses, and who took the round. On a big screen the players' phones are only a trackpad and a button (movers-phone.js).
// Without one (H.seated) this page stays behind the leader's own player page. It runs both houses and tells every phone what its own house looks like.
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for the other games. It works the same way as Simmer (simmer.js).
import { frozen, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { QUICK, isQuick } from './quick-rules.js';
import { TEAMS, HOUSES, readPad } from './movers-rules.js';
import { makeHouse } from './movers-sim.js';
import { makeView } from './movers-view.js';
import { VAN } from './movers-van.js';
import { pack, stampOf, pieces, packMine } from './movers-wire.js';
import { showTwist } from './movers-demo.js';
import { basics, tells, callout, how, alarm, LOUD, hush, FEW, few } from './movers-brief.js';
import { answerPhones } from './tide-link.js';
import { shout as shoutIn } from './simmer-say.js';

export function makeMovers(H) {
  const { G, fmt, esc } = H, $ = (id) => document.getElementById(id), step = 1 / 60, bot = (p) => p.startsWith('bot-'), cpu = (p) => p.startsWith('cpu-'), human = (p) => !bot(p) && !cpu(p);
  const T = () => Object.assign({}, G.movers, (G.movers.levels || {})[(H.st() || {}).lv]); // this level's numbers on top of the usual ones
  let kits = null, views = null, demo = null, over = null, at = '', raf = 0, last = 0, owed = 0, heard = {}, presses = {}, told = 0, cast = 0, slow = 0, was = {}, events = [[], []], no = 0, fresh = 0, S = {}, ready = {}, quiet = hush();
  const lead = (st) => (st.lead || G.movers.leadSeconds) * 1000, gone = () => { const st = H.st(); return (H.now() - st.t0 - lead(st)) / 1000; };

  /* ---------- the teams ---------- */
  // Everybody picks a side before the first round, and can change between rounds (sides.js). Whoever comes in later goes to the smaller side.
  const book = () => H.meta().movers || {}, wins = () => book().won || [0, 0];
  function sides(anew) { if (anew) H.setMeta('movers', { won: [0, 0], n: {} }); return H.teams(); }
  // Ten carry in a house at the most. With more on a team, whoever has carried least goes first and the others watch.
  // The computer fills up both crews, so one person can play too.
  function lineup(t) {
    const n0 = book().n || {}, here = (p) => (bot(p) || H.awake(p) ? 1 : 0), all = H.joined().filter((p) => t[p] === 0 || t[p] === 1), L = [0, 1].flatMap((k) => all.filter((p) => t[p] === k).sort((a, b) => here(b) - here(a) || (n0[a] || 0) - (n0[b] || 0)).slice(0, G.movers.side)).map((id) => ({ id, team: t[id] })), n = [0, 1].map((k) => L.filter((p) => p.team === k).length), want = Math.max(G.movers.fewest, ...n);
    [0, 1].forEach((k) => { for (let i = n[k]; i < want; i++) L.push({ id: `cpu-${k}${i}`, team: k }); }); return L.map((p) => [p.id, p.team]);
  }
  const all = () => (kits ? kits.flatMap((k) => k.P.map((p) => [p.id, k.team])) : []), whose = (pid) => kits && kits.find((k) => k.get(pid));

  // A team with fewer people gets faster computer movers, until it evens out. PACE = how fast somebody with a phone gets things done, next to how fast they could walk.
  const PACE = .66;
  function helpers() {
    if (!kits) return; const n = kits.map((k) => { const c = k.P.filter((p) => cpu(p.id)).length; return { c, people: k.P.length - c }; }), t = T(), man = t.speed * PACE / (t.robot * t.crew);
    kits.forEach((k, i) => { const a = n[i], b = n[1 - i], more = b.people - a.people; k.lift = a.people && a.c && more > 0 ? Math.max(1, Math.min(man, (more * man + b.c) / a.c)) : 1; });
  }

  /* ---------- the referee ---------- */
  // z = how many carry in each house, which decides how big it is and how much is in it. It stays the same for the whole round.
  function start(s, base) { const teams = sides(s.n === 1), who = lineup(teams), seconds = who.some(([p]) => human(p) && H.awake(p)) ? G.movers.briefSeconds : G.movers.leadSeconds, n = Object.assign({}, book().n); who.forEach(([p]) => { if (!cpu(p)) n[p] = (n[p] || 0) + 1; }); H.setMeta('movers', Object.assign({}, book(), { n })); H.put(H.announce(Object.assign(base, { phase: 'move', r: s.r, tk: H.tk(), lead: seconds, ok: [], go: 0, teams, who, z: who.filter((w) => !w[1]).length, limit: (seconds + G.movers.seconds) * 1000 })), true); }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; } if (st.phase === 'done') H.moveTeams(); if (st.phase !== 'move') return;
    if (over) return finish();
    if (!kits) return; const L = H.joined(), before = all().join(';');
    if (L.some((p) => st.teams[p] === undefined)) { const t = sides(); return void H.put({ teams: t }); }
    // Somebody came in, or is watching, and takes over from a computer mover, or from somebody whose phone is gone. Somebody left, and one takes over from them.
    L.forEach((p) => { if (whose(p)) return; const k = kits[st.teams[p]], c = k.P.find((q) => cpu(q.id)) || (H.awake(p) && k.P.length >= G.movers.side && k.P.find((q) => q.id !== self && !bot(q.id) && !H.awake(q.id))); if (c) k.remove(c.id); else if (k.P.length >= G.movers.side) return; k.add({ id: p, bot: bot(p) }); });
    kits.forEach((k) => k.P.filter((p) => !cpu(p.id) && !L.includes(p.id)).forEach((p) => { k.remove(p.id); k.add({ id: `cpu-${k.team}x${++fresh}`, bot: true }); }));
    if (all().join(';') !== before) H.put({ who: all() }); helpers();
    // Everybody reads what's new first. The round starts as soon as every mover has tapped I’m ready. Nobody waits for a phone that's gone.
    if (!st.go && gone() < -3.2) {
      const crew = kits.flatMap((k) => k.P.map((p) => p.id)).filter(human), ok = crew.filter((p) => ready[p] || !H.awake(p)); if (crew.length && ok.length === crew.length) { const secs = (now - st.t0) / 1000 + 3.2; H.put({ ok, go: 1, lead: secs, limit: (secs + G.movers.seconds) * 1000 }); } else if (ok.join() !== Object.values(st.ok || {}).join()) H.put({ ok });
    }
    // A phone that went quiet: the computer carries until it's back.
    kits.forEach((k) => k.P.forEach((p) => { if (!p.bot && p.id !== self) p.away = (!H.awake(p.id) && !link.alive(p.id)) || (gone() > 6 && !heard[p.id]) || (link.up(p.id) && performance.now() - heard[p.id] > 5000) || link.gone(p.id); }));
  }
  // over = the first truck is packed. Otherwise the time ran out, and whoever has less left takes it.
  function finish() {
    const st = H.st(), C = G.movers; if (!kits) return void H.put({ phase: 'done', left: [0, 0], secs: 0, win: -1, won: wins(), res: [], who: undefined, limit: 0, t0: H.now() });
    const left = kits.map((k) => k.left), win = over ? over.win : left[0] === left[1] ? -1 : left[0] < left[1] ? 0 : 1, won = [...wins()], pts = {}; if (win >= 0) won[win]++;
    const res = kits.flatMap((k) => k.P.filter((p) => !cpu(p.id)).map((p) => ({ pid: p.id, team: k.team, b: p.n.big, s: p.n.small, f: Math.round(p.n.far), g: p.n.glass, p: Math.min(C.most, Math.round(p.did * C.each / 5) * 5) + (k.team === win ? C.win : 0) }))).concat(H.joined().filter((p) => !whose(p) && st.teams[p] === win).map((p) => ({ pid: p, team: win, b: 0, s: 0, f: 0, g: 0, p: C.win }))).sort((a, b) => b.p - a.p);
    res.forEach((r) => { if (r.p) pts[r.pid] = r.p; }); H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: HOUSES[st.r.h].name }, win < 0 ? {} : { b: C.win, w: win, to: res.filter((r) => r.team === win).map((r) => r.pid) }));
    H.setMeta('movers', Object.assign({}, book(), { won })); if (Math.max(...won) >= C.wins) H.setMeta('done', Object.assign({}, H.meta().done, Object.fromEntries(H.rounds().map((k) => [k, 1])))); // decided: the rounds that are left aren't needed
    H.put({ phase: 'done', left, secs: over ? Math.round(over.t) : 0, win, won, res, limit: 0, t0: H.now() }); if (H.seated) H.later(3000, () => [0, 1].forEach((k) => H.erase(`ans/rtx-${k}`)));
  }
  const leap = () => (Math.max(...wins()) >= G.movers.wins ? 'b-movers' : '');

  /* ---------- the phones ---------- */
  // self = the leader's own player page, right in front of this one. It needs no line.
  let self = ''; const pad = (pid, text) => {
    const c = readPad(text); if (!c) return; heard[pid] = performance.now(); const k = whose(pid), p = k && k.get(pid), old = presses[pid]; presses[pid] = c.n; if (!p) return; if (frozen()) { p.in = Object.assign({}, c, { on: false }); return; } /* paused: only where the thumb is, for when it goes on */ if (c.on && gone() < -.5) ready[pid] = 1; p.in = c; if (old !== undefined && old !== c.n && gone() > 0) p.press = 1;
  }, link = answerPhones({ update: H.write, remove: H.erase }, pad);
  // Every phone gets its own house (whoever is watching gets their team's), fifteen times a second. One without a straight line gets it through the database, four times a second.
  function tell(ms) {
    const phones = H.joined().filter((p) => !bot(p) && p !== self); if (ms - cast < 62 || !phones.length) return; cast = ms; const lazy = ms - slow > 240; if (lazy) slow = ms;
    kits.forEach((k) => {
      const mine = phones.filter((p) => (whose(p) || kits[(H.st().teams || {})[p]]) === k); if (!mine.length) return; const near = mine.filter((p) => link.up(p)), text = `${stampOf(at)}~${kits[1 - k.team].left}~${pack(k.snap(), events[k.team].filter((e) => ms - e.at < 600))}`;
      near.forEach((p) => link.give(p, text, false)); if (lazy && near.length < mine.length) H.write(`ans/rtx-${k.team}`, pieces(text));
    });
  }

  /* ---------- both houses ---------- */
  const look = (pid) => ({ name: cpu(pid) ? '' : H.name(pid) });
  function open() {
    const st = H.st(), who = st.who || lineup(st.teams || {}), n = st.z || who.filter((w) => !w[1]).length, t = T(); at = `${st.at}`; ready = {}; owed = 0; last = 0; over = null; events = [[], []]; if (st.z !== n) H.put({ z: n });
    kits = [0, 1].map((team) => makeHouse({ team, h: st.r.h, seed: st.r.s, x: st.r.x, T: t, n, crew: who.filter((w) => w[1] === team).map(([id]) => ({ id, bot: cpu(id) || bot(id) })) })); kits.forEach((k) => { k.kinds = k.I.map((i) => i.k); });
    if (H.seated) { window.MOVERS = front; [0, 1].forEach((k) => H.erase(`ans/rtx-${k}`)); } else views = kits.map((k) => makeView({ canvas: $(`smc${k.team}`), M: k.M, kinds: k.kinds, team: k.team, look, calm: H.calm, dim: t.dim, more: st.r.x }));
    if (demo) demo.stop(); demo = !H.seated && !H.kept() && $('smm') ? showTwist($('smm'), { r: st.r, T: G.movers, calm: H.calm }) : null;
    helpers(); quiet = hush(); const kept = H.kept(); if (kept) { kits.forEach((k, i) => k.load(kept[i])); was = { go: 1, end: G.movers.seconds - gone() <= 20 ? 1 : 0, few: kits.map(few) }; } // reloaded while it was paused
    if (/[?&]demo/.test(location.search) || location.hostname === '127.0.0.1') window.__movers = kits; // a rehearsal can be looked into by a test
  }
  function run(dt, ms) {
    owed = Math.min(owed + dt, .1); const left = G.movers.seconds - gone();
    while (owed >= step) { owed -= step; if (left <= 0 || over) continue; kits.forEach((k) => k.step(step)); const X = Math.max(...kits.map((k) => k.next())); if (X >= 0) kits.forEach((k) => k.call(X)); /* a surprise hits both houses at the same moment */ const D = kits.filter((k) => k.done); if (D.length) { over = { win: D.length > 1 ? -1 : D[0].team, t: kits[0].t, at: ms }; if (views) views.forEach((v, k) => v.end(D.includes(kits[k]) ? 1 : -1)); } }
    kits.forEach((k) => {
      const E = k.take(); E.forEach((e) => { e.no = ++no; e.at = ms; }); events[k.team] = events[k.team].filter((e) => ms - e.at < 600).concat(E);
      if (!H.seated) E.forEach((e) => { views[k.team].react(e); if (LOUD[e.k] && !(k.team && BOTH.includes(e.k)) && quiet(e.k, ms)) H.sfx(LOUD[e.k]); if (e.k === 'warn' && !k.team) flash(e.n); });
    });
    if (over && ms - over.at > 900 && !over.sent && H.mine() && H.st().phase === 'move') { over.sent = 1; finish(); }
  }
  // A surprise is coming, for both houses. It says so over the gardens at the back, for as long as it takes to read.
  const BOTH = ['warn', 'rain', 'quake', 'snack', 'gift', 'toot', 'growl'];
  function flash(n) { const e = $('mvx'); if (!e) return; e.innerHTML = alarm(n); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); H.later(4600, () => e.classList.remove('on')); }
  const shout = (t, k = -1, ms = 1100) => shoutIn(k < 0 ? $('sms') : $(`sms${k}`), t, k, ms, H.calm);
  function loop(ms) {
    raf = 0; const st = H.st(); if (!$('smf') || !kits || !st) { H.band(0); return; } const dt = last ? (ms - last) / 1000 : 0, g = gone(), move = st.phase === 'move'; last = ms;
    if (H.seated) { document.body.classList.toggle('brawl', move); if (!move) return; }
    raf = requestAnimationFrame(loop); if (move && dt > 1) { H.put({ t0: st.t0 + dt * 1000 }); return; } // this tab was hidden: the round waits for it
    if (move && g > 0) run(dt, ms); if (move) tell(ms); if (H.seated) return;
    const now = [], roof = move ? Math.max(0, Math.min(1, (-g - 2.3) / .9)) : 0; kits.forEach((k, i) => { const c = $(`smc${i}`), n = now[k.team] = k.snap(); views[i].size(c.clientWidth, c.clientHeight, S.pad || [0, 0, 0, 0]); views[i].frame(n, Math.min(dt, .05), roof);  });
    if (move && ms - told > 90) { told = ms; kits.forEach((k) => k.P.forEach((p) => { if (!p.bot) link.tell(p.id, mineOf(k, now[k.team], p.id)); })); clock(g); }
  }
  const mineOf = (k, now, id) => { const p = now.P.find((q) => q.id === id); return packMine(p, p.held < 0 ? '' : k.kinds[p.held], callout(now, p, k.h), now.P.indexOf(p)); };
  // What the leader's own page needs (simmer-phone.js): the houses themselves, and this page's sound, which the button in the dock turns off.
  const front = { get kits() { return kits; }, get at() { return at; }, events: (k) => events[k], pad: (pid, text) => { self = pid; pad(pid, text); }, sfx: H.sfx, band: H.band, get over() { return over; } };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function clock(g) {
    const all = G.movers.seconds, left = Math.max(0, Math.ceil(all - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('smx'); c.textContent = mmss(g < 0 ? all : left); c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); H.sfx('beep'); } was.n = n; } else if (!was.go) { was.go = 1; shout('Move it!', -1, 900); H.sfx('horn'); }
    $('smm').classList.toggle('off', g > -3.2); if (g > -2.8 && demo) { demo.stop(); demo = null; } if (g < 0) waiting();
    // One house is nearly empty: everybody hears it, and the music hurries until the end.
    if (!was.few) was.few = [false, false]; if (g > 0) kits.forEach((k, i) => { if (!was.few[i] && few(k)) { was.few[i] = true; shout(`Last ${FEW}!`, i, 1500); H.sfx('go'); } });
    H.band(g < 0 ? 0 : left <= 20 || was.few.includes(true) ? 2 : 1, 'movers'); if (left <= 20 && g > 0 && !was.end) { was.end = 1; shout('Last 20 seconds!', -1, 1300); H.sfx('go'); } count(kits.map((k) => [k.packed, k.total]));
    const L = kits.flatMap((k) => k.P).filter((p) => !p.bot), up = L.filter((p) => link.up(p.id)); $('sml').textContent = L.length && up.length < L.length ? `${up.length} of ${L.length} phones connected directly` : '';
  }
  // Who still has to tap I’m ready.
  function waiting() { const e = $('smwait'), ok = Object.values(H.st().ok || {}), L = kits.flatMap((k) => k.P.map((p) => p.id)).filter((p) => human(p) && !ok.includes(p)), h = L.length ? `<b>Read it, then tap “I’m ready” on your phone.</b> Waiting for ${L.length > 3 ? `${L.length} movers` : L.map((p) => esc(H.name(p))).join(', ')}` : ''; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
  const count = (a) => a.forEach(([v, all], k) => { const e = $(`smp${k}`), t = v === all ? 'Packed!' : `${all - v} left`; if (e.textContent === t) return; e.textContent = t; $(`smy${k}`).style.setProperty('--f', all ? v / all : 0); if (!H.calm && v) e.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); });

  /* ---------- the screen ---------- */
  const pips = (k, won) => Array.from({ length: G.movers.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join('');
  function build(el, s) {
    cancelAnimationFrame(raf); raf = 0; kits = views = over = null; at = ''; was = {}; const st = H.st(), won = st.phase === 'done' ? st.won : wins();
    if (H.seated) { el.innerHTML = '<div id="smf"></div>'; return; } // the phones draw this one
    const side = (k) => `<div class="smk t${k}"><canvas id="smc${k}"></canvas><div class="sms" id="sms${k}"></div></div>`, name = (k) => `<div class="smg t${k}"><b>${TEAMS[k].name}</b><span class="pips" id="smw${k}">${pips(k, won)}</span></div>`, load = (k) => `<div class="mvl t${k}"><i id="smy${k}"></i><strong id="smp${k}"></strong></div>`;
    el.innerHTML = `<div class="smr mv"><div class="smf" id="smf">${side(0)}${side(1)}</div><div class="smh">${name(0)}${load(0)}<strong class="smx" id="smx"></strong>${load(1)}${name(1)}</div>
      <div class="smm${tells(s.r) ? ' show' : ''}${s.n === 1 ? ' first' : ''}" id="smm"><div><p>Round ${s.n}</p><h1>${HOUSES[s.r.h].name}</h1>${tells(s.r)}</div>${tells(s.r) ? '<div class="mvdemo"><canvas id="mvdemo"></canvas></div>' : ''}${s.n === 1 ? basics() : ''}<p class="smwait" id="smwait"></p></div><div class="mvx" id="mvx"></div><div class="sms" id="sms"></div><div class="sml" id="sml"></div><div class="smz" id="smz"></div></div>`;
  }
  function live() {
    const st = H.st(); let again = false; if (!$('smf') || H.watching) return;
    if (st.phase === 'move' && at !== `${st.at}`) { if (gone() > 1.5 && H.mine() && !H.kept()) return void H.put({ t0: H.now(), at: H.now(), lead: 4, go: 1, limit: (4 + G.movers.seconds) * 1000 }); open(); again = !!H.kept(); if (!again && !raf) raf = requestAnimationFrame(loop); } // reloaded in the middle: the round starts again
    if (!H.seated && !S.on) { S.on = 1; } if (!H.seated) { const u = innerWidth / 100, a = document.querySelector('.smh'); S.pad = [a.offsetTop + a.offsetHeight + u * .3, u * .5, 0, u * .5]; }
    if (again) { cancelAnimationFrame(raf); told = -1e3; const m = $('smm'); if (m) { m.style.transition = 'none'; m.classList.add('off'); } loop(performance.now()); } // one picture of how it stood, for the moment before it goes on
    if (st.phase === 'done' && !was.done && !H.seated) { was.done = 1; results(st); }
  }
  function results(st) {
    H.band(0); const C = G.movers, old = H.now() - st.t0 > 4000 || !kits, L = Object.values(st.res || {}), box = $('smz'), later = (ms, f) => (old || H.calm ? f() : H.later(ms, f)); $('smx').textContent = ''; $('smm').classList.add('off'); $('sml').textContent = '';
    const all = Math.max(...st.won) >= C.wins, best = (h, f, unit) => { const top = Math.max(0, ...L.map(f)), B = top ? L.filter((r) => f(r) === top).slice(0, 2) : []; return B.length ? `<p><small>${h}</small><span>${B.map((r) => H.who(r.pid)).join(' ')}</span><b>${unit(top)}</b></p>` : ''; };
    if (kits) count(kits.map((k) => [k.packed, k.total])); if (views && st.win >= 0) views.forEach((v, k) => v.end(st.win === k ? 1 : -1)); if (!old) { shout(st.secs ? 'Packed!' : 'Time!', -1, 1300); H.sfx('horn'); }
    later(1500, () => {
      if (!$('smz')) return; [0, 1].forEach((k) => { $(`smw${k}`).innerHTML = pips(k, st.won); }); const head = st.win < 0 ? 'Dead even!' : all ? `${TEAMS[st.win].name} wins it all!` : `${TEAMS[st.win].name} takes it!`;
      box.innerHTML = `<div class="smq ${st.win < 0 ? '' : `t${st.win}`}"><h1>${head}</h1><p>${how(st)} ${all ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}.` : `First to ${C.wins} rounds.`}</p><div class="smb3">${best('Moved the most', (r) => r.b + r.s, (v) => v)}${best('Longest throw', (r) => (r.f > 2 ? r.f : 0), (v) => `${v} m`)}${best('Windows broken', (r) => r.g, (v) => v)}${L.length && L[0].p ? `<p><small>Best score</small><span>${H.who(L[0].pid)}</span><b>+${fmt(L[0].p)}</b></p>` : ''}</div></div>`;
      if (!old) { H.sfx(all ? 'fanfare' : 'toot'); H.boom('.smq h1', all ? 160 : 90, 2.2); }
    });
  }
  const intro = () => `<div class="intro movers"><div class="art">${VAN}</div><div><h1>${esc(H.NAMES.movers)}</h1><p class="lede">${esc(G.movers.line)}</p><ul class="smi">${H.seated ? '' : '<li><b>Turn your phone sideways.</b> It’s your gamepad.</li>'}<li><b>Slide your thumb to walk.</b> Stop, and you stop. One button does the rest.</li><li><b>Tap to grab, tap to put down.</b> Hold it to throw.</li><li><b>Big things take two or three.</b> Talk to each other.</li><li><b>First empty house</b> takes the round.</li></ul></div></div>`;
  return { save: () => (kits && H.st().phase === 'move' && gone() > 0 ? kits.map((k) => k.save()) : null), is: isQuick, all: QUICK, start, finish, decided: () => H.st().phase === 'move' && !!over && !over.sent, ref, build, live, intro, leap, bot: () => null, read: (a) => link.read(a), racing: (st, now) => st.phase === 'move' && now > st.t0 + st.limit - 10500 };
}
