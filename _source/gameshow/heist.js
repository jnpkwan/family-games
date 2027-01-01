// Heist on the device that leads: the referee, the mansion, and who took the round. On a big screen everybody sees what the guards see, and every thief sees themselves on their own phone (heist-phone.js).
// Without one (H.seated) this page stays behind the leader's own player page. It runs the mansion and tells every phone what it may know.
// A round is one mansion: one team steals, then they swap. host.js owns the room and the run of show, and passes in what this needs as H, the same way as for the other games.
import { frozen, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { QUICK, isQuick } from './quick-rules.js';
import { TEAMS, LOOT, robs, peso, turnsOf, spanOf } from './heist-rules.js';
import { mapOf } from './heist-maps.js';
import { makeSim, cutAt } from './heist-sim.js';
import { makeView } from './heist-view.js';
import { CAPER, loot as lootSVG } from './heist-art.js';
import { pack, packMine, readPad, stampOf, pieces } from './heist-wire.js';
import { bobs } from './faces.js';
import { answerPhones } from './tide-link.js';
import { twist, face, portrait, named, shout as shoutIn } from './heist-say.js';
import { LOUD, MUST } from './heist-sounds.js';

export function makeHeist(H) {
  const { G, fmt, esc } = H, C = G.heist, $ = (id) => document.getElementById(id), bot = (p) => p.startsWith('bot-'), cpu = (p) => p.startsWith('cpu-'), human = (p) => !bot(p) && !cpu(p);
  let sim = null, view = null, at = '', raf = 0, last = 0, heard = {}, presses = {}, told = 0, cast = 0, slow = 0, was = {}, events = [], fresh = 0, ready = {}, tape = [], taped = 0, best = null, reel = null, quiet = {}, stage = [0, 0, 0, 0];
  const lead = (st) => (st.lead || C.leadSeconds) * 1000, gone = () => { const st = H.st(); return (H.now() - st.t0 - lead(st)) / 1000; };

  /* ---------- the teams ---------- */
  // Everybody picks a side before the first round, and can change between rounds (sides.js). The computer fills up both sides until they're even, and everybody plays at the same time.
  const book = () => H.meta().heist || {}, wins = () => book().won || [0, 0];
  function sides(anew) { if (anew) H.setMeta('heist', { won: [0, 0] }); return H.teams(); }
  function lineup(t) { const L = H.joined().filter((p) => t[p] === 0 || t[p] === 1).map((id) => ({ id, team: t[id] })), n = [0, 1].map((k) => L.filter((p) => p.team === k).length), want = Math.max(C.fewest, ...n); [0, 1].forEach((k) => { for (let i = n[k]; i < want; i++) L.push({ id: `cpu-${k}${i}`, team: k }); }); return L.map((p) => [p.id, p.team]); }
  const ids = () => sim.P.map((p) => p.id).sort().join();

  /* ---------- the referee ---------- */
  const brief = (who) => (who.some(([p]) => human(p) && H.awake(p)) ? C.briefSeconds : C.leadSeconds);
  function start(s, base) { if (s.r.tw) base.tw = s.r.tw; const teams = sides(s.n === 1), who = lineup(teams), secs = brief(who); H.put(H.announce(Object.assign(base, { phase: 'sneak', h: 0, r: s.r, tk: H.tk(), lead: secs, ok: [], go: 0, teams, who, cash: [0, 0], limit: (secs + spanOf(base, C)) * 1000 })), true); }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; } if (st.phase === 'done') H.moveTeams(); if (st.phase === 'swap') return over ? second() : undefined; if (st.phase !== 'sneak') return; if (over || (sim && sim.over)) return (st.h || 0) + 1 < turnsOf(st) ? half() : finish();
    if (!sim) return; const L = H.joined(), before = ids(); if (L.some((p) => st.teams[p] === undefined)) { const t = sides(); return void H.put({ teams: Object.assign({}, t, st.teams) }); } // nobody changes sides in the middle of a round
    // Somebody came in and takes over from a computer player of their team; somebody left, and one takes over from them.
    L.forEach((p) => { if (!sim.P.some((q) => q.id === p)) { const c = sim.P.find((q) => q.team === st.teams[p] && cpu(q.id)); if (c) swapIn(c, p); else sim.join({ id: p, team: st.teams[p], bot: bot(p) }); } }); sim.P.filter((p) => !cpu(p.id) && !L.includes(p.id)).forEach((p) => swapIn(p, `cpu-${p.team}x${++fresh}`));
    if (ids() !== before) H.put({ who: sim.P.map((p) => [p.id, p.team]) });
    if (!st.go && gone() < -3.2) { const P = sim.P.map((p) => p.id).filter(human), ok = P.filter((p) => ready[p] || !H.awake(p)); if (P.length && ok.length === P.length) { const secs = (now - st.t0) / 1000 + 3.2; H.put({ ok, go: 1, lead: secs, limit: (secs + spanOf(st, C)) * 1000 }); } else if (ok.join() !== Object.values(st.ok || {}).join()) H.put({ ok }); }
    // A phone that went quiet: the computer steers until it's back.
    sim.P.forEach((p) => { if (!p.bot && p.id !== self) { const a = (!H.awake(p.id) && !link.alive(p.id)) || (gone() > 6 && !heard[p.id]) || (link.up(p.id) && performance.now() - heard[p.id] > 5000) || link.gone(p.id); if (p.away && !a) p.ai = null; p.away = a; } });
  }
  function swapIn(p, id) { p.id = id; p.bot = cpu(id) || bot(id); p.ai = null; p.pad = { x: 0, y: 0, m: 0 }; p.btn = false; p.away = false; p.pace = p.bot ? sim.L.pace : 1; }
  const tally = (st) => { const O = Object.assign({}, st.did); if (sim) sim.P.forEach((p) => { if (cpu(p.id)) return; const o = O[p.id] || [0, 0, 0, 0]; O[p.id] = [o[0] + p.stole, o[1] + p.caught, o[2] + p.freed, o[3] + p.back]; }); return O; };
  // Half time: how the best getaway went, and then the other team's turn, in the same mansion with the same treasure.
  function half() { const st = H.st(), cash = [...Object.values(st.cash || [0, 0])]; if (sim) cash[robs(st)] += sim.cash; reel = best && st.tw !== 'turns' && { ...best, tape: tape.filter((n) => n.t >= best.from - 1.2 && n.t <= best.t + .7) }; const long = reel && !H.seated ? C.swapSeconds + 6 : C.swapSeconds; H.put({ phase: 'swap', cash, did: tally(st), limit: long * 1000, t0: H.now(), reel: reel ? { id: reel.id, k: reel.kind } : undefined }); if (H.seated || cast) wipe(); }
  // (With Quick swaps there's no page to read in between: only 3, 2, 1.)
  function second() { const st = H.st(), who = lineup(st.teams || {}), quick = st.tw === 'turns', secs = quick ? 4 : brief(who); ready = {}; H.put({ phase: 'sneak', h: (st.h || 0) + 1, who, ok: [], go: quick ? 1 : 0, tk: H.tk(), lead: secs, limit: (secs + spanOf(st, C)) * 1000, t0: H.now(), at: H.now(), reel: undefined }); }
  function finish() {
    const st = H.st(), cash = [...Object.values(st.cash || [0, 0])]; if (sim && st.phase === 'sneak') cash[robs(st)] += sim.cash; const did = st.phase === 'sneak' ? tally(st) : st.did || {}, even = (st.h || 0) + 1 < turnsOf(st) || cash[0] === cash[1], win = even ? -1 : cash[0] > cash[1] ? 0 : 1, won = [...wins()], pts = {}; if (win >= 0) won[win]++;
    const res = Object.entries(did).filter(([p]) => H.joined().includes(p)).map(([pid, d]) => { const team = st.teams[pid]; return { pid, team, s: d[0], c: d[1], f: d[2], b: d[3], p: Math.min(C.most, Math.round((d[0] * C.steal + d[1] * C.catch + d[2] * C.free + d[3] * C.save) / 5) * 5) + (team === win ? C.win : 0) }; }).sort((a, b) => b.p - a.p);
    res.forEach((r) => { if (r.p) pts[r.pid] = r.p; }); H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: mapOf(st.r.m).name }, win < 0 ? {} : { b: C.win, w: win, to: res.filter((r) => r.team === win).map((r) => r.pid) }));
    H.setMeta('heist', Object.assign({}, book(), { won })); if (Math.max(...won) >= C.wins) H.setMeta('done', Object.assign({}, H.meta().done, Object.fromEntries(H.rounds().map((k) => [k, 1])))); // decided: the rounds that are left aren't needed
    H.put({ phase: 'done', cash, win, won, res, limit: 0, did: undefined, reel: undefined, t0: H.now() }); if (H.seated || cast) wipe();
  }
  const wipe = () => H.later(3000, () => [0, 1].forEach((k) => H.erase(`ans/rtj-${k}`))), leap = () => (Math.max(...wins()) >= C.wins ? 'b-heist' : '');

  /* ---------- the phones ---------- */
  // self = the leader's own player page, right in front of this one. It needs no line.
  let self = ''; const pad = (pid, text) => {
    const c = readPad(text); if (!c) return; heard[pid] = performance.now(); const p = sim && sim.P.find((q) => q.id === pid), old = presses[pid]; presses[pid] = c.n; if (c.ok && gone() < -.5) ready[pid] = 1; if (!p || p.bot) return; p.pad = c; if (frozen()) return; /* paused: only where the thumb is, for when it goes on */ const n = old === undefined ? 0 : (c.n - old + 256) % 256;
    if (p.role === 'g' && !p.jail) p.btn = c.on; else { p.btn = false; if (n && n < 20 && gone() > 0) for (let i = 0; i < Math.min(n, 4); i++) sim.act(p); }
  }, link = answerPhones({ update: H.write, remove: H.erase }, pad);
  // Fifteen times a second. A phone without a straight line gets it through the database, four times a second. With a big screen only the thieves need the picture.
  function tell(ms, n) {
    const phones = H.joined().filter((p) => !bot(p) && p !== self); if (ms - cast < 62 || !phones.length) return; cast = ms; const lazy = ms - slow > 240; if (lazy) slow = ms; const E = events.filter((e) => ms - e.at < 600), P = (id) => sim.P.find((q) => q.id === id);
    ['t', 'g'].forEach((role, k) => {
      const mine = phones.filter((p) => (P(p) || {}).role === role); if (!mine.length) return; if (role === 'g' && !H.seated) { mine.forEach((p) => link.tell(p, packMine(P(p), cutAt(sim.B, sim.t)))); return; }
      const near = mine.filter((p) => link.up(p)), text = `${stampOf(at)}~${pack(n, E, role === 'g')}`; near.forEach((p) => link.give(p, text, false)); if (lazy && near.length < mine.length) H.write(`ans/rtj-${k}`, pieces(text));
    });
  }

  /* ---------- the mansion ---------- */
  const look = (pid) => ({ name: cpu(pid) ? '' : H.name(pid) });
  function open() {
    const st = H.st(), who = Object.values(st.who || lineup(st.teams || {})); at = `${st.at}`; ready = {}; last = 0; events = []; tape = []; taped = 0; best = null; heard = {}; const steal = robs(st);
    sim = makeSim({ map: st.r.m, chaos: st.tw, crew: who.map(([id, team]) => ({ id, team, bot: cpu(id) || bot(id) })), steal, seed: st.r.s + ((st.h || 0) >> 1) * 7919, level: st.lv || 'medium', seconds: spanOf(st, C) }); const kept = H.kept(); if (kept) { sim.load(kept); was = { go: 1, end: 1 }; } // reloaded while it was paused
    if (H.seated) { window.HEIST = front; [0, 1].forEach((k) => H.erase(`ans/rtj-${k}`)); } else view = makeView({ canvas: $('hsc'), B: sim.B, look, calm: H.calm, guards: sim.P.filter((p) => p.role === 'g').length });
    if (/[?&]demo/.test(location.search)) window.__heist = sim; // a rehearsal can be looked into by a test
  }
  function run(dt, ms) {
    sim.run(dt); const E = sim.ev.splice(0); E.forEach((e) => { e.at = ms; if (e.k === 'take') grabbed[e.id] = e.t; else if (e.k === 'bank' && (!best || e.n + (human(e.id) || bot(e.id) ? 2000 : 0) + e.t / 100 > best.w)) best = { id: e.id, kind: e.kind, t: e.t, from: Math.max(grabbed[e.id] || 0, e.t - 12), w: e.n + (human(e.id) || bot(e.id) ? 2000 : 0) + e.t / 100 }; }); events = events.filter((e) => ms - e.at < 600).concat(E);
    if (!H.seated) E.forEach((e) => { if (view) view.react(e); if (LOUD[e.k] && e.k !== 'dress' && !(e.k === 'return' && !e.n) && heardNow(e.k, ms)) H.sfx(LOUD[e.k]); if (e.k === 'cut') flag('Power cut!', 2600); });
  }
  // With a full house everything happens all the time. What matters is always heard, the rest only when there's room for it: about three sounds a second at the most.
  const heardNow = (k, ms) => { const big = MUST.includes(k), crowd = Math.min(1, Math.max(0, (sim.P.length / 2 - 3) / 7)); if (ms - (quiet[k] || -9e9) < (big ? 160 + crowd * 640 : 160 + crowd * 1700) || (!big && ms - (quiet.any || -9e9) < 60 + crowd * 440)) return false; quiet[k] = quiet.any = ms; return true; };
  // A word in the clock, up in the bar: over the house it would be in the way.
  const flag = (t, ms) => { was.say = t; was.until = performance.now() + ms; };
  const grabbed = {}, shout = (t, k = -1, ms = 1100) => shoutIn($('hsw'), t, k, ms, H.calm);
  function loop(ms) {
    raf = 0; const st = H.st(); if (!$('hsf') || !st) { H.band(0); return; } const dt = last ? (ms - last) / 1000 : 0, g = gone(), on = st.phase === 'sneak'; last = ms; if (H.seated) { document.body.classList.toggle('brawl', on); if (!on) return; } raf = requestAnimationFrame(loop); if (!sim) return;
    if (on && dt > 1) { H.put({ t0: st.t0 + dt * 1000 }); return; } // this tab was hidden: the round waits for it
    if (on && g > 0) run(dt, ms); const n = sim.snap(); if (on) tell(ms, n); if (H.seated || !view) return; const c = $('hsc'); view.size(c.clientWidth, c.clientHeight, stage);
    if (on && g > 0 && n.t - taped > .08) { taped = n.t; tape.push(n); if (tape.length > 1500) tape.splice(0, 300); }
    if (st.phase === 'swap' && reel) return rerun(st, Math.min(dt, .05)); view.frame(n, Math.min(dt, .05)); if (on && ms - told > 90) { told = ms; clock(g); }
  }
  // The best getaway again, with the lights up, so the guards see how it was done.
  function rerun(st, dt) {
    const R = reel, T = R.tape, k = (H.now() - st.t0) / 1000 - 1.6, len = T.length ? T[T.length - 1].t - T[0].t : 0, speed = Math.max(1, len / 6.5), t = T.length ? T[0].t + clampTo(k * speed, 0, len) : 0; if (!T.length) return; let i = T.length - 1; while (i > 0 && T[i].t > t) i--; const a = T[i], b = T[i + 1] || a, q = b === a ? 0 : (t - a.t) / (b.t - a.t), s = Object.assign({}, a, { t, P: a.P.map((p, j) => { const o = b.P[j]; return o && o.id === p.id && Math.hypot(o.x - p.x, o.y - p.y) < 2 ? Object.assign({}, p, { x: p.x + (o.x - p.x) * q, y: p.y + (o.y - p.y) * q }) : p; }) });
    view.side = 't'; view.star = R.id; view.frame(s, dt); if (k * speed > len + .6 && !was.next) { was.next = 1; $('hsr').classList.add('off'); was.show(); }
  }
  const clampTo = (x, a, b) => Math.max(a, Math.min(b, x));
  // What the leader's own page needs (heist-phone.js): the mansion itself, and this page's sound, which the button in the dock turns off.
  const front = { get sim() { return sim; }, get at() { return at; }, get events() { return events; }, pad: (pid, text) => { self = pid; pad(pid, text); }, sfx: H.sfx, band: H.band, roll: H.roll };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function clock(g) {
    const all = spanOf(H.st(), C), left = Math.max(0, Math.ceil(all - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('hsx'), says = g > 0 && was.say && performance.now() < was.until, t = says ? was.say : mmss(g < 0 ? all : left); if (c.textContent !== t) c.textContent = t; c.classList.toggle('says', !!says); c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); H.sfx('beep'); } was.n = n; waiting(); } else if (!was.go) { was.go = 1; shout('Lights out!', -1, 1000); H.sfx('horn'); } $('hsm').classList.toggle('off', g > -3.2);
    H.band(g < 0 ? 0 : left <= 20 ? 2 : 1, 'heist'); if (left <= 20 && g > 0 && !was.end) { was.end = 1; flag('20 seconds!', 1800); H.sfx('go'); } const st = H.st(), cash = [...Object.values(st.cash || [0, 0])]; cash[robs(st)] += sim.cash; money(cash);
  }
  const money = (a) => a.forEach((v, k) => { const e = $(`hsp${k}`), t = peso(v); if (e && e.textContent !== t) { e.textContent = t; if (!H.calm && v) e.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } });
  // Who still has to tap I’m ready.
  function waiting() { const e = $('hswait'), ok = Object.values(H.st().ok || {}), L = sim.P.map((p) => p.id).filter((p) => human(p) && !ok.includes(p)), h = L.length ? `<b>Look at your phone, then tap “I’m ready”.</b> Waiting for ${L.length > 3 ? `${L.length} players` : L.map((p) => esc(H.name(p))).join(', ')}` : ''; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }

  /* ---------- the screen ---------- */
  const pips = (k, won) => Array.from({ length: C.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join('');
  // Before each half: who steals, who guards, and what this mansion does.
  const card = (st, h, n) => { const t = robs(st, h), m = mapOf(st.r.m), cash = Object.values(st.cash || [0, 0]), last = h + 1 === turnsOf(st); return `<p>${h ? `${named(1 - t)} have ${peso(cash[1 - t])}. Now they swap.` : `Mansion ${n}`}</p><h1>${h ? (last ? `Can the ${named(t)} beat it?` : `The ${named(t)} steal now`) : m.name}</h1><div class="hsvs"><div class="t${t}">${portrait(t, 't')}<div><b>${named(t)} steal</b><span>Thieves, look at your phone. Only you can see yourself.</span></div></div><div class="t${1 - t}">${portrait(1 - t, 'g')}<div><b>${named(1 - t)} guard</b><span>Guards, look up here. Your light shows what’s hiding.</span></div></div></div>${twist(st.r.m, st.tw)}<p class="hswait" id="hswait"></p>`; };
  function build(el, s) {
    cancelAnimationFrame(raf); raf = 0; const st = H.st(); sim = view = null; at = ''; was = {}; const won = st.phase === 'done' ? Object.values(st.won) : wins(), h = st.h || 0, cash = Object.values(st.cash || [0, 0]);
    if (H.seated) { el.innerHTML = '<div id="hsf"></div>'; return; } // the phones draw this one
    const name = (k) => `<div class="hsg t${k}"><span class="hsic">${face(k, job(st, k) === 'guard' ? 'g' : 't')}</span><div><b>${named(k)}</b><small id="hsj${k}">${job(st, k)}</small></div><span class="pips" id="hsn${k}">${pips(k, won)}</span></div>`;
    el.innerHTML = `<div class="hsr0"><div class="hsf" id="hsf"><canvas id="hsc"></canvas></div><div class="hsh" id="hsh">${name(0)}<strong class="hsv" id="hsp0">${peso(cash[0])}</strong><strong class="hsx" id="hsx"></strong><strong class="hsv" id="hsp1">${peso(cash[1])}</strong>${name(1)}</div>
      <div class="hsm${st.phase === 'sneak' ? '' : ' off'}" id="hsm">${['sneak', 'twist'].includes(st.phase) ? card(st, h, s.n) : ''}</div><div class="hsr off" id="hsr"></div><div class="sms hsw" id="hsw"></div><div class="hsz" id="hsz"></div></div>`;
  }
  const job = (st, k) => (st.phase === 'done' ? '' : k === robs(st, (st.h || 0) + (st.phase === 'swap' ? 1 : 0)) ? 'steal' : 'guard');
  // The page stays when time is up. Only what's different changes: half time, and the end.
  function turn(st) {
    if (was.ph === st.phase) return; was.ph = st.phase; if (st.phase === 'sneak') return; const old = H.now() - st.t0 > 4000; H.band(0); $('hsx').textContent = ''; money(Object.values(st.cash || [0, 0])); $('hsm').classList.add('off');
    [0, 1].forEach((k) => { const j = job(st, k); $(`hsj${k}`).textContent = j; $(`hsj${k}`).closest('.hsg').querySelector('.hsic').innerHTML = face(k, j === 'guard' ? 'g' : 't'); }); if (!old) { shout('Time!', -1, 1300); H.sfx('horn'); } if (st.phase === 'done') return results(st, old);
    const c = card(st, (st.h || 0) + 1, st.key.split('-')[1]), show = () => { if (was.ph === 'swap' && $('hsm')) { $('hsm').innerHTML = c; $('hsm').classList.remove('off'); } }; if (!reel || old || !(reel.tape || []).length) { reel = null; return void (old ? show() : H.later(1400, show)); }
    was.show = show; $('hsr').innerHTML = `<i>${lootSVG(reel.kind)}</i><p><small>Best getaway</small><b>${cpu(reel.id) ? `The ${named(robs(st))}` : esc(H.name(reel.id))}</b> with ${low(LOOT[reel.kind][0])}</p>`; H.later(1300, () => { if (was.ph === 'swap' && !was.next) $('hsr').classList.remove('off'); });
  }
  const low = (t) => (/^(Lola|Lolo|The)/.test(t) ? t.replace(/^The /, 'the ') : `the ${t[0].toLowerCase()}${t.slice(1)}`);
  function live() {
    const st = H.st(); if (!$('hsf') || H.watching) return; if (!H.seated) { const h = $('hsh'), u = innerWidth / 100; stage = [h.offsetTop + h.offsetHeight + u * .3, u * .5, u * .9, u * .5]; }
    if (st.phase === 'sneak' && at !== `${st.at}`) { if (gone() > 1.5 && H.mine() && !H.kept()) return void H.put({ t0: H.now(), at: H.now(), lead: 4, go: 1, limit: (4 + spanOf(st, C)) * 1000 }); open(); if (H.kept() && !H.seated && view) { const c = $('hsc'); view.size(c.clientWidth, c.clientHeight, stage); view.frame(sim.snap(), 0); $('hsm').classList.add('off'); } } // reloaded in the middle: this half starts again
    if (!H.seated && (st.phase === 'swap' || st.phase === 'done') && !view && $('hsc')) { if (!sim) { sim = makeSim({ map: st.r.m, chaos: st.tw, crew: [], seed: st.r.s, seconds: 1 }); sim.empty = 1; reel = null; } view = makeView({ canvas: $('hsc'), B: sim.B, look, calm: H.calm, guards: 3 }); }
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); } if (!H.seated) turn(st);
  }
  function results(st, old) {
    const a = Object.values(st.cash || [0, 0]), L = Object.values(st.res || {}), won = Object.values(st.won), later = (ms, f) => (old || H.calm ? f() : H.later(ms, f)), over = Math.max(...won) >= C.wins;
    const top = (h, k, say) => { const m = Math.max(0, ...L.map((r) => r[k])), r = m && L.find((x) => x[k] === m); return r ? `<figure>${bobs.svg(r.pid, { pose: 'trophy', shirt: TEAMS[r.team][1] })}<figcaption><small>${h}</small><b>${esc(H.name(r.pid))}</b><span>${say(m)}</span></figcaption></figure>` : ''; };
    later(1500, () => {
      if (!$('hsz')) return; [0, 1].forEach((k) => { $(`hsn${k}`).innerHTML = pips(k, won); }); const w = st.win, crowd = L.filter((r) => r.team === w).map((r) => r.pid), head = w < 0 ? 'Dead even!' : over ? `${named(w)} win it all!` : `${named(w)} take it!`, order = w === 1 ? [1, 0] : [0, 1];
      $('hsz').innerHTML = `<div class="hsq ${w < 0 ? '' : `t${w}`}"><div class="hsband">${crowd.length ? crowd.map((p) => bobs.svg(p, { pose: 'cheer', shirt: TEAMS[w][1] })).join('') : w < 0 ? face(0, 't') + face(1, 't') : `${face(w, 'g')}${face(w, 't')}${face(w, 'g')}`}</div><h1>${head}</h1><div class="hssum">${order.map((k) => `<p class="t${k}"><small>${named(k)}</small><b>${peso(a[k])}</b></p>`).join('')}</div><p class="hsnext">${over ? `${Math.max(...won)} mansions to ${Math.min(...won)}` : `First to ${C.wins} mansions`}</p></div><div class="hstop">${top('Best thief', 's', (m) => `${peso(m)} stolen`)}${top('Best guard', 'c', (m) => `${m} ${m === 1 ? 'catch' : 'catches'}`)}${top('Best rescuer', 'f', (m) => `${m} set free`)}</div>`;
      if (!old) { H.sfx(over ? 'fanfare' : 'toot'); H.boom('.hsq h1', over ? 160 : 90, 2.2); }
    });
  }
  const intro = () => `<div class="intro heist"><div class="art">${CAPER}</div><div><h1>${esc(H.NAMES.heist)}</h1><p class="lede">${esc(C.line)}</p><ul class="hsi"><li><b>Thieves</b> carry treasure to a green door.${H.seated ? '' : ' Your phone shows you where you are.'}</li><li><b>Guards</b> hunt them in the dark with a flashlight.${H.seated ? '' : ' Watch the big screen.'}</li><li><b>Then you swap.</b> Whoever stole more wins the mansion.</li></ul></div></div>`;
  return { save: () => (sim && !sim.empty && H.st().phase === 'sneak' && gone() > 0 ? sim.save() : null), is: isQuick, all: QUICK, start, finish, ref, build, live, intro, leap, bot: () => null, read: (a) => link.read(a), racing: (st, now) => st.phase === 'sneak' && now > st.t0 + st.limit - 10500 };
}
