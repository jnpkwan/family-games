import { BIRDS, bird } from './birds.js';
import { castOf, witness, speech } from './cast.js';
import { EVENTS } from './chaos.js';
import { LAND, BORDERS } from './map.js';
import { scene, skyOf } from './scenes.js';
import { look, pattern, air, passer, shadow, tumbleweed } from './worlds.js';
import { later, unlater, frame, ticks } from './still.js';
import { fitLine } from './lounge.js';
import { screenTall } from '../basics/screen.js';
import { rowed } from './faces.js';
import { byId, flag, where, plural, hoursTo, project, arc, pathOf } from './atlas.js';
// The screens everybody sees: the city, the flight, the big moments and the ending. The game draws them, and so does every phone when there is no big screen,
// so nobody gets less than the lead. Nothing here decides anything: each screen is given all it shows.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const btn = (act, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
export const flap = (text, cls = '') => { let i = 0; return `<div class="flapbox ${cls}"><div class="flap" style="--n:${Math.max(4, [...text].length)}" aria-label="${esc(text)}">${text.split(' ').map(w => `<span aria-hidden="true">${[...w].map(c => `<i style="--i:${i++}">${esc(c)}</i>`).join('')}</span>`).join(' ')}</div></div>`; };

function map({ dots = [], lines = '', extra = '', box = '0 20 1100 490' } = {}) {
  return `<svg class="map" viewBox="${box}" role="img" aria-label="World map"><path d="${LAND}" class="land"/><path d="${BORDERS}" class="borders"/>${lines}${dots.map(d => {
    const [x, y] = project(d.p.lat, d.p.lon);
    return `<g class="dot ${d.cls || ''}" ${d.act ? `data-act="${d.act}"` : ''} data-id="${d.p.id}"><circle cx="${x}" cy="${y}" r="${d.n ? 15 : 7}"/>${d.n ? `<text x="${x}" y="${y + 6}">${d.n}</text>` : ''}</g>`;
  }).join('')}${extra}</svg>`;
}
const trail = flown => flown.slice(1).map((id, i) => `<path class="trail" d="${pathOf(arc(byId[flown[i]], byId[id], 50))}"/>`).join('');

/** Numbers on the departures map must not sit on top of each other. */
function spread(list) {
  const pts = list.map(p => ({ p, xy: project(p.lat, p.lon) }));
  for (let r = 0; r < 60; r++) for (const a of pts) for (const b of pts) if (a !== b) {
    const dx = a.xy[0] - b.xy[0] || .1, dy = a.xy[1] - b.xy[1], d = Math.hypot(dx, dy);
    if (d < 34) { const m = (34 - d) / 2 / (d || 1); a.xy[0] += dx * m; a.xy[1] += dy * m; }
  }
  return pts;
}

/** Stop, hours, Pause and tools. v: {stop: [now, all], left, total, risk, hold, tools} */
export const barView = v => `<header class="bar"><div class="legs" role="img" aria-label="Stop ${v.stop[0]} of ${v.stop[1]}"><b>Stop ${v.stop[0]} of ${v.stop[1]}</b>${Array.from({ length: v.stop[1] }, (_, i) => `<i class="${i < v.stop[0] - 1 ? 'past' : i === v.stop[0] - 1 ? 'now' : ''}"></i>`).join('')}</div>
    <div class="clock r${v.risk}" role="status"><b id="hrs">${plural(v.left, 'hour')} left</b><span class="track"><span style="--from:${Math.round((hoursShown ?? v.left) / v.total * 100)}%;width:${Math.round(v.left / v.total * 100)}%"></span></span></div>
    ${v.hold}<div class="tools">${v.tools}</div></header>`;

/** The three witnesses, in person. Tap one and they step up and talk. v: {spots: [[place, asked, by whom]], said: {place, open, lines, bye}, hint, ask} */
export function witnesses(v) {
  const now = v.said ? v.spots.findIndex(s => s[0] === v.said.place) : -1, c0 = v.said && castOf(v.said.place), sp = v.said && speech(v.said, c0);
  return `<blockquote class="${v.said ? 'says' : 'quiet'}" style="--at:${now < 0 ? 1 : now};--pace:${v.said ? c0.voice[3] : 60}ms" aria-live="polite">${v.said ? sp.html : `<p class="clue">${v.hint}</p>`}</blockquote>
    <div class="folks">${v.spots.map(([place, asked, by], i) => { const c = castOf(place); return btn('ask', `<span class="body">${witness(c)}</span><span class="tag"><b>${esc(c.name)}</b>${esc(place)}<em>${asked === 'gone' ? 'Flew off' : asked ? (by ? `${esc(by)} asked` : 'Asked') : plural(v.ask, 'hour')}</em></span>`, `who ${c.mood} ${i === now ? 'speaker' : now < 0 ? '' : 'aside'} ${asked === 'gone' ? 'done flown' : asked ? 'done' : ''}`, `${asked === 'gone' ? 'disabled' : ''} data-i="${i}" style="--i:${i};--say:${i === now ? sp.ms : 0}ms" aria-label="Question ${esc(c.name)}, ${esc(place)}"`); }).join('')}</div>`;
}

/** The street and the notebook. v adds {at, fact, trace, title, crew, buttons, extra, twist, next, about, atEnd}. trace: what the thief left here, '' or 'shadow' or 'cold'. */
export function cityView(v) {
  const p = byId[v.at], fresh = t => (v.said?.lines.includes(t) ? 'class="new"' : ''), ul = a => `<ul>${a.map(t => `<li ${fresh(t)}>${esc(t)}</li>`).join('')}</ul>`;
  return `${barView(v)}<main class="city">
      <section class="stage"><div class="back" style="--sky:${skyOf(p)}">${scene(p)}${passer(look(p).go)}${air(look(p).air)}${v.trace === 'shadow' ? shadow() : v.trace ? tumbleweed : ''}</div>
        <div class="sign">${flap(p.city)}<p>${p.city === p.country ? '' : esc(p.country) + ' '}${flag(p.id)}</p></div>
        <div class="live">${witnesses(v)}</div>
      </section>
      <section class="desk" style="--say:${v.said ? speech(v.said, castOf(v.said.place)).ms : 0}ms"><div class="cloth"></div>
        <h2>${v.title}</h2>${v.crew || ''}
        ${v.buttons ? `<div class="row">${v.buttons}</div>` : ''}
        ${v.extra || ''}
        <div class="notes">${v.twist ? `<p class="twist"><b>${v.twist}</b></p>` : ''}<h3>Where next</h3>${v.next.length ? ul(v.next) : `<p>${v.atEnd ? 'Nowhere. They are at the airport, waiting for a flight out.' : 'No clues yet.'}</p>`}
          <h3>About the thief</h3>${v.about.length ? ul(v.about) : '<p>Nothing yet.</p>'}
          <h3>Good to know</h3><p class="know">${esc(v.fact || p.know[0])}</p></div>
      </section></main>`;
}

/** v: {at, loot, left, twist: [name, what it means], foot} */
export const briefView = v => `<main class="brief"><div class="pic" style="--sky:${skyOf(byId[v.at])}">${scene(byId[v.at])}${flap(byId[v.at].city)}</div>
    <section class="sheet"><h2>Someone has stolen ${esc(v.loot)}.</h2>
      <p>One of the Flyaways was seen leaving in a hurry. You have <b>${plural(v.left, 'hour')}</b> before the trail goes cold.</p>
      ${v.twist ? `<p class="twist"><b>${v.twist[0]}</b>${v.twist[1]}</p>` : ''}
      <p>Question witnesses to learn where the thief went next, and to pick up details about who it is.</p>
      <div class="row">${v.foot}</div></section></main>`;

/** from and to are places, h the hours, flown every stop so far. */
export function flightView({ from, to, h, flown }) {
  const pts = arc(from, to), [x, y] = pts[0];
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.min(1100, Math.max(420, (Math.max(...xs) - Math.min(...xs)) * 1.5, (Math.max(...ys) - Math.min(...ys)) * 3)), hh = w * 490 / 1100;
  const fit = (a, size, lo, hi) => Math.max(lo, Math.min(hi - size, (Math.max(...a) + Math.min(...a)) / 2 - size / 2));
  return `<main class="flight">${map({ box: `${fit(xs, w, 0, 1100)} ${fit(ys, hh, 20, 510) + hh * .1} ${w} ${hh}`, dots: [{ p: from }, { p: to, cls: 'to' }], lines: trail(flown).replace(/<path class="trail"[^>]*>$/, ''), extra: `<circle class="ping" cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="9"/><path id="line" class="line" d=""/><g id="plane" transform="translate(${x} ${y})"><path d="M20 0Q18-4 8-4L-4-18h-6l5 14h-9l-5-7h-4l3 11-3 11h4l5-7h9l-5 14h6L8 4q10 0 12-4z"/></g>` })}
    <div class="rush" aria-hidden="true">${[8, 30, 52, 74, 90].map((y, i) => `<svg viewBox="0 0 220 90" style="--y:${y}%;--i:${i};--s:${[1.5, .8, 1.9, 1, 1.7][i]}"><g fill="#fff"><ellipse cx="110" cy="62" rx="100" ry="24"/><circle cx="78" cy="44" r="32"/><circle cx="128" cy="36" r="36"/></g></svg>`).join('')}</div>
    <div class="caption">${flap(to.city)}<p>${plural(h, 'hour')} in the air</p></div></main>`;
  }

/** v: {result, birds, loot, left, behind (cities), route, legs, foot} */
export function endView(v) {
  const gang = v.birds.map(id => BIRDS.find(b => b.id === id)), ok = v.result === 'caught', names = esc(gang.map(b => b.name).join(' and '));
  const line = ok ? `${names} ${gang.length > 1 ? 'were' : 'was'} carrying ${esc(v.loot)}. It is all on its way home.` :
    !v.behind ? `${names} waved from the window seat, with ${esc(v.loot)} in the overhead locker.` : `The trail went cold. It was ${names}, and you were ${plural(v.behind, 'city').replace('citys', 'cities')} behind.`;
  return `<main class="end ${ok ? 'won' : 'gone'} ${v.crew ? 'team' : ''}" style="${v.crew ? rowed(v.size) : ''}"><section class="mug ${gang.length > 1 ? 'two' : ''}" style="--bg:${gang[0].bg}">${gang.map(b => bird(b)).join('')}${ok ? '<div class="cage" aria-hidden="true"></div>' + air('confetti', 46) : ''}<b class="stamp">${ok ? 'Caught' : 'Got away'}</b>${v.crew || ''}</section>
      <section class="sheet"><h2>${ok ? 'Case closed!' : 'So close.'}</h2><p>${line}</p>${ok ? `<p>${plural(v.left, 'hour')} to spare.</p>` : ''}
        <h3>The way they went</h3><ol class="way">${v.route.map((id, i) => `<li><b>${flag(id)} ${esc(where(byId[id]))}</b>${v.legs[i].map(c => `<span>${esc(c)}</span>`).join('')}</li>`).join('')}</ol>
        <div class="row">${v.foot}</div></section></main>`;
}

export const flyLabel = n => (n ? `Fly somewhere <small>${plural(n, 'vote')}</small>` : 'Fly somewhere');
/** v: {at, board, crossed, flown, next, sure, title, risk(hours), names: what the board shows, when it is broken}. When a team votes also {votes: {place: faces}, mine: my vote, say: how it stands, go: the place the lead can fly to} */
export const RISK = ['', 'Cuts it close', 'You would run out of time'];
export function boardView(v) {
  const from = byId[v.at], list = spread(v.board.map(id => byId[id])), act = v.votes ? 'way' : 'fly', lines = trail(v.flown) + list.map(d => `<path class="maybe" data-id="${d.p.id}" d="${pathOf(arc(from, d.p, 60))}"/>`).join(''), [hx, hy] = project(from.lat, from.lon);
  const marks = list.map((d, i) => { const [x, y] = d.xy, [a, b] = project(d.p.lat, d.p.lon); return `<path class="pin" d="M${a} ${b}L${x} ${y}"/><g class="dot num" data-act="${act}" data-id="${d.p.id}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 6}">${i + 1}</text></g>`; }).join('');
  const gate = (p, i) => { const h = hoursTo(from, p), out = v.crossed.includes(p.id), sure = v.sure === p.id, w = out ? 0 : v.risk(h); return btn(act, `<i>${out ? '×' : i + 1}</i><b>${esc(v.names?.[p.id] || p.city)}</b><span>${v.names || p.city === p.country ? '' : esc(p.country)}</span><em>${plural(h, 'hour')}</em>${w ? `<u class="w${w}">${sure ? 'Tap again to risk it' : RISK[w]}</u>` : ''}${v.votes?.[p.id] || ''}`, out ? 'gate crossed' : sure ? 'gate sure' : 'gate', `data-id="${p.id}" ${out ? 'disabled' : ''} ${v.votes ? `aria-pressed="${v.mine === p.id}"` : ''}`); };
  return `<div class="board"><h2>${v.title || 'Departures'}</h2>${map({ lines, extra: `<circle class="home" cx="${hx}" cy="${hy}" r="8"/>${marks}` })}
      <div class="gates">${list.map((d, i) => gate(d.p, i)).join('')}${v.votes ? `<div class="tally" role="status"><p>${esc(v.say)}</p>${v.go ? btn('fly', `Fly to ${esc(v.names?.[v.go.id] || v.go.city)}`, 'go wide', `data-id="${v.go.id}"`) : ''}</div>` : ''}</div>
      ${v.next.length ? `<ul class="recap">${v.next.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>`;
}

export const stampOf = p => `<div class="visa" style="--a:${look(p).a}"><i>${flag(p.id)}</i><b>${esc(p.country)}</b>${p.city === p.country ? '' : `<small>${esc(p.city)}</small>`}</div>`;
/* The big moments. Each is told as [what, details], so a phone can show the same one: only names and numbers travel, never a piece of page. Gives [html, class, milliseconds, colors]. */
const face = (id, title, text) => { const b = BIRDS.find(x => x.id === id) || BIRDS[0]; return [`<div class="unmask" style="--bg:${b.bg}">${bird(b)}</div><b>${title}</b><span>${esc(b.name)} ${text}</span>`, 'corner']; };
const MOMENTS = {
  strike: d => [`<b>${esc(EVENTS[d.type].name)}</b><span>The thief strikes back!</span>`, 'strike', 1500],
  settled: d => [d.won ? `<b>${esc(EVENTS[d.type].won)}!</b><span>${plural(+d.h, 'hour')} won back</span>` : `<b>Too slow!</b><span>${plural(+d.h, 'hour')} lost</span>`, `warn ${d.won ? 'w0' : 'w2'}`, 2300],
  call: d => [`<b>Last call!</b><span>${d.pair ? 'Both thieves are' : 'The thief is'} at the gate.</span>`, 'corner', 2400],
  one: d => [...face(d.id, 'One down!', 'is under arrest. Now find the other one.'), 3400],
  got: d => [...face(d.id, 'Got them!', 'is under arrest.'), 3300],
  wrong: d => [...face(d.id, 'Wrong bird!', `is only going on holiday. ${plural(+d.h, 'hour')} lost.`), 3500],
  warn: d => [`<b>${esc(d.title)}</b><span>${esc(d.text)}</span>`, `warn w${+d.level}`, 3600],
  arrive: d => { const p = byId[d.at], t = look(p); return [`<h2>${esc(t.hi)}</h2><b>${esc(t.native || p.city)}</b><span>${[t.native && t.native !== p.city && p.city, p.city !== p.country && p.country].filter(Boolean).map(esc).join(', ')}</span>${stampOf(p)}`, 'arrive', 2300, t]; },
};
/** A big moment on top of everything. It never blocks a tap. */
export function splash(what, details) {
  const [html, cls, ms, theme] = MOMENTS[what](details), el = $('#splash');
  try { el.hidePopover(); } catch { /* older browser: a plain layer */ }
  el.className = ''; el.innerHTML = `<div>${html}</div>`;
  el.style.cssText = theme ? `--a:${theme.a};--b:${theme.b};background-image:${pattern(theme)}` : '';
  void el.offsetWidth; el.className = `on ${cls}`;
  try { el.showPopover(); } catch { /* same */ }
  unlater(splash.t); splash.t = later(() => { el.className = ''; try { el.hidePopover(); } catch { /* same */ } }, ms);
}

/** On a big screen nobody scrolls, so shrink whatever is too tall until it fits. */
// Two columns: a big screen, or a phone on its side. The stylesheet uses the same two lines.
export const SIDE = matchMedia('(min-width:640px) and (max-height:520px)'), WIDE = matchMedia('(min-width:1000px),(min-width:640px) and (max-height:520px)');
export function fitIn(modal) {
  // The speech bubble must never cover the name of the city.
  const says = $('.live blockquote'), sign = $('.sign');
  if (says && WIDE.matches) { says.style.zoom = ''; for (let z = .95; z >= .6 && says.getBoundingClientRect().top < sign.getBoundingClientRect().bottom + 8; z -= .05) says.style.zoom = z; }
  const shrink = (els, tooTall, least = .68) => { for (const e of els) e.style.zoom = ''; for (let z = .96; z >= least && tooTall(); z -= .04) for (const e of els) e.style.zoom = z; };
  const over = e => e.scrollHeight > e.clientHeight + 1, desk = $('.desk'), sheet = $('#sheet');
  if (sheet && modal === 'lounge') fitLine(sheet, () => over(sheet));
  // An emergency always fits, whatever the screen. The rest may scroll on a small one.
  if (sheet && modal && (WIDE.matches && !SIDE.matches || modal === 'event' || modal === 'lounge') && modal !== 'places') shrink([sheet.firstElementChild], () => over(sheet));
  for (const c of document.querySelectorAll('.lineup .chip[aria-pressed=true]')) c.parentElement.scrollLeft = c.offsetLeft - c.parentElement.offsetLeft + c.offsetWidth + 70 - c.parentElement.clientWidth;
  if (!WIDE.matches) return clearBars();
  if (desk) shrink([...desk.children], () => over(desk), SIDE.matches ? .88 : .68);
  const cols = document.querySelectorAll(SIDE.matches ? '.setup, .hero, .brief .sheet' : '.setup, .hero, .end .sheet, .brief .sheet');
  if (cols.length) shrink(cols, () => document.documentElement.scrollHeight > screenTall() + 1);
}

/** Upright, one or two bars lie over the bottom of the street. The witnesses and their names stay above them: the birds get smaller, and then the country and the greeting make room. */
function clearBars() {
  const live = $('.live'), folks = $('.folks'), bar = $('.desk>.row') || $('.tabs'), stage = $('.stage'); if (!live || !folks || !bar) return;
  live.style.paddingBottom = ''; folks.style.removeProperty('--body'); stage.classList.remove('tight');
  const limit = bar.getBoundingClientRect().top - 4, foot = () => folks.getBoundingClientRect().bottom - 14 + scrollY, over = () => foot() > limit;
  if (!over()) return;
  live.style.paddingBottom = `${Math.ceil(parseFloat(getComputedStyle(live).paddingBottom) + Math.max(0, stage.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(stage).minHeight) - parseFloat(getComputedStyle(live).paddingBottom) - 14 - limit))}px`;
  for (const [tight, from, to] of [[false, 100, 76], [true, 100, 40]]) { stage.classList.toggle('tight', tight); for (let w = from; w >= to; w -= 4) { folks.style.setProperty('--body', `${w}%`); if (!over()) return; } }
}

/** Count the hours down instead of jumping. */
let hoursShown = null;
export const resetHours = () => { hoursShown = null; };
export function countHours(left) {
  const el = $('#hrs'); if (!el) return;
  const from = hoursShown ?? left, to = left; hoursShown = to;
  if (calm || from === to) return;
  const t0 = ticks(), step = now => {
    if (!el.isConnected) return;
    const f = Math.min(1, Math.max(0, now - t0) / 800), v = Math.round(from + (to - from) * (1 - (1 - f) ** 3));
    el.textContent = `${plural(v, 'hour')} left`;
    if (f < 1) frame(step);
  };
  el.textContent = `${plural(from, 'hour')} left`; frame(step);
}

export function animatePlane({ from, to }) {
  const pts = arc(from, to), line = $('#line'), plane = $('#plane'), zoom = $('.flight .map').viewBox.baseVal.width / 1000, T = calm ? 1 : 2200, t0 = ticks();
  const step = now => {
    if (!plane.isConnected) return;
    const f = Math.min(1, Math.max(0, (now - t0) / T)), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, i = Math.min(pts.length - 1, Math.round(e * (pts.length - 1)));
    const a = pts[Math.max(0, i - 1)], b = pts[i] === a ? pts[1] : pts[i];
    line.setAttribute('d', pathOf(pts.slice(0, i + 1)));
    const jump = Math.abs(b[0] - a[0]) > 200;
    if (!jump) plane.setAttribute('transform', `translate(${pts[i][0]} ${pts[i][1]}) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI}) scale(${zoom})`);
    if (f < 1) frame(step);
  };
  frame(step);
}

/** For whatever ends, restarts or hands over a game that others are in: the first tap only asks. True on the second one, unless it was a double tap. */
let asked = '', askedAt = 0;
export function twice(el, what, note) {
  const key = el.dataset.act + (el.dataset.id || ''), gone = Date.now() - askedAt;
  if (asked === key && gone < 4000) { if (gone < 400) return false; asked = ''; return true; }
  asked = key; askedAt = Date.now(); note(`Tap again to ${what}.`);
  if (!el.children.length) { const was = el.textContent; el.textContent = 'Tap again'; setTimeout(() => { if (el.textContent === 'Tap again') el.textContent = was; }, 4000); }
  return false;
}
