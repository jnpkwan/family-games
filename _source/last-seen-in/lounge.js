import { BIRDS, TRAITS, bagArt, wearArt } from './birds.js';
// LAST CALL, the ending: all ten birds wait at the gate in the same sort of coat, hat and moustache. Nobody can hide everything, so now and then
// a disguise slips and shows one of the bird's four details. Match the slips to the thief, then grab the right seat before the gate closes.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const GATE = [80, 60, 45];          // seconds until the gate closes, for easy, medium and hard
const SHOW = [2400, 1900, 1500];           // milliseconds one slip lasts
export const HOLD = 20;                    // extra seconds when the warrant names the right bird

/** Everybody takes a seat, and the seats are shared out over the people who are watching. gone holds birds who have already been grabbed. */
export function seatThem(watchers, gone = []) {
  const seats = mix(BIRDS.filter(b => !gone.includes(b.id))).map(b => ({ id: b.id, o: Math.floor(Math.random() * 32000), s: Math.random() < .5 ? 1 : 3, c: 0 }));
  mix(seats.map((_, i) => i % 5)).forEach((c, i) => { seats[i].c = c; });
  return { seats, eyes: shareOut(seats.length, watchers) };
}
/** Who watches which seats: {who: [seats]}. With more people than seats, some seats are watched twice. */
export function shareOut(n, watchers) {
  const crew = mix(watchers), eyes = Object.fromEntries(crew.map(id => [id, []]));
  if (crew.length > n) crew.forEach((id, i) => { eyes[id].push(i % n); });
  else for (let i = 0; i < n; i++) eyes[crew[Math.floor(i * crew.length / n)]].push(i);      // neighbours, so everybody has one corner of the lounge
  return eyes;
}
/** Somebody turned up late, or woke their phone: a second pair of eyes for whoever watches the most. */
export function lendEyes(l, id) {
  if (l.eyes[id]) return false;
  const most = Object.values(l.eyes).sort((a, b) => b.length - a.length)[0] || [];
  l.eyes[id] = [...most.slice(0, Math.max(1, Math.ceil(most.length / 2)))]; return true;
}
/** Somebody stopped watching: their seats go to whoever has the fewest. */
export function reseat(l, id) {
  const mine = l.eyes[id], left = Object.keys(l.eyes).filter(x => x !== id);
  if (!mine || !left.length) return false;
  delete l.eyes[id];
  for (const seat of mine) if (!left.some(x => l.eyes[x].includes(seat))) { const to = left.sort((a, b) => l.eyes[a].length - l.eyes[b].length)[0]; l.eyes[to] = [...l.eyes[to], seat].sort((a, b) => a - b); }
  return true;
}
/** What one screen needs to show the seats it watches: [seat, details, offset, step, coat]. Never says who the thief is. */
export const viewOf = (l, id) => (id === 'all' ? l.seats.map((_, i) => i) : l.eyes[id] || []).filter(i => !l.seats[i].out).map(i => { const g = l.seats[i]; return [i, BIRDS.find(b => b.id === g.id).t, g.o, g.s, g.c]; });

/** The slip on show at this moment: [detail, value], or null. The fewer seats on a screen, the quicker they come. */
function slip([t, o, step], ms, watching, level) {
  const every = 3200 + 480 * watching, x = ms + o, turn = Math.floor(x / every);
  if (ms < 0 || x % every > SHOW[level]) return null;
  const i = (turn * step + o) % 4; return [i, t[i], turn];
}

const COATS = [['#B48A58', '#7A5733'], ['#4A5F7E', '#2B3A50'], ['#7B7F5C', '#4C5037'], ['#94504E', '#5E2F2E'], ['#6B6078', '#423A4E']];
const SNACK = ['🥭', '🍿', '🥒', '🍩'], TRICK = ['🎵', '🃏', '👞', '😂'];
/** One traveller in disguise. Everybody has the same shape, so only a slip tells you anything. */
function traveller(c) {
  const [coat, dark] = COATS[c];
  return `<svg viewBox="0 0 200 240" aria-hidden="true"><path d="M88 206v22h-10m10 0h12M118 206v22h-10m10 0h12" fill="none" stroke="#E08A3C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M104 100q-34 2-42 44l-12 66q54 16 108 0l-12-66q-8-42-42-44z" fill="${coat}"/><path d="M104 118v98" stroke="${dark}" stroke-width="3"/><path d="M58 160q46 12 92 0l2 14q-48 12-96 0z" fill="${dark}"/><rect x="95" y="161" width="19" height="18" rx="4" fill="#E9C46A"/><circle cx="116" cy="136" r="4" fill="${dark}"/><circle cx="116" cy="196" r="4" fill="${dark}"/>
    <g class="mug"><circle cx="104" cy="74" r="29" fill="#5C6670"/><path d="M122 70l38 12-36 9z" fill="#E8A33D"/><path d="M118 90q12-10 20 0q10-8 18 2q-12 10-19 3q-9 9-19-5z" fill="#2B2320"/><path class="specs" d="M78 66h52" stroke="#14181C" stroke-width="5"/><rect class="specs" x="98" y="58" width="30" height="19" rx="8" fill="#14181C"/><path class="specs" d="M104 63l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <g class="lid"><ellipse cx="104" cy="52" rx="46" ry="9" fill="${dark}"/><path d="M76 51q-2-30 12-33q16 8 32 0q14 3 12 33q-28 9-56 0z" fill="${dark}"/><path d="M75 42q29 9 58 0v9q-29 9-58 0z" fill="${coat}"/></g>
    <path d="M70 104l34 22 34-22-8-12q-26 14-52 0z" fill="${dark}"/></g><g class="tell"></g></svg>`;
}
/** What peeks out when the disguise slips. */
const peek = (i, v) => [
  () => wearArt(v, 104, 110, 104, 74), () => `<g transform="translate(-2 -6) scale(1.06)">${bagArt(v)}</g>`,
  () => `<g class="crumbs" fill="#F7D774"><circle cx="150" cy="118" r="4"/><circle cx="166" cy="128" r="3"/><circle cx="142" cy="132" r="3"/></g><text x="138" y="106" font-size="54">${SNACK[v]}</text>`,
  () => (v === 2 ? `<text x="52" y="226" font-size="44">👞</text><text x="112" y="226" font-size="44">👞</text>` : `<text x="136" y="64" font-size="56">${TRICK[v]}</text>`),
][i]();
/** A small picture of one detail, for the wanted poster. */
const badge = (i, v) => (i > 1 ? `<i>${(i === 2 ? SNACK : TRICK)[v]}</i>` : `<svg viewBox="${i ? '0 166 66 66' : ['80 86 48 48', '74 46 60 44', '76 92 54 66', '58 20 92 50'][v]}" aria-hidden="true">${i ? bagArt(v) : wearArt(v, 104, 110, 104, 74)}</svg>`);
const WORDS = [['Bow tie', 'Goggles', 'Scarf', 'Straw hat'], ['Trunk', 'Backpack', 'Violin', 'Hatbox'], ['Mangoes', 'Popcorn', 'Pickles', 'Doughnuts'], ['Whistling', 'Card tricks', 'Dancing', 'Jokes']];

/**
 * The whole scene, the same on every screen.
 * mine: viewOf() for this screen. n: how many seats there are. act: what tapping a seat does ('seat' picks it, 'vote' points at it).
 * wanted: the id on the warrant. about: what the witnesses said. boss: who makes the arrest, when it is not you. big: a projector, where nobody slips. out: seats that are empty. pair: there are two thieves.
 */
export function loungeCard({ mine, n, out = [], pair, act, wanted, about, boss, big, level, fuse }) {
  const w = BIRDS.find(b => b.id === wanted), all = mine.length === n - out.length;
  const seat = i => `<b class="no">${i + 1}</b><em></em>`;
  return `<div class="lastcall" data-watching="${mine.length}" data-level="${level}">${fuse}
    <div class="brief-me"><h2>Last call!</h2><p>${big ? 'They are all in disguise. Watch your phones and shout the seat number!' : `${pair ? (out.length ? 'One down, one to go.' : 'Two of these are the thieves.') : 'One of these is the thief.'} Watch for disguises that slip${boss ? `, then tap the seat. ${esc(boss)} makes the arrest` : ''}.`}</p>
    ${w ? `<div class="wanted"><b>Wanted: ${esc(w.name)}</b><span>${TRAITS.map((t, i) => `<span>${badge(i, w.t[i])}${WORDS[i][w.t[i]]}</span>`).join('')}</span></div>` : about.length ? `<ul class="recap clues">${about.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>No clues about the thief. This will take a lucky guess.</p>'}</div>
    <div class="hall" data-n="${mine.length}">${mine.map(([i, t, o, s, c]) => `<button type="button" class="guest" data-act="${act}" data-id="${i}" ${big ? '' : `data-slip="${[t.join(''), o, s]}"`} style="--d:${o % 2600}ms" aria-label="Seat ${i + 1}">${traveller(c)}${seat(i)}</button>`).join('')}</div>
    ${all || act === 'vote' ? '' : `<div class="seats" role="group" aria-label="All the seats">${Array.from({ length: n }, (_, i) => `<button type="button" data-act="${act}" data-id="${i}" aria-label="Seat ${i + 1}" ${out.includes(i) ? 'disabled' : ''}>${seat(i)}</button>`).join('')}</div>`}
    ${act === 'seat' ? '<button type="button" class="go wide grab" data-act="grab" hidden></button>' : ''}</div>`;
}
/** Show who is picked and who points where, without redrawing anybody. flags is {seat: [names]}. */
export function dress(root, picked, flags, me) {
  for (const b of root.querySelectorAll(".lastcall [data-act=seat],.lastcall [data-act=vote]")) {
    const names = flags[b.dataset.id] || [], text = names.join(', '), em = b.querySelector('em');
    if (em.textContent !== text) em.textContent = text;
    b.classList.toggle('flag', !!names.length);
    b.setAttribute('aria-pressed', b.dataset.act === 'vote' ? names.includes(me) : String(picked) === b.dataset.id);
  }
  const g = root.querySelector('.grab'); if (!g) return;
  g.hidden = picked === ''; g.dataset.id = picked; g.textContent = `Grab number ${+picked + 1}`;
}
/** Run ten times a second: open and close the slips. ms counts from the moment the clock started. */
export function peeks(ms) {
  const l = document.querySelector(".lastcall"); if (!l) return;
  for (const g of l.querySelectorAll('.guest[data-slip]')) {
    const [t, o, s] = g.dataset.slip.split(','), now = slip([[...t].map(Number), +o, +s], ms, +l.dataset.watching, +l.dataset.level), key = now ? now.join('-') : '';
    if ((g.dataset.now || '') === key) continue;
    g.dataset.now = key; g.className = g.className.replace(/ ?slip\S*/g, '') + (now ? ` slip slip-${now[0]} slip-${now[0]}${now[1]}` : '');
    g.querySelector('.tell').innerHTML = now ? peek(now[0], now[1]) : '';
  }
}
