import { BIRDS, TRAITS, bagArt, wearArt } from './birds.js';
// LAST CALL, the ending: all ten birds wait at the gate at dusk, in coats, hats and moustaches that say nothing about who is inside. A light moves from
// one to the next, and whoever it finds fumbles and shows one of their four details. Match those to the thief, then grab the right seat before the gate closes.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const GATE = [80, 60, 45];          // seconds until the gate closes, for easy, medium and hard
const SHOW = [2700, 2200, 1800], BEAT = [1350, 1150, 1000];      // milliseconds the light stays on somebody, and until it finds the next one
export const HOLD = 20;                    // extra seconds when the warrant names the right bird

/** Everybody takes a seat, and the seats are shared out over the people who are watching. gone holds birds who have already been grabbed. */
export function seatThem(watchers, gone = []) {
  const seats = mix(BIRDS.filter(b => !gone.includes(b.id))).map(b => ({ id: b.id, o: Math.floor(Math.random() * 32000), s: Math.random() < .5 ? 1 : 3, c: 0, w: 0 }));
  mix(seats.map((_, i) => i % 5)).forEach((c, i) => { seats[i].c = c; });      // c is for phones that still have an older page
  mix(LOOKS.map((_, i) => i)).slice(0, seats.length).forEach((w, i) => { seats[i].w = w; });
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
/** What one screen needs to show the seats it watches: [seat, details, offset, step, coat, disguise]. Never says who the thief is. */
export const viewOf = (l, id) => (id === 'all' ? l.seats.map((_, i) => i) : l.eyes[id] || []).filter(i => !l.seats[i].out).map(i => { const g = l.seats[i]; return [i, BIRDS.find(b => b.id === g.id).t, g.o, g.s, g.c, lookOf(g, i)]; });
/** Which disguise somebody in a seat wears. */
export const lookOf = (g, i) => g.w ?? g.c + (i % 2) * 5;

/** What the light shows at this moment: [detail, value, turn], or null. The seats take turns, so it is never more than two or three at once. rank is this seat's place in the round. */
function slip([t, o, step], ms, rank, n, level) {
  const round = Math.max(BEAT[level] * n, SHOW[level] + 1300), x = ms - 400 - rank * round / n, turn = Math.floor(x / round);
  if (x < 0 || x - turn * round > SHOW[level]) return null;
  const i = (turn * step + o) % 4; return [i, t[i], turn];
}

// Ten disguises: coat, trim, cut, hat, glasses, moustache, height. They are dealt out by chance, so they never give anybody away.
const LOOKS = [
  ['#C89B62', '#6E4B2C', 0, 0, 0, 0, 1], ['#4F6FA5', '#22365C', 1, 1, 1, 1, .94], ['#A8484C', '#561F28', 2, 2, 0, 1, 1.03], ['#6F8F6A', '#33492F', 0, 3, 2, 2, .92], ['#7D669C', '#3B2B55', 1, 4, 1, 0, .98],
  ['#D07A4A', '#6B3218', 2, 1, 2, 2, .95], ['#3F8C8C', '#174646', 0, 2, 1, 2, 1.02], ['#8D8F99', '#3E404C', 2, 0, 2, 1, 1.04], ['#C66F8E', '#64283F', 1, 3, 0, 0, .93], ['#5A5F9E', '#262A55', 0, 4, 2, 1, .97],
];
const CUTS = [      // a trench coat with a belt, a cape, a double-breasted coat
  '<path class="c" d="M104 100q-34 2-42 44l-12 66q54 16 108 0l-12-66q-8-42-42-44z"/><path class="shade" d="M104 100q-34 2-42 44l-12 66q18 5 36 7q-8-60 18-117z"/><path class="k" d="M103 118h3v100h-3zM58 160q46 12 92 0l2 14q-48 12-96 0z"/><rect x="95" y="161" width="19" height="18" rx="4" fill="#E9C46A"/><rect class="k" x="100" y="166" width="9" height="8" rx="2"/>',
  '<path class="c" d="M104 102q-30 4-42 50l-16 58q58 18 116 0l-16-58q-10-46-42-50z"/><path class="shade" d="M104 102q-30 4-42 50l-16 58q18 6 38 8q-6-64 20-116z"/><path class="k" d="M104 102q-34 2-48 58q48 20 96 0q-12-56-48-58z"/><path class="c" d="M104 104q-28 4-40 50q40 15 80 0q-10-46-40-50z"/><circle cx="104" cy="132" r="5" fill="#E9C46A"/>',
  '<path class="c" d="M104 100q-36 2-42 46l-8 66q50 14 100 0l-8-66q-6-44-42-46z"/><path class="shade" d="M104 100q-36 2-42 46l-8 66q16 4 32 6q-6-62 18-118z"/><path class="k" d="M82 116l22 40 22-40 8 10-28 46v44h-4v-44L74 126z"/><g fill="#E9C46A"><circle cx="92" cy="176" r="4"/><circle cx="118" cy="176" r="4"/><circle cx="91" cy="194" r="4"/><circle cx="119" cy="194" r="4"/></g>',
];
const HATS = [      // fedora, bowler, top hat, flat cap, bucket hat
  '<ellipse class="k" cx="104" cy="52" rx="46" ry="9"/><path class="k" d="M76 51q-2-30 12-33q16 8 32 0q14 3 12 33q-28 9-56 0z"/><path class="c" d="M75 42q29 9 58 0v9q-29 9-58 0z"/>',
  '<path class="k" d="M74 51q-2-35 30-35t30 35q-30 8-60 0z"/><path class="c" d="M74 43q30 8 60 0v8q-30 8-60 0z"/><path class="k" d="M62 46q4 7 42 7t42-7q0 14-42 14t-42-14z"/>',
  '<path class="k" d="M80 51l-4-49q28 8 56 0l-4 49q-24 7-48 0z"/><path class="c" d="M79 38q25 7 50 0l-1 12q-24 7-48 0z"/><ellipse class="k" cx="104" cy="52" rx="42" ry="8"/>',
  '<path class="k" d="M72 54q-8-28 28-31q38-2 40 24q-34 14-68 7z"/><path class="c" d="M112 46q26-6 40 7q-20 8-42 3z"/><circle class="c" cx="104" cy="23" r="4"/>',
  '<path class="k" d="M84 22q20-6 40 0l5 24H79z"/><path class="c" d="M80 40q24 6 48 0l1 7H79z"/><path class="k" d="M79 45h50l13 14q-38 10-76 0z"/>',
];
const SPECS = [
  '<path d="M78 66h52" stroke="#0E1216" stroke-width="5"/><rect x="98" y="58" width="30" height="19" rx="8" fill="#0E1216"/><path d="M104 63h9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
  '<path d="M77 67h30" stroke="#0E1216" stroke-width="4"/><circle cx="114" cy="68" r="13" fill="#0E1216"/><path d="M107 63q4-5 9-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
  '<path d="M78 64h26" stroke="#0E1216" stroke-width="5"/><path d="M96 58q18 4 36-5q2 25-17 26q-16 0-19-21z" fill="#0E1216"/><path d="M104 65q5 2 10 1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
];
const TASH = [
  '<path d="M118 90q12-10 20 0q10-8 18 2q-12 10-19 3q-9 9-19-5z" fill="#2B2320"/>', '<path d="M116 86q20-8 38 2q2 14-8 16q-6-6-11-5q-7 7-14 4q-8-6-5-17z" fill="#4A3328"/>', '<path d="M118 88q10-5 18 2q10-6 17-1q8 0 9-8q6 14-7 16q-11 2-18-3q-9 5-19-6z" fill="#23262B"/>',
];
/** One traveller in disguise. Everybody has the same shape underneath, so only the light tells you anything. */
export function traveller(w, still = '') {
  const [c, k, cut, hat, specs, tash, tall] = LOOKS[w] || LOOKS[0];
  return `<svg viewBox="22 -2 164 236" aria-hidden="true" style="--c:${c};--k:${k}"><g class="tell back"></g><g transform="translate(104 230) scale(${tall}) translate(-104 -230)">
    <g class="feet" fill="none" stroke="#E08A3C" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M88 206v22h-10m10 0h12"/><path d="M118 206v22h-10m10 0h12"/></g><g class="coat">${CUTS[cut]}</g>
    <g class="mug"><g class="skin"><circle cx="104" cy="74" r="29" fill="#66717C"/><path d="M80 90q20 18 46 4q-10 14-24 14t-22-18z" fill="#525C66"/><path d="M122 70l38 12-36 9z" fill="#E8A33D"/><path d="M123 81l37 1-36 9z" fill="#C9822A"/></g><g class="tash">${TASH[tash]}</g><g class="specs">${SPECS[specs]}</g><g class="hat">${HATS[hat]}</g></g>
    <g class="collar"><path class="k" d="M70 102l34 24-6 6-34-20z"/><path class="k" d="M138 102l-34 24 6 6 34-20z"/><path class="k" d="M72 100q32 18 64 0l-32 26z"/></g><g class="tell front">${still}</g></g></svg>`;
}
// The things they eat and the things they cannot stop doing, drawn around 0,0.
const SNACK = [
  '<path d="M-20 5q-2-24 20-26q22 0 22 20t-22 22q-18 0-20-16z" fill="#F5A623"/><path d="M0-21q20 2 22 20q0 18-13 21q8-22-9-41z" fill="#E8562A" opacity=".8"/><path d="M0-20q5-14 20-11q-6 13-20 11z" fill="#3E9B57"/>',
  '<g fill="#FFF1C2"><circle cx="-11" cy="-8" r="8"/><circle cx="0" cy="-13" r="9"/><circle cx="11" cy="-8" r="8"/></g><g fill="#F7D774"><circle cx="-5" cy="-7" r="4"/><circle cx="7" cy="-12" r="3"/></g><path d="M-19-4h38l-6 28h-26z" fill="#fff"/><path d="M-12-4h7l1 28h-5zM5-4h7l-3 28h-5z" fill="#E0191F"/>',
  '<g transform="rotate(-38)"><rect x="-27" y="-11" width="54" height="22" rx="11" fill="#5E9E3E"/><path d="M-18-6q18-5 36 0" fill="none" stroke="#A6D27A" stroke-width="4" stroke-linecap="round"/><g fill="#3F7A2A"><circle cx="-14" cy="4" r="2.4"/><circle cx="-2" cy="2" r="2.4"/><circle cx="9" cy="5" r="2.4"/><circle cx="18" cy="1" r="2.4"/></g></g>',
  '<circle r="15" fill="none" stroke="#C98543" stroke-width="15"/><circle cy="-1.500" r="15" fill="none" stroke="#F28BAA" stroke-width="10.500"/><path d="M-15-7l4-4M-3-17l5 2M12-11l3 4M15 4l-4 4M-14 6l3 4M2 13l5-1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
];
const NOTE = '<path d="M-7 13V-16l20-5v29" fill="none" stroke="#FFD25E" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-13" cy="14" rx="9" ry="7" fill="#FFD25E"/><ellipse cx="7" cy="9" rx="9" ry="7" fill="#FFD25E"/>';
const SHOE = '<path d="M-19 6v-20h13q3 9 16 11q12 2 12 9v2h-41z" fill="#E0191F"/><path d="M-14-9h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-21 7h45v5h-45z" fill="#F7E3B5"/>';
const CARDS = [['#fff', '#E0191F', -26], ['#fff', '#1D1D1F', 0], ['#fff', '#E0191F', 26]].map(([a, b, r], i) => `<g class="card${i}" style="--r:${r}deg"><rect x="-11" y="-24" width="22" height="32" rx="4" fill="${a}" stroke="#C9CDD6"/><path d="M0-17q9 9 5 13q-3 3-5 0q-2 3-5 0q-4-4 5-13z" fill="${b}"/></g>`).join('');
const JOKE = '<path d="M-26-24h52q8 0 8 8v20q0 8-8 8h-28l-14 13 1-13h-11q-8 0-8-8v-20q0-8 8-8z" fill="#fff"/><text x="0" y="3" text-anchor="middle" font-size="24" font-weight="800" letter-spacing="-1" fill="#1D1D1F">HA!</text>';
const TRICK = [NOTE, CARDS, SHOE, JOKE];
const at = (x, y, art, z = 1) => `<g transform="translate(${x} ${y}) scale(${z})">${art}</g>`;
const ARM = art => `<g class="arm">${at(178, 84, art, 1.15)}<path class="k" d="M128 122q20 4 34-14l12 10q-18 28-48 22z"/><path class="c" d="M126 118q18 4 30-12l12 10q-16 26-44 20z"/><circle cx="168" cy="109" r="8" fill="#66717C"/></g>`;
/** What shows when the light finds somebody. */
const peek = (i, v) => [
  () => `<g class="wear w${v}">${wearArt(v, 104, v === 3 ? 74 : 112, 104, 74)}</g>`, () => `<g class="bag" transform="translate(6 -2) scale(1.04)"><g>${bagArt(v)}</g></g>`,
  () => ARM(SNACK[v]),
  () => [() => [[158, 52, .8], [176, 30, 1], [152, 12, .7]].map(([x, y, z], n) => at(x, y, `<g class="note" style="--n:${n}">${NOTE}</g>`, z)).join(''), () => ARM(CARDS), () => `<g class="shoes"><g>${at(86, 222, SHOE, .8)}</g><g>${at(120, 222, SHOE, .8)}</g></g>`, () => at(160, 34, `<g class="joke">${JOKE}</g>`, 1.05)][v](),
][i]();
/** A small picture of one detail, for the wanted poster. */
const badge = (i, v) => `<svg viewBox="${i > 1 ? '-32 -34 64 64' : i ? '0 166 66 66' : ['80 86 48 48', '74 46 60 44', '76 92 54 66', '58 20 92 50'][v]}" aria-hidden="true">${i > 1 ? (i === 2 ? SNACK : TRICK)[v] : i ? bagArt(v) : wearArt(v, 104, 110, 104, 74)}</svg>`;
const WORDS = [['Bow tie', 'Goggles', 'Scarf', 'Straw hat'], ['Trunk', 'Backpack', 'Violin', 'Hatbox'], ['Mangoes', 'Popcorn', 'Pickles', 'Doughnuts'], ['Whistling', 'Card tricks', 'Dancing', 'Jokes']];

/**
 * The whole scene, the same on every screen.
 * mine: viewOf() for this screen. n: how many seats there are. act: what tapping a seat does ('seat' picks it, 'vote' points at it).
 * wanted: the id on the warrant. about: what the witnesses said. boss: who makes the arrest, when it is not you. big: a projector, where nobody slips. out: seats that are empty. pair: there are two thieves.
 */
export function loungeCard({ mine, n, out = [], pair, act, wanted, about, boss, big, level, fuse }) {
  const w = BIRDS.find(b => b.id === wanted), all = mine.length === n - out.length, [wide, tall] = rowsOf(mine.length);
  const seat = i => `<b class="no">${i + 1}</b><em></em>`, turns = [...mine].sort((a, b) => a[2] - b[2]).map(g => g[0]);
  const breaks = (rows, k, cls) => rows.slice(0, -1).some((_, r) => rows.slice(0, r + 1).reduce((x, y) => x + y) === k) ? `<i class="turn ${cls}"></i>` : '';
  return `<div class="lastcall" data-watching="${mine.length}" data-level="${level}">${fuse}
    <div class="brief-me"><h2>Last call!</h2><p>${big ? 'They are all in disguise. Watch your phones and shout the seat number!' : `${pair ? (out.length ? 'One down, one to go.' : 'Two of these are the thieves.') : 'One of these is the thief.'} Watch what the light gives away${boss ? `, then tap the seat. ${esc(boss)} makes the arrest` : ''}.`}</p>
    ${w ? `<div class="wanted"><b>Wanted: ${esc(w.name)}</b><span>${TRAITS.map((t, i) => `<span>${badge(i, w.t[i])}${WORDS[i][w.t[i]]}</span>`).join('')}</span></div>` : about.length ? `<ul class="recap clues">${about.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p>No clues about the thief. This will take a lucky guess.</p>'}</div>
    <div class="hall ${big ? 'far' : ''}" style="--wide:${Math.max(...wide)};--tall:${Math.max(...tall)}" data-wide="${wide.length}" data-tall="${tall.length}">${GATEWAY}${mine.map(([i, t, o, s, c, look], k) => `${breaks(wide, k, 'wider')}${breaks(tall, k, 'taller')}<button type="button" class="guest" data-act="${act}" data-id="${i}" ${big ? '' : `data-slip="${[t.join(''), o, s, turns.indexOf(i)]}"`} style="--d:${o % 4600}ms;--i:${k}" aria-label="Seat ${i + 1}"><i class="beam"></i><i class="ring"></i><span class="art">${traveller(look ?? c)}</span>${seat(i)}</button>`).join('')}</div>
    ${all || act === 'vote' ? '' : `<div class="seats" role="group" aria-label="All the seats">${Array.from({ length: n }, (_, i) => `<button type="button" data-act="${act}" data-id="${i}" aria-label="Seat ${i + 1}" ${out.includes(i) ? 'disabled' : ''}>${seat(i)}</button>`).join('')}</div>`}
    ${act === 'seat' ? '<button type="button" class="go wide grab" data-act="grab" hidden></button>' : ''}</div>`;
}
// How they stand: [on a wide screen, on a phone], in rows from back to front.
const rowsOf = n => [[[], [1], [2], [3], [4], [5], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5]][n] || [n], [[], [1], [2], [3], [2, 2], [3, 2], [3, 3], [3, 4], [4, 4], [3, 3, 3], [3, 4, 3]][n] || [n]];
/** The window onto the runway at dusk. */
const GATEWAY = `<div class="gateway" aria-hidden="true"><svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="gw-dusk" x2="0" y2="1"><stop stop-color="#0D1440"/><stop offset=".45" stop-color="#3B2F73"/><stop offset=".75" stop-color="#B4527A"/><stop offset="1" stop-color="#FFA868"/></linearGradient><radialGradient id="gw-sun"><stop stop-color="#FFE2A8"/><stop offset=".3" stop-color="#FFB870" stop-opacity=".7"/><stop offset="1" stop-color="#FF9A62" stop-opacity="0"/></radialGradient></defs>
  <rect width="1200" height="420" fill="url(#gw-dusk)"/><circle cx="760" cy="372" r="250" fill="url(#gw-sun)"/><circle cx="760" cy="352" r="44" fill="#FFEBC2"/><g fill="#fff">${[[80, 60], [190, 130], [290, 40], [405, 96], [520, 34], [640, 84], [745, 30], [880, 100], [985, 48], [1100, 110], [1160, 30], [340, 170], [930, 180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3 * .7}" opacity="${.45 + i % 3 * .2}"/>`).join('')}</g>
  <path d="M0 372q90-34 190-18t210-14 230 16 250-20 320 24v60H0z" fill="#4A2A5E" opacity=".75"/><path d="M968 384l6-130h-14l-6-34h60l-6 34h-14l6 130z" fill="#2A1C48"/><path d="M958 226h52l-3 20h-46z" fill="#FFD98A"/><circle class="beacon" cx="984" cy="210" r="6" fill="#FF4B4B"/>
  <path d="M0 384h1200v36H0z" fill="#241A42"/><g fill="#FFD25E">${Array.from({ length: 20 }, (_, i) => `<circle class="lamp" style="--n:${i}" cx="${30 + i * 60}" cy="398" r="3.500"/>`).join('')}</g></svg>
  <svg class="takeoff" viewBox="0 0 160 60"><path d="M8 36q-4-6 4-8l96-6q26 0 42 14-10 8-36 8H34q-18 0-26-8z" fill="#EDEBFA"/><path d="M10 30L2 6h12l20 22zM70 34l-30 22h14l44-22z" fill="#E0191F"/><path d="M46 31h70" stroke="#3B2F73" stroke-width="4" stroke-dasharray="4 5"/></svg><i class="panes"></i></div>`;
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
/** Run ten times a second: move the light. ms counts from the moment the clock started. */
export function peeks(ms) {
  const l = document.querySelector(".lastcall"); if (!l) return;
  l.classList.toggle('early', ms < -500);      // they come in when the big words have gone
  for (const g of l.querySelectorAll('.guest[data-slip]')) {
    const [t, o, s, rank] = g.dataset.slip.split(','), now = slip([[...t].map(Number), +o, +s], ms, +rank, +l.dataset.watching, +l.dataset.level), key = now ? now.join('-') : '';
    if ((g.dataset.now || '') === key) continue;
    g.dataset.now = key; g.className = g.className.replace(/ ?slip\S*/g, '');
    if (!now) continue;      // what they showed stays in the drawing, so it can slide back out of sight
    const [i, v] = now; g.querySelector('.back').innerHTML = i === 1 ? peek(i, v) : ''; g.querySelector('.front').innerHTML = i === 1 ? '' : peek(i, v);
    void g.offsetWidth; g.classList.add('slip', `slip-${i}`, `slip-${i}${v}`);
  }
}
