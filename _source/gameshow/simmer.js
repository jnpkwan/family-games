// Simmer on the device that leads: the referee, both kitchens, and who took the round. On a big screen the players' phones are only a trackpad and a button (simmer-phone.js).
// Without one (H.seated) this page stays behind the leader's own player page. It runs both kitchens and tells every phone what its own kitchen looks like.
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for the other games.
import { frozen, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { QUICK, isQuick } from './quick-rules.js';
import { TEAMS, KITCHENS, MENUS, TROUBLE, readPad } from './simmer-rules.js';
import { makeKitchen, troubles } from './simmer-sim.js';
import { makeView, tickets } from './simmer-view.js';
import { STEAM } from './simmer-art.js';
import { pack, stampOf, pieces, packMine } from './simmer-wire.js';
import { recipes, news, nextStep } from './simmer-brief.js';
import { answerPhones } from './tide-link.js';
import { shout as shoutIn } from './simmer-say.js';

export function makeSimmer(H) {
  const { G, fmt, esc } = H, $ = (id) => document.getElementById(id), step = 1 / 60, bot = (p) => p.startsWith('bot-'), cpu = (p) => p.startsWith('cpu-'), human = (p) => !bot(p) && !cpu(p);
  const T = () => Object.assign({}, G.simmer, (G.simmer.levels || {})[(H.st() || {}).lv]); // this level's numbers on top of the usual ones
  let kits = null, views = null, slips = null, at = '', raf = 0, last = 0, owed = 0, heard = {}, presses = {}, told = 0, cast = 0, slow = 0, was = {}, events = [[], []], no = 0, fresh = 0, S = {}, ready = {};
  const lead = (st) => (st.lead || G.simmer.leadSeconds) * 1000, gone = () => { const st = H.st(); return (H.now() - st.t0 - lead(st)) / 1000; };

  /* ---------- the teams ---------- */
  // Everybody picks a side before the first round, and can change between rounds (sides.js). Whoever comes in later goes to the smaller side.
  const book = () => H.meta().simmer || {}, wins = () => book().won || [0, 0];
  function sides(anew) { if (anew) H.setMeta('simmer', { won: [0, 0], n: {} }); return H.teams(); }
  // Five cook in a kitchen at the most. With more on a team, whoever has cooked least goes first and the others watch.
  // The computer fills up both kitchens, so one person can play too.
  function lineup(t) {
    const n0 = book().n || {}, here = (p) => (bot(p) || H.awake(p) ? 1 : 0), all = H.joined().filter((p) => t[p] === 0 || t[p] === 1), L = [0, 1].flatMap((k) => all.filter((p) => t[p] === k).sort((a, b) => here(b) - here(a) || (n0[a] || 0) - (n0[b] || 0)).slice(0, G.simmer.cooks)).map((id) => ({ id, team: t[id] })), n = [0, 1].map((k) => L.filter((p) => p.team === k).length), want = Math.max(G.simmer.fewest, ...n);
    [0, 1].forEach((k) => { for (let i = n[k]; i < want; i++) L.push({ id: `cpu-${k}${i}`, team: k }); }); return L.map((p) => [p.id, p.team]);
  }
  const all = () => (kits ? kits.flatMap((k) => k.P.map((p) => [p.id, k.team])) : []), whose = (pid) => kits && kits.find((k) => k.get(pid));

  /* ---------- the referee ---------- */
  // z = how many cook in each kitchen, which decides how big it is. It stays the same for the whole round.
  function start(s, base) { const teams = sides(s.n === 1), who = lineup(teams), seconds = who.some(([p]) => human(p) && H.awake(p)) ? G.simmer.briefSeconds : G.simmer.leadSeconds, n = Object.assign({}, book().n); who.forEach(([p]) => { if (!cpu(p)) n[p] = (n[p] || 0) + 1; }); H.setMeta('simmer', Object.assign({}, book(), { n })); H.put(H.announce(Object.assign(base, { phase: 'cook', r: s.r, tk: H.tk(), lead: seconds, ok: [], go: 0, teams, who, z: who.filter((w) => !w[1]).length, limit: (seconds + G.simmer.seconds) * 1000 })), true); }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; } if (st.phase === 'done') H.moveTeams(); if (st.phase !== 'cook') return;
    if (over) return finish();
    if (!kits) return; const L = H.joined(), before = all().join(';');
    if (L.some((p) => st.teams[p] === undefined)) { const t = sides(); return void H.put({ teams: t }); }
    // Somebody came in, or is watching, and takes over from a computer cook, or from somebody whose phone is gone. Somebody left, and one takes over from them.
    L.forEach((p) => { if (whose(p)) return; const k = kits[st.teams[p]], c = k.P.find((q) => cpu(q.id)) || (H.awake(p) && k.P.length >= G.simmer.cooks && k.P.find((q) => q.id !== self && !bot(q.id) && !H.awake(q.id))); if (c) k.remove(c.id); else if (k.P.length >= G.simmer.cooks) return; k.add({ id: p, bot: bot(p) }); });
    kits.forEach((k) => k.P.filter((p) => !cpu(p.id) && !L.includes(p.id)).forEach((p) => { k.remove(p.id); k.add({ id: `cpu-${k.team}x${++fresh}`, bot: true }); }));
    if (all().join(';') !== before) H.put({ who: all() });
    // Everybody reads the recipes first. The round starts as soon as every cook has tapped Got it. Nobody waits for a phone that's gone.
    if (!st.go && gone() < -3.2) {
      const cooks = kits.flatMap((k) => k.P.map((p) => p.id)).filter(human), ok = cooks.filter((p) => ready[p] || !H.awake(p)); if (cooks.length && ok.length === cooks.length) { const secs = (now - st.t0) / 1000 + 3.2; H.put({ ok, go: 1, lead: secs, limit: (secs + G.simmer.seconds) * 1000 }); } else if (ok.join() !== Object.values(st.ok || {}).join()) H.put({ ok });
    }
    // A phone that went quiet: the computer cooks until it's back.
    kits.forEach((k) => k.P.forEach((p) => { if (!p.bot && p.id !== self) p.away = !H.awake(p.id) || (gone() > 6 && !heard[p.id]) || (link.up(p.id) && performance.now() - heard[p.id] > 5000) || link.gone(p.id); }));
  }
  function finish() {
    const st = H.st(), C = G.simmer; if (!kits) return void H.put({ phase: 'done', tips: [0, 0], win: -1, won: wins(), res: [], who: undefined, limit: 0, t0: H.now() });
    const tips = kits.map((k) => k.tips), win = tips[0] === tips[1] ? -1 : tips[0] > tips[1] ? 0 : 1, won = [...wins()], pts = {}; if (win >= 0) won[win]++;
    const res = kits.flatMap((k) => k.P.filter((p) => !cpu(p.id)).map((p) => ({ pid: p.id, team: k.team, c: p.n.chop, s: p.n.serve, f: p.n.fire, p: Math.min(C.most, Math.round(p.did * C.each / 5) * 5) + (k.team === win ? C.win : 0) }))).concat(H.joined().filter((p) => !whose(p) && st.teams[p] === win).map((p) => ({ pid: p, team: win, c: 0, s: 0, f: 0, p: C.win }))).sort((a, b) => b.p - a.p);
    res.forEach((r) => { if (r.p) pts[r.pid] = r.p; }); H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: `${MENUS[st.r.m].name} at ${KITCHENS[st.r.k].name}` }, win < 0 ? {} : { b: C.win, w: win, to: res.filter((r) => r.team === win).map((r) => r.pid) }));
    H.setMeta('simmer', Object.assign({}, book(), { won })); if (Math.max(...won) >= C.wins) H.setMeta('done', Object.assign({}, H.meta().done, Object.fromEntries(H.rounds().map((k) => [k, 1])))); // decided: the rounds that are left aren't needed
    H.put({ phase: 'done', tips, served: kits.map((k) => k.served), win, won, res, limit: 0, t0: H.now() }); if (H.seated) H.later(3000, () => [0, 1].forEach((k) => H.erase(`ans/rtx-${k}`)));
  }
  const leap = () => (Math.max(...wins()) >= G.simmer.wins ? 'b-simmer' : '');

  /* ---------- the phones ---------- */
  // self = the leader's own player page, right in front of this one. It needs no line.
  let self = ''; const pad = (pid, text) => {
    const c = readPad(text); if (!c) return; heard[pid] = performance.now(); const k = whose(pid), p = k && k.get(pid), old = presses[pid]; presses[pid] = c.n; if (!p) return; if (frozen()) { p.in = Object.assign({}, c, { on: false }); return; } // paused: only where the thumb is, for when it goes on
    if (c.on && gone() < -.5) ready[pid] = 1; p.in = c; if (old !== undefined && old !== c.n && gone() > 0) p.press = 1;
  }, link = answerPhones({ update: H.write, remove: H.erase }, pad);
  // Every phone gets its own kitchen (whoever is watching gets their team's), fifteen times a second. One without a straight line gets it through the database, four times a second.
  function tell(ms) {
    const phones = H.joined().filter((p) => !bot(p) && p !== self); if (ms - cast < 62 || !phones.length) return; cast = ms; const lazy = ms - slow > 240; if (lazy) slow = ms;
    kits.forEach((k) => {
      const mine = phones.filter((p) => (whose(p) || kits[(H.st().teams || {})[p]]) === k); if (!mine.length) return; const near = mine.filter((p) => link.up(p)), text = `${stampOf(at)}~${kits[1 - k.team].tips}~${pack(k.snap(), events[k.team].filter((e) => ms - e.at < 600))}`;
      near.forEach((p) => link.give(p, text, false)); if (lazy && near.length < mine.length) H.write(`ans/rtx-${k.team}`, pieces(text));
    });
  }

  /* ---------- both kitchens ---------- */
  const look = (pid) => ({ name: cpu(pid) ? '' : H.name(pid), head: H.cutOut(pid) });
  function open() {
    const st = H.st(), who = st.who || lineup(st.teams || {}), n = st.z || who.filter((w) => !w[1]).length, t = T(); at = `${st.at}`; ready = {}; owed = 0; last = 0; events = [[], []]; if (st.z !== n) H.put({ z: n });
    kits = [0, 1].map((team) => makeKitchen({ team, k: st.r.k, menu: st.r.m, seed: st.r.s, T: t, spot: n, cooks: who.filter((w) => w[1] === team).map(([id]) => ({ id, bot: cpu(id) || bot(id) })) }));
    if (H.seated) { window.SIMMER = front; [0, 1].forEach((k) => H.erase(`ans/rtx-${k}`)); } else { views = kits.map((k) => makeView({ canvas: $(`smc${k.team}`), M: k.M, team: k.team, look, calm: H.calm, dim: t.dim })); slips = kits.map((k) => tickets($(`smo${k.team}`), H.calm)); }
    const kept = H.kept(); if (kept) { kits.forEach((k, i) => k.load(kept[i])); was = { go: 1, end: G.simmer.seconds - gone() <= 20 ? 1 : 0 }; } // reloaded while it was paused
    if (/[?&]demo/.test(location.search)) window.__simmer = kits; // a rehearsal can be looked into by a test
  }
  const LOUD = { take: 'tap', put: 'tap', plate: 'clink', plop: 'plop', throw: 'whoosh', catch: 'pop', order: 'slip', serve: 'till', lost: 'nope', done: 'ding', warn: 'beep', fire: 'blaze', out: 'steam', trap: 'whoosh', steal: 'meow', shoo: 'meow', chop: 'chop', cut: 'pop', wash: 'splash', clean: 'clink', scrape: 'scrape', wave: 'swell', horn: 'honk', bump: 'bonk', smash: 'crash', slide: 'slide', bin: 'tap' };
  function run(dt, ms) {
    owed = Math.min(owed + dt, .1); const left = G.simmer.seconds - gone(); while (owed >= step) { owed -= step; if (left > 0) kits.forEach((k) => k.step(step, left)); }
    kits.forEach((k) => {
      const E = k.take(); E.forEach((e) => { e.no = ++no; e.at = ms; }); events[k.team] = events[k.team].filter((e) => ms - e.at < 600).concat(E); if (k.takeSent()) { const L = troubles.filter((w) => w !== 'dizzy' || H.st().lv === 'hard'), what = L[Math.floor(Math.random() * L.length)]; kits[1 - k.team].hurt(what); }
      if (!H.seated) E.forEach((e) => { views[k.team].react(e); if (LOUD[e.k]) H.sfx(LOUD[e.k]); if (e.k === 'trouble') { shout(TROUBLE[e.t][0] + '!', k.team, 1700); H.sfx('climb'); } });
    });
  }
  const shout = (t, k = -1, ms = 1100) => shoutIn(k < 0 ? $('sms') : $(`sms${k}`), t, k, ms, H.calm);
  function loop(ms) {
    raf = 0; const st = H.st(); if (!$('smf') || !kits || !st) { H.band(0); return; } const dt = last ? (ms - last) / 1000 : 0, g = gone(), cook = st.phase === 'cook'; last = ms;
    if (H.seated) { document.body.classList.toggle('brawl', cook); if (!cook) return; }
    raf = requestAnimationFrame(loop); if (cook && dt > 1) { H.put({ t0: st.t0 + dt * 1000 }); return; } // this tab was hidden: the round waits for it
    if (cook && g > 0) run(dt, ms); if (cook) tell(ms); if (H.seated) return;
    const now = []; kits.forEach((k, i) => { const c = $(`smc${i}`), n = now[k.team] = k.snap(); views[i].size(c.clientWidth, c.clientHeight, S.pad || [0, 0, 0, 0]); views[i].frame(n, Math.min(dt, .05)); slips[i].set(n.orders); });
    if (cook && ms - told > 90) { told = ms; kits.forEach((k) => k.P.forEach((p) => { if (!p.bot) link.tell(p.id, packMine(p, nextStep(k.S, now[k.team], now[k.team].P.find((q) => q.id === p.id)))); })); clock(g); }
  }
  // What the leader's own page needs (simmer-phone.js): the kitchens themselves, and this page's sound, which the button in the dock turns off.
  const front = { get kits() { return kits; }, get at() { return at; }, events: (k) => events[k], pad: (pid, text) => { self = pid; pad(pid, text); }, sfx: H.sfx, band: H.band, roll: H.roll, LOUD };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function clock(g) {
    const all = G.simmer.seconds, left = Math.max(0, Math.ceil(all - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('smx'); c.textContent = mmss(g < 0 ? all : left); c.classList.toggle('hurry', left <= 10 && g > 0);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); H.sfx('beep'); } was.n = n; } else if (!was.go) { was.go = 1; shout('Cook!', -1, 900); H.sfx('horn'); }
    $('smm').classList.toggle('off', g > -3.2); if (g < 0) waiting();
    H.band(g < 0 ? 0 : left <= 20 ? 2 : 1, 'simmer'); if (left <= 20 && g > 0 && !was.end) { was.end = 1; shout('Last 20 seconds!', -1, 1300); H.sfx('go'); } money(kits.map((k) => k.tips));
    if (T().trouble) [0, 1].forEach((k) => { const s = kits[k].streak % G.simmer.streak, e = $(`smy${k}`), h = Array.from({ length: G.simmer.streak }, (_, i) => `<i class="${i < s ? 'on' : ''}"></i>`).join(''); if (e._h !== h) { e._h = h; e.innerHTML = h; } });
    const L = kits.flatMap((k) => k.P).filter((p) => !p.bot), up = L.filter((p) => link.up(p.id)); $('sml').textContent = L.length && up.length < L.length ? `${up.length} of ${L.length} phones connected directly` : '';
  }
  // Who still has to tap Got it.
  function waiting() { const e = $('smwait'), ok = Object.values(H.st().ok || {}), L = kits.flatMap((k) => k.P.map((p) => p.id)).filter((p) => human(p) && !ok.includes(p)), h = L.length ? `<b>Read it, then tap Got it on your phone.</b> Waiting for ${L.length > 3 ? `${L.length} cooks` : L.map((p) => esc(H.name(p))).join(', ')}` : ''; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
  const money = (a) => a.forEach((v, k) => { const e = $(`smp${k}`), t = `₱${fmt(v)}`; if (e.textContent !== t) { e.textContent = t; if (!H.calm && v) e.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } });

  /* ---------- the screen ---------- */
  const pips = (k, won) => Array.from({ length: G.simmer.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join('');
  function build(el, s) {
    cancelAnimationFrame(raf); raf = 0; kits = views = slips = null; at = ''; was = {}; const st = H.st(), won = st.phase === 'done' ? st.won : wins();
    if (H.seated) { el.innerHTML = '<div id="smf"></div>'; return; } // the phones draw this one
    const side = (k) => `<div class="smk t${k}"><canvas id="smc${k}"></canvas><div class="smo" id="smo${k}"></div><div class="sms" id="sms${k}"></div></div>`, name = (k) => `<div class="smg t${k}"><b>${TEAMS[k].name}</b><span class="pips" id="smw${k}">${pips(k, won)}</span></div>`, cash = (k) => `<div class="smv t${k}"><strong id="smp${k}">₱0</strong><span id="smy${k}"></span></div>`;
    el.innerHTML = `<div class="smr"><div class="smf" id="smf">${side(0)}${side(1)}</div><div class="smh">${name(0)}${cash(0)}<strong class="smx" id="smx"></strong>${cash(1)}${name(1)}</div>
      <div class="smm" id="smm"><div class="smtwo"><div><p>Round ${s.n}: ${MENUS[s.r.m].name}</p><h1>${KITCHENS[s.r.k].name}</h1></div><div class="smnews">${news(s.n, s.r) || `<p>${KITCHENS[s.r.k].tip}</p>`}</div></div><ul class="smrec">${recipes(s.r.m)}</ul><p class="smwait" id="smwait"></p></div><div class="sms" id="sms"></div><div class="sml" id="sml"></div><div class="smz" id="smz"></div></div>`;
  }
  function live() {
    const st = H.st(); let again = false; if (!$('smf') || H.watching) return;
    if (st.phase === 'cook' && at !== `${st.at}`) { if (gone() > 1.5 && H.mine() && !H.kept()) return void H.put({ t0: H.now(), at: H.now(), lead: 4, go: 1, limit: (4 + G.simmer.seconds) * 1000 }); open(); again = !!H.kept(); if (!again && !raf) raf = requestAnimationFrame(loop); } // reloaded in the middle: the round starts again
    if (!H.seated && !S.on) { S.on = 1; } if (!H.seated) { const u = innerWidth / 100, a = $('smo0'); S.pad = [a.offsetTop + a.offsetHeight + u * .4, u * .7, u * 1.2, u * .7]; }
    if (again) { cancelAnimationFrame(raf); told = -1e3; const m = $('smm'); if (m) { m.style.transition = 'none'; m.classList.add('off'); } loop(performance.now()); } // one picture of how it stood, for the moment before it goes on
    if (st.phase === 'done' && !was.done && !H.seated) { was.done = 1; results(st); }
  }
  function results(st) {
    H.band(0); const C = G.simmer, old = H.now() - st.t0 > 4000 || !kits, a = st.tips || [0, 0], L = Object.values(st.res || {}), box = $('smz'), later = (ms, f) => (old || H.calm ? f() : H.later(ms, f)); $('smx').textContent = ''; $('smm').classList.add('off'); $('sml').textContent = '';
    const over = Math.max(...st.won) >= C.wins, best = (h, k, unit) => { const top = Math.max(0, ...L.map((r) => r[k])), B = top ? L.filter((r) => r[k] === top).slice(0, 2) : []; return B.length ? `<p><small>${h}</small><span>${B.map((r) => H.who(r.pid)).join(' ')}</span><b>${top}${unit}</b></p>` : ''; };
    money(a); if (!old) { shout('Time!', -1, 1300); H.sfx('horn'); }
    later(1500, () => {
      if (!$('smz')) return; [0, 1].forEach((k) => { $(`smw${k}`).innerHTML = pips(k, st.won); }); const head = st.win < 0 ? 'Dead even!' : over ? `${TEAMS[st.win].name} wins it all!` : `${TEAMS[st.win].name} takes it!`;
      box.innerHTML = `<div class="smq ${st.win < 0 ? '' : `t${st.win}`}"><h1>${head}</h1><p>₱${fmt(a[0])} to ₱${fmt(a[1])}. ${over ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${C.wins} rounds`}</p><div class="smb3">${best('Most served', 's', '')}${best('Most chopped', 'c', '')}${best('Fires put out', 'f', '')}${L.length ? `<p><small>Best score</small><span>${H.who(L[0].pid)}</span><b>+${fmt(L[0].p)}</b></p>` : ''}</div></div>`;
      if (!old) { H.sfx(over ? 'fanfare' : 'toot'); H.boom('.smq h1', over ? 160 : 90, 2.2); }
    });
  }
  const intro = () => `<div class="intro simmer"><div class="art">${STEAM}</div><div><h1>${esc(H.NAMES.simmer)}</h1><p class="lede">${esc(G.simmer.line)}</p><ul class="smi">${H.seated ? '' : '<li><b>Turn your phone sideways.</b> It’s your gamepad.</li>'}<li><b>Slide your thumb to walk.</b> Stop, and your cook stops. One button does the rest.</li><li><b>Read the order.</b> Chop it, cook it, plate it, send it out.</li>${T().trouble ? '<li><b>Four in a row</b> and the other kitchen gets trouble.</li>' : ''}<li><b>Watch the stove.</b> Food that waits too long catches fire.</li></ul></div></div>`;
  return { save: () => (kits && H.st().phase === 'cook' && gone() > 0 ? kits.map((k) => k.save()) : null), is: isQuick, all: QUICK, start, finish, ref, build, live, intro, leap, bot: () => null, read: (a) => link.read(a), racing: (st, now) => st.phase === 'cook' && now > st.t0 + st.limit - 10500 };
}
