import { goOutside } from '../outside.js';
import { PLACES } from './places.js';
import { WORLD } from './world.js';
import { BIRDS, TRAITS, bird } from './birds.js';
import { PLANET } from './planet.js';
import { CAST, castOf, witness, speech } from './cast.js';
import { EVENTS, makeEvent, rehome, playEvent, pieceOf, eventCard, fuse, burn } from './chaos.js';
import { GATE, HOLD, seatThem, shareOut, lendEyes, reseat, viewOf, loungeCard, dress, peeks } from './lounge.js';
import { scene } from './scenes.js';
import { look, pattern, air, passer, shadow, tumbleweed } from './worlds.js';
import { LAND, BORDERS } from './map.js';
import { canPair, newCode, put, del, wipe, sweep, listen, stayAwake } from './net.js';
import { gadgetCards, rolePicker } from './gadgets.js';
import { qrcode } from './qr.js';
import { sfx, music, setMood, setMuted, isMuted } from './sound.js';

/* ---------- settings ---------- */
const STOPS = 5;           // cities in a chase, the first one included
const ASK = 2;             // hours to question one witness
const LEVELS = {
  easy: { name: 'Window seat', note: 'Famous places, plain clues, plenty of time', mix: ['easy', 'easy', 'medium'], near: 0, spare: 60 },
  medium: { name: 'Middle seat', note: 'More of the world, trickier clues', mix: ['easy', 'medium', 'hard'], near: 1, spare: 38 },
  hard: { name: 'Baggage hold', note: 'Every country, hard clues, no time to waste', mix: ['medium', 'hard', 'hard'], near: 2, spare: 16 },
};
const FAMOUS = new Set('ar at be bo br bt ca cl cn co cr cu cz de dk fi fj hr hu ie is jm jo ke kh la lk ma mc mg mm mn mv mx my no np pl pt qa ru sa se tz va za'.split(' '));
const BASIC_LOOT = ['every spoon in', 'the doorbell off every front door in', 'the left shoe of everyone in', 'every umbrella in', 'the last page of every library book in'];

/* ---------- places ---------- */
const byId = {};
for (const [id, country, city, lat, lon, region, money, lang, near, locked, area] of WORLD)
  byId[id] = { id, country, city, lat, lon, region, money, lang, near: near ? near.split(' ') : [], locked, area };
for (const p of PLACES) byId[p.id] = { ...byId[p.id], ...p, written: true };
const ALL = Object.values(byId).sort((a, b) => a.country.localeCompare(b.country));
const famous = p => p.written || FAMOUS.has(p.id);
const flag = id => String.fromCodePoint(...[...id.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0)));
const where = p => (p.city === p.country ? p.city : `${p.city}, ${p.country}`);
const REGION = {
  'Australia and New Zealand': 'the far south of the Pacific', 'South-Eastern Asia': 'Southeast Asia', Melanesia: 'the South Pacific',
  Micronesia: 'the middle of the Pacific', Polynesia: 'the South Pacific', Caribbean: 'the Caribbean', 'Middle Africa': 'the middle of Africa',
};
const regionName = p => REGION[p.region] || p.region.replace(/^(Southeast|Northern|Southern|Eastern|Western|Central) (?=Europe|Africa|Asia)/, (_, d) =>
  ({ Southeast: 'southeast ', Northern: 'the north of ', Southern: 'the south of ', Eastern: 'the east of ', Western: 'the west of ', Central: 'the middle of ' })[d]);

/** Clues for a place: the written ones, or basic ones made from the facts in world.js. */
function cluesFor(p) {
  if (p.written) return { easy: p.easy, medium: p.medium, hard: p.hard, family: p.family || [] };
  const L0 = p.city.normalize('NFD')[0].toUpperCase(), letters = p.city.normalize('NFD').replace(/[^a-z]/gi, '').length;
  const nb = p.near.map(i => byId[i]).filter(Boolean), names = shuffle(nb).slice(0, 2).map(n => n.country);
  const c = { easy: [], medium: [], hard: [], family: [] };
  c.easy.push(`The flag on their luggage tag looked like this: ${flag(p.id)}`);
  c.easy.push(`They were flying to a capital in ${regionName(p)}. It starts with the letter ${L0}.`);
  if (p.money) c.medium.push(`They were off to ${regionName(p)}, and changed all their money into ${p.money}.`);
  if (p.lang) c.medium.push(`They were learning how to say hello in ${p.lang}.`);
  if (!p.near.length) c.medium.push(`They were bound for ${regionName(p)}, for a country with no land borders at all.`);
  if (c.medium.length < 2) c.medium.push(`Their ticket was for ${regionName(p)}, to a capital with ${letters} letters in its name.`);
  if (c.medium.length < 2) c.medium.push(`They said the country is ${sizeOf(p.area)}, in ${regionName(p)}.`);
  if (names.length === 2) c.hard.push(`They were planning day trips over the border, to ${names[0]} and ${names[1]}.`);
  if (names.length === 1) c.hard.push(`They said the only country next door is ${names[0]}.`);
  if (p.locked) c.hard.push(`They left their swimsuit behind. It is in ${regionName(p)}, with no coast and a capital that starts with ${L0}.`);
  c.hard.push(`I saw half a ticket: ${regionName(p)}, a capital with ${letters} letters, and the last one was ${p.city.normalize('NFD').replace(/[^a-z]/gi, '').slice(-1).toUpperCase()}.`);
  if (c.hard.length < 2) c.hard.push(`They said the whole country is ${sizeOf(p.area)}, in ${regionName(p)}. The capital starts with ${L0}.`);
  return c;
}
const sizeOf = a => { const r = a / 300000; return r >= 1.6 ? `about ${Math.round(r)} times the size of the Philippines` : r > .7 ? 'about as big as the Philippines' : r > .02 ? `small enough to fit inside the Philippines ${Math.round(1 / r)} times` : 'tiny, smaller than most islands'; };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad = d => d * Math.PI / 180;
function km(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
const hoursTo = (a, b) => Math.round(2 + km(a, b) / 800);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* Natural Earth projection, turned so the Pacific sits in the middle (matches map.js) */
function project(lat, lon) {
  const l = rad(((lon - 150 + 540) % 360) - 180), f = rad(lat), f2 = f * f, f4 = f2 * f2;
  return [550 + 200 * l * (0.8707 - 0.131979 * f2 + f4 * (-0.013791 + f4 * (0.003971 * f2 - 0.001529 * f4))),
    300 - 200 * f * (1.007226 + f2 * (0.015085 + f4 * (-0.044475 + 0.028874 * f2 - 0.005916 * f4)))];
}
/** Points along the real shortest route, so a flight can leave one edge of the map and come back on the other. */
function arc(a, b, n = 90) {
  const v = p => [Math.cos(rad(p.lat)) * Math.cos(rad(p.lon)), Math.cos(rad(p.lat)) * Math.sin(rad(p.lon)), Math.sin(rad(p.lat))];
  const A = v(a), B = v(b), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) || 1e-6;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = Math.sin(w * (1 - i / n)) / Math.sin(w), t = Math.sin(w * i / n) / Math.sin(w), q = A.map((x, k) => x * s + B[k] * t);
    return project(Math.atan2(q[2], Math.hypot(q[0], q[1])) * 180 / Math.PI, Math.atan2(q[1], q[0]) * 180 / Math.PI);
  });
}
const pathOf = pts => pts.map((p, i) => `${i && Math.abs(p[0] - pts[i - 1][0]) < 200 ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');

/* ---------- saved on this device ---------- */
const KEY = 'last-seen-in-v1';
const fresh = () => ({ level: 'easy', off: [], solved: 0, turn: 0, k: null, me: '', myName: '', room: '', order: [], lead: '', last: {}, roles: {}, stamps: [], ep: 0, hid: '', was: '', back: '', left: false, t: 0 });
let G = fresh();
try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window: play without saving */ }
if (G.k?.cornered && !G.k.lounge) G.k.cornered = false;      // saved in the middle of the old ending: back to the last city, where the gate is
if (G.k && ![...G.k.route, G.k.at].every(id => byId[id])) G.k = null;
if (G.k) G.k.ev = null;              // an emergency does not survive closing the page
// A phone throws a page away when it is locked for a while. If this device was running a game with phones, it goes straight back to it.
const carryOn = !!(G.room && G.k && !G.k.result && !G.left && !G.back && Date.now() - G.t < 3600e3);
const save = () => { G.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { /* same */ } };

let view = 'title', modal = null, talk = null, picks = {}, busy = false;
/* The choice goes along to Carat and Chorus and back, for as long as this tab is open (gameshow/seat.js keeps the same note). */
const carried = v => { try { if (v === undefined) return sessionStorage.getItem('party-way') || ''; if (v) sessionStorage.setItem('party-way', v); else sessionStorage.removeItem('party-way'); } catch { /* asked again next time */ } return v || ''; };
let way = G.room ? (G.me ? 'own' : 'phones') : '';   // '' (not chosen yet), 'one' screen, 'own' phones, or 'phones' round a big screen
let folk = {}, online = false;          // the phones in the room, straight from the database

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
};
function draftTwist() {
  if (!G.stamps.length) return 'plain';                  // a first game keeps things simple
  if (!G.deck?.length) { const d = shuffle(Object.keys(TWISTS)); if (d.at(-1) === G.twist) d.unshift(d.pop()); G.deck = d; }
  return (G.twist = G.deck.pop());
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
  const start = pick(from.filter(p => p.written)) || pick(from.filter(famous)) || pick(from);
  const tw = draftTwist(), stops = STOPS + pick(tw === 'back' ? [0, 1] : [-1, 0, 0, 1]);      // four to six cities
  const route = [start.id, ...shuffle((from.length > stops ? from : on).filter(p => p !== start)).slice(0, stops - 1).map(p => p.id)];
  // Doubling back: somewhere after the second stop, they return to a city from before the last one.
  if (tw === 'back') { const i = 2 + Math.floor(Math.random() * (stops - 3)); route[i] = route[Math.floor(Math.random() * (i - 1))]; }
  let best = 0;
  for (let i = 1; i < route.length; i++) best += hoursTo(byId[route[i - 1]], byId[route[i]]);
  const total = best + stops * 2 * ASK + (tw === 'liar' ? stops * ASK : tw === 'pair' ? 6 : 0) + Math.round(lv.spare * (team().length ? .75 : 1));   // phones earn hours back, so they start with fewer
  hoursShown = null; G.left = false;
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
      const own = i === 1 && c.family.length ? c.family : c[mix[i]];
      s.clue = pick(own.filter(t => !used.includes(t))) || pick([...c.easy, ...c.medium, ...c.hard].filter(t => !used.includes(t)));
      used.push(s.clue);
    });
    const t = k.traits[k.idx], tell = shuffle(spots);
    if (t != null) crooks().forEach((b, i) => { tell[i].say = pick(sayings(b, t)); });
    // The liar talks just as plainly as the others, and says nothing that could also be true.
    if (liar) { const f = cluesFor(liar), told = [...c.easy, ...c.medium, ...c.hard], s = tell[2], lie = pick([...f.easy, ...f.medium].filter(x => !told.includes(x))); if (lie) { s.clue = lie; s.lie = true; } }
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
  k.crossed = []; k.stops = (k.stops ?? -1) + 1;
  k.gad = { nav: '', inf: '', quiz: null };
  talk = null;
}

function spend(h) { G.k.left = Math.max(0, G.k.left - h); G.turn++; return G.k.left > 0; }

function ask(i) {
  const k = G.k, s = k.spots[i];
  if (s.asked || busy) return;
  s.asked = true;
  const who = castOf(s.name);
  const alive = spend(ASK), on = k.at === k.route[k.idx], last = k.idx === k.route.length - 1;
  if (!alive) return end('late');
  if (on && last) {
    const say = missing()[0];
    talk = { spot: s, lines: [pick(who.near), say || 'If you know who it is, get to the airport!'] };
    if (say) k.notes.push({ at: k.at, text: say, kind: 'bird' });
  } else if (on) {
    talk = { spot: s, lines: [s.clue, s.say].filter(Boolean) };
    k.legs[k.idx + 1].push(s.lie ? `${s.clue} (a lie)` : s.clue);
    k.notes.push({ at: k.at, text: s.clue, kind: 'place', leg: k.idx });
    if (s.say) k.notes.push({ at: k.at, text: s.say, kind: 'bird' });
  } else {
    talk = { spot: s, lines: [pick(who.lost)] };
  }
  Object.assign(talk, { open: `${look(here()).hi} ${pick(who.hi)}`, bye: pick(who.bye) });
  s.lines = talk.lines;
  save(); draw(); heed();
  const hits = (k.struck ||= []).filter(i => i === k.idx).length;
  if (on && !last && (k.idx || twisted('traps')) && hits < (twisted('traps') && k.idx ? 2 : 1)) strikeSoon(speech(talk, who).ms + 1200);
}

function fly(id) {
  if (busy || !G.k.board.includes(id) || G.k.crossed.includes(id)) return;
  const k = G.k, a = here(), b = byId[id], h = hoursTo(a, b);
  busy = true; modal = null; talk = null;
  sfx.jet();
  const alive = spend(h);
  k.flown.push(id); k.at = id;
  if (alive) {
    if (id === k.route[k.idx + 1]) k.idx++;
    land();
  }
  save();
  view = 'flight'; draw({ from: a, to: b, h });
  setTimeout(() => { busy = false; if (alive) { view = 'city'; draw(); arrived(); } else end('late'); }, calm ? 900 : 2700);
}

/* ---------- the thief strikes back ---------- */
const PRIZE = 3, PRICE = 5, SLIP = 6, INTRO = 1500, LEVEL = () => Object.keys(LEVELS).indexOf(G.level);
let clock = null, strikeTimer = 0, calmUntil = 0;      // clock: what is burning now, {n, ends, t, done()}

/** Once in every city after the first, right after the first witness has talked. */
function strikeSoon(ms) { clearTimeout(strikeTimer); const at = G.k.at; strikeTimer = setTimeout(() => { strikeTimer = 0; if (G.k?.at === at) strike(); }, ms); }
function strike() {
  clearTimeout(strikeTimer); strikeTimer = 0;
  const k = G.k;
  if (view !== 'city' || busy || k.cornered || k.ev || k.result) return;
  if (!(k.plan ||= []).length) k.plan = shuffle(Object.keys(EVENTS));
  (k.struck ||= []).push(k.idx);
  k.ev = makeEvent(k.plan.pop(), hands(), LEVEL(), postcards);
  const ev = k.ev;
  clock = { n: ev.n, ends: Date.now() + INTRO + ev.t, t: ev.t, done: () => settle(false) };
  modal = 'event'; talk = null; save(); draw(); sfx.alarm();
  splash(`<b>${esc(EVENTS[ev.type].name)}</b><span>The thief strikes back!</span>`, 'strike', INTRO);
}
/** True capitals and one that belongs somewhere else. */
function postcards(n) {
  const cap = p => WORLD.find(w => w[0] === p.id)[2], can = ALL.filter(p => (G.level === 'hard' || famous(p)) && !cap(p).includes(p.country) && !p.country.includes(cap(p)));
  const cards = shuffle(can).slice(0, n), bad = Math.floor(Math.random() * n), rest = shuffle(can.filter(p => !cards.includes(p)));
  const liar = (G.level !== 'easy' && rest.find(p => p.region === cards[bad].region)) || rest[0];
  return [cards.map((p, i) => `${cap(i === bad ? liar : p)} is the capital of ${p.country}.`), bad];
}
function hit(id, x) {
  const ev = G.k?.ev; if (!ev) return;
  const r = playEvent(ev, id, x);
  if (!r) return;
  if (r === 'won') return settle(true);
  if (r === 'slip') { clock.ends -= ev.cut - (ev.was || 0); ev.was = ev.cut; sfx.lose(); shudder(); } else ev.type === 'jam' ? sfx.bang() : sfx.stamp();
  save(); drawEvent(); share();
}
function shudder() { const m = $('#modal'); m.classList.remove('oops'); void m.offsetWidth; m.classList.add('oops'); }
function settle(won) {
  const k = G.k, ev = k?.ev; if (!ev) return;
  clock = null; k.ev = null; modal = null; calmUntil = Date.now() + 700;      // stray taps from the hammering must not question anybody
  // Losing hurts, but it never ends the case on its own.
  k.left = won ? Math.min(k.total, k.left + PRIZE) : Math.min(k.left, Math.max(2, k.left - PRICE));
  save(); draw(); won ? sfx.win() : sfx.lose();
  splash(won ? `<b>${esc(EVENTS[ev.type].won)}!</b><span>${plural(PRIZE, 'hour')} won back</span>` : `<b>Too slow!</b><span>${plural(PRICE, 'hour')} lost</span>`, `warn ${won ? 'w0' : 'w2'}`, 2300);
  setTimeout(() => { if (view === 'city' && G.k === k && !k.ev) heed(); }, 2400);
}
/** What this screen shows: everything when it is the only one, my own part when I play on it, or just the drama on a projector. */
const eventView = () => { const ev = G.k.ev, shared = !G.me && team().length; return eventCard(ev.type, pieceOf(ev, shared ? null : G.me ? 'me' : 'all'), shared); };
function drawEvent() {
  const ev = G.k.ev, bar = $('#modal .force span');
  if (ev.type === 'jam' && bar) bar.style.width = `${pieceOf(ev).p}%`;      // leave the button alone while it is being hammered
  else { $('#sheet').innerHTML = eventView(); fit(); }
  tickTock();
}

/** Last call: the thief is at the gate in disguise. Find the right seat before the gate closes, or the flight leaves late and costs hours. */
const CALL = 2600, OOPS = 2600; let sel = '', callFrom = 0;      // sel: the seat the lead has picked on this screen
function lastCall() {
  const k = G.k, good = crooks().some(b => b.id === k.warrant) && !k.held, t = (GATE[LEVEL()] + (good ? HOLD : 0) + (k.mate ? 15 : 0)) * 1000;
  clearTimeout(strikeTimer); strikeTimer = 0; sel = '';
  Object.assign(k, { cornered: true, votes: {}, lounge: { ...seatThem(hands(), k.lounge?.gone), gone: k.lounge?.gone || [], got: k.lounge?.got || [], cut: 0, early: !!G.room && !met }, held: k.held || good });
  callFrom = Date.now() + CALL;
  clock = { n: Date.now(), ends: callFrom + t, t, done: () => {
    clock = null;
    if (!spend(SLIP)) return end('late');
    Object.assign(k, { cornered: false, spots: whoIsHere() });
    modal = null; talk = null; save(); draw();
    warn('The flight is delayed!', `You get another try, but it cost ${plural(SLIP, 'hour')}. Check your clues, then go back to the gate.`, 2);
  } };
  modal = 'lounge'; talk = null; save(); draw(); sfx.chime();
  splash(`<b>Last call!</b><span>${good ? `Your warrant is good. The gate stays open ${HOLD} seconds longer.` : `${k.mate ? 'Both thieves are' : 'The thief is'} in disguise. Find them before the gate closes.`}</span>`, 'corner', CALL - 200);
}
/** Grab whoever sits there. The wrong bird costs hours, and everybody jumps up and sits down somewhere else. */
function grab(seat) {
  const k = G.k, l = k?.lounge, who = k?.cornered && BIRDS.find(b => b.id === l.seats[seat]?.id);
  if (!who || l.seats[seat].out || Date.now() < callFrom || Date.now() < calmUntil) return;
  const right = crooks().some(b => b.id === who.id), caught = [...l.got, who.id];
  if (right && caught.length < crooks().length) {      // one of two: the seat empties, and everybody else stays put
    l.seats[seat].out = true; l.got = caught; l.gone = [...l.gone, who.id]; l.cut -= OOPS; clock.ends += OOPS;
    k.votes = {}; sel = ''; calmUntil = Date.now() + 900; if (k.warrant === who.id) k.warrant = null; save(); draw(); sfx.win();
    return splash(`<div class="unmask" style="--bg:${who.bg}">${bird(who)}</div><b>One down!</b><span>${esc(who.name)} was in seat ${seat + 1}. Now find the other one.</span>`, 'corner', OOPS);
  }
  if (right) { end('caught'); return splash(`<div class="unmask" style="--bg:${who.bg}">${bird(who)}</div><b>Got them!</b><span>${esc(who.name)} was in seat ${seat + 1}</span>`, 'corner', 2400); }
  sfx.lose(); sel = ''; k.votes = {}; if (k.warrant === who.id) k.warrant = null;
  if (!spend(PRICE)) return end('late');
  const gone = [...l.gone, who.id];
  k.lounge = { ...seatThem(hands(), gone), gone, got: l.got, cut: l.cut - OOPS };
  clock.ends += OOPS; calmUntil = Date.now() + 900; save(); draw();
  splash(`<div class="unmask" style="--bg:${who.bg}">${bird(who)}</div><b>Wrong bird!</b><span>${esc(who.name)} is only going on holiday. ${plural(PRICE, 'hour')} lost, and everybody has changed seats.</span>`, 'corner', OOPS);
}
function vote(id, seat) {
  const k = G.k; if (!k?.cornered || !k.lounge.seats[seat] || !team().includes(id)) return;
  const v = { ...k.votes }; if (v[id] === +seat) delete v[id]; else v[id] = +seat;
  k.votes = v; sfx.stamp(); save(); draw();
}
/** Who points at which seat: {seat: [names]}. */
const flags = () => { const f = {}; for (const [id, seat] of Object.entries(G.k.votes || {})) if (team().includes(id)) (f[seat] ||= []).push(nameOf(id)); return f; };
const pointer = () => !!G.me && G.lead !== 'me';      // I play on this device, and somebody else leads
const empties = l => l.seats.flatMap((s, i) => (s.out ? [i] : []));
const loungeView = () => { const k = G.k, big = !G.me && team().length > 0, l = k.lounge; return loungeCard({ mine: viewOf(l, G.me && team().length > 1 ? 'me' : 'all'), n: l.seats.length, out: empties(l), pair: !!k.mate, act: pointer() ? 'vote' : 'seat', wanted: k.warrant, about: k.notes.filter(n => n.kind === 'bird').map(n => n.text), boss: pointer() ? nameOf(G.lead) : '', big, level: LEVEL(), fuse }); };
setInterval(() => { if (modal === 'lounge') peeks(Date.now() - callFrom); }, 100);

let lastSecond = 0;
function tickTock() {
  if (!clock) return;
  const left = clock.ends - Date.now(), s = Math.ceil(left / 1000);
  burn(Math.min(left, clock.t), clock.t);
  if (s !== lastSecond && left < clock.t && left > 0) { lastSecond = s; if (G.k.ev || s <= 10) sfx.tick(s <= 8); }
  if (left <= 0) { const c = clock; clock = null; c.done(); }
}
setInterval(tickTock, 100);

/** Too far to get there in time? Ask for a second tap. */
const risky = h => (h >= G.k.left ? 2 : G.k.left - h < 9 ? 1 : 0), RISK = ['', 'Cuts it close', 'You would run out of time'];
let sure = '';
function tryFly(id) {
  if (risky(hoursTo(here(), byId[id])) < 2 || sure === id) { sure = ''; return fly(id); }
  sure = id; sfx.alarm(); draw();
}

/** Just landed: the stamp, the welcome, and whether the thief came this way. */
function arrived() {
  const p = here(), t = look(p), first = !G.stamps.includes(p.id);
  if (first) { G.stamps.push(p.id); save(); }
  setTimeout(sfx.thunk, calm ? 0 : 750);
  splash(`<h2>${esc(t.hi)}</h2><b>${esc(t.native || p.city)}</b><span>${t.native && t.native !== p.city ? esc(p.city) + ', ' : ''}${p.city === p.country ? '' : esc(p.country)}</span>${stampOf(p)}`, 'arrive', 2300, t);
  // Said after the welcome has cleared.
  if (atEnd()) setTimeout(() => warn('The trail ends here', 'The thief is at the airport, in disguise. Know who you are looking for, then go to the gate.', 1), calm ? 0 : 2300);
  if (!onTrail()) setTimeout(() => warn('No sign of the thief here', 'This trail is cold. Fly back and read the clues again.', 1), calm ? 0 : 2300);
  else if (G.k.flown.length > 1) { setTimeout(sfx.giggle, calm ? 0 : 1900); setTimeout(() => heed(), calm ? 0 : 2500); }
}
const stampOf = p => `<div class="visa" style="--a:${look(p).a}"><i>${flag(p.id)}</i><b>${esc(p.country)}</b><small>${esc(p.city)}</small></div>`;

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
  sfx.alarm(); splash(`<b>${esc(title)}</b><span>${esc(text)}</span>`, `warn w${level}`, 3600); share();
}
/** A big moment on top of everything. It never blocks a tap. */
function splash(html, cls, ms, theme) {
  const el = $('#splash');
  try { el.hidePopover(); } catch { /* older browser: a plain layer */ }
  el.className = ''; el.innerHTML = `<div>${html}</div>`;
  el.style.cssText = theme ? `--a:${theme.a};--b:${theme.b};background-image:${pattern(theme)}` : '';
  void el.offsetWidth; el.className = `on ${cls}`;
  try { el.showPopover(); } catch { /* same */ }
  clearTimeout(splash.t); splash.t = setTimeout(() => { el.className = ''; try { el.hidePopover(); } catch { /* same */ } }, ms);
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
const flap = (text, cls = '') => { let i = 0; return `<div class="flapbox ${cls}"><div class="flap" style="--n:${Math.max(4, [...text].length)}" aria-label="${esc(text)}">${text.split(' ').map(w => `<span aria-hidden="true">${[...w].map(c => `<i style="--i:${i++}">${esc(c)}</i>`).join('')}</span>`).join(' ')}</div></div>`; };
const btn = (act, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;

function map({ dots = [], lines = '', extra = '', box = '0 20 1100 490' } = {}) {
  return `<svg class="map" viewBox="${box}" role="img" aria-label="World map"><path d="${LAND}" class="land"/><path d="${BORDERS}" class="borders"/>${lines}${dots.map(d => {
    const [x, y] = project(d.p.lat, d.p.lon);
    return `<g class="dot ${d.cls || ''}" ${d.act ? `data-act="${d.act}"` : ''} data-id="${d.p.id}"><circle cx="${x}" cy="${y}" r="${d.n ? 15 : 7}"/>${d.n ? `<text x="${x}" y="${y + 6}">${d.n}</text>` : ''}</g>`;
  }).join('')}${extra}</svg>`;
}
const trail = () => G.k.flown.slice(1).map((id, i) => `<path class="trail" d="${pathOf(arc(byId[G.k.flown[i]], byId[id], 50))}"/>`).join('');

/** Numbers on the departures map must not sit on top of each other. */
function spread(list) {
  const pts = list.map(p => ({ p, xy: project(p.lat, p.lon) }));
  for (let r = 0; r < 60; r++) for (const a of pts) for (const b of pts) if (a !== b) {
    const dx = a.xy[0] - b.xy[0] || .1, dy = a.xy[1] - b.xy[1], d = Math.hypot(dx, dy);
    if (d < 34) { const m = (34 - d) / 2 / (d || 1); a.xy[0] += dx * m; a.xy[1] += dy * m; }
  }
  return pts;
}

const soundLabel = () => (isMuted() ? 'Sound off' : music.asleep() ? 'Tap 🔈' : 'Sound on');
const top = () => {
  const k = G.k, pct = Math.round(k.left / k.total * 100);
  return `<header class="bar"><div class="legs" role="img" aria-label="Stop ${k.idx + 1} of ${k.route.length}"><b>Stop ${k.idx + 1} of ${k.route.length}</b>${k.route.map((_, i) => `<i class="${i < k.idx ? 'past' : i === k.idx ? 'now' : ''}"></i>`).join('')}</div>
    <div class="clock r${danger()}" role="status"><b id="hrs">${plural(k.left, 'hour')} left</b><span class="track"><span style="--from:${Math.round((hoursShown ?? k.left) / k.total * 100)}%;width:${pct}%"></span></span></div>
    <div class="tools">${team().length || G.room ? btn('team', 'Team', 'quiet') : ''}${btn('sound', soundLabel(), 'quiet')}${btn('quit', 'Leave case', 'quiet')}</div></header>`;
};

const levels = () => `<fieldset aria-label="How hard?">${Object.entries(LEVELS).map(([id, l]) => `<label class="opt"><input type="radio" name="level" value="${id}" ${G.level === id ? 'checked' : ''}><span><b>${l.name}</b>${l.note}</span></label>`).join('')}</fieldset>`;

/** The three witnesses, in person. Tap one and they step up and talk. */
function witnesses(lastLeg) {
  const k = G.k, now = talk ? k.spots.findIndex(s => s.name === talk.spot.name) : -1, sp = talk && speech(talk, castOf(talk.spot.name));
  return `<blockquote class="${talk ? 'says' : 'quiet'}" style="--at:${now < 0 ? 1 : now};--pace:${talk ? castOf(talk.spot.name).voice[3] : 60}ms" aria-live="polite">${talk ? sp.html : `<p class="clue">${lastLeg ? 'They are at the airport, in disguise. Check your clues, then go to the gate.' : !G.me && team().length ? `${esc(nameOf(G.lead))}, pick somebody to question.` : 'Tap someone to question them.'}</p>`}</blockquote>
    <div class="folks">${k.spots.map((s, i) => { const c = castOf(s.name); return btn('ask', `<span class="body">${witness(c)}</span><span class="tag"><b>${esc(c.name)}</b>${esc(s.name)}<em>${s.asked ? 'Asked' : plural(ASK, 'hour')}</em></span>`, `who ${c.mood} ${i === now ? 'speaker' : now < 0 ? '' : 'aside'} ${s.asked ? 'done' : ''}`, `data-i="${i}" style="--i:${i};--say:${i === now ? sp.ms : 0}ms" aria-label="Question ${esc(c.name)}, ${esc(s.name)}"`); }).join('')}</div>`;
}

const SCREENS = {
  title: () => `<main class="title">
    <section class="hero">
      <a class="games" href="../">‹ Games</a>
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
      one: () => `<h2>How hard?</h2>${levels()}
        <div class="row">${btn('start', 'Start', 'go')}${btn('back', 'Back')}</div>`,
      own: () => (G.me ? `<h2>${G.lead === 'me' ? `${esc(G.me)}, you are the lead detective` : `${esc(nameOf(G.lead))} is the lead detective`}</h2><p>The others scan this with their phone camera${party ? ', once for all the games' : ' and type their name'}.</p>
        <div class="join">${partyWait ? '<div class="qr wait" role="status" aria-label="Getting the code"></div>' : qr(joinUrl())}<ul class="folk">${team().filter(id => id !== 'me').map(id => `<li><b>${esc(nameOf(id))}</b><span>is in</span></li>`).join('') || '<li>Waiting for the others…</li>'}</ul></div>
        <p class="hand">${partyWait ? 'Getting the code…' : `Or open ${esc(joinUrl().replace(/^https?:\/\//, '').replace(/\/?\?.*/, ''))} and type <b>${party || G.room}</b>`}</p>${rolesCard()}${levels()}
        <div class="row">${btn('start', 'Start', 'go')}${btn('nophones', 'Back')}</div>` : `<h2>What is your name?</h2><form class="named" id="mine"><label>You lead to begin with. You can hand it over later.<input id="myname" maxlength="16" autocomplete="given-name" value="${esc(G.myName)}"></label><div class="row"><button class="go">Next</button>${btn('back', 'Back')}</div></form>`),
      phones: () => teamPanel(false),
    }[way]()}
      <div class="row extras">${btn('help', 'How to play', 'quiet')}${btn('places', `Countries (${pool().length})`, 'quiet')}${G.stamps.length ? btn('passport', `Passport (${G.stamps.length})`, 'quiet') : ''}</div>
    </section></main>`,

  brief: () => `<main class="brief"><div class="pic">${scene(byId[G.k.route[0]])}${flap(byId[G.k.route[0]].city)}</div>
    <section class="sheet"><h2>Someone has stolen ${esc(G.k.loot)}.</h2>
      <p>One of the Flyaways was seen leaving in a hurry. You have <b>${plural(G.k.left, 'hour')}</b> before the trail goes cold.</p>
      ${twist() ? `<p class="twist"><b>${twist().name}</b>${twist().tell}</p>` : ''}
      <p>Question witnesses to learn where the thief went next, and to pick up details about who it is.</p>
      <div class="row">${btn('go', 'Start asking around', 'go')}</div></section></main>`,

  city: () => {
    const k = G.k, p = here(), name = caller(), lastLeg = k.idx === k.route.length - 1 && k.at === k.route[k.idx];
    const leg = k.notes.filter(n => n.kind === 'place' && n.leg === k.idx), about = k.notes.filter(n => n.kind === 'bird');
    return `${top()}<main class="city">
      <section class="stage"><div class="back">${scene(p)}${passer(look(p).go)}${air(look(p).air)}${k.flown.length < 2 ? '' : onTrail() ? shadow() : tumbleweed}</div>
        <div class="sign">${flap(p.city)}<p>${p.city === p.country ? '' : esc(p.country) + ' '}${flag(p.id)}</p></div>
        <div class="live">${witnesses(lastLeg)}</div>
      </section>
      <section class="desk" style="--say:${talk ? speech(talk, castOf(talk.spot.name)).ms : 0}ms"><div class="cloth"></div>
        <h2>${name ? `${esc(name)} leads` : lastLeg ? 'The end of the trail' : 'Your notebook'}</h2>
        <div class="row">${lastLeg ? btn('gate', 'Go to the gate', 'go') : btn('board', 'Fly somewhere', 'go')}${btn('lineup', k.warrant ? `Warrant: ${esc(BIRDS.find(b => b.id === k.warrant).name)}` : 'Line-up')}</div>
        ${G.me && !k.cornered && team().length ? gadgetCards(holding('me')) : ''}
        <div class="notes">${twist() ? `<p class="twist"><b>${twist().short}</b></p>` : ''}<h3>Where next</h3>${leg.length ? `<ul>${leg.map(n => `<li ${talk?.lines.includes(n.text) ? 'class="new"' : ''}>${esc(n.text)}</li>`).join('')}</ul>` : `<p>${lastLeg ? 'Nowhere. They are at the airport, waiting for a flight out.' : 'No clues yet.'}</p>`}
          <h3>About the thief</h3>${about.length ? `<ul>${about.map(n => `<li ${talk?.lines.includes(n.text) ? 'class="new"' : ''}>${esc(n.text)}</li>`).join('')}</ul>` : '<p>Nothing yet.</p>'}</div>
      </section></main>`;
  },

  flight: ({ from, to, h }) => {
    const pts = arc(from, to), [x, y] = pts[0];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.min(1100, Math.max(420, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 3)), hh = w * 490 / 1100;
    const fit = (a, size, lo, hi) => Math.max(lo, Math.min(hi - size, (Math.max(...a) + Math.min(...a)) / 2 - size / 2));
    return `<main class="flight">${map({ box: `${fit(xs, w, 0, 1100)} ${fit(ys, hh, 20, 510) + hh * .1} ${w} ${hh}`, dots: [{ p: from }, { p: to, cls: 'to' }], lines: trail().replace(/<path class="trail"[^>]*>$/, ''), extra: `<circle class="ping" cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="9"/><path id="line" class="line" d=""/><g id="plane" transform="translate(${x} ${y})"><path d="M20 0Q18-4 8-4L-4-18h-6l5 14h-9l-5-7h-4l3 11-3 11h4l5-7h9l-5 14h6L8 4q10 0 12-4z"/></g>` })}
      <div class="rush" aria-hidden="true">${[8, 30, 52, 74, 90].map((y, i) => `<svg viewBox="0 0 220 90" style="--y:${y}%;--i:${i};--s:${[1.5, .8, 1.9, 1, 1.7][i]}"><g fill="#fff"><ellipse cx="110" cy="62" rx="100" ry="24"/><circle cx="78" cy="44" r="32"/><circle cx="128" cy="36" r="36"/></g></svg>`).join('')}</div>
      <div class="caption">${flap(to.city)}<p>${plural(h, 'hour')} in the air</p></div></main>`;
  },

  end: () => {
    const k = G.k, t = thief(), ok = k.result === 'caught';
    const line = ok ? `${esc(both(crooks()))} ${k.mate ? 'were' : 'was'} carrying ${esc(k.loot)}. It is all on its way home.` :
      k.idx === k.route.length - 1 ? `${esc(both(crooks()))} waved from the window seat, with ${esc(k.loot)} in the overhead locker.` : `The trail went cold. It was ${esc(both(crooks()))}, and you were ${plural(k.route.length - 1 - k.idx, 'city').replace('citys', 'cities')} behind.`;
    return `<main class="end ${ok ? 'won' : 'gone'}"><section class="mug ${k.mate ? 'two' : ''}" style="--bg:${t.bg}">${crooks().map(b => bird(b)).join('')}${ok ? '<div class="cage" aria-hidden="true"></div>' + air('confetti', 46) : ''}<b class="stamp">${ok ? 'Caught' : 'Got away'}</b></section>
      <section class="sheet"><h2>${ok ? 'Case closed!' : 'So close.'}</h2><p>${line}</p>${ok ? `<p>${plural(k.left, 'hour')} to spare.</p>` : ''}
        <h3>The way they went</h3><ol class="way">${k.route.map((id, i) => `<li><b>${flag(id)} ${esc(where(byId[id]))}</b>${k.legs[i].map(c => `<span>${esc(c)}</span>`).join('')}</li>`).join('')}</ol>
        <div class="row">${btn('start', 'Take another case', 'go')}${btn('home', 'Back to the start')}</div></section></main>`;
  },
};

const MODALS = {
  event: eventView, lounge: loungeView,
  board: () => {
    const k = G.k, from = here(), list = spread(k.board.map(id => byId[id]));
    const lines = trail() + list.map((d, i) => `<path class="maybe" data-id="${d.p.id}" d="${pathOf(arc(from, d.p, 60))}"/>`).join('');
    const [hx, hy] = project(from.lat, from.lon);
    const marks = list.map((d, i) => { const [x, y] = d.xy, [a, b] = project(d.p.lat, d.p.lon); return `<path class="pin" d="M${a} ${b}L${x} ${y}"/><g class="dot num" data-act="fly" data-id="${d.p.id}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 6}">${i + 1}</text></g>`; }).join('');
    const clues = k.notes.filter(n => n.kind === 'place' && n.leg === k.idx);
    return `<div class="board"><h2>Departures</h2>${map({ lines, extra: `<circle class="home" cx="${hx}" cy="${hy}" r="8"/>${marks}` })}
      <div class="gates">${list.map((d, i) => btn('fly', `<i>${k.crossed.includes(d.p.id) ? '×' : i + 1}</i><b>${esc(d.p.city)}</b><span>${d.p.city === d.p.country ? '' : esc(d.p.country)}</span><em>${plural(hoursTo(from, d.p), 'hour')}</em>${k.crossed.includes(d.p.id) || !risky(hoursTo(from, d.p)) ? '' : `<u class="w${risky(hoursTo(from, d.p))}">${sure === d.p.id ? 'Tap again to risk it' : RISK[risky(hoursTo(from, d.p))]}</u>`}`, k.crossed.includes(d.p.id) ? 'gate crossed' : sure === d.p.id ? 'gate sure' : 'gate', `data-id="${d.p.id}" ${k.crossed.includes(d.p.id) ? 'disabled' : ''}`)).join('')}</div>
      ${clues.length ? `<ul class="recap">${clues.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul>` : ''}</div>`;
  },
  lineup: () => {
    const k = G.k, about = k.notes.filter(n => n.kind === 'bird');
    const fits = b => TRAITS.every((t, i) => picks[i] == null || b.t[i] === picks[i]);
    return `<div class="lineup ${team().length && !G.me ? 'remote' : ''}"><h2>The Flyaways</h2>
      <p>Tap what the witnesses noticed, then put a name on the warrant. The right name buys you extra time at the end.</p>
      ${about.length ? `<ul class="recap">${about.map(n => `<li>${esc(n.text)}</li>`).join('')}</ul>` : ''}
      <div class="traits">${TRAITS.map((t, i) => `<div role="group" aria-label="${esc(t.label)}"><b>${esc(t.label)}</b>${t.values.map((v, j) => btn('trait', v, 'chip', `data-t="${i}" data-v="${j}" aria-pressed="${picks[i] === j}"`)).join('')}</div>`).join('')}</div>
      <div class="cards">${BIRDS.map(b => `<article class="${fits(b) ? '' : 'out'}" style="--bg:${b.bg}"><div class="mug">${bird(b)}</div><h3>${esc(b.name)}</h3><p>${b.kind}. Wears ${TRAITS[0].values[b.t[0]]}, carries ${TRAITS[1].values[b.t[1]]}. Always eating ${TRAITS[2].values[b.t[2]]}, can't stop ${TRAITS[3].values[b.t[3]]}.</p>${btn('arrest', k.warrant === b.id ? 'On the warrant' : 'Write warrant', k.warrant === b.id ? 'go' : '', `data-id="${b.id}" aria-label="Write warrant for ${esc(b.name)}"`)}</article>`).join('')}</div></div>`;
  },
  places: () => {
    const groups = {};
    for (const p of ALL) (groups[continent(p)] ||= []).push(p);
    return `<div class="places"><h2>Where can they run?</h2><p>${plural(pool().length, 'country').replace('countrys', 'countries')} on. Tap to take one out or put it back. Bold ones have their own written clues, the rest use basic ones for now.</p>
      ${Object.entries(groups).sort().map(([g, ps]) => `<section><h3>${g}</h3><div class="row">${btn('all', 'All on', 'quiet', `data-g="${g}"`)}${btn('none', 'All off', 'quiet', `data-g="${g}"`)}</div><div class="chips">${ps.map(p => btn('toggle', `${flag(p.id)} ${esc(p.country)}`, `chip ${p.written ? 'own' : ''}`, `data-id="${p.id}" aria-pressed="${!G.off.includes(p.id)}"`)).join('')}</div></section>`).join('')}</div>`;
  },
  passport: () => `<div class="passport"><h2>Your passport</h2><p>${G.stamps.length} of ${ALL.length} countries. ${G.solved ? `${plural(G.solved, 'thief').replace('thiefs', 'thieves')} caught.` : 'Nobody caught yet.'}</p><div class="visas">${G.stamps.filter(id => byId[id]).map(id => stampOf(byId[id])).join('')}</div></div>`,
  team: () => `<div class="team">${teamPanel(true)}</div>`,
  going: () => `<div class="going"><h2>Who takes over?</h2><p>The game moves to their phone, just as it is. Everybody keeps playing, and you can go.</p>
    ${team().filter(id => id !== 'me').map(id => btn('handto', `<b>${esc(nameOf(id))}</b><span>${id === G.lead ? 'Leads already' : gadgetsOf(id).length && view !== 'title' ? gadgetsOf(id).map(g => GADGETS[g]).join(', ') : 'Detective'}</span>`, 'way-card', `data-id="${id}"`)).join('')}
    <div class="row">${btn('close', 'Stay')}${btn('endall', 'End the game for everyone', 'quiet')}</div></div>`,
  help: () => `<div class="help"><h2>How to play</h2><ol>
    <li><b>Ask around.</b> Each city has three witnesses. They tell you where the thief went next. Each one costs ${ASK} hours.</li>
    <li><b>Fly.</b> Pick the city that fits the clues. Long flights cost more hours. If nobody there has seen the thief, you took a wrong turn, so fly back.</li>
    <li><b>Work out who it is.</b> Witnesses also notice what the thief wears, carries, eats and does. Three details are enough to name one bird.</li>
    <li><b>Catch them.</b> In the last city, write the warrant and go to the gate. Everybody is in disguise, so watch for the details that slip out, and grab the right seat before the gate closes. A right warrant buys ${HOLD} more seconds.</li>
    <li><b>Watch out.</b> The thief strikes back along the way. Beat the emergency together to win ${PRIZE} hours, or lose ${PRICE}.</li></ol>
    <p><b>Just this device:</b> play alone, or gather round one screen. <b>Each on our own phone:</b> you start and lead, and the others scan your code. <b>Big screen and phones:</b> the projector shows the game, everybody scans, and the first to join leads. With phones, everyone gets gadgets with secret clues.</p><p>Keys 1, 2 and 3 pick a witness, F flies, L opens the line-up, M mutes.</p></div>`,
};
const continent = p => /Asia/.test(p.region) ? 'Asia' : /Europe/.test(p.region) ? 'Europe' : /Africa/.test(p.region) ? 'Africa' : /America|Caribbean/.test(p.region) ? 'Americas' : 'Oceania';

/* ---------- phones ---------- */
// When the lead plays on this very screen, they are 'me'; everyone else is a phone in the room.
const team = () => (G.room ? [...(G.me ? ['me'] : []), ...G.order.filter(id => folk[id])] : []);
const nameOf = id => (id === 'me' ? G.me : folk[id]?.name || '');
// Phones say 'here' every so often and 'away' when they lock. A phone that never said either (an older page) counts as here.
const lastHere = {}, AWAY = 50e3, awake = id => id === 'me' || !(id in lastHere) || Date.now() - lastHere[id] < AWAY;
const hands = () => { const t = team(), up = t.filter(awake); return up.length ? up : t.length ? t : ['all']; };
/** Somebody left or locked their phone in the middle of an emergency: the others get their pieces. */
function passOn(id) {
  if (G.k?.cornered && reseat(G.k.lounge, id)) { save(); draw(); }
  const ev = G.k?.ev, rest = ev?.hands.filter(x => x !== id && awake(x)) || [];
  if (!ev?.hands.includes(id) || !rest.length) return;
  rehome(ev, id, pick(rest)); if (modal === 'event') drawEvent();
  save(); share();
}
/* One code for every game: when others join by phone, Passage shares its room with Carat and Chorus, and the phones follow. If that room
   cannot be reached, or takes too long, Passage uses its own code. */
let party = '', partyWait = false, partyAsked = false;
const shared = () => !!party;
async function joinParty() {
  if (party) return callParty();
  if (partyAsked || new URLSearchParams(location.search).has('db')) return;
  partyAsked = partyWait = true; window.PARTY_SCREEN = true;
  const file = f => new Promise((yes, no) => { const s = document.createElement('script'); s.src = new URL(`../gameshow/${f}?x=${Date.now()}`, location.href).href; s.onload = yes; s.onerror = () => no(new Error(`${f} did not load`)); document.head.append(s); });
  try {
    const code = await Promise.race([(async () => { await file('config.js'); await file('js/party.js'); return window.PARTY.open(() => { party = called = ''; draw(); }); })(), new Promise((_, no) => { setTimeout(() => no(new Error('It took too long')), 8000); })]);
    party = code;
    if (G.room) await callParty();
  } catch (e) { party = ''; console.warn('Passage uses its own code this time', e); }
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
    const runs = running(room?.h);
    if (runs && (runs.ep > G.ep || (runs.ep === G.ep && runs.hid < G.hid))) return yieldTo(runs);
    if (runs && runs.hid !== G.hid) sent = '';
    met = true;
    if (G.was && room) { if (room[G.was]) delete room[G.was]; else { G.was = ''; save(); } }
    if (!room?.h) sent = '';           // the room was cleared while we were away, so say everything again
    const before = team().join() + Object.values(folk).map(f => f.name).join();
    folk = {};
    for (const [id, p] of Object.entries(room || {})) if (id !== 'h' && p && typeof p.name === 'string' && p.name.trim()) folk[id] = { name: p.name.trim().slice(0, 16), n: +p.n || 0, cmd: p.cmd };
    G.order = [...G.order.filter(id => folk[id]), ...Object.keys(folk).filter(id => !G.order.includes(id)).sort()];
    // Two people with the same name: the second one gets a number.
    const taken = new Set(G.me ? [G.me.toLowerCase()] : []);
    for (const id of G.order) { const plain = folk[id].name; for (let n = 2; taken.has(folk[id].name.toLowerCase()); n++) folk[id].name = `${plain} ${n}`; taken.add(folk[id].name.toLowerCase()); }
    const ev = G.k?.ev;
    if (G.k?.cornered && team().length) {      // after a reload the seats are shared out once the phones are back
      const l = G.k.lounge; if (l.eyes.all || l.early) { l.eyes = shareOut(l.seats.length, hands()); l.early = false; }
      for (const id of Object.keys(l.eyes)) if (!team().includes(id)) reseat(l, id);
      for (const id of team()) if (awake(id)) lendEyes(l, id);
    }
    if (ev) for (const id of ev.hands.filter(x => !team().includes(x))) { rehome(ev, id, team()[0] || 'all'); if (modal === 'event') drawEvent(); }
    if (!folk[G.lead] && !(G.me && G.lead === 'me')) G.lead = G.me ? 'me' : G.order[0] || '';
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
    const now = team().join() + Object.values(folk).map(f => f.name).join();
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
  clearTimeout(movingTimer); moving = ''; clock = null; clearTimeout(strikeTimer); strikeTimer = 0;
  unlisten?.(); unlisten = null; clearTimeout(pushTimer); pushTimer = 0;
  forget(); G.k = null; way = ''; view = 'title'; modal = null; talk = null; save();
  if (left || !name) { draw(); return note(`${now.lead || 'Somebody else'} has the game now. You can close this page.`); }
  const id = 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''), n = Date.now();
  try { localStorage.setItem('last-seen-in-phone', JSON.stringify({ id, name, code: room, in: true, n })); } catch { /* private window: they can join again by hand */ }
  await put(room, id, { name, n }).catch(() => {});
  const u = new URL('phone.html', location.href); u.search = location.search; u.searchParams.set('r', room); location.href = u.href;
}
/** On our own phones, whoever opens the game leads, and plays along. Carat and Chorus know them by the same name. */
function leadAs(name) { G.me = G.myName = name; G.lead = 'me'; G.room ||= newCode(); try { localStorage.setItem('gameshow-name', name); sessionStorage.setItem('party-back', name); } catch { /* they type it again */ } save(); openRoom(); }
/** What the next phone needs to carry on. An emergency does not travel. */
const keepsake = () => ({ level: G.level, off: G.off, roles: G.roles, view: view === 'flight' ? 'city' : view, k: G.k && { ...G.k, ev: null, votes: {} } });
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
const rolesCard = () => (team().length > 1 ? `<details class="card" ${rolesOpen ?? way !== 'own' ? 'open' : ''}><summary>Who does what?</summary>${rolePicker(team().map(id => [id, nameOf(id)]), G.lead, G.roles)}</details>` : '');
let rolesOpen = null;
function teamPanel(full) {
  const t = team();
  return `<h2>${full ? 'The detectives' : 'Scan to join'}</h2><div class="join">${partyWait ? '<div class="qr wait" role="status" aria-label="Getting the code"></div>' : qr(joinUrl())}<ol><li>Point your phone camera at the code.</li><li>Type your name${shared() ? ' and take a selfie' : ''}.</li><li>${full ? 'You are in.' : 'The first to join leads, until you pick someone else.'}</li></ol></div>
    <p class="hand">${partyWait ? 'Getting the code…' : `No camera? Open ${esc(joinUrl().replace(/^https?:\/\//, '').replace(/\/?\?.*/, ''))} and type <b>${shared() ? party : G.room}</b>`}</p>
    <ul class="folk">${t.map(id => `<li><b>${esc(nameOf(id))}</b>${id === G.lead ? '<span>leads</span>' : ''}${full && id !== 'me' ? btn('kick', 'Remove', 'quiet', `data-id="${id}"`) : ''}</li>`).join('') || '<li>Waiting for the first player…</li>'}</ul>
    ${full ? rolesCard() : t.length ? `<p class="ready"><b>${esc(nameOf(G.lead))}</b>, pick who does what on your phone, then start the game when everyone is in.</p>` : ''}
    <div class="row">${G.me && t.length > 1 ? btn('going', 'I have to leave') : btn('nophones', full ? 'Carry on without phones' : 'Back')}</div>`;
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
    k.crossed.push(bad); g.nav = `You crossed out ${where(byId[bad])}. The thief is not there.`;
    note(`${nameOf(id)} crossed ${byId[bad].city} off the board.`); sfx.stamp();
  }
  if (what === 'inf' && !g.inf) {
    if (!onTrail()) g.inf = 'Coo. No thief ever came through here. Turn around.';
    else if (atEnd()) g.inf = tipAboutBird();
    else {
      const c = cluesFor(byId[k.route[k.idx + 1]]), told = k.spots.map(s => s.clue);
      g.inf = pick(c.easy.filter(t => !told.includes(t))) || pick([...c.medium, ...c.hard].filter(t => !told.includes(t))) || tipAboutBird();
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

/** A tap that came in from a phone. Only the lead runs the game; everyone may use their own gadgets. */
function obey(id, { act, d = {} }) {
  if (act === 'away') { lastHere[id] = 0; return passOn(id); }
  if (act === 'here' || id in lastHere) lastHere[id] = Date.now();
  if (act === 'here') { if (G.k?.cornered && team().includes(id) && lendEyes(G.k.lounge, id)) draw(); return; }
  if (act === 'ev') return d.n === G.k?.ev?.n && hit(id, +d.x);
  if (act === 'vote') return vote(id, d.id);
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
  if (act === 'arrest' && modal === 'lineup' && BIRDS.some(b => b.id === d.id)) return arrest(d.id);
  if (!inCity) return;
  if (act === 'ask' && G.k.spots[d.i]) { modal = null; return ACT.ask(d); }
  if (act === 'board' || act === 'lineup' || act === 'close') return ACT[act]();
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
  Object.assign(s, { ep: G.ep, hid: G.hid, party: called });      // whoever runs the case also says which shared code to follow, so a hand-over takes the phones along
  if (G.me) { Object.assign(s, { beat: Math.floor(Date.now() / 15000), move: moving, keep: keepsake() }); if (JSON.stringify(JSON.stringify(s)).length > 29000) delete s.keep; }
  return s;
}
function forPhones() {
  const k = G.k, t = team(), s = { view, modal, lead: G.lead, own: !!G.me, roles: G.roles, level: G.level, muted: isMuted(), folk: t.map(id => [id, nameOf(id)]), open: !!(k && !k.result), who: {} };
  if (!k || view === 'title') return s;
  const p = here();
  const th = look(p);
  Object.assign(s, { look: [th.a, th.b, th.hi], risk: danger(), stop: [k.idx + 1, k.route.length], alert, said: talk && view === 'city' ? { place: talk.spot.name, open: talk.open, lines: talk.lines, bye: talk.bye } : null, city: p.city, country: p.city === p.country ? '' : p.country, flag: flag(p.id), left: k.left, pct: Math.round(k.left / k.total * 100), cornered: !!k.cornered, atEnd: atEnd(), loot: k.loot, twist: twist() && [twist().name, twist().tell, twist().short], names: k.result ? both(crooks()) : '',
    spots: k.spots.map(x => [x.name, x.asked]), warrant: k.warrant, picks, result: k.result, thief: k.result ? k.thief : '',
    gates: k.board.map(id => [id, byId[id].city, byId[id].city === byId[id].country ? '' : byId[id].country, hoursTo(p, byId[id]), k.crossed.includes(id), RISK[risky(hoursTo(p, byId[id]))]]),
    next: k.notes.filter(n => n.kind === 'place' && n.leg === k.idx).map(n => n.text), about: k.notes.filter(n => n.kind === 'bird').map(n => n.text) });
  if (clock && (k.ev || k.cornered)) s.clock = { n: clock.n, t: clock.t, wait: k.ev ? INTRO : CALL, cut: (k.ev || k.lounge).cut || 0 };
  if (k.ev) s.ev = { n: k.ev.n, type: k.ev.type, who: Object.fromEntries(t.filter(id => id !== 'me').map(id => [id, pieceOf(k.ev, id)])) };
  if (k.cornered) Object.assign(s, { votes: flags(), lounge: { n: k.lounge.seats.length, out: empties(k.lounge), pair: !!k.mate, who: Object.fromEntries(t.filter(id => id !== 'me').map(id => [id, viewOf(k.lounge, id)])) } });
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
let shown = '', lastSaid = '', loungeWas = '';
const locked = () => modal === 'event' || modal === 'lounge';      // no way out but through
function draw(data) {
  const app = $('#app'), dlg = $('#modal');
  const key = view + (G.k ? G.k.at + G.k.flown.length : ''), html = SCREENS[view](data || {});
  app.classList.remove('in', 'fresh');
  if (view === 'city' && key === shown && $('.city')) {   // same city: swap the parts that change, and let the street keep moving
    const t = document.createElement('template'); t.innerHTML = html;
    for (const s of ['.bar', '.live', '.desk']) $(s).replaceWith(t.content.querySelector(s));
  } else app.innerHTML = html;
  const theme = G.k && ['brief', 'city', 'flight'].includes(view) ? look(here()) : null, st = document.body.style;
  for (const [n, v] of [['--tint', theme?.a], ['--go', theme?.a], ['--b', theme?.b], ['--pat', theme && pattern(theme)]]) v ? st.setProperty(n, v) : st.removeProperty(n);
  document.body.dataset.risk = danger();
  setMood(theme ? theme.key : 'home', theme ? G.k.at : 'home', danger());
  const said = talk ? G.k.at + talk.spot.name : '';
  if (said && said !== lastSaid) { void app.offsetWidth; app.classList.add('fresh'); const c = castOf(talk.spot.name); const told = speech(talk, c); sfx.babble(c.voice, told.words); app.classList.remove('hush'); clearTimeout(draw.t); draw.t = setTimeout(() => app.classList.add('hush'), told.ms + 200); }
  lastSaid = said;
  document.body.dataset.view = view;
  if (key !== shown) { shown = key; sfx.arrive(); scrollTo(0, 0); void app.offsetWidth; app.classList.add('in'); }
  if (view === 'flight') animatePlane(data);
  share();
  if (modal) {
    const y = dlg.open ? $('#sheet').scrollTop : 0;
    dlg.className = modal;
    const inside = MODALS[modal]();
    // The lounge stays as it is while people point, so nobody's slip is cut short.
    if (modal !== 'lounge' || inside !== loungeWas || !dlg.querySelector('.lastcall')) dlg.innerHTML = `<div id="sheet">${inside}</div>${locked() ? '' : btn('close', 'Close', 'x')}`;
    loungeWas = modal === 'lounge' ? inside : '';
    if (modal === 'lounge') { dress(dlg, sel, flags(), nameOf('me')); peeks(Date.now() - callFrom); }
    if (!dlg.open) dlg.showModal();
    $('#sheet').scrollTop = y;
  } else if (dlg.open) dlg.close();
  fit(); countHours(); tickTock();
}

/** On a big screen nobody scrolls, so shrink whatever is too tall until it fits. */
// Two columns: a big screen, or a phone on its side. The stylesheet uses the same two lines.
const SIDE = matchMedia('(min-width:640px) and (max-height:520px)'), WIDE = matchMedia('(min-width:1000px),(min-width:640px) and (max-height:520px)');
function fit() {
  // The speech bubble must never cover the name of the city.
  const says = $('.live blockquote'), sign = $('.sign');
  if (says && WIDE.matches) { says.style.zoom = ''; for (let z = .95; z >= .6 && says.getBoundingClientRect().top < sign.getBoundingClientRect().bottom + 8; z -= .05) says.style.zoom = z; }
  const shrink = (els, tooTall, least = .68) => { for (const e of els) e.style.zoom = ''; for (let z = .96; z >= least && tooTall(); z -= .04) for (const e of els) e.style.zoom = z; };
  const over = e => e.scrollHeight > e.clientHeight + 1, desk = $('.desk'), sheet = $('#sheet');
  // An emergency always fits, whatever the screen. The rest may scroll on a small one.
  if (sheet && modal && (WIDE.matches && !SIDE.matches || modal === 'event' || modal === 'lounge') && !['places', 'help', 'passport'].includes(modal)) shrink([sheet.firstElementChild], () => over(sheet));
  for (const c of document.querySelectorAll('.lineup .chip[aria-pressed=true]')) c.parentElement.scrollLeft = c.offsetLeft - c.parentElement.offsetLeft + c.offsetWidth + 70 - c.parentElement.clientWidth;
  if (!WIDE.matches) return;
  if (desk) shrink([...desk.children], () => over(desk), SIDE.matches ? .88 : .68);
  const cols = document.querySelectorAll(SIDE.matches ? '.setup, .hero, .brief .sheet' : '.setup, .hero, .end .sheet, .brief .sheet');
  if (cols.length) shrink(cols, () => document.documentElement.scrollHeight > innerHeight + 1);
}
addEventListener('resize', fit); document.fonts?.ready.then(fit);

/** Count the hours down instead of jumping. */
let hoursShown = null;
function countHours() {
  const el = $('#hrs'); if (!el) return;
  const from = hoursShown ?? G.k.left, to = G.k.left; hoursShown = to;
  if (calm || from === to) return;
  const t0 = performance.now(), step = now => {
    if (!el.isConnected) return;
    const f = Math.min(1, Math.max(0, now - t0) / 800), v = Math.round(from + (to - from) * (1 - (1 - f) ** 3));
    el.textContent = `${plural(v, 'hour')} left`;
    if (f < 1) requestAnimationFrame(step);
  };
  el.textContent = `${plural(from, 'hour')} left`; requestAnimationFrame(step);
}

function animatePlane({ from, to }) {
  const pts = arc(from, to), line = $('#line'), plane = $('#plane'), zoom = $('.flight .map').viewBox.baseVal.width / 1000, T = calm ? 1 : 2200, t0 = performance.now();
  const step = now => {
    if (!plane.isConnected) return;
    const f = Math.min(1, Math.max(0, (now - t0) / T)), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, i = Math.min(pts.length - 1, Math.round(e * (pts.length - 1)));
    const a = pts[Math.max(0, i - 1)], b = pts[i] === a ? pts[1] : pts[i];
    line.setAttribute('d', pathOf(pts.slice(0, i + 1)));
    const jump = Math.abs(b[0] - a[0]) > 200;
    if (!jump) plane.setAttribute('transform', `translate(${pts[i][0]} ${pts[i][1]}) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI}) scale(${zoom})`);
    if (f < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const LEADS = new Set(['ask', 'board', 'fly', 'arrest', 'go', 'start', 'resume', 'gate', 'grab', 'seat']);   // only the lead detective may do these
const MIN_PLACES = 8;
const ACT = {
  start() { readSetup(); if (pool().length < MIN_PLACES) return note(`Turn on at least ${MIN_PLACES} countries first.`); newCase(); save(); draw(); },
  resume() { readSetup(); G.left = false; save(); view = 'city'; if (G.k.cornered) lastCall(); draw(); },
  go() { view = 'city'; picks = {}; draw(); arrived(); },
  home() { view = 'title'; draw(); },
  quit() { G.left = true; clock = null; clearTimeout(strikeTimer); strikeTimer = 0; if (G.k) G.k.ev = null; view = 'title'; modal = null; save(); draw(); },
  ev(d) { const id = G.me ? 'me' : 'all', ev = G.k.ev; if (ev) hit(id, ev.type === 'jam' ? (ev.taps[id] || 0) + 1 : +d.x); },
  sound() { setMuted(!isMuted()); draw(); },
  ask(d) { const s = G.k.spots[d.i]; if (s.asked) { if (s.lines) { talk = { spot: s, lines: s.lines, open: pick(castOf(s.name).again), bye: '' }; lastSaid = ''; draw(); } } else ask(+d.i); },
  board() { if (strikeTimer) return strike(); sure = ''; modal = 'board'; draw(); }, passport() { modal = 'passport'; draw(); }, lineup() { modal = 'lineup'; draw(); },
  places() { readSetup(); modal = 'places'; draw(); }, help() { readSetup(); modal = 'help'; draw(); },
  close() { modal = null; draw(); }, team() { modal = 'team'; draw(); },
  phones() { readSetup(); if (!canPair) return note('Phones are not set up here yet. Play on this device for now.'); carried(way = 'phones'); G.room ||= newCode(); save(); openRoom(); draw(); },
  one() { carried(way = 'one'); draw(); },
  own() { if (!canPair) return note('Phones are not set up here yet. Play on this device for now.'); carried(way = 'own'); draw(); $('#myname')?.focus(); },
  nav() { gadget('me', 'nav', {}); }, inf() { gadget('me', 'inf', {}); }, time() { gadget('me', 'time', {}); }, answer(d) { gadget('me', 'time', d); },
  back() { carried(way = ''); draw(); },
  nophones() { if (G.me && team().length > 1) return ACT.going(); ACT.endall(); },
  going() { modal = 'going'; draw(); }, handto(d) { handTo(d.id); },
  endall() { closeRoom(); way = view === 'title' ? '' : 'one'; carried(way); modal = null; draw(); },
  role(d) { setRole(d.t, d.id); },
  kick(d) { kick(d.id); },
  gate() { if (atEnd() && !G.k.cornered) lastCall(); }, seat(d) { if (Date.now() < callFrom) return; sel = sel === d.id ? '' : d.id; draw(); }, grab(d) { grab(+d.id); }, vote(d) { vote('me', d.id); },
  fly(d) { tryFly(d.id); }, arrest(d) { arrest(d.id); },
  trait(d) { picks[d.t] = picks[d.t] === +d.v ? null : +d.v; draw(); },
  toggle(d) { G.off = G.off.includes(d.id) ? G.off.filter(x => x !== d.id) : [...G.off, d.id]; save(); draw(); },
  all(d) { G.off = G.off.filter(id => continent(byId[id]) !== d.g); save(); draw(); },
  none(d) { G.off = [...new Set([...G.off, ...ALL.filter(p => continent(p) === d.g).map(p => p.id)])]; save(); draw(); },
};
function readSetup() { const l = $('input[name=level]:checked'); if (l) G.level = l.value; save(); }
function note(t) { const n = $('#note'); n.textContent = t; try { n.hidePopover(); n.showPopover(); } catch { /* older browser: plain toast */ } n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 3500); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'), silent = music.asleep();
  music.wake();
  if (el?.dataset.act === 'sound' && silent && !isMuted()) return;      // the tap itself brought the sound back
  if (!el || busy || Date.now() < calmUntil || (el.dataset.act === 'ev' && e.detail)) return;      // emergencies answer to the finger going down, see below
  if (G.me && G.lead !== 'me' && LEADS.has(el.dataset.act) && !(el.dataset.act === 'ask' && G.k.spots[el.dataset.i].asked)) return note(`${nameOf(G.lead)} is leading. You can take over under ${view === 'title' ? 'Who does what' : 'Team'}.`);
  const key = `[data-act="${el.dataset.act}"]` + ['id', 'i', 't', 'v', 'g'].filter(a => el.dataset[a] != null).map(a => `[data-${a}="${el.dataset[a]}"]`).join('');
  ACT[el.dataset.act](el.dataset);
  const again = (modal ? $('#modal') : $('#app')).querySelector(key);
  if (again && again.focus) again.focus({ preventScroll: true });
});
// Off to another game: the phones wait in between, and the case can be picked up later.
document.addEventListener('click', e => {
  const a = e.target.closest('a.games');
  if (!a || !shared() || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); G.left = true; save(); partyDone().then(() => { location.href = a.href; });
});
// This screen is in use again after another tab had the phones: call them back.
document.addEventListener('pointerdown', e => { if (shared() && G.room && !e.target.closest('a.games')) callParty(); });
document.addEventListener('pointerdown', e => { const el = e.target.closest('[data-act=ev]'); if (el && !el.disabled) { music.wake(); ACT.ev(el.dataset); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#myname').value.trim();
  if (!name) return note('Type your name first.');
  leadAs(name); draw();
});
document.addEventListener('click', e => { const d = e.target.closest('summary')?.parentElement; if (d?.matches('details.card')) { rolesOpen = !d.open; setTimeout(fit, 50); } });
document.addEventListener('change', e => { if (e.target.closest('.setup')) readSetup(); });
document.addEventListener('mouseover', e => { const id = e.target.closest('.gate, .num')?.dataset.id; if (modal === 'board') document.querySelectorAll('#modal [data-id]').forEach(n => n.classList.toggle('hot', !!id && n.dataset.id === id)); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey || busy) return;
  const key = e.key.toLowerCase();
  if (key === 'm') return ACT.sound();
  if (view !== 'city') return;
  if (G.me && G.lead !== 'me') return;
  if (modal === 'board' && G.k.board[+key - 1]) return tryFly(G.k.board[+key - 1]);
  if (modal) return;
  if (G.k.spots[+key - 1]) ACT.ask({ i: +key - 1 });
  if (key === 'f') atEnd() ? ACT.gate() : ACT.board();
  if (key === 'l') ACT.lineup();
});
$('#modal').addEventListener('cancel', e => { e.preventDefault(); if (!locked()) ACT.close(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !locked()) ACT.close(); });

setInterval(() => { if (view !== 'title' || modal || calm) return; const box = $('.title .flapbox'); if (!box) return; $('#app').classList.remove('in'); box.outerHTML = flap(pick(ALL.filter(famous)).city, 'big'); $('.title .flap').classList.add('go'); }, 4200);
document.addEventListener('soundstate', () => { const b = $('.bar [data-act=sound]'); if (b) b.textContent = soundLabel(); });
goOutside();
sweep();
if (G.back) {       // carrying on for somebody who left
  const v = G.back; G.back = ''; save(); carried('own');
  try { sessionStorage.setItem('party-back', G.me); } catch { /* they type it again in the next game */ }
  if (G.k && v !== 'title') { view = v; if (v === 'city' && G.k.cornered) lastCall(); }
}
if (carryOn && canPair) { view = 'city'; if (G.k.cornered) lastCall(); }
if (G.room && carried() && carried() !== way) closeRoom();      // they chose another way to play since. The case itself stays
else if (G.room) carried(way);
if (G.room && canPair) openRoom(); else { G.room = ''; G.order = []; G.lead = ''; way = canPair ? carried() : ''; }
if (way === 'phones' && !G.room) ACT.phones();
if (way === 'own' && !G.me) { let name = ''; try { name = (localStorage.getItem('gameshow-name') || '').trim().slice(0, 16); } catch { /* they type it */ } if (name) leadAs(name); }
draw();
