import { goOutside } from '../outside.js';
import { sureTaps } from '../gameshow/sure.js';
import { noZoom } from '../gameshow/nozoom.js';
import { fadeFrom, onward } from '../gameshow/soft.js';
import { BIRDS, TRAITS, bird } from './birds.js';
import { PLANET } from './planet.js';
import { castOf, witness, speech, turn, SHARED, SHARE } from './cast.js';
import { EVENTS, eventCard, HAMMER, CAUGHT, fuse, burn } from './chaos.js';
import { loungeCard, dress, fitLine } from './lounge.js';
import { look, pattern } from './worlds.js';
import { inWords } from './votes.js';
import { byId, plural } from './atlas.js';
import { btn, RISK, flyLabel, cityView, briefView, flightView, endView, boardView, splash, fitIn, resetHours, countHours, animatePlane, twice } from './views.js';
import { gadgetCards, rolePicker } from './gadgets.js';
import { now, later, unlater, frozen, paused, stopHere, goOnIn, COUNT, holdButton, makeCover } from './still.js';
import { sfx, music, setMuted, isMuted } from './sound.js';
import { cleanCode, put, del, sweep, listen, followParty, stayAwake, MOST } from './net.js';
import { remember } from './heard.js';
import { VERSION, pinned, keepFresh, heardVersion } from './fresh.js';
import { MYSELF, pal, voters, crew, photo, teamList, gallery, bring } from './faces.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LEVELS = { easy: ['Window seat', 'Famous places, plain clues'], medium: ['Middle seat', 'More of the world'], hard: ['Baggage hold', 'Every country, no time to waste'] };

const KEY = 'last-seen-in-phone';
let me = { id: 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''), name: '', code: '', in: false, n: 0 };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window */ }
// This phone always answers its own player. What happens to everybody comes from the big screen, or from here when there is none.
const near = (name, ...a) => { if (s?.own && !document.hidden) sfx[name](...a); };
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(n => document.addEventListener(n, () => music.wake(true), true));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* same */ } };
const linked = cleanCode(new URLSearchParams(location.search).get('r'));
if (linked && linked !== me.code) { me.code = linked; me.in = false; }
// ?c= is the code that Flight shares with Carat and Chorus. Somebody who comes from there is on the team straight away.
let party = cleanCode(new URLSearchParams(location.search).get('c'));
let hopped = '';
if (party) try { hopped = (sessionStorage.getItem('party-name') || '').trim().slice(0, 16); sessionStorage.removeItem('party-name'); } catch { /* they type their name */ }

let talkEnds = 0, toldLast = '', s = null, ok = false, wasIn = false, level = '', stop = null, joinedAt = 0, last = '', shown = '', pctWas = 100;

function connect() {
  stop?.(); s = null; keepTime(); wasIn = false; joinedAt = Date.now();
  stop = listen(me.code, 'h', v => {
    let next = null;
    try { next = v ? JSON.parse(v) : null; } catch { return; }
    if (next?.ears?.[me.id]) Object.assign(next, next.ears[me.id]);      // what was whispered to me
    if (next) follow(s, next);
    learn(s, next);
    const big = next?.show, moment = big && big.n !== (s ? s.show?.n : big.n) && Date.now() - joinedAt > 1500 ? big : null, slipped = !!next?.ev && next.ev.n === s?.ev?.n && next.clock?.cut > s.clock?.cut;
    if (next?.alert && next.alert.n !== heard && heard != null) setTimeout(near, 0, 'alarm');
    if (next?.alert && next.alert.n !== heard) { if (big) navigator.vibrate?.(next.alert.level > 1 ? [120, 60, 120, 60, 260] : [90, 60, 90]); else if (heard != null || Date.now() - joinedAt > 3000) { note(`${next.alert.title}. ${next.alert.text}`, next.alert.level); navigator.vibrate?.(next.alert.level > 1 ? [120, 60, 120, 60, 260] : [90, 60, 90]); } heard = next.alert.n; }
    if (s && next?.ev && !s.ev) setTimeout(near, 0, 'alarm');
    if (s && next?.lounge && !s.lounge) setTimeout(near, 0, 'chime');
    if (s && s.view !== next?.view && next?.view === 'end') setTimeout(near, 0, next.result === 'caught' ? 'win' : 'lose');
    if (s?.ev && !next?.ev) calmUntil = now() + 700;      // stray taps from the hammering
    const written = s?.view === 'city' && next?.view === 'city' && !next.lounge && next.warrant && next.warrant !== s.warrant ? next.warrant : '', word = next?.said && next.said.place + next.said.open;
    if (word && word !== (s?.said && s.said.place + s.said.open)) talkEnds = s ? now() + turn(speech(next.said, castOf(next.said.place)).ms) : 0;
    const leadWas = s?.lead, look = next?.ev?.who[me.id]?.look; if (look && look !== s?.ev?.who[me.id]?.look) { lookedAt = now(); setTimeout(near, 0, 'alarm'); }
    s = next; heardVersion(s?.v); heardAt = Date.now(); quiet = false;
    if (s?.party && cleanCode(s.party) === s.party && s.party !== party && me.in) { const u = new URL(location.href); u.searchParams.set('r', me.code); u.searchParams.set('c', s.party); history.replaceState(null, '', u); followCode(s.party); }
    if (party && s?.party === party) runner = s.hid;
    if (s?.move === me.id) return take();
    if (s?.clock && s.clock.n !== ticking.n) { ticking = { n: s.clock.n, from: now() + s.clock.wait }; hammer = 0; navigator.vibrate?.([200, 80, 200]); }
    const mine = s?.folk.some(f => f[0] === me.id);
    if (mine && !wasIn) { wasIn = true; ping('here'); sfx.welcome(); }
    if (mine) wasIn = true;
    else if (wasIn) return leave(s ? 'You were taken off the team. You can join again.' : 'That game has ended.');
    const ledBy = leadWas && s?.view === 'city' && leadWas !== s.lead ? s.lead : '';
    draw(); keepTime(); if (ledBy) note(ledBy === me.id ? 'You lead now.' : `${leadName()} leads now.`); if (written) note(`The team put ${BIRDS.find(b => b.id === written).name} on the warrant.`);
    if (slipped) { const m = $('#modal'); m.classList.remove('oops'); void m.offsetWidth; m.classList.add('oops'); }
    if (slipped) near('lose');
    if (moment && byId[s.at]) splash(moment.what, moment);
  }, now => { if (now !== ok) { ok = now; draw(); } });
  setTimeout(draw, 7000);
}
/** This phone remembers what the team has heard too, in case the next game runs on it. */
function learn(was, next) {
  const seen = x => (x?.view === 'city' ? [...x.next, x.fact, x.at && '@' + x.at].filter(Boolean) : []), before = seen(was), now = seen(next).filter(t => !before.includes(t));
  if (now.length) remember(...now);
}
/** What a change on the big screen does to this phone. Only a new place, or something this player has to act on, may move the page: nobody loses their spot while reading. */
function follow(was, next) {
  if (next.view === 'brief') { marks = {}; read = 0; if (was?.view !== 'brief') resetHours(); }
  if (was?.modal !== next.modal) shut = false;
  if (was?.view !== next.view) pane = '';
  if (!was) return;
  const moved = was.view !== next.view || was.city !== next.city || was.cornered !== next.cornered, L = next.lead === me.id;
  if (moved) tab = 'play';
  else if (L && was.modal !== next.modal) { if (next.modal === 'lineup') tab = 'suspects'; else if (next.modal === 'board' || was.modal === 'lineup' && tab === 'suspects') tab = 'play'; else return; }
  else return;
  scrollTo(0, 0);
}
function leave(why) { stop?.(); stop = null; s = null; keepTime(); me.in = false; wasIn = false; save(); draw(); if (why) note(why); }

/* Quick taps can overtake or replace each other on the way, so each one carries the last few along. The game skips those it has had. */
let taps = [];
async function tell(act, d, quietly) {
  const n = me.n = Math.max(Date.now(), me.n + 1); save();
  taps = [...taps.filter(t => n - t[0] < 4000), [n, act, { ...d }]].slice(-5);
  // Number 0 is never new, so it is not a tap: it says whose selfie is mine.
  const cmd = () => JSON.stringify([[0, 'me', { p: MYSELF }], ...taps]);
  while (taps.length > 1 && cmd().length > 290) taps.shift();
  try { await put(me.code, me.id, { name: me.name, n, cmd: cmd() }, quietly); if (!quietly) navigator.vibrate?.(12); }
  catch { taps = taps.filter(t => t[0] !== n); if (!quietly) note('That did not go through. Tap again.'); }
}
function note(t, level = 0) { const n = $('#note'); n.textContent = t; n.className = level ? `alert w${level}` : ''; try { n.hidePopover(); n.showPopover(); } catch { /* older browser: plain toast */ } n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), level ? 5000 : 3500); }

// The game deals emergencies only to phones that are awake, so say so now and then, and say when this one locks.
const ping = act => { if (me.in && wasIn) tell(act, {}, true); };
setInterval(() => { if (!document.hidden) ping('here'); }, 20000);
document.addEventListener('visibilitychange', () => ping(document.hidden ? 'away' : 'here'));
const lead = () => s.lead === me.id, leadName = () => s.folk.find(f => f[0] === s.lead)?.[1] || 'The lead';
const list = (items, none) => (items.length ? `<ul class="clues">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${none}</p>`);

// A tablet or a computer can be the big screen instead, with a game of its own. The lead's device has its own button, which keeps the room (game.js).
const bigScreen = () => (Math.min(screen.width, screen.height) >= 700 ? btn('bigscreen', 'Make this the big screen', 'quiet') : '');
function joinScreen() {
  return `<main class="door"><h2>Join the detectives</h2><form class="join-form" id="join">
    <label><b>Your name</b><input id="name" maxlength="16" autocomplete="given-name" value="${esc(me.name)}"></label>
    <label><b>Four-letter code</b><input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(me.code)}"></label>
    <button class="go">Join</button>${bigScreen()}</form><div class="world" aria-hidden="true"><div class="spin">${PLANET}${BIRDS.map((b, i) => `<div class="on" style="--i:${i}">${bird(b)}</div>`).join('')}</div></div></main>`;
}

/** Whoever is talking on the lead's screen talks here too. */
const talker = () => {
  if (!s.said || s.cornered) return '';
  const c = castOf(s.said.place), sp = speech(s.said, c);
  return `<section class="card talker" style="--pace:${c.voice[3]}ms"><div class="who speaker ${c.mood}">${witness(c)}</div><div><h3>${esc(c.name)}</h3>${sp.html}</div></section>`;
};
const gadgets = () => gadgetCards(s.who[me.id]);
let lookedAt = 0, caughtAt = 0;      // when the guard looked up on this phone, and the last time I moved anyway
let ticking = {}, hammer = 0, hammerTimer = 0, calmUntil = 0;
setInterval(() => { if (s?.clock) burn(Math.min(s.clock.t, ticking.from + s.clock.t - s.clock.cut - now()), s.clock.t); }, 100);
/* Paused (still.js). The game says so, with what its clock still has; this phone stops its own clock and counts 3, 2, 1 by itself, so it doesn't matter whose clock is right. */
let counted = 0;
function keepTime() {
  const p = s?.ps;
  if (p && s.clock) ticking.from = now() + p.left - s.clock.t + s.clock.cut;
  if (!p) { if (paused()) goOnIn(0); } else if (!p.go) { if (!paused()) stopHere(); } else if (counted !== p.n) { counted = p.n; goOnIn(COUNT); }
  document.documentElement.classList.toggle('holds', mayHold()); cover();
}
const mayHold = () => !!s && 'ps' in s && s.lead === me.id && ['city', 'flight'].includes(s.view);
const cover = makeCover(() => (quiet ? quietCard() : `<h1>Paused</h1>${s && lead() ? btn('goon', 'Go on', 'go') : '<p>The game goes on in a moment.</p>'}`));

/* The lead's phone runs the game. If they hand it over, or their phone goes quiet, it can carry on from here. */
let heardAt = Date.now(), quiet = false, taking = false;
function take() {
  if (taking || !s?.keep) return; taking = true;
  let old = {}; try { old = JSON.parse(localStorage.getItem('last-seen-in-v1') || '{}'); } catch { /* start clean */ }
  const { level, off, roles, k, view } = s.keep, mine = id => (id === me.id ? 'me' : id === 'me' ? '' : id);
  const next = { ...old, level, off, k, back: view, me: me.name, myName: me.name, room: me.code, order: s.folk.map(f => f[0]).filter(id => id !== 'me' && id !== me.id), lead: mine(s.lead) || 'me', last: {}, ps: null, held: null,
    roles: Object.fromEntries(Object.entries(roles || {}).map(([g, id]) => [g, mine(id)])), ep: (s.ep || 0) + 1, hid: Math.random().toString(36).slice(2, 10), was: me.id };
  try { localStorage.setItem('last-seen-in-v1', JSON.stringify(next)); } catch { taking = false; return note('This phone cannot take over in a private window.'); }
  stop?.(); me.in = false; save();
  const u = new URL('index.html', location.href); u.search = location.search; u.searchParams.delete('r'); u.searchParams.delete('c'); location.replace(pinned(u.href));
}
setInterval(() => {
  const q = !!(me.in && ok && s?.own && s.keep && !document.hidden && Date.now() - heardAt > 45000);
  if (q !== quiet) { quiet = q; draw(); cover(); if (q) navigator.vibrate?.([90, 60, 90]); }
}, 2000);
document.addEventListener('visibilitychange', () => { heardAt = Date.now(); });
const hostName = () => s.folk.find(f => f[0] === 'me')?.[1] || 'The lead';
const quietCard = () => (quiet ? `<section class="card gone"><h3>${esc(hostName())}'s phone has gone quiet</h3><p>The game was running on it. Carry on from this phone, and ${esc(hostName())} can join again later.</p>${btn('carry', 'Carry on from here', 'go wide')}</section>` : '');
let heard = null, rolesOpen = null;
/* In a city the phone has three pages: what to do now, the suspects, and the team. */
let tab = 'play', marks = {}, read = 0;
const SHORT = [['Bow tie', 'Goggles', 'Scarf', 'Straw hat'], ['Trunk', 'Backpack', 'Violin', 'Hatbox'], ['Mangoes', 'Popcorn', 'Pickles', 'Doughnuts'], ['Whistling', 'Card tricks', 'Dancing', 'Jokes']];
const tabs = () => `<nav class="tabs">${[['play', 'Play'], ['suspects', 'Suspects'], ['team', 'Team']].map(([id, t]) => btn('tab', t + (id === 'suspects' && s.about.length > read ? '<i aria-label="New clue"></i>' : ''), '', `data-id="${id}" aria-pressed="${tab === id}"`)).join('')}</nav>`;
const seen = by => Object.fromEntries(Object.entries(by || {}).map(([c, ids]) => [c, voters(s.folk.filter(f => ids.includes(f[0])))])), mine = by => Object.keys(by || {}).find(c => by[c].includes(me.id)) || '';
/** The suspects. Tap what the witnesses noticed and the list shrinks. The lead's taps also show on the game's screen; everybody else's stay on their own phone. Tapping a suspect is a vote. */
function suspects() {
  const L = lead(), on = L ? s.picks : marks, set = TRAITS.some((t, i) => on[i] != null), fits = b => TRAITS.every((t, i) => on[i] == null || b.t[i] === on[i]), votes = seen(s.wants), my = mine(s.wants);
  const left = BIRDS.filter(fits), rows = [...left, ...BIRDS.filter(b => !fits(b) && votes[b.id])], out = BIRDS.filter(b => !rows.includes(b));
  const row = b => btn('want', `<span class="face" style="--bg:${b.bg}">${bird(b)}</span><span><b>${esc(b.name)}</b>${TRAITS.map((t, i) => (on[i] === b.t[i] ? `<em>${SHORT[i][b.t[i]]}</em>` : SHORT[i][b.t[i]])).join(', ')}${s.warrant === b.id ? '<u>On the warrant</u>' : ''}</span>${votes[b.id] || ''}`, `pickrow ${fits(b) ? '' : 'out'}`, `data-id="${b.id}" aria-pressed="${my === b.id}"`);
  return `<section class="card flock">${list(s.about, 'No clues about the thief yet. Ask around.')}
    <h3>Tap what they noticed</h3><div class="noticed">${TRAITS.map((t, i) => `<div role="group" aria-label="${esc(t.label)}">${SHORT[i].map((v, j) => btn('trait', v, '', `data-t="${i}" data-v="${j}" aria-pressed="${on[i] === j}"`)).join('')}</div>`).join('')}</div>
    <h3>${!set ? 'All ten suspects' : !left.length ? 'Nobody fits. Check the clues.' : left.length === 1 ? 'Only one fits' : `${left.length} still fit`}</h3>
    <p>Vote for who you think it is. The name with the most votes goes on the warrant.</p>
    <div class="fits">${rows.map(row).join('')}</div>
    ${out.length ? `<div class="ruled" role="img" aria-label="Ruled out: ${esc(out.map(b => b.name).join(', '))}">${out.map(b => `<span class="face" style="--bg:${b.bg}">${bird(b)}</span>`).join('')}</div>` : ''}</section>`;
}
const verdict = (t, v) => inWords(t, { lead: lead(), boss: leadName(), name: id => (id === me.id ? 'you' : s.folk.find(f => f[0] === id)?.[1] || 'somebody'), timed: s.called, none: 'Everybody votes. Most votes wins.', ...v });
const cityOf = id => s.gates.find(g => g[0] === id)?.[1] || '';
const wayVote = () => verdict(s.ways, { place: cityOf, then: 'takes everybody there' });
const loungeVote = () => ({ pick: s.poll.pick, say: verdict(s.poll, { place: seat => BIRDS.find(b => b.id === s.lounge.line[seat]?.[0])?.name || '', then: 'makes the arrest' }) });
/** The departures are open when the lead opened them for everybody, or when I am having a look myself. */
const boarding = () => s.view === 'city' && !s.lounge && !s.ev && !s.atEnd && !!s.ways && (pane === 'board' || (s.modal === 'board' && !shut));

/** Last call: everybody sees the same suspects and votes. The lead arrests the one the team picked. */
const lounge = () => loungeCard({ line: s.lounge.line || [], pair: s.lounge.pair, team: true, lead: lead(), warrant: s.warrant, about: s.about, hush: !!s.ears, fuse });

function controls() {
  const L = lead();
  if (boarding()) { const votes = seen(s.ways.by), my = mine(s.ways.by), to = s.ways.pick;
    return `<section class="card"><h3>Where to?</h3>${s.gates.map(([id, city, country, h, x, risk], i) => btn('way', `<span><b>${i + 1}. ${esc(city)}</b>${esc(country)}${risk && !x ? `<u>${risk}</u>` : ''}</span><span class="hrs">${plural(h, 'hour')}</span>${votes[id] || ''}`, 'pickrow', `data-id="${id}" aria-pressed="${my === id}" ${x ? 'disabled' : ''}`)).join('')}
    <div class="tally" role="status"><p>${esc(wayVote())}</p>${L && to ? btn('fly', `Fly to ${esc(cityOf(to))}`, 'go wide', `data-id="${to}"`) : ''}</div>${btn('shut', 'Back to the city', 'wide')}</section>`; }
  return `<section class="card"><h3>${s.atEnd ? 'The end of the trail' : 'Ask around'}</h3>${s.spots.map(([n, done, by], i) => btn('ask', `<span class="face">${witness(castOf(n))}</span><b>${esc(castOf(n).name)}<small>${esc(n)}</small></b><span>${done === 'gone' ? 'Flew off' : done ? (by ? `${esc(by)} asked` : 'Hear again') : '2 hours'}</span>`, `spot ${done ? 'done' : ''}`, `data-i="${i}" ${done === 'gone' ? 'disabled' : ''}`)).join('')}
    ${s.atEnd ? `<p>${s.warrant ? `On the warrant: <b>${esc(BIRDS.find(b => b.id === s.warrant).name)}</b>.` : 'No warrant yet. Go over the suspects first, or decide at the gate.'}</p>${L ? btn('gate', 'Go to the gate', 'go wide') : `<p>${esc(leadName())} takes everybody to the gate.</p>`}` : btn('board', L ? flyLabel(votesIn()) : 'Departures', 'go wide')}</section>`;
}
/** Beside a big screen, one bar along the bottom always says what this player should do now, the same bar as in Carat and the other games (_source/gameshow/guide.js). [kind, words] */
const GUIDE = { wait: '✋', look: '👀', do: '👉' };
function guide() {
  if (!me.in || s?.own) return null;
  if (!s || !s.folk.some(f => f[0] === me.id)) return ['wait', s?.full ? 'Wait for a free spot' : 'Wait. Letting you in'];
  const L = lead(), boss = leadName(), LOOK = ['look', 'Look at the big screen'];
  if (s.ev) return s.ev.who[me.id] ? null : ['do', 'Help them! Shout ideas'];
  if (s.view === 'title') return L ? ['do', 'Pick one, then tap Start'] : ['wait', 'Wait here. We start soon'];
  if (s.view === 'end') return L ? ['do', 'Tap Play again'] : LOOK;
  if (s.view === 'brief') return L ? ['do', 'Tap Start asking around'] : LOOK;
  if (s.view === 'flight') return LOOK;
  if (s.lounge) { const pick = s.poll?.pick, voted = Object.values(s.poll?.by || {}).flat().includes(me.id); return pick && L ? ['do', 'Tap Arrest'] : pick ? ['wait', `Wait. ${boss} makes the arrest`] : voted ? ['wait', 'Wait for the others'] : ['do', 'Who did it? Tap a bird']; }
  if (tab === 'suspects') return mine(s.wants) ? ['do', 'You voted. Tap Play'] : ['do', 'Vote. Tap a bird'];
  if (tab === 'team') return ['do', 'Tap Play to go on'];
  if (boarding()) { const to = s.ways.pick; return to && L ? ['do', `Tap Fly to ${cityOf(to)}`] : to ? ['wait', `Wait. ${boss} takes you there`] : mine(s.ways.by) ? ['wait', 'Wait for the others'] : ['do', 'Vote. Tap a city']; }
  if (now() < talkEnds) { unlater(guide.t); guide.t = later(draw, talkEnds - now() + 50); return s.ears?.[me.id]?.said && s.said?.open !== 'Psst…' ? ['do', 'Read it, then tell the others'] : ['look', 'Look up and listen']; }
  if (justAsked() && s.spots.some(x => !x[1])) { unlater(guide.t); guide.t = later(draw, talkEnds + SHARED - now() + 50); return ['wait', 'Let somebody else ask']; }
  if (s.atEnd) return L ? ['do', 'Tap Go to the gate'] : mine(s.wants) ? ['wait', `Wait. ${boss} goes to the gate`] : ['do', 'Tap Suspects and vote'];
  return s.spots.some(x => !x[1]) ? ['do', 'Tap somebody to ask'] : ['do', `Tap ${L ? flyLabel(votesIn()) : 'Departures'}`];
}
const guideBar = () => { const g = guide(); return g ? `<div class="gd g-${g[0]}" role="status"><i aria-hidden="true">${GUIDE[g[0]]}</i><b>${esc(g[1])}</b></div>` : ''; };
/** A card with only a few words on it says them big. */
const say = (em, h, p = '') => `<section class="card say"><i aria-hidden="true">${em}</i><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</section>`;
/** I asked the last question, so the others go first for a moment (the game says the same, justAsked in game.js). */
const justAsked = () => s.asker === me.id && s.folk.length > 1 && now() < talkEnds + SHARED;
const votesIn = () => Object.values(s.ways?.by || {}).flat().length;

const leadCard = () => `<section class="card"><h3>${s.view === 'end' ? 'Next case' : 'You are the lead detective. How hard?'}</h3>${s.view === 'title' && s.open ? btn('resume', 'Pick up the open case', 'go wide') : ''}
        ${Object.entries(LEVELS).map(([id, [n, d]]) => btn('level', `<span><b>${n}</b>${d}</span>`, 'pickrow', `data-id="${id}" aria-pressed="${(level || s.level) === id}"`)).join('')}${btn('start', s.view === 'end' ? 'Play again' : 'Start', s.view === 'title' && s.open ? 'wide' : 'go wide')}</section>`;
const myName = () => s.folk.find(f => f[0] === me.id)?.[1] || me.name;
function teamCard() {
  const L = lead(), many = s.folk.length;
  return `<section class="card squadcard"><h3>The team <small>${many > 1 ? `${many} detectives` : 'Just you so far'}</small></h3>${teamList(s.folk, s.lead, s.jobs)}
    ${L && many > 1 ? `<details class="who-does" ${rolesOpen ?? s.view === 'title' ? 'open' : ''}><summary>Who does what?</summary>${rolePicker(s.folk, s.lead, s.roles)}</details>` : ''}
    <div class="row acts">${!L ? btn('takelead', 'Take the lead') : s.view === 'title' ? '' : btn('home', 'Leave this case')}${btn('leave', 'Leave the team', 'quiet')}${s.view === 'title' ? bigScreen() : ''}${btn('hush', isMuted() ? 'Turn sound on' : 'Turn sound off', 'quiet')}</div></section>`;
}
/** The big screen makes the sound, and the lead can turn it off from here. */
const SPEAKER = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5l5 4.2V5.3l-5 4.2z" fill="currentColor"/><path d="${on ? 'M15.6 9a4.2 4.2 0 0 1 0 6M18 6.4a7.9 7.9 0 0 1 0 11.2' : 'M16 9.5l5 5M21 9.5l-5 5'}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
const soundButton = () => (lead() && !s.own ? btn('sound', SPEAKER(!s.muted), 'speaker', `aria-label="Turn the big screen's sound ${s.muted ? 'on' : 'off'}"`) : '');

// A redraw while a finger is down would swap the button out from under it and lose the tap, so it waits for the finger to lift.
let held = 0, owed = false;
const lift = () => { clearTimeout(held); held = setTimeout(() => { held = 0; if (owed) draw(); }, 40); };
document.addEventListener('pointerdown', () => { clearTimeout(held); held = setTimeout(lift, 900); }, true);
for (const e of ['pointerup', 'pointercancel']) document.addEventListener(e, lift, true);

function draw() {
  if (held && !s?.ev) { owed = true; return; }
  owed = false;
  if (staged()) return drawStage();
  const app = $('#app');
  if (drawn) unstage();
  let html;
  if (!me.in) html = joinScreen();
  else if (s?.own && s.view === 'title' && s.folk.some(f => f[0] === me.id)) html = waiting();
  else if (!s || !s.folk.some(f => f[0] === me.id)) {
    html = s?.full ? `<main class="door"><h2>This game is full</h2><p>It has ${MOST} players. A spot opens when somebody leaves.</p><p>Keep this page open and you go in by yourself.</p>${btn('leave', 'Change name or code', 'go wide')}</main>` : `<main><h2>Joining as ${esc(me.name)}…</h2><p>${Date.now() - joinedAt > 6500 ? `The game is not answering. Check that it is still open on the other screen, and that the code is ${esc(me.code)}.` : 'One moment.'}</p>${btn('leave', 'Change name or code')}</main>`;
  } else {
    const L = lead();
    let top = `<b>${pal(MYSELF, myName())}${esc(myName())}</b><span>${L ? 'Lead detective' : 'Detective'}</span>`, body = '', under = '', foot = '';
    if (s.view === 'title' || s.view === 'end') {
      const t = BIRDS.find(b => b.id === s.thief);
      if (s.view === 'end') body += say(pal(MYSELF, myName(), s.result === 'caught' ? 'dance' : 'sulk'), s.result === 'caught' ? 'Case closed!' : 'They got away.', s.result === 'caught' ? `${esc(s.names || t.name)} ${/ and /.test(s.names) ? 'are' : 'is'} under arrest.` : `It was ${esc(s.names || t.name)}.`);
      body += L ? leadCard() : s.view === 'title' ? say('🕵️', 'You’re in!', `${esc(leadName())} starts the game.`) : '';
    } else if (s.view === 'brief') body += `<section class="card"><h2>Someone has stolen ${esc(s.loot)}.</h2>${s.twist ? `<p class="twist"><b>${s.twist[0]}</b>${s.twist[1]}</p>` : ''}${L ? btn('go', 'Start asking around', 'go wide') : `<p>Your gadget turns on as soon as you hit the streets.</p>`}</section>`;
    else if (s.view === 'flight') { top = `<b>In the air</b><span>${plural(s.left, 'hour')} left</span>`; body += say('✈️', `Next stop, ${esc(s.city)}`); }
    else {
      top = `<b ${s.city.length > 8 ? 'class="long"' : ''}>${esc(s.city)} ${s.flag}</b><span>${plural(s.left, 'hour')} left</span>`; under = `<p><span>Stop ${s.stop[0]} of ${s.stop[1]}</span><span>${esc(s.look[2])}</span></p>`;
      // The lead of a big screen has two buttons up here, so the hours take the place of the greeting.
      if (L && !s.own && !s.ev && !s.lounge) { top = top.replace('<span>', '<span class="far">'); under = `<p><span>Stop ${s.stop[0]} of ${s.stop[1]}</span><span>${plural(s.left, 'hour')} left</span></p>`; }
      if (tab === 'suspects' || s.lounge) read = s.about.length;
      // Beside a big screen the witness talks up there. Without one, they talk on every phone.
      if (s.lounge) body += `<section class="card">${lounge()}</section>`;
      else if (tab === 'suspects') body += suspects();
      else if (tab === 'team') body += teamCard();
      else body += ((s.own || s.ears?.[me.id]) && !boarding() ? talker() : '') + controls() + gadgets() + `<section class="card">${s.twist ? `<p class="twist"><b>${s.twist[2]}</b></p>` : ''}<h3>Where next</h3>${list(s.next, s.atEnd ? 'Nowhere. They are at the airport, waiting for a flight out.' : 'No clues yet.')}</section>`;
      foot = s.lounge ? '' : tabs();
    }
    if (s.ev) { body = s.ev.who[me.id] ? `<section class="card">${eventCard(s.ev.type, s.ev.who[me.id])}</section>` : say('🚨', esc(EVENTS[s.ev.type].name)); under = foot = ''; }
    html = `<header class="top r${s.risk || 0}"><p>${top}${s.ev || s.lounge ? '' : `${s.view === 'city' ? holdButton('speaker') : ''}${soundButton()}`}</p>${under}${s.view === 'city' ? `<span class="track"><span style="width:${s.pct}%"></span></span>` : ''}${ok ? '' : '<p>Reconnecting…</p>'}</header><main>${quietCard()}${body}${s.ev || s.view === 'city' ? '' : teamCard()}</main>${foot}${guideBar()}`;
  }
  const st = document.body.style, l = me.in && s?.view !== 'title' && s?.look;
  for (const [k, v] of [['--tint', l && 'var(--go)']]) v ? st.setProperty(k, v) : st.removeProperty(k);
  document.body.dataset.risk = (l && s.risk) || 0;
  // While somebody is hammering, only the bar moves.
  const bare = h => h.replace(/(class="force"><span style="width:)\d+/, '$1');
  if (HAMMER.includes(s?.ev?.type) && s.ev.who[me.id] && bare(html) === bare(last)) { app.querySelector('.force span').style.width = `${s.ev.who[me.id].p}%`; last = html; return; }
  const dressed = () => { if (s?.lounge) { dress(app, '', s.votes || {}, myName(), s.poll && loungeVote()); fitSeats(); } };
  if (html === last) return dressed();
  const key = !me.in ? 'join' : s ? s.view + s.city + !!s.ev + !!s.cornered + (s.view === 'city' ? tab + (tab === 'play' ? boarding() : '') : '') : 'wait';
  if (last && key !== shown) fadeFrom(app, { ms: 260, up: scrollY });
  last = html; app.innerHTML = html; dressed();
  const talk = s?.said ? s.city + s.said.place + s.said.open : '';
  app.classList.toggle('fresh', !!talk && talk !== toldLast); toldLast = talk;
  if (key !== shown) { shown = key; app.querySelector('main').classList.add('in'); }
  const bar = app.querySelector('.track span'); if (bar) { bar.style.setProperty('--from', pctWas + '%'); pctWas = s.pct; }
}

/* With no big screen in the room, this phone shows what the lead's shows: the street, the flights, the big moments, the ending. The same views draw both (views.js).
   An older game does not say where it is, so then the plain cards above do the job. */
let drawn = '', pane = '', shut = false, inside = '';      // pane: a sheet I opened myself, 'team' or 'board'. shut: I closed the departures
const staged = () => !!(me.in && s?.own && byId[s.at] && s.view !== 'title' && s.folk.some(f => f[0] === me.id) && (s.view !== 'city' || tab === 'play' || s.ev || s.lounge));
function unstage() { drawn = inside = last = shown = ''; document.body.className = 'phone'; delete document.body.dataset.view; for (const n of ['--a', '--b', '--pat']) document.body.style.removeProperty(n); const m = $('#modal'); if (m.open) m.close(); $('#app').className = ''; }
const waiting = () => `<main class="door wait"><h2>${lead() ? 'You lead' : 'You are in'}, ${esc(myName())}</h2>${lead() ? leadCard() : `<p>${esc(leadName())} starts the game. It all happens right here on your phone.</p>`}${teamCard()}<div class="world" aria-hidden="true"><div class="spin">${PLANET}${BIRDS.map((b, i) => `<div class="on" style="--i:${i}">${bird(b)}</div>`).join('')}</div></div></main>`;
const STAGE = {
  brief: () => briefView({ at: s.at, loot: s.loot, left: s.left, twist: s.twist, foot: lead() ? btn('go', 'Start asking around', 'go') : `<p>${esc(leadName())} says when to go.</p>` }),
  city: () => {
    const L = lead(), who = esc(leadName());
    return cityView({ at: s.at, fact: s.fact, stop: s.stop, left: s.left, total: s.total, risk: s.risk, ask: 2, atEnd: s.atEnd, hold: holdButton('quiet'), tools: `${pal(MYSELF, myName())}<b>${ok ? esc(myName()) : 'Reconnecting…'}</b>`, trace: s.trace, spots: s.spots, said: s.said,
      hint: s.atEnd ? `They are at the airport. ${L ? 'Check your clues, then go to the gate.' : `${who} takes everybody to the gate.`}` : 'Tap someone to question them.',
      title: L ? 'You lead' : `${who} leads`, crew: crew(s.folk, s.lead), buttons: s.atEnd ? (L ? btn('gate', 'Go to the gate', 'go') : '') : btn('board', L ? flyLabel(votesIn()) : 'Departures', 'go'), extra: gadgets(), twist: s.twist?.[2], next: s.next, about: s.about }) + tabs();
  },
  flight: () => flightView({ from: byId[s.hop[0]], to: byId[s.hop[1]], h: s.hop[2], flown: s.flown }),
  end: () => endView({ ...s.end, size: s.folk.length, crew: photo(s.folk, s.lead, s.end.result === 'caught'), foot: (lead() ? btn('start', 'Take another case', 'go') : `<p>${esc(leadName())} picks the next case.</p>`) + btn('pane', 'Team') }),
};
/** What lies on top: [name, page, can it be closed]. */
function sheet() {
  if (quiet && !frozen()) return ['going', `<div>${quietCard()}</div>`];
  if (s.ev) return ['event', s.ev.who[me.id] ? eventCard(s.ev.type, s.ev.who[me.id]) : `<div class="ev">${fuse}<h2>${esc(EVENTS[s.ev.type].name)}</h2><p>Shout ideas at the others!</p></div>`];
  if (s.lounge && s.view === 'city') return ['lounge', lounge()];
  if (boarding()) return ['board', boardView({ at: s.at, board: s.gates.map(g => g[0]), crossed: s.gates.filter(g => g[4]).map(g => g[0]), flown: s.flown, next: s.next, title: 'Where to?', names: s.torn && Object.fromEntries(s.gates.map(g => [g[0], g[1]])), risk: h => Math.max(0, RISK.indexOf(s.gates.find(g => g[3] === h)?.[5] || '')),
    votes: seen(s.ways.by), mine: mine(s.ways.by), say: wayVote(), go: lead() && s.ways.pick ? byId[s.ways.pick] : null }), true];
  return pane === 'team' ? ['team', `<div>${teamCard()}</div>`, true] : null;
}
function drawStage() {
  const app = $('#app'), dlg = $('#modal'), key = s.view + s.at + s.flown.length, moved = key !== drawn, html = s.view === 'flight' && !s.hop ? '' : (STAGE[s.view] || STAGE.city)();
  if (moved && !drawn) { last = shown = ''; document.body.className = 'follows'; app.className = ''; }
  if (moved && app.firstChild) { const old = fadeFrom(app, { ms: 360, up: scrollY, keep: ['--a', '--b', '--pat'] }); if (old) old.dataset.view = document.body.dataset.view; }
  const t = look(byId[s.at]), theme = s.view === 'end' ? null : t, st = document.body.style;
  for (const [n, v] of [['--a', theme?.a], ['--b', theme?.b], ['--pat', theme && pattern(theme)]]) v ? st.setProperty(n, v) : st.removeProperty(n);
  document.body.dataset.risk = s.risk || 0; document.body.dataset.view = s.view;
  if (moved) {
    drawn = key; app.classList.remove('in', 'fresh'); app.innerHTML = html; scrollTo(0, 0); void app.offsetWidth; app.classList.add('in');
    if (s.view === 'flight' && s.hop) { near('jet'); animatePlane({ from: byId[s.hop[0]], to: byId[s.hop[1]] }); } else if (s.view !== 'end') near('arrive');
  } else if (s.view === 'city') {      // the same street: swap the parts that changed, and let the rest keep moving
    const next = document.createElement('template'); next.innerHTML = html; if (s.said && s.city + s.said.place + s.said.open !== toldLast) fadeFrom(app.querySelector('.live'), { ms: 220 });
    for (const q of ['.bar', '.live', '.desk', '.tabs']) { const was = app.querySelector(q), now = next.content.querySelector(q); if (was.dataset.is !== now.outerHTML) { const is = now.outerHTML, y = was.scrollTop; now.dataset.is = is; was.replaceWith(now); now.scrollTop = y; } }
  } else if (s.view !== 'flight') { const next = document.createElement('template'); next.innerHTML = html; const was = app.querySelector('.sheet .row'), now = next.content.querySelector('.sheet .row'); if (was && now && was.innerHTML !== now.innerHTML) was.replaceWith(now); }
  const talk = s.said ? s.city + s.said.place + s.said.open : '';
  if (talk && talk !== toldLast) { near('babble', castOf(s.said.place).voice, speech(s.said, castOf(s.said.place)).words); app.classList.remove('fresh', 'hush'); void app.offsetWidth; app.classList.add('fresh'); unlater(drawStage.t); drawStage.t = later(() => app.classList.add('hush'), speech(s.said, castOf(s.said.place)).ms + 200); }
  toldLast = talk;
  const top = sheet();
  if (top) {
    const [name, page, closes] = top, bare = h => h.replace(/(class="force"><span style="width:)\d+/, '$1'), y = dlg.open && dlg.classList.contains(name) ? $('#sheet')?.scrollTop : 0;
    if (!dlg.classList.contains(name)) { dlg.className = name; inside = ''; }
    if (page !== inside) {
      // While somebody is hammering, only the bar moves.
      if (inside && HAMMER.includes(s.ev?.type) && bare(page) === bare(inside) && s.ev.who[me.id]) dlg.querySelector('.force span').style.width = `${s.ev.who[me.id].p}%`;
      else dlg.innerHTML = `<div id="sheet">${page}</div>${closes ? btn('shut', 'Close', 'x') : ''}`;
      inside = page;
    }
    if (!dlg.open) dlg.showModal();
    $('#sheet').scrollTop = y || 0;
    if (top[0] === 'lounge') { dress(dlg, '', s.votes || {}, myName(), s.poll && loungeVote()); }
  } else { inside = ''; if (dlg.open) dlg.close(); }
  fitIn(top?.[0]); countHours(s.left);
}
/** Beside a big screen: every suspect above the bar that says what to do. */
const fitSeats = () => fitLine($('#app'), () => { const m = $('#app main'); return m && m.getBoundingClientRect().bottom + scrollY > innerHeight + 1; });
addEventListener('resize', () => { if (s?.lounge && !drawn) fitSeats(); if (drawn) fitIn($('#modal').open ? $('#modal').classList[0] : null); });
$('#modal').addEventListener('cancel', e => { e.preventDefault(); if ($('#modal .x')) LOCAL.shut(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && $('#modal .x')) LOCAL.shut(); });
/** What takes a second tap, and what that tap does. */
const CAREFUL = {
  home: () => 'leave this case', takelead: () => `take the lead from ${leadName()}`, carry: () => 'run the game from this phone', leave: () => 'leave the team', bigscreen: () => 'leave this game and start one with a new code',
  ask: d => (!s.spots[d.i][1] && s.left <= 2 ? 'spend your last hours' : ''), fly: d => (RISK.indexOf(s.gates.find(g => g[0] === d.id)?.[5]) > 1 ? 'risk running out of time' : ''),
  start: () => (lead() && s.view === 'title' && s.open ? 'drop the open case and start a new one' : ''),
  role: d => (d.t === 'lead' && d.id !== s.lead ? `make ${s.folk.find(f => f[0] === d.id)?.[1]} the lead detective` : ''),
};
const LEADS = new Set(['fly', 'gate', 'start', 'go', 'grab']);

const LOCAL = {
  hush() { setMuted(!isMuted()); draw(); },
  pane() { pane = 'team'; draw(); },
  shut() { if (lead() && s.modal === 'board') return tell('close', {}); if (pane !== 'team') shut = true; pane = ''; scrollTo(0, 0); draw(); },
  board() { if (lead()) return tell('board', {}); shut = false; pane = 'board'; scrollTo(0, 0); draw(); },
  ask(d) { if (!s.spots[d.i][1] && s.folk.length > 1) { if (now() < talkEnds) return note('One at a time. Hear this one out first.'); if (justAsked()) return note(SHARE); } tell('ask', d); },
  // Hammering counts here and is sent in bunches, so no tap is lost on slow Wi-Fi.
  ev(d) {
    if (!s?.ev) return;
    const n = s.ev.n;
    if (!HAMMER.includes(s.ev.type)) return tell('ev', { n, x: +d.x });
    const look = s.ev.who[me.id]?.look;
    if (look) { if (now() - lookedAt > 400 && caughtAt !== look) { caughtAt = look; tell('ev', { n, x: CAUGHT }); } return; }
    hammer++; near(s.ev.type === 'jam' ? 'bang' : 'touch'); navigator.vibrate?.(8);
    hammerTimer ||= setTimeout(() => { hammerTimer = 0; if (s?.ev?.n === n) tell('ev', { n, x: hammer }); }, 300);
  },
  level(d) { level = d.id; draw(); },
  // The lead's line-up is on the game's screen too, so it opens and closes there with this page.
  tab(d) {
    if (d.id === tab) return scrollTo(0, 0);
    tab = d.id;
    if (lead()) { if (tab === 'suspects') tell('lineup', {}); else if (s.modal === 'lineup') tell('close', {}); }
    scrollTo(0, 0); draw();
  },
  trait(d) {
    const on = lead() ? s.picks : marks, v = +d.v;
    if (lead()) { if (s.modal !== 'lineup') tell('lineup', {}); tell('trait', d); }
    on[d.t] = on[d.t] === v ? null : v; draw();
  },
  start() { tell('start', { level: level || s.level }); },
  answer(d) { tell('time', { a: +d.a }); },
  carry() { take(); },
  leave() { del(me.code, me.id).catch(() => {}); leave(); },
  async bigscreen() {
    left = true; if (me.in) { await Promise.race([del(me.code, me.id).catch(() => {}), new Promise(yes => { setTimeout(yes, 1500); })]); leave(); }
    try { sessionStorage.setItem('party-way', 'phones'); } catch { /* it asks */ }
    location.replace('./');
  },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (frozen() && !['goon', 'carry'].includes(el?.dataset.act)) return;
  if (!el || now() < calmUntil || (el.dataset.act === 'ev' && e.detail)) return;
  const { act, ...d } = el.dataset;
  if (drawn && LEADS.has(act) && !lead()) return note(`${leadName()} is leading. You can take the lead under Team.`);
  const what = s?.folk.some(f => f[0] === me.id) && CAREFUL[act]?.(d);
  if (what && !twice(el, what, note)) return sfx.touch();
  LOCAL[act] ? LOCAL[act](d) : tell(act, d); sfx.touch();
});
document.addEventListener('click', e => { const d = e.target.closest('summary')?.parentElement; if (d?.matches('.who-does')) rolesOpen = !d.open; });
document.addEventListener('pointerdown', e => { const el = e.target.closest('[data-act=ev]'); if (el && !el.disabled && !frozen()) LOCAL.ev(el.dataset); });
document.addEventListener('input', e => { if (['name', 'code'].includes(e.target.id)) sfx.key(); });
document.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#name').value.trim(), code = cleanCode($('#code').value);
  if (!name) { sfx.oops(); return note('Type your name first.'); }
  if (code.length !== 4) { sfx.oops(); return note('The code has four letters.'); }
  sfx.step();
  me.name = name; me.code = code; me.in = true; save(); stayAwake(); last = '';
  await tell('hello', {}); connect(); draw();
});
goOutside(); sureTaps(); noZoom();
sweep();
// Quiet moments only: never with an emergency or Last call on, or while somebody types. In the middle of a case it waits, unless the game itself is on another version.
const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)).id === me.id; } catch { return false; } };
keepFresh(() => {
  if (taking || document.querySelector('.outside') || (me.in ? !stored() || !s : $('#name')?.value && document.activeElement?.tagName === 'INPUT')) return false;
  if (!me.in) return true;
  return !s.ev && !s.lounge && s.view !== 'flight' && (['title', 'brief', 'end'].includes(s.view) || s.v !== VERSION);
}, () => note('This page is out of date. Close it and scan the code again.'));
if (linked && hopped) { me.name = hopped; me.in = true; tell('hello', {}, true); }
if (me.in) { connect(); stayAwake(); }
/* The shared code says where everybody goes next. A phone that joined with Flight's own code, or whose case was handed over, learns the code from the game itself. */
let left = false, unfollow = null, runner = '';      // runner: whose game the shared code belongs to
function followCode(code) {
  unfollow?.(); party = code; gallery(code); if (me.in) bring(code);
  unfollow = followParty(code, v => {
    let now = null; try { now = JSON.parse(v); } catch { /* not ours */ }
    clearTimeout(followCode.t);
    if (left || (now?.key === 'trail' && now.room === me.code)) return;
    // Everybody moved on, so this phone does too. A phone that just woke up first hears if the case has a new code.
    followCode.t = setTimeout(() => {
      if (left || party !== code) return;
      if (s?.own && s.party !== code && s.hid !== runner) return;      // the old lead went elsewhere. Whoever leads now has not opened a shared code yet
      left = true; ping('away'); wasIn = false;
      try { sessionStorage.setItem('party-back', me.name); } catch { /* they type their name */ }
      const u = new URL('../gameshow/', location.href); u.search = `?c=${code}`; onward(getComputedStyle(document.body).backgroundColor, () => location.replace(u.href));
    }, s?.own || !s ? 1200 : 0);
  });
}
if (party) followCode(party);
setInterval(() => { if (party && !left && me.in && s && !wasIn && !document.hidden) tell('hello', {}, true); }, 4000);   // the first hello got lost
draw();
