import { basics } from '../basics/basics.js';
import { fadeFrom, homeward } from '../gameshow/soft.js';
import { PLACES } from './places.js';
import { WORLD } from './world.js';
import { byId, ALL, famous, flag, where, plural, hoursTo } from './atlas.js';
import { dockView, commandView } from './command.js';
import { calm, btn, flap, cityView, briefView, flightView, endView, boardView, RISK, flyLabel, splash, fitIn, resetHours, countHours, animatePlane, twice } from './views.js';
import { BIRDS, TRAITS, bird } from './birds.js';
import { PLANET } from './planet.js';
import { CAST, castOf, witness, speech, turn, SHARED, SHARE } from './cast.js';
import { EVENTS, makeEvent, rehome, playEvent, pieceOf, eventCard, looking, HAMMER, CAUGHT, fuse, burn } from './chaos.js';
import { GATE, lineUp, lineOf, loungeCard, dress } from './lounge.js';
import { look, pattern } from './worlds.js';
import { WAIT, tally, inWords } from './votes.js';
import { canPair, newCode, put, del, wipe, sweep, listen, stayAwake, MOST } from './net.js';
import { heard, remember, newest } from './heard.js';
import { VERSION, pinned } from './fresh.js';
import { MYSELF, mySelfie, playerIn, pal, voters, crew, photo, wall, teamList, gallery, bring, takeSelfie } from './faces.js';
import { gadgetCards, rolePicker } from './gadgets.js';
import { qrcode } from './qr.js';
import { sendLink } from '../gameshow/send.js';
import { now, later, unlater, frozen, paused, follow, stop, goOn, onPause, COUNT, makeCover } from './still.js';
import { sfx, music, setMood, setMuted, isMuted } from './sound.js';

/* ---------- settings ---------- */
const STOPS = 5;           // cities in a chase, the first one included
const ASK = 2;             // hours to question one witness
const LEVELS = {
  easy: { name: 'Window seat', note: 'Famous places, plain clues, plenty of time', mix: ['easy', 'easy', 'medium'], near: 0, spare: 60 },
  medium: { name: 'Middle seat', note: 'More of the world, trickier clues', mix: ['easy', 'medium', 'hard'], near: 1, spare: 38 },
  hard: { name: 'Baggage hold', note: 'Every country, hard clues, no time to waste', mix: ['medium', 'hard', 'hard'], near: 2, spare: 16 },
};
const BASIC_LOOT = ['every spoon in', 'the doorbell off every front door in', 'the left shoe of everyone in', 'every umbrella in', 'the last page of every library book in'];

/* ---------- places ---------- */
const REGION = {
  'Australia and New Zealand': 'the far south of the Pacific', 'South-Eastern Asia': 'Southeast Asia', Melanesia: 'the South Pacific',
  Micronesia: 'the middle of the Pacific', Polynesia: 'the South Pacific', Caribbean: 'the Caribbean', 'Middle Africa': 'the middle of Africa',
};
const regionName = p => REGION[p.region] || p.region.replace(/^(Southeast|Northern|Southern|Eastern|Western|Central) (?=Europe|Africa|Asia)/, (_, d) =>
  ({ Southeast: 'southeast ', Northern: 'the north of ', Southern: 'the south of ', Eastern: 'the east of ', Western: 'the west of ', Central: 'the middle of ' })[d]);

/** Clues for a place: what it is known for (facts.js), its own entry in places.js if it has one, and otherwise its money, language, flag and neighbours (world.js). */
function cluesFor(p) {
  const c = Object.fromEntries(['easy', 'medium', 'hard'].map(l => [l, [...(p.facts[l] || []), ...(p.written ? p[l] : [])]]));
  c.family = p.family || [];
  if (p.written) return c;
  const names = shuffle(p.near.map(i => byId[i]).filter(Boolean)).slice(0, 2).map(n => n.country);
  if (p.money) c.medium.push(`They were off to ${regionName(p)}, and changed all their money into ${p.money}.`);
  if (p.lang) c.medium.push(`They were learning how to say hello in ${p.lang}.`);
  else c.medium.push(`The flag on their luggage tag looked like this: ${flag(p.id)}`);
  if (names.length === 2) c.hard.push(`They were planning day trips over the border, to ${names[0]} and ${names[1]}.`);
  if (names.length === 1) c.hard.push(`They said the only country next door is ${names[0]}.`);
  return c;
}
/** Where to look next when every clue of one kind has been heard before. */
const ALSO = { easy: ['medium'], medium: ['easy', 'hard'], hard: ['medium', 'easy'], family: [] };
const clueOf = (c, kind, used) => newest(...[kind, ...ALSO[kind]].map(l => c[l].filter(t => !used.includes(t)))) || pick([...c.easy, ...c.medium, ...c.hard].filter(t => !used.includes(t)));

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- saved on this device ---------- */
const KEY = 'last-seen-in-v1';
const fresh = () => ({ level: 'easy', off: [], solved: 0, turn: 0, k: null, me: '', myName: '', room: '', order: [], lead: '', last: {}, roles: {}, stamps: [], ep: 0, hid: '', was: '', back: '', left: false, t: 0, ps: null, held: null });
let G = fresh();
try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window: play without saving */ }
if (G.k?.cornered && !G.k.lounge) G.k.cornered = false;      // saved in the middle of the old ending: back to the last city, where the gate is
if (G.k && ![...G.k.route, G.k.at].every(id => byId[id])) G.k = null;
// Paused when the page closed: it's still paused, with everything where it was (G.held, see hold). Otherwise an emergency does not survive closing the page.
follow(G.ps); const wasHeld = !!(G.k && !G.k.result && G.held && !G.left && !G.back && frozen() && Date.now() - G.t < 12 * 3600e3);
if (!wasHeld) { if (frozen()) follow(G.ps = null); G.held = null; if (G.k) G.k.ev = null; }
// A phone throws a page away when it is locked for a while. If this device was running a game with phones, it goes straight back to it.
const carryOn = !!(G.room && G.k && !G.k.result && !G.left && !G.back && Date.now() - G.t < 3600e3);
const save = () => { G.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { /* same */ } };

let aside = false;      // the sheet on top is only for me: somebody else leads, so the other phones do not follow
let view = 'title', modal = null, talk = null, picks = {}, busy = false;
/* The choice goes along to Carat and Chorus and back, for as long as this tab is open (gameshow/seat.js keeps the same note). */
const carried = v => { try { if (v === undefined) return sessionStorage.getItem('party-way') || ''; if (v) sessionStorage.setItem('party-way', v); else sessionStorage.removeItem('party-way'); } catch { /* asked again next time */ } return v || ''; };
let way = G.room ? (G.me ? 'own' : 'phones') : '';   // '' (not chosen yet), 'one' screen, 'own' phones, or 'phones' round a big screen
let folk = {}, full = false, online = false;          // the phones in the room, straight from the database

const caller = () => (G.lead !== 'me' && team().length ? nameOf(G.lead) : '');
const thief = () => BIRDS.find(b => b.id === G.k.thief);
const here = () => byId[G.k.at];

/* ---------- a case ---------- */
/** Every case gets a twist from the pack, and the pack is only shuffled again once it is used up. */
const TWISTS = {
  plain: null,
  pair: { name: 'Two thieves', tell: 'A boss and a lookout, working together. Work them out one at a time. You need both.', short: 'Two thieves: a boss and a lookout.' },
  liar: { name: 'A lying witness', tell: 'Somebody in every city has been paid to lie about where they went. Two witnesses will agree. One will not.', short: 'One witness in every city is lying.' },
  back: { name: 'Back again', tell: 'This one likes to double back. Do not cross out a city just because you have been there.', short: 'This thief doubles back.' },
  traps: { name: 'A trail of traps', tell: 'This one hates being followed. Expect twice the trouble.', short: 'This thief strikes twice as often.' },
  board: { name: 'A broken departures board', tell: 'Letters have fallen off every city on it. Work out where you are flying before you go.', short: 'The departures board has lost its letters.' },
  shy: { name: 'Shy witnesses', tell: 'Only two will talk in every city. Then the last one flies off. Choose well.', short: 'Only two witnesses talk in every city.' },
  rush: { name: 'The clock never stops', tell: 'An hour goes by every 30 seconds, even while you talk. Decide fast.', short: 'An hour goes by every 30 seconds.' },
  whisper: { name: 'Whispering witnesses', tell: 'Only the person who asks hears the answer. Tell the others, out loud.', short: 'Only the one who asks hears the answer.', team: true },
  relay: { name: 'Everybody takes a turn', tell: 'Somebody else leads in every city.', short: 'Somebody else leads in every city.', team: true },
};
function draftTwist() {
  if (!G.stamps.length) return 'plain';                  // a first game keeps things simple
  const all = Object.keys(TWISTS), fits = t => TWISTS[t] === null || (TWISTS[t] && (!TWISTS[t].team || team().length > 1));      // some twists take a team, and wait in the pack until there is one
  if (G.packed !== all.length || !G.deck?.some(fits)) { const d = shuffle(all); if (d.at(-1) === G.twist) d.unshift(d.pop()); G.deck = d; G.packed = all.length; }
  G.twist = G.deck.findLast(fits); G.deck = G.deck.filter(t => t !== G.twist);
  return G.twist;
}
const twist = () => TWISTS[G.k?.twist] || null, twisted = t => G.k?.twist === t;
const crooks = () => [G.k.thief, G.k.mate].filter(Boolean).map(id => BIRDS.find(b => b.id === id));
/** What a witness says about detail t of a thief. With two of them about, they say which one they mean. */
const sayings = (b, t) => TRAITS[t].say[b.t[t]].map(x => (G.k.mate ? `The ${b.id === G.k.thief ? 'boss' : 'lookout'}? ${x}` : x));
const both = a => a.map(b => b.name).join(' and ');
const pool = () => ALL.filter(p => !G.off.includes(p.id));

function newCase() {
  const lv = LEVELS[G.level], on = pool();
  const known = on.filter(famous), rest = on.filter(p => !famous(p));
  const from = G.level === 'easy' && known.length >= 9 ? known : G.level === 'medium' ? shuffle([...known, ...shuffle(rest).slice(0, Math.ceil(known.length / 2) || 9)]) : on;
  // Countries this device has not been to come first, then the ones from longest ago.
  const newFirst = a => shuffle(a).sort((x, y) => heard('@' + x.id) - heard('@' + y.id));
  const start = newFirst(from.filter(p => p.written))[0] || newFirst(from.filter(famous))[0] || pick(from);
  const tw = draftTwist(), stops = STOPS + pick(tw === 'back' ? [0, 1] : [-1, 0, 0, 1]);      // four to six cities
  const route = [start.id, ...newFirst((from.length > stops ? from : on).filter(p => p !== start)).slice(0, stops - 1).map(p => p.id)];
  // Doubling back: somewhere after the second stop, they return to a city from before the last one.
  if (tw === 'back') { const i = 2 + Math.floor(Math.random() * (stops - 3)); route[i] = route[Math.floor(Math.random() * (i - 1))]; }
  let best = 0;
  for (let i = 1; i < route.length; i++) best += hoursTo(byId[route[i - 1]], byId[route[i]]);
  const total = best + stops * 2 * ASK + (tw === 'liar' ? stops * ASK : tw === 'pair' ? 6 : tw === 'rush' ? stops * 5 : 0) + Math.round(lv.spare * (team().length ? .75 : 1));   // phones earn hours back, so they start with fewer
  resetHours(); G.left = false;
  const gang = shuffle(BIRDS);
  G.k = {
    thief: gang[0].id, mate: tw === 'pair' ? gang[1].id : '', twist: tw, loot: start.loot || `${pick(BASIC_LOOT)} ${start.city}`, route, idx: 0, at: start.id,
    left: total, total, traits: shuffle([0, 1, 2, 3]), notes: [], marks: [], warrant: null, legs: route.map(() => []), flown: [start.id], result: null,
  };
  land();
  view = 'brief';
}

/** Three witnesses. Nobody turns up twice until everybody has had a turn. */
function whoIsHere() {
  const k = G.k;
  if ((k.met ||= []).length > CAST.length - 3) k.met = [];
  const spots = shuffle(CAST.filter(c => !k.met.includes(c.place))).slice(0, 3).map(c => ({ name: c.place, asked: false }));
  k.met.push(...spots.map(s => s.name));
  return spots;
}

/** Set up the city we just arrived in: who is here, what they saw, and where we can fly next. */
function land() {
  const k = G.k, on = k.at === k.route[k.idx], last = k.idx === k.route.length - 1, next = byId[k.route[k.idx + 1]];
  const spots = whoIsHere(), lv = LEVELS[G.level];
  const liar = on && !last && twisted('liar') && pick(pool().filter(p => p.id !== next.id && p.id !== k.at && p.region !== next.region && (G.level !== 'easy' || famous(p))));
  if (on && last) {
    // Nobody here knows where they went: they are at the airport. Whatever the team missed about the thief, it can still learn now.
  } else if (on) {
    const c = cluesFor(next), used = [], mix = LEVELS[G.level].mix;
    spots.forEach((s, i) => {
      s.clue = clueOf(c, i === 1 && c.family.length ? 'family' : mix[i], used);
      used.push(s.clue);
    });
    const t = k.traits[k.idx], tell = shuffle(spots);
    if (t != null) crooks().forEach((b, i) => { tell[i].say = pick(sayings(b, t)); });
    // The liar talks just as plainly as the others, and says nothing that could also be true.
    if (liar) { const f = cluesFor(liar), told = [...c.easy, ...c.medium, ...c.hard], s = tell[2], lie = newest([...f.easy, ...f.medium].filter(x => !told.includes(x))); if (lie) { s.clue = lie; s.lie = true; } }
    k.spots = shuffle(spots);
  }
  if (!on || last) k.spots = spots;
  // Departures: the right one, some decoys, and the way back if we have lost the trail.
  const must = last ? [] : [next.id];
  if (!on) must.push(k.route[k.idx]);
  if (liar) must.push(liar.id);
  if (on && !last && twisted('back')) { const been = pick([...new Set(k.flown)].filter(id => !must.includes(id) && id !== k.at)); if (been) must.push(been); }
  const cand = shuffle(pool().filter(p => !must.includes(p.id) && p.id !== k.at && (G.level !== 'easy' || famous(p))));
  const near = next ? cand.filter(p => p.region === next.region).slice(0, lv.near) : [];
  const far = cand.filter(p => !near.includes(p) && (!next || p.region !== next.region));
  k.board = shuffle([...new Set([...must, ...[...near, ...far, ...cand].map(p => p.id)])].slice(0, Math.max(4, must.length)));
  k.crossed = []; k.ways = {}; k.called = 0; k.asker = ''; k.stops = (k.stops ?? -1) + 1;
  k.gad = { nav: '', inf: '', quiz: null };
  k.fact = newest(here().know); remember(k.fact, '@' + k.at);
  talk = null;
}

function spend(h) { G.k.left = Math.max(0, G.k.left - h); G.turn++; return G.k.left > 0; }

let talkEnds = 0;      // the others in the team may ask too, but not while a witness is still talking
/** A question costs the whole team, so whoever asked the last one gives the others a moment first. Not when everybody else's phone is asleep. */
const justAsked = id => G.k.asker === id && now() < talkEnds + SHARED && team().some(x => x !== id && awake(x));
function ask(i, id) {
  const k = G.k, s = k.spots[i];
  if (s.asked || s.gone || busy || (team().length > 1 && now() < talkEnds)) return;
  if (justAsked(id)) return id === (G.me ? 'me' : G.lead) ? note(SHARE) : undefined;
  s.asked = true; k.asker = id; s.by = voting() ? nameOf(id) : '';
  const to = twisted('whisper') && voting() ? id : undefined;      // for their ears only
  s.to = to;
  const who = castOf(s.name);
  const alive = spend(ASK), on = k.at === k.route[k.idx], last = k.idx === k.route.length - 1;
  if (!alive) return end('late');
  if (on && last) {
    const say = missing()[0];
    talk = { spot: s, lines: [pick(who.near), say || 'If you know who it is, get to the airport!'] };
    if (say) k.notes.push({ at: k.at, text: say, kind: 'bird', to });
  } else if (on) {
    talk = { spot: s, lines: [s.clue, s.say].filter(Boolean) };
    remember(s.clue);
    k.legs[k.idx + 1].push(s.lie ? `${s.clue} (a lie)` : s.clue);
    k.notes.push({ at: k.at, text: s.clue, kind: 'place', leg: k.idx, to });
    if (s.say) k.notes.push({ at: k.at, text: s.say, kind: 'bird', to });
  } else {
    talk = { spot: s, lines: [pick(who.lost)] };
  }
  if (twisted('shy') && !(on && last) && k.spots.filter(x => x.asked).length === 2) k.spots.find(x => !x.asked).gone = true;
  Object.assign(talk, { to, open: `${look(here()).hi} ${pick(who.hi)}`, bye: pick(who.bye) });
  s.lines = talk.lines; talkEnds = now() + turn(speech(talk, who).ms);
  save(); draw(); heed();
  const hits = (k.struck ||= []).filter(i => i === k.idx).length;
  if (on && !last && (k.idx || twisted('traps')) && hits < (twisted('traps') && k.idx ? 2 : 1)) strikeSoon(speech(talk, who).ms + 1200);
}

/** Question somebody, or hear them again. */
function question(i, id) {
  const s = G.k.spots[i];
  if (s.gone) return;
  if (!s.asked) return ask(i, id);
  if (!s.lines) return;
  talk = { spot: s, to: s.to, lines: s.lines, open: pick(castOf(s.name).again), bye: '' }; lastSaid = ''; draw();
}

/** The next detective takes the lead. Phones that are asleep are skipped. */
function passLead() {
  const t = team(), i = t.indexOf(G.lead), next = [...t.slice(i + 1), ...t.slice(0, i)].find(awake);
  if (next) G.lead = next;
}

let hop = null;      // the flight on show: [from, to, hours]
function fly(id) {
  if (voting() && ways().pick !== id) return;      // nobody flies off on their own
  if (busy || !G.k.board.includes(id) || G.k.crossed.includes(id)) return;
  const k = G.k, a = here(), b = byId[id], h = hoursTo(a, b);
  busy = true; modal = null; talk = null;
  sfx.jet();
  const alive = spend(h);
  k.flown.push(id); k.at = id;
  if (alive) {
    if (id === k.route[k.idx + 1]) k.idx++;
    land(); if (twisted('relay')) passLead();
  }
  save();
  view = 'flight'; hop = [a.id, id, h]; draw({ from: a, to: b, h, flown: k.flown });
  later(() => { busy = false; if (alive) { view = 'city'; draw(); arrived(); } else end('late'); }, calm ? 900 : 2700);
}

/* ---------- the thief strikes back ---------- */
const PRIZE = 3, PRICE = 5, SLIP = 6, INTRO = 1500, LEVEL = () => Object.keys(LEVELS).indexOf(G.level);
let clock = null, strikeTimer = 0, calmUntil = 0;      // clock: what is burning now, {n, ends, t, done()}

/** Once in every city after the first, right after the first witness has talked. */
let strikeAt = 0;
function strikeSoon(ms) { unlater(strikeTimer); const at = G.k.at; strikeAt = now() + ms; strikeTimer = later(() => { strikeTimer = 0; if (G.k?.at === at) strike(); }, ms); }
function strike() {
  unlater(strikeTimer); strikeTimer = 0;
  const k = G.k;
  if (view !== 'city' || busy || k.cornered || k.ev || k.result) return;
  if (!(k.plan ||= []).length) k.plan = shuffle(Object.keys(EVENTS));
  (k.struck ||= []).push(k.idx);
  k.ev = makeEvent(k.plan.pop(), hands(), LEVEL(), postcards, capital); k.ev.from = now() + INTRO;
  const ev = k.ev;
  clock = { n: ev.n, ends: now() + INTRO + ev.t, t: ev.t, done: () => settle(false) };
  modal = 'event'; talk = null; save(); draw(); sfx.alarm();
  tell('strike', { type: ev.type });
}
/** True capitals and one that belongs somewhere else. */
function postcards(n) {
  const cap = p => WORLD.find(w => w[0] === p.id)[2], can = ALL.filter(p => (G.level === 'hard' || famous(p)) && !cap(p).includes(p.country) && !p.country.includes(cap(p)));
  const cards = shuffle(can).slice(0, n), bad = Math.floor(Math.random() * n), rest = shuffle(can.filter(p => !cards.includes(p)));
  const liar = (G.level !== 'easy' && rest.find(p => p.region === cards[bad].region)) || rest[0];
  return [cards.map((p, i) => `${cap(i === bad ? liar : p)} is the capital of ${p.country}.`), bad];
}
/** A capital to spell: famous enough for this level, and short enough for a phone. */
function capital() {
  const cap = p => WORLD.find(w => w[0] === p.id)[2].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const p = pick(ALL.filter(p => (G.level === 'hard' || famous(p)) && /^[A-Z]{4,9}$/.test(cap(p)) && cap(p) !== p.country.toUpperCase()));
  return [cap(p), p.country, flag(p.id)];
}
/** The guard looks up and nods off again. Everybody sees it at the same moment. */
function guardLooks() {
  const ev = G.k?.ev; if (ev?.type !== 'creep') return;
  const eyes = looking(ev, now() - ev.from); if (eyes === (ev.look || 0)) return;
  ev.look = eyes; ev.since = now(); if (eyes) sfx.alarm(); drawEvent(); share();
}
/** My own tap on this device: a step, or a step too many. */
function hammer(id, ev) {
  if (!ev.look) return hit(id, (ev.taps[id] || 0) + 1);
  if (now() - ev.since > 400) hit(id, CAUGHT);
}
function hit(id, x) {
  const ev = G.k?.ev; if (!ev) return;
  const r = playEvent(ev, id, x);
  if (!r) return;
  if (r === 'won') return settle(true);
  if (r === 'slip') { clock.ends -= ev.cut - (ev.was || 0); ev.was = ev.cut; sfx.lose(); shudder(); } else ev.type === 'jam' ? sfx.bang() : ev.type === 'creep' ? sfx.touch() : sfx.stamp();
  save(); drawEvent(); share();
}
function shudder() { const m = $('#modal'); m.classList.remove('oops'); void m.offsetWidth; m.classList.add('oops'); }
function settle(won) {
  const k = G.k, ev = k?.ev; if (!ev) return;
  clock = null; k.ev = null; modal = null; calmUntil = now() + 700;      // stray taps from the hammering must not question anybody
  // Losing hurts, but it never ends the case on its own.
  k.left = won ? Math.min(k.total, k.left + PRIZE) : Math.min(k.left, Math.max(2, k.left - PRICE));
  save(); draw(); won ? sfx.win() : sfx.lose();
  tell('settled', { type: ev.type, won, h: won ? PRIZE : PRICE });
  later(() => { if (view === 'city' && G.k === k && !k.ev) heed(); }, 2400);
}
/** What this screen shows: everything when it is the only one, my own part when I play on it, or just the drama on a projector. */
const eventView = () => { const ev = G.k.ev, shared = !G.me && team().length; return eventCard(ev.type, pieceOf(ev, shared ? null : G.me ? 'me' : 'all'), shared); };
function drawEvent() {
  const ev = G.k.ev, bar = $('#modal .force span');
  if (HAMMER.includes(ev.type) && bar && $('#modal .ev').dataset.look === String(ev.look || '')) bar.style.width = `${pieceOf(ev).p}%`;      // leave the button alone while it is being hammered
  else { $('#sheet').innerHTML = eventView(); fit(); }
  tickTock();
}

/** Last call: a few suspects at the gate, and the clues say which one it is. If nobody decides before the gate closes, the flight leaves late and costs hours. */
const CALL = 1200, OOPS = 3500; let sel = '', callFrom = 0;      // sel: the suspect the lead has picked on this screen
function lastCall() {
  const k = G.k, t = (GATE[LEVEL()] + (k.mate ? 20 : 0)) * 1000;
  unlater(strikeTimer); strikeTimer = 0; sel = '';
  // The same suspects are still there on a second try. (A case saved before there was a line-up gets one now.)
  Object.assign(k, { cornered: true, votes: {}, lounge: k.lounge?.still ? { ...k.lounge, cut: 0 } : lineUp(LEVEL(), crooks().map(b => b.id), k.warrant, k.lounge?.gone?.filter(id => !crooks().some(b => b.id === id))) });
  callFrom = now() + CALL; if (voting()) call(callFrom);
  clock = { n: Date.now(), ends: callFrom + t, t, done: gateShuts };
  modal = 'lounge'; talk = null; save(); draw(); sfx.chime();
  tell('call', { pair: !!k.mate });
}
function gateShuts() {
  clock = null;
  if (!spend(SLIP)) return end('late');
  Object.assign(G.k, { cornered: false, spots: whoIsHere() });
  modal = null; talk = null; save(); draw();
  warn('The flight is delayed!', `You get another try, but it cost ${plural(SLIP, 'hour')}. Check your clues, then go back to the gate.`, 2);
}
/** Arrest somebody. An innocent bird costs hours and is sent on its way; everybody else stays where they are. */
function grab(seat) {
  const k = G.k, l = k?.lounge, who = k?.cornered && l.seats[seat];
  if (!who || who.out || now() < callFrom || now() < calmUntil || (voting() && pointed().pick !== String(seat))) return;
  const right = crooks().some(b => b.id === who.id);
  sel = ''; k.votes = {}; if (k.warrant === who.id && !right) k.warrant = null; if (voting()) call(now() + OOPS);
  who.out = right ? 'caught' : 'cleared';
  if (right && crooks().every(b => l.seats.some(s => s.id === b.id && s.out))) { end('caught'); return tell('got', { id: who.id, seat }); }
  right ? sfx.win() : sfx.lose();
  if (!right && !spend(PRICE)) return end('late');
  l.cut -= OOPS; clock.ends += OOPS; calmUntil = now() + 900; save(); draw();
  right ? tell('one', { id: who.id, seat }) : tell('wrong', { id: who.id, h: PRICE });
}
/* ---------- the team votes ---------- */
const voting = () => team().length > (G.me ? 1 : 0);
const count = votes => tally(votes || {}, team().filter(id => id === 'me' || awake(id) || votes?.[id] != null), G.lead, !!G.k.called && now() >= G.k.called + WAIT);
const ways = () => count(G.k.ways), pointed = () => count(G.k.votes);
/** Everybody has been asked, so nobody waits longer than WAIT for the last ones. */
function call(at = now()) { const k = G.k; k.called = at; later(() => { if (G.k === k && k.called === at && !k.result) draw(); }, at + WAIT + 50 - now()); }
const free = id => view === 'city' && !busy && !G.k.cornered && !G.k.ev && team().includes(id);
/** Where to next. */
function voteWay(id, to) {
  const k = G.k; if (!k || !free(id) || !k.board.includes(to) || k.crossed.includes(to)) return;
  const v = { ...k.ways }; if (v[id] === to) delete v[id]; else v[id] = to;
  k.ways = v; sfx.stamp(); save(); draw();
}
/** Who did it. A warrant can always change, so half the team is enough to write one. */
function voteWho(id, who) {
  const k = G.k; if (!k || !free(id) || !BIRDS.some(b => b.id === who)) return;
  const v = { ...k.wants }; if (v[id] === who) delete v[id]; else v[id] = who;
  k.wants = v; sfx.stamp();
  const up = count(v).by, n = Object.values(up).flat().length, t = tally(v, team().filter(x => v[x] != null), G.lead, true);
  if (n * 2 >= hands().length && t.pick && t.pick !== k.warrant) { k.warrant = t.pick; note(`The team put ${BIRDS.find(b => b.id === t.pick).name} on the warrant.`); }
  save(); draw();
}
const faces = by => Object.fromEntries(Object.entries(by).map(([c, ids]) => [c, voters(ids.map(id => [id, nameOf(id), playerOf(id)]))]));
const verdict = (t, v) => inWords(t, { lead: !!G.me && !pointer(), boss: nameOf(G.lead), name: id => (id === 'me' ? 'you' : nameOf(id)), timed: !!G.k.called, ...v });
function vote(id, seat) {
  const k = G.k; if (!k?.cornered || !k.lounge.seats[seat] || k.lounge.seats[seat].out || !team().includes(id)) return;
  const v = { ...k.votes }; if (v[id] === +seat) delete v[id]; else v[id] = +seat;
  k.votes = v; sfx.stamp(); save(); draw();
}
/** Who points at which suspect: {place in the line: [names]}. */
const flags = () => { const f = {}; for (const [id, seat] of Object.entries(G.k.votes || {})) if (team().includes(id)) (f[seat] ||= []).push(nameOf(id)); return f; };
const pointer = () => !!G.me && G.lead !== 'me';      // I play on this device, and somebody else leads
const loungeView = () => { const k = G.k; return loungeCard({ line: lineOf(k.lounge), pair: !!k.mate, team: voting(), lead: !voting() || (!!G.me && !pointer()), warrant: k.warrant, about: birdNotes(), hush: twisted('whisper') && voting(), fuse }); };
const suspect = seat => BIRDS.find(b => b.id === G.k.lounge.seats[seat].id).name;
const loungeVote = () => { const t = pointed(); return { pick: t.pick, say: verdict(t, { none: 'Everybody votes. Most votes wins.', place: suspect, then: 'makes the arrest' }) }; };

let lastSecond = 0;
function tickTock() {
  if (!clock) return;
  const left = clock.ends - now(), s = Math.ceil(left / 1000);
  burn(Math.min(left, clock.t), clock.t);
  if (s !== lastSecond && left < clock.t && left > 0) { lastSecond = s; if (G.k.ev || s <= 10) sfx.tick(s <= 8); }
  if (left <= 0) { const c = clock; clock = null; c.done(); }
}
setInterval(tickTock, 100);
setInterval(guardLooks, 60);
/** The clock that never stops. It waits while everybody is busy with something else, and while this screen is asleep. */
let ran = 0, ranAt = now();
setInterval(() => {
  const t = now(), k = G.k, gone = Math.min(2000, t - ranAt); ranAt = t;
  if (!twisted('rush') || view !== 'city' || busy || k.ev || k.cornered || k.result || frozen() || document.hidden) return;
  if ((ran += gone) < 30000) return;
  ran = 0; if (!spend(1)) return end('late');
  sfx.tick(false); save(); draw(); heed();
}, 500);

/** Too far to get there in time? Ask for a second tap. */
const risky = h => (h >= G.k.left ? 2 : G.k.left - h < 9 ? 1 : 0);
let sure = '';
function tryFly(id) {
  if (voting()) return fly(id);
  if (risky(hoursTo(here(), byId[id])) < 2 || sure === id) { sure = ''; return fly(id); }
  sure = id; sfx.alarm(); draw();
}

/** Just landed: the stamp, the welcome, and whether the thief came this way. */
function arrived() {
  if (twisted('relay') && voting() && G.k.flown.length > 1) note(G.lead === 'me' ? 'You lead in this city.' : `${nameOf(G.lead)} leads in this city.`);
  const p = here(), first = !G.stamps.includes(p.id);
  if (first) { G.stamps.push(p.id); save(); }
  later(sfx.thunk, calm ? 0 : 750);
  tell('arrive', { at: p.id });
  // Said after the welcome has cleared.
  if (atEnd()) later(() => warn('The trail ends here', 'The thief is at the airport. Go over your clues, then go to the gate and make the arrest.', 1), calm ? 0 : 2300);
  if (!onTrail()) later(() => warn('No sign of the thief here', 'This trail is cold. Fly back and read the clues again.', 1), calm ? 0 : 2300);
  else if (G.k.flown.length > 1) { later(sfx.giggle, calm ? 0 : 1900); later(() => heed(), calm ? 0 : 2500); }
}
/** How close we are to losing: 0 fine, 1 getting late, 2 last chance. */
const danger = () => { const k = G.k; if (!k || k.result || !['city', 'flight'].includes(view)) return 0; if (k.ev || k.cornered) return 2; const f = k.left / k.total; return f < .13 || k.left <= 8 ? 2 : f < .3 ? 1 : 0; };
/** Say so, once, each time it gets worse. */
function heed() {
  if (G.k.ev || G.k.cornered) return;
  const k = G.k, d = danger();
  if (d > (k.warned || 0)) d === 2 ? warn('Last chance!', `Only ${plural(k.left, 'hour')} left. The thief is about to vanish.`, 2) : warn('The trail is going cold', `${plural(k.left, 'hour')} left. Choose your next move with care.`, 1);
  k.warned = d; save();
}
let alert = null;
function warn(title, text, level) {
  if (!G.k || G.k.result || view !== 'city') return;
  alert = { n: Date.now(), title, text, level };
  sfx.alarm(); tell('warn', { title, text, level });
}
function arrest(id) {
  G.k.warrant = id; sfx.stamp(); modal = null; save(); draw();
}

function end(result) {
  clock = null; G.k.result = result; modal = null; talk = null; view = 'end';
  if (result === 'caught') { G.solved++; sfx.win(); } else sfx.lose();
  save(); draw();
}

/* ---------- screens ---------- */
const levels = () => `<fieldset aria-label="How hard?">${Object.entries(LEVELS).map(([id, l]) => `<label class="opt"><input type="radio" name="level" value="${id}" ${G.level === id ? 'checked' : ''}><span><b>${l.name}</b>${l.note}</span></label>`).join('')}</fieldset>`;

/** A big moment here, and on every phone when there is no big screen to look at. */
let show = null;
function tell(what, details = {}) { show = { ...details, n: Date.now(), what }; splash(what, details); share(); }

const SCREENS = {
  title: () => `<main class="title">
    <section class="hero">
      <div class="ups">${way ? '' : '<a class="games" href="../">‹ Games</a><button type="button" class="games" data-full="text" data-remote="off" aria-label="Full screen"></button>'}</div>
      <h1>GAMENAME</h1>
      <div class="where"><span>Last seen in</span>${flap(pick(PLACES).city, 'big')}</div>
      <p class="lede">Ten light-fingered birds are loose in the world. Follow the clues, work out who did it, and catch them before the trail goes cold.</p>
    </section>
    <div class="world" aria-hidden="true" style="--from:${-(Date.now() % 110000)}ms"><div class="spin">${PLANET}${BIRDS.map((b, i) => `<div class="on" style="--i:${i}">${bird(b)}</div>`).join('')}</div></div>
    <section class="setup">${way && way !== 'one' && !G.me || way === 'phones' ? '' : G.k && !G.k.result ? `<div class="resume"><p>You left a case open in ${esc(where(here()))}.</p>${btn('resume', 'Pick up the trail', 'go')}</div>` : ''}${{
      '': () => `<h2>How do you want to play?</h2>
        ${btn('one', '<b>Just this device</b><span>Play alone, or share one screen.</span>', 'way-card')}
        ${btn('own', '<b>Each on our own phone</b><span>You lead from this one. The others scan your code.</span>', 'way-card')}
        ${btn('phones', '<b>Big screen and phones</b><span>This is the projector. Everybody joins by phone.</span>', 'way-card')}
        <p class="hascode"><a href="../gameshow/">I have a code to join</a></p>`,
      one: () => `<h2>How hard?</h2>${levels()}`,
      own: () => (G.me ? `<h2>${G.lead === 'me' ? `${esc(G.me)}, you are the lead detective` : `${esc(nameOf(G.lead))} is the lead detective`}</h2>${showCode() ? `<p>The others scan this with their phone camera${party ? ', once for all the games' : ' and type their name'}.</p>
        <div class="join">${partyWait ? '<div class="qr wait" role="status" aria-label="Getting the code"></div>' : qr(joinUrl())}<p class="hand">${partyWait ? 'Getting the code…' : `Or open ${esc(joinUrl().replace(/^https?:\/\//, '').replace(/\/?\?.*/, ''))} and type <b>${party || G.room}</b>`}</p></div>
        ${linkButton()}` : ''}${wall(roll(), G.lead)}${codeButton()}${party && !mySelfie() ? btn('selfie', 'Take your selfie', 'wide') : ''}${team().length > 1 || !showCode() ? '' : '<p>Waiting for the others…</p>'}
        ${rolesCard()}${levels()}
        <div class="row">${btn('screen', 'Make this the big screen', 'quiet')}</div>` : `<h2>What is your name?</h2><form class="named" id="mine"><label>You lead to begin with. You can hand it over later.<input id="myname" maxlength="16" autocomplete="given-name" value="${esc(G.myName)}"></label></form>`),
      phones: () => teamPanel(false),
    }[way]()}
      <div class="row extras">${btn('places', `Countries (${pool().length})`, 'quiet')}</div>
    </section></main>`,
  brief: () => briefView({ at: G.k.route[0], loot: G.k.loot, left: G.k.left, twist: twist() && [twist().name, twist().tell], foot: '' }),

  city: () => {
    const k = G.k, name = caller(), last = atEnd();
    return cityView({ at: k.at, fact: k.fact, stop: [k.idx + 1, k.route.length], left: k.left, total: k.total, risk: danger(), ask: ASK, atEnd: last,
      hold: '', tools: '',
      trace: trace(), spots: k.spots.map(s => [s.name, s.gone ? 'gone' : s.asked, s.by]), said: saidTo(self()),
      hint: last ? 'They are at the airport. Check your clues, then go to the gate.' : !G.me && team().length ? 'Anybody can question them. Tap one on your phone.' : 'Tap someone to question them.',
      title: name ? `${esc(name)} leads` : last ? 'The end of the trail' : 'Your notebook', crew: crew(roll(), G.lead),
      buttons: '',
      extra: G.me && !k.cornered && team().length ? gadgetCards(holding('me')) : '', twist: twist()?.short, next: placeNotes(), about: birdNotes() });
  },

  flight: flightView,

  end: () => endView({ ...ending(), size: roll().length, crew: photo(roll(), G.lead, G.k.result === 'caught'), foot: '' }),
};
/* What was only whispered to one player, nobody else sees until that player leaves. id '' is a screen for everybody. */
const self = () => (G.me ? 'me' : ''), hears = (to, id) => !to || to === id || !team().includes(to);
/** The city as the departures board shows it. With the broken board, some letters are gone, always the same ones. */
const signOf = id => { const c = byId[id].city; let n = 0; return twisted('board') ? [...c].map((x, i) => (i && /\p{L}/u.test(x) && ++n % 2 === c.length % 2 ? '_' : x)).join('') : c; };
const placeNotes = (id = self()) => G.k.notes.filter(n => n.kind === 'place' && n.leg === G.k.idx && hears(n.to, id)).map(n => n.text), birdNotes = (id = self()) => G.k.notes.filter(n => n.kind === 'bird' && hears(n.to, id)).map(n => n.text);
const saidTo = id => talk && (hears(talk.to, id) ? { place: talk.spot.name, open: talk.open, lines: talk.lines, bye: talk.bye } : { place: talk.spot.name, open: 'Psst…', lines: [`Come closer, ${nameOf(talk.to)}. This is only for you.`], bye: '' });
const trace = () => (G.k.flown.length < 2 ? '' : onTrail() ? 'shadow' : 'cold');
const ending = () => { const k = G.k; return { result: k.result, birds: crooks().map(b => b.id), loot: k.loot, left: k.left, behind: k.route.length - 1 - k.idx, route: k.route, legs: k.legs }; };

const MODALS = {
  event: eventView, lounge: loungeView,
  board: () => {
    const k = G.k, v = { names: twisted('board') && Object.fromEntries(k.board.map(id => [id, signOf(id)])), at: k.at, board: k.board, crossed: k.crossed, flown: k.flown, next: placeNotes(), sure, risk: risky };
    if (!voting()) return boardView(v);
    const t = ways();
    return boardView({ ...v, title: 'Where to?', votes: faces(t.by), mine: k.ways?.me, say: verdict(t, { none: 'Everybody votes. Most votes wins.', place: signOf, then: 'takes everybody there' }), go: G.me && !pointer() && t.pick ? byId[t.pick] : null });
  },
  lineup: () => {
    const k = G.k, about = birdNotes(), all = voting(), seen = all ? faces(count(k.wants).by) : {}, on = b => k.warrant === b.id, mine = b => k.wants?.me === b.id;
    const fits = b => TRAITS.every((t, i) => picks[i] == null || b.t[i] === picks[i]);
    return `<div class="lineup ${team().length && !G.me ? 'remote' : ''}"><h2>The Flyaways</h2>
      <p>Tap what the witnesses noticed, then ${all ? 'vote. The name with the most votes goes on the warrant, and comes' : 'put a name on the warrant. It comes'} with you to the gate.</p>
      ${about.length ? `<ul class="recap">${about.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <div class="traits">${TRAITS.map((t, i) => `<div role="group" aria-label="${esc(t.label)}"><b>${esc(t.label)}</b>${t.values.map((v, j) => btn('trait', v, 'chip', `data-t="${i}" data-v="${j}" aria-pressed="${picks[i] === j}"`)).join('')}</div>`).join('')}</div>
      <div class="cards">${BIRDS.map(b => `<article class="${fits(b) ? '' : 'out'}" style="--bg:${b.bg}"><div class="mug">${bird(b)}${seen[b.id] || ''}</div><h3>${esc(b.name)}</h3><p>${all && on(b) ? '<b>On the warrant.</b> ' : ''}${b.kind}. Wears ${TRAITS[0].values[b.t[0]]}, carries ${TRAITS[1].values[b.t[1]]}. Always eating ${TRAITS[2].values[b.t[2]]}, can't stop ${TRAITS[3].values[b.t[3]]}.</p>${all ? btn('want', mine(b) ? 'Your vote' : 'Vote', mine(b) ? 'go' : '', `data-id="${b.id}" aria-pressed="${mine(b)}" aria-label="Vote for ${esc(b.name)}"`) : btn('arrest', on(b) ? 'On the warrant' : 'Write warrant', on(b) ? 'go' : '', `data-id="${b.id}" aria-label="Write warrant for ${esc(b.name)}"`)}</article>`).join('')}</div></div>`;
  },
  places: () => {
    const groups = {};
    for (const p of ALL) (groups[continent(p)] ||= []).push(p);
    return `<div class="places"><h2>Where can they run?</h2><p>${plural(pool().length, 'country').replace('countrys', 'countries')} on. Tap to take one out or put it back.</p>
      ${Object.entries(groups).sort().map(([g, ps]) => `<section><h3>${g}</h3><div class="row">${btn('all', 'All on', 'quiet', `data-g="${g}"`)}${btn('none', 'All off', 'quiet', `data-g="${g}"`)}</div><div class="chips">${ps.map(p => btn('toggle', `${flag(p.id)} ${esc(p.country)}`, 'chip', `data-id="${p.id}" aria-pressed="${!G.off.includes(p.id)}"`)).join('')}</div></section>`).join('')}</div>`;
  },
  team: () => `<div class="team">${teamPanel(true)}</div>`,
  going: () => `<div class="going"><h2>Who takes over?</h2><p>The game moves to their phone, just as it is. Everybody keeps playing, and you can go.</p>
    ${team().filter(id => id !== 'me').map(id => btn('handto', `${pal(playerOf(id), nameOf(id))}<b>${esc(nameOf(id))}</b><span>${id === G.lead ? 'Leads already' : gadgetsOf(id).length && view !== 'title' ? gadgetsOf(id).map(g => GADGETS[g]).join(', ') : 'Detective'}</span>`, 'way-card', `data-id="${id}"`)).join('')}
    <div class="row">${btn('close', 'Stay')}${btn('endall', 'End the game for everyone', 'quiet')}</div></div>`,
};
const continent = p => /Asia/.test(p.region) ? 'Asia' : /Europe/.test(p.region) ? 'Europe' : /Africa/.test(p.region) ? 'Africa' : /America|Caribbean/.test(p.region) ? 'Americas' : 'Oceania';

/* ---------- phones ---------- */
// When the lead plays on this very screen, they are 'me'; everyone else is a phone in the room.
const team = () => (G.room ? [...(G.me ? ['me'] : []), ...G.order.filter(id => folk[id])] : []);
const nameOf = id => (id === 'me' ? G.me : folk[id]?.name || ''), playerOf = id => (id === 'me' ? MYSELF : folk[id]?.player || '');
const roll = () => team().map(id => [id, nameOf(id), playerOf(id)]);      // everybody, the way the faces and the phones want them
// Phones say 'here' every so often and 'away' when they lock. A phone that never said either (an older page) counts as here.
const lastHere = {}, AWAY = 50e3, awake = id => id === 'me' || !(id in lastHere) || Date.now() - lastHere[id] < AWAY;
const hands = () => { const t = team(), up = t.filter(awake); return up.length ? up : t.length ? t : ['all']; };
/** Somebody left or locked their phone in the middle of an emergency: the others get their pieces. */
function passOn(id) {
  const ev = G.k?.ev, rest = ev?.hands.filter(x => x !== id && awake(x)) || [];
  if (!ev?.hands.includes(id) || !rest.length) return;
  rehome(ev, id, pick(rest)); if (modal === 'event') drawEvent();
  save(); share();
}
/* One code for every game: when others join by phone, Flight shares its room with Carat and Chorus, and the phones follow. If that room
   cannot be reached, or takes too long, Flight uses its own code. */
let party = '', partyWait = false, partyAsked = false;
// The code to scan is up when nobody is registered yet, and otherwise only when somebody asks for it (Let somebody in). coming = their phones are on the way here from the last game.
let codeUp = true, coming = 0;
const showCode = () => codeUp || (!team().length && !coming);
const codeButton = () => (partyWait || (codeUp && team().length < 2 && !!G.me) || (!team().length && !coming) ? '' : btn('code', codeUp ? 'Put the code away' : 'Let somebody in', 'wide'));
async function knowThem() {
  const n = await Promise.resolve(window.PARTY.folk?.()).catch(() => 0); if (!n) return;
  codeUp = false; clearTimeout(coming); coming = setTimeout(() => { coming = 0; if (view === 'title' && !team().length) draw(); }, 12000);      // nobody's phone is on, so the code comes up after all
}
const shared = () => !!party;
async function joinParty() {
  if (party) { knowThem().then(draw); return callParty(); }
  if (partyAsked || new URLSearchParams(location.search).has('db')) return;
  partyAsked = partyWait = true; window.PARTY_SCREEN = true;
  const file = f => new Promise((yes, no) => { const s = document.createElement('script'); s.src = new URL(`../gameshow/${f}?x=${Date.now()}`, location.href).href; s.onload = yes; s.onerror = () => no(new Error(`${f} did not load`)); document.head.append(s); });
  try {
    const code = await Promise.race([(async () => { await file('config.js'); await file('js/party.js'); return window.PARTY.open(() => { party = called = ''; gallery(''); draw(); }); })(), new Promise((_, no) => { setTimeout(() => no(new Error('It took too long')), 8000); })]);
    party = code; gallery(code); await knowThem();
    if (G.me) bring(code, true).catch(() => {});
    if (G.room) await callParty();
  } catch (e) { party = ''; console.warn('Flight uses its own code this time', e); }
  partyWait = false; draw(); share();
}
let called = '';      // the shared code, once it points at this room
const callParty = () => window.PARTY.call(G.room, !!G.me).then(() => { called = party; }).catch(e => console.warn('The phones were not called over', e));
const partyDone = () => (party ? Promise.race([window.PARTY.done().catch(() => {}), new Promise(yes => { setTimeout(yes, 1500); })]) : Promise.resolve());
let unlisten = null, met = false, sent = '', lastPush = 0, pushTimer = 0;

function openRoom() {
  if (unlisten) return;
  stayAwake(); joinParty();
  // Every phone that has run this room gets a number, one higher than the phone before it. The highest number runs the game.
  G.ep ||= 1; G.hid ||= Math.random().toString(36).slice(2, 10); save();
  if (G.was) { del(G.room, G.was).catch(() => {}); }
  met = false;                         // say nothing to the phones until we know who is in the room
  unlisten = listen(G.room, '', room => {
    const runs = running(room?.h), first = !met;
    if (runs && (runs.ep > G.ep || (runs.ep === G.ep && runs.hid < G.hid))) return yieldTo(runs);
    if (runs && runs.hid !== G.hid) sent = '';
    met = true;
    if (G.was && room) { if (room[G.was]) delete room[G.was]; else { G.was = ''; save(); } }
    if (!room?.h) sent = '';           // the room was cleared while we were away, so say everything again
    const before = team().join() + Object.values(folk).map(f => f.name + f.player).join();
    folk = {};
    for (const [id, p] of Object.entries(room || {})) if (id !== 'h' && p && typeof p.name === 'string' && p.name.trim()) folk[id] = { name: p.name.trim().slice(0, 16), n: +p.n || 0, cmd: p.cmd, player: playerIn(p.cmd) };
    G.order = [...G.order.filter(id => folk[id]), ...Object.keys(folk).filter(id => !G.order.includes(id)).sort()];
    // Whoever comes after the last free spot waits, and is let in when somebody leaves.
    const late = G.order.splice(MOST - (G.me ? 1 : 0)); full = late.length > 0; for (const id of late) delete folk[id];
    // Two people with the same name: the second one gets a number.
    const taken = new Set(G.me ? [G.me.toLowerCase()] : []);
    for (const id of G.order) { const plain = folk[id].name; for (let n = 2; taken.has(folk[id].name.toLowerCase()); n++) folk[id].name = `${plain} ${n}`; taken.add(folk[id].name.toLowerCase()); }
    const ev = G.k?.ev;
    if (ev) for (const id of ev.hands.filter(x => !team().includes(x))) { rehome(ev, id, team()[0] || 'all'); if (modal === 'event') drawEvent(); }
    if (!folk[G.lead] && !(G.me && G.lead === 'me')) G.lead = G.me ? 'me' : G.order[0] || '';
    if (first && G.order.length) codeUp = false;      // a reloaded page, or a game that's picked up again: they're all here
    const todo = [];
    for (const id of G.order) {
      // A phone we have not met may carry an old tap. Only act on taps made after it joined.
      if (G.last[id] == null) G.last[id] = folk[id].n;
      else if (folk[id].n > G.last[id]) {
        const had = G.last[id]; G.last[id] = folk[id].n;
        try { for (const [n, act, d] of JSON.parse(folk[id].cmd)) if (n > had) todo.push([id, { act, d }]); } catch (e) { console.error('Phone tap ignored', e); }
      }
    }
    save();
    const now = team().join() + Object.values(folk).map(f => f.name + f.player).join();
    if (now !== before && view !== 'flight') { if (now.length > before.length) sfx.coo(); draw(); }
    for (const [id, cmd] of todo) try { obey(id, cmd); } catch (e) { console.error('Phone tap ignored', e); }
    share();
  }, ok => { if (ok !== online) { online = ok; document.body.classList.toggle('offline', !ok); if (ok) { sent = ''; share(); } } });
}
/** Which phone says it is running this room. */
function running(h) { try { const r = JSON.parse(h); return { ep: r.ep || 0, hid: r.hid || '', lead: r.folk?.find(f => f[0] === 'me')?.[1] || '' }; } catch { return null; } }

/* The lead can leave without ending the game: the whole case moves to somebody else's phone. */
let moving = '', movingTimer = 0;
function handTo(id) {
  if (!folk[id]) return;
  moving = id; modal = null; draw(); note(`Passing the game to ${nameOf(id)}…`);
  clearTimeout(movingTimer);
  movingTimer = setTimeout(() => { const who = nameOf(moving); moving = ''; share(); note(`${who || 'That phone'} did not answer. The game is still here, so pick someone else.`); }, 12000);
}
/** Another phone runs the game now. Whoever chose to leave is free to go; anybody else comes back as a detective. */
async function yieldTo(now) {
  const room = G.room, name = G.me, left = !!moving;
  clearTimeout(movingTimer); moving = ''; clock = null; unlater(strikeTimer); strikeTimer = 0;
  unlisten?.(); unlisten = null; clearTimeout(pushTimer); pushTimer = 0;
  forget(); G.k = null; follow(G.ps = G.held = null); way = ''; view = 'title'; modal = null; talk = null; save();
  if (left || !name) { draw(); return note(`${now.lead || 'Somebody else'} has the game now. You can close this page.`); }
  const id = 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''), n = Date.now();
  try { localStorage.setItem('last-seen-in-phone', JSON.stringify({ id, name, code: room, in: true, n })); } catch { /* private window: they can join again by hand */ }
  await put(room, id, { name, n }).catch(() => {});
  const u = new URL('phone.html', location.href); u.search = location.search; u.searchParams.set('r', room); location.href = pinned(u.href);
}
/** On our own phones, whoever opens the game leads, and plays along. Carat and Chorus know them by the same name. */
function leadAs(name) { G.me = G.myName = name; G.lead = 'me'; G.room ||= newCode(); try { localStorage.setItem('gameshow-name', name); sessionStorage.setItem('party-back', name); } catch { /* they type it again */ } save(); openRoom(); }
/** What the next phone needs to carry on. An emergency does not travel. */
const keepsake = () => ({ level: G.level, off: G.off, roles: G.roles, view: view === 'flight' ? 'city' : view, k: G.k && { ...G.k, notes: G.k.notes.map(({ to, ...n }) => n), ev: null, votes: {}, ways: {}, wants: {} } });
function forget() { G.me = ''; G.room = ''; G.order = []; G.lead = ''; G.last = {}; G.ep = 0; G.hid = ''; G.was = ''; folk = {}; sent = ''; document.body.classList.remove('offline'); save(); }
setInterval(() => { if (G.me && unlisten) share(); }, 5000);      // the other phones notice when this one goes quiet

function closeRoom() {
  unlisten?.(); unlisten = null;
  // The rules only allow clearing a room one entry at a time. Phones that go back to the shared room say goodbye first, or they would leave a trace.
  const room = G.room, all = ['h', ...G.order], clear = () => wipe(room, all).catch(e => console.warn('The room will be cleared later', e));
  if (room) shared() ? partyDone().then(() => setTimeout(clear, 2000)) : clear();
  forget();
}
function kick(id) { del(G.room, id).catch(() => note('Could not remove them. Check the Wi-Fi.')); }

const joinUrl = () => { if (shared()) return new URL(`../gameshow/?c=${party}`, location.href).href; const u = new URL('phone.html', location.href); if (new URLSearchParams(location.search).get('db')) u.search = location.search; u.searchParams.set('r', G.room); u.hash = ''; return u.href; };
const linkButton = () => (partyWait ? '' : btn('sendlink', 'Send the link', 'wide')); // for whoever can't scan: Messenger, Viber, text, AirDrop and the rest
function qr(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code to join" shape-rendering="crispEdges"><path d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z" fill="#fff"/><path d="${d}" fill="#0F2A32"/></svg>`;
}
const GADGETS = { nav: 'Navigator', inf: 'Informant', pro: 'Profiler', time: 'Timekeeper' };
/** Who holds what. Up to four people split the gadgets, more than four share them, and it all moves on at every stop. */
function gadgetsOf(id) {
  const t = team(), i = t.indexOf(id), all = Object.keys(GADGETS), turn = G.k?.stops || 0;
  if (i < 0) return [];
  // Roles somebody was given stay put. The rest go round whoever has none, or round everybody when they all do.
  const kept = all.filter(g => t.includes(G.roles[g])), mine = kept.filter(g => G.roles[g] === id), idle = t.filter(x => !kept.some(g => G.roles[g] === x));
  const loose = all.filter(g => !kept.includes(g)), hands = idle.length ? idle : t, at = hands.indexOf(id), free = loose.length ? loose : all;
  if (at < 0 || (!loose.length && !idle.length)) return mine;
  return [...mine, ...(hands.length <= free.length ? free.filter((_, g) => (g + turn) % hands.length === at) : [free[(at + turn) % free.length]])];
}
const jobs = () => (G.k ? Object.fromEntries(team().map(id => [id, gadgetsOf(id).map(g => GADGETS[g]).join(', ')])) : {});
const rolesCard = () => (team().length > 1 ? `<details class="card" ${rolesOpen ?? way !== 'own' ? 'open' : ''}><summary>Who does what?</summary>${rolePicker(roll(), G.lead, G.roles)}</details>` : '');
let rolesOpen = null;
function teamPanel(all) {
  const t = team(), code = all ? showCode() : showCode() && !partyWait;
  return `<h2>${all ? 'The detectives' : code ? 'Scan to join' : partyWait ? 'One moment…' : 'Who’s in'}</h2>${code ? `<div class="join">${partyWait ? '<div class="qr wait" role="status" aria-label="Getting the code"></div>' : qr(joinUrl())}<ol><li>Point your phone camera at the code.</li><li>Type your name${shared() ? ' and take a selfie' : ''}.</li><li>${all ? 'You are in.' : 'The first to join leads, until you pick someone else.'}</li></ol></div>
    <p class="hand">${partyWait ? 'Getting the code…' : `No camera? Open ${esc(joinUrl().replace(/^https?:\/\//, '').replace(/\/?\?.*/, ''))} and type <b>${shared() ? party : G.room}</b>`}</p>${linkButton()}` : ''}
    ${!all ? wall(roll(), G.lead, partyWait ? '' : code ? 'Waiting for the first player…' : 'Everybody’s on their way…') + codeButton() : t.length ? codeButton() + teamList(roll(), G.lead, jobs(), id => (id === 'me' ? '' : btn('kick', 'Remove', 'quiet', `data-id="${id}"`))) : '<p>Waiting for the first player…</p>'}
    ${all ? rolesCard() : t.length ? `<p class="ready"><b>${esc(nameOf(G.lead))}</b>, pick who does what on your phone, then start the game when everyone is in.</p>` : ''}
    <div class="row">${G.me && t.length > 1 ? btn('going', 'I have to leave') : (all ? btn('nophones', 'Carry on without phones') : '')}${G.me && !G.k?.ev && !G.k?.cornered ? btn('screen', 'Make this the big screen', 'quiet') : ''}</div>`;
}

/* The gadgets themselves. Answers stay here on the projector's computer; a phone only gets what its owner may see. */
const onTrail = () => G.k.at === G.k.route[G.k.idx], atEnd = () => onTrail() && G.k.idx === G.k.route.length - 1;
function makeQuiz() {
  const known = ALL.filter(famous), pickFrom = G.level === 'hard' ? ALL : known, right = pick(pickFrom), others = shuffle(pickFrom.filter(p => p.id !== right.id));
  const same = [...others.filter(p => p.region === right.region), ...others].slice(0, 3), mix = shuffle([right, ...new Set(same)]);
  const cap = p => WORLD.find(w => w[0] === p.id)[2];
  const kind = right.city === right.country || cap(right) === right.country ? 0 : Math.floor(Math.random() * 3);
  return { ok: mix.indexOf(right), said: null, by: '',
    q: ['Whose flag is this?', `${cap(right)} is the capital of which country?`, `What is the capital of ${right.country}?`][kind], flag: kind ? '' : flag(right.id),
    a: mix.map(p => (kind === 2 ? cap(p) : p.country)) };
}
const BONUS = 4;
function gadget(id, what, d) {
  const k = G.k, g = k.gad;
  if (!gadgetsOf(id).includes(what) || view !== 'city' || k.cornered || k.ev) return;
  if (what === 'nav' && !g.nav && !atEnd()) {
    const good = [k.route[k.idx], k.route[k.idx + 1]], bad = pick(k.board.filter(x => !good.includes(x)));
    if (!bad) return;
    k.crossed.push(bad); k.ways = Object.fromEntries(Object.entries(k.ways || {}).filter(v => v[1] !== bad)); g.nav = `You crossed out ${where(byId[bad])}. The thief is not there.`;
    note(`${nameOf(id)} crossed ${byId[bad].city} off the board.`); sfx.stamp();
  }
  if (what === 'inf' && !g.inf) {
    if (!onTrail()) g.inf = 'Coo. No thief ever came through here. Turn around.';
    else if (atEnd()) g.inf = tipAboutBird();
    else {
      const c = cluesFor(byId[k.route[k.idx + 1]]), told = k.spots.map(s => s.clue);
      g.inf = clueOf(c, 'easy', told) || tipAboutBird();
      remember(g.inf);
    }
    note(`${nameOf(id)} is listening to a pigeon.`); sfx.coo();
  }
  if (what === 'time') {
    if (!g.quiz) g.quiz = makeQuiz();
    else if (g.quiz.said == null && g.quiz.a[d.a] != null) {
      g.quiz.said = +d.a; g.quiz.by = nameOf(id);
      if (g.quiz.said === g.quiz.ok) { k.left = Math.min(k.total, k.left + BONUS); note(`${nameOf(id)} won back ${BONUS} hours!`); sfx.win(); } else { note(`${nameOf(id)} got the time question wrong.`); sfx.lose(); }
    }
  }
  save(); draw();
}
/** What nobody has told the team yet, in the order the trail gives it away. */
const missing = () => { const k = G.k, heard = k.notes.map(n => n.text); return k.traits.flatMap(t => crooks().map(b => sayings(b, t))).filter(xs => !xs.some(x => heard.includes(x))).map(pick); };
function tipAboutBird() {
  if (G.k.mate) return missing()[0] || pick(sayings(pick(crooks()), pick([0, 1, 2, 3])));
  const heard = G.k.notes.filter(n => n.kind === 'bird').map(n => n.text), t = thief();
  const left = TRAITS.map((x, i) => x.say[t.t[i]]).filter(say => !say.some(s => heard.includes(s)));
  return pick(left.length ? pick(left) : pick(TRAITS.map((x, i) => x.say[t.t[i]])));
}

/** A tap that came in from a phone. Everyone questions witnesses, votes and uses their own gadgets; the lead does the rest. */
function obey(id, { act, d = {} }) {
  if (act === 'away') { lastHere[id] = 0; return frozen() ? undefined : passOn(id); }      // a break is when phones lock, so nobody loses their piece yet
  if (act === 'here' || id in lastHere) lastHere[id] = Date.now();
  if (act === 'here') return;
  if (act === 'hold' || act === 'goon') return id === G.lead ? ACT[act]() : undefined;
  if (frozen()) return;
  if (act === 'ev') return d.n === G.k?.ev?.n && hit(id, +d.x);
  if (act === 'vote') return vote(id, d.id);
  if (act === 'way') return voteWay(id, d.id);
  if (act === 'want') return voteWho(id, d.id);
  if (act === 'ask') return G.k?.spots?.[d.i] && free(id) && question(+d.i, id);
  if (GADGETS[act]) return G.k && gadget(id, act, d);
  if (act === 'takelead') return setRole('lead', id);
  if (id !== G.lead || busy) return;
  const inCity = view === 'city' && G.k && !G.k.cornered && !G.k.ev;
  if (act === 'start' && (view === 'title' || view === 'end')) {
    if (LEVELS[d.level]) { G.level = d.level; const r = $(`input[name=level][value=${d.level}]`); if (r) r.checked = true; }
    modal = null; return ACT.start();
  }
  if (act === 'resume' && view === 'title' && G.k && !G.k.result) return ACT.resume();
  if (act === 'go' && view === 'brief') return ACT.go();
  if (act === 'home' && view !== 'flight') return ACT.quit();
  if (act === 'role') return setRole(d.t, d.id);
  if (act === 'sound') return ACT.sound();
  if (act === 'trait' && modal === 'lineup' && TRAITS[d.t]?.values[d.v]) return ACT.trait(d);
  if (act === 'grab') return grab(+d.id);
  if (act === 'gate' && inCity && atEnd()) return lastCall();
  if (!inCity) return;
  if (act === 'board' || act === 'lineup' || act === 'close') { aside = false; return ACT[act]({}, true); }
  if (act === 'fly' && G.k.board.includes(d.id)) return fly(d.id);
}

/** Give someone the lead or a role. An empty id lets the role go round again. */
function setRole(what, id) {
  if (id && !team().includes(id)) return;
  if (what === 'lead') { if (!id || id === G.lead) return; G.lead = id; } else if (GADGETS[what]) G.roles = { ...G.roles, [what]: id }; else return;
  save(); draw(); if (id) note(`${nameOf(id)} is now the ${what === 'lead' ? 'lead detective' : GADGETS[what]}.`);
}

/** One player's gadgets, with only what that player may see. */
function holding(id) {
  const k = G.k, mine = gadgetsOf(id), o = {}, q = k.gad.quiz;
  if (mine.includes('nav')) o.nav = atEnd() ? 'No more flights. The thief is in this city.' : k.gad.nav;
  if (mine.includes('inf')) o.inf = k.gad.inf;
  if (mine.includes('pro')) o.pro = [k.thief, k.idx];
  if (mine.includes('time')) o.time = q ? { q: q.q, flag: q.flag, a: q.a, said: q.said, by: q.by, ok: q.said == null ? null : q.ok } : 0;
  return o;
}

/** What the phones need to draw themselves, sent whenever it changes. */
function snapshot() {
  const s = forPhones();
  Object.assign(s, { v: VERSION, ep: G.ep, hid: G.hid, party: called });      // whoever runs the case also says which shared code to follow, so a hand-over takes the phones along
  if (G.me) { Object.assign(s, { beat: Math.floor(Date.now() / 15000), move: moving, keep: keepsake() }); if (JSON.stringify(JSON.stringify(s)).length > 29000) delete s.keep; }
  return s;
}
function forPhones() {
  const k = G.k, t = team(), s = { view, modal: aside && ['board', 'lineup'].includes(modal) ? null : modal, lead: G.lead, own: !!G.me, ps: pauseNow(), roles: G.roles, level: G.level, muted: isMuted(), folk: roll(), jobs: k && view !== 'title' ? jobs() : undefined, full: full || undefined, open: !!(k && !k.result), who: {} };
  if (!k || view === 'title') return s;
  const p = here();
  const th = look(p);
  Object.assign(s, { look: [th.a, th.b, th.hi], risk: danger(), stop: [k.idx + 1, k.route.length], alert, said: view === 'city' ? saidTo('') : null, city: p.city, country: p.city === p.country ? '' : p.country, flag: flag(p.id), left: k.left, pct: Math.round(k.left / k.total * 100), cornered: !!k.cornered, atEnd: atEnd(), loot: k.loot, twist: twist() && [twist().name, twist().tell, twist().short], names: k.result ? both(crooks()) : '',
    spots: k.spots.map(x => [x.name, x.gone ? 'gone' : x.asked, x.by]), warrant: k.warrant, picks, result: k.result, thief: k.result ? k.thief : '',
    torn: twisted('board') || undefined, gates: k.board.map(id => [id, signOf(id), twisted('board') || byId[id].city === byId[id].country ? '' : byId[id].country, hoursTo(p, byId[id]), k.crossed.includes(id), RISK[risky(hoursTo(p, byId[id]))]]),
    next: placeNotes(''), about: birdNotes('') });
  if (twisted('whisper')) s.ears = Object.fromEntries(t.filter(id => id !== 'me' && (k.notes.some(n => n.to === id) || talk?.to === id)).map(id => [id, { next: placeNotes(id), about: birdNotes(id), said: view === 'city' ? saidTo(id) : null }]));
  // Without a big screen, the phones show it all themselves.
  if (G.me) Object.assign(s, { at: k.at, fact: k.fact, total: k.total, flown: k.flown, trace: trace(), show }, view === 'flight' && hop ? { hop } : null, view === 'end' ? { end: ending() } : null);
  if (clock && (k.ev || k.cornered)) s.clock = { n: clock.n, t: clock.t, wait: k.ev ? INTRO : CALL, cut: (k.ev || k.lounge).cut || 0 };
  s.called = !!k.called; s.asker = k.asker || ''; s.ways = ways(); s.wants = count(k.wants).by;
  if (k.ev) s.ev = { n: k.ev.n, type: k.ev.type, who: Object.fromEntries(t.filter(id => id !== 'me').map(id => [id, pieceOf(k.ev, id)])) };
  // who and n are only for a phone still on the page from before the line-up: without them it would stop
  if (k.cornered) Object.assign(s, { votes: flags(), poll: pointed(), lounge: { line: lineOf(k.lounge), pair: !!k.mate, who: {}, n: 0 } });
  if (view === 'city' && !k.ev) for (const id of t) if (id !== 'me') s.who[id] = holding(id);
  return s;
}
function share() {
  if (!unlisten || !met || pushTimer) return;
  pushTimer = setTimeout(() => {
    pushTimer = 0;
    if (!unlisten || !met) return;
    const s = JSON.stringify(snapshot());
    if (s === sent) return;
    sent = s; lastPush = Date.now();
    put(G.room, 'h', s).catch(() => { sent = ''; setTimeout(share, 2000); });
  }, Math.max(30, 120 - (Date.now() - lastPush)));
}

/* ---------- drawing and input ---------- */
const fit = () => fitIn(modal);
addEventListener('resize', fit); document.fonts?.ready.then(fit);
let shown = '', wayWas = '', lastSaid = '', loungeWas = '';
const locked = () => modal === 'event' || modal === 'lounge';      // no way out but through
const COLORS = ['--a', '--b', '--pat'];      // the country's own, for what's in the street and the cloth. Buttons and bars are always Flight's blue
function draw(data) {
  const app = $('#app'), dlg = $('#modal');
  const key = view + (G.k ? G.k.at + G.k.flown.length : ''), html = SCREENS[view](data || {});
  if (shown && (key !== shown || (view === 'title' && way !== wayWas))) { const old = fadeFrom(app, { ms: 360, up: scrollY, keep: COLORS }); if (old) old.dataset.view = document.body.dataset.view; }
  wayWas = way; app.classList.remove('in', 'fresh');
  if (view === 'city' && key === shown && $('.city')) {   // same city: swap the parts that change, and let the street keep moving
    const t = document.createElement('template'); t.innerHTML = html; if (talk && G.k.at + talk.spot.name !== lastSaid) fadeFrom($('.live'), { ms: 220 });
    for (const s of ['.bar', '.live', '.desk']) $(s).replaceWith(t.content.querySelector(s));
  } else app.innerHTML = html;
  const theme = G.k && ['brief', 'city', 'flight'].includes(view) ? look(here()) : null, st = document.body.style;
  for (const [n, v] of [['--a', theme?.a], ['--b', theme?.b], ['--pat', theme && pattern(theme)]]) v ? st.setProperty(n, v) : st.removeProperty(n);
  document.body.dataset.risk = danger();
  setMood(theme ? theme.key : 'home', theme ? G.k.at : 'home', danger());
  const said = talk ? G.k.at + talk.spot.name : '';
  if (said && said !== lastSaid) { void app.offsetWidth; app.classList.add('fresh'); const c = castOf(talk.spot.name); const told = speech(saidTo(self()), c); sfx.babble(c.voice, told.words); app.classList.remove('hush'); unlater(draw.t); draw.t = later(() => app.classList.add('hush'), told.ms + 200); }
  lastSaid = said;
  document.body.dataset.view = view;
  if (key !== shown) { shown = key; sfx.arrive(); scrollTo(0, 0); void app.offsetWidth; app.classList.add('in'); }
  document.documentElement.classList.toggle('holds', canHold());
  if (view === 'flight') animatePlane(data);
  share(); drawDock(); if (modal) ccShut();
  if (modal) {
    const y = dlg.open ? $('#sheet').scrollTop : 0;
    dlg.className = modal;
    const inside = MODALS[modal]();
    // The lounge stays as it is while people point, so nothing flickers.
    if (modal !== 'lounge' || inside !== loungeWas || !dlg.querySelector('.lastcall')) dlg.innerHTML = `<div id="sheet">${inside}</div>${locked() ? '' : btn('close', 'Close', 'x')}`;
    loungeWas = modal === 'lounge' ? inside : '';
    if (modal === 'lounge') { dress(dlg, sel, flags(), nameOf('me'), voting() && loungeVote()); }
    if (!dlg.open) dlg.showModal();
    $('#sheet').scrollTop = y;
  } else if (dlg.open) dlg.close();
  fit(); if (G.k) countHours(G.k.left); tickTock();
}

/* ---------- the menu bar and the command center (command.js) ---------- */
// The same bar as in the other games, on every page: ‹ Back where there is a page to go back to, Games, the command center, and what comes next in white. Only the landing page has its ‹ Games at the top, next to the question.
let leaving = 0, cc = '', ccSure = '', ccT = 0;
const onCase = () => !!G.k && !G.k.result && view !== 'title';
function dockNow() {
  const lead = !pointer(), k = G.k;
  if (view === 'title') return { back: { one: 'back', own: G.me ? 'nophones' : 'back', phones: 'nophones' }[way], next: way === 'one' || (way === 'own' && G.me && lead) || (way === 'phones' && team().length) ? ['start', 'Start'] : way === 'own' && !G.me ? ['named', 'Next'] : null };
  if (view === 'brief') return { back: lead ? 'quit' : '', next: lead ? ['go', 'Start<i> asking around</i>'] : null };
  if (view === 'end') return { back: 'home', next: lead ? ['start', 'New case'] : null };
  const warrant = k.warrant && esc(BIRDS.find(b => b.id === k.warrant).name), votes = voting() ? Object.values(ways().by).flat().length : 0;
  return { hold: canHold(), ...(view !== 'city' || k.cornered ? {} : { lineup: warrant ? `Warrant<i>: ${warrant}</i>` : 'Line-up', next: atEnd() ? (lead ? ['gate', '<i>Go to the </i><u>g</u>ate'] : null) : ['board', lead ? flyLabel(votes).replace(' somewhere', '<i> somewhere</i>') : 'Departures'] }) };
}
let dockWas = '', ccWas = '';
function drawDock() {
  const d = $('.dock'), v = dockNow(), h = dockView({ ...v, leaving: leaving > Date.now() });
  d.hidden = view === 'title' && !way; if (h !== dockWas) { const at = document.activeElement?.closest?.('.dock') && document.activeElement.id; d.innerHTML = dockWas = h; if (at) $('#' + at)?.focus({ preventScroll: true }); }
  if (cc) drawCC(v);
}
function drawCC(v = dockNow()) {
  const k = G.k, open = onCase(), e = $('#cc');
  const h = commandView({ name: 'GAMENAME', code: shared() ? party || '' : G.room || '', shelf: cc === 'shelf', open, pips: open ? [k.idx, k.route.length] : null,
    now: view === 'title' ? (way === 'phones' ? (team().length ? `${team().length} in` : 'Waiting for players') : 'Picking how hard') : view === 'brief' ? 'The case' : view === 'end' ? 'The case is closed' : view === 'flight' ? 'In the air' : esc(where(here())), next: view === 'end' ? 'Another case' : open ? (view === 'brief' ? 'Question the witnesses' : atEnd() ? 'The gate' : 'The next city') : '',
    go: v.next && v.next[0] !== 'named' ? v.next : null, hold: canHold(), team: !!team().length || !!G.room, again: !pointer() && (view !== 'title' || way === 'one'), sure: ccSure, sound: isMuted() ? 'Turn sound on' : 'Turn sound off', ways: canPair });
  if (h === ccWas && !e.hidden) return; const y = $('.dk-body')?.scrollTop || 0; e.innerHTML = ccWas = h; e.hidden = false; $('.dk-body').scrollTop = y;
}
function ccShut() { if (!cc) return; cc = ''; ccSure = ''; $('#cc').hidden = true; $('#cc').innerHTML = ccWas = ''; $('#desk0')?.focus({ preventScroll: true }); }
/** What can't be undone with a tap takes two. Gives back whether this was the second. */
function sureOf(act) { if (ccSure === act) { ccSure = ''; clearTimeout(ccT); return true; } ccSure = act; clearTimeout(ccT); ccT = setTimeout(() => { ccSure = ''; if (cc) drawCC(); }, 4000); drawCC(); return false; }
/** To another page of the site. The case stays as it is, and the phones wait or come along. */
let gone = false;
function goAway(href) { if (gone) return; gone = true; const said = shared() ? (G.left = true, save(), partyDone()) : 0; homeward('trail', 'linear-gradient(#0F62B4,#2D8FDD 52%,#8FD4F7)', () => Promise.resolve(said).then(() => { location.href = href; })); }
// These work at any moment, also in the air: they are about the evening, not about the case.
const DOCKED = {
  togames() { if (onCase() && leaving < Date.now()) { leaving = Date.now() + 4000; drawDock(); return setTimeout(drawDock, 4050); } goAway('../'); },
  gohome() { goAway('../'); },
  cc() { if (cc) return ccShut(); cc = 'open'; drawCC(); $('.dk-x').focus({ preventScroll: true }); }, ccshut() { ccShut(); },
  shelf() { cc = 'shelf'; drawCC(); $('.dk-body').scrollTop = 0; }, unshelf() { cc = 'open'; drawCC(); },
  pickgame(d) { if (d.id === 'trail') return ccShut(); goAway(`../gameshow/host.html?game=${d.id}`); },
  ccsound() { ACT.sound(); },
};

/* ---------- pause ---------- */
const canHold = () => !!G.k && !G.k.result && ['city', 'flight'].includes(view);
/** Everything a reload needs to bring back this very moment. The times in it are the game's, and those stand still. */
const moment = () => ({ clock: clock && { n: clock.n, ends: clock.ends, t: clock.t }, modal: ['event', 'lounge', 'board', 'lineup'].includes(modal) ? modal : null, aside, picks, sel, callFrom, calmUntil, talkEnds, ran, strike: strikeTimer ? strikeAt : 0,
  talk: talk && { ...talk, spot: G.k.spots.indexOf(talk.spot) } });
function bringBack() {
  const k = G.k, h = G.held; view = 'city'; ({ modal, aside, picks, sel, callFrom, calmUntil, talkEnds, ran } = h); ranAt = now();
  if (h.clock) clock = { ...h.clock, done: k.ev ? () => settle(false) : gateShuts }; else { k.ev = null; if (modal === 'event') modal = null; }
  if (h.talk && k.spots[h.talk.spot]) talk = { ...h.talk, spot: k.spots[h.talk.spot] };
  if (h.strike) strikeSoon(Math.max(0, h.strike - now()));
  if (k.called) call(k.called);
  if (!k.left) later(() => end('late'), 0);
}
/** For the phones: null while the game runs. left = what the clock still has, so every phone goes on with the same time. Their own clocks may be minutes off, so the count is theirs. */
const pauseNow = () => (frozen() ? { n: paused() ? G.ps.at : G.ps.go, go: !paused(), left: clock ? clock.ends - now() : 0 } : null);
onPause(f => {
  if (f) return share();
  G.held = null; ranAt = now(); for (const id of G.k?.ev?.hands || []) if (id !== 'all' && !awake(id)) passOn(id);      // whoever is still away hands over their piece now
  save(); if (G.k) draw();
});
const cover = makeCover(() => `<h1>Paused</h1>${btn('goon', 'Go on', 'go')}`);

// For the host's phone as the remote (../remote/screen.js). steer = a case is played on this screen itself, so a host who only hosts keeps the pointer.
window.SCREEN = { game: 'trail', room: () => '', playing: () => canHold(), steer: () => !G.me, held: () => paused(), hold: on => (on ? ACT.hold() : ACT.goon()) };

const LEADS = new Set(['fly', 'go', 'start', 'resume', 'gate', 'grab']);   // only the lead detective may do these
const MIN_PLACES = 8;
const ACT = {
  start() { readSetup(); if (pool().length < MIN_PLACES) return note(`Turn on at least ${MIN_PLACES} countries first.`); codeUp = false; newCase(); save(); draw(); },
  resume() { readSetup(); G.left = false; save(); view = 'city'; if (G.k.cornered) lastCall(); draw(); },
  go() { view = 'city'; picks = {}; draw(); arrived(); },
  home() { view = 'title'; draw(); },
  named() { $('#mine')?.requestSubmit(); },
  // Out of the command center. It closes first, so what comes up isn't under it.
  ccgo() { const n = dockNow().next; ccShut(); if (n) $('#next')?.click(); }, cchold() { ccShut(); ACT.hold(); }, ccteam() { ccShut(); ACT.team(); }, ccplaces() { ccShut(); ACT.places(); },
  ccagain() { if (G.me && G.lead !== 'me') return note(`${nameOf(G.lead)} is leading.`); if (onCase() && !sureOf('ccagain')) return; ccShut(); if (onCase()) ACT.quit(); ACT.start(); },
  ccleave() { if (sureOf('ccleave')) { ccShut(); ACT.quit(); } },
  ccways() { if (others() && !sureOf('ccways')) return; ccShut(); if (onCase()) ACT.quit(); view = 'title'; if (G.room) closeRoom(); carried(way = ''); draw(); },
  // Pause, at any moment of a case. The big screen and whoever leads can do it.
  hold() { if (frozen() || !canHold()) return; G.held = moment(); G.ps = stop(); save(); follow(G.ps); },
  goon() { if (!paused()) return; G.ps = goOn(COUNT); save(); follow(G.ps); share(); },
  quit() { G.left = true; clock = null; unlater(strikeTimer); strikeTimer = 0; if (G.k) G.k.ev = null; view = 'title'; modal = null; save(); draw(); },
  ev(d) { const id = G.me ? 'me' : 'all', ev = G.k.ev; if (ev) HAMMER.includes(ev.type) ? hammer(id, ev) : hit(id, +d.x); },
  sound() { setMuted(!isMuted()); draw(); },
  ask(d) { if (team().length > 1 && !G.k.spots[d.i].asked && now() < talkEnds) return note('One at a time. Hear this one out first.'); question(+d.i, G.me ? 'me' : G.lead); },
  // Opened by whoever leads, the departures and the line-up are for everybody. When somebody else leads, I only open them for myself.
  board(d, lead = !pointer()) { if (!lead) aside = true; else if (strikeTimer) return strike(); else if (voting()) call(); sure = ''; modal = 'board'; draw(); },
  lineup(d, lead = !pointer()) { if (!lead) aside = true; modal = 'lineup'; draw(); },
  places() { readSetup(); modal = 'places'; draw(); },
  close() { if (modal === 'team' && team().length) codeUp = false; if (modal === 'board' && !aside && G.k) G.k.called = 0; aside = false; modal = null; draw(); }, team() { modal = 'team'; draw(); },
  phones() { readSetup(); if (!canPair) return note('Phones are not set up here yet. Play on this device for now.'); carried(way = 'phones'); G.room ||= newCode(); save(); openRoom(); draw(); },
  one() { carried(way = 'one'); draw(); },
  // The lead stops playing on this device and it becomes the big screen. The room, the others and the case stay (toBig in gameshow/seat.js does the same).
  screen() {
    if (!G.me || G.k?.ev || G.k?.cornered) return; readSetup();
    for (const g of Object.keys(G.roles)) if (G.roles[g] === 'me') delete G.roles[g];
    if (G.lead === 'me') G.lead = G.order.find(id => folk[id]) || '';
    G.me = ''; carried(way = 'phones'); try { sessionStorage.removeItem('party-back'); } catch { /* nothing kept */ }
    modal = null; sent = ''; save(); if (shared()) callParty(); draw(); share();
  },
  own() { if (!canPair) return note('Phones are not set up here yet. Play on this device for now.'); carried(way = 'own'); draw(); $('#myname')?.focus(); },
  nav() { gadget('me', 'nav', {}); }, inf() { gadget('me', 'inf', {}); }, time() { gadget('me', 'time', {}); }, answer(d) { gadget('me', 'time', d); },
  back() { carried(way = ''); draw(); },
  code() { readSetup(); codeUp = !codeUp; draw(); },
  sendlink() { sendLink({ url: joinUrl() }); },
  nophones() { if (G.me && team().length > 1) return ACT.going(); ACT.endall(); },
  going() { modal = 'going'; draw(); }, handto(d) { handTo(d.id); },
  endall() { closeRoom(); way = view === 'title' ? '' : 'one'; carried(way); modal = null; draw(); },
  role(d) { setRole(d.t, d.id); },
  kick(d) { kick(d.id); },
  selfie() { takeSelfie(problem => { if (problem) return note(problem); draw(); bring(party, true).catch(() => note('Your selfie is on this phone, but did not reach the others.')); }); },
  gate() { if (atEnd() && !G.k.cornered) lastCall(); }, seat(d) { sel = sel === d.id ? '' : d.id; draw(); }, grab(d) { grab(+d.id); }, vote(d) { if (!G.me) return note('Vote on your phones.'); vote('me', d.id); },
  way(d) { if (!G.me) return note('Vote on your phones.'); voteWay('me', d.id); }, want(d) { if (!G.me) return note('Vote on your phones.'); voteWho('me', d.id); },
  fly(d) { tryFly(d.id); }, arrest(d) { arrest(d.id); },
  trait(d) { picks[d.t] = picks[d.t] === +d.v ? null : +d.v; draw(); },
  toggle(d) { G.off = G.off.includes(d.id) ? G.off.filter(x => x !== d.id) : [...G.off, d.id]; save(); draw(); },
  all(d) { G.off = G.off.filter(id => continent(byId[id]) !== d.g); save(); draw(); },
  none(d) { G.off = [...new Set([...G.off, ...ALL.filter(p => continent(p) === d.g).map(p => p.id)])]; save(); draw(); },
};
/** What takes a second tap once others are in the game, and what that tap does. */
const others = () => team().some(id => id !== 'me');
const CAREFUL = {
  ask: d => (!G.k.spots[d.i].asked && G.k.left <= ASK ? 'spend your last hours' : ''), fly: d => (voting() && risky(hoursTo(here(), byId[d.id])) > 1 ? 'risk running out of time' : ''),
  quit: () => 'leave this case', endall: () => 'end the game for everyone', kick: d => `take ${nameOf(d.id)} off the team`, handto: d => `give ${nameOf(d.id)} the game`,
  nophones: () => (G.me ? '' : 'close the game for all the phones'), start: () => (view === 'title' && G.k && !G.k.result ? 'drop the open case and start a new one' : ''),
  role: d => (d.t === 'lead' && d.id !== G.lead ? `make ${nameOf(d.id)} the lead detective` : ''),
};
function readSetup() { const l = $('input[name=level]:checked'); if (l) G.level = l.value; save(); }
function note(t) { const n = $('#note'); n.textContent = t; try { n.hidePopover(); n.showPopover(); } catch { /* older browser: plain toast */ } n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 3500); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'), silent = music.asleep();
  music.wake();
  if (el && Object.hasOwn(DOCKED, el.dataset.act) && !frozen()) { sfx.touch(); return DOCKED[el.dataset.act](el.dataset); }
  if (e.target.id === 'cc') return ccShut();
  if (el?.dataset.act === 'sound' && silent && !isMuted()) return;      // the tap itself brought the sound back
  if (el && (frozen() || el.dataset.act === 'hold')) return ACT[el.dataset.act === 'goon' ? 'goon' : 'hold']();
  if (!el || busy || now() < calmUntil || (el.dataset.act === 'ev' && e.detail)) return;      // emergencies answer to the finger going down, see below
  if (G.me && G.lead !== 'me' && LEADS.has(el.dataset.act)) return note(`${nameOf(G.lead)} is leading. You can take over under ${view === 'title' ? 'Who does what' : 'Team'}.`);
  const what = others() && CAREFUL[el.dataset.act]?.(el.dataset);
  if (what && !twice(el, what, note)) return sfx.touch();
  const key = `[data-act="${el.dataset.act}"]` + ['id', 'i', 't', 'v', 'g'].filter(a => el.dataset[a] != null).map(a => `[data-${a}="${el.dataset[a]}"]`).join('');
  ACT[el.dataset.act](el.dataset); sfx.touch();
  const again = (modal ? $('#modal') : $('#app')).querySelector(key);
  if (again && again.focus) again.focus({ preventScroll: true });
});
// Off to another game: the phones wait in between, and the case can be picked up later.
document.addEventListener('click', e => {
  const a = e.target.closest('a.games');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); goAway(a.href);
});
// This screen is in use again after another tab had the phones: call them back.
document.addEventListener('pointerdown', e => { if (shared() && G.room && !e.target.closest('a.games,#games,[data-act=gohome],[data-act=pickgame]')) callParty(); });
document.addEventListener('pointerdown', e => { const el = e.target.closest('[data-act=ev]'); if (el && !el.disabled && !frozen()) { music.wake(); ACT.ev(el.dataset); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#myname').value.trim();
  if (!name) { sfx.oops(); return note('Type your name first.'); }
  sfx.step(); leadAs(name); draw();
});
document.addEventListener('input', e => { if (e.target.id === 'myname') sfx.key(); });
document.addEventListener('click', e => { const d = e.target.closest('summary')?.parentElement; if (d?.matches('details.card')) { rolesOpen = !d.open; setTimeout(fit, 50); } });
document.addEventListener('change', e => { if (e.target.closest('.setup')) { readSetup(); sfx.touch(); } });
document.addEventListener('mouseover', e => { const id = e.target.closest('.gate, .num')?.dataset.id; if (modal === 'board') document.querySelectorAll('#modal [data-id]').forEach(n => n.classList.toggle('hot', !!id && n.dataset.id === id)); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === 'p') return paused() ? ACT.goon() : ACT.hold();
  if (frozen()) return;
  if (key === 'd' && !modal && !$('.dock').hidden) return DOCKED.cc();
  if (cc) return key === 'escape' ? ccShut() : undefined;
  if (key === 'g' && !modal && !$('.dock').hidden) return DOCKED.togames();
  if (busy) return;
  if (key === 'm') return ACT.sound();
  if (view !== 'city') return;
  if (G.me && G.lead !== 'me') return;
  if (modal === 'board' && G.k.board[+key - 1]) return voting() ? ACT.way({ id: G.k.board[+key - 1] }) : tryFly(G.k.board[+key - 1]);
  if (modal) return;
  if (G.k.spots[+key - 1]) ACT.ask({ i: +key - 1 });
  if (key === 'f') atEnd() ? ACT.gate() : ACT.board();
  if (key === 'l') ACT.lineup();
});
$('#modal').addEventListener('cancel', e => { e.preventDefault(); if (!locked()) ACT.close(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !locked()) ACT.close(); });

setInterval(() => { if (view !== 'title' || modal || calm) return; const box = $('.title .flapbox'); if (!box) return; $('#app').classList.remove('in'); box.outerHTML = flap(pick(ALL.filter(famous)).city, 'big'); $('.title .flap').classList.add('go'); }, 4200);
document.addEventListener('soundstate', () => { if (cc) drawCC(); });
sweep();
// Between cases only: a case that is under way finishes on the page it started on.
basics({ full: { key: false }, newest: { version: VERSION, ready: () => view === 'title' && !modal && !busy && !partyWait && !moving && !$('.outside') && !$('#camera') && !$('#myname')?.value, stuck: () => note('This page is out of date. Close it and open the game again.') } });
if (G.back) {       // carrying on for somebody who left
  const v = G.back; G.back = ''; save(); carried('own');
  try { sessionStorage.setItem('party-back', G.me); } catch { /* they type it again in the next game */ }
  if (G.k && v !== 'title') { view = v; if (v === 'city' && G.k.cornered) lastCall(); }
}
if (wasHeld) bringBack();
else if (carryOn && canPair) { view = 'city'; if (G.k.cornered) lastCall(); }
if (G.room && carried() && carried() !== way) closeRoom();      // they chose another way to play since. The case itself stays
else if (G.room) carried(way);
if (G.room && canPair) openRoom(); else { G.room = ''; G.order = []; G.lead = ''; way = canPair ? carried() : ''; }
if (way === 'one') way = '';      // the landing page comes first, like in every game, and how hard is asked after it
if (way === 'phones' && !G.room) ACT.phones();
if (way === 'own' && !G.me) { let name = ''; try { name = (localStorage.getItem('gameshow-name') || '').trim().slice(0, 16); } catch { /* they type it */ } if (name) leadAs(name); }
draw();
cover();      // last, so it lies on top of what was open
