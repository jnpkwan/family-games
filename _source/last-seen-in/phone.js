import { goOutside } from '../outside.js';
import { BIRDS, TRAITS, bird } from './birds.js';
import { PLANET } from './planet.js';
import { castOf, witness, speech } from './cast.js';
import { eventCard, fuse, burn } from './chaos.js';
import { loungeCard, dress, peeks } from './lounge.js';
import { gadgetCards, rolePicker } from './gadgets.js';
import { cleanCode, put, del, sweep, listen, followParty, stayAwake } from './net.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const btn = (act, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const LEVELS = { easy: ['Window seat', 'Famous places, plain clues'], medium: ['Middle seat', 'More of the world'], hard: ['Baggage hold', 'Every country, no time to waste'] };

const KEY = 'last-seen-in-phone';
let me = { id: 'p' + Array.from({ length: 10 }, () => Math.floor(Math.random() * 36).toString(36)).join(''), name: '', code: '', in: false, n: 0 };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private window */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* same */ } };
const linked = cleanCode(new URLSearchParams(location.search).get('r'));
if (linked && linked !== me.code) { me.code = linked; me.in = false; }
// ?c= is the code that Passage shares with Carat and Chorus. Somebody who comes from there is on the team straight away.
let party = cleanCode(new URLSearchParams(location.search).get('c'));
let hopped = '';
if (party) try { hopped = (sessionStorage.getItem('party-name') || '').trim().slice(0, 16); sessionStorage.removeItem('party-name'); } catch { /* they type their name */ }

let toldLast = '', s = null, ok = false, wasIn = false, choice = '', level = '', stop = null, joinedAt = 0, last = '', shown = '', pctWas = 100;

function connect() {
  stop?.(); s = null; wasIn = false; joinedAt = Date.now();
  stop = listen(me.code, 'h', v => {
    let next = null;
    try { next = v ? JSON.parse(v) : null; } catch { return; }
    if (next) follow(s, next);
    if (next?.alert && next.alert.n !== heard) { if (heard != null || Date.now() - joinedAt > 3000) { note(`${next.alert.title}. ${next.alert.text}`, next.alert.level); navigator.vibrate?.(next.alert.level > 1 ? [120, 60, 120, 60, 260] : [90, 60, 90]); } heard = next.alert.n; }
    if (s?.ev && !next?.ev) calmUntil = Date.now() + 700;      // stray taps from the hammering
    s = next; heardAt = Date.now(); quiet = false;
    if (s?.party && cleanCode(s.party) === s.party && s.party !== party && me.in) { const u = new URL(location.href); u.searchParams.set('r', me.code); u.searchParams.set('c', s.party); history.replaceState(null, '', u); followCode(s.party); }
    if (party && s?.party === party) runner = s.hid;
    if (s?.move === me.id) return take();
    if (s?.clock && s.clock.n !== ticking.n) { ticking = { n: s.clock.n, from: Date.now() + s.clock.wait }; hammer = 0; navigator.vibrate?.([200, 80, 200]); }
    const mine = s?.folk.some(f => f[0] === me.id);
    if (mine && !wasIn) { wasIn = true; ping('here'); }
    if (mine) wasIn = true;
    else if (wasIn) return leave(s ? 'You were taken off the team. You can join again.' : 'That game has ended.');
    draw();
  }, now => { if (now !== ok) { ok = now; draw(); } });
  setTimeout(draw, 7000);
}
/** What a change on the big screen does to this phone. Only a new place, or something this player has to act on, may move the page: nobody loses their spot while reading. */
function follow(was, next) {
  if (next.view === 'brief') { marks = {}; read = 0; }
  if (!was) return;
  const moved = was.view !== next.view || was.city !== next.city || was.cornered !== next.cornered, L = next.lead === me.id;
  if (moved || was.modal !== next.modal || (was.lounge && was.clock?.cut !== next.clock?.cut)) choice = '';
  if (moved) tab = 'play';
  else if (L && was.modal !== next.modal) { if (next.modal === 'lineup') tab = 'suspects'; else if (next.modal === 'board' || was.modal === 'lineup' && tab === 'suspects') tab = 'play'; else return; }
  else return;
  scrollTo(0, 0);
}
function leave(why) { stop?.(); stop = null; s = null; me.in = false; wasIn = false; save(); draw(); if (why) note(why); }

/* Quick taps can overtake or replace each other on the way, so each one carries the last few along. The game skips those it has had. */
let taps = [];
async function tell(act, d, quietly) {
  const n = me.n = Math.max(Date.now(), me.n + 1); save();
  taps = [...taps.filter(t => n - t[0] < 4000), [n, act, { ...d }]].slice(-5);
  while (taps.length > 1 && JSON.stringify(taps).length > 290) taps.shift();
  try { await put(me.code, me.id, { name: me.name, n, cmd: JSON.stringify(taps) }, quietly); if (!quietly) navigator.vibrate?.(12); }
  catch { taps = taps.filter(t => t[0] !== n); if (!quietly) note('That did not go through. Tap again.'); }
}
function note(t, level = 0) { const n = $('#note'); n.textContent = t; n.className = level ? `alert w${level}` : ''; try { n.hidePopover(); n.showPopover(); } catch { /* older browser: plain toast */ } n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), level ? 5000 : 3500); }

// The game deals emergencies only to phones that are awake, so say so now and then, and say when this one locks.
const ping = act => { if (me.in && wasIn) tell(act, {}, true); };
setInterval(() => { if (!document.hidden) ping('here'); }, 20000);
document.addEventListener('visibilitychange', () => ping(document.hidden ? 'away' : 'here'));
const lead = () => s.lead === me.id, leadName = () => s.folk.find(f => f[0] === s.lead)?.[1] || 'The lead';
const list = (items, none) => (items.length ? `<ul class="clues">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${none}</p>`);

function joinScreen() {
  return `<main class="door"><h2>Join the detectives</h2><form class="join-form" id="join">
    <label><b>Your name</b><input id="name" maxlength="16" autocomplete="given-name" value="${esc(me.name)}"></label>
    <label><b>Four-letter code</b><input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(me.code)}"></label>
    <button class="go">Join</button></form><div class="world" aria-hidden="true"><div class="spin">${PLANET}${BIRDS.map((b, i) => `<div class="on" style="--i:${i}">${bird(b)}</div>`).join('')}</div></div></main>`;
}

/** Whoever is talking on the lead's screen talks here too. */
const talker = () => {
  if (!s.said || s.cornered) return '';
  const c = castOf(s.said.place), sp = speech(s.said, c);
  return `<section class="card talker" style="--pace:${c.voice[3]}ms"><div class="who speaker ${c.mood}">${witness(c)}</div><div><h3>${esc(c.name)}</h3>${sp.html}</div></section>`;
};
const gadgets = () => gadgetCards(s.who[me.id]);
let ticking = {}, hammer = 0, hammerTimer = 0, calmUntil = 0;
setInterval(() => { if (s?.clock) burn(Math.min(s.clock.t, ticking.from + s.clock.t - s.clock.cut - Date.now()), s.clock.t); }, 100);
/* The lead's phone runs the game. If they hand it over, or their phone goes quiet, it can carry on from here. */
let heardAt = Date.now(), quiet = false, taking = false;
function take() {
  if (taking || !s?.keep) return; taking = true;
  let old = {}; try { old = JSON.parse(localStorage.getItem('last-seen-in-v1') || '{}'); } catch { /* start clean */ }
  const { level, off, roles, k, view } = s.keep, mine = id => (id === me.id ? 'me' : id === 'me' ? '' : id);
  const next = { ...old, level, off, k, back: view, me: me.name, myName: me.name, room: me.code, order: s.folk.map(f => f[0]).filter(id => id !== 'me' && id !== me.id), lead: mine(s.lead) || 'me', last: {},
    roles: Object.fromEntries(Object.entries(roles || {}).map(([g, id]) => [g, mine(id)])), ep: (s.ep || 0) + 1, hid: Math.random().toString(36).slice(2, 10), was: me.id };
  try { localStorage.setItem('last-seen-in-v1', JSON.stringify(next)); } catch { taking = false; return note('This phone cannot take over in a private window.'); }
  stop?.(); me.in = false; save();
  const u = new URL('index.html', location.href); u.search = location.search; u.searchParams.delete('r'); u.searchParams.delete('c'); location.replace(u.href);
}
setInterval(() => {
  const q = !!(me.in && ok && s?.own && s.keep && !document.hidden && Date.now() - heardAt > 45000);
  if (q !== quiet) { quiet = q; draw(); if (q) navigator.vibrate?.([90, 60, 90]); }
}, 2000);
document.addEventListener('visibilitychange', () => { heardAt = Date.now(); });
const hostName = () => s.folk.find(f => f[0] === 'me')?.[1] || 'The lead';
const quietCard = () => (quiet ? `<section class="card gone"><h3>${esc(hostName())}'s phone has gone quiet</h3><p>The game was running on it. Carry on from this phone, and ${esc(hostName())} can join again later.</p>${btn('carry', 'Carry on from here', 'go wide')}</section>` : '');
let heard = null, rolesOpen = null;
/* In a city the phone has three pages: what to do now, the suspects, and the team. */
let tab = 'play', marks = {}, read = 0;
const SHORT = [['Bow tie', 'Goggles', 'Scarf', 'Straw hat'], ['Trunk', 'Backpack', 'Violin', 'Hatbox'], ['Mangoes', 'Popcorn', 'Pickles', 'Doughnuts'], ['Whistling', 'Card tricks', 'Dancing', 'Jokes']];
const tabs = () => `<nav class="tabs">${[['play', 'Play'], ['suspects', 'Suspects'], ['team', 'Team']].map(([id, t]) => btn('tab', t + (id === 'suspects' && s.about.length > read ? '<i aria-label="New clue"></i>' : ''), '', `data-id="${id}" aria-pressed="${tab === id}"`)).join('')}</nav>`;
/** The suspects. Tap what the witnesses noticed and the list shrinks. The lead's taps also show on the game's screen; everybody else's stay on their own phone. */
function suspects() {
  const L = lead(), on = L ? s.picks : marks, set = TRAITS.some((t, i) => on[i] != null), fits = b => TRAITS.every((t, i) => on[i] == null || b.t[i] === on[i]);
  const left = BIRDS.filter(fits), rows = [...left, ...BIRDS.filter(b => !fits(b) && b.id === choice)], out = BIRDS.filter(b => !rows.includes(b)), c = BIRDS.find(b => b.id === choice);
  const row = b => {
    const inside = `<span class="face" style="--bg:${b.bg}">${bird(b)}</span><span><b>${esc(b.name)}</b>${TRAITS.map((t, i) => (on[i] === b.t[i] ? `<em>${SHORT[i][b.t[i]]}</em>` : SHORT[i][b.t[i]])).join(', ')}${s.warrant === b.id ? '<u>On the warrant</u>' : ''}</span>`, cls = `pickrow ${fits(b) ? '' : 'out'}`;
    return L ? btn('choose', inside, cls, `data-id="${b.id}" aria-pressed="${choice === b.id}"`) : `<div class="${cls}">${inside}</div>`;
  };
  return `<section class="card flock">${list(s.about, 'No clues about the thief yet. Ask around.')}
    <h3>Tap what they noticed</h3><div class="noticed">${TRAITS.map((t, i) => `<div role="group" aria-label="${esc(t.label)}">${SHORT[i].map((v, j) => btn('trait', v, '', `data-t="${i}" data-v="${j}" aria-pressed="${on[i] === j}"`)).join('')}</div>`).join('')}</div>
    <h3>${!set ? 'All ten suspects' : !left.length ? 'Nobody fits. Check the clues.' : left.length === 1 ? 'Only one fits' : `${left.length} still fit`}</h3>
    <div class="fits">${rows.map(row).join('')}</div>
    ${out.length ? `<div class="ruled" role="img" aria-label="Ruled out: ${esc(out.map(b => b.name).join(', '))}">${out.map(b => `<span class="face" style="--bg:${b.bg}">${bird(b)}</span>`).join('')}</div>` : ''}
    ${L && c ? btn('arrest', `Write the warrant for ${esc(c.name)}`, 'go wide confirm') : ''}</section>`;
}

/** Last call: this phone watches its own seats. The lead picks one and grabs it, everybody else points. */
const lounge = () => `<section class="card">${loungeCard({ mine: s.lounge.who[me.id] || [], n: s.lounge.n, out: s.lounge.out, pair: s.lounge.pair, act: lead() ? 'seat' : 'vote', wanted: s.warrant, about: s.about, boss: lead() ? '' : leadName(), level: Math.max(0, Object.keys(LEVELS).indexOf(s.level)), fuse })}</section>`;
setInterval(() => { if (s?.lounge) peeks(Date.now() - ticking.from); }, 100);

function controls() {
  if (s.modal === 'board') return `<section class="card"><h3>Where to?</h3>${s.gates.map(([id, city, country, h, x, risk], i) => btn('choose', `<span><b>${i + 1}. ${esc(city)}</b>${esc(country)}${risk && !x ? `<u>${risk}</u>` : ''}</span><span class="hrs">${plural(h, 'hour')}</span>`, 'pickrow', `data-id="${id}" aria-pressed="${choice === id}" ${x ? 'disabled' : ''}`)).join('')}
    ${choice ? btn('fly', `Fly to ${esc(s.gates.find(g => g[0] === choice)?.[1] || '')}`, 'go wide confirm') : ''}${btn('close', 'Back to the city', 'wide')}</section>`;
  return `<section class="card"><h3>${s.atEnd ? 'The end of the trail' : 'Ask around'}</h3>${s.spots.map(([n, done], i) => btn('ask', `<span class="face">${witness(castOf(n))}</span><b>${esc(castOf(n).name)}<small>${esc(n)}</small></b><span>${done ? 'Hear again' : '2 hours'}</span>`, `spot ${done ? 'done' : ''}`, `data-i="${i}"`)).join('')}
    ${s.atEnd ? `<p>${s.warrant ? `On the warrant: <b>${esc(BIRDS.find(b => b.id === s.warrant).name)}</b>. If that is right, you get extra time at the gate.` : 'No warrant yet. The right name buys you extra time at the gate.'}</p>${btn('gate', 'Go to the gate', 'go wide')}` : btn('board', 'Fly somewhere', 'go wide')}</section>`;
}

const myName = () => s.folk.find(f => f[0] === me.id)?.[1] || me.name;
const departures = () => `<section class="card"><h3>Departures</h3><p>${esc(leadName())} is choosing. Which one fits the clues?</p>${s.gates.map(([, city, country, h, x], i) => `<div class="pickrow" ${x ? 'style="text-decoration:line-through;opacity:.5"' : ''}><span><b>${i + 1}. ${esc(city)}</b>${esc(country)}</span><span class="hrs">${plural(h, 'hour')}</span></div>`).join('')}</section>`;
function teamCard() {
  return `<section class="card"><h3>The team</h3><ul>${s.folk.map(([id, n]) => `<li>${esc(n)}${id === s.lead ? ', lead detective' : ''}</li>`).join('')}</ul>
    ${lead() && s.folk.length > 1 ? `<details class="who-does" ${rolesOpen ?? s.view === 'title' ? 'open' : ''}><summary>Who does what?</summary>${rolePicker(s.folk, s.lead, s.roles)}</details>` : ''}
    <div class="row">${lead() ? btn('sound', s.muted ? 'Turn sound on' : 'Turn sound off', 'quiet') + (s.view === 'title' ? '' : btn('home', 'Leave this case', 'quiet')) : btn('takelead', 'Take the lead', 'quiet')}${btn('leave', 'Leave the team', 'quiet')}</div></section>`;
}

// A redraw while a finger is down would swap the button out from under it and lose the tap, so it waits for the finger to lift.
let held = 0, owed = false;
const lift = () => { clearTimeout(held); held = setTimeout(() => { held = 0; if (owed) draw(); }, 40); };
document.addEventListener('pointerdown', () => { clearTimeout(held); held = setTimeout(lift, 900); }, true);
for (const e of ['pointerup', 'pointercancel']) document.addEventListener(e, lift, true);

function draw() {
  if (held && !s?.ev) { owed = true; return; }
  owed = false;
  const app = $('#app');
  let html;
  if (!me.in) html = joinScreen();
  else if (!s || !s.folk.some(f => f[0] === me.id)) {
    html = `<main><h2>Joining as ${esc(me.name)}…</h2><p>${Date.now() - joinedAt > 6500 ? `The game is not answering. Check that it is still open on the other screen, and that the code is ${esc(me.code)}.` : 'One moment.'}</p>${btn('leave', 'Change name or code')}</main>`;
  } else {
    const L = lead(), wait = t => `<section class="card"><p>${t}</p></section>`;
    let top = `<b>${esc(myName())}</b><span>${L ? 'Lead detective' : 'Detective'}</span>`, body = '', under = '', foot = '';
    if (s.view === 'title' || s.view === 'end') {
      const t = BIRDS.find(b => b.id === s.thief);
      if (s.view === 'end') body += `<section class="card"><h2>${s.result === 'caught' ? 'Case closed!' : 'They got away.'}</h2><p>${s.result === 'caught' ? `${esc(s.names || t.name)} ${/ and /.test(s.names) ? 'are' : 'is'} under arrest.` : `It was ${esc(s.names || t.name)}.`}</p></section>`;
      body += L ? `<section class="card"><h3>${s.view === 'end' ? 'Next case' : 'You are the lead detective. How hard?'}</h3>${s.view === 'title' && s.open ? btn('resume', 'Pick up the open case', 'go wide') : ''}
        ${Object.entries(LEVELS).map(([id, [n, d]]) => btn('level', `<span><b>${n}</b>${d}</span>`, 'pickrow', `data-id="${id}" aria-pressed="${(level || s.level) === id}"`)).join('')}${btn('start', s.view === 'end' ? 'Play again' : 'Start', s.view === 'title' && s.open ? 'wide' : 'go wide')}</section>` : wait(`${esc(leadName())} is the lead detective and will start the game. ${s.own ? 'Hang tight.' : 'Watch the big screen.'}`);
    } else if (s.view === 'brief') body += `<section class="card"><h2>Someone has stolen ${esc(s.loot)}.</h2>${s.twist ? `<p class="twist"><b>${s.twist[0]}</b>${s.twist[1]}</p>` : ''}${L ? btn('go', 'Start asking around', 'go wide') : `<p>Your gadget turns on as soon as you hit the streets.</p>`}</section>`;
    else if (s.view === 'flight') { top = `<b>In the air</b><span>${plural(s.left, 'hour')} left</span>`; body += wait(`Next stop, ${esc(s.city)}.`); }
    else {
      top = `<b>${esc(s.city)} ${s.flag}</b><span>${plural(s.left, 'hour')} left</span>`; under = `<p><span>Stop ${s.stop[0]} of ${s.stop[1]}</span><span>${esc(s.look[2])}</span></p>`;
      if (tab === 'suspects' || s.lounge) read = s.about.length;
      // Beside a big screen the witness talks up there. Without one, they talk on every phone.
      if (s.lounge) body += lounge();
      else if (tab === 'suspects') body += suspects();
      else if (tab === 'team') body += teamCard();
      else body += (s.own && !s.modal ? talker() : '') + (L ? controls() : s.modal === 'board' ? departures() : '') + gadgets() + `<section class="card">${s.twist ? `<p class="twist"><b>${s.twist[2]}</b></p>` : ''}<h3>Where next</h3>${list(s.next, s.atEnd ? 'Nowhere. They are at the airport, waiting for a flight out.' : 'No clues yet.')}</section>`;
      foot = s.lounge ? '' : tabs();
    }
    if (s.ev) { body = s.ev.who[me.id] ? `<section class="card">${eventCard(s.ev.type, s.ev.who[me.id])}</section>` : wait('An emergency! Shout ideas at the others.'); under = foot = ''; }
    html = `<header class="top r${s.risk || 0}"><p>${top}</p>${under}${s.view === 'city' ? `<span class="track"><span style="width:${s.pct}%"></span></span>` : ''}${ok ? '' : '<p>Reconnecting…</p>'}</header><main>${quietCard()}${body}${s.ev || s.view === 'city' ? '' : teamCard()}</main>${foot}`;
  }
  const st = document.body.style, l = me.in && s?.view !== 'title' && s?.look;
  for (const [k, v] of [['--tint', l?.[0]], ['--go', l?.[0]], ['--b', l?.[1]]]) v ? st.setProperty(k, v) : st.removeProperty(k);
  document.body.dataset.risk = (l && s.risk) || 0;
  // While somebody is hammering, only the bar moves.
  const bare = h => h.replace(/(class="force"><span style="width:)\d+/, '$1');
  if (s?.ev?.type === 'jam' && bare(html) === bare(last)) { app.querySelector('.force span').style.width = `${s.ev.who[me.id].p}%`; last = html; return; }
  const dressed = () => { if (s?.lounge) { dress(app, choice, s.votes || {}, myName()); peeks(Date.now() - ticking.from); } };
  if (html === last) return dressed();
  last = html; app.innerHTML = html; dressed();
  const talk = s?.said ? s.city + s.said.place + s.said.open : '';
  app.classList.toggle('fresh', !!talk && talk !== toldLast); toldLast = talk;
  const key = !me.in ? 'join' : s ? s.view + s.city + !!s.ev + !!s.cornered + (s.view === 'city' ? tab + (tab === 'play' ? s.modal : '') : '') : 'wait';
  if (key !== shown) { shown = key; app.querySelector('main').classList.add('in'); }
  const bar = app.querySelector('.track span'); if (bar) { bar.style.setProperty('--from', pctWas + '%'); pctWas = s.pct; }
}

const LOCAL = {
  // Hammering counts here and is sent in bunches, so no tap is lost on slow Wi-Fi.
  ev(d) {
    if (!s?.ev) return;
    const n = s.ev.n;
    if (s.ev.type !== 'jam') return tell('ev', { n, x: +d.x });
    hammer++; navigator.vibrate?.(8);
    hammerTimer ||= setTimeout(() => { hammerTimer = 0; if (s?.ev?.n === n) tell('ev', { n, x: hammer }); }, 300);
  },
  choose(d) { choice = choice === d.id ? '' : d.id; draw(); },
  seat(d) { choice = choice === d.id ? '' : d.id; draw(); },
  level(d) { level = d.id; draw(); },
  // The lead's line-up is on the game's screen too, so it opens and closes there with this page.
  tab(d) {
    if (d.id === tab) return scrollTo(0, 0);
    tab = d.id; choice = '';
    if (lead()) { if (tab === 'suspects') tell('lineup', {}); else if (s.modal === 'lineup') tell('close', {}); }
    scrollTo(0, 0); draw();
  },
  trait(d) {
    const on = lead() ? s.picks : marks, v = +d.v;
    if (lead()) { if (s.modal !== 'lineup') tell('lineup', {}); tell('trait', d); }
    on[d.t] = on[d.t] === v ? null : v; choice = ''; draw();
  },
  start() { tell('start', { level: level || s.level }); },
  fly() { tell('fly', { id: choice }); }, arrest() { tell('arrest', { id: choice }); },
  answer(d) { tell('time', { a: +d.a }); },
  carry() { take(); },
  leave() { del(me.code, me.id).catch(() => {}); leave(); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || Date.now() < calmUntil || (el.dataset.act === 'ev' && e.detail)) return;
  const { act, ...d } = el.dataset;
  LOCAL[act] ? LOCAL[act](d) : tell(act, d);
});
document.addEventListener('click', e => { const d = e.target.closest('summary')?.parentElement; if (d?.matches('.who-does')) rolesOpen = !d.open; });
document.addEventListener('pointerdown', e => { const el = e.target.closest('[data-act=ev]'); if (el && !el.disabled) LOCAL.ev(el.dataset); });
document.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#name').value.trim(), code = cleanCode($('#code').value);
  if (!name) return note('Type your name first.');
  if (code.length !== 4) return note('The code has four letters.');
  me.name = name; me.code = code; me.in = true; save(); stayAwake(); last = '';
  await tell('hello', {}); connect(); draw();
});
goOutside();
sweep();
if (linked && hopped) { me.name = hopped; me.in = true; tell('hello', {}, true); }
if (me.in) { connect(); stayAwake(); }
/* The shared code says where everybody goes next. A phone that joined with Passage's own code, or whose case was handed over, learns the code from the game itself. */
let left = false, unfollow = null, runner = '';      // runner: whose game the shared code belongs to
function followCode(code) {
  unfollow?.(); party = code;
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
      const u = new URL('../gameshow/', location.href); u.search = `?c=${code}`; location.replace(u.href);
    }, s?.own || !s ? 1200 : 0);
  });
}
if (party) followCode(party);
setInterval(() => { if (party && !left && me.in && s && !wasIn && !document.hidden) tell('hello', {}, true); }, 4000);   // the first hello got lost
draw();
