// Projector screen. The host is the referee: it moves the game along, judges the answers and writes the scores.
import { qr, qrOf, typeIt, share } from './invite.js';
import { setTimeout as gameTimeout, clearTimeout as clearGame, requestAnimationFrame as gameFrame, follow, frozen, paused, leaderAway, stop, goOn, carryOn, onPause, makeCover } from './pause.js';
import { sending, sendingTo } from './send.js';
import { net, rehearsal, roomCode, useRoom, watching } from './net.js';
import { VERSION, start as basics } from './fresh.js';
import { swapped } from '../basics/newest.js';
import { fadeFrom, nextScreen, homeward, onward } from './soft.js';
import { makeBonus } from './bonus.js';
import { makeShake, shakeSays } from './shake.js';
import * as Hunch from './hunch.js';
import { sign, makeCaller } from './turn-sign.js';
import { makeArena, makeFx, countUp, slam, coins, calm } from './motion.js';
import { sfx } from './sound.js';
import { openRoom, stayOpen, closeRoom } from './room.js';
import { makeWinner } from './winner.js';
import { G, xText, boardOf, tossWorth, NAMES, SIDES, gameAt, WEDGES, VOWELS, costOf, FINALE, crew, CROSS, buildSteps, readDeck, starters, boardFor, esc, fmt, hide, solves, match, norm, ranking, themeOf, lookOf, wedgeTag, gemPays, twistOf, wheelSVG, SETTLE, POP, keepAwake, watchConnection, isQuick, DIRECT, isDirect, drawQuick, ART, PLAYED, isRound, isGuest, DOODLES, mask, nightOf, liveGame, teamPlaces, teamsPlayed, ladder, nth, medal, payOf } from './common.js';
import { keeps, note, whoSaw } from './seen.js';
import { makeDraw, drawDoodle, moreWords, drawRuse, drawDiffer, drawToss, remember, shown, tonight, newLeft, leftNote, withBank, withPacks } from './draw.js';
import { PACKS, NUMBERS, GAMES_WITH, packName, packsOf, cluesOf, cluesIn, columnsOf } from './packs.js';
import { av, tag, watchFaces, dropFace, initial, cutOut, bobs, dress } from './faces.js';
import { makeQuick } from './quick.js';
import { makeDoodle } from './doodle.js';
import { introLine, plural, nextCrew, countTurn } from './doodle-rules.js';
import { makeBingo } from './bingo.js';
import { makeFast } from './feud-fast.js';
import { makeAccept, addMiss, refused, leftOver, over as shut, short as clip } from './accept.js';
import { hear as keepWord } from './heard.js';
import { drawCrowd, hooray, lineUp, rival, SET, TINT } from './feud-stage.js';
import { questionOf, allAnswer, landing, savedUp, payback, messIn, fling, rollName } from './feud-chaos.js';
import { flower, drift, PETALS } from './quint-flowers.js';
import { makeRuse } from './ruse.js';
import { guide } from './ruse-how.js';
import { makeDiffer } from './differ.js';
import { makeSeek } from './seek.js';
import { makeTide } from './tide.js';
import { makeSimmer } from './simmer.js';
import { makeSnatch } from './snatch.js';
import { makeMovers } from './movers.js';
import { makeHeist } from './heist.js';
import { makeToss } from './toss.js';
import { makeShove } from './shove.js';
import { makeGuest } from './guest.js';
import { GUESTS } from './guests.js';
import { GUEST_SHAPES } from './guest-pics.js';
import { makeAuto } from './auto.js';
import { tries, tryKey, isTry, pictureFor } from './practice.js';
import { bank, takeOut, restore, merge, roster, slim, fit as trim, pastGame } from './ledger.js';
import { makeDesk, quietOnes, phoneCard } from './desk-view.js';
import { makeEar, makeSeats } from './desk-wire.js';
import { makeAsk } from './ask.js';
import { hasWorld, landing as onWorld } from './opening.js';
import { seat, way, chooseSeat, askAgain, pickPack, pickLevel, toBig, standUp, sit, turnSeat, flip, drawn } from './seat.js';

const $ = (id) => document.getElementById(id), W = G.wheel, F = G.feud;
if (!watching) { window.SOUND = sfx; window.TO_BIG = toBig; } // the host's own player page plays through this one (sound.js)
// Each game has its own card on the home page, and its own address: ?game=wheel or ?game=feud. Without one there's nothing to open, so go and pick. Gust was called Dusk once, and old links still work.
const HOME = `../${rehearsal ? '?demo' : ''}`, asked = ((g) => (g === 'dusk' ? 'gust' : g))(new URLSearchParams(location.search).get('game')), GAME = asked === 'feud' || isQuick(asked) ? asked : 'wheel', QK = isQuick(GAME), lost = !['wheel', 'feud'].includes(asked) && !QK;
if (lost) location.replace(HOME);
document.title = `${NAMES[GAME]} · Big Screen`; document.body.dataset.theme = $('deco').dataset.theme = lookOf(GAME); $('gate').querySelector('h1').textContent = NAMES[GAME];
// The usual rounds: the starter ones in decks.js (deck) and the big pool in bank.js. Packs come from packs.js. What was saved on the edit page isn't played for now (README).
const decks = Object.values(starters()).map(readDeck), deck = decks[0] || readDeck(null); let pool = deck, steps = buildSteps(deck, GAME), GAMES = [];
const at = (key) => steps.findIndex((s) => s.key === key);
function useDeck() {
  pool = withPacks(withBank(deck));
  ['puzzles', 'questions'].forEach((k) => { pool[k] = pool[k].concat(...decks.slice(1).map((x) => x[k])); }); // the other starter rounds aren't drawn any more, but a game that has them can be finished
  const D = meta.draw || {}, ids = { wheel: (D.wheel || {}).ids, feud: (D.feud || {}).ids, fast: (D.feud || {}).fast }; if (QK) ids[GAME] = (D[GAME] || {}).rounds;
  steps = buildSteps(pool, GAME, ids);
  GAMES = ['wheel', 'feud'].map((id) => ({ id, rounds: buildSteps(pool, '', ids).filter((s) => s.type === id) }));
  if (QK) GAMES.push({ id: GAME, rounds: steps.filter((s) => s.type === GAME && !s.try) });
  $('jump').innerHTML = steps.map((s, i) => `<option value="${esc(s.key)}">${i + 1}. ${esc(where(s))}</option>`).join(''); built = '';
}
let wanted = []; // the maps somebody picked for Tide, while its rounds are drawn
// Every game gets its own draw: which rounds, in what order, and which one has a twist. It's kept with the room, so a reloaded page carries on with the same one.
// keep = rounds that stay as they are, in their own places (not in Carat and Chorus: those only ever get a whole new draw).
function deal(keep) {
  const d = Object.assign({}, meta.done); if (!keep) mine().rounds.forEach((r) => { delete d[r.key]; });
  const now = GAME === 'toss' ? drawToss(deck, packed()) : GAME === 'doodle' ? drawDoodle(joined().length, seat.level || undefined, keep && keep.length, packed()) : GAME === 'ruse' ? drawRuse(joined().length) : GAME === 'differ' ? drawDiffer(joined().length, whoSaw('differ', ans, joined())) : QK ? drawQuick(GAME, G, keeps(GAME) ? whoSaw(GAME, ans, joined()) : undefined, wanted, seat.level) : makeDraw(deck, GAME, packed(), undefined, GAME === 'wheel' && crowded() ? ['one'] : []); if (keep) now.rounds = now.rounds.map((r, i) => keep[i] || r);
  meta = Object.assign({}, meta, { done: d, draw: Object.assign({}, meta.draw, { [GAME]: Object.assign({}, seat.level ? { lv: seat.level } : {}, packed() ? { pk: packed() } : {}, now) }) }); net.set('meta', meta); useDeck(); tellPhones();
}
// The pack this game plays (packs.js), or a few of them, '' for the usual rounds. Without an answer to the question it stays as it was.
const packed = () => { const p = seat.pack === undefined ? ((meta.draw || {})[GAME] || {}).pk || '' : seat.pack; return GAMES_WITH.includes(GAME) ? packsOf(p).join('-') : ''; };
const packTag = () => { const n = packName(((meta.draw || {})[GAME] || {}).pk); return n ? ` · ${esc(n)}` : ''; };
// Somebody came back to a game that's half played and picked another level or pack: the rounds still to come are drawn again for it.
// Another pack is another game: what was played keeps its points (ledger.js), and all the rounds are new ones. Nobody who picks Songs gets the rest of Church first.
function relevel() {
  const d = (meta.draw || {})[GAME], lv = seat.level, pack = (d.pk || '') !== packed(), stays = (r) => played(r.key) || (st && st.key === r.key);
  if (pack) {
    if (st && st.game === GAME && (isTry(st.key) || mine().rounds.some((r) => r.key === st.key))) { drop(); put(Object.assign(blank(), st.run ? { run: st.run } : {}), true); }
    if (progress(mine())) { setMeta('win', winNow()); book(bank({ points, meta }, GAME)); } return deal();
  }
  if (QK) { if (!Array.isArray(d.rounds) || !(lv && (d.lv || 'medium') !== lv)) return; deal(mine().rounds.map((r) => (stays(r) ? r.r : null))); }
}
const levelName = (lv) => { const l = ((G[GAME] || {}).levels || {})[lv]; return l ? ` · ${esc(l.name)}` : ''; };
const dealt = () => !!(meta.draw || {})[GAME] && mine().rounds.length > 0;
const TAB = Math.random().toString(36).slice(2, 9); // only one open projector screen referees: the last one opened or clicked
let st = null, players = {}, points = {}, ans = {}, meta = {}, here = {}, user = null, bots = false;
const arrived = new Set(), ready = () => arrived.size >= 6;
const fx = makeFx($('fx'), GAME === 'bingo' && PETALS, GAME === 'bingo' && 'h1,h2,.lede,.eyebrow,.wsay p,.bouq .wd,.bouq .fl b,.wall figcaption,.qwas,.qrow,#twist p,.talk,.cq p,.cq small,.ca'), arena = makeArena((x, y) => { fx.burst(x, y); sfx.play('pop'); });
let waits = []; const later = (ms, f) => waits.push(gameTimeout(f, ms));
let raf = 0; const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };

const cur = () => steps.find((s) => st && s.key === st.key) || steps[0];
const joined = () => Object.entries(players).filter(([, p]) => p && p.name).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)).map(([pid]) => pid);
// Phones say "still here" every few seconds, so nobody waits for a locked phone or someone who went home.
const awake = (pid) => pid.startsWith('bot-') || net.real() - ((here[pid] || {}).t || 0) < 30000;
const dark = (pid) => !pid.startsWith('bot-') && net.real() - ((here[pid] || {}).t || 0) > 18000; // two of its signs of life are missing
const around = (L = joined()) => { const up = L.filter(awake); return up.length ? up : L; };
const caller = makeCaller(calm); // the big sign at the start of somebody's turn (turn-sign.js)
const tint = (i) => getComputedStyle(document.body).getPropertyValue(`--t${i}`).trim(); // a team's color, for its shirts
const who = (pid) => (players[pid] ? `${av(players[pid])} ${esc(players[pid].name)}` : 'Someone');
const nameOf = (pid) => esc((players[pid] || {}).name || 'Someone');
const boom = (sel, n = 40, power = 1.5) => { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(); fx.burst(r.left + r.width / 2, r.top + r.height / 2, n, power); };

/* ---------- state ---------- */
// A new screen ends a pause, and the game's clock carries on from there (pause.js).
let undrawn = false; // a new round or half was announced, and its screen isn't there yet
function put(patch, fresh) { if (watching) return Promise.resolve(); if (fresh || patch.at !== undefined) undrawn = true; if (!fresh && frozen() && patch.phase && patch.phase !== st.phase) patch = Object.assign({ ps: carryOn() }, patch); st = Object.assign(fresh ? { ps: carryOn() } : Object.assign({}, st), patch, { ref: TAB, v: VERSION }); Object.keys(st).forEach((k) => st[k] === undefined && delete st[k]); follow(st.ps); schedule(); return net.set('state', st); }
const setMeta = (k, v) => { if (watching) return; meta = Object.assign({}, meta, { [k]: v }); net.set('meta', meta); };
const setPts = (k, v) => { if (watching) return; points = Object.assign({}, points, { [k]: v }); const x = slim({ points, meta }, GAME); if (x.points !== points) return book(x); net.set('points', points); };
const played = (k) => !!(meta.done || {})[k];
// A round is over. note = what it was and who got its bonus, for the players who tap their score (scores.js). Notes on rounds that were cleared go.
const finished = (k, note) => {
  if (SIDES[GAME]) note = Object.assign({ s: [side(0).join(), side(1).join()] }, note);
  const done = Object.assign({}, meta.done, { [k]: 1 }), log = Object.assign({}, meta.log, { [k]: note }); Object.keys(log).forEach((x) => { if (!done[x]) delete log[x]; });
  if (watching) return; meta = Object.assign({}, meta, { done, log }); meta.win = winNow();
  meta = trim(meta, GAME);
  net.set('meta', meta);
  // Whoever was here all this time and hasn't scored yet has played too, so the leaderboard has something for them (night.js).
  const seen = new Set(Object.keys(points).filter((x) => points[x] && gameAt(x) === GAME).flatMap((x) => Object.keys(points[x]))), more = joined().filter((p) => awake(p) && !seen.has(p));
  if (more.length) setPts(k, Object.assign({}, points[k], Object.fromEntries(more.map((p) => [p, 0]))));
};
// Who's ahead in a game of two teams, and who is on them (whoever changed sides counts for the team they played most for, night.js). It's kept, because the next game mixes the teams again.
function winNow() {
  const W = Object.assign({}, meta.win), log = meta.log || {}, L = mine().rounds.filter((r) => played(r.key) && log[r.key]); if (GAME !== 'feud' && !SIDES[GAME]) return W;
  delete W[GAME]; if (L.length) W[GAME] = { p: teamPlaces(L.filter((r) => !r.fast).map((r) => ({ w: log[r.key].w, b: SIDES[GAME] ? 1 : log[r.key].b || 0 })), log['f-fast'] && played('f-fast') && GAME === 'feud' ? log['f-fast'] : null), s: SIDES[GAME] ? teamsPlayed(L.map((r) => log[r.key]), [side(0), side(1)]) : [side(0).join(), side(1).join()] };
  return W;
}
const night = (live = liveGame(st)) => nightOf({ players, points, win: meta.win, live, N: G.night }), underway = () => { const n = progress(mine()); return n > 0 && n < mine().rounds.length; };
const newRun = () => 'r' + Date.now().toString(36);
const tk = () => Math.random().toString(36).slice(2, 9); // every question to a phone has its own ticket, so a late answer can't land on the next one

function open(key) {
  if (!ready()) return;
  const s = steps[at(key)]; if (!s || (['feud', 'doodle', 'ruse'].includes(s.type) && tooFew())) return;
  if (s.try || (st && isTry(st.key))) hadTry();
  const now = net.now(), base = { key, game: GAME, run: (st && st.run) || newRun(), phase: 'show', t0: now, at: now, limit: 0 };
  if (seat.level) base.lv = seat.level; if (packed()) base.pk = packed();
  if (isRound(key) && !isRound((steps[at(key) + 1] || {}).key)) base.fin = 1; // the last round: nobody has to wait for another one (guide.js)
  if (key === 'now' && underway()) base.going = 1;
  undo = null; picking = 0; askT = 0; Accept.close(); if (!isRound(key)) tellPhones(); // some packs may have few new ones left by now. Not during a round: the phones draw themselves again for it
  if (Q.is(s.type)) { net.remove(`ans/${s.key}`); ans = Object.assign({}, ans, { [s.key]: null }); setPts(s.key, null); setMeta('done', Object.assign({}, meta.done, { [s.key]: null })); return Q.start(s, base); }
  if (s.bonus) {
    net.remove(`ans/${s.key}`); ans = Object.assign({}, ans, { [s.key]: null }); setPts(s.key, null); setMeta('done', Object.assign({}, meta.done, { [s.key]: null }));
    if (X.start(s, base)) return; setMeta('done', Object.assign({}, meta.done, { [s.key]: 1 })); return open('b-wheel'); // nobody has scored, so nobody has earned it
  }
  if (s.type === 'wheel' || s.type === 'feud') {
    const tw = s.fast ? '' : (((meta.draw || {})[GAME] || {}).tw || {})[(s.p || s.q).id]; if (twistOf(GAME, tw)) base.tw = tw; if (s.x > 1) base.x = s.x; if (s.fast) s.qs.forEach((q) => remember(GAME, q)); else remember(GAME, s.p || s.q, base.tw);
    net.remove(`ans/${s.key}`); ans = Object.assign({}, ans, { [s.key]: null }); setPts(s.key, null); setMeta('done', Object.assign({}, meta.done, { [s.key]: null }));
    if (s.fast) { fillTeams(); evenOut(); return Fast.start(s, base); }
    return s.type === 'wheel' ? startWheel(s, base) : startFeud(s, base);
  }
  if (s.type === 'try') { net.remove(`ans/${s.key}`); ans = Object.assign({}, ans, { [s.key]: null }); Object.assign(base, { phase: 'try', tk: tk(), r: pictureFor(GAME, mine().rounds, keeps(GAME) ? whoSaw(GAME, ans, joined()) : undefined) }); } // the practice round (practice.js)
  if (s.type === 'ending' && Q.wall) { if (!Q.wall.start(base)) open(steps[at(key) + 1].key); return; } // nobody drew anything, so there's nothing to hang
  if (s.type === 'teams') fillTeams();
  return put(base, true);
}
// A round with a twist shows it first, then starts for real. next = what it starts with.
const announce = (x) => (x.tw ? Object.assign(x, { next: { phase: x.phase, limit: x.limit }, phase: 'twist', limit: G.twistSeconds * 1000 }) : x);
const begin = () => put(Object.assign({}, st.next, { next: undefined, t0: net.now() }));
// The next thing on the list. A round that was finished already is passed by: opening it again would take its points away.
const after = () => { let i = at(cur().key) + 1; while (steps[i] && isRound(steps[i].key) && played(steps[i].key)) i++; return (steps[i] || {}).key; };
// Whoever has waited longest goes next. Someone who just joined hasn't had a turn, so they're up soon.
const hash = (t) => [...t].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619)) >>> 0, 2166136261);
const line = (L) => { const t = meta.turns || {}; return around(L).sort((a, b) => (t[a] || 0) - (t[b] || 0) || hash(st.run + a) - hash(st.run + b)); };
function takeTurn(L) {
  const pid = line(L)[0]; if (!pid) return null;
  const t = meta.turns || {}; setMeta('turns', Object.assign({}, t, { [pid]: Math.max(0, ...Object.values(t)) + 1 })); return pid;
}

// Several artists at once in Easel: the next k of them, out of L. The groups so far are in the log, and the one that's drawing right now isn't in there yet.
const crewNext = (k, L) => { const G_ = Object.entries(meta.log || {}).filter(([x, n]) => x.startsWith('d-') && n && n.all).sort((a, b) => a[0].slice(2) - b[0].slice(2)).map(([, n]) => Object.values(n.a || {})), past = st && st.all && st.crew && !(meta.log || {})[st.key] ? G_.concat([Object.values(st.crew)]) : G_, times = meta.draws || {}; return nextCrew({ up: around(L), k, times, past, seed: `${(st || {}).run || ''}${Object.values(times).reduce((a, b) => a + b, 0)}` }); };
function takeCrew(k, L = joined()) { if (!L.length) return []; const C = crewNext(k, L); setMeta('draws', countTurn(meta.draws || {}, C, around())); C.forEach((p) => takeTurn([p])); return C; }

/* ---------- the practice round (practice.js) ---------- */
// Once a night for every game, and again when somebody new is in the room. Somebody who plays alone gets it the first time they play that game on this device.
const HAD = `gameshow-tried${rehearsal ? '-demo' : ''}`, had = () => { try { return JSON.parse(localStorage.getItem(HAD) || '{}') || {}; } catch { return {}; } };
const myId = () => { try { return new URLSearchParams(location.search).get('me') || localStorage.getItem('gameshow-me'); } catch { return ''; } }; // whose phone this board is on
function hadTry() { setMeta('tried', Object.assign({}, meta.tried, { [GAME]: net.real() })); if (joined().length < 2) try { localStorage.setItem(HAD, JSON.stringify(Object.assign(had(), { [GAME]: 1 }))); } catch { /* private mode: it comes up again next time */ } }
// Somebody went back from the practice round, so it still has to come.
function untried() { const t = Object.assign({}, meta.tried), h = had(); delete t[GAME]; delete h[GAME]; setMeta('tried', t); try { localStorage.setItem(HAD, JSON.stringify(h)); } catch { /* private mode */ } }
const needTry = () => { const L = joined(), t = (meta.tried || {})[GAME]; return tries(GAME) && !!L.length && (L.length < 2 ? !t && !had()[GAME] : !t || L.some((p) => (players[p].at || 0) > t)); };
const triedIt = (p) => { const v = (ans[st.key] || {})[p]; return !!v && v.tk === st.tk; };
const said = (p, L) => triedIt(p) && L.includes(ans[st.key][p].text), isReady = (p) => said(p, ['ready', 'skip']) || (!triedIt(p) && String(st.rdy || '').split(',').includes(p)); // skip = they pressed it on their own phone. st.rdy = they were ready before somebody wanted another battle (Tide)
// It waits for everybody who's here: no clock, and round one never starts by itself while somebody is still practicing. A phone that went to sleep doesn't hold up the room, and the host can always press Start.
// st.wf = who we're waiting for, for the phones. st.goAt = when we start, once everybody's ready.
const learners = () => around().filter((p) => !p.startsWith('bot-')), unready = () => learners().filter((p) => !isReady(p));
function refTry() {
  const L = learners(), W = unready(), all = L.length > 0 && !W.length, now = net.now(), wf = W.join() || undefined;
  if (Q.again && Q.is(cur().type) && L.some((p) => said(p, ['again']))) return Q.again(cur(), L.filter(isReady).join());
  if (all && (!st.goAt || now > st.goAt + 8000)) return put({ wf, goAt: now + (L.length < 2 || L.every((p) => said(p, ['skip'])) ? 1200 : 5000) });
  if ((!all && st.goAt) || wf !== st.wf) return put({ wf, goAt: undefined });
  if (all && now >= st.goAt) { if (deskOpen()) return put({ goAt: now + 3000 }); leapt = performance.now(); onNext(); }
}
// Start, for everybody. As long as nobody has had a go it's called what it is.
const startWord = () => (st.phase === 'over' || joined().some((p) => triedIt(p) || isReady(p)) ? 'Start' : 'Skip practice');
// Skipping it for the whole room: on the practice itself that's Next, and on the page before it there's a button that goes straight past it.
const beforeTry = () => { const s = cur(); return ['intro', 'teams'].includes(s.type) && !Q.pages && joined().length > 0 && !toAsk() && isTry(upNext()); };
function passTry() { const k = upNext(); hadTry(); open((steps[at(k) + 1] || {}).key); }
const SKIP = '<button type="button" data-pass id="trygo">Skip practice</button>';
// What to do, and who has had a go.
function buildTry(el) {
  const art = ART[GAME] || (lookOf(GAME) === 'wheel' ? `<div class="wheel slow">${wheelSVG()}</div>` : `<div class="says">${[0, 1].map((t) => `<div class="t${t}">${crew(t)}</div>`).join('')}</div>`);
  el.innerHTML = `<div class="intro ${GAME} trying"><div class="art">${art}</div><div><p class="eyebrow">Practice round</p><h1>Try it first</h1><p class="lede">${esc(G.practice.say[GAME === 'bingo' && packed() ? 'bingoPack' : GAME])}<br><b>Nothing counts yet.</b></p><div class="tryers" id="tryers"></div><p class="trysay" id="trysay"></p><div class="row">${SKIP}</div></div></div>`; sfx.play('start');
}
// However many people play, the page ends above the buttons: the words shrink until they fit.
function fitTry() {
  const box = document.querySelector('.intro.trying'), stage = $('stage'); if (!box) return; const e = innerWidth > innerHeight ? box.lastElementChild : box;
  const key = [innerWidth, innerHeight, (($('tryers') || {})._h || '').length, document.fonts ? document.fonts.status : ''].join(); if (box._fit === key) return; box._fit = key;
  [box, box.lastElementChild].forEach((x) => x.style.removeProperty('--u'));
  const c = getComputedStyle(stage), room = stage.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom), h1 = box.querySelector('h1'), size = () => parseFloat(getComputedStyle(h1).fontSize), full = size();
  e.style.setProperty('--u', '10px'); const u = full / size() * 10; e.style.removeProperty('--u'); // how big one --u is on this screen
  const tall = () => { const L = [...e.children]; return Math.max(...L.map((x) => x.offsetTop + x.offsetHeight)) - Math.min(...L.map((x) => x.offsetTop)); };
  for (let k = 1; k > .5 && tall() > room; k -= .04) e.style.setProperty('--u', `${u * k}px`);
}
function liveTry() {
  const g = $('trygo'), t = $('trysay'), R = learners(), n = R.length - unready().length, w = startWord(), y = !n || !R.length ? 'Take your time. We start when everybody’s ready.' : n < R.length ? `${n} of ${R.length} ready` : 'Everybody’s ready!';
  if (g && g.textContent !== w) g.textContent = w; if (t && t.textContent !== y) t.textContent = y;
  const e = $('tryers'), L = joined(); if (!e) return; const h = L.map((p) => `<span class="${isReady(p) ? 'did' : ''}" data-p="${esc(p)}"><i>${av(players[p])}</i><b>${nameOf(p)}</b></span>`).join(''); if (e._h === h) return;
  const was = new Set([...e.querySelectorAll('.did')].map((x) => x.dataset.p)), first = e._h === undefined; e._h = h; e.innerHTML = h; e.classList.toggle('many', L.length > 8); if (!first && L.some((p) => isReady(p) && !was.has(p))) sfx.play('pop');
}

/* ---------- the wheel game ---------- */
// A round keeps the words it started with, even if someone edits the party halfway through.
const puzzle = () => (meta.now || {}).p || cur().p;
const quick = (s) => (st.tw === 'rush' ? W.quickSeconds : s) * 1000;
const left = (mask) => (mask.match(/_/g) || []).length;
function startWheel(s, base) {
  st = Object.assign({}, st, { tw: undefined, x: undefined, sh: undefined, shn: undefined, msh: undefined }, base); const p = s.p, cons = [...new Set(p.text.toUpperCase().replace(/[^A-Z]|[AEIOU]/g, ''))]; setMeta('now', base.tw === 'hot' && cons.length ? { p, hot: cons[Math.floor(Math.random() * cons.length)] } : { p });
  // A Toss-up has no wheel and no turns: the board fills up by itself until somebody types the answer.
  if (base.tw === 'toss') { const mask = hide(p.text, ''); return put(announce(Object.assign(base, { phase: 'toss', hint: p.hint, mask, used: '', no: 1, sp: 1, tk: tk(), wedge: -1, rot: (st && st.rot) || 0, tries: {}, limit: Math.max(900, Math.min(2200, W.tossSeconds * 1000 / left(mask))) })), true); }
  // The board can start with a few letters showing (freeLetters in content.js), but never so many that it gives the answer away.
  const all = [...new Set(p.text.toUpperCase().replace(/[^A-Z]/g, ''))].sort(() => Math.random() - .5), free = all.slice(0, Math.min(W.freeLetters, Math.floor(all.length / 3))).join('');
  put(announce(Object.assign(base, { phase: 'spin', hint: base.tw === 'hint' ? 'A wrong guess reveals it' : p.hint, mask: hide(p.text, free), used: free, sh: (G.twists && s.sh) || undefined, no: 1, sp: 1, turn: takeTurn(), tk: tk(), wedge: -1, rot: (st && st.rot) || 0, tries: {}, limit: quick(W.spinSeconds) })), true);
}
const crowded = () => joined().length > W.crowd; // then everybody gets one spin per turn, or it takes too long until it's your turn again
const spins = () => (st.tw === 'one' || crowded() ? 1 : W.spinsPerTurn);
let tossed = 0; // in a Toss-up: when the first right answer came in
function nextTurn(same) {
  const again = same && st.sp < spins() && players[st.turn]; if (!again && Shake.strike()) return;
  put({ phase: 'spin', sp: again ? st.sp + 1 : 1, no: again ? st.no : st.no + 1, turn: again ? st.turn : takeTurn(), free: onlyVowels() || undefined, tk: tk(), t0: net.now(), limit: quick(W.spinSeconds), msg: null });
}
function spin() {
  const w = Math.floor(Math.random() * 12), at = ((st.rot || 0) % 360 + 360) % 360, to = (360 - w * 30) % 360;
  const rot = (st.rot || 0) + 360 * (4 + Math.floor(Math.random() * 2)) + ((to - at + 360) % 360) + (Math.random() * 20 - 10);
  put({ phase: 'turning', wedge: w, from: st.rot || 0, rot, t0: net.now(), limit: 3900 });
}
const pay = (pid, n) => { const k = cur().key, p = Object.assign({}, points[k]); p[pid] = (p[pid] || 0) + n; setPts(k, p); };
function landed() {
  const w = WEDGES[st.wedge], pid = st.turn;
  if (w.bonk || w.fake) {
    const had = (points[cur().key] || {})[pid] || 0;
    if (w.bonk && had) pay(pid, -had);
    return put({ phase: 'said', t0: net.now(), limit: 2500, go: 'pass', msg: { k: w.bonk ? 'bonk' : 'fake', pid, n: had } });
  }
  put({ phase: 'letter', free: onlyVowels() || undefined, tk: tk(), t0: net.now(), limit: quick(W.letterSeconds) });
}
const onlyVowels = () => ![...puzzle().text.toUpperCase()].some((c) => /[A-Z]/.test(c) && !VOWELS.includes(c) && !st.used.includes(c));
// A vowel is bought with what the player has earned in this puzzle.
const affords = (pid, l) => costOf(l, st) <= ((points[cur().key] || {})[pid] || 0);
function letter(l) {
  const text = puzzle().text.toUpperCase(), used = st.used + l, n = text.split(l).length - 1, w = WEDGES[st.wedge], cost = costOf(l, st), pid = st.turn;
  const each = VOWELS.includes(l) ? 0 : gemPays(w, st.tw, st.x) * (w.twice ? 2 : 1), mask = hide(text, used);
  const hot = st.tw === 'hot' && l === (meta.now || {}).hot ? W.hotPays * (st.x || 1) : 0;
  if (n * each + hot || cost) pay(pid, n * each + hot - cost);
  // Whoever guessed this letter gets a little too (hunch.js).
  const hu = n ? Hunch.right(st, ans[cur().key], l, players) : []; if (hu.length) { const k = cur().key, p = Object.assign({}, points[k]); hu.forEach((q) => { p[q] = (p[q] || 0) + Hunch.worth(st); }); setPts(k, p); }
  const extra = Object.assign(hot ? { hot } : {}, hu.length ? { hu } : {});
  if (!left(mask)) return solved(null, { used, msg: Object.assign({ k: 'last', pid, l, n, pay: n * each, cost }, extra) });
  put({ phase: 'said', used, mask, t0: net.now(), limit: (n ? 1700 + n * 260 : 1700) + (hot ? 1500 : hu.length ? 700 : 0), go: n ? 'again' : 'pass', msg: Object.assign({ k: n ? 'hit' : 'miss', pid, l, n, pay: n * each, cost }, extra) });
}
function solved(pid, extra) {
  const text = puzzle().text.toUpperCase(), hot = pid && st.tw === 'hot' && !st.used.includes((meta.now || {}).hot) ? W.hotPays * (st.x || 1) : 0,
    bonus = !pid ? 0 : st.tw === 'toss' ? tossWorth(st) : Math.max(W.solveLeast, left(st.mask) * W.solvePerLetter) * (st.tw === 'jackpot' ? 2 : 1) * (st.x || 1) + hot;
  if (pid) pay(pid, bonus);
  finished(cur().key, Object.assign({ t: puzzle().hint }, pid ? { b: bonus, to: [pid] } : {})); undo = null;
  put(Object.assign({ phase: 'done', was: st.mask, hint: [puzzle().hint, puzzle().ref].filter(Boolean).join(' · '), limit: 0, t0: net.now(), msg: Object.assign({ k: pid ? 'solved' : 'gone', pid, pay: bonus }, hot ? { hot } : {}) }, extra, { mask: text }));
}
function refWheel(now) {
  if (cur().bonus) return X.ref(now);
  const a = ans[cur().key] || {}, over = st.limit && now > st.t0 + st.limit, mine = a[st.turn] || {}, tries = st.tries || {};
  if (st.phase === 'done') return;
  if (st.phase === 'twist') { if (over) begin(); return; }
  // Anyone may solve at any moment. First one in is judged first.
  const news = Object.entries(a).filter(([pid, v]) => players[pid] && v && v.solve && v.solve.id !== (tries[pid] || {}).id && !((tries[pid] || {}).until > st.no)).sort((x, y) => x[1].solve.t - y[1].solve.t)[0];
  if (st.phase !== 'toss') tossed = 0;
  if (news) {
    const [pid, { solve }] = news;
    // A race: whoever typed it first wins, also when their phone is slower. So the board waits a moment for the others.
    if (solves(solve.text, puzzle().text)) { if (st.phase === 'toss') { tossed = tossed || now; if (now <= tossed + W.tossHold) return; } return solved(pid); }
    return put({ hint: puzzle().hint, tries: Object.assign({}, tries, { [pid]: { id: solve.id, until: st.no + W.lockTurns } }), oops: { id: solve.id, pid, text: String(solve.text).slice(0, 60) } });
  }
  if (st.phase === 'toss') { // the next letter, anywhere on the board
    if (!over) return; const at = [...st.mask].map((c, i) => (c === '_' ? i : -1)).filter((i) => i >= 0); if (at.length < 2) return solved(null);
    const i = at[Math.floor(Math.random() * at.length)]; return put({ mask: st.mask.slice(0, i) + puzzle().text.toUpperCase()[i] + st.mask.slice(i + 1), no: st.no + 1, t0: now });
  }
  if (st.phase === 'shake') { if (over) Shake.land(); return; }
  if (!st.turn || !players[st.turn]) { if (joined().length) nextTurn(); return; } // they left, maybe while their wheel was turning
  if (st.phase === 'spin' && (mine.spin === st.tk || over)) return spin();
  if (st.phase === 'turning' && over) return landed();
  if (st.phase === 'letter') {
    const l = mine.letter && mine.letter.tk === st.tk ? String(mine.letter.l) : '';
    if (/^[A-Z]$/.test(l) && !st.used.includes(l) && affords(st.turn, l)) return letter(l);
    if (now > st.t0 + st.limit + 700) return put({ phase: 'said', t0: now, limit: 2000, go: 'pass', msg: { k: 'slow', pid: st.turn } });
  }
  if (st.phase === 'said' && over) nextTurn(st.go === 'again');
}

// Who goes after the one whose turn it is. The phones read it (state.nx), so that player can get ready. '' = nobody, or this game doesn't take turns.
function nextUp() {
  if (cur().type === 'feud') { if (cur().fast) return ''; return st.phase === 'play' && st.tw !== 'all' ? line(side(st.team).filter((p) => p !== st.turn))[0] || '' : ''; }
  if (GAME === 'doodle' && cur().type === 'doodle') { // the next drawing, or in Pass the pencil the next artist
    if (st.phase === 'twist') return st.all ? Object.values(st.crew || {}).join() : st.turn || ''; // while the twist is announced: the ones about to draw
    const L4 = mine().rounds, k = Q.artists(); if (k > 1) return !st.turn || L4[L4.length - 1].key === st.key ? '' : crewNext(k, joined()).join(); // several at a time: their names, with commas
    if (!st.turn) return ''; if (st.crew && st.phase === 'draw') { const C = Object.values(st.crew); return C[((st.leg || 0) + 1) % C.length]; }
    const L = mine().rounds; return L[L.length - 1].key === st.key ? '' : line(joined().filter((p) => p !== st.turn))[0] || '';
  }
  if (cur().type !== 'wheel' || cur().bonus || !st.turn || ['done', 'twist'].includes(st.phase)) return '';
  return line(joined().filter((p) => p !== st.turn))[0] || '';
}

/* ---------- the answers game ---------- */
const teamOf = (pid) => (meta.teams || {})[pid];
// During a round of Chorus everybody wears their team's color, also in the turn sign and wherever only a head shows.
dress((pid) => (st && String(st.key).startsWith('f-') && !solo() && TINT[teamOf(pid)]) || '');
// A team can give itself another name on Meet the teams. It lasts as long as this room does; the party keeps its own.
const teamNames = () => [0, 1].map((t) => (meta.names || {})[`t${t}`] || deck.teams[t].name);
function rename(t, text) { const n = String(text).replace(/\s+/g, ' ').trim().slice(0, 22); if (!n || n === teamNames()[t] || n.toLowerCase() === teamNames()[1 - t].toLowerCase()) return false; setMeta('names', Object.assign({}, meta.names, { [`t${t}`]: n })); tellPhones(); schedule(); return true; }
const team = (t) => (SIDES[GAME] ? SIDES[GAME].team(t) : { name: esc(teamNames()[t]), crew: crew(t) });
const side = (t) => joined().filter((pid) => teamOf(pid) === t);
let picking = 0; // the host is saying what a refused answer means, so the round waits. What was left on the clock
let askT = 0; // the host's phone has the same open: the next round waits until then
let undo = null; // the moment before the last miss, in case the host accepts it after all
function fillTeams(shuffle) {
  const t = shuffle ? {} : Object.assign({}, meta.teams), n = [0, 1].map((k) => Object.keys(t).filter((p) => players[p] && t[p] === k).length); let changed = !!shuffle;
  const L = joined().filter((p) => t[p] !== 0 && t[p] !== 1); if (shuffle || L.length > 2) L.sort(() => Math.random() - .5);
  L.forEach((p) => { const pair = (SIDES[GAME] || {}).pair && n[0] + n[1] === 1, k = pair ? (n[0] ? 0 : 1) : n[0] <= n[1] ? 0 : 1; t[p] = k; n[k]++; changed = true; });
  if (changed) setMeta('teams', t);
}
// Players pick their own side while the teams are up (phone.js). First come, first served. In Chorus the last one on a side stays, because both teams need somebody.
const fullUp = (k, t = meta.teams || {}) => { const most = (SIDES[GAME] || {}).most; return !!most && joined().filter((p) => t[p] === k).length >= most; };
const cantMove = (p) => { const to = 1 - teamOf(p), no = fullUp(to); if (no) toast(`${team(to).name} is full. Move somebody out first.`); return no; };
function moveTeams() {
  const A = ans.teams || {}, L = joined().filter((p) => A[p] && A[p].tk === String(st.at)).sort((a, b) => A[a].t - A[b].t), t = Object.assign({}, meta.teams); let changed = false;
  L.forEach((p) => { const said = String(A[p].text || ''); if (!SIDES[GAME] && said.startsWith('name:')) { if (teamOf(p) !== undefined && rename(teamOf(p), said.slice(5))) sfx.play('pop'); net.remove(`ans/teams/${p}`); return; } const to = said === '1' ? 1 : 0; if (t[p] === 1 - to && fullUp(to, t)) { const q = L.find((o) => t[o] === to && String(A[o].text) === String(1 - to)); if (!q) return; t[q] = 1 - to; } /* full: they wait, and swap with whoever wants to go the other way */  if (t[p] === 1 - to && (SIDES[GAME] || joined().filter((q) => t[q] === t[p]).length > 1)) { t[p] = to; changed = true; } net.remove(`ans/teams/${p}`); });
  if (changed) { setMeta('teams', t); sfx.play('pop'); }
}
// Both teams need somebody. If everyone on one side has left, one player crosses over before the next round.
function evenOut() { const L = [side(0), side(1)], k = L[0].length ? 1 : 0; if (!L[k].length && L[1 - k].length > 1) setMeta('teams', Object.assign({}, meta.teams, { [L[1 - k].pop()]: k })); }
// One person playing, on the phone that hosts, or in Chorus also with a big screen: no teams, no face-off and no steal. They find what they can until their misses run out.
const solo = () => (seat.on || GAME === 'feud') && joined().length === 1;
const least = GAME === 'ruse' ? G.ruse.least : ['feud', 'doodle'].includes(GAME) ? 2 : 0; // players it needs
const missing = () => (GAME === 'feud' && solo() ? 0 : Math.max(0, least - joined().length)); // how many more have to come in before it can start
const tooFew = () => { if (!missing()) return false; toast(`${NAMES[GAME]} needs at least ${least === 2 ? 'two' : least} players`); return true; };
const slots = () => Object.values((meta.now || {}).b || boardFor(cur().q, st.tw));
const openOf = (x) => x.open || {};
const allOpen = (o) => slots().every((_, i) => o[`s${i}`]);
const found = (o, i, pid) => Object.assign({}, o, { [`s${i}`]: Object.assign({ text: slots()[i].text, pts: slots()[i].pts }, pid ? { pid } : { late: true }) });
// Boards change size from round to round: whichever size was shown longest ago. A question somebody wrote for this party keeps all of its answers.
function boardSize(q) {
  const all = boardFor(q).length; if (!q.ours || all <= F.fewest) return all; const was = meta.sizes || {}, L = Array.from({ length: all - F.fewest + 1 }, (_, i) => F.fewest + i).sort(() => Math.random() - .5).sort((a, b) => (was[`n${a}`] || 0) - (was[`n${b}`] || 0));
  setMeta('sizes', Object.assign({}, was, { [`n${L[0]}`]: Math.max(0, ...Object.values(was)) + 1 })); return L[0];
}
// All together needs somebody to agree with.
// Where every answer pays the same, there are no points to turn over or shuffle.
const fitting = (tw, q) => { const t = tw === 'all' && (side(0).length < 2 || side(1).length < 2) ? 'lucky' : tw; return q.even && ['flip', 'lucky'].includes(t) ? 'double' : t; };
function startFeud(s, base) { fillTeams(); evenOut(); if (st && st.phase === 'done' && !solo() && String(st.key).startsWith('f-')) base.save = savedUp(st, side, ans[st.key] || {}); if (base.tw) base.tw = fitting(base.tw, s.q); const B = boardFor(s.q, base.tw, boardSize(s.q)); setMeta('now', { b: B }); st = Object.assign({}, st, { tw: undefined, could: undefined }, base); put(announce(Object.assign(base, { end: s.n === s.of || undefined, even: s.q.even || undefined, q: s.q.q, slots: B.length, open: {}, bank: 0, x: 0, ft: 0 }, solo() ? alonePlay() : faceOff())), true); }
const secs = (s) => (st.tw === 'rush' ? F.quickSeconds : s) * 1000;
const faceOff = () => ({ phase: 'face', face: [0, 1].map((t) => takeTurn(side(t)) || ''), tk: tk(), t0: net.now(), limit: secs(F.faceSeconds), msg: null });
// could = the teams that have had their chance to throw something this round (feud-chaos.js)
const could = (t) => Object.assign({}, st.could, { [`t${t}`]: 1 });
const goPlay = (x) => ({ could: could(1 - x.team), phase: 'play', turn: st.tw === 'all' ? '' : takeTurn(side(x.team)), tk: tk(), t0: net.now(), limit: secs(F.answerSeconds), msg: null });
// Whoever wins the face-off decides for their team: play the board, or make the others play it.
const goChoose = () => ({ phase: 'choice', tk: tk(), t0: net.now(), limit: F.chooseSeconds * 1000, msg: null });
const choose = (pass) => { if (st.phase !== 'choice') return; const to = pass ? 1 - st.team : st.team; say({ team: to }, { k: 'choice', pid: st.turn, pass: !!pass, team: to }, 'play', 2100); };
const alonePlay = () => { const team = teamOf(joined()[0]) || 0; return Object.assign({ team }, goPlay({ team })); };
const goSteal = () => ({ could: could(st.team), phase: 'steal', turn: null, tk: tk(), t0: net.now(), limit: secs(F.stealSeconds), msg: null });
const say = (patch, msg, go, ms = 2800) => put(Object.assign(patch, { phase: 'said', msg, go, t0: net.now(), limit: ms }));
// The whole room waits: lights down, a drumroll, and only then the board or the red X. The answer is kept in the state, so a reloaded page still knows what it was. slow = it could end the turn.
const suspense = (hold, slow) => put({ phase: 'hold', hold, msg: null, t0: net.now(), limit: (slow ? F.holdLong : F.holdSeconds) * 1000 });
function settle() { const h = st.hold; st = Object.assign({}, st, { phase: h.was, hold: undefined }); if (h.was === 'face') judgeFace(st, h.A.map((a) => Object.assign({}, a, { i: match(a.text, slots()) }))); else judge(st, h.a); }
const typed = (pid) => { const v = (ans[cur().key] || {})[pid]; return v && v.tk === st.tk ? { pid, text: String(v.text || '').slice(0, 60), t: v.t || 0 } : null; };

const faceAnswers = () => st.face.map((pid) => typed(pid) || { pid, text: '', t: 9e15 }).map((a) => Object.assign(a, { i: match(a.text, slots()) }));
function judgeFace(prev = st, A = faceAnswers()) {
  st = prev; const B = slots(), no = missOf(A.filter((a) => a.text && a.i < 0)); undo = no.length ? { st: prev, face: A } : null;
  let open = openOf(st), bank = st.bank; A.forEach((a) => { if (a.i >= 0 && !open[`s${a.i}`]) { open = found(open, a.i, a.pid); bank += B[a.i].pts; } });
  const got = A.map((a, t) => ({ t, i: a.i, at: a.t })).filter((a) => a.i >= 0).sort((a, b) => B[b.i].pts - B[a.i].pts || a.at - b.at)[0], ft = st.ft + 1;
  const team = got ? got.t : ft >= 3 ? (side(0).length && side(1).length ? Math.floor(Math.random() * 2) : side(0).length ? 0 : 1) : null;
  const msg = { k: 'face', a: A.map((a) => ({ pid: a.pid, text: a.text, i: a.i })), team: team === null ? -1 : team, luck: !got && team !== null };
  say({ miss: addMiss(st.miss, no), tried: undefined, open, bank, ft, team: team === null ? undefined : team, turn: got ? A[team].pid : undefined }, msg, team === null ? 'face' : allOpen(open) ? 'win' : got && side(0).length && side(1).length ? 'choice' : 'play', 4200);
}
// The refused answers of this round stay in the state (accept.js), each with a number of its own.
const missOf = (A, more) => A.map((a, i) => { a.n = Math.round(net.now() % 1e8) + i; return Object.assign({ n: a.n, p: a.pid || '', t: a.text }, more); });
const misses = (s) => (s.tw === 'one' ? 1 : 3);
function judge(prev, a, forced) {
  const i = forced === undefined ? match(a.text, slots()) : forced, o = openOf(prev), steal = prev.phase === 'steal';
  if (forced !== undefined) st = prev;
  // Something that's up already: they try again, on the same clock. Only the first time there's a moment extra, when it was about to run out.
  if (!steal && i >= 0 && o[`s${i}`]) { undo = null; const gone = net.now() - prev.t0; return put({ tk: tk(), limit: (prev.msg || {}).k === 'dup' ? prev.limit : Math.max(prev.limit, gone + F.againSeconds * 1000), msg: { k: 'dup', pid: a.pid, text: a.text } }); }
  if (i >= 0 && !o[`s${i}`]) {
    undo = null; const open = found(o, i, a.pid), bank = prev.bank + slots()[i].pts, x = prev.x;
    if (steal) return say({ open, bank, x, won: 1 - prev.team }, { k: 'stole', pid: a.pid, text: a.text, i, team: 1 - prev.team, votes: a.votes || 1 }, 'win', 4200);
    return say({ open, bank, x, won: allOpen(open) ? prev.team : undefined }, { k: 'hit', pid: a.pid, text: a.text, i, votes: a.votes }, allOpen(open) ? 'win' : 'play', allOpen(open) ? 4000 : 3000);
  }
  undo = i < 0 ? { st: prev, a } : null; const miss = i < 0 && a.text ? addMiss(st.miss, missOf([a], steal ? { s: 1 } : { x: 1 })) : st.miss;
  if (steal) return say({ won: prev.team, miss, tried: undefined }, { k: 'kept', pid: a.pid, text: a.text, team: prev.team, up: i >= 0 || undefined }, 'win', 3800);
  const x = prev.x + 1; return say({ x, miss, tried: undefined }, { k: 'nope', pid: a.pid, text: a.text }, x >= misses(prev) ? 'steal' : 'play', 3000);
}
// A team that answers all at once, in a steal or in All together. What most of them said is the team's answer.
function judgeTeam(t) {
  const was = st.phase, B = slots(), g = {}, o = openOf(st), all = side(t).map(typed).filter((a) => a && a.text).sort((a, b) => a.t - b.t);
  // Phones don't show the board, so somebody may type an answer that's already up. That vote doesn't count, unless it's all they have.
  const good = all.filter((a) => !o[`s${match(a.text, B)}`]);
  (good.length ? good : all).forEach((a) => { const i = match(a.text, B), k = i >= 0 ? `s${i}` : norm(a.text); (g[k] = g[k] || []).push(a); });
  const best = Object.values(g).sort((a, b) => b.length - a.length || a[0].t - b[0].t)[0];
  if (!best) return judge(st, { pid: '', text: '' }); const a = Object.assign({ votes: best.length }, best[0]);
  if (was === 'play' && o[`s${match(a.text, B)}`]) judge(st, a); else suspense({ was, a }, was === 'steal' || st.x + 1 >= misses(st));
}
function win() {
  const t = !st.bank ? -1 : st.won === undefined ? st.team : st.won, k = cur().key, pts = {}; let open = openOf(st);
  side(t).forEach((pid) => { pts[pid] = st.bank; });
  Object.values(open).forEach((s) => { if (s.pid && players[s.pid]) pts[s.pid] = (pts[s.pid] || 0) + F.foundIt; });
  slots().forEach((_, i) => { if (!open[`s${i}`]) open = found(open, i); });
  setPts(k, pts); finished(k, Object.assign({ t: st.q }, t < 0 ? {} : { b: st.bank, to: side(t), w: t })); put({ phase: 'done', hold: undefined, open, won: t, limit: 0, t0: net.now(), msg: { k: 'won', team: t } });
}
// The final round, and the trophy.
const Fast = makeFast({ F, NAME: NAMES.feud, st: () => st, cur, put, tk, now: () => net.now(), side: (t) => side(t), line: (L) => line(L), typed: (p) => typed(p), sent: (p) => (ans[cur().key] || {})[p], even: () => evenOut(), players: () => players, nameOf, team: (t) => team(t).name, log: () => meta.log || {}, rounds: () => GAMES[1].rounds.map((r) => r.key).filter((k) => k !== 'f-fast'), setPts, finished, later, roll: (e, n) => roll(e, n), talk: (h, c) => talk(h, c), sfx: (n) => sfx.play(n), drum: (ms) => sfx.roll(ms), coins, cannons: (...a) => cannons(...a), yell: (t, ms) => yell(t, ms), fit: (e) => fit(e), rain: (on) => fx.rain(on), answer: (p, v) => net.set(`ans/${cur().key}/${p}`, v) });
// The waiting team throws things at whoever is answering (feud-chaos.js).
const trouble = (now, foes) => { const x = payback(st, now, (t) => t === 1 - foes) || landing(st, now, side(foes), ans[cur().key] || {}); if (x) put(x); };
// The host accepts answer number n of st.miss as number i of the board. A miss that was only just called is taken back, as if it had been right the first time.
// If the round has gone on since, the answer opens now, the miss comes off, and whoever is typing keeps their turn.
function accept(n, i) {
  const m = (st.miss || []).find((x) => x.n === n), o = openOf(st), b = slots()[i]; if (!m || !b || (o[`s${i}`] && !(shut(st) && o[`s${i}`].late))) return false;
  const u = undo && (undo.face || [undo.a]).some((a) => a.n === n) ? undo : null, t = m.p ? teamOf(m.p) : m.s ? 1 - st.team : st.team, gone = { miss: st.miss.filter((x) => x.n !== n), tried: { t: m.t, ok: b.text } };
  keepWord(st.q, b.text, m.t); toast(`“${esc(clip(m.t))}” counts as ${esc(b.text)}`);
  if (shut(st)) {
    // The answer would have stolen the round, so it does. Anything else is worth its own points, and the round stays with whoever won it.
    if (m.s && u) { undo = null; const x = u.st; st = Object.assign({}, x, gone, { ref: TAB, tk: tk(), open: found(openOf(x), i, m.p), bank: x.bank + b.pts, won: 1 - x.team }); win(); return true; }
    const k = cur().key, pts = Object.assign({}, points[k]), bank = st.bank + (t === st.won ? b.pts : 0), add = (p, v) => { pts[p] = (pts[p] || 0) + v; };
    side(t).forEach((p) => add(p, b.pts)); if (players[m.p]) add(m.p, F.foundIt); setPts(k, pts); finished(k, Object.assign({}, (meta.log || {})[k], t === st.won ? { b: bank } : {})); put(Object.assign(gone, { open: found(o, i, m.p), bank })); return true;
  }
  if (u && (st.phase === 'said' || !m.x)) { const was = Object.assign({}, u.st, { ref: TAB, tried: gone.tried }), a = u.face; undo = null; if (a) { judgeFace(was, a.map((y) => (y.n === n ? Object.assign({}, y, { i }) : y))); put({ tried: gone.tried }); } else judge(was, u.a, i); return true; }
  if (u) undo = null; const open = found(o, i, m.p), x = m.x ? Math.max(0, st.x - 1) : st.x, patch = Object.assign(gone, { open, bank: st.bank + b.pts, x }), back = m.x && (st.phase === 'steal' || (st.phase === 'said' && st.go === 'steal'));
  if (allOpen(open)) say(Object.assign(patch, { hold: undefined, won: st.team === undefined ? t : st.team }), { k: 'hit', pid: m.p, text: m.t, i }, 'win', 4000);
  else if (back) put(Object.assign(patch, { hold: undefined }, goPlay(st))); else put(patch); return true;
}
// What the host says it means, looked up on the board.
function tryIt(n, word) { const i = match(word, slots()), up = i >= 0 && openOf(st)[`s${i}`]; if (i >= 0 && !up && accept(n, i)) return ''; const m = (st.miss || []).find((x) => x.n === n); put({ tried: m && { t: m.t, w: String(word).slice(0, 40), up: up ? 1 : undefined } }); return up ? 'up' : 'no'; }
function refFeud(now) {
  const over = st.limit && now > st.t0 + st.limit, late = now > st.t0 + st.limit + 700; // the last answers need a moment to arrive
  if (joined().some((p) => teamOf(p) === undefined)) fillTeams(); if (cur().fast) return Fast.ref(now);
  if (st.phase === 'twist') { if (over) begin(); return; }
  if (picking || (!joined().length && st.phase !== 'said')) return;
  if (st.phase === 'face') {
    const f = st.face.map((p, t) => (players[p] ? p : takeTurn(side(t)) || '')); if (f.join() !== st.face.join()) { if (f.some(Boolean)) put({ face: f, tk: tk(), t0: now }); return; }
    if (late || f.every((p) => !p || typed(p))) { const A = faceAnswers(); if (A.some((a) => a.text)) suspense({ was: 'face', A }); else judgeFace(); }
    else { const x = payback(st, now, (t) => players[st.face[t]] && !typed(st.face[t])); if (x) put(x); }
  } else if (st.phase === 'choice') {
    const a = typed(st.turn); if (a || late || !players[st.turn]) choose(!!a && a.text === 'pass');
  } else if (st.phase === 'play' && st.tw === 'all') {
    const L = around(side(st.team)); if (!side(st.team).length) put(goSteal()); else if (late || (L.length && L.every(typed))) judgeTeam(st.team); else trouble(now, 1 - st.team);
  } else if (st.phase === 'play') {
    if (!players[st.turn]) { put(side(st.team).length ? goPlay(st) : goSteal()); return; }
    const a = typed(st.turn); if (!a && !late) return trouble(now, 1 - st.team);
    // Their phone has gone dark, so they never had a chance: somebody else on the team is up, and it isn't a miss.
    if (!a && dark(st.turn) && side(st.team).some((p) => p !== st.turn && !dark(p))) return say({}, { k: 'dark', pid: st.turn }, 'play', 2400);
    if (a && a.text && !openOf(st)[`s${match(a.text, slots())}`]) suspense({ was: 'play', a }, st.x + 1 >= misses(st)); else judge(st, a || { pid: st.turn, text: '' });
  } else if (st.phase === 'steal') {
    const L = around(side(1 - st.team)); if (late || (L.length && L.every(typed))) judgeTeam(1 - st.team); else trouble(now, st.team);
  } else if (st.phase === 'hold') { if (over) settle();
  } else if (st.phase === 'said' && over) {
    if (st.go === 'win' || (st.go === 'steal' && !side(1 - st.team).length)) win(); else put(st.go === 'face' ? faceOff() : st.go === 'steal' ? goSteal() : st.go === 'choice' ? goChoose() : goPlay(st));
  }
}

/* ---------- Tempo and Shade: quick.js. Doodle: doodle.js. Petal: bingo.js. Ruse: ruse.js. Echo: differ.js. Seek: seek.js. Tide: tide.js. Simmer: simmer.js. Snatch: snatch.js. Movers: movers.js. Heist: heist.js. Glint: toss.js. Shove: shove.js ---------- */
const Q = isGuest(GAME) ? makeGuest({ game: GAME, NAMES, esc, put, st: () => st, key: () => cur().key, mine: () => !watching && !!st && st.ref === TAB, setPts, finished, setWin: (w) => setMeta('win', Object.assign({}, meta.win, { [GAME]: w })), demo: rehearsal, code: roomCode, now: () => net.now(), wake: () => wake(), redraw: () => schedule(), toast: (h) => toast(h), side: (p) => teamOf(p), fill: () => { if (SIDES[GAME] && joined().some((p) => teamOf(p) === undefined)) fillTeams(); }, kept: () => { const k = kept_(); return k ? k.v : null; } }) : ({ doodle: makeDoodle, bingo: makeBingo, ruse: makeRuse, differ: makeDiffer, seek: makeSeek, tide: makeTide, simmer: makeSimmer, movers: makeMovers, heist: makeHeist, toss: makeToss, shove: makeShove, snatch: makeSnatch }[GAME] || makeQuick)({ caller, G, NAMES, esc, fmt, calm, SETTLE, st: () => st, ans: () => ans, type: () => cur().type, now: () => net.now(), tk, put, announce, begin: () => begin(), teams: () => { fillTeams(); return Object.assign({}, meta.teams); }, moveTeams: () => moveTeams(), setPts, finished, joined, around, who, nameOf, isMe: (p) => document.body.classList.contains('seated') && myId() === p, badge: () => badge(), level: () => packTag() + levelName(st.lv), boom, rain: (on) => fx.rain(on), sfx: (n) => sfx.play(n), hide, awake, remember, shown, clues: (st) => (st.cl ? cluesIn(st.cl) : cluesOf(st.pk)), columns: (pick) => columnsOf(pick, (c) => tonight('bingo', c)), tonight, takeTurn: (L) => takeTurn(L), takeCrew: (k, L) => takeCrew(k, L), moreWords: (not) => moreWords(((meta.draw || {}).doodle || {}).lv || seat.level || undefined, packed(), mine().rounds.flatMap((r) => r.w).concat(not)), wipe: (k) => { net.remove(`ans/${k}`); ans = Object.assign({}, ans, { [k]: null }); }, ink: (k, v) => net.update(`ans/ink-${k}`, v),
  roll: (ms) => sfx.roll(ms), later: (ms, f) => later(ms, f), say: (t) => { if (!watching) sfx.say(t); }, eyebrow: () => { const s = cur(); return `<b>${NAMES[s.game]}</b> Round ${s.n} of ${s.of}${packTag()}${levelName(st.lv)}${badge()}`; },
  // Tide and Simmer keep their teams in meta, and talk to the phones themselves (tide-link.js).
  meta: () => meta, setMeta, points: () => points, players: () => players, puzzle: (id) => pool.puzzles.find((p) => p.id === id) || pool.puzzles[0], tiles: () => tiles(), rounds: () => mine().rounds.map((r) => r.key), mine: () => st.ref === TAB && !watching, cutOut, bob: bobs.head, band: (on, tune) => { if (!watching) sfx.band(on, tune); }, pen: (c, y) => { if (!watching) sfx.ink(c, y); }, kept: () => keptRound(), write: (p, v) => net.update(p, v), erase: (p) => net.remove(p),
  // Without a big screen, or on somebody else's phone, this page only runs the battle or stays out of the way: the player pages draw it.
  get seated() { return seat.on || !!watching; }, watching: !!watching,
  // Ruse deals again when this device has lost the cards.
  onward: () => open(after()), demo: rehearsal, toast: (h) => toast(h), name: (p) => (players[p] || {}).name || 'Someone', face: (p, pose) => av(players[p], pose), again: () => { toast('This screen lost the cards, so we deal again'); open(st.key); },
  // Is anybody looking at this screen? Without a big screen it takes turns with the player's own page.
  seen: () => { try { return watching ? parent.document.documentElement.classList.contains('see') : !seat.on || document.body.classList.contains('see'); } catch { return true; } } });

/* ---------- Carat's bonus round and its ending: bonus.js ---------- */
// Carat's surprises between two turns (shake.js).
const Shake = makeShake({ W, calm, st: () => st, points: () => points, players: () => players, joined, meta: () => meta, setMeta, setPts, put, now: () => net.now(), hide, text: () => puzzle().text.toUpperCase(), treasure: () => (meta.now || {}).hot, nameOf, face: (p, pose) => av(players[p], pose), sfx, later: (ms, f) => later(ms, f), boom, nudge: (e) => nudge(e), stage: () => $('stage'), fadeOut: (e) => fadeFrom(e, { ms: 320, to: { transform: 'scale(1.05)', opacity: 0 } }) });
const X = makeBonus({ B: W.bonus, NAMES, esc, fmt, hide, solves, calm, st: () => st, ans: () => ans, meta: () => meta, players: () => players, points: () => points, joined, awake, who, nameOf, face: (p, pose) => av(players[p], pose), put, pay, setMeta, finished, tk, now: () => net.now(), random: (n) => Math.floor(Math.random() * n), remember: (p) => remember('wheel-bonus', p),
  sfx: (n) => sfx.play(n), roll: (ms) => sfx.roll(ms), later: (ms, f) => later(ms, f), boom, shine: (e, n) => shine(e, n), rain: (on) => fx.rain(on), talk: (h, c) => talk(h, c), toast: (h) => toast(h), countUp, tiles: () => tiles() });

/* ---------- what's it about, how hard (ask.js) ---------- */
// They come after the landing page. While one is up the room waits on that page (st.wait), and the answers draw the rounds before the teams are picked. A game that's half played isn't asked.
const LEVELS = (G[GAME] || {}).levels, ABOUT = GAMES_WITH.includes(GAME) ? (GAME === 'bingo' ? Object.assign({}, PACKS, { '': NUMBERS }) : PACKS) : null;
const Ask = makeAsk({ game: GAME, line: () => G[GAME].line, levels: LEVELS, packs: ABOUT, few: () => few(), changed: () => { newAt = performance.now(); schedule(); },
  done: (other) => { if (other) return goTo(other); put({ wait: undefined }); if (progress(mine())) relevel(); else deal(); leadOff(); Ask.close(); } });
const toAsk = () => !watching && !!st && cur().type === 'intro' && !progress(mine()) && Ask.due().length > 0;
// Going on with a game somebody left a moment ago: it's played the way it was picked.
const asBefore = () => { const d = (meta.draw || {})[GAME] || {}; if (LEVELS && !seat.level && st && (progress(mine()) || at(st.key) > at(`i-${GAME}`))) seat.level = d.lv || ''; };

/* ---------- moving the game along ---------- */
let sure = null, warned = null; // Next in the middle of a round asks first
// What comes after this round, in the words of the question. The game's own question wins, when Next only moves on inside the round (Ruse: don't wait for the others).
const leaving = () => { const n = steps[at(upNext())] || {}; return `End round, ${n.fast ? 'go to final round' : n.bonus ? 'go to bonus round' : n.type === 'ending' ? (Q.wall ? 'see the gallery' : 'see the winner') : n.type === 'board' ? 'see the scores' : 'go to next round'}`; };
const asking = () => (Q.asks && Q.asks(st)) || `${leaving()}?`;
// The round that's on stops here and the next one starts, with no results in between. It counts for nobody, and it doesn't come back. The rounds before it keep their points.
function endRound() {
  const k = st.key, to = upNext(); if (['feud', 'doodle', 'ruse'].includes((steps[at(to)] || {}).type) && tooFew()) return; // the next one couldn't start, so this one stays
  setPts(k, null); setMeta('done', Object.assign({}, meta.done, { [k]: 1 })); setMeta('win', winNow()); open(to);
}
// A double-click is one click: it may not answer its own question, or skip the screen it just opened. Somebody who keeps hammering is heard again after a second, not only once they stop.
const taps = {}, twice = (id) => { const now = performance.now(), t = taps[id] || (taps[id] = { ok: -1e4, last: -1e4 }), quick = now - t.ok < 350 || (now - t.last < 300 && now - t.ok < 1000); t.last = now; if (!quick) t.ok = now; return quick; };
// Start on the leader's phone, before the leader is in: what's still to do, as the page above the dock has it right now.
const firstThis = () => { let d = null; try { d = $('seat').contentDocument; } catch { /* still opening */ } const has = (q) => !!(d && d.querySelector(q)); return has('.go[data-in]') ? 'Tap “Join the game” first' : has('[data-cam]') ? 'Take your selfie first' : 'Type your name first'; };
// A tap in the first moment of a new screen was meant for the one before it. Measured from when the screen is really there, because a busy phone can take a second to draw it.
let newAt = -1e4, sawNow = ''; const unseen = () => undrawn || performance.now() - newAt < 500;
let leapt = -1e4; // when the game last moved on by itself. Whoever pressed Next at that same moment meant the screen that just left
function next() { if (!ready() || !st || twice('next') || unseen() || performance.now() - leapt < 700) return; onNext(); }
function onNext() {
  if (paused()) return hold(); if (Ask.on) return Ask.next();
  // Easel, Ruse and Echo are drawn for the number of people. If that changed while it was waiting for Start, they're drawn again.
  if (st.wait) { const were = st.wait; put({ wait: undefined }); if (['doodle', 'ruse', 'differ'].includes(GAME) && were !== joined().length && !missing() && !progress(mine())) deal(); }
  const s = cur(); if (st.phase === 'twist') return begin(); if (s.try) return open(after());
  if (st.phase === 'done' && Q.page && Q.page()) return; // Ruse plays back what really happened, a page at a time
  const wall = s.type === 'ending' && Q.wall; if (wall && st.phase === 'hang') return wall.step();
  if (st.phase === 'done' || !(wall || ['wheel', 'feud', ...Q.all].includes(s.type))) {
    if (s.type === 'lobby') return joined().length ? (over() ? offer() : startGame()) : seat.on ? toast(firstThis()) : nudge($('joinCount'));
    if (s.type === 'board' && toTable) return put({ cut: true }); // first how the game finished, then the leaderboard
    if (s.type === 'board') return progress(mine()) < mine().rounds.length ? startGame() : goHome();
    if (s.type === 'final') { if (!st.cut) put({ cut: true }); return; }
    if (['rule', 'intro'].includes(s.type) && (!joined().length || missing())) return open('lobby'); if (s.type === 'intro' && Q.page && Q.page()) return;
    if (toAsk()) { put({ wait: joined().length }); Ask.open(); return; } return leadOff();
  }
  if (s.bonus && st.phase === 'meet') return X.letters();
  if (Q.nextIs && Q.nextIs(st)) return Q.step(); // a round made of steps: on to the next one
  if (Q.decided && Q.decided()) { sure = null; label(); return Q.finish(); } // somebody has just won it, and it's about to say so: it counts, and here's how it went
  const own = !!wall || !!(Q.asks && Q.asks(st)); // on to the next part of the same thing
  if (sure !== st.at) { sure = st.at; label(); if (!own) warned = toast('This round won’t count'); setTimeout(() => { sure = null; label(); }, 4000); return; }
  sure = null; label();
  if (wall) wall.step(); else if (own) Q.finish(); else endRound();
}
// A practice round nobody needs is skipped.
const ok = (k) => (k === tryKey(GAME) && !needTry() ? (steps[at(k) + 1] || {}).key : k);
const upNext = () => { const s = cur(); if (s.type === 'rule' && st.aft) return st.aft; const k = (Q.leap && Q.is(s.type) && Q.leap()) || after(); return ok(k === 'teams' && solo() ? (steps[at(k) + 1] || {}).key : k); };
// Screens that only have something to read move on by themselves (auto.js). Everybody sees the seconds: in the Next button, or in the same place when the dock is out of sight.
const Auto = makeAuto({ A: G.auto, st: () => st, put, now: () => net.now(), type: () => cur().type, typeAt: () => (cur().fast ? 'fast' : cur().bonus ? 'bonus' : cur().type), crowd: () => joined().length,
  page: () => cur().type === 'intro' && !!Q.pages, busy: () => net.now() < askT || document.body.classList.contains('menu') || deskOpen() || sending() || !!document.querySelector('.choose,.tcard h2 input'),
  stay: () => (Q.stay ? Q.stay(st) : 0),
  // Nobody sent an answer all round, or every phone has gone quiet. Tide and Simmer talk to the phones directly, so there only the second one counts.
  idle: () => !joined().some(awake) || (!isDirect(cur().type) && !Object.values(ans[st.key] || {}).some(Boolean)),
  moved: () => (cur().type === 'teams' ? JSON.stringify([meta.teams, meta.names, joined()]) : ''), go: () => { leapt = performance.now(); onNext(); } });
// Pause, at any moment there's something going on: a round, or a screen that counts down (pause.js). In the middle of a round everybody gets three seconds to look up again.
// The other kind of waiting is auto.js, when nobody has done anything for two rounds. Go on ends that one too.
const stopped = () => paused() || (Auto.paused() && !frozen()), canHold = () => !watching && ready() && !!st && !st.wait && !['lobby', 'board', 'final'].includes(cur().type) && (frozen() || Auto.on() || !!st.limit || !!st.goAt || (isRound(st.key) && !['done', 'line'].includes(st.phase)));
function hold() {
  if (!canHold()) return; if (st.ref !== TAB) put({}); if (!paused() && Auto.paused()) return Auto.pause();
  if (!paused()) { put({ ps: stop() }); return keepRound(); } const more = Q.unpause && Q.unpause(st), ms = !more && (isRound(st.key) || cur().try) && st.phase !== 'done' ? 3000 : 0;
  put(Object.assign({ ps: goOn(ms) }, more)); label();
}
// With no big screen, the phone that leads runs the game. When it's locked, gets a call or goes to another app, the game pauses by itself, so nobody's turn or time runs out, and it goes on by itself
// (3, 2, 1) as soon as that phone is back, also when its page had to load again. Somebody's own Pause stays one. The games with thumbs wait in their own way (gone.js).
const standBy = () => { if (!document.hidden || !seat.on || watching || !ready() || !st || st.ref !== TAB || isDirect(cur().type) || paused() || Auto.paused() || !canHold()) return; put({ ps: Object.assign(stop(), { q: 1 }) }); };
const backAgain = () => { if (!document.hidden && !watching && ready() && st && st.ref === TAB && leaderAway()) hold(); };
document.addEventListener('visibilitychange', () => { standBy(); backAgain(); });
// A game with thumbs lives on this page, not in the room. Every few seconds what's on its field is written down here, and once more when the page goes, so a reload, an update or a crash
// brings the round back where it was (comeBack). A game needs only two things for that: Q.save() = the round as plain data, or null when there's nothing to keep, and it opens a round with H.kept() if there is one.
const KEEP = 'gameshow-paused', roundIs = () => `${roomCode()}|${st.run}|${st.at}|${st.phase}`; let keepAt = 0, keepGap = 2000;
const keepRound = () => { try { const t = performance.now(), v = Q.save && Q.save(); if (v) localStorage.setItem(KEEP, JSON.stringify({ at: roundIs(), t: net.now(), v })); else localStorage.removeItem(KEEP); keepAt = performance.now(); keepGap = Math.min(12000, Math.max(2000, (keepAt - t) * 500)); } catch { /* no room for it: after a reload that round starts over */ } };
const keepOften = () => { if (Q.save && isDirect(cur().type) && isRound(st.key) && st.phase !== 'done' && performance.now() - keepAt > keepGap) keepRound(); };
const kept_ = () => { try { const k = JSON.parse(localStorage.getItem(KEEP) || 'null'); return k && st && k.at === roundIs() ? k : null; } catch { return null; } }, keptRound = () => { const k = frozen() && kept_(); return k ? k.v : null; };
// This page was reloaded in the middle of a round: everybody's clock goes back to the last moment that was written down, and from there it's as if somebody pressed Go on. Four seconds, so the phones can find this page again.
const comeBack = () => { const k = !frozen() && isRound(st.key) && kept_(); if (!k || !(k.t > 0)) return {}; const go = net.real() + 4000; return { ps: { s: go - k.t, at: k.t, go } }; };
addEventListener('pagehide', () => { if (!watching && ready() && st && st.ref === TAB && !frozen() && Q.save && isDirect(cur().type)) keepRound(); });
const soon = () => {
  const s = cur(); if (s.type === 'rule') { const n = steps[at(st.aft)]; return !n ? NAMES[GAME] : n.type === 'teams' ? 'The teams' : n.try ? 'Practice' : 'We start'; } if (toAsk()) return Ask.words(); if (s.try) return 'We start'; if (['intro', 'teams'].includes(s.type) && !Q.pages && isTry(upNext())) return 'Practice'; if (s.type === 'intro') return Q.pages ? (Q.skipPages() ? 'Next page' : 'We deal the cards') : 'We start'; if (s.type === 'teams') return 'We start'; const own = Q.soon && Q.soon(st); if (own) return own;
  const n = steps[at(upNext())] || {}; return n.fast ? 'Final round' : n.bonus ? 'Bonus round' : n.type === 'ending' ? (Q.wall ? 'The gallery' : 'The winner') : n.type === 'board' ? 'Scores' : 'Next round';
};
const count = () => { const n = Auto.left(), e = $('auto'), p = Auto.paused(); e.hidden = n === null && !p; const t = p ? 'Paused' : n === null ? '' : `${soon()} in <b>${Math.max(1, n)}</b>`; if (e._h !== t) { e._h = t; e.innerHTML = t; } };
const ask = (id, t, plain) => { const b = $(id); if (b.textContent !== (t || plain)) { b.textContent = t || plain; b.classList.toggle('ask', !!t); } };
const label = () => { if (st && st.phase === 'done' && sure) { sure = null; if (warned) warned.remove(); } /* it ended by itself in the meantime, so it does count */ if (paused()) ask('next', '', 'Go on ›'); else ask('next', sure && st && sure === st.at ? asking() : '', st && cur().type === 'lobby' && over() ? 'Play again ›' : Ask.on ? 'Next ›' : st && (st.wait || (seat.on && cur().type === 'lobby')) ? 'Start ›' : `${(st && ((cur().try && `${startWord()} ›`) || (Q.nextIs && Q.nextIs(st)))) || 'Next ›'}${st && Auto.left() ? ` ${Auto.left()}` : ''}`); if (reading() && document.body.classList.contains('idle')) wake(); const was = canBack(); $('back').hidden = !was; $('games').classList.toggle('plain', was); ask('games', quit ? 'Leave this round?' : '', '‹ Games'); if (!quit && !$('games').firstElementChild) $('games').innerHTML = '<i>‹ </i>Games'; };
const paged = (s) => (s.type === 'intro' || st.phase === 'done') && !!Q.skipPages && Q.skipPages(); // pages to read that can be skipped
function skip() {
  const s = cur(); if (!st || twice('skip')) return; if (beforeTry()) return passTry(); if (paged(s)) return open(s.type === 'intro' ? upNext() : after()); if (Q.is(s.type)) { if (Q.skips && Q.skips(st)) Q.skip(); return; }
  if (s.bonus) { if (X.skips()) X.pass(); return; }
  if (s.type === 'wheel' && ['spin', 'letter'].includes(st.phase)) nextTurn();
  if (s.fast) return Fast.skip();
  if (s.type === 'feud' && st.phase === 'play') put(goPlay(st));
  if (s.type === 'feud' && st.phase === 'face') put(faceOff());
  if (s.type === 'feud' && st.phase === 'choice') choose(false);
}
const progress = (g) => g.rounds.filter((r) => played(r.key)).length;
const mine = () => GAMES.find((g) => g.id === GAME);
const over = () => { const g = mine(), n = g ? g.rounds.length : 0; return n > 0 && progress(g) >= n; }; // this game was played to the end
// Carries on with the first round nobody has played. A finished game starts from the beginning, and what it paid stays on the leaderboard.
let quit = false, quitLobby = false; const reading = () => !!st && (Ask.on || ['lobby', 'rule', 'intro', 'teams'].includes(cur().type)); // the pages before the rounds: the dock stays, so the way back is always in sight
function startGame() {
  const g = mine(), n = progress(g); if (!g.rounds.length) return nudge($('none')); if (tooFew()) return;
  if (n && !over()) return open(g.rounds.find((r) => !played(r.key)).key);
  deal(); begins();
}
// The same game from the start, at any moment. Every round that was finished keeps counting (ledger.js); only a round that's still going is dropped.
// The dashboard asks first what it should be about (desk-view.js). how = { pack, level, maps }, and without any of it all stays as it was.
const canAgain = () => ready() && !!st && !watching && mine().rounds.length > 0 && !tooFew();
function offer() { if (!canAgain()) return; deskShow(true); desk.offer(true); }
function again(how = {}) {
  if (!canAgain()) return false;
  if (how.pack !== undefined && GAMES_WITH.includes(GAME)) pickPack(packsOf(how.pack).join('-')); if (((G[GAME] || {}).levels || {})[how.level]) pickLevel(how.level);
  drop(); setMeta('win', winNow()); const b = bank({ points, meta }, GAME); book(b); wanted = how.maps || []; deal(); wanted = []; begins(); return true;
}
// Everybody starts from zero, and stays in. The points are kept on this screen until somebody scores, in case it was a mistake (oldNight).
// By then every game may have been started anew, so they come back as earlier plays, which can't get mixed up with the rounds of now.
const anyPoints = () => Object.values(points).some((r) => r && Object.values(r).some(Boolean));
function zero(b) {
  if (!anyPoints()) return book(b); const all = PLAYED.reduce((x, g) => bank(x, g), b); keepNight({ points: all.points, meta: { win: all.meta.win, who: meta.who } }); tookOut = null;
  book({ points: {}, meta: Object.assign({}, b.meta, { win: {}, done: {}, log: {}, who: {} }) }); toast('Everybody starts from zero. To undo it, open the command center');
}
function begins() {
  // Once a night, before the first game that has anybody to beat: how the leaderboard works. After that a line on every game's own page says it again.
  if (unruled()) { setMeta('ruled', 1); return open('rule'); }
  open(`i-${GAME}`);
}
const unruled = () => joined().length > 1 && !meta.ruled;
// When everybody is in already, the game's landing page comes first here too. The leaderboard is explained after the questions, and goes on to what was next (st.aft).
function leadOff() { const to = upNext(); if (cur().type !== 'intro' || progress(mine()) || !unruled()) return open(to); setMeta('ruled', 1); open('rule'); put({ aft: to }); }
// The points go up first: if the connection drops between the two, nobody has lost anything.
function book(b) { if (watching) return; const x = slim(b, GAME); points = x.points; meta = trim(x.meta, GAME); net.set('points', points); net.set('meta', meta); schedule(); }
// Leaving in the middle of a round drops it, so it can be played properly later.
const midRound = (x) => !!x && !isTry(x.key) && isRound(x.key) && !['done', 'line'].includes(x.phase); // line = a game with pages of its own, while phones line up (guest.js)
const drop = () => { if (midRound(st)) { setPts(st.key, null); setMeta('win', winNow()); } };
// Back to the page with all the games. Phones wait there too, and keep their names and points.
let leavingHome = false; const card = () => getComputedStyle($('deco')).getPropertyValue('--card').trim();
function goHome() {
  if (twice('home')) return;
  if (midRound(st) && !quit) { quit = true; label(); setTimeout(() => { quit = false; label(); }, 4000); return; }
  if (seat.on && joined().length > 1) way('own'); // friends came in after all, so the next game is for everyone too
  drop(); if (leavingHome) return; leavingHome = true; const said = !st || !ready() || !user ? 0 : Promise.race([net.set('state', { key: 'menu', run: st.run, phase: 'show', t0: net.now(), at: net.now(), limit: 0, ref: TAB, v: VERSION }), new Promise((yes) => { setTimeout(yes, 1500); })]); homeward(lookOf(GAME), card(), () => Promise.resolve(said).catch(() => 0).then(() => { location.href = HOME; }));
}
// Straight to another game, from the command center: everybody comes along, and what was already picked isn't asked again.
function goTo(g, [pk, lv, maps] = []) {
  if (leavingHome || watching) return; if (seat.on && joined().length > 1) way('own'); drop(); leavingHome = true;
  const u = new URL(g === 'trail' ? '../last-seen-in/' : 'host.html', location.href); if (rehearsal) u.searchParams.set('demo', ''); if (g !== 'trail') u.searchParams.set('game', g);
  if (GAMES_WITH.includes(g) && pk !== undefined) u.searchParams.set('pack', pk || 'usual'); if (lv) u.searchParams.set('level', lv); if (maps) u.searchParams.set('maps', maps);
  const said = Promise.race([net.set('state', { key: 'menu', run: st.run, phase: 'show', t0: net.now(), at: net.now(), limit: 0, ref: TAB, v: VERSION }), new Promise((yes) => { setTimeout(yes, 1500); })]);
  onward(card(), () => said.catch(() => 0).then(() => { location.href = u.href; }));
}
// ‹ Back in the dock, and the ← key: one page back, while the game is being set up. ‹ Games is next to it on every page, and on the landing page it's the only one.
// Once the rounds are going there's no page to go back to. Then there's ‹ Games, which asks first, and the command center.
const setting = () => !!st && !watching && !paused() && !progress(mine());
const canBack = () => setting() && (Ask.on || cur().type === 'rule' || (cur().type === 'lobby' && !over() && !!$('ways')) || cur().type === 'teams' || !!cur().try || (cur().type === 'intro' && st.pg > 0));
function stepBack() {
  if (!ready() || !canBack()) return back(); if (twice('back')) return; const s = cur(), n = joined().length;
  if (Ask.on) { if (!Ask.back()) Ask.close(); return schedule(); }
  if (s.type === 'lobby') return askAgain(); if (s.type === 'rule' && !st.aft) return open('lobby'); if (s.type === 'intro') return Q.pageBack && Q.pageBack();
  if (!n || missing()) return open('lobby');
  if (s.try) { const t = steps.find((x) => x.type === 'teams'), to = t && !solo() ? t.key : ''; if (to) { open(to); return untried(); } }
  open(`i-${GAME}`); put({ wait: n }); if (s.try) untried(); Ask.last(); schedule();
}
function back() {
  if (!st || cur().type === 'lobby' || twice('back')) return;
  if (midRound(st) && !quitLobby) { quitLobby = true; toast('Press ← again to leave this round'); setTimeout(() => { quitLobby = false; }, 4000); return; }
  quitLobby = false; drop(); if (!inAlready()) return open('lobby'); if (!(st.wait || st.key === 'now')) front();
}
// A game that was left in the middle starts from its first round when somebody opens it again, with new rounds. What was played counts as a game of its own (ledger.js).
// Left = the room is somewhere else by now (all the games, or another one), or this one has been standing still for a while. A page that reloads, an update or a crash is not leaving.
const PAUSE = 15 * 60e3, reloaded = () => { const n = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null; return (n && n.type === 'reload') || swapped; };
const wasLeft = () => !(st && st.game === GAME && at(st.key) >= 0) || (!reloaded() && net.now() - Math.max(st.t0 || 0, st.at || 0) > PAUSE);
function anew() {
  if (st && st.game === GAME) { drop(); put(Object.assign(blank(), st.run ? { run: st.run } : {}), true); }
  if (progress(mine())) { setMeta('win', winNow()); book(bank({ points, meta }, GAME)); } deal();
}
// What the screen starts with. A round, intro or team list of this game carries on where it was, and so does a reloaded page.
// Anything else (the other game, an old leaderboard, the code to scan) makes way for this game's first page. Names and scores stay.
function arrive() {
  if (lost) return;
  const same = st && st.game === GAME && at(st.key) >= 0, nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  if (same && !(cur().type === 'lobby' && inAlready()) && (!['board', 'final', 'ending'].includes(cur().type) || (nav && nav.type === 'reload'))) return put(comeBack());
  drop(); put(Object.assign(blank(), st && st.run ? { run: st.run } : {}), true);
  if (inAlready()) { if (over()) anew(); front(); }
}
// Somebody is in already, from the Players card or from the last game: no code to scan again. One is enough, unless the game needs more. Whoever comes later gets in with "Let somebody in" in the command center.
const inAlready = () => !watching && joined().length > 0 && !missing();
// The first page when people are in: how to play. It waits there for the host, the way the lobby does (st.wait = how many were in). Half played, it's the scores so far, and Next goes on with the next round.
function front() { if (progress(mine())) return open('now'); open(`i-${GAME}`); if (cur().type !== 'lobby') put({ wait: joined().length }); }

/* ---------- screens ---------- */
let called = ''; // the last Chorus turn that filled the screen
// Ruse has a page that explains it all, in the menu of the dock. It closes by itself when the party moves on.
const HELP = GAME === 'ruse' && !watching ? guide() : null; let helpAt = ''; $('how2').hidden = !HELP;
let phaseWas = '', toTable = null, crownNow = null, built = '', seenMsg = '', lastSec = -1, lastOops = '';
function render() {
  if (!watching) note(GAME, st);
  if (!user || !ready() || !st) return; undrawn = false;
  const s = cur(), key = `${st.run}|${st.key}|${st.at}`; if (Ask.on && !(s.type === 'intro' && st.wait)) Ask.close(); // the game went on, from the command center for one
  if (key !== built) { built = key; if (Q.close) Q.close(); waits.forEach(clearGame); waits = []; sfx.stop(!!music(s.type)); crownNow = toTable = null; phaseWas = ''; leave(); arena.clear(true); fx.rain(false); bowing = false; caller.clear(true); seenMsg = ''; lastMask = ''; lastOpen = null; lastRot = null; lastOops = (st.oops || {}).id || ''; document.body.dataset.theme = themeOf(s); document.body.dataset.type = s.type === 'try' ? 'intro' : s.type; document.body.dataset.stake = s.x || (s.bonus ? 3 : ''); build(s); }
  live(s);
  const sight = `${key}|${st.phase}|${st.pg || 0}`; if (sight !== sawNow) { sawNow = sight; requestAnimationFrame(() => { newAt = performance.now(); }); }
  $('where').textContent = where(s); if (document.activeElement !== $('jump')) $('jump').value = cur().key;
  const pages = paged(s), early = beforeTry(), skipName = early ? 'Skip practice' : pages ? 'Skip this' : seat.on ? 'Skip' : 'Skip player'; if ($('skip').textContent !== skipName) $('skip').textContent = skipName;
  document.body.classList.toggle('pretry', early); document.body.classList.toggle('intry', !!s.try); $('skip').hidden = !(early || pages || (s.bonus && X.skips()) || (s.type === 'wheel' && ['spin', 'letter'].includes(st.phase)) || (s.type === 'feud' && ['face', 'choice', 'play', 'pick', 'quick'].includes(st.phase)) || (Q.is(s.type) && Q.skips && Q.skips(st)));
  const no = s.type === 'feud' && !s.fast && !watching ? refused(st) : [], cb = $('counts');
  if (cb) { cb.hidden = !no.length; cb.classList.toggle('fresh', !!undo || shut(st)); if (no.length) { const t = no.length > 1 && (shut(st) || (undo && undo.face)) ? 'Accept an answer?' : `Accept “${clip(no[0].t, 18)}”?`; if (cb._t !== t) { cb._t = t; cb.innerHTML = `<span>${esc(t)}</span><i>${t.startsWith('Accept an') ? 'Accept one?' : 'Accept it?'}</i>`; } } }
  const inNow = joined().length; if (inNow > crowd && sending()) sendingTo(nameOf(joined().pop())); crowd = inNow; // the panel with the apps says who came in
  $('more').hidden = isGuest(GAME) || !['spin', 'letter', 'letters', 'solve', 'face', 'choice', 'quick', 'play', 'steal', 'draw'].includes(st.phase) && !(Q.more && Q.more(st));
  $('hold').hidden = !canHold() || paused(); /* then the big button says Go on */ $('hold').textContent = stopped() ? 'Go on' : 'Pause'; $('pace').hidden = !Q.speed; $('big0').hidden = !seat.on;
  tellDesk(s); desk.render(); count(); label(); turnSeat(st, s, players); const now = `${st.key}|${st.phase}|${st.no}`; if (HELP && helpAt !== now) { helpAt = now; HELP.show(false); }
}
const where = (s) => (s.type === 'lobby' ? 'Lobby' : s.type === 'rule' ? 'How the leaderboard works' : s.type === 'final' ? 'Final' : s.type === 'board' ? (s.game ? 'Leaderboard' : 'Scores so far') : s.type === 'teams' ? 'The teams' : s.try ? 'Practice round' : s.fast ? 'Final round' : s.type === 'ending' ? (Q.wall ? 'The gallery' : 'The winner') : s.bonus ? `${NAMES.wheel} · Bonus round` : s.n ? `${NAMES[s.game]} · ${s.n} of ${s.of}` : NAMES[s.game]);
// The old screen moves toward you and out of focus while the new one arrives from behind it. The wheel game rolls in, the answers game pops in.
function leave() {
  const old = $('stage'); if (!old.children.length) return; old.querySelectorAll('.slam').forEach((e) => e.remove());
  // It keeps the look of its own step while the page around it moves on.
  const look = getComputedStyle(old); ['--soft', '--glass'].forEach((k) => old.style.setProperty(k, look.getPropertyValue(k))); const { theme, type } = document.body.dataset;
  const el = nextScreen(old, 380, { transform: 'scale(1.06)', filter: 'blur(14px)' }); el.removeAttribute('style'); Object.assign(old.dataset, { theme, type }); if (calm) return;
  el.animate([{ opacity: 0, transform: GAME === 'wheel' ? 'translateX(5%) rotate(3deg) scale(.95)' : 'scale(.86)', filter: 'blur(14px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 900, delay: 90, easing: GAME === 'wheel' ? SETTLE : POP, fill: 'backwards' });
}
const roll = (e, n) => { const from = e._n || 0; if (from === n) return; e._n = n; if (calm) { e.textContent = fmt(n); return; } e.dataset.n = n; e.dataset.from = from; countUp([e], 0, 700); };
const nudge = (e) => { if (e && !calm) e.animate([0, -14, 12, -9, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 460, easing: 'ease-out' }); };
const badge = () => { const t = twistOf(GAME, st.tw); return t ? `<span class="tw">${esc(t[0])}</span>` : ''; };
// The headline over the code. Once somebody is in and the game needs more people, it says how many.
const calls = () => { const n = joined().length ? missing() : 0; return watching ? 'You’re in!' : n ? `We need ${n === 1 ? 'one' : n} more` : seat.on ? 'Invite friends' : 'Grab your phone'; };
const introText = (s) => esc((solo() && G[s.game].solo) || (s.game === 'doodle' ? introLine(joined().length, G.doodle) : G[s.game].line));
function build(s) {
  const el = $('stage');
  if (s.type === 'lobby') {
    el.innerHTML = `<div class="lobby"><div class="join"><p class="eyebrow"><b>${NAMES[GAME]}</b> ${packTag().slice(3)}</p><h1 id="calls">${calls()}</h1>${watching ? '<p class="lede">We start soon. Friends can scan this too.</p>' : ''}<div class="qr" id="qr">${qr()}</div><p class="url">${typeIt()}</p><div class="row"><button type="button" id="share">Send the link</button>${seat.on ? '<button type="button" id="tobig">Make this the big screen</button>' : ''}<button type="button" id="ways">Change how we play</button></div>${mine().rounds.length ? '' : '<p class="none" id="none">The rounds didn’t load. Reload this page to try again.</p>'}</div><div class="crowd"><p id="joinCount"></p><div class="arena" id="arena"></div></div></div>`;
  } else if (s.type === 'rule') rules(el); else if (s.type === 'try') buildTry(el);
  else if (s.type === 'intro' && Q.intro) { el.innerHTML = Q.intro(); sfx.play('start'); } else if (s.type === 'intro') {
    el.innerHTML = `<div class="intro ${lookOf(s.game)}"><div class="art">${ART[s.game] || (lookOf(s.game) === 'wheel' ? `<div class="wheel slow">${wheelSVG()}</div>` : `<div class="says">${[0, 1].map((t) => `<div class="t${t}">${crew(t)}</div>`).join('')}</div>`)}</div><div><h1>${NAMES[s.game]}</h1><p class="lede">${introText(s)}</p>${isGuest(s.game) && GUESTS[s.game].steps ? `<ul class="smi">${GUESTS[s.game].steps.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}</div></div>`;
    sfx.play('start');
  } else if (s.type === 'teams') el.innerHTML = `<div class="teams${SIDES[GAME] ? ' sided' : ''}"><h1>${SIDES[GAME] ? 'Pick your team' : 'Meet the teams'}</h1><div class="two" id="two"></div>${SIDES[GAME] ? `<p class="lede">Choose on your phone. ${SIDES[GAME].hint}</p>` : ''}<div class="row"><button type="button" id="shuffle">Shuffle the teams</button></div></div>`;
  else if (Q.is(s.type)) Q.build(el, s);
  else if (s.bonus) X.build(el); else if (s.type === 'ending') (Q.wall ? Q.wall.build : X.ending)(el);
  else if (s.type === 'wheel') {
    el.innerHTML = `<div class="wof${st.tw === 'toss' ? ' cbtoss' : ''}"><div class="left"><p class="eyebrow"><b>${NAMES.wheel}</b> Puzzle ${s.n} of ${s.of}${packTag()}${st.x ? `<span class="tw cbx">${xText(st.x)} prizes</span>` : ''}${badge()}</p><h2 id="hint"></h2><div class="discs" id="discs"></div><p class="talk" id="talk"></p><div class="used" id="used"></div></div>
      <div class="right"><div class="wheelbox"><i class="pin"></i><div class="wheel" id="wheel">${wheelSVG(st.tw, st.x)}</div></div><div class="up" id="up"></div></div></div>`;
  } else if (s.fast) Fast.build(el); else if (s.type === 'feud') {
    el.innerHTML = `<div class="ff"><p class="eyebrow"><b>${NAMES.feud}</b> Round ${s.n} of ${s.of}${packTag()}${badge()}</p><h1 class="q">${esc(st.q)}</h1>${SET}<div class="field"><i class="ffloor"></i><div class="tm t0" id="tm0"><div class="finfo"></div><div class="fam" id="fam0"></div><i class="fdesk"></i></div><div class="bb"><svg class="bulbs" aria-hidden="true"><rect/><rect class="o"/></svg><div class="slots" id="slots" style="--n:${st.slots}">${Array.from({ length: st.slots }, (_, i) => `<div class="slot" id="s${i}" style="--r:${i}"><i>${i + 1}</i><b></b><em></em></div>`).join('')}</div><div class="fmid" id="mid"></div></div><div class="tm t1" id="tm1"><div class="finfo"></div><div class="fam" id="fam1"></div><i class="fdesk"></i></div></div><div class="foot"><p class="talk" id="talk"></p><button id="counts" class="accept" type="button" hidden title="It means the same as one on the board"></button><div class="bank"><b id="bank">0</b></div></div></div>`;
  } else if (s.type === 'board') scores(el, s); else if (s.type === 'final') finale(el);
  if (s.type === 'intro' && !Q.pages && joined().length > 1) reminder(el);
  if (s.type === 'intro' && !Q.pages && hasWorld(lookOf(GAME))) onWorld(el.querySelector('.intro'), lookOf(GAME));
}

/* ---------- the leaderboard: every game counts the same (night.js) ---------- */
const teamsIn = (g) => g === 'feud' || !!SIDES[g];
const same = (n) => `Every game counts the same: ${ladder(n, G.night, fmt)}.`;
// The whole idea on one page, with only as many places as there are people.
function rules(el) {
  const n = joined().length, two = teamsIn(GAME), top = two ? 2 : Math.min(3, n);
  el.innerHTML = `<div class="rule"><h1>Every game counts the same</h1><div class="rulers">${Array.from({ length: top }, (_, i) => `<div class="ruler" style="--i:${i}"><i>${medal(i + 1)}</i><span>${nth(i + 1)} place</span><b>${fmt(payOf(i + 1, G.night))}</b></div>`).join('')}</div><p class="lede">${two ? 'Everybody on a team gets the same.' : n > 3 ? 'Everybody else who plays gets points too.' : 'It doesn’t matter if you win by a lot or a little.'}<br><b>Most points after the last game wins the night.</b></p></div>`;
  sfx.play('start');
}
const reminder = (el) => { if (!st || net.now() - st.t0 > 6e5 || !Object.keys(night('').games).some((g) => g !== GAME)) return; const p = document.createElement('p'); p.className = 'worth'; p.innerHTML = `🏆 <span>${same(teamsIn(GAME) ? 2 : joined().length)}</span>`; el.querySelector('.intro .lede').after(p); };
// After a game: first how it finished and what that pays, then the leaderboard with those points added. In the middle of a game (going) it's how it stands so far, and the leaderboard is one button away.
function scores(el, s) {
  const going = !!st.going, g = s.game || (going ? GAME : ''), R = night('').games[g], T = night(g), old = Object.keys(T.games).some((x) => x !== g && !T.games[x].alone && !T.games[x].none);
  const show = !!g && !!R && T.on && !R.alone && !R.none, ms = (G.night.seconds + (joined().length > G.auto.many ? G.auto.manyMore : 0)) * 1000, left = ms - (net.now() - st.t0);
  const table = () => {
    toTable = null; const now = T.on ? ranking(players, going ? T.points : night('').points) : ranking(players, points), top = now.filter((r) => r.score && r.place === 1), none = !!g && !!R && T.on && R.none;
    // A team that wins has everybody at the same points. That's no tie, that's a team in front.
    const front = g && R && R.rows && teamsIn(g) && top.length > 1 ? [0, 1].find((t) => { const L = R.rows.filter((r) => r.team === t && players[r.pid]); return L.length === top.length && L.every((r) => top.some((x) => x.pid === r.pid)); }) : undefined;
    const Wn = g && R && R.rows && ((meta.win || {})[g] || {}).n, lead1 = Wn && top.length > 1 && R.rows.find((r) => r.pid === top[0].pid), crewUp = lead1 && top.every((x) => (R.rows.find((r) => r.pid === x.pid) || {}).team === lead1.team) ? Wn[lead1.team] : ''; // a game with more than two teams says their names itself
    const more = s.key === 'now' ? '' : (g !== 'wheel' || new Set(Object.keys(points).filter((k) => points[k]).map(gameAt)).size > 1) ? '<button type="button" data-go="final">Crown the winner</button>' : '';
    const line = !T.on ? '' : none ? `Nobody scored in ${NAMES[g]}, so it doesn’t count.` : front !== undefined ? `${(SIDES[g] ? SIDES[g].team(front) : team(front)).name} leads the night! One more game can change that.` : crewUp ? `${esc(crewUp)} leads the night! One more game can change that.` : top.length > 1 && joined().length > 1 ? 'It’s a tie at the top! One more game can settle it.' : 'Most points after the last game wins the night.';
    el.innerHTML = `<div class="board"><p class="eyebrow">${going ? `Without ${NAMES[g]}, which isn’t over yet` : g ? `After ${NAMES[g]}` : 'So far'}</p><h1>Leaderboard</h1>${line ? `<p class="line">${line}</p>` : ''}<div class="bars" id="bars"></div><div class="row"><button type="button" data-home>Pick another game</button>${s.key !== 'now' && g === GAME && over() ? `<button type="button" data-again>Play ${NAMES[g]} again</button>` : ''}${more}</div></div>`;
    bars($('bars'), now, show && !going ? { was: ranking(players, T.points), got: R.rows } : null);
  };
  if (!show || st.cut || (!going && left < 1000)) return table();
  const teams = teamsIn(g), L = R.rows.filter((r) => players[r.pid]), pays = (r) => `<em class="pay">+${fmt(r.pay)}</em>`;
  const card = (t) => { const P = L.filter((r) => r.team === t), place = ((meta.win || {})[g] || { p: [1, 1] }).p[t], X = team(t); return { place, h: `<div class="tcard t${t} won${place}"><h2>${X.crew}<span>${X.name}</span></h2><p><b>${medal(place)} ${nth(place)}</b>${P.length ? `<em class="pay">+${fmt(payOf(place, G.night))}${P.length > 1 ? '<small>each</small>' : ''}</em>` : ''}</p><div>${P.map((r) => `<span>${who(r.pid)}</span>`).join('') || '<span>The computer</span>'}</div></div>` }; };
  el.innerHTML = `<div class="board ends"><p class="eyebrow">${going ? 'If it ended now' : 'Points for the leaderboard'}</p><h1>${going ? `${NAMES[g]} so far` : `How ${NAMES[g]} finished`}</h1><p class="line">${same(teams ? 2 : L.length)}</p>${teams ? `<div class="two" data-of="${g}">${[0, 1].map(card).sort((a, b) => a.place - b.place).map((c) => c.h).join('')}</div>` : `<div class="bars" id="bars">${L.map((r, i) => `<div class="bar p${r.zero ? 0 : r.place}" style="--i:${i}"><span class="pl">${r.zero ? '' : nth(r.place)}</span><span class="bn">${who(r.pid)}</span><small>${fmt(r.raw)}<span> in ${NAMES[g]}</span></small>${pays(r)}</div>`).join('')}</div>`}<div class="row">${going && !old ? '' : '<button type="button" data-table>See the leaderboard</button>'}</div></div>`;
  if (!teams) grid($('bars'), L.length); sfx.play('climb'); toTable = () => { sfx.play('start'); fadeFrom(el.firstElementChild, { ms: 320, to: { transform: 'scale(1.04)', filter: 'blur(12px)' } }); table(); };
  if (going) { if (!old) toTable = null; } else later(left, () => toTable && toTable());
}
// Everyone's on it. Up to five names stand in one column in big letters. Past ten it gets more columns and smaller type.
function grid(box, n) { const cols = n > 20 ? 3 : 2; box.classList.toggle('lots', n > 10); box.classList.toggle('few', n < 6); box.style.setProperty('--cols', cols); box.style.setProperty('--rows', Math.max(5, Math.ceil(n / cols))); box.style.setProperty('--tall', Math.ceil(n / 2)); }
// add = { was: the leaderboard before this game, got: what the game paid }. The names start in their old places with their old points, and then move to the new ones.
function bars(box, rk, add) {
  const max = Math.max(1, ...rk.map((r) => r.score)); grid(box, rk.length);
  const was = add && !calm ? Object.fromEntries(add.was.map((r) => [r.pid, r])) : null, got = add ? Object.fromEntries(add.got.map((r) => [r.pid, r.pay])) : {};
  box.innerHTML = rk.map((r, i) => `<div class="bar p${r.score ? r.place : 0}${document.body.dataset.me === r.pid ? ' me' : ''}" style="--i:${was ? 0 : i}"><span class="pl">${r.place}</span><span class="bn">${who(r.pid)}</span>${add ? `<em class="pay">${got[r.pid] ? `+${fmt(got[r.pid])}` : ''}</em>` : ''}<b data-n="${r.score}" data-from="${was ? (was[r.pid] || { score: 0 }).score : 0}">${was ? fmt((was[r.pid] || { score: 0 }).score) : 0}</b><u><i style="width:${r.score / max * 100}%"></i></u></div>`).join('') || '<p class="lede">Nobody has joined yet.</p>';
  if (!was) { countUp(box.querySelectorAll('[data-n]')); sfx.play('climb'); return; }
  const E = [...box.children], spots = E.map((e) => [e.offsetLeft, e.offsetTop]), from = add.was.map((r) => r.pid);
  E.forEach((e, i) => { const [x, y] = spots[from.indexOf(rk[i].pid)] || spots[i], at = `translate(${x - spots[i][0]}px,${y - spots[i][1]}px)`; e.style.animation = 'none'; e.animate([{ transform: at }, { transform: 'none' }], { duration: 1300, delay: 1700, easing: SETTLE, fill: 'backwards' }); });
  countUp(box.querySelectorAll('[data-n]'), 700, 1300); later(700, () => sfx.play('climb'));
}
// Third, second and the winner, as big as the screen (winner.js).
const Winner = makeWinner({ av, calm, later: (ms, f) => later(ms, f), sfx: (n) => sfx.play(n), drum: (ms) => sfx.roll(ms), rain: (on) => fx.rain(on), cannons: (...a) => cannons(...a), boom: (...a) => boom(...a), crown: () => crownNow && crownNow(), teamOf: (W) => (GAME === 'feud' && W.length > 1 && W.every((r) => teamOf(r.pid) !== undefined && teamOf(r.pid) === teamOf(W[0].pid)) ? teamNames()[teamOf(W[0].pid)] : '') });
function finale(el) {
  const show = Winner.build(el, ranking(players, night('').points)); if (!show) return;
  crownNow = () => { waits.forEach(clearGame); waits = []; crownNow = null; show.crown(); };
  if (st.cut || calm || net.now() - st.t0 > FINALE - 1000) return crownNow(); show.start();
}

// Gems drift by at their own pace, nearer ones bigger and softer, with a glint here and there. Bubbles pop up around the edges, like a room full of answers.
// Three shapes for the waiting screens of each game where everybody walks around, 100 by 100.
const SHAPES = {
  ...GUEST_SHAPES,
  simmer: ['M14 44H86V72Q86 90 68 90H32Q14 90 14 72zM4 48H12V60H4zM88 48H96V60H88zM12 38Q14 22 44 20V12H56V20Q86 22 88 38z', 'M50 4Q56 26 72 40 86 54 80 72 72 94 50 94 28 94 20 74 14 56 28 42 32 54 40 56 34 30 50 4z', 'M50 6A22 26 0 0 1 60 54L58 94H42L40 54A22 26 0 0 1 50 6z'],
  tide: ['M50 6Q80 44 80 64A30 30 0 0 1 20 64Q20 44 50 6z', 'M48 12Q62 0 68 18 74 32 88 28 100 38 86 50 74 58 90 72 88 90 68 80 56 74 52 92 38 102 34 82 30 70 14 76 0 66 14 54 26 46 12 32 16 14 32 24 42 28 48 12z', 'M4 70Q20 20 58 18 88 20 92 48 78 34 66 44 58 56 72 70 84 80 96 78V92H4z'],
  movers: ['M8 30L50 12 92 30V78L50 94 8 78zM46 42V86L16 74V32zM84 32L54 42V86L84 74z', 'M22 30Q22 16 36 16H64Q78 16 78 30V46H34V58H66V46H92Q96 46 96 52V78H88V88H76V78H24V88H12V78H4V52Q4 46 8 46H22z', 'M4 26H60V70H4zM64 38H82L96 54V70H64zM20 74A9 9 0 1 0 20.100 74zM78 74A9 9 0 1 0 78.100 74z'],
  heist: ['M50 6A26 26 0 0 1 64 54L74 94H26L36 54A26 26 0 0 1 50 6z', 'M26 14H74L96 40 50 92 4 40zM30 22L18 38H34zM70 22L82 38H66zM42 22H58L62 38H38z', 'M62 8A44 44 0 1 0 92 74 36 36 0 0 1 62 8z'],
  shove: ['M50 4A46 46 0 1 0 50.100 4zM50 34A16 16 0 1 1 49.900 34z', 'M50 2L60 26 84 12 76 38 100 48 76 60 86 86 60 74 50 98 40 74 14 86 24 60 0 48 24 38 16 12 40 26z', 'M50 24Q70 26 72 46L96 58Q88 74 50 74 12 74 4 58L28 46Q30 26 50 24z'],
  snatch: ['M14 6H22V96H14zM26 10Q44 0 58 10 74 20 92 10V54Q74 64 58 54 44 44 26 54z', 'M50 26A24 24 0 1 0 50.100 26zM46 2H54V18H46zM46 82H54V98H46zM2 46H18V54H2zM82 46H98V54H82zM13 19L19 13 30 24 24 30zM70 76L76 70 87 81 81 87zM81 13L87 19 76 30 70 24zM24 70L30 76 19 87 13 81z', 'M62 8A44 44 0 1 0 92 74 36 36 0 0 1 62 8z']
};
$('deco').innerHTML = GAME === 'bingo' ? [[-5, 66, 17, 0], [92, 76, 18, 1], [95, 5, 12, 2, 1], [22, -14, 13, 3, 1], [58, 92, 15, 4]].map(([x, y, s, k, far], i) => `<i class="bob5${far ? ' far' : ''}" style="--x:${x}%;--y:${y}%;--s:${s};--t:${6 + i % 3 * 2}s;--d:${-i * 1.7}s">${flower(k)}</i>`).join('') + drift(8, true)
  : GAME === 'tempo' ? [[-6, 58, 24], [78, -14, 30], [88, 66, 14], [30, 84, 12], [18, -8, 11]].map(([x, y, s], i) => `<i class="ring" style="--x:${x}%;--y:${y}%;--s:${s};--t:${20 + i * 14}s"></i>`).join('')
  : GAME === 'shade' ? Array.from({ length: 12 }, (_, i) => `<i class="sq${i === 7 ? ' o' : ''}" style="--x:${[-3, 6, 15, -3, 6, 88, 97, 79, 88, 97, 88, 97][i]}%;--y:${[72, 72, 88, 88, 88, -4, -4, -4, 12, 12, 28, 28][i]}%;--s:8"></i>`).join('')
  : GAME === 'doodle' ? [[31, 74, 12, 0], [86, 4, 13, 1], [48, 84, 10, 2], [70, 74, 12, 3], [26, -3, 10, 4], [93, 54, 11, 5], [58, 5, 8, 0]].map(([x, y, s, n], i) => `<i class="dood" style="--x:${x}%;--y:${y}%;--s:${s};--t:${9 + i % 3 * 3}s;--d:${-i * 2.3}s"><svg viewBox="0 0 100 100">${DOODLES[n].d.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg></i>`).join('')
  : GAME === 'ruse' ? [[4, 66, 17, 1], [84, 6, 15, 3], [44, 86, 12, 0], [92, 58, 13, 2], [24, -4, 11, 4], [64, -5, 9, 5]].map(([x, y, s, n], i) => `<i class="rm" style="--x:${x}%;--y:${y}%;--s:${s};--t:${11 + i * 2}s;--d:${-i * 3.1}s">${mask(n)}</i>`).join('')
  : GAME === 'differ' ? [[-7, 60, 26], [84, -12, 24], [90, 70, 17], [36, 88, 13], [22, -9, 12]].map(([x, y, s], i) => `<i class="dfr" style="--x:${x}%;--y:${y}%;--s:${s};--t:${9 + i * 2}s;--d:${-i * 2.6}s"></i>`).join('')
  : GAME === 'seek' ? [[8, 20], [34, 12], [62, 16], [22, 9], [78, 24]].map(([y, s], i) => `<i class="far6" style="--x:0%;--y:${y}%;--s:${s};--t:${46 + i * 13}s;--d:${-i * 17 - 9}s"></i>`).join('')
  : SHAPES[GAME] ? [[-4, 66, 18, 0], [84, 3, 16, 1], [43, 82, 11, 2], [92, 60, 14, 0], [25, -7, 11, 1], [64, 90, 8, 2], [57, 3, 8, 0]].map(([x, y, s, k], i) => `<i class="shp" style="--x:${x}%;--y:${y}%;--s:${s};--t:${9 + i % 3 * 3}s;--d:${-i * 2.3}s"><svg viewBox="0 0 100 100"><path d="${SHAPES[GAME][k]}"/></svg></i>`).join('')
  : isDirect(GAME) ? ''
  : lookOf(GAME) === 'wheel'
  ? [0, 4, 11, 9, 1, 3, 5, 7, 10].map((n, i) => { const near = i % 3; return `<i class="drift" style="--y:${[4, 78, 40, 88, 16, 62, 30, 70, 52][i]}%;--s:${[3.4, 5.5, 9][near]};--b:${[0, .12, .4][near]};--t:${[80, 60, 44][near]}s;--d:${-i * 9.7}s">${WEDGES[n].f}</i>`; }).join('')
    + [[1, 34], [31, 90], [53, 24], [58, 70], [61, 2], [83, 46], [94, 82], [40, 52]].map(([x, y], i) => `<i class="glint" style="--x:${x}%;--y:${y}%;--s:${2.4 + i % 3};--t:${4 + i % 4}s;--d:${-i * 1.3}s"></i>`).join('')
  : [[2, 78, 9], [90, 6, 11, 1], [44, 3, 6], [36, 82, 7, 1], [86, 74, 10, 1], [57, 88, 5], [50, 44, 5, 1], [95, 42, 6, 1]].map(([x, y, s, r], i) => `<i class="bub${r ? ' r' : ''}" style="--x:${x - (r ? 6 : 0)}%;--y:${y}%;--s:${s};--t:${9 + i % 3 * 2}s;--d:${-i * 2.7}s"></i>`).join('');

// The host renames a team right on its card. Players do it on their phones (phone.js).
function nameTeam(t) {
  const h = document.querySelector(`.tcard.t${t} h2`), box = h && h.querySelector('span'); if (!box || h.querySelector('input')) return; const i = document.createElement('input'); i.maxLength = 22; i.value = teamNames()[t]; i.setAttribute('aria-label', 'Team name'); box.replaceChildren(i); i.focus(); i.select(); let over = false;
  const end = (keep) => { if (over) return; over = true; if (keep) { if (rename(t, i.value)) sfx.play('pop'); } i.remove(); $('two')._h = ''; schedule(); }; i.onblur = () => end(true); i.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); };
}

/* the parts that move */
let lastMask = '', lastRot = null, lastOpen = null, out = '', guests = null;
function live(s) {
  const T = st.phase === 'twist' && twistOf(GAME, st.tw), shown = $('twist'); $('stage').classList.toggle('twisting', !!T);
  if (T && !shown) { const e = document.createElement('div'); e.id = 'twist'; e.className = 'twist'; e.innerHTML = `<p>${s.type === 'wheel' ? climbLine(s) : st.tw === 'chaos' && GAME === 'feud' ? 'Last round' : GAME === 'heist' ? (s.n < s.of ? 'This mansion is chaos' : 'The last mansion is chaos') : 'This round has a twist'}</p><h1>${esc(T[0])}</h1><p>${esc(st.all ? plural(T[1]) : T[1])}</p>`; $('stage').append(e); if (GAME === 'feud' && st.tw !== 'chaos' && net.now() - st.t0 < 1500) rollName(e.children[1], Object.values(F.twists).map((x) => x[0]), T[0], { calm, tick: () => sfx.play('tick'), done: () => { sfx.play('start'); boom('#twist h1', 70, 1.8); } }); else { sfx.play('start'); if (st.tw === 'chaos') { sfx.play('horn'); later(500, () => sfx.play('cheer')); } later(350, () => boom('#twist h1', 70, 1.8)); } } else if (!T && shown) { fadeFrom(shown, { ms: 320, to: { transform: 'scale(1.06)', filter: 'blur(14px)' } }); shown.remove(); }
  if (T) return; if (s.type === 'final' && st.cut && crownNow) crownNow(); if (s.type === 'board' && st.cut && toTable) toTable();
  // The round makes way for its results. Easel, Ruse and Glint keep their screen and change only what's different.
  if (Q.is(s.type) && !['doodle', 'ruse', 'toss', ...DIRECT].includes(s.type) && st.phase === 'done' && phaseWas && phaseWas !== 'done') fadeFrom($('stage').firstElementChild, { ms: 380, rise: 420 });
  if (s.type === 'seek' && phaseWas === 'show' && st.phase === 'look') fadeFrom($('skv'), { ms: 450 }); // the picture goes to another part of the scene
  phaseWas = st.phase;
  if (s.type === 'lobby') {
    const L = joined(); if (guests && L.some((p) => !guests.has(p))) sfx.joins(L.length); else if (guests && L.length < guests.size) sfx.play('bye'); guests = new Set(L);
    $('joinCount').textContent = L.length ? `${L.length} in` : 'Waiting for the first player'; if ($('calls').textContent !== calls()) $('calls').textContent = calls();
    arena.set($('arena'), L.map((pid) => ({ id: pid, cls: 'pill bbp', html: out === pid ? `<b>Click again to remove ${nameOf(pid)}</b>` : `<i>${av(players[pid], 'move')}</i><b>${nameOf(pid)}</b>` })));
  }
  if (s.type === 'intro' && st.wait && !Q.intro) { const e = document.querySelector('#stage .intro .lede'), h = introText(s); if (e && e._h !== h) { if (e._h) e.innerHTML = h; e._h = h; } } // somebody came in while it waits
  if (s.type === 'teams') { const h = [0, 1].map(team).map((t, i) => `<div class="tcard t${i}"><h2>${t.crew}<span>${t.name}</span>${SIDES[GAME] ? '' : `<button type="button" class="ren" data-name="${i}" aria-label="Rename ${t.name}" title="Rename"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19ZM14 6.500l3.500 3.500"/></svg></button>`}<small>${side(i).length}</small></h2><div class="tbobs" style="--c:${side(i).length}">${side(i).map((p) => `<button type="button" data-swap="${esc(p)}" title="Click to switch sides">${av(players[p], 'move', tint(i))}<b>${nameOf(p)}</b></button>`).join('')}</div></div>`).join(''), b = $('two'); if (b._h !== h && !b.querySelector('input')) { b._h = h; b.innerHTML = h; } }
  if (s.try) { liveTry(); fitTry(); } if (s.bonus) X.live(); else if (s.type === 'wheel') liveWheel();
  if (s.fast) Fast.live(); else if (s.type === 'feud') liveFeud();
  if (Q.is(s.type)) Q.live(s); else if (s.type === 'ending' && Q.wall) Q.wall.live(); if (s.type === 'intro' && Q.pages) Q.pages();
}
const talk = (h, cls = '') => { const e = $('talk'); if (!e || e._h === h) return; e._h = h; e.innerHTML = h; e.className = `talk ${cls}`; if (!calm) e.animate([{ transform: 'translateY(.5em)', opacity: 0, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 600, easing: SETTLE }); };

// The answer, on round tiles. Words stay whole, and the tiles are as big as the space allows.
function discs(mask) {
  const box = $('discs'), words = mask.split(' '), long = Math.max(...words.map((w) => w.length));
  const W0 = box.clientWidth, H0 = box.clientHeight; let best = null;
  for (let c = long; c <= Math.max(long, 18); c++) {
    const rows = [[]]; let n = 0; words.forEach((w) => { if (n && n + 1 + w.length > c) { rows.push([]); n = 0; } rows[rows.length - 1].push(w); n += (n ? 1 : 0) + w.length; });
    const wide = Math.max(...rows.map((r) => r.join(' ').length)), z = Math.min(W0 / wide, H0 / rows.length, 150); if (!best || z > best.z) best = { z, rows };
  }
  let i = 0; box.style.setProperty('--z', `${Math.floor(best.z)}px`);
  box.innerHTML = best.rows.map((r) => `<div>${r.map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : c === '•' ? 'off czdim' : /[A-Z0-9]/.test(c) ? 'on' : 'mark'}" data-i="${i++}">${c === '_' || c === '•' ? '' : esc(c)}</i>`).join('')}</span>`).join('')}</div>`).join('');
}
// The clue and the letters are filled in after the first draw, and take some of the tiles' space. So the tiles are fitted again.
const refit = new ResizeObserver(() => { if (st && st.mask && lastMask && $('discs')) discs(boardOf(st)); });
let ticking = 0;
function turnWheel() {
  const e = $('wheel'); if (st.rot === lastRot) return; const first = lastRot === null; lastRot = st.rot; e.style.transform = `rotate(${st.rot || 0}deg)`;
  const gone = net.now() - st.t0; if (st.phase !== 'turning' || (first && gone > 3000) || calm) return;
  const a = e.animate([{ transform: `rotate(${st.from}deg)` }, { transform: `rotate(${st.rot}deg)` }], { duration: 3500, easing: 'cubic-bezier(.13,.62,.12,1)' }); if (first) a.currentTime = gone;
  const pin = document.querySelector('.pin'), id = ++ticking; let was = null;
  const look = () => { if (id !== ticking || a.playState !== 'running' || !e.isConnected) return; const m = new DOMMatrix(getComputedStyle(e).transform), d = Math.floor((Math.atan2(m.b, m.a) * 180 / Math.PI + 375) / 30); if (was !== null && d !== was) { sfx.play('clack'); pin.animate([{ transform: 'rotate(-16deg)' }, { transform: 'none' }], 110); } was = d; gameFrame(look); }; look();
}
// A letter that isn't in the answer: it comes up big, and a red X lands beside it, so the letter stays readable.
const notThere = (l) => `<span class="tile">${l}<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 30 70 70M70 30 30 70"/></svg></span><em>There’s no ${l}</em>`;
// The tiles, and the letters that just turned over. Carat's puzzles and its bonus round both use it.
function tiles() {
  const board = boardOf(st);
  if (board !== lastMask) {
    const old = lastMask || (st.phase === 'done' && st.was) || ''; discs(board); if (!lastMask) { refit.disconnect(); refit.observe($('discs')); }
    if (old && old.length === board.length && !calm) {
      const flat = board.replace(/ /g, ''), was = old.replace(/ /g, ''), off = (c) => c === '_' || c === '•', fresh = [...flat].map((c, i) => (was[i] !== c && !off(c) && !(was[i] === '•' && st.phase !== 'done') ? i : -1)).filter((i) => i >= 0), gap = st.phase === 'done' ? 45 : 260;
      fresh.forEach((i, n) => { const e = document.querySelector(`#discs [data-i="${i}"]`); e.animate([{ transform: 'scale(.4)', opacity: 0, filter: 'blur(8px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 900, delay: n * gap, easing: POP, fill: 'backwards' }); if (st.phase !== 'done') later(n * gap, () => (cur().type === 'toss' ? sfx.rising(1 - (board.match(/_/g) || []).length / flat.length) : sfx.play('ding'))); });
    }
    lastMask = board;
  }
}
// What it says above a puzzle's twist: how far along the game is, and when the prizes go up.
const climbLine = (s) => { const was = (steps[at(s.key) - 1] || {}).x || 1, last = s.n === s.of; return last ? `The last puzzle. ${s.x > 1 ? `Every prize is ${xText(s.x).toLowerCase()}` : ''}` : s.x > was ? `Puzzle ${s.n}. From here on, every prize is ${xText(s.x).toLowerCase()}` : `Puzzle ${s.n} of ${s.of}`; };
function liveWheel() {
  $('hint').textContent = st.hint;
  tiles();
  if ((st.x || 1) !== ($('wheel')._x || cur().x || 1)) { $('wheel')._x = st.x; $('wheel').innerHTML = wheelSVG(st.tw, st.x); document.body.dataset.stake = Math.min(3, st.x || 1); const b = document.querySelector('.wof .cbx') || $('discs').parentNode.querySelector('.eyebrow').insertAdjacentElement('beforeend', Object.assign(document.createElement('span'), { className: 'tw cbx' })); b.textContent = `${xText(st.x)} prizes`; }
  Shake.paint(); turnWheel(); $('wheel').parentNode.classList.toggle('hot', st.phase === 'turning');
  const tried = (l) => `<i class="${!st.used.includes(l) ? '' : st.mask.includes(l) ? 'x' : 'x no'}">${l}</i>`, u = `${[...'BCDFGHJKLMNPQRSTVWXYZ'].map(tried).join('')}<u></u>${[...VOWELS].map(tried).join('')}`; if ($('used')._h !== u) { $('used')._h = u; $('used').innerHTML = u; }
  const m = st.msg || {}, w = WEDGES[st.wedge], sig = `${st.no}.${st.sp}.${st.phase}.${m.k || ''}`, fresh = sig !== seenMsg, got = (points[cur().key] || {})[st.turn] || 0; seenMsg = sig;
  const P = m.pid ? `<b>${who(m.pid)}</b>` : '';
  const plus = `${m.hot ? `, plus the treasure: <strong>${fmt(m.hot)}</strong>` : ''}`;
  const T = { hit: `<strong>${m.n} ${m.l}${m.n > 1 ? '’s' : ''}</strong> ${m.pay ? `${P} earns ${fmt(m.pay)}` : m.cost ? `${P} paid ${fmt(m.cost)}` : `free for ${P}`}${plus}`, miss: `There’s no <strong>${m.l}</strong>. ${m.cost ? `${P} paid ${fmt(m.cost)}. ` : ''}Turn passes`, slow: `${P} ran out of time`, fake: `It’s a fake! ${P} loses the turn`, bonk: `Bonk! ${P} loses ${m.n ? `${fmt(m.n)} points` : 'the turn'}`, solved: `${P} solved it for ${fmt(m.pay)}${m.hot ? ', treasure and all' : ''}!`, last: `${P} finished it with <strong>${m.l}</strong>${m.pay ? ` and earns ${fmt(m.pay)}` : ''}${plus}!`, gone: 'That’s the answer', shook: m.c ? shakeSays(m)[1] : '' };
  const X = Object.entries(points[cur().key] || {}).filter(([p, v]) => v > 0 && players[p]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (st.phase === 'shake') talk(''); else if (st.phase === 'said' || st.phase === 'done') talk(T[m.k] || '', { hit: 'good', solved: 'good', last: 'good', shook: 'good', miss: 'bad', fake: 'bad', bonk: 'bad' }[m.k]);
  else if (st.phase === 'toss') talk('Know it? Type it on your phone. <b>First one wins</b>');
  else if (!st.turn) talk('Waiting for players'); else talk(st.phase === 'spin' ? `<b>${who(st.turn)}</b>, ${st.sp > 1 ? `spin again! ${st.sp} of ${spins()}` : 'spin!'}` : st.phase === 'turning' ? 'Round and round…' : `${w.f} <strong>${wedgeTag(w, st.tw, st.x)}</strong> <b>${who(st.turn)}</b>, pick a letter`);
  if (fresh) {
    if (st.phase === 'spin' && st.sp === 1) sfx.play('lead');
    if (st.phase === 'letter') sfx.play('open');
    if (m.k === 'slow') sfx.play('time'); if (m.k === 'miss') { sfx.play('nope'); slam($('stage'), notThere(m.l), 1500, 'absent'); later(300, () => nudge($('discs'))); } if (m.k === 'fake') { sfx.play('nope'); slam($('stage'), w.f, 1300); } if (m.k === 'bonk') { sfx.play('bonk'); slam($('stage'), w.f, 1300); }
    if (m.k === 'hit') shine($('wheel'), 34);
    if (m.hu && st.phase === 'said') later(650, () => sfx.play('sparkle'));
    if (m.hot && m.k !== 'solved') later(900, () => { sfx.play('bells'); slam($('stage'), `${WEDGES[9].f}<em>+${fmt(m.hot)}</em>`, 1700, 'cbhot'); later(150, () => boom('.slam.cbhot b', 90, 2)); });
    if (m.k === 'solved' || m.k === 'last') { shine($('discs'), 90); sfx.play('toot'); later(700, () => sfx.play('bells')); boom('#discs', 120, 2.2); later(350, () => boom('#wheel', 70, 1.8)); }
  }
  // A new turn fills the screen for a moment. Playing alone it's always yours, so nobody needs telling.
  if (st.turn && players[st.turn] && st.phase === 'spin' && st.sp === 1 && joined().length > 1) { const n = line(joined().filter((p) => p !== st.turn))[0]; caller.call({ key: `${st.key}|${st.at}|${st.no}`, face: av(players[st.turn], 'cheer'), name: nameOf(st.turn), line: n ? `You’re up! Then ${nameOf(n)}` : 'You’re up!' }, net.now() - st.t0 > 1500); } else if (st.phase !== 'spin') caller.clear(true);
  const o = st.oops; if (o && o.id !== lastOops) { lastOops = o.id; toast(`${who(o.pid)} guessed “${esc(o.text)}”. Nope!`); sfx.play('nope'); }
  const L = st.turn ? line(joined().filter((p) => p !== st.turn)).slice(0, 3) : [];
  const up = $('up').querySelector('[data-pts]'), had = up ? up._n || 0 : 0;
  const h = st.phase === 'toss' ? `<div class="cbworth"><small>First to type it wins</small><b>${fmt(tossWorth(st))}</b></div>` : st.phase === 'done' ? `<h3>This puzzle</h3>${X.map(([p, v]) => `<p><span>${who(p)}</span><b>${fmt(v)}</b></p>`).join('') || '<p>Nobody scored</p>'}` : st.turn && players[st.turn] ? sign({ face: av(players[st.turn]), name: nameOf(st.turn), side: '<b class="tsp" data-pts></b>', next: L.length && !(m.hu && st.phase === 'said') ? L.map(who).join(', ') : '' }) + (m.hu && st.phase === 'said' ? `<p class="tsx hkw"><b>+${fmt(Hunch.worth(st))}</b> ${m.hu.length > 1 ? m.hu.slice(0, 6).map((p) => av(players[p])).join('') : who(m.hu[0])} ${m.hu.length > 6 ? `and ${m.hu.length - 6} more ` : ''}<span>guessed it</span></p>` : '') : '';
  if ($('up')._h !== h) { const same = $('up')._who === st.turn; $('up')._h = h; $('up')._who = st.turn; $('up').innerHTML = h; const b = $('up').querySelector('[data-pts]'); if (b) { b._n = same ? had : 0; b.textContent = fmt(b._n); } if (!same && !calm && $('up').firstChild && st.phase !== 'done') $('up').firstChild.animate([{ transform: 'translateY(40%) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, easing: SETTLE }); }
  const pts = $('up').querySelector('[data-pts]'); if (pts) roll(pts, got); // the points of this puzzle
}
// Winning throws light, the way a cut stone does: rays open behind the spot, turn a little, and fade.
function shine(at, size) {
  if (!at || calm) return; const r = at.getBoundingClientRect(), e = document.createElement('div'); e.className = 'shine'; e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--w:${size}`; $('stage').append(e);
  e.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(0)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translate(-50%,-50%) scale(1) rotate(40deg)', opacity: 0 }], { duration: 1800, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => e.remove();
}
function toast(h) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = h; document.body.appendChild(e); setTimeout(() => e.remove(), 3600); return e; }
function liveFeud() {
  const o = openOf(st), first = lastOpen === null, m = st.msg || {}, sig = `${st.tk}.${st.phase}.${m.k || ''}.${st.x}`, fresh = sig !== seenMsg; seenMsg = sig; let d = 0;
  for (let i = 0; i < st.slots; i++) {
    const e = $(`s${i}`), v = o[`s${i}`], on = e.classList.contains('open');
    if (!v) { if (on) { e.className = 'slot'; e.children[1].innerHTML = e.children[2].textContent = ''; } continue; } if (on) { if (!v.late && e.classList.contains('late')) { e.classList.remove('late'); if (!first) yes(i); } continue; } // accepted after the round
    const wait = first ? 0 : m.k === 'face' ? 900 + d++ * 700 : st.phase === 'done' ? 300 + d++ * 180 : 350; e.classList.add('open');
    const go = () => { e.children[1].textContent = v.text; e.children[2].textContent = v.pts; e.classList.toggle('late', !!v.late); fit(e.children[1]); if (first) return; if (v.late) sfx.play('pop'); else yes(i); if (!calm && v.late) e.animate([{ transform: 'rotateX(-80deg) scale(.96)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 950, easing: POP }); };
    if (wait) later(wait, go); else go();
  }
  lastOpen = o;
  const asked = questionOf(st), qe = document.querySelector('.ff .q'); if (qe._q !== asked.text) { const was = qe._q; qe._q = asked.text; const set = () => { qe.textContent = asked.text; qe.classList.toggle('gone', !!asked.gone); }; if (was === undefined || calm) set(); else { sfx.play(asked.gone ? 'away' : 'open'); qe.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(22px)', transform: 'translateY(-14%) scale(1.06)' }], 700).onfinish = () => { set(); qe.animate([{ opacity: 0 }, { opacity: 1 }], 500); }; } }
  const ph = st.phase === 'hold' ? st.hold.was : st.phase, steal = ph === 'steal' || ['stole', 'kept'].includes(m.k), act = st.phase === 'done' ? st.won : m.k === 'kept' ? m.team : ph === 'face' || st.team === undefined ? -1 : steal ? 1 - st.team : st.team;
  // One more miss and the other family gets its chance: the stage goes red and they start creeping in. During a steal it stays red.
  const edge = !solo() && ['play', 'said'].includes(ph) && st.team !== undefined && !['stole', 'kept'].includes(m.k) && st.go !== 'win' && st.x === misses(st) - 1, B = document.querySelector('.ff').classList;
  B.toggle('hold', st.phase === 'hold'); B.toggle('danger', edge || ph === 'steal'); B.toggle('duel', ph === 'face' || st.phase === 'choice'); B.toggle('joy', ['hit', 'stole', 'won'].includes(m.k) || (m.k === 'face' && m.team >= 0)); middle(ph);
  const me = solo(); document.body.classList.toggle('solo', me); // on your own, it's "you", not a team
  [0, 1].forEach((t) => {
    // Everybody's face, all the time. Out in front: whoever is up, or just was.
    const L = side(t), lead = me ? L[0] : ph === 'face' ? (st.face || [])[t] : m.k === 'face' && m.a ? (m.a[t] || {}).pid : m.k === 'choice' ? (teamOf(m.pid) === t ? m.pid : '') : t === act && !steal && st.phase !== 'done' ? st.turn : '', every = allAnswer(st) && t === act, ok = every ? L.filter(typed) : [];
    const h = `<h3>${team(t).name}</h3>${every ? `<p>${ok.length} of ${around(L).length} answered</p>` : ''}${st.team === t && !['done', 'choice'].includes(st.phase) && m.k !== 'choice' && ph !== 'face' ? `<div class="xs">${Array.from({ length: misses(st) }, (_, k) => k).map((k) => `<u>${k < st.x ? CROSS : ''}</u>`).join('')}</div>` : ''}`, e = $(`tm${t}`);
    if (e._h !== h) { e._h = h; e.firstChild.innerHTML = h; } fit(e.querySelector('h3')); const f = feel(t, act, m); if (e.dataset.feel !== f) e.dataset.feel = f; e.classList.toggle('on', act === t || ph === 'face'); e.classList.toggle('creep', edge && t !== st.team); e.classList.toggle('raid', ph === 'steal' && act === t); e.classList.toggle('won', st.phase === 'done' && st.won === t); drawCrowd($(`fam${t}`), ph === 'face' ? L.filter((p) => p !== lead) : L, players, t, { lead, ok }); // last: on your own, the panel is hidden until it's on
  });
  roll($('bank'), st.bank); troubles(act);
  const short = (t) => ([...t].length > 34 ? `${[...t].slice(0, 32).join('').trim()}…` : t), q = (a) => (a.text ? `“${esc(short(a.text))}”` : 'nothing'), P = m.pid ? `<b>${who(m.pid)}</b>` : '';
  const T = { face: () => `${m.team < 0 ? 'Not on the board. Next two!' : m.luck ? `Coin toss: ${team(m.team).name} plays!` : `${team(m.team).name} wins the face-off!`} ${m.a.filter((a) => a.pid).map((a) => `<b>${nameOf(a.pid)}</b>: ${q(a)}`).join(' &nbsp; ')}`, hit: () => `${m.votes ? `<b>${team(st.team).name}</b>` : P}: ${q(m)}. It’s up there!`, nope: () => `${m.text ? `${P}: ${q(m)}. Not on the board` : `${P || team(st.team).name} ran out of time`}`, dark: () => `${P}’s phone went dark. No miss, somebody else is up`, dup: () => `${q(m)} is already up. ${st.tw === 'all' ? team(st.team).name : P}, try again`, stole: () => `${team(m.team).name} steals it with ${q(m)}!`, kept: () => `${m.text ? `${q(m)}${m.up ? ' was already up. ' : '. Not on the board. '}` : ''}${st.bank ? `${me ? 'You keep' : `${team(m.team).name} keeps`} the points` : 'No points this round'}`, choice: () => (m.pass ? `<b>${nameOf(m.pid)}</b> passes! ${team(m.team).name} has to play` : `<b>${nameOf(m.pid)}</b> wants to play!`), won: () => (m.team < 0 ? 'Nobody takes this one. Here’s the board' : me ? `You found ${fmt(st.bank)} points!` : `${team(m.team).name} takes ${fmt(st.bank)} points each!`) };
  // Whose turn it is. The first one of a round, and the first after the other side takes over, fills the screen.
  const nx = nextUp(); if (nx !== (st.nx || '')) put({ nx: nx || undefined });
  if (st.phase === 'play' && st.tw === 'all') { if (called !== `${st.run}${st.key}${st.at}${st.team}`) { called = `${st.run}${st.key}${st.at}${st.team}`; caller.call({ key: called, face: team(st.team).crew, name: team(st.team).name, line: 'Everybody answers!' }, net.now() - st.t0 > 1500); } } else if (st.phase === 'play' && players[st.turn] && !solo()) { if (called !== `${st.run}${st.key}${st.at}${st.team}`) { called = `${st.run}${st.key}${st.at}${st.team}`; caller.call({ key: called, face: av(players[st.turn], 'cheer'), name: nameOf(st.turn), line: nx ? `You’re up! Then ${nameOf(nx)}` : 'You’re up!' }, net.now() - st.t0 > 1500); } } else caller.clear(true);
  if (st.phase === 'hold') talk(ph === 'face' ? 'Which one is higher?' : ph === 'steal' ? `${team(act).name} says… is it up there?` : 'Is it up there?'); else if (m.k) talk(T[m.k](), { hit: 'good', stole: 'good', choice: 'good', won: m.team < 0 ? '' : 'good', nope: 'bad', kept: st.bank ? 'good' : 'bad' }[m.k]);
  else talk(st.phase === 'choice' ? `<b>${who(st.turn)}</b>, play the board or pass it?` : st.phase === 'face' ? `Face-off! ${st.even ? 'The first right answer' : st.tw === 'flip' ? 'The answer worth more' : st.tw === 'lucky' ? 'The luckier answer' : 'Higher answer'} plays the round` : st.phase === 'steal' ? sign({ face: team(act).crew, name: `${team(act).name}, steal it!`, label: 'Everybody types. The most common answer counts' }) : st.tw === 'all' ? sign({ face: team(act).crew, name: `${team(act).name}, all together!`, label: 'Everybody types. The most common answer counts' }) : sign({ face: av(players[st.turn]), name: nameOf(st.turn), label: solo() ? 'Your answer?' : 'Your turn to answer', next: nx ? who(nx) : '' }));
  if (fresh && !first) {
    if (st.phase === 'hold') sfx.roll(st.limit);
    if (m.k === 'nope' || m.k === 'kept' || (m.k === 'face' && m.a.every((a) => a.i < 0))) { sfx.play('buzz'); later(650, () => sfx.play(m.k === 'kept' && st.bank ? 'cheer' : 'aww')); slam($('stage'), CROSS, 1300, 'no'); nudge($('slots')); }
    if (m.k === 'hit' && st.go === 'win') later(1500, () => { sfx.play('fanfare5'); yell('Clean sweep!', 2100); fx.rain(true); later(2600, () => fx.rain(false)); });
    if (m.k === 'stole') { later(900, () => yell('Stolen!', 1500)); later(1500, () => { sfx.play('till'); coins($(`tm${1 - m.team}`), $(`tm${m.team}`), 26); }); }
    if (m.k === 'dup') sfx.play('time'); if (edge && st.phase === 'play') sfx.play('heart'); else if (st.phase === 'play') sfx.play('hand');
    if (st.phase === 'choice') sfx.play('cue'); if (m.k === 'choice') { sfx.play(m.pass ? 'whoosh' : 'toot'); if (m.pass) later(350, () => sfx.play('gasp')); yell(m.pass ? 'Pass!' : 'Play!', 1500); cannons(m.team === 0, m.team === 1, 40); }
    if (st.phase === 'steal') { sfx.play('horn'); yell('Steal!', 1300); } if (st.phase === 'face') sfx.play('cue');
    // The round is won: whatever nobody found opens first, then the winners take the stage, and then the board comes back.
    if (m.k === 'won') { if (m.team < 0) later(500, () => sfx.play('aww')); else later(d ? 700 + d * 180 : 300, bow); } // whatever is left to open and the bow leave the board at least five of the ten seconds (auto.done in content.js)
  } else if (first && st.phase === 'face' && net.now() - st.t0 < 2000) sfx.play('cue');
}
// Good answers: the row jumps out of the board, the room cheers, and the points fly to the bank.
const cannons = (l, r, n = 60) => { if (calm) return; if (l) fx.cannon(0, n); if (r) fx.cannon(1, n); };
const yell = (t, ms) => slam($('stage'), t, ms, 'yell');
function yes(i) {
  const e = $(`s${i}`), t = st.phase === 'done' ? st.won : st.msg && st.msg.k === 'stole' ? st.msg.team : st.team; sfx.play('yes'); if (calm || !e) return;
  e.style.zIndex = 3; e.animate([{ transform: 'rotateX(-80deg) scale(.96)', filter: 'brightness(1)' }, { transform: 'scale(1.13)', filter: 'brightness(1.5) drop-shadow(0 0 30px #FFD15C)', offset: .24 }, { transform: 'scale(1.1)', filter: 'brightness(1) drop-shadow(0 0 24px #FFD15C)', offset: .7 }, { transform: 'none', filter: 'brightness(1) drop-shadow(0 0 0 transparent)' }], { duration: 1500, easing: 'ease-out' }).onfinish = () => { e.style.zIndex = ''; };
  const f = document.createElement('i'); f.className = 'fflash'; f.style.setProperty('--c', t === 1 ? 'var(--t1)' : 'var(--t0)'); $('stage').append(f); setTimeout(() => f.remove(), 700);
  boom(`#s${i}`, 50, 1.7); cannons(t !== 1, t !== 0, 55); later(450, () => coins(e, $('bank'), 10));
  const best = Math.max(...slots().map((x) => x.pts)); if (((openOf(st)[`s${i}`] || {}).pts === best) && slots().length > 1 && !st.even && st.go !== 'win') later(850, () => { sfx.play('sparkle'); yell(i ? 'Jackpot!' : 'Top answer!', 1500); });
}
// What the waiting team threw. Every page plays each one once, and a reloaded page leaves the old ones alone.
const flown = new Set();
function troubles(act) {
  messIn(st).forEach((m) => {
    const id = `${m.p}${m.t}`; if (flown.has(id)) return; flown.add(id); const foe = m.to === undefined ? act : m.to; if (net.now() - m.t > 2500 || foe < 0) return; const at = (p) => document.querySelector(`:is(.fam .fp,.du>i)[data-p="${p}"]`), up = st.phase === 'face' ? st.face[foe] : st.turn, face = up ? at(up) : document.querySelector(`#fam${foe} .fp`);
    fling(m, { from: m.p ? at(m.p) || $(`tm${1 - foe}`) : null, to: face || $(`tm${foe}`), face, stage: $('stage'), clock: $('timerWrap'), calm, sfx: (n) => sfx.play(n), name: nameOf });
  });
}
let bowing = false;
function bow() {
  if (!st || st.phase !== 'done' || !(st.won >= 0) || !$('mid')) return; bowing = true; sfx.play('fanfare5'); sfx.play('cheer'); cannons(true, true, 110); fx.rain(true); middle('done'); if (st.won === st.team) coins($('bank'), $(`tm${st.won}`), 18);
  [1000, 1900].forEach((ms, k) => later(ms, () => { cannons(k % 2 === 0, k % 2 === 1, 70); sfx.play(k % 2 ? 'cheer' : 'pop'); })); later(2200, () => fx.rain(false)); later(2900, () => { bowing = false; middle('done'); });
}
// What stands in front of the board: the two who face off, or the answer everybody is waiting on.
function middle(ph) {
  const e = $('mid'), hold = st.phase === 'hold', short = (t, n = 44) => esc([...t].length > n ? `${[...t].slice(0, n).join('').replace(/\s+\S*$/, '')}…` : t); let k = '', h = '';
  if (ph === 'face') {
    k = `duel${st.face.join()}`;
    h = `<div class="duo">${[0, 1].map((t) => { const p = st.face[t]; return `<div class="du t${t}"><q></q><i${p ? ` data-p="${esc(p)}"` : ''}>${p ? rival(players[p], t) : ''}</i><div class="fstand"><b>${p ? nameOf(p) : 'Nobody'}</b><small></small></div></div>`; }).join('<strong>VS</strong>')}</div>`;
  } else if (hold) { const a = st.hold.a; k = `ask${st.tk}`; h = `<div class="fask"><i>${av(players[a.pid])}</i><b>“${short(a.text)}”</b></div>`; }
  else if (st.phase === 'choice') { const p = st.turn; k = `pick${p}`; h = `<div class="fpick t${st.team}"><i>${av(players[p])}</i><h2>${nameOf(p)}, play or pass?</h2><div><button type="button" data-choose="play"><b>Play</b><small>Your team finds the rest</small></button><button type="button" data-choose="pass"><b>Pass</b><small>${team(1 - st.team).name} has to do it</small></button></div></div>`; }
  else if (bowing && st.phase === 'done') { k = 'bow'; h = hooray(side(st.won), players, st.won, solo() ? 'Nice round!' : `${team(st.won).name} wins!`, `+${fmt(st.bank)} points${side(st.won).length > 1 ? ' each' : ''}`); }
  if (e._k !== k) { e._k = k; if (k === 'bow') e.classList.add('bow'); else later(350, () => { if (e._k !== 'bow') e.classList.remove('bow'); }); /* faded first, or the winners jump aside */ document.querySelector('.ff').classList.toggle('bows', k === 'bow'); if (h) { e.innerHTML = h; e.classList.add('fup'); if (k === 'bow') lineUp(e); const b = e.querySelector('.fask b'); if (b) squeeze(b); } else e.classList.remove('fup'); }
  if (ph === 'face') [0, 1].forEach((t) => {
    const d = e.querySelectorAll('.du')[t], p = st.face[t], a = hold ? st.hold.A[t] : null, set = a ? !!a.text : !!(p && typed(p)), says = a ? (a.text ? `“${short(a.text, 26)}”` : 'No answer') : '';
    if (set && !d.classList.contains('set') && !hold) sfx.play('pop'); d.classList.toggle('set', set); if (d._q !== says) { d._q = says; d.children[0].innerHTML = says; squeeze(d.children[0]); } const w = set && !hold ? 'Locked in' : ''; if (d.querySelector('small').textContent !== w) d.querySelector('small').textContent = w;
  });
}
// How a family feels right now: hush = they're holding their breath, call = it's their turn to shout, cheer = that went their way, oops = it didn't.
function feel(t, act, m) {
  if (st.phase === 'done') return st.won === t ? 'cheer' : 'oops';
  if (st.phase === 'hold') return st.hold.was === 'face' || act === t ? 'hush' : '';
  if (['face', 'choice', 'play', 'steal'].includes(st.phase)) return st.phase === 'face' || act === t ? 'call' : '';
  return { face: () => (m.team === t ? 'cheer' : 'oops'), hit: () => (st.team === t ? 'cheer' : ''), choice: () => (m.team === t ? 'cheer' : ''), nope: () => (st.team === t ? 'oops' : ''), stole: () => (m.team === t ? 'cheer' : 'oops'), kept: () => (m.team === t ? 'cheer' : 'oops') }[m.k]?.() || '';
}
// Long answers shrink until they fit their slot.
const fit = (e) => { e.style.fontSize = ''; for (let k = 1; k > .5 && e.scrollWidth > e.clientWidth + 1; k -= .06) e.style.fontSize = `${k}em`; };
// What somebody typed never breaks in the middle of a word: the letters get smaller. Only a word as long as a sentence still breaks.
const squeeze = (e) => { e.style.fontSize = e.style.overflowWrap = ''; const px = parseFloat(getComputedStyle(e).fontSize); let k = 1; while (k > .5 && e.scrollWidth > e.clientWidth + 1) { k -= .06; e.style.fontSize = `${px * k}px`; } if (e.scrollWidth > e.clientWidth + 1) e.style.overflowWrap = 'anywhere'; };
addEventListener('resize', () => { if (!st) return; if (cur().type === 'feud') schedule(); if (cur().type === 'wheel' && $('discs')) discs(boardOf(st)); document.querySelectorAll('.slot b').forEach(fit); });

/* ---------- the music ---------- */
// Chorus: the whole band all the time, tense when something's at stake, and a party after a win.
function feudMusic(now) {
  const ph = st.phase; if (ph === 'twist') return .5;
  if (ph === 'done') return st.won >= 0 && now < st.t0 + (cur().fast ? 40000 : 11000) ? 3 : 1;
  return ['choice', 'steal', 'ready', 'quick'].includes(ph) || (ph === 'play' && st.x === 2) ? 2 : 1;
}
// Every game has music from the lobby on, unless somebody mutes it: light between rounds and while people talk (Ruse), the whole band during one, faster when a long clock runs out. The numbers are in sound.js (band).
// null = the game plays its own right now. The finale has its own fanfare.
// Carat: every puzzle starts on the groove and drives harder once most of the board is up, or there's a Toss-up or a bonus round on. The last two puzzles drive from the start, and whoever solves one gets the horns.
function wheelMusic(s, now) {
  const ph = st.phase, T = String(st.mask || '').replace(/[^A-Z_•]/g, ''); if (ph === 'twist') return .5;
  if (ph === 'done') return st.msg && st.msg.pid && st.msg.k !== 'lost' && now < st.t0 + 9000 ? 3 : .5;
  if (s.bonus) return ph === 'meet' ? .5 : 2;
  return ph === 'toss' || (s.n && s.of > 3 && s.n > s.of - 2) || (T.length && (T.match(/[_•]/g) || []).length <= T.length * .4) ? 2 : 1;
}
function music(type, now = 0) {
  if (type === 'feud') return feudMusic(now); if (type === 'wheel') return wheelMusic(cur(), now);
  if (type === 'final' || isGuest(type)) return 0; if (isDirect(type)) return null; // a game on a page of its own brings its own music
  if (!PLAYED.includes(type) || ['pick', 'done', 'twist', 'cards', 'night', 'dawn', 'talk', 'vote', 'verdict'].includes(st.phase)) return .5;
  if (type === 'toss' && st.phase === 'done') return st.won && now < st.t0 + 8000 ? 3 : .5;
  if (type === 'bingo') return Q.hot(st) ? 2 : 1;
  if (type === 'toss') return (st.mask.match(/_/g) || []).length <= st.mask.length * .45 ? 2 : 1; // the board is filling up
  if (type === 'tempo') return .25; // a beat would count the seconds for everybody
  return st.limit >= 40000 && now > st.t0 + st.limit - 15000 ? 2 : 1;
}

/* ---------- the clock ---------- */
// Before there's a round (how to play, what it's about, how hard, signing in) the game's own music plays softly. Tempo and Shade ask on a page of their own, which has its own music.
const TUNE = isGuest(GAME) ? GUESTS[GAME].tune || 'party' : lookOf(GAME), waitingMusic = () => { if (!watching && !lost && !leavingHome && !$('lent')) sfx.band(.5, TUNE); };
setInterval(() => {
  if (!st || !ready() || !user) return waitingMusic();
  turnSeat(st, cur(), players); const s = cur(), now = net.now(), timed = ['spin', 'letter', 'letters', 'solve', 'face', 'choice', 'quick', ...(cur().fast ? ['pick'] : []), 'play', 'steal'].includes(st.phase) || Q.racing(st, now), leftMs = st.limit ? Math.max(0, st.t0 + st.limit - now) : 0, sec = Math.ceil(leftMs / 1000);
  $('timerWrap').hidden = !timed || !st.limit; $('timerWrap').classList.toggle('hurry', timed && sec <= 5);
  if (timed && st.limit) { $('timer').textContent = sec; $('ring').style.strokeDashoffset = 100 - 100 * Math.min(1, leftMs / st.limit); if (sec !== lastSec) { if (sec > 0 && sec <= 5) sfx.play('tick'); lastSec = sec; } }
  const band = music(s.type, now); if (band !== null && !watching) sfx.band(band, TUNE, GAME === 'seek' && st.r ? st.r.w : undefined);
  count(); if (watching) return; label();
  backAgain(); if (st.ref !== TAB || frozen()) return; // paused: nobody's time runs out
  if (undrawn) render(); // or the referee would see the last round, which is over, and end the new one with its result
  if (bots) botTick(now);
  if (s.type === 'wheel') refWheel(now); else if (s.type === 'feud') refFeud(now); else if (s.type === 'try' || (s.try && st.phase === 'over')) refTry(); else if (Q.is(s.type)) Q.ref(now); else if (s.type === 'ending' && Q.wall) Q.wall.ref(now); else if (s.type === 'teams') { if (joined().some((p) => teamOf(p) === undefined)) fillTeams(); else moveTeams(); }
  keepOften(); Auto.ref(); const nx = nextUp(); if (nx !== (st.nx || '')) put({ nx: nx || undefined });
}, 200);

/* ---------- pretend players, for a rehearsal ---------- */
const BOTS = ['Ana', 'Ben', 'Carla', 'Dino', 'Ella', 'Franco', 'Gia', 'Hans', 'Iris', 'Jojo', 'Kaye', 'Leo', 'Mia', 'Nico', 'Olive', 'Paolo', 'Rica', 'Sam', 'Tina', 'Vince'];
const mem = {}; // ticket -> when each pretend player will answer
function botTick(now) {
  const k = cur().key, bot = (p) => p && p.startsWith('bot-'), due = (id, a, b) => { mem[id] = mem[id] || now + a + Math.random() * (b - a); return mem[id] !== 1 && now > mem[id] ? (mem[id] = 1) : 0; };
  if (cur().type === 'try') { joined().filter(bot).forEach((p) => { if (due(st.tk + p, 5000, 12000)) net.set(`ans/${k}/${p}`, { tk: st.tk, t: now, text: '1' }); }); return; }
  if (QK) return joined().filter(bot).forEach((p) => { const v = Q.bot(p, now, due); if (v) net.set(`ans/${k}/${p}`, v); });
  if (cur().bonus) { joined().filter(bot).forEach((p) => { const v = X.bot(p, due); if (v) net.update(`ans/${k}/${p}`, v); }); return; }
  if (cur().type === 'wheel') {
    if (st.phase === 'spin' && bot(st.turn) && due(st.tk, 700, 1800)) net.set(`ans/${k}/${st.turn}/spin`, st.tk);
    if (st.phase === 'letter' && bot(st.turn) && due(st.tk, 900, 2600)) { const pool = [...'ETAONRISHLDUPMGCFWYBKVJXZQ'].filter((l) => !st.used.includes(l) && affords(st.turn, l)); net.set(`ans/${k}/${st.turn}/letter`, { tk: st.tk, l: pool[Math.floor(Math.random() * Math.min(4, pool.length))] }); }
    if (st.phase === 'spin') joined().filter((p) => bot(p) && p !== st.turn).forEach((p) => { if (due(`g${st.no}${p}`, 300, 3000)) { const L = [...'ETAONRISHLD'].filter((l) => !st.used.includes(l)); if (L.length) net.set(`ans/${k}/${p}/letter`, { tk: Hunch.ticket(st), l: L[Math.floor(Math.random() * Math.min(5, L.length))] }); } });
    if (((st.phase === 'spin' && left(st.mask) < 6) || (st.phase === 'toss' && st.no > 6)) && due(`s${st.no}`, 800, 3000)) { const L = joined().filter((p) => bot(p) && !(((st.tries || {})[p] || {}).until > st.no)), p = L[Math.floor(Math.random() * L.length)]; if (p) net.set(`ans/${k}/${p}/solve`, { id: tk(), t: now, text: Math.random() < .5 ? puzzle().text : 'Jingle all the way' }); }
  }
  if (cur().fast) return Fast.bot(now, bot, due);
  if (cur().type === 'feud' && st.phase === 'choice' && bot(st.turn) && due(st.tk, 1500, 3500)) net.set(`ans/${k}/${st.turn}`, { tk: st.tk, t: now, text: Math.random() < .3 ? 'pass' : 'play' });
  if (cur().type === 'feud' && ['play', 'steal'].includes(st.phase)) side(st.phase === 'play' ? 1 - st.team : st.team).filter(bot).forEach((p) => { if (due(`x${st.tk}${p}`, 1500, 26000)) net.set(`ans/${k}/${p}`, { tk: st.tk, t: now, text: `*${['tomato', 'peel', 'horn', 'time'][Math.floor(Math.random() * 4)]}` }); });
  if (cur().type === 'feud' && ['face', 'play', 'steal'].includes(st.phase)) (st.phase === 'face' ? st.face : st.phase === 'play' ? (st.tw === 'all' ? side(st.team) : [st.turn]) : side(1 - st.team)).filter(bot).forEach((p) => {
    if (typed(p) || !due(st.tk + p, 1200, 5000)) return; const B = slots(), b = B[Math.floor(Math.random() * B.length)], L = [b.text, ...b.also];
    net.set(`ans/${k}/${p}`, { tk: st.tk, t: now, text: Math.random() < .66 ? L[Math.floor(Math.random() * L.length)] : ['Karaoke', 'My cousin', 'A giraffe', 'Homework'][Math.floor(Math.random() * 4)] });
  });
}
$('bots').hidden = net.live;
$('bots').onclick = () => { const up = {}; BOTS.forEach((name, i) => { up[`bot-${i}`] = { name, team: 'solo', av: initial(name), at: net.real() + i, v: VERSION }; }); net.update('players', up); bots = true; $('bots').textContent = 'Pretend players: on'; $('bots').blur(); };

/* ---------- controls ---------- */
// While somebody steers a battle in Tide, the dock is only •••, and that brings the rest back.
const menu = (on) => { document.body.classList.toggle('menu', on); $('menu').setAttribute('aria-expanded', String(on)); };
$('menu').onclick = () => menu(!document.body.classList.contains('menu'));
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.dock')) menu(false); });
$('how2').addEventListener('click', () => deskShow(false));
// Every press shows, also one that changes nothing, so nobody wonders if the button works.
const shown2 = (b) => { b.classList.remove('heard'); void b.offsetWidth; b.classList.add('heard'); };
const press = (id, f) => { $(id).onclick = () => { shown2($(id)); if (st && st.ref !== TAB) put({}); f(); $(id).blur(); }; };
press('next', next); window.HOLD = () => hold(); window.PASS = () => { if (st && cur().try) next(); }; /* the leader's own page in Tide, where the dock is out of the way */ press('games', goHome); press('back', stepBack); press('flip', () => { flip(); schedule(); }); press('skip', skip); press('hold', hold); press('more', () => put({ limit: st.limit + 30000 }));
// The round waits while the host says what it means, then carries on with the time that was left.
const Accept = makeAccept({ st: () => st, tryIt: (n, w) => { const r = tryIt(n, w); if (!r) resume(); return r; }, pick: (n, i) => { accept(n, i); resume(); }, go: () => resume(), who: (p) => (p ? `<b>${esc(nameIn(p) || 'the team')}</b>` : '<b>the team</b>'),
  wait: () => { picking = shut(st) ? 1 : Math.max(['said', 'hold'].includes(st.phase) ? 1500 : 8000, st.t0 + st.limit - net.now()); if (!shut(st)) put({ limit: 0 }); } });
function resume() { const ms = picking; picking = 0; if (!shut(st) && !st.limit) put({ limit: ms, t0: net.now() }); }
document.addEventListener('click', (e) => {
  const q = (x) => e.target.closest && e.target.closest(x); let b;
  if (q('#counts')) { q('#counts').blur(); if (st && st.ref !== TAB) put({}); return Accept.show(); }
  if (q('#ways,[data-ways]')) return askAgain();
  if (q('#tobig,[data-tobig]')) return toBig();
  if (q('[data-pass]')) return void (!watching && st && cur().try && next());
  if (q('[data-home]')) return goHome();
  if (q('[data-again]')) return void (watching || twice('again') || offer());
  if (q('#share')) return share();
  if ((b = q('[data-go]'))) return open(b.dataset.go);
  if (q('[data-table]')) return void (!watching && put({ cut: true }));
  if (q('#shuffle')) return fillTeams(true);
  if ((b = q('[data-choose]')) && !watching) return choose(b.dataset.choose === 'pass');
  if ((b = q('[data-duo]')) && !watching) return Fast.pick(b.dataset.duo);
  if ((b = q('[data-fix]')) && !watching) return Fast.fix(...b.dataset.fix.split('.').map(Number));
  if ((b = q('[data-name]'))) return nameTeam(+b.dataset.name);
  if ((b = q('[data-swap]'))) { const p = b.dataset.swap; if (cantMove(p)) return; setMeta('teams', Object.assign({}, meta.teams, { [p]: 1 - teamOf(p) })); return schedule(); }
  if ((b = q('.crowd .float'))) { const p = b.dataset.id; if (out === p) { out = ''; net.remove(`players/${p}`); dropFace(net, p); } else { out = p; setTimeout(() => { out = ''; schedule(); }, 4000); } schedule(); }
});
if (Q.speed) { $('speed').value = Q.speed(); $('speed').onchange = (e) => { Q.setSpeed(e.target.value); e.target.blur(); }; }
$('jump').onchange = (e) => { const k = e.target.value; e.target.blur(); if (isRound(k) && played(k)) { if (st) e.target.value = st.key; return toast(`That round is finished, and its points stay. For new rounds, press Play again`); } open(k); };
// The dock steps aside when the mouse rests, so the room only sees the game. In the lobby it stays, on every page before the rounds, and as long as the game waits for Start.
let rest = 0; const wake = () => { document.body.classList.remove('idle'); clearTimeout(rest); rest = setTimeout(() => { if (st && !st.wait && !reading() && st.phase !== 'line' && ['wheel', 'feud', ...Q.all, 'final', 'ending', 'try', 'board'].includes(cur().type) && !document.querySelector('.choose') && !deskOpen() && !frozen()) document.body.classList.add('idle'); else wake(); }, 3500); };
['mousemove', 'pointerdown', 'keydown'].forEach((n) => document.addEventListener(n, wake)); wake();
// Every button answers, unless what it does makes a sound already.
document.addEventListener('click', (e) => { if (!watching && e.target.closest && e.target.closest('button,a,.opt')) sfx.touch(); });
const sound = () => { $('snd').textContent = sfx.muted || !sfx.vol ? '🔇' : sfx.waiting ? '🔈 Click for sound' : '🔊'; $('vol').value = Math.round(sfx.vol * 100); };
let asleep = true; $('snd').addEventListener('pointerdown', () => { asleep = $('snd').textContent.includes('Click'); }, true);
$('snd').onclick = () => { if (asleep && !sfx.muted) { asleep = false; setTimeout(() => sfx.play('beep'), 150); } else sfx.set(sfx.vol || .7, !sfx.muted); $('snd').blur(); };
$('vol').oninput = (e) => sfx.set(e.target.value / 100, false); $('vol').onchange = (e) => { sfx.play('pop'); e.target.blur(); }; sfx.onChange(sound); sound();
document.addEventListener('keydown', (e) => {
  if (st && (seat.on && isDirect(cur().type) && !['twist', 'done'].includes(st.phase))) return; // the same keys steer
  if (e.repeat || ['INPUT', 'SELECT', 'BUTTON'].includes(e.target.tagName) && !(Ask.on && /^(radio|checkbox)$/.test(e.target.type) && !/^(ArrowUp|ArrowDown| )$/.test(e.key)) || document.querySelector('.choose') || sending()) return; if (deskOpen()) { if (e.key === 'Escape' || e.key === 'd') deskShow(false); return; } if (e.key === 'd') return deskShow(true);
  if (e.key === 'p' && canHold()) return hold(); if (['ArrowRight', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); if (!(st && (cur().type === 'intro' || st.phase === 'done') && Q.pageBack && Q.pageBack())) stepBack(); } else if (e.key === 'g') goHome(); else if (e.key === 'i' && st && cur().type !== 'lobby') { deskShow(true); desk.letIn(); } else if (e.key === 'm') sfx.set(sfx.vol || .7, !sfx.muted);
});
const blank = () => ({ key: 'lobby', game: GAME, run: newRun(), phase: 'show', t0: net.now(), at: net.now(), limit: 0 });

/* ---------- the command center (desk-view.js): what's on, players, devices, what was played, and the end of the night ---------- */
// It opens over the big screen with the button in the dock or the D key, and on the host's own phone (desk.html), which sends signed orders (desk-wire.js).
let crowd = 0, tookOut = null, kept = null, wiping = false, phoneCode = false;
// Cleared scores can be brought back for as long as this tab is open and nobody has scored again.
const KEPT = 'gameshow-kept', keepNight = (v) => { kept = v; try { if (v) sessionStorage.setItem(KEPT, JSON.stringify(v)); else sessionStorage.removeItem(KEPT); } catch { /* only until this page reloads, then */ } };
try { kept = JSON.parse(sessionStorage.getItem(KEPT) || 'null'); } catch { /* nothing kept */ }
// The phones that may run the night. One that comes in puts the code away by itself.
const seats = makeSeats({ room: roomCode, demo: rehearsal, now: () => net.real(), tell: (k, text) => net.set(`ans/desk/${k}`, { text, t: net.real() }), changed: (n) => { if (n) { phoneCode = false; seats.shut(); desk.say(`${esc(n)} can run the game now.`); } tellDesk(cur()); desk.render(); } });
const showCode = (on) => { if (on === phoneCode) return; phoneCode = on; if (on) seats.open(); else seats.shut(); };
const deskOpen = () => !$('desk').hidden;
const deskShow = (on) => { if (watching || on === deskOpen()) return; $('desk').hidden = !on; $('desk0').setAttribute('aria-expanded', String(on)); if (on) { menu(false); $('desk').querySelector('.dk-code').textContent = rehearsal ? 'Rehearsal' : roomCode(); desk.render(); $('desk').querySelector('.dk-body').scrollTop = 0; $('desk').querySelector('.dk-x').focus({ preventScroll: true }); } else { showCode(false); desk.reset(); } wake(); };
// What's on and what's next, in words: for the command center here, and as one short line for the one on the host's phone (ans/desk/now, 80 characters at most).
const called2 = (x) => (!x ? '' : x.fast ? 'The final round' : x.bonus ? 'The bonus round' : x.try ? 'A practice round' : x.n ? `Round ${x.n}` : x.type === 'intro' ? 'How to play' : x.type === 'final' ? 'The final scores' : x.type === 'board' ? 'The scores' : where(x));
const LEAD = { intro: 'Show how to play', rule: 'Show how points work', teams: 'Pick the teams', ending: 'Show the winner', board: 'Show the scores', final: 'Show the final scores' };
function brief(s = cur()) {
  const g = mine(), mid = midRound(st), left = g.rounds.length - progress(g), first = g.rounds.find((r) => !played(r.key)), step = ((Q.nextIs && Q.nextIs(st)) || '').replace(/ ?›$/, ''), pips = g.rounds.map((r) => (r.key === st.key ? (mid ? 'c' : '1') : played(r.key) ? '1' : '0')).join('');
  const to = s.type === 'lobby' || s.type === 'board' ? (left && first ? steps[at(first.key)] : null) : s.type === 'final' ? null : steps[at(upNext())], lead = !to ? '' : toAsk() ? 'Next' : to.try ? 'Start the practice' : to.fast ? 'Start the final round' : to.bonus ? 'Start the bonus round' : to.n ? `Start round ${to.n}` : (to.type === 'ending' && Q.wall ? 'Open the gallery' : LEAD[to.type]) || 'Next';
  const go = s.type === 'lobby' ? (!joined().length || missing() ? '' : over() ? 'Play again' : left === g.rounds.length ? `Start ${NAMES[GAME]}` : lead) : s.type === 'board' ? (toTable ? 'Show everybody’s scores' : left ? lead : 'Another game') : s.type === 'final' ? (st.cut ? 'Another game' : 'Show the winner') : s.try ? (startWord() === 'Start' ? lead : 'Skip practice') : step && (mid || step !== 'Next') ? (step === 'Show' ? 'Show the answer' : step === 'Next' ? 'Next one' : step) : (st.phase === 'twist' || (s.bonus && st.phase === 'meet') ? 'Start the round' : paged(s) ? 'Next page' : mid ? asking().replace(/\?$/, '') : s.type === 'ending' && Q.wall && st.phase === 'hang' ? 'Next' : lead);
  if (Ask.on) return { pips, mid, hold: '', go: 'Next', now: Ask.words(), next: Ask.due().length > 1 ? 'One more question' : called2(to) };
  if (st.wait) return { pips, mid, hold: '', go: `Start ${NAMES[GAME]}`, now: 'Ready to start', next: toAsk() ? Ask.words() : called2(s.type === 'rule' ? steps[at(`i-${GAME}`)] : to) };
  return { pips, mid, hold: canHold() ? (stopped() ? 'G' : 'P') : '', go: paused() ? 'Go on' : go, now: st.phase === 'line' ? 'Lining up the phones' : Q.says && mid && Q.says() ? Q.says() : s.type === 'lobby' ? (joined().length && missing() ? `${joined().length} in, needs ${missing()} more` : 'In the lobby') : s.n && !s.try && !mid ? `${isGuest(GAME) ? 'The game' : called2(s)} is over` : called2(s), next: st.phase === 'line' ? 'The game' : toAsk() ? Ask.words() : called2(to) };
}
let toldDesk = ''; const tellDesk = (s) => { if (watching || !claimed || !seats.any()) return; const b = brief(s), t = [b.pips, b.mid ? 1 : '', b.hold, b.go, b.now, b.next].join('|').slice(0, 80); if (t !== toldDesk) { toldDesk = t; net.set('ans/desk/now', { text: t, t: net.real() }); } };
const desk = makeDesk({ root: $('desk'), act: run, set: $('extra'), me: () => document.body.dataset.me || '', shut: () => deskShow(false),
  data: () => (ready() && st ? { run: brief(), players, points, meta, here, st, N: G.night, now: () => net.real(), teams: teamNames(), few: few(), back: tookOut && tookOut.name, wiped: !!kept && !anyPoints(), scored: anyPoints() } : null),
  join: () => ({ qr: qr(), typed: typeIt(), send: share }),
  extra: (d, btn) => phoneCard({ seats, up: phoneCode, qrOf, btn, line: 'The same command center on your own phone, so the big screen stays on the game.' }),
  last: (d, btn) => `${d.scored ? btn('unscore', 'Clear the scores', 'Clear everybody’s points?<small>Everybody stays in</small>', 'red') : ''}${btn('close', 'End the night', 'Delete the names, scores and photos?<small>This can’t be undone</small>', 'red')}` });
$('desk0').onclick = () => { deskShow(!deskOpen()); $('desk0').blur(); };
$('desk').querySelector('.dk-x').onclick = () => deskShow(false);
const nameIn = (pid) => (players[pid] || {}).name || (meta.who || {})[pid];
// away = it came from the host's phone. Whatever wipes the room only works on this screen.
function run(op, a = [], away) {
  if (watching || !ready() || !st) return; if (st.ref !== TAB) put({}); const [x, y] = a;
  if (op === 'phone' && !away) { showCode(!phoneCode); desk.render(); tellDesk(cur()); }
  if (op === 'kick') seats.kick(x);
  if (op === 'next') { if (midRound(st)) sure = st.at; leapt = -1e4; onNext(); }
  if (op === 'again' && again({ pack: a.length ? x || '' : undefined, level: y, maps: (a[2] || '').split('-').filter(Boolean) }) && !away) deskShow(false);
  if (op === 'hold' && canHold()) hold();
  if (op === 'home' && !away) { quit = true; goHome(); }
  if (op === 'go' && NAMES[x]) goTo(x, a.slice(1));
  if (op === 'board' && !midRound(st)) { open('now'); if (!away) deskShow(false); }
  if (op === 'asked') askT = net.now() + 25000; // their phone has it open, so the next round waits a moment
  if (op === 'count' && y && !picking) { askT = 0; if (shut(st)) { if (/^#\d$/.test(y)) accept(+x, +y.slice(1)); } else if (y[0] !== '#') tryIt(+x, y); }
  if (op === 'name' && players[x] && y) { const n = a.slice(1).join(' ').trim().slice(0, 24), same = Object.keys(players).some((p) => p !== x && players[p] && String(players[p].name).toLowerCase() === n.toLowerCase()); if (n && !same) net.update(`players/${x}`, { name: n, av: initial(n) }); }
  if (op === 'out' && players[x]) { net.remove(`players/${x}`); dropFace(net, x); }
  if (op === 'free' && players[x]) { net.update(`players/${x}`, { team: 'free' }); net.remove(`here/${x}`); }
  if (op === 'sweep') quietOnes({ players, here, now: () => net.real() }, document.body.dataset.me || '').forEach((p) => { net.remove(`players/${p}`); dropFace(net, p); });
  if (op === 'same' && x !== y && nameIn(x) && players[y]) join2(x, y);
  if (op === 'side' && players[x] && teamOf(x) !== undefined && !midRound(st) && (SIDES[GAME] || side(teamOf(x)).length > 1) && !cantMove(x)) { setMeta('teams', Object.assign({}, meta.teams, { [x]: 1 - teamOf(x) })); schedule(); }
  if (op === 'drop' && liveGame(st) !== x) { const t = takeOut({ points, meta }, x); tookOut = Object.assign(t.back, { name: pastGame(x) || x }); book(t); }
  if (op === 'undrop' && tookOut) { const t = tookOut; tookOut = null; book(restore({ points, meta }, t)); }
  if (op === 'unscore' && !away) { drop(); setMeta('win', winNow()); zero({ points, meta }); deal(); put(blank(), true); if (inAlready()) front(); } if (op === 'unfresh' && !away && kept) oldNight(); if (op === 'close' && !away) closeUp();
  desk.render();
}
// Two players who are one person (ledger.js): a phone that joined twice, or somebody who came back on another one.
function join2(from, to) { book(merge({ points, meta }, from, to)); if (players[from]) { net.remove(`players/${from}`); dropFace(net, from); } }
// Who has points, by name, so they can be given back. Somebody who returns under the same name on another device gets theirs right away.
let rosterT = 0; const keepRoster = () => { clearTimeout(rosterT); rosterT = setTimeout(roll2, 60); }; // once everything that came in together is here
function roll2() {
  if (watching || !claimed || wiping || !st || st.ref !== TAB) return; const r = roster({ points, meta }, players); if (r.who) setMeta('who', r.who); r.back.forEach(([old, now]) => join2(old, now));
}
function oldNight() {
  const o = kept; keepNight(null); if (anyPoints()) return; book({ points: Object.assign({}, points, o.points), meta: Object.assign({}, meta, { win: Object.assign({}, meta.win, o.meta.win), who: Object.assign({}, o.meta.who, meta.who) }) }); desk.say('Everybody has their points back.');
}
// Closing the game for good deletes the whole room at once: names, scores and photos.
async function closeUp() { desk.say('Closing…', 0); wiping = true; keepNight(null); try { await closeRoom(); homeward(lookOf(GAME), card(), () => { location.href = HOME; }); } catch { wiping = false; desk.say('Not closed. Check the internet and try again.'); } }
const hear = makeEar({ seats, room: () => (net.live ? roomCode() : 'DEMO'), now: () => net.real(), mine: () => !watching && ready() && !!st && st.ref === TAB, remove: (who) => net.remove(`ans/ctl/${who}`), reply: (who, text) => net.set(`ans/desk/${who}`, { text, t: net.real() }), run: (op, a) => run(op, a, true) });
// For the host's phone as the remote (../remote/screen.js): a round belongs to the players, until the host holds the Host button.
let lentAt = ''; /* a practice round has no clock to stop, so there the host just gets the remote until they go on */ const turnNow = () => `${st.key}|${st.at}`;
if (!watching) window.SCREEN = { get game() { return GAME; }, room: () => (net.live ? roomCode() : 'DEMO'), playing: () => ready() && !!st && !st.wait && (midRound(st) || !!cur().try), held: () => paused() || (!!lentAt && lentAt === turnNow()), hold: (on) => { if (!on) lentAt = ''; if (on && !canHold()) lentAt = turnNow(); else if (on !== paused() && canHold()) hold(); } };
if (!watching) makeCover({ go: hold, through: () => isDirect(cur().type) }); onPause((f) => { sfx.freeze(f); if (!f) wake(); schedule(); }); // one Go on for everybody
$('mode').textContent = net.live ? '' : 'Rehearsal';

/* ---------- data (subscribed last, so everything above is ready) ---------- */
// A newer version waits for the end of a round, and for Tempo and Shade played alone, which run in a page over this one (lent).
// A game with pages of its own stays up until Next, its winners too: they'd be gone after a reload.
const midway = () => !!$('guest') || (!!st && ['wheel', 'feud', ...Q.all].includes(cur().type) && st.phase !== 'done') || (!!$('lent') && !document.documentElement.classList.contains('asking'));
basics({ title: NAMES[GAME], taps: !watching, inside: watching, ready: () => !midway() }); if (!watching) { keepAwake(); watchConnection(net); }
// Phones only learn the party's title, its teams and which rounds exist. Never the answers.
// few = the packs that are nearly played out tonight, and what their tiles say about it: the picker on the host's phone can't see what was shown here.
const few = () => { const F = Object.entries(PACKS).map(([id]) => [id, id && GAMES_WITH.includes(GAME) ? leftNote(GAME, newLeft(GAME, id)) : '']).filter(([, t]) => t); return F.length ? Object.fromEntries(F) : undefined; };
function tellPhones() { if (!user || !claimed) return; const i = { few: few(), title: NAMES[GAME], alone: seat.on || undefined, teams: teamNames().map((name) => ({ name })), wheel: GAMES[0].rounds.map((r) => r.key), feud: GAMES[1].rounds.map((r) => r.key) }, j = JSON.stringify(i); if (j !== told) { told = j; net.set('info', i); } }
let claimed = false, told = '';
const got = (k) => { arrived.add(k); if (ready() && user && !claimed && !watching) { claimed = true;
  { const u = new URL(location.href), m = u.searchParams.get('maps'); if (m) { wanted = m.split('-'); u.searchParams.delete('maps'); history.replaceState(null, '', u); } } // Tide's maps, picked in the command center (goTo)
  if (!dealt()) deal(); else if (wanted.length || wasLeft()) anew(); else { asBefore(); relevel(); } wanted = []; arrive();
  tellPhones(); keepRoster(); seats.start(); } schedule(); };
function listen() {
  useDeck();
  net.on('state', (v) => { st = v; follow(v && v.ps); got('state'); });
  net.on('players', (v) => { players = tag(v || {}); got('players'); keepRoster(); });
  net.on('points', (v) => { points = v || {}; got('points'); keepRoster(); });
  net.on('ans', (v) => { ans = v || {}; if (Q.read && !watching) Q.read(ans); got('ans'); hear(ans.ctl); });
  net.on('meta', (v) => { const was = JSON.stringify(meta.draw); meta = v || {}; if (JSON.stringify(meta.draw) !== was) useDeck(); got('meta'); });
  net.on('here', (v) => { here = v || {}; if (deskOpen()) desk.render(); });
  watchFaces(net, schedule);
}
// Nobody signs in to play. Until the room is open there's only the game's background; if that takes too long, say so.
const slow = (t) => { $('gateMsg').textContent = t; $('gate').classList.remove('wait'); };
$('retry').onclick = () => location.reload();
const JOIN = `./${rehearsal ? '?demo' : ''}`;
// A player's phone shows this same board when there's no big screen to look at. It follows the host's, quietly: no controls, no sound, and it never writes.
if (watching && !lost) {
  ['click', 'keydown', 'change', 'input'].forEach((n) => addEventListener(n, (e) => { e.stopImmediatePropagation(); e.preventDefault(); }, true)); // only the host runs the game
  document.body.classList.add('seated', 'watch'); useRoom(watching); seat.on = true; user = true; $('gate').hidden = true;
  window.BOARD = { ready: () => ready() && !!st && !!built }; listen(); got('auth');
} else if (!lost) chooseSeat({ game: GAME, home: HOME, joinURL: JOIN, own: ['tempo', 'shade'].includes(GAME), together: ['doodle', 'ruse'].includes(GAME), big: isGuest(GAME), levels: LEVELS, packs: ABOUT }, () => { const tooLong = setTimeout(() => slow('This is taking a while. Check the internet.'), 7500); openRoom().then(() => { user = true; standUp(roomCode(), (me) => { net.remove(`players/${me}`); dropFace(net, me); }); if (seat.on) $('skip').textContent = 'Skip'; if (seat.on) sit(`./?${rehearsal ? 'demo' : `c=${roomCode()}`}&seat&v=${VERSION}`); clearTimeout(tooLong); if (seat.on) drawn(() => { $('gate').hidden = true; }); else $('gate').hidden = true; listen(); got('auth'); stayOpen(); }, (e) => { console.warn(e); clearTimeout(tooLong); slow('The game couldn’t start. Check the internet and try again.'); }); });
