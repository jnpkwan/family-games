// Snatch on the device that leads: the referee, the match, and who took the round. On a big screen the players' phones are gamepads (snatch-phone.js).
// Without one (H.seated) this page stays behind the leader's own player page. It runs the match and tells every phone (snatch-wire.js), and the phones draw it.
// host.js owns the room and the run of show. It passes in what this needs as H, the same way as for the other games.
import { frozen, requestAnimationFrame, cancelAnimationFrame, performance } from './pause.js';
import { QUICK, isQuick } from './quick-rules.js';
import { TEAMS, GOALS, AIM, RULE, short, mapOf, readPad, packMe, tally } from './snatch-rules.js';
import { makeSim } from './snatch-sim.js';
import { wildLine, wildSound } from './snatch-chaos.js';
import { makeView } from './snatch-view.js';
import { answerPhones } from './tide-link.js';
import { makeCast, stampOf } from './snatch-wire.js';
import { slots, DASHER } from './snatch-art.js';
import { makeBattleTry } from './battle-try.js';
import { crowd } from './snatch-people.js';

export function makeSnatch(H) {
  const { G, fmt, esc } = H, T = G.snatch, $ = (id) => document.getElementById(id);
  let sim = null, view = null, cast = null, at = '', raf = 0, last = 0, heard = {}, presses = {}, told = 0, was = {}, feed = [];
  const lead = (st) => (st.lead || T.leadSeconds) * 1000, gone = () => { const st = H.st(); return (H.now() - st.t0 - lead(st)) / 1000; };
  const long = () => { const st = H.st(); return (st.secs || T.seconds) + (st.ot ? T.extraSeconds : 0); }; // the practice match is a short one, and a tie gets a bit more

  /* ---------- the teams ---------- */
  // Everybody picks a side before the first round, and can change between rounds (sides.js). Whoever comes in later goes to the smaller side.
  const book = () => H.meta().snatch || {}, wins = () => book().won || [0, 0];
  function sides(fresh) { if (fresh) H.setMeta('snatch', { won: [0, 0] }); return H.teams(); }
  const bot = (p) => p.startsWith('bot-');
  // The computer fills up both sides, so two people can have a match too, with each other or against each other.
  function lineup(t) {
    const L = H.joined().filter((p) => t[p] === 0 || t[p] === 1).map((id) => ({ id, team: t[id], bot: bot(id) })), n = [0, 1].map((k) => L.filter((p) => p.team === k).length), want = Math.max(T.fewest, ...n);
    [0, 1].forEach((k) => { for (let i = n[k]; i < want; i++) L.push({ id: `cpu-${k}${i}`, team: k, bot: true }); }); return L.map((p) => [p.id, p.team]);
  }

  /* ---------- the referee ---------- */
  function start(s, base) {
    // The practice match, before the first round: everybody gets to run, dash and steal. Nobody wins it.
    if (s.try) { const teams = sides(), lead2 = T.leadSeconds + 4, secs = G.practice.seconds.snatch; return void H.put(Object.assign(base, { phase: 'run', r: { m: 'school', g: 'two' }, secs, tk: H.tk(), lead: lead2, teams, who: lineup(teams), crew: 0, limit: (lead2 + secs) * 1000 }), true); }
    if (s.r.tw) base.tw = s.r.tw; const seconds = s.n === 1 ? T.leadSeconds + 3 : T.leadSeconds, teams = sides(s.n === 1); H.put(H.announce(Object.assign(base, { phase: 'run', r: s.r, tk: H.tk(), lead: seconds, teams, who: lineup(teams), crew: 0, limit: (seconds + T.seconds) * 1000 })), true);
  }
  function ref(now) {
    const st = H.st(), over = st.limit && now > st.t0 + st.limit; if (st.phase === 'twist') { if (over) H.begin(); return; } if (st.phase === 'done') H.moveTeams(); if (st.phase !== 'run') return;
    if (sim && !st.secs && (sim.done() || (st.ot && sim.score[0] !== sim.score[1]))) return finish();
    if (over) { if (sim && !st.secs && !st.ot && sim.ahead() < 0) return void H.put({ ot: 1, limit: st.limit + T.extraSeconds * 1000 }); return finish(); } // a tie: one more flag decides it
    if (st.secs && Try.needless(st)) return H.onward();
    if (!sim) return; const L = H.joined(), was_ = sim.P.length && ids(); // somebody came in or left
    if (L.some((p) => st.teams[p] === undefined)) { const t = sides(); return void H.put({ teams: Object.assign({}, t, st.teams) }); } // nobody changes sides in the middle of a round
    L.forEach((p) => { if (!sim.get(p)) { const k = st.teams[p], c = sim.P.find((q) => q.team === k && q.id.startsWith('cpu-')); if (c) sim.remove(c.id); sim.add({ id: p, team: k, bot: bot(p) }); } });
    sim.P.filter((p) => !p.id.startsWith('cpu-') && !L.includes(p.id)).forEach((p) => { sim.remove(p.id); sim.add({ id: `cpu-${p.team}x${H.tk()}`, team: p.team, bot: true }); });
    if (ids() !== was_) { const who = sim.P.map((p) => [p.id, p.team]), crew = (st.crew || 0) + 1; H.put({ who, crew }); if (cast) cast.crew(who, crew); }
    // A phone that went quiet: the computer steers until it's back.
    sim.P.forEach((p) => { if (!p.bot && p.id !== self) p.away = (!H.awake(p.id) && !link.alive(p.id)) || (gone() > 6 && !heard[p.id]) || (link.up(p.id) && performance.now() - heard[p.id] > 5000) || link.gone(p.id); });
  }
  const ids = () => sim.P.map((p) => p.id).sort().join();
  function finish() {
    const st = H.st(); if (st.secs) return Try.finish(); if (!sim) return void H.put({ phase: 'done', score: [0, 0], win: -1, won: wins(), res: [], who: undefined, limit: 0, t0: H.now() });
    const score = [...sim.score], win = sim.ahead(), won = [...wins()], pts = {}; if (win >= 0) won[win]++;
    const res = sim.P.filter((p) => !p.id.startsWith('cpu-')).map((p) => { const n = Math.min(T.most, p.wins * T.flag + p.grabs * T.grab + p.tags * T.tag + p.saves * T.save); return { pid: p.id, team: p.team, w: p.wins, g: p.grabs, k: p.tags, s: p.saves, p: n + (p.team === win ? T.win : 0) }; }).sort((a, b) => b.p - a.p);
    res.forEach((r) => { if (r.p) pts[r.pid] = r.p; }); H.setPts(st.key, pts); H.finished(st.key, Object.assign({ t: mapOf(st.r.m).name }, win < 0 ? {} : { b: T.win, w: win, to: res.filter((r) => r.team === win).map((r) => r.pid) }));
    H.setMeta('snatch', Object.assign({}, book(), { won })); if (Math.max(...won) >= T.wins) H.setMeta('done', Object.assign({}, H.meta().done, Object.fromEntries(H.rounds().map((k) => [k, 1])))); // decided: the rounds that are left aren't needed
    if (cast) flush(H.now()); H.put({ phase: 'done', score, close: score[0] === score[1] && win >= 0 ? 1 : undefined, win, won, res, limit: 0, t0: H.now() }); if (cast) H.later(3000, () => H.erase('ans/rtc-all'));
  }
  const Try = makeBattleTry(H, bot, start); // the practice match: when it's over everybody says they're ready, or goes again
  const leap = () => (Math.max(...wins()) >= T.wins ? 'b-snatch' : '');

  /* ---------- the phones ---------- */
  // self = the leader's own player page, right in front of this one. It needs no line.
  let self = ''; const pad = (pid, text) => {
    const c = readPad(text); if (!c) return; heard[pid] = performance.now(); const p = sim && sim.get(pid); if (!p) { presses[pid] = c.n; return; }
    p.in = c; if (frozen()) { presses[pid] = c.n; return; } /* paused: only where the thumb is, for when it goes on */ if (presses[pid] !== undefined && presses[pid] !== c.n && gone() > 0) p.press = 1; presses[pid] = c.n;
  }, link = answerPhones({ update: H.write, remove: H.erase }, pad);
  const flush = (ms) => cast.tick(ms, sim.t, H.joined().filter((p) => !bot(p) && p !== self));
  // What a phone's button would do, with a big screen: tag somebody, throw the flag, or just dash.
  function tell() { sim.P.forEach((p) => { if (p.bot) return; const q = !(p.dead > 0) && !p.held && p.flag < 0 ? sim.prey(p) : null; link.tell(p.id, `${packMe(p, sim.deep(p) > 0)},${q && sim.can(p, q) ? 1 : 0}`); }); }

  /* ---------- the match ---------- */
  const look = (pid) => ({ name: pid.startsWith('cpu-') ? 'Computer' : H.name(pid) });
  function open() {
    const st = H.st(), who = st.who || lineup(st.teams || {}); at = `${st.at}`; feed = []; last = 0; if (view) view.stop(); view = null;
    sim = makeSim({ people: who.map(([id, team]) => ({ id, team, bot: id.startsWith('cpu-') || bot(id) })), map: st.r.m, goal: st.r.g, tw: st.tw, wild: st.r.w, T, skill: Object.assign({ speed: T.botSpeed, brave: T.botBrave }, (T.levels || {})[st.lv]) });
    const kept = H.kept(); if (kept) { sim.load(kept); was = { go: 1, ot: st.ot }; if ($('cfm')) { $('cfm').style.transition = 'none'; $('cfm').classList.add('off'); } } // reloaded while it was paused
    if (H.seated) { window.SNATCH = front; H.erase('ans/rtc-all'); cast = makeCast({ sim, who, stamp: stampOf(st.at), link, relay: (o) => H.write('ans/rtc-all', o) }); cast.crew(who, st.crew || 0); } else view = makeView({ canvas: $('cfc'), sim, look, calm: H.calm, thud: (k) => H.sfx(k === 'foot' ? 'stomp' : 'hit') }); if (/[?&]peek/.test(location.search)) window.__snatch = sim; // a test can look into the match
  }
  let lastHit = 0; function react(e) {
    if (H.seated) return; view.react(e); const now = performance.now(), P = (id) => (!id || id.startsWith('cpu-') ? 'The computer' : esc(short(H.name(id)))), who = (id, k) => `<b class="t${k}">${P(id)}</b>`;
    if (e.k === 'tag') { if (now - lastHit > 90) { lastHit = now; H.sfx(e.by ? 'bonk' : 'splat'); } if (!e.by && !e.id.startsWith('cpu-')) say(`${who(e.id, 1 - e.team)} ${{ jeep: 'got run over', trap: 'fell in', lion: 'met the lion', lava: 'fell in the lava', gap: 'fell off the cloud', falls: 'went over the waterfall', hole: 'got sucked in' }[e.how] || 'is out'}`); }
    else if (e.k === 'grab') { H.sfx('climb'); say(`${who(e.id, e.team)} took ${TEAMS[1 - e.team].name}’s flag!`); } else if (e.k === 'win') { H.sfx('cheer'); say(`${who(e.id, e.team)} ${sim.chaos.on('gold', sim.t) ? 'brings it home. That counts twice!' : 'brings it home!'}`); score(e.team); }
    else if (e.k === 'save') { H.sfx('closed'); if (e.team >= 0) say(`<b class="t${e.team}">${TEAMS[e.team].name}</b> saved their flag`); } else if (e.k === 'throw') H.sfx('undo'); else if (e.k === 'catch') H.sfx('pop'); else if (e.k === 'bump' || e.k === 'clash') { if (now - lastHit > 120) { lastHit = now; H.sfx('hit'); } } else if (e.k === 'free') H.sfx('ding'); else if (e.k === 'jump' || e.k === 'boing') { if (now - lastHit > 120) { lastHit = now; H.sfx('boing'); } } else if (e.k === 'cue') { H.sfx('surge'); say(`<b>${e.say}</b>`); }
  }
  function say(h) { feed.push({ h, t: performance.now() }); feed = feed.slice(-2); } // two next to each other, between the score and the field
  function shout(t, k = -1, ms = 1100) { const b = $('cfs'); if (!b) return; b.innerHTML = `<b class="${k < 0 ? '' : `t${k}`}">${t}</b>`; const e = b.firstChild; e.animate(H.calm ? [{ opacity: 1 }, { opacity: 1, offset: .9 }, { opacity: 0 }] : [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1, offset: .26 }, { transform: 'scale(1.03)', opacity: 1, offset: .84 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { if (e.isConnected) e.remove(); }; }
  // As far as the time since the last picture, in steps no longer than a fiftieth of a second.
  function advance(dt) { const all = Math.min(dt, .1), n = Math.ceil(all / .02); for (let i = 0; i < n; i++) sim.step(all / n); }
  const playing = (g) => g > 0 && g < long() && !(H.st().secs ? 0 : sim.done());
  function loop(ms) {
    raf = 0; const box = $('cff'), st = H.st(); if (!box || !sim || !st) { H.band(0); return; } if (H.seated) return behind(ms); raf = requestAnimationFrame(loop); const dt = last ? (ms - last) / 1000 : 0; last = ms; const g = gone(), run = st.phase === 'run';
    // This tab was hidden: the round waits for it.
    if (run && dt > 1) { H.put({ t0: st.t0 + dt * 1000 }); return; }
    view.size(innerWidth, innerHeight, [$('cfk').offsetTop + $('cfk').offsetHeight * .25, 0, document.body.classList.contains('idle') || H.watching ? innerHeight * .015 : 64, 0]); // while the dock is there, the field makes room for it
    if (run && playing(g)) { advance(dt); sim.take().forEach(react); }
    if (run && ms - told > 90) { told = ms; tell(); clock(g); }
    view.frame(Math.min(dt, .05), run && g < 0);
  }
  // The match without a picture: this page is behind the leader's own.
  let news = []; function behind(ms) {
    const st = H.st(), dt = last ? (ms - last) / 1000 : 0, g = gone(); last = ms; document.body.classList.toggle('brawl', st.phase === 'run'); if (st.phase !== 'run') return; raf = requestAnimationFrame(loop); if (dt > 1) { H.put({ t0: st.t0 + dt * 1000 }); return; }
    if (playing(g)) { advance(dt); const E = sim.take(); cast.news(E); news.push(...E); if (news.length > 200) news = []; } flush(ms);
  }
  // What the leader's own page needs (snatch-phone.js): the match itself, and this page's sound, which the button in the dock turns off.
  const front = { get sim() { return sim; }, get at() { return at; }, take: () => { const e = news; news = []; return e; }, pad: (pid, text) => { self = pid; pad(pid, text); }, sfx: H.sfx, band: H.band, roll: H.roll };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function clock(g) {
    const st = H.st(), left = Math.max(0, Math.ceil(long() - g)), n = g < 0 ? Math.ceil(-g) : 0, c = $('cfc1'), text = mmss(g < 0 ? long() : left); if (c.textContent !== text) c.textContent = text; c.classList.toggle('hurry', left <= 10 && g > 0 && !st.secs);
    if (g < 0) { if (n <= 3 && was.n !== n) { shout(n, -1, 900); H.sfx('beep'); } was.n = n; } else if (!was.go) { was.go = 1; shout('Go!', -1, 900); H.sfx('horn'); $('cfm').classList.add('off'); }
    if (st.ot && !was.ot) { was.ot = 1; shout('Next flag wins!', -1, 1600); H.sfx('go'); say('<b>It’s a tie. The next flag wins!</b>'); }
    H.band(g < 0 ? 0 : st.secs ? 1 : left <= 25 || st.ot || Math.max(...sim.score) >= T.first - 1 ? 2 : 1); if (g < 0 || !was.sc) { was.sc = 1; score(); }
    // The line above the field: a surprise that's coming or going on, what just happened, and otherwise what to do.
    const w = g > 0 ? sim.chaos.now(sim.t) : null, ev = $('cfev'), e = $('cfkf'), L = feed.filter((f) => performance.now() - f.t < 2800).slice(w ? -1 : -2), h = L.map((f) => `<p>${f.h}</p>`).join('') || (w ? '' : g > 0 ? `<p class="aim">${AIM}</p>` : ''), v = wildLine(w); if (!ev || !e) return;
    if (e._h !== h) { e._h = h; e.innerHTML = h; } if (ev._h !== v) { ev._h = v; ev.innerHTML = v; ev.hidden = !w; } if (w) { ev.style.setProperty('--l', w.left); ev.classList.toggle('soon', w.wait > 0); }
    $('cff').classList.toggle('wild', !!w && !w.wait); const k = w ? `${w.i}${w.wait > 0 ? 'a' : 'b'}` : ''; if (k !== was.wild) { was.wild = k; if (k) H.sfx(wildSound(w)); }
  }
  // The flags each team has brought home, next to its name. k = whose just came in.
  function score(k = -1) { [0, 1].forEach((t) => { const e = $(`cfs${t}`); if (e) e.innerHTML = slots(t, sim.score[t], T.first, k === t && !H.calm); }); }

  /* ---------- the screen ---------- */
  const pips = (k, won) => `<span class="pips">${Array.from({ length: T.wins }, (_, i) => `<i class="${i < won[k] ? 'on' : ''}"></i>`).join('')}</span>`;
  function build(el, s) {
    cancelAnimationFrame(raf); raf = 0; if (view) view.stop(); sim = view = cast = null; at = ''; news = []; was = {}; const st = H.st(), won = st.phase === 'done' ? st.won : wins(), goal = GOALS.two;
    if (H.seated) { el.innerHTML = '<div id="cff"></div>'; return; } // the phones draw this one
    const side = (k) => `<div class="cft t${k}"><div><b>${TEAMS[k].name}</b><span id="cfp${k}">${pips(k, won)}</span></div><span class="cfn" id="cfs${k}">${slots(k, st.phase === 'done' ? (st.score || [0, 0])[k] : 0, T.first)}</span></div>`;
    el.innerHTML = `<div class="cf${st.secs ? ' trial' : ''}"><div class="cff" id="cff"><canvas id="cfc"></canvas></div><div class="cfh" id="cfh">${side(0)}<strong id="cfc1"></strong>${side(1)}</div>
      <div class="cfm" id="cfm">${s.try ? `<p>Practice round</p><h1>Try it first</h1><p>Run into their flag, then bring it home.<br>Tap Dash to go fast and to tag.</p><p><b>${RULE}</b></p><p>Nothing counts yet.</p><button type="button" data-pass id="trygo">Skip practice</button>` : `<p>Round ${s.n}${H.badge()}</p><h1>${mapOf(s.r.m).name}</h1><p><b>${goal[0]}.</b> ${goal[1]}</p>${s.n === 1 ? `<p><b>${RULE}</b></p>` : ''}<p>${mapOf(s.r.m).say}</p>`}</div><div class="cfk" id="cfk"><p class="ev" id="cfev" hidden></p><span id="cfkf"></span></div><div class="cfs" id="cfs"></div><div class="cfo" id="cfo"></div></div>`;
  }
  function live() {
    const st = H.st(); if (!$('cff') || H.watching) return;
    if (st.phase === 'run' && at !== `${st.at}`) { if (gone() > 1.5 && H.mine() && !H.kept()) return void H.put({ t0: H.now(), at: H.now(), lead: 4, ot: undefined, limit: (4 + (st.secs || T.seconds)) * 1000 }); open(); if (H.kept()) { cancelAnimationFrame(raf); told = -1e3; loop(performance.now()); /* one picture of how it stood, for the moment before it goes on */ } else if (!raf) raf = requestAnimationFrame(loop); } // reloaded in the middle: the round starts again
    if (st.phase === 'over' && !was.over && !H.seated) { was.over = 1; Try.card($('cfm')); $('cfk').innerHTML = ''; $('cfc1').textContent = ''; }
    if (st.phase === 'done' && !was.done && !H.seated) { was.done = 1; results(st); }
  }
  function results(st) {
    H.band(0); const old = H.now() - st.t0 > 4000 || !sim, L = Object.values(st.res || {}), box = $('cfo'), later = (ms, f) => (old || H.calm ? f() : H.later(ms, f)); $('cfc1').textContent = ''; if (view) view.cheer(st.win); $('cff').classList.remove('wild'); $('cfm').classList.add('off'); $('cfk').innerHTML = '';
    const over = Math.max(...st.won) >= T.wins, best = (k) => { const top = Math.max(0, ...L.map((r) => r[k])); return top ? L.filter((r) => r[k] === top).slice(0, 2) : []; }, card = (h, k) => { const B = best(k); return B.length ? `<p><small>${h}</small><span>${B.map((r) => `<em>${H.who(r.pid)}</em>`).join('')}</span><b>${B[0][k]}</b></p>` : ''; };
    if (!old) { shout(Math.max(...st.score) >= T.first ? `${TEAMS[st.win].name} has all ${T.first}!` : 'Time!', Math.max(...st.score) >= T.first ? st.win : -1, 1700); H.sfx('horn'); }
    later(2100, () => {
      if (!$('cfo')) return; [0, 1].forEach((k) => { $(`cfp${k}`).innerHTML = pips(k, st.won); $(`cfs${k}`).innerHTML = slots(k, st.score[k], T.first); });
      box.innerHTML = `<div class="cfw ${st.win < 0 ? '' : `t${st.win}`}">${crowd(st)}<h1>${headline(st, over)}</h1><p>${tally(st)}. ${over ? `${Math.max(...st.won)} rounds to ${Math.min(...st.won)}` : `First to ${T.wins} rounds`}</p><div class="cfa">${card('Flags home', 'w')}${card('Most tags', 'k')}${card('Most saves', 's')}${L.length && L[0].p ? `<p><small>Best score</small><span><em>${H.who(L[0].pid)}</em></span><b>+${fmt(L[0].p)}</b></p>` : ''}</div></div>`;
      if (!old) { H.sfx(over ? 'fanfare' : 'toot'); if (st.win >= 0) H.boom('.cfw h1', over ? 160 : 90, 2.2); }
    });
  }
  const headline = (st, over) => (st.win < 0 ? 'Dead even!' : over ? `${TEAMS[st.win].name} wins the game!` : `${TEAMS[st.win].name} takes it!`);
  const intro = () => `<div class="intro snatch"><div class="art">${DASHER}</div><div><h1>${esc(H.NAMES.snatch)}</h1><p class="lede">${esc(T.line)}</p><ul class="cfq">${H.seated ? '' : '<li><b>Turn</b> your phone sideways. It’s your gamepad.</li>'}<li><b>Run</b> into their flag and it’s yours. Carry it home.</li><li><b>Dash</b> into somebody on your half to tag them. On their half, they can tag you.</li><li><b>Throw</b> the flag to a teammate when they’re closing in.</li><li><b>Hide</b> in the tall grass. Only your eyes show.</li></ul></div></div>`;
  return { save: () => (sim && H.st().phase === 'run' && gone() > 0 ? sim.save() : null), is: isQuick, all: QUICK, start, finish, again: Try.again, ref, build, live, intro, leap, bot: () => null, read: (a) => link.read(a), racing: (st, now) => st.phase === 'run' && !st.secs && now > st.t0 + st.limit - 10500 };
}
