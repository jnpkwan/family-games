// Phone screen. Type a name, take a selfie, then the phone follows the projector.
import { setTimeout as gameTimeout, clearTimeout as clearGame, follow as keepTime, onPause, makeCover } from './pause.js';
import { fadeFrom, onward } from './soft.js';
import { net, isCode, useRoom } from './net.js';
import { VERSION, start as basics } from './fresh.js';
import { STEPS, LAST, guide as howTo } from './ruse-how.js';
import { guestOf, isGuest, G, xText, boardOf, tossWorth, NAMES, SIDES, WEDGES, VOWELS, costOf, FINALE, DIAMOND, TEAMS0, crew, esc, fmt, ranking, themeOf, lookOf, wedgeTag, twistOf, wheelSVG, uid, keepAwake, watchConnection, isQuick, DIRECT, isDirect, ART, PLAYED, gameAt, isRound, nightOf, liveGame, ladder, nth, medal, payOf, kind } from './common.js';
import { keeps, note, tale } from './seen.js';
import { makePlay } from './quick-phone.js';
import { makeCard } from './bingo-phone.js';
import { makeSketch } from './doodle-phone.js';
import { makeVote } from './doodle-vote.js';
import { draws, introLine, plural } from './doodle-rules.js';
import { makeParty } from './ruse-phone.js';
import { makeLook } from './differ-phone.js';
import { makeHunt } from './seek-phone.js';
import { makePad, TURN } from './tide-phone.js';
import { makeStove } from './simmer-phone.js';
import { makeSnatchPad } from './snatch-phone.js';
import { makeHands } from './movers-phone.js';
import { makeLoft } from './heist-phone.js';
import { makeRace } from './toss-phone.js';
import { makeGloves } from './shove-phone.js';
import { front, other, spell } from './turns.js';
import { breakdown } from './scores.js';
import { plays } from './ledger.js';
import { shakeName, shakeSays, shakeIcon } from './shake.js';
import * as Hunch from './hunch.js';
import { makeFinale } from './bonus-phone.js';
import { YOURS, makeMine } from './turn-sign.js';
import { TRICKS, SAVED, questionOf, allAnswer, armed, owed, makeBother, ROLL, fastTk } from './feud-chaos.js';
import { av, tag, watchFaces, saveFace, dropFace, hasFace, takeHead, recut, preview, nextShirt, nextMove, sameLook, initial, cutOut, bobs, dress } from './faces.js';
import { TINT } from './feud-stage.js';
import { getReady } from './cut.js';
import { sfx } from './sound.js';
import { share, PLUS } from './invite.js';
import { sending, stopSending } from './send.js';
import { makePractice } from './practice.js';
import { big, fit, guideFor, guideHTML } from './guide.js';
import { screenTall } from '../basics/screen.js';

const $ = (id) => document.getElementById(id);
// seat = this page sits in front of the big screen, on the phone that hosts (seat.js). The big screen then looks after updates and warnings for both.
const seat = window.parent !== window && new URLSearchParams(location.search).has('seat'); if (seat) document.documentElement.classList.add('seat', 'hosts');
const forced = new URLSearchParams(location.search).get('as'); // testing: several players in one browser
const store = { get: (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
const me = forced ? 'p' + forced : store.get('gameshow-me') || (() => { const id = 'p' + uid(); store.set('gameshow-me', id); return id; })();
// One player, one device. Every device has a name of its own (dev), and a player's record says which one they're on (players/<me>/team, which no game uses for anything else).
// Whoever says "Yes, I'm Ana" on another phone takes Ana along: the old one sees that, lets go, and gets a new player id, so the two can never be the same person again.
const dev = forced ? `d${forced}`.slice(0, 12) : store.get('gameshow-dev') || (() => { const d = `d${uid()}`; store.set('gameshow-dev', d); return d; })();
const session = { get: (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { if (v) sessionStorage.setItem(k, JSON.stringify(v)); else sessionStorage.removeItem(k); } catch { /* they type their name */ } } };
let moved = forced ? null : session.get('gameshow-moved'); // { id, name }: who was on this device until another one took over
function holdOn() {
  const at = myself && myself.team; if (!myself || !myself.name || at === dev || forced) { if (at === dev && store.get('gameshow-claim')) store.set('gameshow-claim', ''); return true; }
  if (!at || at === 'solo' || store.get('gameshow-claim') === me) { store.set('gameshow-claim', ''); net.set(`players/${me}/team`, dev); return true; }
  session.set('gameshow-moved', { id: me, name: myself.name, free: at === 'free' ? 1 : 0 }); if (!store.set('gameshow-me', `p${uid()}`)) return true; location.reload(); return false;
}
if (seat) window.parent.document.body.dataset.me = me; // so the lists on the page behind can show whose phone this is (.me)

let raw = null, st = null, info = null, myself = null, loaded = false, players = {}, points = {}, teams = {}, who = {}, log = {}, win = {}, won = null, mine = null, mineOff = null, mineKey = '';
let joinName = null, shot = '', camNote = '', noCam = false, pick = '', draft = '', built = '';
// The step on screen, worked out from the projector's key. Phones never learn the puzzles or the answers.
const cur = () => { const k = (st && st.key) || 'lobby', g = gameAt(k) || (k === 'teams' ? (st && SIDES[st.game] ? st.game : 'feud') : k === 'lobby' ? (st && st.game) || '' : ''); return { key: k, game: g, type: isRound(k) ? g : k.startsWith('i-') ? 'intro' : k.startsWith('y-') ? 'try' : k.startsWith('e-') ? 'ending' : k.startsWith('b-') || k === 'now' ? 'board' : k }; };
const TEAM = (t) => SIDES[cur().game] ? SIDES[cur().game].team(t).name : esc((((info || {}).teams || [])[t] || {}).name || TEAMS0[t]);
const alone = () => !!(st && typeof st.alone === 'boolean' ? st.alone : info && info.alone); // the host plays along on their own device: nobody has a big screen. Passage says so in the state (party.js)
// The last selfie stays on this phone, so a new room doesn't ask for another one. Somebody who comes over from Passage was in the game already, so they walk right in.
// Your bobblehead with two buttons: another move, and another color of shirt (a tap on yourself does that too). The room hears about it when the tapping stops.
let teeT = 0; const tee = (h) => `<div class="tee"><button type="button" class="tfig" data-tee aria-label="Change my shirt color">${h}</button><button type="button" class="tbtn" data-move aria-label="Change my move"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.200" r="2.400"/><path d="M4 5.500l4.500 5h7l4.500-5M12 10.500v5M12 15.500l-4 5.500M12 15.500l4.500 2-1 3.500"/></svg></button><button type="button" class="tbtn r" data-tee aria-label="Change my shirt color"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 4L3 7l2 4.200 2-.9V20h10v-9.700l2 .9L21 7l-5.500-3a3.500 3.500 0 0 1-7 0Z"/></svg></button></div>`;
const kept = () => (forced ? '' : store.get('gameshow-face')), keepFace = (d) => { if (!forced) store.set('gameshow-face', d); };
let came = ''; try { came = moved ? '' : (sessionStorage.getItem('party-back') || '').trim().slice(0, 24); sessionStorage.removeItem('party-back'); } catch { /* they type their name */ }
const nameOf = (pid) => esc((players[pid] || {}).name || 'Someone');
const drum = () => (st && st.key === 'final' && !st.cut ? Math.max(0, Math.min(FINALE, st.t0 + FINALE - net.now())) : 0);

function follow() {
  const s = cur(), k = s.type === 'wheel' || s.type === 'feud' || isQuick(s.type) || s.key === 'e-doodle' ? `${st.run}|${s.key}|${st.at}` : '';
  if (k === mineKey) return; mineKey = k; if (mineOff) mineOff(); mineOff = null; mine = null; pick = ''; draft = '';
  if (k && !st.try) mineOff = net.on(`ans/${s.key}/${me}`, (v) => { mine = v; render(); });
}
const send = (v) => { mine = Object.assign({}, mine, v); if (st.try) { practice.took(v); adopt(); return render(); } net.update(`ans/${cur().key}/${me}`, v); render(); };
// The practice round (practice.js): st is then a little round of this phone's own, and raw is what the room says.
const practice = makePractice({ me, esc, NAMES, big: (...a) => big(...a), meUp: (pose) => (myself && myself.name ? av(myself, pose) : '🎉'), now: () => net.now(), team: () => teams[me], show: () => { adopt(); render(); },
  waiting: () => waiting(), only: () => lastLeft(), call: () => sfx.play('turn'), tell: (how) => { if (!raw || !practice.on(raw)) return; const at = `ans/${raw.key}/${me}`; if (how) net.set(at, { tk: raw.tk, t: net.now(), text: how }); else net.remove(at); } });
// Everybody else is ready, and the game waits for this phone.
const lastLeft = () => String((raw || {}).wf || '') === me && Object.keys(players).some((p) => p !== me && players[p] && players[p].name);
// Who isn't ready yet, or how soon we start.
function waiting() { const s = raw || {}, L = String(s.wf || '').split(',').filter((p) => p && p !== me && players[p]), n = (p) => players[p].name || 'Someone'; return s.goAt ? `We start in ${Math.max(1, Math.ceil((s.goAt - net.now()) / 1000))}` : !L.length ? 'We start in a moment' : `Waiting for ${L.length > 2 ? `${L.length} more` : L.map(n).join(' and ')}`; }
setInterval(() => { const e = $('trywait'); if (e) { const w = waiting(); if (e.textContent !== w) e.textContent = w; } }, 250);
// Skip. On the leader's phone that's for everybody, and the button is in the dock below. On anybody else's it's only for them. Tide is practiced together, so there it ends when everybody has pressed it.
const passed = () => !!st && (mine && mine.tk === st.tk ? ['skip', 'ready'].includes(mine.text) : String(st.rdy || '').split(',').includes(me));
function pass() { if (!st) return; if (seat) { try { window.parent.PASS(); } catch { /* closing */ } return; } if (st.try) return practice.skip(); if (/-try$/.test(st.key) && !passed()) vote('skip'); }
function vote(text) { mine = { tk: st.tk, t: net.now(), text }; net.set(`ans/${st.key}/${me}`, mine); render(); }
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-skip]')) { sfx.play('send'); if (guestIs) { try { guest.contentWindow.PLAYER.skip(); } catch { /* it's gone */ } } else pass(); } });
// Whoever still has to say who they are can do that while the game is paused.
const adopt = () => { keepTime(raw && myself && myself.name && !leftNow ? raw.ps : null); const inn = !lobbyless && !!(myself && myself.name); st = (inn && practice.follow(raw)) || raw; follow(); };
const quick = makePlay({ G, me, esc, fmt, big: (...a) => big(...a), badge: () => badge(cur().game), st: () => st, mine: () => mine, now: () => net.now(), nameOf: (p) => nameOf(p), send: (v) => send(v), tones: (L) => sfx.tones(L), near: (n) => near(n) }); // Tempo and Shade
const sketch = makeSketch({ me, rival: () => { const L = Object.keys(players).filter((p) => p !== me && players[p] && players[p].name); return L.length === 1 ? nameOf(L[0]) : 'them'; }, esc, fmt, big: (...a) => big(...a), badge: () => badge(cur().game), st: () => st, mine: () => mine, points: () => points, now: () => net.now(), send: (v) => send(v), alone: () => alone(), nameOf: (p) => nameOf(p), av: (p) => av(players[p]), on: (p, f) => (st && st.try ? practice.quiet(f) : net.on(p, f)), update: (p, v) => { if (!(st && st.try)) net.update(p, v); }, tone: (L) => quick.tone(L), sfx, seat }); // Easel
const gallery = makeVote({ me, esc, big: (...a) => big(...a), st: () => st, mine: () => mine, log: () => log, now: () => net.now(), send: (v) => send(v), nameOf: (p) => nameOf(p), on: (p, f) => net.on(p, f), redraw: () => render(), sfx }); // the end of Easel
const card = makeCard({ G, NAMES, me, fmt, esc, big: (...a) => big(...a), st: () => st, mine: () => mine, now: () => net.now(), send: (v) => send(v), alone: () => alone(), nameOf: (p) => nameOf(p), tone: (L) => quick.tone(L), near: (n) => near(n) }); // Petal
const party = makeParty({ G, me, esc, fmt, big: (...a) => big(...a), st: () => st, mine: () => mine, now: () => net.now(), send: (v) => send(v), tell: (v) => { mine = Object.assign({}, mine, v); net.update(`ans/${cur().key}/${me}`, v); }, alone: () => alone(), av: (p) => av(players[p]), store: { get: () => store.get(`gameshow-ruse-${me}`), set: (v) => store.set(`gameshow-ruse-${me}`, v), locked: () => store.get(`gameshow-ruse-in-${me}`), lock: (tk) => store.set(`gameshow-ruse-in-${me}`, tk) } }); // Ruse
const look = makeLook({ G, me, name: (p) => (players[p] || {}).name || 'Someone', esc, fmt, big: (...a) => big(...a), st: () => st, mine: () => mine, now: () => net.now(), send: (v) => send(v), tone: (L) => quick.tone(L), av: (p) => av(players[p]), sfx: (n) => sfx.play(n) }); // Differ
const hunt = makeHunt({ G, me, esc, nameOf: (p) => nameOf(p), fmt, art: ART.seek, big: (...a) => big(...a), badge: () => badge(cur().game), st: () => st, mine: () => mine, now: () => net.now(), send: (v) => send(v), alone: () => alone(), tone: (L) => quick.tone(L), near: (n) => near(n) }); // Seek
const pad = makePad({ G, me, fmt, art: ART.tide, big: (...a) => big(...a), badge: () => badge(cur().game), st: () => st, now: () => net.now(), nameOf: (p) => nameOf(p), joined: () => !lobbyless && !!(myself && myself.name), net: { on: (p, f) => net.on(p, f), update: (p, v) => net.update(p, v) }, tone: (L) => quick.tone(L), redraw: () => render(), seat, sfx, alone: () => alone(), won: () => won, side: () => teams[me], passed, cutOut, bob: bobs.head, plain: (p) => (players[p] || {}).name || 'Someone', who: (p) => `${av(players[p])} ${nameOf(p)}` }); // Tide
const snatcher = makeSnatchPad({ G, me, fmt, art: ART.snatch, big: (...a) => big(...a), badge: () => badge(cur().game), st: () => st, now: () => net.now(), nameOf: (p) => nameOf(p), joined: () => !lobbyless && !!(myself && myself.name), net: { on: (p, f) => net.on(p, f), update: (p, v) => net.update(p, v) }, tone: (L) => quick.tone(L), redraw: () => render(), seat, sfx, alone: () => alone(), won: () => won, side: () => teams[me], passed, cutOut, bob: bobs.head, plain: (p) => (players[p] || {}).name || 'Someone', who: (p) => `${av(players[p])} ${nameOf(p)}` }); // Snatch
const gloves = makeGloves({ G, me, fmt, art: ART.shove, big: (...a) => big(...a), badge: () => badge(cur().game), st: () => st, now: () => net.now(), nameOf: (p) => nameOf(p), joined: () => !lobbyless && !!(myself && myself.name), net: { on: (p, f) => net.on(p, f), update: (p, v) => net.update(p, v) }, tone: (L) => quick.tone(L), redraw: () => render(), seat, sfx, alone: () => alone(), won: () => won, side: () => teams[me], passed, plain: (p) => (players[p] || {}).name || 'Someone', who: (p) => `${av(players[p])} ${nameOf(p)}` }); // Shove
const stove = makeStove({ G, me, av: (p) => av(players[p]), fmt, art: ART.simmer, big: (...a) => big(...a), st: () => st, now: () => net.now(), joined: () => !lobbyless && !!(myself && myself.name), net: { on: (p, f) => net.on(p, f), update: (p, v) => net.update(p, v) }, redraw: () => render(), seat, sfx, alone: () => alone(), won: () => won, side: () => teams[me], cutOut, bob: bobs.head, plain: (p) => (players[p] || {}).name || 'Someone', who: (p) => `${av(players[p])} ${nameOf(p)}` }); // Simmer
const loft = makeLoft({ G, me, fmt, art: ART.heist, big: (...a) => big(...a), st: () => st, now: () => net.now(), joined: () => !lobbyless && !!(myself && myself.name), net: { on: (p, f) => net.on(p, f), update: (p, v) => net.update(p, v) }, redraw: () => render(), seat, sfx, alone: () => alone(), won: () => won, side: () => teams[me], plain: (p) => (players[p] || {}).name || 'Someone', who: (p) => `${av(players[p])} ${nameOf(p)}` }); // Heist
const hands = makeHands({ G, me, wish: (n) => wishing('movers', n), fmt, art: ART.movers, big: (...a) => big(...a), st: () => st, now: () => net.now(), joined: () => !lobbyless && !!(myself && myself.name), net: { on: (p, f) => net.on(p, f), update: (p, v) => net.update(p, v) }, redraw: () => render(), seat, sfx, alone: () => alone(), won: () => won, side: () => teams[me], plain: (p) => (players[p] || {}).name || 'Someone', who: (p) => `${av(players[p])} ${nameOf(p)}` }); // Movers
const race = makeRace({ me, esc, fmt, art: ART.toss, big: (...a) => big(...a), st: () => st, mine: () => mine, now: () => net.now(), send: (v) => send(v), alone: () => alone(), nameOf: (p) => nameOf(p), sfx: (n) => sfx.play(n), near: (n) => near(n), dance: () => av(myself, 'dance') }); // Glint
const finale = makeFinale({ B: G.wheel.bonus, NAMES, me, esc, fmt, big: (...a) => big(...a), st: () => st, mine: () => mine, now: () => net.now(), send: (v) => send(v), alone: () => alone(), nameOf: (p) => nameOf(p), face: (p, pose) => av(players[p], pose), uid, mask: () => maskHTML(), carat: () => ranking(players, Object.fromEntries(Object.entries(points).filter(([k]) => k.startsWith('w-')))), sfx, redraw: () => render() }); // Carat's bonus round
const together = () => ({ doodle: sketch, bingo: card, ruse: party, differ: look, seek: hunt, tide: pad, simmer: stove, movers: hands, heist: loft, toss: race, shove: gloves, snatch: snatcher }[cur().type] || quick);

/* ---------- where I stand ---------- */
// In Tide the whole team earns the same for the night, so its phones say how many rounds each team has, mine first.
const rounds = () => { if (cur().game !== 'tide' || teams[me] === undefined || !night().on || night().cup) return ''; const w = (st && st.won) || won || [0, 0], t = teams[me] ? 1 : 0; return `Rounds ${w[t]}–${w[1 - t]}`; };
// While a game is on, that's its own points. In between it's the leaderboard, where every game counts the same (night.js).
let nightWas = [], nightNow = null;
const night = () => { const live = liveGame(st), k = [players, points, win, live]; if (!nightNow || k.some((x, i) => x !== nightWas[i])) { nightWas = k; nightNow = nightOf({ players, points, win, live, N: G.night }); nightNow.table = ranking(players, nightNow.points); nightNow.here = !nightNow.on ? nightNow.table : !live ? nightNow.table : ranking(players, Object.fromEntries(Object.entries(points).filter(([x]) => isRound(x) && gameAt(x) === live))); nightNow.cup = nightNow.on && !live; } return nightNow; };
const mineIn = (L) => L.find((q) => q.pid === me), standing = () => mineIn(night().here), onTable = () => mineIn(night().table);
const twoTeams = (g) => g === 'feud' || !!SIDES[g];

/* ---------- sound ---------- */
// This phone always answers its own player: their taps, joining, their turn. What happens to everybody comes from the big screen,
// or from the phone that hosts. With neither (each on their own phone, and this isn't the host's), near() plays it here.
const near = (n) => { if (alone() && !seat) sfx.play(n); };
let ear = null; // what was going on the last time we listened. The first look is silent, so a reload doesn't replay anything
function hear() {
  const s = cur(), inn = !lobbyless && !!(myself && myself.name); if (!st || !inn) { ear = null; return; }
  const M = st.msg || {}, act = s.type === 'feud' || s.type === 'wheel' ? mustAct() && !solo() : s.type === 'doodle' && st.phase === 'pick' && together().up();
  const now = { key: `${st.run}|${s.key}|${st.at}`, phase: st.phase, act: act ? st.tk : '', msg: `${st.key}|${st.at}|${st.tk}|${st.phase}|${M.k}`, crown: s.type === 'final' && !drum(), oops: (st.oops || {}).id || '' }, was = ear; ear = now; if (!was) return;
  if (now.key !== was.key) { if (s.type === 'intro' || s.type === 'teams') near('start'); else if (s.type === 'board') near('climb'); else if (s.key === 'e-doodle') near('start'); else if (s.type === 'ending') { const r = finale.place(); near(r === 1 ? 'fanfare' : 'toot'); } else if (['doodle', 'bingo', 'ruse'].includes(s.type) && st.phase !== 'twist') near('lead'); }
  if (now.phase !== was.phase && st.phase === 'twist') near('start'); if (now.phase !== was.phase && st.phase === 'shake') near('horn');
  if (now.phase !== was.phase && now.key === was.key) { const x = { doodle: { draw: 'go' }, ruse: { cards: 'climb', night: 'night', dawn: 'start', talk: 'lead', vote: 'go' } }[s.type]; if (x && x[st.phase]) near(x[st.phase]); }
  if (now.crown && !was.crown) { const r = onTable(); near(r && r.score && r.place === 1 ? 'fanfare' : 'toot'); }
  if (now.phase !== was.phase && st.phase === 'done' && !isDirect(s.type)) setTimeout(() => near((points[s.key] || {})[me] > 0 ? 'good' : 'time'), 250); // the points come right behind it
  else if (now.msg !== was.msg && M.k && s.type === 'wheel' && M.pid === me) near({ hit: 'ding', miss: 'nope', slow: 'time', fake: 'nope', bonk: 'bonk' }[M.k]);
  else if (now.msg !== was.msg && s.type === 'wheel' && (M.hu || []).includes(me)) { near('sparkle'); if (navigator.vibrate) navigator.vibrate([40, 50, 40]); }
  else if (now.msg !== was.msg && M.k && s.type === 'feud') near({ hit: 'ding', nope: 'nope', kept: 'nope', stole: 'toot', dup: 'time' }[M.k]);
  if (now.oops && now.oops !== was.oops && st.oops.pid === me) near('nope');
  if (now.act && now.act !== was.act && !seat) setTimeout(() => sfx.play('turn'), now.msg !== was.msg && M.k ? 450 : 0); // the host's own phone hears it from the page behind
}
// Every button answers, unless what it does makes a sound already. Not where buttons are held or hammered, and never at night in Ruse: nobody may hear who's picking.
document.addEventListener('click', (e) => {
  if (!e.target.closest || !e.target.closest('button,a') || e.target.closest('.qcard,.pad,.stove,.loft,[data-kit]') || hushed()) return; sfx.touch();
});
const hushed = () => !!st && cur().type === 'ruse' && st.phase === 'night';

/* ---------- screens ---------- */
// The old screen fades while the new one comes into focus under it. Your name and points at the top stay where they are.
function turn(joined, same, held, html) {
  const app = $('app'), old = app.querySelector('main:not(.passing)'), m = document.createElement('main'); m.className = same ? 'same' : held ? 'held' : ''; m.innerHTML = html;
  if (joined !== !!$('head')) { if (joined) app.insertAdjacentHTML('afterbegin', '<header id="head"></header>'); else $('head').remove(); }
  if (old) old.replaceWith(m); else app.insertBefore(m, line.parentNode === app ? line : null);
}
let drumT = 0, round = '', still = ''; // still = redrawing the same screen after a tap, so it shouldn't animate in again
// What this phone has seen before (seen.js): it writes down every new picture, and tells the room when somebody joins and after every round, so the host can pick something new for everybody.
let toldRoom = '';
function remember() {
  const g = cur().game; if (!keeps(g) || lobbyless || !myself || !myself.name) { toldRoom = ''; return; } if (note(g, st)) toldRoom = '';
  if (toldRoom === g) return; toldRoom = g; Object.entries(tale(g)).forEach(([k, text]) => net.update(`ans/${k}/${me}`, { text }));
}
function render() { remember(); if (cur().game) sfx.game(lookOf(cur().game));
  if (!loaded && !lobbyless) return;
  const s = cur(), joined = !lobbyless && !!(myself && myself.name), th = themeOf(s);
  const v = lobbyless ? askCode() : !joined ? join() : view(s), typing = document.activeElement && document.activeElement.tagName === 'INPUT' ? document.activeElement.id : '';
  const next = v.key !== built, same = next && v.still && v.still === still; if (next && !same) fadeFrom($('app').querySelector('main'), { ms: 260, up: scrollY });
  document.body.dataset.type = joined ? s.type : 'lobby'; document.body.dataset.cz = joined && st && st.phase === 'shake' ? (st.msg || {}).c : ''; document.body.dataset.stake = joined && s.type === 'wheel' ? (s.key === 'w-bonus' ? 3 : st.x ? Math.min(3, st.x) : '') : joined && s.type === 'toss' ? st.x || '' : '';
  if (document.body.dataset.theme !== th) { const c = $('card'), h = document.documentElement; if (!built) { h.classList.add('first'); setTimeout(() => h.classList.remove('first'), 100); } if (th !== 'home') { if (c.dataset.theme && c.dataset.theme !== th) fadeFrom(c, { ms: 700 }); c.dataset.theme = th; } document.body.dataset.theme = th; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim(); }
  if (next) { still = v.still || ''; const held = round === cur().key; round = cur().key; built = v.key; turn(joined, same, held, v.html); if (v.bind) v.bind(); const e = typing && $(typing); if (e) e.focus({ preventScroll: true }); else if (!same) scrollTo(0, 0); }
  guide(s, joined); hear(); if (joined) head(); flash(turnNow(), av(myself)); if (v.live) v.live(); fit(); drawBoard(); drawSheet(); { const up = mustAct(); if (up && !helpUp) { help.show(false); stopSending(); } helpUp = up; }
  const w = drum(); if (w) { clearTimeout(drumT); drumT = setTimeout(render, w + 50); }
}
let guest = null, guestIs = '', says = {}; // says = what the game wants on this page: { practice: true, guide: ['look', 'Look at the big screen'] } (../family/phone.js)
window.GUEST_SAYS = (x) => { const k = JSON.stringify(x || {}); if (k === JSON.stringify(says)) return; says = x || {}; if (guestIs) { guide(cur(), true); head(); } };
// The line at the bottom that says what to do now (guide.js). Only with a big screen: without one the board takes this page's place whenever there's nothing to do.
const line = document.createElement('div'); line.className = 'gd'; line.hidden = true; line.setAttribute('role', 'status');
function guide(s, joined) {
  // Without a big screen the phone shows the whole game, so there's no bar and no screens of a few words. The sizes (sizes.css) stay.
  const css = $('guidecss'), off = alone() || seat; if (css && css.disabled !== off) css.disabled = off;
  const v = st && mine && mine.tk === st.tk, up = !!st && mustAct(), g = guestIs ? says.guide : !joined || (st && st.try) || alone() || seat ? '' : guideFor({ st: st || {}, type: s.type, ph: (st || {}).phase, solo: onlyMe(), mine: !!myGo() || (s.type === 'doodle' && draws(st || {}, me)), next: isNext(), up: up || (!!st && st.phase === 'steal' && st.key === 'w-bonus' && finale.up()), guess: canGuess() && !Hunch.picked(st, mine), arms: s.type === 'feud' && (['play', 'steal'].includes((st || {}).phase) ? arsenal(teams[me]) : (st || {}).phase === 'done' ? keep(teams[me]) : {}).key === 'arm', sent: s.type === 'ruse' ? party.sent() : isQuick(s.type) && s.type !== 'tempo' ? !up : !!v, did: !!v, team: teams[me], out: !!st && s.type === 'ruse' && party.idle(), plays: !!$('pad') || !!$('stove'), name: nameOf, me, now: net.now() });
  if (line.parentNode !== $('app')) $('app').append(line); const h = g ? guideHTML(g) : ''; line.hidden = !g; if (line._h === h) return; line._h = h; line.innerHTML = h; line.className = `gd g-${g ? g[0] : ''}`; void line.offsetWidth; line.classList.add('new');
}
// Only when the screen itself changed. An iPhone also says 'resize' while somebody pulls at the page.
let screenWas = `${document.documentElement.clientWidth}x${Math.round(screenTall())}`; addEventListener('resize', () => { const now = `${document.documentElement.clientWidth}x${Math.round(screenTall())}`; if (now !== screenWas) { screenWas = now; fit(); } });
// Your turn, in a game where people take turns: the phone flashes, and the top bar says so until it's over (turn-sign.js). On your own it's always your turn.
const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), flash = makeMine(calm);
const isNext = () => !!st && String(st.nx || '').split(',').includes(me); // four at a time in Easel
const onlyMe = () => Object.keys(players).length < 2;
// myGo = it's this player's go. turnNow = the same, for the big sign, which nobody needs who plays alone.
const turnNow = () => (onlyMe() ? null : myGo());
const myGo = () => { const f = st && !st.try && myself && myself.name && !lobbyless && YOURS[cur().game]; return f && isRound(st.key) && !(st.key.startsWith('f-') && st.key !== 'f-fast' && mine && mine.tk === st.tk) ? f(st, me, teams[me]) : null; };
const ADD = `<button type="button" class="score add" data-invite aria-label="Invite a friend">${PLUS}<span>Invite</span></button>`; // in sight all the time, except when they're up or next
function head() {
  if (guestIs && says.practice) { const h = `<b class="tryon">Practice</b><b class="tryon no">${says.skipped ? 'Waiting for the others' : 'Nothing counts yet'}</b><span id="clock" hidden></span>${says.skipped ? '' : '<button type="button" class="score" data-skip aria-label="Skip practice">Skip</button>'}`; if ($('head')._h !== h) { $('head')._h = h; $('head').innerHTML = h; } return; }
  if (drum() && $('head').innerHTML) return; const up = turnNow();
  if (st && (st.try || /-try$/.test(st.key))) { const h = `<b class="tryon">Practice</b><b class="tryon no">${passed() && (st.phase === 'over' || (mine && mine.tk === st.tk)) ? 'Waiting for the others' : 'Nothing counts yet'}</b><span id="clock" hidden></span>${seat || st.phase === 'over' || passed() ? '' : '<button type="button" class="score" data-skip aria-label="Skip practice">Skip</button>'}`; if ($('head')._h !== h) { $('head')._h = h; $('head').innerHTML = h; clock(); } return; }
  const r = standing(), cup = night().cup ? '🏆 ' : '', t = cur().game === 'feud' && teams[me] !== undefined ? `<i class="side t${teams[me] ? 1 : 0}"></i>` : '';
  const h = `${up ? `<b class="tsyou">${up.word}</b>` : `<button type="button" id="mename">${av(myself)} ${esc(myself.name)}${t}</button>${isNext() ? '<b class="tsnx">You’re next</b>' : ''}`}<span id="clock" hidden></span>${up || isNext() ? '' : ADD}<button type="button" class="score" data-score aria-label="Your points, round by round">${rounds() || `${cup}${r && r.score && !up && !isNext() ? `#${r.place} · ` : ''}${fmt((r ? r.score : 0) + (cur().type === 'seek' && st ? hunt.sofar() : 0))} pts`}</button>${cur().game === 'ruse' ? '<button type="button" class="score help" data-guide aria-label="How to play">?</button>' : ''}`;
  if ($('head')._h !== h && !leaving) { $('head')._h = h; $('head').innerHTML = h; clock(); }
}
// The seconds left, for whoever has to do something. Not in Tempo, which hides the time, or Shade, which shows its own. The big screen runs the real clock; this one reads the same start and limit.
const mustAct = () => { const s = cur(), t = teams[me]; if (st && s.key === 'e-doodle') return gallery.up(); if (st && st.key === 'f-fast') return !!st.limit && ((st.phase === 'quick' && seatIn() >= 0 && stepOf(seatIn()) < G.feud.finalQuestions) || (st.phase === 'pick' && t !== undefined && !st.full && !duoOf()[t])); return !!st && !!st.limit && (isQuick(s.type) ? together().up() : s.type === 'wheel' ? st.turn === me && ['spin', 'letter', 'letters', 'solve'].includes(st.phase) : s.type === 'feud' && ((st.phase === 'face' && (st.face || []).includes(me)) || (['choice', 'play'].includes(st.phase) && st.turn === me) || (allAnswer(st) && t === (st.phase === 'steal' ? 1 - st.team : st.team))) && !(mine && mine.tk === st.tk)); };
function clock() {
  const e = $('clock'); if (!e) return; const on = (mustAct() || (!!st && st.key === 'w-bonus' && st.phase === 'steal' && finale.up())) && !st.try && !['tempo', 'shade', 'bingo', 'differ', 'toss', ...DIRECT].includes(cur().type) && (cur().type !== 'seek' || hunt.hunting()), n = on ? Math.ceil(Math.max(0, st.t0 + st.limit - net.now()) / 1000) : 0;
  e.hidden = !on; if (e.textContent !== String(n)) { e.textContent = n; if (on && n > 0 && n <= 5) near('tick'); } e.classList.toggle('hurry', on && n <= 5);
}
setInterval(clock, 250);
// Slow typists: just before the clock runs out, whatever is in the box goes in as it is, instead of being lost. The big screen waits a moment longer for it.
// In Carat it's the letter they tapped but didn't confirm. A half-typed answer to the whole puzzle never goes by itself: a wrong one costs them turns. In the bonus round it costs nothing.
// Easel does the same with a guess (doodle-phone.js).
setInterval(() => {
  if (!st || !st.limit || !myself) return; const left = st.t0 + st.limit - net.now(), g = cur().type; if (left > 450 || left < -600 || !['feud', 'wheel'].includes(g)) return;
  const send = (box, form) => { const e = $(box), f = $(form); if (e && f && f.onsubmit && e.value.trim()) f.onsubmit(new Event('submit')); };
  if (g === 'feud') { if (mustAct() && !(mine && mine.tk === st.tk)) send('answer', 'say'); } else if (st.key === 'w-bonus') { if ((st.phase === 'solve' && st.turn === me) || (st.phase === 'steal' && finale.up())) send('guess', 'solve'); }
  else if (st.phase === 'letter' && st.turn === me && pick && !(mine && mine.letter && mine.letter.tk === st.tk) && $('take') && !$('take').disabled) $('take').onclick();
}, 100);
const canSolve = () => !!st && cur().type === 'wheel' && ['toss', 'spin', 'turning', 'letter', 'said', 'shake'].includes(st.phase) && !((((st.tries || {})[me] || {}).until || 0) > st.no);
// Somebody else is up, so this player can guess which letter they'll call (hunch.js).
const canGuess = () => !!st && cur().type === 'wheel' && !!st.turn && st.turn !== me && !!players[st.turn] && Hunch.open(st, net.now());
// What this page has that the board doesn't, for the button that opens it (turns.js). '' = nothing, so there's no button.
function pageName() {
  if (!myself || !myself.name) return 'My name'; const { type } = cur(), ph = st ? st.phase : '', r = standing();
  if (type === 'lobby') return 'My selfie'; if (type === 'teams') return 'My team'; if (type === 'ending' && ph === 'vote') return 'My vote'; if (['board', 'final', 'ending'].includes(type)) return r && r.score && !drum() ? 'My place' : '';
  if (ph === 'twist') return ''; if (type === 'ruse') return party.label(); if (type === 'bingo') return card.label(); if (type === 'differ') return look.label();
  if (cur().key === 'w-bonus') return finale.up() ? (st.phase === 'steal' ? 'My guess' : 'My turn') : '';
  if (type === 'wheel') return mustAct() ? 'My turn' : canGuess() && !Hunch.picked(st, mine) ? 'Guess the letter' : canSolve() ? 'Solve' : ['toss', 'spin', 'turning', 'letter', 'said', 'shake'].includes(ph) ? 'My guess' : ''; // My guess = it was wrong, and the page says when they can try again
  return type !== 'feud' ? '' : mustAct() ? 'My turn' : solo() ? '' : (ph === 'done' ? keep : arsenal)(teams[me]).key === 'arm' ? 'Make trouble' : 'My team';
}
// Without a big screen the board covers this page. The first time in a round that they can throw something, the page comes to the front by itself; after that there's the button.
let armedAt = '', guessedAt = 0, shutT = 0; // guessedAt = when they last tapped a letter, so they see it light up before the page goes
const arms = () => {
  // In Carat the page comes up at the start of somebody's turn, once everybody has seen whose it is, and goes away with the guess or when the wheel turns.
  if (st && canGuess()) return st.phase === 'spin' && st.sp === 1 && net.now() - st.t0 > 1700 && (!Hunch.picked(st, mine) || net.now() - guessedAt < 900);
  if (!st || cur().type !== 'feud' || !['play', 'steal'].includes(st.phase) || !st.limit || mustAct() || st.t0 + st.limit - net.now() < 5000 || arsenal(teams[me]).key !== 'arm') return false;
  const k = `${st.run}|${st.key}|${st.at}|`; if (!armedAt.startsWith(k)) armedAt = k + st.tk; return armedAt === k + st.tk;
};
window.PLAYER = {
  arms: () => arms(),
  me, up: () => mustAct() || (!!st && st.phase === 'toss' && canSolve()) || (!!st && st.key === 'w-bonus' && finale.up()), typing: () => { const e = document.activeElement; return (seat && (!sheet.hidden || help.open() || sending())) || (!!e && e.tagName === 'INPUT') || (!!$('guess') && !!draft.trim()); },
  joined: () => !!(myself && myself.name), label: () => pageName(), // what the button that brings this page back says
  solve: (ask) => { const can = canSolve() && !mustAct(); if (!ask && can && !(canGuess() && !Hunch.picked(st, mine))) { if (!$('guess') && $('know')) $('know').onclick(); else if ($('guess')) $('guess').focus({ preventScroll: true }); } return can; } // ask = only asking whether they could
};

// The keyboard. An iPhone doesn't make the page smaller for it: it lies on top, and the page slides up until the box is in the middle of what's left, so the top is gone and there's nothing under the box.
// So the page is made exactly as big as what shows (--vv), wherever the phone slid it to (--vt), and everything fits in there (.typing in index.html). .short = little is left, .tiny = next to nothing. In front of the big screen (seat) this page is inside another one, and only the outer page is told.
// Only while there's a box to type in: an iPhone also says that less shows while somebody pulls the page down, and that isn't a keyboard.
{ const W = seat ? window.parent : window, V = W.visualViewport, h = document.documentElement; let tall = 0, wide = 0;
  const box = (e) => (e && ((e.tagName === 'INPUT' && !/^(file|checkbox|radio|range|button|submit)$/.test(e.type)) || e.tagName === 'TEXTAREA') && !e.disabled ? e : null);
  const keys = () => {
    if (V.scale > 1.1) return; if (Math.abs(V.width - wide) > 1) { wide = V.width; tall = 0; } tall = Math.max(tall, V.height, W.innerHeight);
    const was = h.classList.contains('typing'), write = !!box(document.activeElement) || (!!seat && !!box(W.document.activeElement)), on = write && tall - V.height > 120; if (write) h.style.setProperty('--vv', `${Math.round(V.height)}px`); else h.style.removeProperty('--vv'); h.style.setProperty('--vt', `${Math.max(0, Math.round(V.offsetTop))}px`);
    h.classList.toggle('typing', on); h.classList.toggle('short', on && V.height < 400); h.classList.toggle('tiny', on && V.height < 230); if (on !== was) fit(); if (on && !was) { scrollTo(0, 0); if (seat) W.scrollTo(0, 0); }
    const m = document.querySelector('main'), e = on && m && m.contains(document.activeElement) ? document.activeElement : null; if (!e) return; // on the smallest phones not everything fits, but the box always shows
    const r = e.getBoundingClientRect(), a = m.getBoundingClientRect(), low = a.bottom - (V.height < 230 ? 8 : 52); if (r.bottom > low) m.scrollTop += r.bottom - low; else if (r.top < a.top) m.scrollTop -= a.top - r.top;
  };
  if (V) { V.addEventListener('resize', keys); V.addEventListener('scroll', keys); keys(); }
  // A tap on a box opens the keyboard without the slide.
  let tap = null;
  document.addEventListener('touchstart', (e) => { const p = e.touches[0]; tap = e.touches.length === 1 ? { x: p.clientX, y: p.clientY, t: Date.now() } : null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const b = box(e.target), p = e.changedTouches[0]; if (!b || !tap || document.activeElement === b || Math.hypot(p.clientX - tap.x, p.clientY - tap.y) > 10 || Date.now() - tap.t > 450) return;
    e.preventDefault(); b.focus({ preventScroll: true }); try { b.setSelectionRange(b.value.length, b.value.length); } catch { /* this kind of box has no caret to move */ }
  }, { passive: false }); }

/* ---------- the board, on this phone ---------- */
// When everybody plays on their own phone, everybody gets the host's board, wheel, tiles and all. It lies over this page and steps aside when there's something to do here.
let board = null, boardAt = '', auto = '', hand = '';
const flipBtn = document.createElement('button'); flipBtn.type = 'button'; flipBtn.id = 'flip'; flipBtn.hidden = true;
const scoreBtn = document.createElement('button'); scoreBtn.type = 'button'; scoreBtn.id = 'mypts'; scoreBtn.hidden = true; scoreBtn.dataset.score = ''; scoreBtn.setAttribute('aria-label', 'Your points, round by round');
const helpBtn = document.createElement('button'); helpBtn.type = 'button'; helpBtn.id = 'myhelp'; helpBtn.hidden = true; helpBtn.dataset.guide = ''; helpBtn.textContent = '?'; helpBtn.setAttribute('aria-label', 'How to play');
const addBtn = document.createElement('button'); addBtn.type = 'button'; addBtn.id = 'myadd'; addBtn.hidden = true; addBtn.dataset.invite = ''; addBtn.innerHTML = PLUS; addBtn.setAttribute('aria-label', 'Invite a friend');
const help = howTo(); let helpUp = false; // how Ruse works. Like the points, it closes when your turn starts
const sheet = document.createElement('div'); sheet.id = 'sheet'; sheet.hidden = true; document.body.append(sheet);
const shed = () => { const b = board; b.removeAttribute('id'); b.className = 'board0'; if (document.documentElement.classList.contains('see')) b.classList.add('up'); void b.offsetWidth; b.classList.remove('up'); setTimeout(() => b.remove(), 400); }; // the last game's board fades away
function drawBoard() {
  const s = cur(), on = !seat && !lobbyless && !!(myself && myself.name) && alone() && !!st.game && ['lobby', 'rule', 'intro', 'teams', ...PLAYED, 'board', 'final', 'ending'].includes(s.type);
  if (on && boardAt !== `${code}${st.game}`) {
    if (board) shed(); boardAt = `${code}${st.game}`; auto = hand = '';
    board = document.createElement('iframe'); board.id = 'board'; board.title = 'The game'; board.inert = true; board.tabIndex = -1;
    board.src = `./host.html?${net.live ? '' : 'demo&'}game=${st.game}&watch=${code || 'DEMO'}&me=${me}&v=${VERSION}`; document.body.append(board, flipBtn, scoreBtn, helpBtn, addBtn);
  } else if (board && !alone()) { shed(); board = null; boardAt = ''; }
  const B = board && board.contentWindow && board.contentWindow.BOARD, up = on && !!B && B.ready(), mine_ = !!st && !!st.try, want = up && !mine_ ? front(st, s.type, window.PLAYER, true) : 'phone'; // until it has loaded, this page does it all
  const sp = st ? spell(st, want) : ''; if (sp !== auto) { auto = sp; hand = ''; }
  let now = up ? hand || want : 'phone', t = up && !mine_ ? other(st, s.type, now, want, window.PLAYER) : ''; if (up && !t && now !== want) { hand = ''; now = want; t = other(st, s.type, now, want, window.PLAYER); }
  const h = document.documentElement; h.classList.toggle('seat', seat || !!t); h.classList.toggle('see', now === 'board'); $('app').inert = now === 'board'; flipBtn.hidden = !t; scoreBtn.hidden = addBtn.hidden = now !== 'board'; helpBtn.hidden = now !== 'board' || s.game !== 'ruse';
  if (t && flipBtn.textContent !== t) flipBtn.textContent = t;
  if (up) { const r = standing(), p = rounds() || `${night().cup ? '🏆 ' : ''}${fmt(r ? r.score : 0)} pts`; if (!drum() && scoreBtn.textContent !== p) scoreBtn.textContent = p; }
}
flipBtn.onclick = () => {
  hand = document.documentElement.classList.contains('see') ? 'phone' : 'board'; if (hand === 'board' && document.activeElement) document.activeElement.blur(); drawBoard();
  if (hand === 'phone') window.PLAYER.solve();
};
setInterval(drawBoard, 200);
// The board itself takes no taps. In Petal people do tap the clue on it, and what they want is their card.
document.addEventListener('click', (e) => { if (document.documentElement.classList.contains('see') && [document.body, document.documentElement, board].includes(e.target) && !flipBtn.hidden && flipBtn.textContent === 'My card') flipBtn.click(); });

/* ---------- where my points came from ---------- */
// Tap your score, in the top corner or under the board. It closes by itself when your turn starts.
let wasUp = false;
function drawSheet() {
  if (sheet.hidden) return; const up = mustAct(), start = up && !wasUp; wasUp = up; if (!myself || !myself.name || start) { sheet.hidden = true; return; }
  const N = night(), r = onTable(), going = st && PLAYED.includes(cur().type) && st.phase !== 'done' ? st.key : '', L = breakdown(me, points, log, info, going), n = N.table.length;
  // The heading of a game: what it paid on the leaderboard, and what that was for. A game that's still going, or that doesn't count, shows its own points.
  const top = (g) => {
    const X = N.games[g.game], x = X && X.rows.find((q) => q.pid === me), name = esc(NAMES[g.game]), own = `${fmt(g.total)} ${name} points`; if (!N.on || !x) return `<h3>${name}<b>${fmt(g.total)}</b></h3>`;
    const why = X.live ? `Not over yet. ${x.zero ? 'You have no points so far' : `You’re ${nth(x.place)} so far`}${twoTeams(g.game) ? ' with your team' : ''}.` : X.alone ? 'You played this one alone, so it isn’t on the leaderboard.' : X.none ? 'Nobody scored, so it doesn’t count.' : x.zero ? 'You didn’t score, so this is for playing along.' : `${twoTeams(g.game) ? 'Your team came' : 'You came'} ${nth(x.place)}. ${own}.`;
    return X.live || X.alone || X.none ? `<h3>${name}<b>${fmt(g.total)}</b></h3><p class="why">${why}</p>` : `<h3>${name}<b class="cup">🏆 +${fmt(x.pay)}</b></h3><p class="why">${why}</p>`;
  };
  // A game that was played before and then again: one line for each earlier time (ledger.js).
  const before = plays(points).filter((x) => x.key !== x.game && (points[x.key] || {})[me] !== undefined).map((x) => {
    const X = N.games[x.key], q = X && X.rows.find((y) => y.pid === me), name = `${esc(NAMES[x.game])}, ${nth(x.no)} time`, raw = points[x.key][me]; if (!q || !N.on || X.alone) return `<section><h3>${name}<b>${fmt(raw)}</b></h3></section>`;
    return `<section><h3>${name}<b class="cup">🏆 +${fmt(q.pay)}</b></h3><p class="why">${q.zero ? 'You didn’t score, so this is for playing along.' : `${twoTeams(x.game) ? 'Your team came' : 'You came'} ${nth(q.place)}. ${fmt(raw)} ${esc(NAMES[x.game])} points.`}</p></section>`;
  }).join('');
  const h = `<div role="dialog" aria-modal="true" aria-label="Your points"><h2>${av(myself)} <span>${esc(myself.name)}</span><b>${N.on ? '🏆 ' : ''}${fmt(r ? r.score : 0)}</b></h2>${r && r.score && !drum() ? `<p class="hint">#${r.place} of ${n}${N.on ? ' on the leaderboard' : ''}</p>` : ''}${N.on ? `<p class="how">Every game counts the same: ${ladder(n, G.night, fmt)}.</p>` : ''}<div class="book">${L.map((g) => `<section>${top(g)}${g.rounds.map((x) => `<div class="${x.pts ? '' : 'none'}"><span>${x.one} ${x.n}${x.live ? ', still going' : ''}</span><b>${fmt(x.pts)}</b>${x.title ? `<p>${esc(x.title)}</p>` : ''}${x.live ? '' : x.parts.map(([t, v]) => `<small>${t}<i>${v > 0 ? '+' : ''}${fmt(v)}</i></small>`).join('')}</div>`).join('')}</section>`).join('') + before || '<p class="hint">No points yet. They show up here after your first round.</p>'}</div><div class="two">${seat ? '' : `<button type="button" class="ghost" data-hush>${sfx.muted ? 'Turn sound on' : 'Turn sound off'}</button>`}<button type="button" class="ghost" data-invite>Invite a friend</button></div>${OTHER()}<button type="button" class="go" data-shut>Close</button></div>`;
  if (sheet._h !== h) { const y = (sheet.querySelector('.book') || {}).scrollTop || 0; sheet._h = h; sheet.innerHTML = h; sheet.querySelector('.book').scrollTop = y; }
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-score]')) { if (document.activeElement) document.activeElement.blur(); sheet.hidden = false; wasUp = mustAct(); drawSheet(); } else if (e.target.closest('[data-hush]')) { sfx.set(sfx.vol || .7, !sfx.muted); drawSheet(); } else if (e.target.closest('[data-invite]')) { sheet.hidden = true; share(true); } else if (e.target === sheet || e.target.closest('[data-shut]')) sheet.hidden = true;
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet.hidden = true; });
// This device can stop playing and be the big screen instead. On the device that hosts, the room and everybody in it stay (seat.js).
// Anybody else's opens a game of its own, so that's only offered on a tablet or a computer, and it takes a second tap.
const bigScreen = () => (seat || Math.min(screen.width, screen.height) >= 700 ? '<button type="button" class="ghost" data-big>Make this the big screen</button>' : '');
let bigSure = 0;
document.addEventListener('click', async (e) => {
  const b = e.target.closest && e.target.closest('[data-big]'); if (!b) return;
  if (seat) return window.parent.TO_BIG();
  if (Date.now() - bigSure > 4000) { bigSure = Date.now(); b.textContent = 'Tap again. Friends scan a new code'; setTimeout(() => { b.textContent = 'Make this the big screen'; }, 4000); return; }
  if (gone) return; gone = true; if (myself) { dropFace(net, me); await Promise.race([net.remove(`players/${me}`), new Promise((yes) => { setTimeout(yes, 1500); })]).catch(() => {}); }
  try { sessionStorage.setItem('party-way', 'phones'); } catch { /* it asks */ }
  const g = st && PLAYED.includes(st.game) ? st.game : '', demo = net.live ? '' : 'demo&'; onward(getComputedStyle(document.body).getPropertyValue('--bg'), () => location.replace(g ? `./host.html?${demo}game=${g}&seat=big` : `../${demo ? '?demo' : ''}`));
});
let leaving = 0;
document.addEventListener('click', (e) => {
  if (!e.target.closest || !e.target.closest('#mename')) return;
  if (leaving) { clearTimeout(leaving); leaving = 0; sfx.play('bye'); net.remove(`players/${me}`); dropFace(net, me); joinName = null; return; }
  $('mename').textContent = 'Tap again to leave the game'; leaving = setTimeout(() => { leaving = 0; if ($('head')) $('head')._h = ''; render(); }, 2500);
});

// Both teams, with everybody in them. Tap the other one to switch; the big screen makes the move (moveTeams in host.js).
let moving = null;
// A team can be full (most in sides.js). Then you keep your place in line until somebody there wants to swap.
const fullTeam = (g, n) => !!(SIDES[g] || {}).most && Object.keys(players).filter((p) => players[p] && players[p].name && teams[p] === n).length >= SIDES[g].most, wishing = (g, n) => !!moving && !!st && moving.at === st.at && moving.to === n && teams[me] !== n && fullTeam(g, n);
function pickTeam(t) {
  const side = (n) => Object.keys(players).filter((p) => players[p] && players[p].name && teams[p] === n), free = SIDES[cur().game], stuck = !free && side(t).length < 2, to = moving && moving.at === st.at && moving.to !== t && net.now() - moving.t < 3000;
  const card = (n) => { const L = side(n).map((p) => (p === me ? '<b>You</b>' : esc(players[p].name))), on = n === t, no = !on && fullTeam(cur().game, n), wish = no && wishing(cur().game, n); return `<button type="button" class="pickteam t${n}" data-team="${wish ? t : n}" aria-pressed="${on}"${on || stuck || (to && !no) ? ' disabled' : ''}>${free ? free.team(n).crew : crew(n)}<span><strong>${TEAM(n)}</strong><small>${L.join(', ') || 'Nobody yet'}</small></span>${on ? '<em>Your team</em>' : stuck ? '' : `<em>${wish ? 'Waiting' : no ? 'Full' : to ? 'Switching…' : 'Switch'}</em>`}</button>`; };
  if (!free && naming === st.at) { const now = (((info || {}).teams || [])[t] || {}).name || TEAMS0[t]; return { key: `name${t}`, html: `<h1>Name your team</h1><form id="teamname"><input maxlength="22" value="${esc(now)}" aria-label="Team name" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="go">Save</button></form><p class="hint">Everyone sees it right away</p>`, bind: bindName }; }
  const html = `<h1>Pick your team</h1>${card(0)}${card(1)}${free ? '' : `<button type="button" class="rename" data-rename>Rename ${TEAM(t)}</button>`}<p class="hint">${!stuck && !alone() && !wishing(cur().game, 1 - t) ? '' : stuck ? `You’re the only one on ${TEAM(t)}, so you can’t switch yet` : wishing(cur().game, 1 - t) ? `${TEAM(1 - t)} is full. You’ll switch when somebody there wants to swap.` : free ? free.hint : 'Tap the other team to switch'}</p>`;
  return { key: `teams${html}`, still: 'teams', html };
}
let naming = 0; // when this player opened the name of their team, on this list of teams (st.at)
function bindName() {
  const f = $('teamname'); if (!f) return; const i = f.querySelector('input'); if (i !== document.activeElement) { i.focus({ preventScroll: true }); i.select(); }
  f.onsubmit = (e) => { e.preventDefault(); const x = i.value.trim(); naming = 0; i.blur(); if (x && x !== i.defaultValue) { sfx.play('send'); net.set(`ans/teams/${me}`, { tk: String(st.at), t: net.now(), text: `name:${x.slice(0, 22)}` }); } render(); };
}
document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-rename]') && cur().type === 'teams') { naming = st.at; render(); } });
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-team]'); if (!b || (cur().type !== 'teams' && !(SIDES[cur().type] && st.phase === 'done'))) return; // between two rounds too, where a game has a side of its own
  const to = +b.dataset.team; moving = { to, t: net.now(), at: st.at }; sfx.play('send'); net.set(`ans/teams/${me}`, { tk: String(st.at), t: net.now(), text: String(to) }); render(); setTimeout(render, 3100);
});

function view(s) {
  if (st && st.phase === 'over' && st.try) return practice.view();
  if (st && st.phase === 'over' && /-try$/.test(st.key)) return practice.ask({ key: `${st.run}|${st.key}|${st.at}`, end: { e: ART[s.type], h: 'Got the hang of it?', p: '' }, set: passed(), ready: () => vote('ready'), again: () => vote('again') }); if (s.type === 'try') return { key: 'try', html: big('👋', 'Practice round', 'Nothing counts yet') };
  if (s.key === 'w-bonus' && st.phase !== 'twist') return finale.view(); if (s.key === 'e-doodle') return gallery.view(`${st.run}|${st.key}|${st.at}`); if (s.type === 'ending') return finale.ending();
  if (s.type === 'wheel') return wheel();
  if (s.type === 'feud') return feud();
  if (guestOf(st)) return { key: `guest|${st.game}`, html: '' };
  if (isQuick(s.type)) return st.phase === 'twist' ? twist(s.type) : ['doodle', 'ruse', 'differ', 'seek', 'toss', ...DIRECT].includes(s.type) ? together().view(`${st.run}|${st.key}|${st.at}`) : (s.type === 'bingo' ? card : quick).view(s.type, `${st.run}|${st.key}|${st.at}`);
  const r = onTable(), t = teams[me], score = r && r.score ? (night().on ? `You’re #${r.place} on the leaderboard with ${fmt(r.score)} points` : `${fmt(r.score)} points so far`) : '';
  if (s.type === 'lobby') return { key: `lobby${hasFace(me)}`, html: big(kept() ? tee(av(myself, 'move')) : av(myself, 'move'), 'You’re in!', seat ? 'Tap Start when you’re ready. Invite lets friends in.' : alone() ? 'We start soon.' : '') + (s.game === 'ruse' ? '<button type="button" class="ghost" data-guide>How to play</button>' : '') + '<button type="button" class="ghost" data-invite>Invite a friend</button><button type="button" class="ghost" data-cam>Change my selfie</button>' + OTHER() + bigScreen() };
  if (s.type === 'rule') { const n = Object.values(players).filter((p) => p && p.name).length, two = twoTeams(st.game); return { key: `rule${n}`, html: big('🏆', 'Every game counts the same', `${cap(ladder(two ? 2 : n, G.night, fmt))}.${!two && n > 3 ? ' Everybody who plays gets points.' : ''}`) }; }
  if (s.type === 'intro' && s.game === 'ruse') { const k = Math.min(LAST, st.pg || 0), n = Object.values(players).filter((p) => p && p.name).length; return { key: `${s.key}${k}|${n}`, html: big(ART.ruse, STEPS[k].t, STEPS[k].p(n)) }; }
  if (s.type === 'intro') return { key: s.key, html: big(ART[s.game] || (lookOf(s.game) === 'wheel' ? DIAMOND : '📣'), NAMES[s.game], esc(s.game === 'doodle' ? introLine(Object.values(players).filter((p) => p && p.name).length, G.doodle) : G[s.game].line)) + (isDirect(s.game) && !isGuest(s.game) && !alone() ? TURN : '') };
  if (s.type === 'teams') return t === undefined ? { key: 'teams', html: big('⏳', 'Picking teams…') } : pickTeam(t);
  if (s.type === 'final') {
    if (drum()) return { key: 'drum', html: big('<span class="shake">🥁</span>', 'And the winner is…') };
    return { key: `final${r && r.place}${r && r.score}`, html: r && r.score && r.place <= 3 ? big(av(myself, r.place === 1 ? 'trophy' : 'move'), ['You win the night!', 'Second place!', 'Third place!'][r.place - 1], `${fmt(r.score)} points`) : big(myself && myself.name ? av(myself, 'move') : '🎉', 'What a night!', r && r.score ? `You finished #${r.place} with ${fmt(r.score)} points` : 'Thanks for playing') };
  }
  if (s.type === 'trail') return { key: 'trail', html: big('🧳', NAMES.trail, 'Taking you there…') };
  if (s.type === 'board') { const m = result(gameAt(s.key) || (st.going ? st.game : '')); if (m) return m; }
  if (s.type === 'board') return { key: `board${r && r.place}${r && r.score}`, html: big('📊', r && r.score ? `You’re #${r.place}` : 'The scores', score) };
  return { key: `menu${score}`, html: big('🎲', 'Next game coming up', score) + '<button type="button" class="ghost" data-invite>Invite a friend</button>' + OTHER() };
}

// How a game ended for me, and what that's worth on the leaderboard. '' = nothing to say: they weren't in it, they played alone, or nobody scored.
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function result(g) {
  const N = night(), G1 = N.games[g], x = G1 && G1.rows.find((q) => q.pid === me); if (!x || !N.on || G1.alone || G1.none) return null;
  const r = onTable(), tie = !twoTeams(g) && G1.rows.filter((q) => q.place === x.place).length > 1, name = NAMES[g];
  if (x.zero) return G1.live ? { key: `far${g}0`, html: big('🎲', `No points in ${name} yet`, `One is enough to get a place. If it ended now, you’d get ${fmt(x.pay)} for playing along.`) } : { key: `end${g}0|${r && r.place}|${r && r.score}`, html: big('👏', `No points in ${name} this time`, `<b class="paid">+${fmt(x.pay)}</b><br>for playing along${r && r.score ? `<br>You’re #${r.place} with ${fmt(r.score)}` : ''}`) };
  if (G1.live) return { key: `far${g}${x.place}`, html: big(medal(x.place), `${twoTeams(g) ? 'Your team is ' : ''}${nth(x.place)} in ${name} so far`, `Finish there and you get ${fmt(payOf(x.place, G.night))} on the leaderboard.`) };
  return { key: `end${g}${x.place}|${r && r.place}|${r && r.score}`, html: big(medal(x.place), `${twoTeams(g) ? 'Your team came ' : tie ? 'Tied for ' : ''}${nth(x.place)} in ${name}!`, `<b class="paid">+${fmt(x.pay)}</b><br>leaderboard points${r && r.score ? `<br>You’re #${r.place} with ${fmt(r.score)}` : ''}`) };
}

/* ---------- the wheel game ---------- */
// A round with a twist opens with it, and keeps its name up next to the clue.
// Chorus rolls through the names on the big screen first, so the phones keep quiet until it has landed (rollName in feud-chaos.js).
let rollT = 0; const rolling = () => cur().type === 'feud' && st.tw !== 'chaos' && !alone() && net.now() - st.t0 < ROLL;
const twist = (g) => { if (rolling()) { clearTimeout(rollT); rollT = setTimeout(render, st.t0 + ROLL - net.now() + 40); return { key: `${st.run}|${st.key}|${st.at}|roll`, html: big('🎲', 'Here comes a twist!', 'Watch the big screen') }; } const t = twistOf(g, st.tw); return { key: `${st.run}|${st.key}|${st.at}|twist`, html: big('🎲', esc(t[0]), `${st.x ? `<b class="ans">${xText(st.x)} prizes.</b> ` : ''}${esc(st.all ? plural(t[1]) : t[1])}`) }; };
const badge = (g) => { const t = twistOf(g, st.tw); return `${g === 'wheel' && st.x ? `<b class="tw cbx">×${st.x} prizes</b> ` : ''}${t ? `<b class="tw">${esc(t[0])}</b> ` : ''}`; };
let wheelTk = '', solving = false, wasNo = ''; // solving = typing the answer, in place of the wheel or the letters
const maskHTML = () => boardOf(st).split(' ').map((w) => `<span>${[...w].map((c) => `<i class="${c === '_' ? 'off' : c === '•' ? 'off czdim' : ''}">${c === '_' || c === '•' ? '' : esc(c)}</i>`).join('')}</span>`).join('');
const solveBox = '<form id="solve" class="solve"><input id="guess" maxlength="60" placeholder="Know it? Type it all" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button>Solve</button><p id="note"></p></form>';
function wheel() {
  if (st.phase === 'twist') return twist('wheel');
  const my = st.turn === me, ph = st.phase, base = `${st.run}|${st.key}|${st.at}`, w = WEDGES[st.wedge], have = (points[st.key] || {})[me] || 0; // have = earned in this puzzle, which is what buys a vowel
  if (ph === 'done') { const p = (points[st.key] || {})[me] || 0, won = st.msg && st.msg.pid === me; return { key: `${base}|done${p}`, html: big(won ? av(myself, 'dance') : DIAMOND, won ? (st.msg.k === 'last' ? 'You finished it!' : 'You solved it!') : p > 0 ? `+${fmt(p)}` : 'On to the next one', `${alone() ? `<b class="ans">${esc(st.mask)}</b><br>` : ''}${p > 0 ? `${fmt(p)} points from this puzzle` : ''}`) }; }
  // A surprise between two turns. Somebody who's typing the answer keeps typing.
  if (ph === 'shake' && !draft.trim() && document.activeElement !== $('guess')) { const m = st.msg; return { key: `${base}|shake${st.no}`, html: big(shakeIcon(m), esc(shakeName(m.c)), shakeSays(m, me)[0]), bind: () => { if (navigator.vibrate) navigator.vibrate([60, 50, 60, 50, 120]); } }; }
  const top = `<p class="hint"><span id="tws">${badge('wheel')}</span><span id="clue">${esc(st.hint)}</span></p><div class="mask" id="mask"></div>`;
  // Someone who's halfway through typing when their turn comes keeps typing. The wheel is one tap away.
  const lost = (((st.tries || {})[me] || {}).until || 0) > st.no; { const no = `${base}|${st.no}`; if (no !== wasNo && !draft.trim() && (my || document.activeElement !== $('guess'))) solving = false; wasNo = no; } if (lost) solving = false;
  const M = st.msg || {}, said = ph === 'said' && M.pid ? { hit: `${M.n} ${M.l}${M.n > 1 ? '’s' : ''}!${M.hot ? ' The treasure!' : ''}${M.pay || M.hot ? ` +${fmt((M.pay || 0) + (M.hot || 0))}` : M.cost ? ` −${fmt(M.cost)}` : ''}`, miss: `There’s no ${M.l}${M.cost ? `. −${fmt(M.cost)}` : ''}`, slow: 'Out of time', fake: 'A fake! Turn over', bonk: M.n ? `Bonk! −${fmt(M.n)}` : 'Bonk! Turn over' }[M.k] : '', shook = M.c ? shakeSays(M, me)[ph === 'shake' ? 0 : 1] : '';
  const live = () => {
    if ($('clue').textContent !== st.hint) $('clue').textContent = st.hint;
    const tw = badge('wheel'), tb = $('tws'); if (tb._h !== tw) { tb._h = tw; tb.innerHTML = tw; } // the prizes can go up halfway through
    const m = maskHTML(), e = $('mask'); if (e._h !== m) { e._h = m; e.innerHTML = m; }
    const t = ((st.tries || {})[me] || {}), out = t.until > st.no, sent = mine && mine.solve && mine.solve.id !== t.id;
    const b = $('solve'); if (!b) return; $('guess').disabled = b.querySelector('button').disabled = !!(out || sent);
    $('note').textContent = sent ? 'Checking…' : out ? `Not quite. You can try again in ${t.until - st.no} ${ph === 'toss' ? 'letter' : 'turn'}${t.until - st.no > 1 ? 's' : ''}` : '';
    const n = $('now'); if (n) { const h = ph === 'toss' ? `First to type it wins<br><b class="cbw">${fmt(tossWorth(st))}</b>` : shook ? `<b>${esc(shakeName(M.c))}!</b><br>${shook}` : st.turn ? `${av(players[st.turn])} ${nameOf(st.turn)} ${{ spin: 'is up', turning: 'spun the wheel', letter: 'is picking a letter' }[ph] || ''}${said ? `<br><b>${said}</b>` : ''}` : 'Waiting for players'; if (n._h !== h) { n._h = h; n.innerHTML = h; } }
    const p = $('play'); if (p) { p.hidden = !(my ? ['spin', 'letter'].includes(ph) : guessing); p.textContent = my ? 'Your turn! Go play' : 'Back to the letters'; p.classList.toggle('back', !my); }
  };
  const guessing = !my && !!players[st.turn] && Hunch.during(st); // somebody else is up, so there's a letter to guess
  const know = lost ? '' : '<button type="button" class="ghost know" id="know">I know the whole answer</button>', bindKnow = () => { if ($('know')) $('know').onclick = () => { solving = true; render(); $('guess').focus({ preventScroll: true }); }; };
  // Pressing a button closes the keyboard, and what moves because of that could slide the button out from under the finger. So the keyboard waits for the tap to be over.
  const steady = (e) => { if (e.target.closest('button')) e.preventDefault(); };
  const bindSolve = () => { $('play').onmousedown = $('solve').onmousedown = steady; $('play').onclick = () => { solving = false; render(); }; $('guess').value = draft; $('guess').oninput = (e) => { draft = e.target.value; }; $('solve').onsubmit = (e) => { e.preventDefault(); const t = draft.trim(); if (!t) return; draft = ''; $('guess').value = ''; $('guess').blur(); sfx.play('send'); send({ solve: { id: uid(), text: t, t: net.now() } }); }; };
  if (my && ph === 'spin' && !solving) return { key: `${base}|spin${st.tk}${lost ? 'x' : ''}${mine && mine.spin === st.tk ? 1 : 0}`, html: `${top}<div class="flick" id="flick" role="button" tabindex="0" aria-label="Spin the wheel"><div class="fw"><i class="pin"></i><div class="wheel" id="mini">${wheelSVG(st.tw, st.x)}</div>${SWIPE}</div></div><p class="spinsay" id="spinsay">${st.sp > 1 ? `<b>Spin again!</b> ${st.sp} of ${G.wheel.spinsPerTurn}` : '<b>Swipe the wheel!</b>'}</p>${know}`, live, bind: () => { bindFlick(); bindKnow(); if (wheelTk !== st.tk) { wheelTk = st.tk; if (navigator.vibrate) navigator.vibrate([40, 60, 40]); } } };
  if (my && ph === 'turning' && !solving) return { key: `${base}|turn${st.tk}`, html: `${top}${big(myself && myself.name ? av(myself, 'cheer') : '<span class="shake">🤞</span>', 'Round it goes…')}`, live };
  if (my && ph === 'letter' && !solving) return {
    still: `letter${st.tk}`, key: `${base}|letter${st.tk}|${mine && mine.letter && mine.letter.tk === st.tk ? 1 : 0}|${pick}${lost ? 'x' : ''}|${have}`,
    html: `${top}<p class="won">${st.free ? '<b>Only vowels left.</b> They’re free!' : `${w.f} <b>${wedgeTag(w, st.tw, st.x)}</b> for each consonant. ${st.tw === 'free' ? 'Vowels are free.' : `Vowels cost ${G.wheel.vowelCost}${have < G.wheel.vowelCost ? `, and you have ${fmt(have)}` : ''}.`}`}</p><div class="keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => `<button type="button" data-l="${l}" class="${VOWELS.includes(l) ? 'v ' : ''}${pick === l ? 'on' : ''}" ${st.used.includes(l) || costOf(l, st) > have ? 'disabled' : ''}>${l}</button>`).join('')}</div><button type="button" class="go" id="take" ${pick && !(mine && mine.letter && mine.letter.tk === st.tk) ? '' : 'disabled'}>${mine && mine.letter && mine.letter.tk === st.tk ? `You picked ${esc(mine.letter.l)}` : pick ? (costOf(pick, st) ? `Buy ${pick} for ${costOf(pick, st)}` : `Pick ${pick}`) : 'Pick a letter'}</button>${know}`,
    live, bind: () => { bindKnow(); document.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { pick = b.dataset.l; render(); }; }); $('take').onclick = () => { const l = pick; pick = ''; send({ letter: { tk: st.tk, l } }); }; }
  };
  if (guessing && !solving) {
    const l = Hunch.picked(st, mine), can = canGuess(), coins = (points[st.key] || {})[st.turn] || 0, out = lost ? st.tries[me].until - st.no : 0;
    return {
      still: 'hunch', key: `${base}|hunch${st.turn}${st.no}|${ph}|${l}|${can ? 1 : 0}|${st.used}|${coins < G.wheel.vowelCost}|${out}|${M.k || ''}|${(M.hu || []).includes(me)}|${nameOf(st.turn)}`,
      html: `${top}${Hunch.page({ st, now: net.now(), l, me, name: nameOf(st.turn), face: av(players[st.turn]), coins, said, know: out ? `<p class="know hno">Not quite. You can try again in ${out} turn${out > 1 ? 's' : ''}</p>` : know })}`,
      live, bind: () => { bindKnow(); if (can && ph === 'letter') { clearGame(shutT); shutT = gameTimeout(render, st.t0 + G.wheel.guessSeconds * 1000 - net.now() + 50); } document.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => { if (!canGuess()) return render(); if (navigator.vibrate) navigator.vibrate(20); guessedAt = net.now(); send({ letter: { tk: Hunch.ticket(st), l: b.dataset.h } }); }; }); }
    };
  }
  return { key: `${base}|watch`, html: `${top}<p class="now" id="now"></p><button type="button" class="ghost" id="play" hidden>Your turn! Go play</button>${solveBox}`, live, bind: bindSolve };
}
// The wheel is the button: a swipe in any direction spins it, and a harder one spins it further. Where it lands is decided on the big screen.
// Until somebody touches it, a hand shows how. A tap isn't a swipe, so it only shows the hand again. Whoever does nothing gets a spin when the time is up, and a keyboard or a screen reader can press it.
const SWIPE = '<div class="fhand" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M59.4 12.4A39 39 0 0 1 87.6 39.9"/></svg><i>👆</i></div>';
function bindFlick() {
  const box = $('flick'), w = $('mini'), say = $('spinsay'); let from = null, at0 = null, turn = 0, moved = 0, far = 0, speed = 0, last = 0, sent = !!(mine && mine.spin === st.tk);
  const ang = (e) => { const r = box.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  const go = () => {
    if (sent) return; sent = true; box.className = 'flick sent'; const to = (speed < 0 ? -1 : 1) * Math.min(1800, Math.max(720, Math.abs(speed) * 900)); sfx.play('whoosh');
    if (w.animate) w.animate([{ transform: `rotate(${turn}deg)` }, { transform: `rotate(${turn + to}deg)` }], { duration: 2500, easing: 'cubic-bezier(.13,.62,.12,1)' }); if (navigator.vibrate) navigator.vibrate(30); const tk = st.tk; gameTimeout(() => { if (st.tk === tk) send({ spin: tk }); }, 250);
  };
  const tease = () => { box.className = 'flick'; void box.offsetWidth; box.className = 'flick tease'; }; if (sent) box.className = 'flick sent'; else tease();
  box.onpointerdown = (e) => {
    if (sent || from !== null) return; e.preventDefault(); const m = getComputedStyle(w).transform.match(/-?[\d.e-]+/g); turn = m ? Math.atan2(m[1], m[0]) * 180 / Math.PI : 0; // it stops where the hand had taken it
    box.className = 'flick held'; w.style.transform = `rotate(${turn}deg)`; from = ang(e); at0 = [e.clientX, e.clientY]; moved = far = speed = 0; last = performance.now(); try { box.setPointerCapture(e.pointerId); } catch { /* fine */ }
  };
  box.onpointermove = (e) => { if (from === null || sent) return; let d = ang(e) - from; if (d > 180) d -= 360; if (d < -180) d += 360; from = ang(e); turn += d; moved += d; far = Math.max(far, Math.hypot(e.clientX - at0[0], e.clientY - at0[1])); const now = performance.now(); speed = speed * .6 + (d / Math.max(4, now - last)) * .4; last = now; w.style.transform = `rotate(${turn}deg)`; };
  // A swipe straight through the middle hardly turns the wheel, but it's a swipe all the same.
  box.onpointerup = box.onpointercancel = () => { if (from === null) return; from = null; if (Math.abs(moved) > 12 || far > 24) return go(); tease(); say.classList.remove('nudge'); void say.offsetWidth; say.classList.add('nudge'); };
  box.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; box.onclick = (e) => { if (!e.detail) go(); };
}

/* ---------- the answers game ---------- */
// When the host is on a phone too, there's no big screen to look at, so the phones show what's on the board.
dress((p) => (st && String(st.key).startsWith('f-') && !st.try && teams[p] !== undefined && !solo() && TINT[teams[p]]) || ''); // their team's color, for as long as a round lasts
const solo = () => (alone() || cur().type === 'feud') && Object.keys(players).length === 1; // the same as in host.js
const watch = () => ''; // the line at the bottom sends them to the big screen (guide.js)
const mini = () => (alone() && !st.try ? `<ol class="mini">${Array.from({ length: st.slots || 0 }, (_, i) => { const o = (st.open || {})[`s${i}`]; return `<li class="${o ? 'on' : ''}">${o ? `<span>${esc(o.text)}</span><b>${esc(o.pts)}</b>` : ''}</li>`; }).join('')}</ol>` : '');
// What just happened, with a big picture on top.
const told = (m) => {
  const em = { dark: '📵', face: m.team < 0 ? '🙈' : '🙌', choice: m.pass ? '🫲' : '💪', hit: '🎉', nope: '🙈', stole: '🫣', kept: '💪' }[m.k];
  const x = m.text ? `“${esc(m.text)}”` : '', who = m.pid ? nameOf(m.pid) : '';
  const says = { face: () => (m.team < 0 ? 'Not on the board. Next two!' : `${TEAM(m.team)} wins the face-off!`), choice: () => (m.pass ? `${who} passes! ${TEAM(m.team)} has to play` : `${who} wants to play!`), hit: () => `${m.votes ? TEAM(st.team) : who}: ${x} is on the board!`, nope: () => `${x ? `${who}: ${x} is not on the board` : `${who || TEAM(st.team)} ran out of time`}`, dark: () => `${who}’s phone went dark. No miss!`, stole: () => `${TEAM(m.team)} steals it with ${x}!`, kept: () => (st.bank ? `${TEAM(m.team)} keeps the points` : 'No points this round') }[m.k]?.(); return says ? `<span class="shake">${em}</span> ${says}` : '';
};
// The final round (feud-fast.js): one player from each team, both at the same time. The questions come one after the other in the same box, so the keyboard stays up.
const duoOf = () => Object.values((st && st.duo) || {}), seatIn = () => duoOf().indexOf(me), stepOf = (h) => ((st.i || {})[h] || 0);
function fast() {
  const ph = st.phase, t = teams[me], base = `${st.run}|${st.key}|${st.at}`, h = seatIn(), n = Object.keys(st.qn || {}).length || G.feud.finalQuestions, tell = (tk, text) => { mine = { tk, text, t: net.now() }; net.set(`ans/${st.key}/${me}`, mine); };
  if (ph === 'done') { const p = (points[st.key] || {})[me] || 0, ours = t === st.won; return { key: `${base}|done${t}${st.won}${p}`, html: `<div class="myteam t${t}">${ours ? big(av(myself, 'trophy'), alone() || solo() ? 'You did it!' : 'You’re the champions!', `+${fmt(p)} points`) : big('👏', `${TEAM(st.won)} wins!`, p ? `+${fmt(p)} points. Rematch?` : 'What a game. Rematch?')}</div>` }; }
  if (ph === 'pick') {
    const p = duoOf()[t]; if (p) return { key: `${base}|in${p}`, html: p === me ? big('💪', 'You’re in!', 'Get your thumbs ready') : big(av(players[p]), `${nameOf(p)} plays for you!`, 'Cheer them on') };
    if (t !== undefined) return { key: `${base}|pick`, html: `<p class="hint">The final round!</p><h1 class="q">One of you plays ${n} quick questions for ${TEAM(t)}</h1><button type="button" class="go" id="illgo">I’ll go!</button>`, bind: () => { $('illgo').onclick = () => { sfx.play('send'); tell(st.tk, 'go'); $('illgo').disabled = true; $('illgo').textContent = 'You’re in the running…'; }; } };
  }
  if (ph === 'quick' && h >= 0 && stepOf(h) < n) {
    const now = () => stepOf(h), tk = () => fastTk(st, now());
    return { key: `${base}|quick`, html: `<p class="hint" id="fno"></p><h1 class="q" id="fq"></h1><form id="say"><input id="answer" maxlength="50" placeholder="First thing you think of" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go">Send</button></form><button type="button" class="rename" id="fpass">Skip this one</button>`,
      bind: () => { $('answer').focus({ preventScroll: true }); const out = (x) => { if (mine && mine.tk === tk()) return; sfx.play('send'); tell(tk(), x); $('answer').value = ''; $('answer').focus({ preventScroll: true }); }; $('say').onsubmit = (e) => { e.preventDefault(); const x = $('answer').value.trim(); if (x) out(x); }; $('fpass').onclick = () => out(''); },
      live: () => { const i = now(), l = `Question ${Math.min(n, i + 1)} of ${n}`, q = $('fq'), text = (st.qn || {})[i]; if ($('fno').textContent !== l) $('fno').textContent = l; if (text && q.textContent !== text) { q.textContent = text; if (navigator.vibrate) navigator.vibrate(30); } } };
  }
  const D = duoOf().filter(Boolean), pair = `<span class="fpair">${D.map((p) => av(players[p])).join('')}</span>`, both = D.map((p) => nameOf(p)).join(' and ');
  const say = ph === 'ready' ? (h >= 0 ? big('🫣', 'You’re up!', `${n} questions, ${G.feud.fastSeconds} seconds. Type fast!`) : big(pair, D.map((p) => nameOf(p)).join(' vs '), watch())) : ph === 'quick' && h >= 0 ? big('🤞', 'All done!', watch()) : big(pair, ph === 'tally' ? 'How did they do?' : ph === 'pick' ? 'The final round!' : `${both} ${D.length > 1 ? 'are' : 'is'} answering`, ph === 'quick' ? 'No helping!' : watch());
  return { key: `${base}|${ph}${t}${D.join()}`, html: `<div class="myteam t${t}">${say}</div>` };
}
// While the other team answers, everybody on this one can throw something at them: once a round, and once a turn in Total chaos (feud-chaos.js).
const bother = makeBother({ calm: matchMedia('(prefers-reduced-motion:reduce)').matches, sfx: (n) => sfx.play(n), name: (p) => nameOf(p) });
function arsenal(t) {
  const none = { key: '', html: '', bind: undefined, live: () => {} }; if (solo() || t === undefined || st.team === undefined) return none;
  const now = st.phase === 'hold' ? st.hold.was : st.phase === 'said' && st.go !== 'win' && (st.msg || {}).to === undefined ? st.go : st.phase, foe = now === 'play' ? 1 - st.team : now === 'steal' ? st.team : -1; if (t !== foe) return none;
  const open = ['play', 'steal'].includes(st.phase) && !!st.limit, sent = !!mine && mine.tk === st.tk && String(mine.text).charAt(0) === '*' ? mine.text.slice(1) : '', used = !armed(st, me), last = Object.values(st.mess || {}).filter((m) => m.p === me).pop();
  if (used) { const h = last && TRICKS[last.k]; return { key: `used${last ? last.t : ''}`, html: `<p class="fdone"><b>${h ? h.e : '🎯'} Got them!</b>${st.tw === 'chaos' ? 'You get another one next turn' : 'You get another one next round'}</p>`, bind: undefined, live: () => {} }; }
  if (sent && TRICKS[sent] && open) return { key: `sent${st.tk}`, html: `<p class="fdone"><b>${TRICKS[sent].e} On its way…</b>${TRICKS[sent].name}</p>`, bind: undefined, live: () => {} };
  return { key: 'arm', html: `<div class="farm"><p>${alone() ? 'Make trouble! ' : ''}${st.tw === 'chaos' ? 'One throw every turn' : 'You get one a round'}</p><div>${Object.entries(TRICKS).map(([k, h]) => `<button type="button" data-trick="${k}"><i>${h.e}</i><b>${h.name}</b><small>${h.does}</small></button>`).join('')}</div></div>`,
    bind: () => { document.querySelectorAll('[data-trick]').forEach((b) => { b.onclick = () => { if (!['play', 'steal'].includes(st.phase)) return; sfx.play('send'); if (navigator.vibrate) navigator.vibrate(40); mine = { tk: st.tk, text: `*${b.dataset.trick}`, t: net.now() }; net.set(`ans/${st.key}/${me}`, mine); render(); }; }); },
    live: () => { const left = st.t0 + st.limit - net.now(), full = Object.values(st.mess || {}).filter((m) => m.tk === st.tk); document.querySelectorAll('[data-trick]').forEach((b) => { b.disabled = !open || left < 5000 || full.length >= 4 || (b.dataset.trick === 'time' && (left < 12000 || full.some((m) => m.k === 'time'))); }); } };
}
// Their team held the board all round, so they haven't thrown anything yet: they pick one now, and it flies in the next round.
function keep(t) {
  const none = { key: '', html: '', bind: undefined, live: () => {} }, s = cur(), k = mine && mine.tk === st.tk && String(mine.text).charAt(0) === '*' ? mine.text.slice(1) : '', L = Object.keys(players).filter((p) => teams[p] === 1 - t);
  if (s.type !== 'feud' || t === undefined || solo() || !L.length || !owed(st, t)) return none;
  if (TRICKS[k]) return { key: `kept${k}`, html: `<p class="fdone"><b>${TRICKS[k].e} Saved!</b>It flies in the next round</p>`, bind: undefined, live: () => {} };
  return { key: 'arm', html: `<div class="farm fsave"><p>You didn’t get to throw. Pick one for the next round</p><div>${SAVED.map((x) => `<button type="button" data-trick="${x}"><i>${TRICKS[x].e}</i><b>${TRICKS[x].name}</b></button>`).join('')}</div></div>`,
    bind: () => { document.querySelectorAll('[data-trick]').forEach((b) => { b.onclick = () => { if (st.phase !== 'done') return; sfx.play('send'); if (navigator.vibrate) navigator.vibrate(40); mine = { tk: st.tk, text: `*${b.dataset.trick}`, t: net.now() }; net.set(`ans/${st.key}/${me}`, mine); render(); }; }); }, live: () => {} };
}
function feud() {
  if (st.key === 'f-fast') return fast();
  if (st.phase === 'twist') return twist('feud');
  const ph = st.phase, t = teams[me], base = `${st.run}|${st.key}|${st.at}`, steal = 1 - st.team, m = st.msg || {};
  if (ph === 'choice' && st.turn === me) {
    if (mine && mine.tk === st.tk) return { key: `${base}|chose${st.tk}`, html: big(mine.text === 'pass' ? '🫲' : '💪', mine.text === 'pass' ? 'You pass!' : 'You play!', watch()) };
    return { key: `${base}|choose${st.tk}${t}`, html: `<p class="hint">You won the face-off!</p><h1 class="q">Play or pass?</h1><div class="choice"><button type="button" class="go" data-pick="play"><b>Play</b><small>Your team finds the rest</small></button><button type="button" class="go" data-pick="pass"><b>Pass</b><small>${TEAM(1 - t)} has to do it</small></button></div>${mini()}`,
      bind: () => { if (navigator.vibrate) navigator.vibrate([40, 60, 40]); document.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => { sfx.play('send'); mine = { tk: st.tk, text: b.dataset.pick, t: net.now() }; net.set(`ans/${st.key}/${me}`, mine); render(); }; }); } };
  }
  const up = (ph === 'face' && (st.face || []).includes(me)) || (ph === 'play' && st.turn === me) || (allAnswer(st) && t === (ph === 'steal' ? steal : st.team)), every = allAnswer(st), Q = questionOf(st), ask = `<h1 class="q${Q.gone ? ' gone' : ''}">${esc(Q.text)}</h1>`;
  bother(st, net.now(), up, t);
  if (ph === 'done') { const p = (points[st.key] || {})[me] || 0, won = st.won === t, K = keep(t); return { key: `${base}|done${t}${p}${K.key}`, bind: K.bind, live: K.live, still: `done${base}${t}${p}`, html: `<div class="myteam t${t}">${big(won ? '🎉' : crew(t || 0), solo() ? (won ? 'Nice round!' : 'Not this round') : won ? 'Your team takes it!' : 'Not this round', p ? `+${fmt(p)} points` : watch())}${K.html || mini()}</div>` }; }
  if (up) {
    const sent = mine && mine.tk === st.tk, title = ph === 'face' ? (st.even ? 'Face-off! First right answer wins' : st.tw === 'flip' ? 'Face-off! Go for the rarest answer' : st.tw === 'lucky' ? 'Face-off! Any answer could win' : 'Face-off! Go for the top answer') : ph === 'steal' ? 'Steal it! One answer' : m.k === 'dup' ? 'Already up. Try another' : every ? 'All together! Say what your team will say' : alone() && ph === 'play' && st.x ? `You’re up! ${st.x} miss${st.x > 1 ? 'es' : ''} so far` : 'You’re up!';
    if (sent) return { key: `${base}|sent${st.tk}`, html: big('🤞', `“${esc(mine.text)}”`, every ? 'Your team’s most common answer counts' : watch()) };
    return {
      key: `${base}|up${st.tk}`, html: `<p class="hint">${badge('feud')}${title}</p>${ask}<form id="say"><input id="answer" maxlength="50" placeholder="Your answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="go">Send</button></form>${mini()}`,
      bind: () => { if (navigator.vibrate) navigator.vibrate([40, 60, 40]); $('say').onsubmit = (e) => { e.preventDefault(); const x = $('answer').value.trim(); if (!x) return; $('answer').blur(); sfx.play('send'); mine = { tk: st.tk, text: x, t: net.now() }; if (st.try) { practice.took(mine); adopt(); } else net.set(`ans/${st.key}/${me}`, mine); render(); }; }
    };
  }
  const line = ph === 'face' ? `<span class="duel">${(st.face || []).filter(Boolean).map((p) => `<span>${av(players[p])} ${nameOf(p)}</span>`).join(' <i>vs</i> ')}</span>` : ph === 'choice' ? `${av(players[st.turn])} ${nameOf(st.turn)} decides: play or pass?` : ph === 'steal' ? `${TEAM(steal)} can steal` : ph === 'play' ? (every ? `${TEAM(st.team)} answers all together` : `${av(players[st.turn])} ${nameOf(st.turn)} is answering`) : ph === 'hold' ? `<span class="shake">🥁</span> ${st.hold.a ? `“${esc(st.hold.a.text)}”. Is it up there?` : 'Which one is higher?'}` : ph === 'said' ? told(m) : '';
  const T = arsenal(t);
  return { key: `${base}|see${t}|${alone() ? Object.keys(st.open || {}).length : ''}|${Q.gone ? 1 : 0}|${T.key}`, still: `see${base}${t}`, bind: T.bind, html: `<div class="myteam t${t}"><p class="hint">${badge('feud')}${t === undefined || solo() ? '' : `${TEAM(t)}`}</p>${ask}<p class="now" id="now"></p>${T.html}${T.key === 'arm' ? '' : mini()}</div>`, live: () => { T.live(); const n = $('now'); if (n._h !== line) { n._h = line; n.innerHTML = line; } } };
}

/* ---------- joining ---------- */
// The QR code carries the room's code. Without it (or when that game is over) the phone asks for the four letters.
let lobbyless = '';
const askCode = () => ({
  key: `code|${lobbyless}`, html: `<form class="join" id="codeForm"><p class="hint">Game Night</p><h1>${lobbyless === 'over' ? 'That game is over' : 'Join a game'}</h1><input id="codeIn" class="code" maxlength="4" placeholder="Code" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="The four letters on the big screen"><button class="go" id="codeGo">Join</button><p id="codeMsg">Type the four letters on the big screen, or scan its QR code.</p></form>`,
  bind: () => {
    const box = $('codeIn'); box.oninput = () => { sfx.play('key'); box.value = box.value.toUpperCase().replace(/[^A-Z]/g, ''); };
    $('codeForm').onsubmit = async (e) => {
      e.preventDefault(); const c = box.value; if (!isCode(c)) { sfx.play('oops'); $('codeMsg').textContent = 'The code has four letters.'; return; }
      $('codeGo').disabled = true; useRoom(c); let there = null; try { there = await net.get('host'); } catch { $('codeMsg').textContent = 'No connection. Try again.'; $('codeGo').disabled = false; return; }
      if (there) { sfx.play('step'); const u = new URL(location.href); u.searchParams.set('c', c); setTimeout(() => location.replace(u), 320); return; }
      sfx.play('oops');      $('codeMsg').textContent = `There’s no game called ${c}. Check the big screen.`; $('codeGo').disabled = false; box.select();
    };
  }
});
// The phone's own camera, through a plain photo picker: that works in old Androids and inside Messenger too.
const picker = (camera) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.className = 'away'; i.tabIndex = -1; i.setAttribute('aria-hidden', 'true'); if (camera) i.setAttribute('capture', 'user'); document.body.appendChild(i); return i; };
const cam = picker(true), album = picker(false); let camT = 0;
cam.onchange = album.onchange = async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return; clearTimeout(camT); camNote = 'Making your bobblehead…'; render();
  try { shot = sameLook((await takeHead(f, 'cut/')).d, shot || kept()); camNote = ''; sfx.play('snap'); } catch { sfx.play('oops'); shot = ''; noCam = true; camNote = 'That photo didn’t work. Try another.'; }
  cam.value = album.value = ''; if (shot && myself && myself.name) { saveFace(net, me, shot); keepFace(shot); shot = ''; } render();
};
const stuck = () => { if (!noCam) { noCam = true; render(); } };
cam.addEventListener('cancel', stuck);
document.addEventListener('click', (e) => {
  const q = (x) => e.target.closest && e.target.closest(x);
  if (q('[data-tee],[data-move]')) { const next = q('[data-move]') ? nextMove : nextShirt; sfx.play('step'); if (joinName) { if (shot) shot = next(shot, '@me'); else keepFace(next(kept(), '@me')); } else if (hasFace(me)) { const d = next(kept(), me); keepFace(d); clearTimeout(teeT); teeT = setTimeout(() => { if (myself && myself.name) saveFace(net, me, kept()); }, 700); } }
  if (q('[data-cam]')) { cam.click(); clearTimeout(camT); camT = setTimeout(stuck, 5000); }
  if (q('[data-newhere]')) newHere('');
  if (q('[data-other]')) { sheet.hidden = true; handOver(); }
  if (q('[data-takeback]')) { store.set('gameshow-me', moved.id); store.set('gameshow-claim', moved.id); try { sessionStorage.setItem('party-back', moved.name); } catch { /* they type it */ } session.set('gameshow-moved', null); location.reload(); }
  if (q('[data-new]')) { const n = asked; asked = ''; if (q('[data-new]').dataset.new === '1') newHere(n); else { joinName = n; render(); } }
  if (q('[data-album]')) album.click();
  if (q('[data-back]')) { fixing = true; joinName = null; shot = ''; camNote = ''; render(); }
  if (q('[data-in]')) { const d = shot || kept(); if (holder(joinName) || full()) { sfx.play('oops'); joinName = null; render(); return; } if (d) keepFace(d); net.set(`players/${me}`, { name: joinName, team: dev, av: initial(joinName), at: net.real(), v: VERSION }); if (d) saveFace(net, me, d); if (!seat || cur().type !== 'lobby') sfx.play('welcome'); joinName = null; shot = ''; beat(); }
});
// A selfie from before the bobbleheads, or from Flight, isn't cut out yet. This phone does it once, quietly, and everybody sees the new one.
setTimeout(async () => {
  const d = kept(), mark = `${d.length}.${d.slice(-24)}`; if (!d || store.get('gameshow-cut') === mark) return; const got = await recut(d, 'cut/'); if (got === null || kept() !== d) return; if (!got) { store.set('gameshow-cut', mark); return; }
  keepFace(got); if (myself && myself.name && hasFace(me)) saveFace(net, me, got); render();
}, 2500);
// Names are unique. Someone who comes back on another phone picks up their old player and points.
// So many can play (most, in content.js). Whoever is in already can always come back, and the one who hosts always gets in.
const most = () => G.most - (alone() && st && st.key === 'trail' ? 1 : 0); // Passage's lead plays too, but isn't on this list until Carat or Chorus opens
const full = () => !seat && !players[me] && Object.keys(players).filter((p) => players[p] && players[p].name && !p.startsWith('bot-')).length >= most();
// Two people can take the last place in the same second. Then the one who was later gives it back.
function squeeze() { const at = (myself || {}).at || 0; if (seat || !at || net.real() - at > 5000) return; const L = Object.keys(players).filter((p) => !p.startsWith('bot-')).sort((a, b) => (players[a].at || 0) - (players[b].at || 0) || (a < b ? -1 : 1)); if (L.indexOf(me) >= most()) { net.remove(`players/${me}`); dropFace(net, me); } }
const holder = (name) => Object.keys(players).find((p) => p !== me && players[p] && String(players[p].name).toLowerCase() === String(name).toLowerCase());
function walkIn() {
  if (holder(came) || full()) return; const d = kept();
  if (!d) { joinName = came; return; } // one selfie, the first time
  net.set(`players/${me}`, { name: came, team: dev, av: initial(came), at: net.real(), v: VERSION }); saveFace(net, me, d);
}
// This phone played as somebody already. A new person on it gets a player of their own, and the first one's points stay theirs.
const had = () => (!players[me] && who[me] && Object.values(points).some((r) => r && r[me] !== undefined) ? who[me] : '');
let fixing = false; // they pressed Change my name, so it's still the same person
let asked = '', askedOf = ''; // the name somebody typed while this phone still holds another one's points
// The phone forgets whoever had it: name, selfie and player, here and in Flight, which keeps a name of its own for its phone page and one for the case that's open.
// What they won stays in the room, and Flight's stamps stay on the phone.
function forget() {
  try {
    ['gameshow-name', 'gamenight-name', 'gameshow-face', 'gameshow-cut', 'gameshow-claim', 'last-seen-in-phone'].forEach((k) => localStorage.removeItem(k)); ['party-back', 'party-name'].forEach((k) => sessionStorage.removeItem(k));
    const f = JSON.parse(localStorage.getItem('last-seen-in-v1') || 'null'); if (f && (f.me || f.myName)) localStorage.setItem('last-seen-in-v1', JSON.stringify(Object.assign(f, { me: '', myName: '', room: '', lead: '', order: [], last: {}, roles: {} })));
  } catch { /* private mode: nothing is kept anyway */ }
}
function newHere(name) { forget(); store.set('gameshow-me', `p${uid()}`); if (name) store.set('gameshow-name', name); try { if (name) sessionStorage.setItem('party-back', name); } catch { /* they type it again */ } session.set('gameshow-moved', null); location.reload(); }
// Somebody borrows this device. Whoever was on it stays in the game with their points, without a device, until they type their name on another one or come back here.
function handOver() {
  if (forced || leftNow || !myself) return; leftNow = true; const name = myself.name; sfx.play('step');
  net.set(`players/${me}/team`, 'free').then(() => { session.set('gameshow-moved', { id: me, name, free: 1 }); store.set('gameshow-me', `p${uid()}`); location.reload(); }, () => { leftNow = false; });
}
const OTHER = () => (seat || forced || !store.get('gameshow-me') ? '' : `<button type="button" class="ghost" data-other>I’m not ${esc(myself.name)}</button>`);
function join() {
  const no = full();
  if (moved && moved.free) return { key: `free|${moved.id}`, html: `<div class="join"><h1>Who’s playing on this device?</h1><p>${esc(moved.name)} stays in the game and keeps the points.</p><button type="button" class="go" data-newhere>Somebody new</button><button type="button" class="ghost" data-takeback>I’m ${esc(moved.name)}</button></div>` };
  if (moved) return { key: `moved|${moved.id}`, html: `<div class="join"><h1>${esc(moved.name)} is on another device now</h1><p>The points went along. One player is on one device at a time.</p><button type="button" class="go" data-newhere>Join as somebody else</button><button type="button" class="ghost" data-takeback>Play as ${esc(moved.name)} here instead</button>${bigScreen()}</div>` };
  if (asked && askedOf) return { key: `asked|${asked}`, html: `<div class="join"><h1>Is ${esc(asked)} the same person as ${esc(askedOf)}?</h1><p>${esc(askedOf)} ${had() ? 'played on this device and has points.' : 'played on this device last.'}</p><button type="button" class="go" data-new="1">No, ${esc(asked)} is new</button><button type="button" class="ghost" data-new="0">Yes, just another name</button></div>` };
  if (joinName && !no) {
    const face = shot || kept(); if (!face) getReady('cut/').catch(() => { /* asked again with the photo */ }); // what cuts the head out is here by the time the photo is
    return { key: `face|${joinName}|${face.length}|${camNote}|${noCam}|${away()}`, html: `<div class="join"><h1>Hi ${esc(joinName)}!</h1>${face ? `<div class="shot">${tee(preview(face, joinName, me))}</div><button type="button" class="go" data-in>Join the game</button><button type="button" class="ghost" data-cam>Take a new one</button>` : `<p>${alone() ? 'Your face goes next to your name. Smile!' : 'Your face goes up on the big screen. Smile!'}</p><button type="button" class="go" data-cam>Take a selfie</button>`}${camNote ? `<p>${esc(camNote)}</p>` : ''}${noCam && !face ? '<button type="button" class="ghost" data-album>Pick a photo instead</button>' : ''}${(noCam || away()) && !face ? '<button type="button" class="ghost" data-in>Join without a photo</button>' : ''}<button type="button" class="ghost" data-back>Change my name</button>${kept() && !seat ? `<button type="button" class="ghost" data-newhere>I’m not ${esc(joinName)}</button>` : ''}</div>` };
  }
  return {
    key: `name|${(info || {}).title || ''}|${no}`, html: `<form class="join" id="nameForm"><p class="hint">${esc((info || {}).title || 'Game Night')}</p><h1>${no ? 'This game is full' : 'What’s your name?'}</h1>${no ? `<p>It has ${G.most} players. A spot opens when somebody leaves.<br>Already in? Type your name to come back.</p>` : ''}<input id="nameIn" maxlength="24" placeholder="Your name" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" value="${esc(store.get('gameshow-name') || store.get('gamenight-name'))}"><button class="go" id="nameGo">Next</button><p id="nameMsg"></p>${bigScreen()}</form>`,
    bind: () => {
      let armed = ''; $('nameIn').oninput = () => { sfx.play('key'); armed = ''; $('nameGo').textContent = 'Next'; $('nameMsg').textContent = ''; };
      $('nameForm').onsubmit = (e) => {
        e.preventDefault(); const name = $('nameIn').value.trim().replace(/\s+/g, ' '); if (!name) { sfx.play('oops'); $('nameMsg').textContent = 'Type your name first.'; return; }
        const p = holder(name);
        if (p && (armed === name || players[p].team === 'free') && !forced && store.set('gameshow-me', p)) { store.set('gameshow-claim', p); location.reload(); return; }
        if (p) { sfx.play('oops'); armed = name; $('nameGo').textContent = `Yes, I’m ${name}`; $('nameMsg').textContent = `${name} is already playing. If that’s you, tap the button to play on this device instead, with your points. If not, add an initial.`; return; }
        if (full()) { sfx.play('oops'); $('nameMsg').textContent = `${name} isn’t in this game yet.`; return; }
        // Another name than last time, on a phone that knows somebody: a new person, or only a new name?
        askedOf = had() || (!fixing && !seat && kept() && (store.get('gameshow-name') || store.get('gamenight-name'))) || '';
        store.set('gameshow-name', name); store.set('gamenight-name', ''); $('nameIn').blur(); sfx.play('step'); if (!forced && askedOf && askedOf.toLowerCase() !== name.toLowerCase()) asked = name; else joinName = name; render();
      };
    }
  };
}

/* ---------- over to Passage, or a game with pages of its own, and back ---------- */
// Passage has its own page for phones. When the big screen moves there, so does everyone who has joined, name in hand. That page brings them back here.
const away = () => (!!st && st.key === 'trail' && /^[A-Z]{4}$/.test(st.room || ''));
let gone = false;
function hop() {
  if (seat || gone || !away() || lobbyless || !myself || !myself.name || document.querySelector('.outside')) return;
  gone = true;
  try { sessionStorage.setItem('party-name', myself.name); } catch { /* they type their name again */ }
  const u = new URL('../last-seen-in/phone.html', location.href); u.search = `?r=${st.room}&c=${code}`; onward(getComputedStyle(document.body).getPropertyValue('--bg'), () => location.replace(u.href));
}
/* ---------- a game with pages of its own (guests.js) ---------- */
// Its phone page runs in a frame under this page's own top line, so the name, the points, inviting and pause stay where they are in every game. It's the same player there, so it only needs the code.
// A phone that won't tell a page in a frame how it moves gets the page by itself (full in ../family/phone.js), and comes back from there.
const guestURL = (g) => { const u = new URL(`../${g}/phone.html`, location.href); u.search = (net.live ? `?c=${code}` : `?demo${forced ? `&as=${forced}` : ''}`) + (/[?&]relay\b/.test(location.search) ? '&relay' : ''); return u.href; };
function visit() {
  const g = !lobbyless && !document.querySelector('.outside') && myself && myself.name && !seat ? guestOf(st) : ''; if (guest) room(); if (g === guestIs) return; guestIs = g; says = {}; setTimeout(render); document.documentElement.classList.toggle('guesting', !!g);
  if (guest) { const f = guest; guest = null; f.classList.add('gone'); setTimeout(() => f.remove(), 450); }
  if (g) { guest = document.createElement('iframe'); guest.id = 'guest'; guest.title = NAMES[g]; guest.allow = 'accelerometer; gyroscope; magnetometer'; guest.src = guestURL(g); document.body.append(guest); }
}
// How much of the glass this page needs itself: the line on top and the one at the bottom. The game keeps its words out of there (--over, --under).
function room() { try { const e = guest.contentDocument.documentElement.style, n = (v) => `${Math.max(0, Math.round(v))}px`, b = line.hidden ? parseFloat(getComputedStyle($('guestlow')).paddingBottom) : line.offsetHeight; e.setProperty('--over', n($('head').getBoundingClientRect().bottom)); e.setProperty('--under', n(b)); } catch { /* still loading */ } }
{ const e = document.createElement('i'); e.id = 'guestlow'; document.body.append(e); }
window.GUEST_FULL = () => { if (!guestIs) return; gone = true; location.replace(guestURL(guestIs)); };
// On the host's own phone this page is in a frame too, and the page around it knows how the phone is lined up (desk-remote.js). The game looks for that here.
['HOST_AIM', 'HOST_SENSE'].forEach((k) => Object.defineProperty(window, k, { configurable: true, get: () => { try { return window.parent !== window ? window.parent[k] : undefined; } catch { return undefined; } } }));
window.AIM_NOW = () => { try { return guest && guest.contentWindow.AIM_NOW ? guest.contentWindow.AIM_NOW() : null; } catch { return null; } };
addEventListener('hostaim', () => { try { if (guest) guest.contentWindow.dispatchEvent(new Event('hostaim')); } catch { /* still loading */ } });
setInterval(visit, 300); setInterval(hop, 700); addEventListener('pageshow', (e) => { if (e.persisted) gone = false; });

/* ---------- data (subscribed last, so everything above is ready) ---------- */
makeCover(Object.assign({ hint: 'The game goes on in a moment.', through: () => DIRECT.includes(cur().type) }, seat ? { hint: '', go: () => { try { window.parent.HOLD(); } catch { /* closing */ } } } : {})); onPause((f) => { if (!f && navigator.vibrate) navigator.vibrate(30); });
keepAwake(); basics({ inside: !!seat, ready: () => !st || !PLAYED.includes(cur().type) || st.phase === 'done' }); if (!seat) watchConnection(net);
let leftNow = false; // this page is about to reload as somebody new
const beat = () => { if (myself && myself.name && !document.hidden && !leftNow) net.set(`here/${me}`, { d: kind(), t: net.real() }); };
const code = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
if (!net.live) useRoom('DEMO'); else if (isCode(code)) useRoom(code); else lobbyless = 'ask';
setInterval(beat, 8000); document.addEventListener('visibilitychange', beat);
if (lobbyless) render(); else {
  if (net.live) net.on('host', (v) => { const was = lobbyless; lobbyless = v ? '' : 'over'; if (was !== lobbyless) render(); });
  net.on('info', (v) => { info = v; built = built.startsWith('name') ? built : ''; render(); });
  net.on('state', (v) => { raw = v; adopt(); render(); });
  net.on('players', (v) => { players = tag(v || {}); const was = myself; myself = players[me] || null; if (leftNow || !holdOn()) { leftNow = true; return; } if (myself && moved) { moved = null; session.set('gameshow-moved', null); } loaded = true; adopt(); if (came && !myself) walkIn(); came = ''; squeeze(); if (myself && !was) beat(); if (myself && myself.v !== VERSION) net.set(`players/${me}/v`, VERSION); render(); });
  net.on('points', (v) => { points = v || {}; render(); });
  net.on('meta', (v) => { teams = (v || {}).teams || {}; who = (v || {}).who || {}; won = ((v || {})[(st || {}).game] || {}).won; log = (v || {}).log || {}; win = (v || {}).win || {}; render(); });
  watchFaces(net, render);
}
