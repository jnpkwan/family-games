// Shove on the device that leads: the referee, the fight, and who took the round. On a big screen the players' phones are controllers (shove-phone.js).
// Without one (H.seated) this page stays behind the leader's own player page. It runs the fight and tells every phone (shove-wire.js), and the phones draw it.
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for the other games.
import { frozen, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { QUICK, isQuick } from './quick-rules.js';
import { NEXT, noteOf, isFinal, ITEMS, extrasOf, partsOf, offerOf, preyOf, TEAMS, BUMP, gang, placeOf, goalOf, sayGoal, longest, short, readPad, packMe } from './shove-rules.js';
import { makeSim } from './shove-sim.js';
import { makeView, crowd, lookFor } from './shove-view.js';
import { bobs } from './faces.js';
import { answerPhones } from './tide-link.js';
import { makeBattleTry } from './battle-try.js';
import { pic } from './shove-extras-art.js';
import { makeCast, stampOf } from './shove-wire.js';

export function makeShove(H) {
  const { G, fmt, esc } = H, T = G.shove, $ = (id) => document.getElementById(id);
  let sim = null, view = null, cast = null, touched = {}, began = 0, at = '', raf = 0, last = 0, heard = {}, presses = {}, lags = {}, told = 0, was = {}, feed = [];
  const lead = (st) => (st.lead || T.leadSeconds) * 1000, gone = () => { const st = H.st(); return (H.now() - st.t0 - lead(st)) / 1000; };
  const long = () => H.st().secs || longest(T, H.st().r.g) + 12, skill = (st) => T.levels[st.lv] || T.levels.medium; // it never gets that far: the floor is gone long before

  /* ---------- the teams ---------- */
  // Everybody picks a side before the first round, and can change between rounds (sides.js). Whoever comes in later goes to the smaller side.
  const book = () => H.meta().shove || {}, wins = () => book().won || [0, 0], bot = (p) => p.startsWith('bot-');
  function sides(fresh) { if (fresh) H.setMeta('shove', { won: [0, 0] }); return H.teams(); }
  // The computer fills up both sides, so two people can have a fight too, with each other or against each other.
  function lineup(t) {
    const L = H.joined().filter((p) => t[p] === 0 || t[p] === 1).map((id) => ({ id, team: t[id] })), n = [0, 1].map((k) => L.filter((p) => p.team === k).length), want = Math.max(T.fewest, ...n);
    [0, 1].forEach((k) => { for (let i = n[k]; i < want; i++) L.push({ id: `cpu-${k}${i}`, team: k }); }); return L.map((p) => [p.id, p.team]);
  }

  /* ---------- the referee ---------- */
  // size = how many were there at the start. The place is as big as that, on every phone, whoever comes in later.
  // The team that lost picks what all of them start the next round with. The most taps win, and if nobody taps it's the first one.
  const picked = (g) => { const a = H.ans().gift || {}, n = g.L.map((k) => Object.entries(a).filter(([p, v]) => v && v.tk === g.tk && v.text === k && sides()[p] === g.t).length); return g.L[n[1] > n[0] ? 1 : 0]; };
  function start(s, base) {
    if (s.try && NEXT()) { const L = NEXT().filter((k) => ITEMS[k]); s = Object.assign({}, s, { r: Object.assign({}, s.r, { x: [...(L.length ? L : ['yoyo', 'walis']), 'tramp'].join() }) }); } // version 4: what there is to grab, without anybody uninvited
    if (s.try) { const teams = sides(), who = lineup(teams); return void H.put(Object.assign(base, { phase: 'fight', r: s.r, secs: G.practice.seconds.shove, tk: H.tk(), lead: T.leadSeconds + 3, teams, who, size: who.length, crew: 0, limit: (T.leadSeconds + 3 + G.practice.seconds.shove) * 1000 }), true); }
    const g = book().gift; if (g && g.n === s.n - 1 && NEXT()) s = Object.assign({}, s, { r: Object.assign({}, s.r, { x: `${s.r.x},gift-${picked(g)}-${g.t}` }) }); const seconds = T.leadSeconds + (s.n === 1 ? 3 : 2) + (s.r.x ? 2 : 0), teams = sides(s.n === 1), who = lineup(teams); H.put(H.announce(Object.assign(base, { phase: 'fight', r: s.r, tk: H.tk(), lead: seconds, teams, who, size: who.length, crew: 0, limit: (seconds + longest(T, s.r.g) + 12) * 1000 })), true);
  }
  const ids = () => sim.P.map((p) => p.id).sort().join();
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; } if (st.phase === 'done') H.moveTeams(); if (st.phase !== 'fight') return;
    if (over) return finish(); if (sim && sim.over() && sim.t > sim.over().at + (was.end || 0)) return finish(); // one team is gone
    if (st.secs && T0.needless(st)) return H.onward();
    if (!sim) return; const L = H.joined(), was_ = sim.P.length && ids(); // somebody came in or left
    if (L.some((p) => st.teams[p] === undefined)) { const t = sides(); return void H.put({ teams: Object.assign({}, t, st.teams) }); } // nobody changes sides in the middle of a round
    // They take over one of the computer's toys, just as it is.
    L.forEach((p) => { if (!sim.get(p)) { const k = st.teams[p], c = sim.P.find((q) => q.team === k && q.id.startsWith('cpu-')); if (c) { c.id = p; c.bot = bot(p); c.taps = c.in.taps = 0; c.in.m = 0; c.in.fire = c.held = false; } else sim.add({ id: p, team: k, bot: bot(p) }); } });
    sim.P.filter((p) => !p.id.startsWith('cpu-') && !L.includes(p.id)).forEach((p) => { p.id = `cpu-${p.team}x${H.tk()}`; p.bot = true; });
    if (ids() !== was_) { const who = sim.P.map((p) => [p.id, p.team]), crew = (st.crew || 0) + 1; H.put({ who, crew }); if (cast) cast.crew(who, crew); }
    // A phone that went quiet: the computer steers until it's back.
    // And one that's still there but was put down: nobody has touched it for a while. It's theirs again at the first touch.
    sim.P.forEach((p) => { if (p.bot) return; const quiet = p.id !== self && ((!H.awake(p.id) && !link.alive(p.id)) || (gone() > 6 && !heard[p.id]) || (link.up(p.id) && performance.now() - heard[p.id] > 5000) || link.gone(p.id)), down = !st.secs && gone() > T.idleSeconds && performance.now() - Math.max(touched[p.id] || 0, began) > T.idleSeconds * 1000; if (down && !p.idle) p.in = { a: p.dir, m: 0, fire: false, taps: p.taps }; p.idle = down; p.away = quiet || down; });
  }
  function finish() {
    const st = H.st(); if (st.secs) return T0.finish(); if (!sim) return void H.put({ phase: 'done', left: [0, 0], win: -1, won: wins(), res: [], who: undefined, limit: 0, t0: H.now() });
    const left = sim.points(), g = sim.goal.kind, o = sim.decided(), win = o ? o.win : left[0] === left[1] ? -1 : left[0] > left[1] ? 0 : 1, won = [...wins()], pts = {}; if (win >= 0) won[win]++;
    const res = sim.P.filter((p) => !p.id.startsWith('cpu-')).map((p) => { const up = p.how === 'u' || p.how === 'h', u = up && g === 'stand', d = Math.floor(p.goals + 1e-6); return { pid: p.id, team: p.team, k: p.kos, s: p.saves, u: u ? 1 : 0, g: d, p: p.kos * (g === 'stand' || g === 'giant' ? T.ko : T.block) + p.saves * T.save + (u ? T.stand : 0) + d * (T.did[g] || 0) + (p.team === win ? T.win : 0) }; }).sort((a, b) => b.p - a.p);
    res.forEach((r) => { if (r.p) pts[r.pid] = r.p; }); H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: placeOf(st.r.m).name }, win < 0 ? {} : { b: T.win, w: win, to: res.filter((r) => r.team === win).map((r) => r.pid) }));
    const no = +String(st.key).split('-')[1], gift = win >= 0 && NEXT() && Math.max(...won) < T.wins && no < T.rounds ? { t: 1 - win, L: offerOf(), tk: String(st.tk), n: no } : null; H.setMeta('shove', Object.assign({}, book(), { won, gift })); if (Math.max(...won) >= T.wins) H.setMeta('done', Object.assign({}, H.meta().done, Object.fromEntries(H.rounds().map((k) => [k, 1])))); // decided: the rounds that are left aren't needed
    if (cast) flush(H.now()); H.put({ phase: 'done', left, win, won, res, gift: gift || undefined, limit: 0, t0: H.now() }); if (cast) H.later(3000, () => H.erase('ans/rtc-all'));
  }
  const T0 = makeBattleTry(H, bot, start); // the practice battle
  const leap = () => (Math.max(...wins()) >= T.wins ? 'b-shove' : '');

  /* ---------- the phones ---------- */
  // self = the leader's own player page, right in front of this one. It needs no line.
  let self = ''; const pad = (pid, text) => {
    const c = readPad(text); if (!c) return; heard[pid] = performance.now(); const ms = +String(text).split(',')[4]; if (ms > 0) lags[pid] = ms; const p = sim && sim.get(pid), touch = c.m > 0 || c.fire || (presses[pid] !== undefined && c.taps !== presses[pid]); if (touch) touched[pid] = performance.now(); if (!p) { presses[pid] = c.taps; return; }
    if (frozen()) { p.taps = presses[pid] = c.taps; p.in = c; return; } // paused: only where the thumb is, for when it goes on
    if (p.idle) { if (!touch) return; p.idle = p.away = false; p.taps = presses[pid] === undefined ? c.taps : presses[pid]; } // the computer has it until somebody touches it
    if (presses[pid] === undefined || gone() < 0 || p.taps === undefined || p.fresh !== at) { p.fresh = at; p.taps = c.taps; } presses[pid] = c.taps; p.in = c; // a press from before the start doesn't count
  }, link = answerPhones({ update: H.write, remove: H.erase }, pad);
  const flush = (ms) => cast.tick(ms, H.joined().filter((p) => !bot(p) && p !== self));
  function tell() { sim.P.forEach((p) => { if (!p.bot) link.tell(p.id, packMe(Object.assign({}, p, { role: sim.goal.role(p), prey: preyOf(sim.prey(p)) }))); }); }

  /* ---------- the fight ---------- */
  const look = (pid) => ({ name: pid.startsWith('cpu-') ? 'Computer' : H.name(pid) });
  function open() {
    const st = H.st(), who = st.who || lineup(st.teams || {}); at = `${st.at}`; began = performance.now() + Math.max(0, -gone() * 1000); feed = []; last = 0; if (view) view.stop(); sim = makeSim({ people: who.map(([id, team]) => ({ id, team, bot: id.startsWith('cpu-') || bot(id) })), map: st.r.m, seed: st.r.s, n: st.size || who.length, T, skill: skill(st), trial: !!st.secs, goal: st.r.g, extra: st.r.x }); view = null; const kept = H.kept(); if (kept) { sim.restore(kept); was = { go: 1, last: sim.t > sim.T.lastSeconds - 8 ? 1 : 0, end: sim.over() ? 1.3 : 0 }; if ($('tdm')) { $('tdm').style.transition = 'none'; $('tdm').classList.add('off'); } } // reloaded while it was paused
    if (H.seated) { window.SHOVE = front; H.erase('ans/rtc-all'); cast = makeCast({ sim, who, stamp: stampOf(st.at), link, relay: (o) => H.write('ans/rtc-all', o) }); cast.crew(who, st.crew || 0); } else { $('sva').replaceWith(Object.assign(document.createElement('canvas'), { id: 'sva' })); $('svb').replaceWith(Object.assign(document.createElement('canvas'), { id: 'svb' })); view = makeView({ floor: $('sva'), top: $('svb'), sim, look, calm: H.calm }); } if (/[?&]demo/.test(location.search)) window.__shove = sim; // a rehearsal can be looked into by a test
  }
  const P = (id) => (id.startsWith('cpu-') ? 'Computer' : esc(short(H.name(id)))), cpu = (id) => !id || id.startsWith('cpu-');
  function react(e) {
    if (H.seated) return; view.react(e); if (e.k === 'second') e.sung = ['videoke', 'chairs'].includes(sim.goal.kind); noise(e, H.sfx);
    if (e.k === 'out') { if (!cpu(e.id) || !cpu(e.by)) { const t = (sim.get(e.id) || {}).team; say(e.by ? `<b class="t${1 - t}">${P(e.by)}</b> shoved <b class="t${t}">${P(e.id)}</b> off` : `<b class="t${t}">${P(e.id)}</b> is off`); } } else if (e.k === 'save') { if (!cpu(e.id) || !cpu(e.by)) { const t = (sim.get(e.id) || {}).team; say(`<b class="t${t}">${P(e.by)}</b> pulled <b class="t${t}">${P(e.id)}</b> up`); } } else if (e.k === 'back') { if (!cpu(e.id)) say(`<b class="t${(sim.get(e.id) || {}).team}">${P(e.id)}</b> is back in!`); } else if (e.k === 'take' && sim.goal.kind === 'crown' && !cpu(e.id)) say(`<b class="t${(sim.get(e.id) || {}).team}">${P(e.id)}</b> has the crown`); else if (e.k === 'boom' && !cpu(e.id)) say(`It went off on <b class="t${(sim.get(e.id) || {}).team}">${P(e.id)}</b>`); else if (e.k === 'chomp' && !cpu(e.id)) say(`The shark got <b class="t${(sim.get(e.id) || {}).team}">${P(e.id)}</b>`); else if (e.k === 'squash' && (!cpu(e.id) || !cpu(e.by))) { const t = (sim.get(e.id) || {}).team; say(`<b class="t${1 - t}">${P(e.by)}</b> landed on <b class="t${t}">${P(e.id)}</b>`); } else if (e.k === 'point' && sim.goal.kind !== 'pack' && (!sim.goal.mission || goalOf(sim.goal.kind).yay) && !sim.over()) shout(goalOf(sim.goal.kind).yay || (sim.goal.kind === 'bomb' ? 'Boom!' : 'Goal!'), e.team, 1200); else if (e.k === 'wide') shout(sim.goal.kind === 'jaws' ? 'Missed!' : 'Out!', -1, 800); else if (e.k === 'wipe') { shout(`${TEAMS[e.team].name}!`, e.team, 1700); was.end = 1.3; }
  }
  function say(h) { feed.push({ h, t: performance.now() }); feed = feed.slice(-2); }
  function shout(t, k = -1, ms = 1100) { const b = $('tds'); if (!b) return; b.innerHTML = `<b class="${k < 0 ? '' : `t${k}`}">${t}</b>`; const e = b.firstChild; e.animate(H.calm ? [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }] : [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1, offset: .26 }, { transform: 'scale(1.03)', opacity: 1, offset: .84 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { if (e.isConnected) e.remove(); }; }
  // As far as the time since the last picture, in steps no longer than a sixtieth of a second.
  function advance(dt) { const all = Math.min(dt, .1), n = Math.ceil(all / .017); for (let i = 0; i < n; i++) sim.step(all / n); }
  function loop(ms) {
    raf = 0; const box = $('tdf'), st = H.st(); if (!box || !sim || !st) { H.band(0); return; } if (H.seated) return behind(ms); if (was.clean && ms - was.clean > 700) return; /* the winners have the screen to themselves: the fight behind them is over, and quiet */ raf = requestAnimationFrame(loop); const dt = last ? (ms - last) / 1000 : 0; last = ms; const g = gone(), fight = st.phase === 'fight';
    if (fight && dt > 1) { H.put({ t0: st.t0 + dt * 1000 }); return; } // this tab was hidden: the round waits for it
    view.size(innerWidth, innerHeight, [$('tdh').offsetHeight + $('tdh').offsetTop, 0, $('tdk').offsetHeight * .6, 0, $('tdh').offsetHeight + $('tdh').offsetTop + $('svl').offsetHeight * 1.25]);
    if (g > 0 && !was.clean && (fight || (sim.over() && sim.t < sim.over().at + 9))) { advance(dt); sim.take().forEach(react); }
    if (fight && ms - told > 60) { told = ms; tell(); clock(g); } view.frame(Math.min(dt, .05), fight && g < 0);
  }
  // The fight without a picture: this page is behind the leader's own.
  let news = []; function behind(ms) {
    const st = H.st(), dt = last ? (ms - last) / 1000 : 0, g = gone(); last = ms; document.body.classList.toggle('brawl', st.phase === 'fight'); if (st.phase !== 'fight' && !(sim.over() && sim.t < sim.over().at + 3)) return; raf = requestAnimationFrame(loop); if (dt > 1) { if (st.phase === 'fight') H.put({ t0: st.t0 + dt * 1000 }); return; }
    if (g > 0) { advance(dt); const E = sim.take(); if (E.some((e) => e.k === 'wipe')) was.end = 1.3; cast.news(E); news.push(...E); if (news.length > 300) news = []; } flush(ms);
  }
  // What the leader's own page needs (shove-phone.js): the fight itself, and this page's sound, which the button in the dock turns off.
  const front = { get sim() { return sim; }, get at() { return at; }, take: () => { const e = news; news = []; return e; }, pad: (pid, text) => { self = pid; pad(pid, text); }, sfx: H.sfx, band: H.band, roll: H.roll };
  function clock(g) {
    const n = g < 0 ? Math.ceil(-g) : 0; if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); H.sfx('beep'); } was.n = n; if (n <= 3) $('tdm').classList.add('low'); } else if (!was.go) { was.go = 1; shout(sim.goal.kind === 'stand' ? 'Shove!' : 'Go!', -1, 900); H.sfx('horn'); $('tdm').classList.add('off'); }
    const hot = g > sim.T.coreSeconds - 8 || sim.hot(); H.band(g < 0 ? 0 : sim.over() ? 0 : hot ? 2 : 1, 'shove'); if (hot && !was.hot && g > 3 && !sim.over()) { was.hot = 1; }
    if (g > sim.T.lastSeconds - 8 && !was.last && !sim.over() && !H.st().secs) { was.last = 1; shout('Last piece!', -1, 1300); H.sfx('go'); } tally();
    const h = feed.filter((f) => performance.now() - f.t < 2600).map((f) => `<p>${f.h}</p>`).join(''), e = $('tdk'); if (e._h !== h) { e._h = h; e.innerHTML = h; }
    const L = sim.P.filter((p) => !p.bot), up = L.filter((p) => link.up(p.id)), ms = up.map((p) => lags[p.id]).filter(Boolean).sort((a, b) => a - b); $('tdl').textContent = L.length ? `${up.length} of ${L.length} phones connected directly${ms.length ? `, ${Math.round(ms[ms.length >> 1])} ms there and back` : ''}` : '';
  }
  // Who's still on it: one dot for everybody, with their face, along the top.
  // The numbers count what this round is about (shove-goals.js), and the line under them says what that is.
  function tally() { const N = sim.goal.kind === 'stand' || sim.goal.kind === 'giant' ? [0, 1].map((k) => sim.P.filter((p) => p.team === k && p.how !== 'o' && p.how !== 'f').length) : sim.points(), l = $('svl'), say = sim.goal.label(); if (l.textContent !== say) l.textContent = say; [0, 1].forEach((k) => { const L = sim.P.filter((p) => p.team === k), n = N[k], b = $(`svn${k}`); if (b.textContent !== String(n)) { b.textContent = n; if (was[`n${k}`] !== undefined && !H.calm) b.animate([{ transform: 'scale(1.7)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); was[`n${k}`] = n; } const e = $(`svr${k}`), key = L.map((p) => p.id + bobs.src(lookFor(p.id, p.team)).length).join(); if (e._k !== key) { e._k = key; e.innerHTML = L.map((p) => `<i data-p="${esc(p.id)}"><img src="${bobs.src(lookFor(p.id, p.team))}" alt=""></i>`).join(''); } L.forEach((p, i) => { const x = e.children[i]; if (x) x.className = p.how === 'o' || p.how === 'f' ? 'off' : p.how === 'h' ? 'hang' : ''; }); }); }

  /* ---------- the screen ---------- */
  const pips = (k, won) => `<span class="pips">${Array.from({ length: T.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join('')}</span>`;
  function build(el, s) {
    cancelAnimationFrame(raf); raf = 0; if (view) view.stop(); sim = view = cast = null; at = ''; news = []; was = {}; const st = H.st(), won = st.phase === 'done' ? st.won : wins();
    if (H.seated) { el.innerHTML = '<div id="tdf"></div>'; return; } // the phones draw this one
    const side = (k) => `<div class="svt t${k}"><b>${TEAMS[k].name}</b><span id="tdp${k}">${pips(k, won)}</span></div>`;
    el.innerHTML = `<div class="td shv"><div class="tdf" id="tdf"><canvas id="sva"></canvas><canvas id="svb"></canvas></div><div class="tdh" id="tdh">${side(0)}<div class="svr t0" id="svr0"></div><div class="svc"><b class="t0" id="svn0"></b><b class="t1" id="svn1"></b><small id="svl"></small></div><div class="svr t1" id="svr1"></div>${side(1)}</div>
      <div class="tdm" id="tdm">${s.try ? '<p>Practice round</p><h1>Try it first</h1><p>Slide to run. A ring shows who you’ll hit. Tap to shove them.</p><p>Red arrows? They’ll go over the edge. Shove somebody together with a teammate and they fly.</p>' + (NEXT() ? '<p>Something drops down? Run over it. Now your button does that.</p>' : '') + '<p><b>Nothing counts yet, and you come right back.</b></p><button type="button" data-pass id="trygo">Skip practice</button>' : `<p>${isFinal(s.r.x) ? 'Final showdown' : `Round ${s.n}`}${H.badge()}</p><h1>${goalOf(s.r.g).name}</h1><p><b>${sayGoal(T, s.r.g, lineup(sides()).length)}</b></p><p>${placeOf(s.r.m).name}. ${noteOf(T, s.r)}</p>${chips(st.phase === 'fight' && st.r ? st.r.x : s.r.x)}`}</div><div class="tdk" id="tdk"></div><div class="tds" id="tds"></div><div class="tdl" id="tdl"${/[?&]lag/.test(location.search) ? '' : ' hidden'}></div><div class="tdo" id="tdo"></div></div>`;
  }
  function live() {
    const st = H.st(); if (!$('tdf') || H.watching) return;
    if (st.phase === 'fight' && at !== `${st.at}`) { if (gone() > 1.5 && H.mine() && !H.kept()) return void H.put({ t0: H.now(), at: H.now(), lead: 4, limit: (4 + long()) * 1000 }); open(); if (H.kept()) { cancelAnimationFrame(raf); told = -1e3; loop(performance.now()); /* one picture of how it stood, for the moment before it goes on */ } else if (!raf) raf = requestAnimationFrame(loop); if (!H.seated) tally(); } // reloaded in the middle: the round starts again
    if (st.phase === 'over' && !was.over && !H.seated) { was.over = 1; T0.card($('tdm')); $('tdk').innerHTML = ''; }
    if (st.phase === 'done' && !was.done && !H.seated) { was.done = 1; results(st); }
  }
  function results(st) {
    H.band(0); const old = H.now() - st.t0 > 4000 || !sim, L = Object.values(st.res || {}), box = $('tdo'), later = (ms, f) => (old || H.calm ? f() : H.later(ms, f)); $('tdm').classList.add('off'); $('tdk').innerHTML = $('tdl').textContent = ''; if (!sim) $('tdh').classList.add('late');
    const kind = (st.r || {}).g, over = Math.max(...st.won) >= T.wins, best = (k) => { const top = Math.max(0, ...L.map((r) => r[k])); return top ? L.filter((r) => r[k] === top).slice(0, 2) : []; }, row = (h, k) => { const B = best(k); return B.length ? `<p><small>${h}</small><span>${B.map((r) => H.who(r.pid)).join(' ')}</span><b>${k === 'g' && kind === 'giant' ? '' : B[0][k]}${k === 'g' ? (kind === 'crown' ? ' s' : goalOf(kind).unit || '') : ''}</b></p>` : ''; }, up = L.filter((r) => r.u && r.team === st.win), side = (st.who || []).filter((w) => w[1] === st.win).map((w) => w[0]).slice(0, 10), top = (L.find((r) => r.team === st.win) || {}).pid; // who took it stands on top of the card, and at the very end the best of them has the cup
    later(700, () => {
      if (!$('tdo')) return; was.clean = performance.now(); box.parentNode.classList.add('clean'); [0, 1].forEach((k) => { $(`tdp${k}`).innerHTML = pips(k, st.won); }); const head = st.win < 0 ? 'Everybody fell!' : over ? `${TEAMS[st.win].name} wins it all!` : `${TEAMS[st.win].name} takes it!`;
      box.innerHTML = `<div class="tdw ${st.win < 0 ? '' : `t${st.win}`}">${st.win < 0 ? '' : `<div class="svwin n${side.length > 6 ? 2 : 1}">${side.length ? crowd(side, st.win, (id) => (over && L[0] && id === top ? 'trophy' : 'cheer')) : gang(st.win)}</div>`}<h1>${head}</h1><p>${st.win < 0 ? 'Nobody gets this one' : over ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${T.wins} rounds`}</p><div class="tda">${goalOf(kind).most ? row(goalOf(kind).most, 'g') : ''}${row('Most knocked off', 'k')}${kind === 'stand' || !goalOf(kind).most ? row('Most pulled up', 's') : ''}${up.length ? `<p><small>Still standing</small><span>${up.slice(0, 3).map((r) => H.who(r.pid)).join(' ')}</span>${up.length > 3 ? `<b>+${up.length - 3}</b>` : ''}</p>` : ''}${L.length ? `<p><small>Best score</small><span>${H.who(L[0].pid)}</span><b>+${fmt(L[0].p)}</b></p>` : ''}</div>${st.gift ? `<p class="svpick">${TEAMS[st.gift.t].name} picks what they start with: ${st.gift.L.map((k) => `<img src="${pic(k)}" alt=""><b>${ITEMS[k].name}</b>`).join(' or ')}</p>` : ''}</div>`;
      if (!old) { H.sfx(over ? 'fanfare' : st.win < 0 ? 'time' : 'toot'); H.boom('.tdw h1', over ? 160 : 90, 2.2); }
    });
  }
  const intro = () => `<div class="intro tide shove"><div class="art">${BUMP}</div><div><h1>${esc(H.NAMES.shove)}</h1><p class="lede">${esc(T.line)}</p><ul class="tdq">${H.seated ? '' : '<li><b>Turn</b> your phone sideways. It’s your gamepad.</li>'}<li><b>Slide</b> to run. You can’t walk off by accident.</li><li><b>A ring</b> shows who you’ll hit. <b>Tap</b> to shove them. Red arrows? They’ll go over the edge.</li><li><b>Hanging on?</b> Tap to climb.</li><li><b>Knocked off?</b> Throw slippers from a saucer. You’re back in a moment.</li></ul></div></div>`;
  return { save: () => (sim && H.st().phase === 'fight' && gone() > 0 ? sim.save() : null), is: isQuick, all: QUICK, start, finish, decided: () => H.st().phase === 'fight' && !H.st().secs && !!sim && gone() > 0 && !!sim.decided(), again: T0.again, ref, build, live, intro, leap, bot: () => null, read: (a) => link.read(a), racing: (st) => st.phase === 'fight' && !!sim && !sim.over() && sim.hot() };
}
// What else is on the map this time (shove-extras.js), on the card before the round. The phones have the same.
export const chips = (x) => {
  const { gift } = partsOf(x), L = (x ? extrasOf(x) : []).filter((o) => !gift || o.k !== gift.k), G = gift ? `${TEAMS[gift.team].name} starts with ${ITEMS[gift.k].name.toLowerCase()}` : ''; if (isFinal(x) || (gift && L.length > 2)) return `<ul class="svx all">${isFinal(x) ? '<li><span><b>Everything at once, and the floor goes fast</b></span></li>' : ''}${[...L, ...(gift ? [{ k: gift.k, name: G }] : [])].map((o) => `<li><img src="${pic(o.k)}" alt=""><span><b>${o.name}</b></span></li>`).join('')}</ul>`;
  if (gift) L.unshift({ k: gift.k, name: G, say: 'They lost the last one, so they picked.' });
  return L.length ? `<ul class="svx">${L.map((o) => `<li><img src="${pic(o.k)}" alt=""><span><b>${o.name}</b> <em>${o.say}</em></span></li>`).join('')}</ul>` : ''; };
// What it sounds like. Many things happen at once with twenty people, so every sound has its own little rest.
const rest = {}; export function noise(e, play, near = () => true) {
  const N = { shove: ['whip', 90], hit: [e.q > .3 || (e.by && !String(e.by).startsWith('cpu-')) ? 'jolt' : 'thud', 70], clash: ['jolt', 120], bowl: ['thud', 110], bonk: ['jolt', 110], boing: ['boing', 110], hang: ['squeal', 200], save: ['sparkle', 150], fall: ['drop', 160], out: ['offgo', 150], throw: ['toss', 120], slap: e.n ? ['slap', 90] : ['thud', 140], back: ['good', 200], crack: ['crackle', 260], gone: ['crumble', 200], beat: ['beat', 200], pop: ['pop', 70], tick: ['tock', 200], roll: ['rumble', 500], key: ['plink', 60], point: ['good', 300], boot: [e.q > .4 ? 'boing' : 'pop', 60], pass: ['toss', 120], boom: ['kaboom', 200], stop: ['go', 500], crash: ['crash', 200], snap: ['snap', 300], take: ['sparkle', 200], lose: ['drop', 200], fresh: ['toss', 300], dip: ['crumble', 300], gust: ['whip', 500], hum: ['rumble', 700], whirl: ['rumble', 700], sweep: ['toss', 300], lights: ['tap', 300], hop: ['pop', 250], fuse: [e.q > .75 ? 'beep' : 'tock', 90], second: [e.sung ? 'sing' : 'tap', 300], birit: ['birit', 200], up: ['boing', 90], squash: ['splat', 150], slip: ['slide', 200], open: ['good', 150], grab: ['sparkle', 120], use: [e.q === 4 ? 'plop' : 'whoosh', 90], clang: ['clink', 150], float: ['whoosh', 200], bear: [e.q > .7 ? 'rumble' : 'plop', 400], shoo: ['bonk', 120], chomp: ['growl', 300], nope: ['tock', 300], duo: ['kaboom', 300], held: ['thud', 200], pose: ['giggle', 400], plank: ['boing', 200], lob: ['toss', 90], tier: ['crumble', 200], song: ['gurgle', 500], spout: ['gush', 400], tail: ['splash', 400], bite: ['growl', 400], smile: ['headsup', 400], flash: ['snap', 300], wipe: ['cheer', 900] }[e.k];
  if (!N || !near(e)) return; const now = performance.now(); if (now - (rest[N[0]] || 0) < N[1]) return; rest[N[0]] = now; play(N[0], e);
}
