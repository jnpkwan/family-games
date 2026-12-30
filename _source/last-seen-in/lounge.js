import { BIRDS, TRAITS, bird, bagArt, wearArt } from './birds.js';
// LAST CALL, the ending: a few of the Flyaways stand at the gate at dusk, in plain sight, with what is known about each of them written underneath.
// Nothing moves and nothing hides. The clues from the trail say which one it is; whoever leads makes the arrest.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const GATE = [120, 100, 80];        // seconds until the gate closes, for easy, medium and hard: time to talk it over
const STAND = [4, 5, 6];                   // how many suspects stand there

/**
 * Who stands at the gate: the thief (or both), whoever is on the warrant, and others. On medium and hard the others are the ones most like the thief,
 * so one or two clues are not enough. cleared holds birds who were already sent away.
 */
export function lineUp(level, thieves, warrant, cleared = []) {
  const t = thieves.map(id => BIRDS.find(b => b.id === id).t), like = b => Math.max(...t.map(x => TRAITS.filter((_, i) => x[i] === b.t[i]).length));
  const rest = mix(BIRDS.filter(b => !thieves.includes(b.id) && !cleared.includes(b.id)));
  if (level) rest.sort((a, b) => like(b) - like(a));
  rest.sort((a, b) => (b.id === warrant) - (a.id === warrant));
  const n = Math.min(6, STAND[level] + thieves.length - 1);
  return { still: true, seats: mix([...thieves, ...rest.slice(0, n - thieves.length).map(b => b.id)]).map(id => ({ id })), cut: 0 };
}
/** What the phones get: [bird, what became of it]. It never says who the thief is. */
export const lineOf = l => l.seats.map(s => [s.id, s.out || '']);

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
/** A small picture of one detail. */
const badge = (i, v) => `<svg viewBox="${i > 1 ? '-32 -34 64 64' : i ? '0 166 66 66' : ['80 86 48 48', '74 46 60 44', '76 92 54 66', '58 20 92 50'][v]}" aria-hidden="true">${i > 1 ? (i === 2 ? SNACK : TRICK)[v] : i ? bagArt(v) : wearArt(v, 104, 110, 104, 74)}</svg>`;
const WORDS = [['Bow tie', 'Goggles', 'Scarf', 'Straw hat'], ['Trunk', 'Backpack', 'Violin', 'Hatbox'], ['Mangoes', 'Popcorn', 'Pickles', 'Doughnuts'], ['Whistling', 'Card tricks', 'Dancing', 'Jokes']];

const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
/**
 * The whole scene, the same on every screen.
 * line: lineOf(). team: tapping a suspect is a vote, otherwise it picks one. lead: this player makes the arrest. warrant: the id on the warrant.
 * about: what the witnesses said. pair: there are two thieves. hush: the witnesses whispered, so everybody knows something else.
 */
export function loungeCard({ line, pair, team, lead, warrant, about, hush, fuse }) {
  const left = line.filter(x => !x[1]).length, one = line.some(x => x[1] === 'caught');
  const who = pair && !one ? `Two of these ${COUNT[left]} are the thieves.` : left === 1 ? 'Only one is left.' : `One of these ${COUNT[left]} is ${pair ? 'the other thief' : 'the thief'}.`;
  return `<div class="lastcall">${fuse}
    <div class="brief-me ${hush ? 'hush' : ''}"><h2>Last call!</h2><p>${who} <span class="ask">Who fits your clues?</span></p>
    ${about.length ? `<ul class="recap clues">${about.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : hush ? '' : '<p>No clues about the thief. This will take a lucky guess.</p>'}${hush ? '<p><b>Everybody heard something different. Tell each other what you know!</b></p>' : ''}</div>
    <div class="hall" style="--n:${line.length};--half:${Math.ceil(line.length / 2)}">${GATEWAY}${line.map(([id, out], i) => {
    const b = BIRDS.find(x => x.id === id);
    return `<button type="button" class="guest ${out}" data-act="${team ? 'vote' : 'seat'}" data-id="${i}" data-name="${esc(b.name)}" style="--i:${i}" ${out ? 'disabled' : ''}><i class="beam"></i><span class="art"><i class="ring"></i>${bird(b)}</span><em></em>
      <b class="name">${esc(b.name)}</b>
      <span class="facts">${TRAITS.map((t, k) => `<span>${badge(k, b.t[k])}${WORDS[k][b.t[k]]}</span>`).join('')}</span>${out ? `<span class="mark">${out === 'caught' ? 'Caught' : 'Innocent'}</span>` : warrant === id ? '<span class="mark on">On your warrant</span>' : ''}</button>`;
  }).join('')}</div>
    <div class="deed">${team ? '<p class="tally" role="status"></p>' : ''}${lead ? '<button type="button" class="go wide grab" data-act="grab" hidden></button>' : ''}</div></div>`;
}
/** On an upright phone everybody has to be on the screen at once. over() says if that's too much: first the birds get smaller, and then the suspects stand one to a row. */
export function fitLine(root, over) {
  const box = root.querySelector('.lastcall'), hall = box?.querySelector('.hall'); if (!hall) return;
  hall.classList.remove('rows'); box.querySelector('.brief-me')?.classList.remove('brisk', 'bare'); hall.style.removeProperty('--bird');
  if (!matchMedia('(max-width:699px) and (orientation:portrait)').matches || !over()) return;
  const small = (from, to) => { for (let b = from; b >= to; b -= 4) { hall.style.setProperty('--bird', `${b}px`); if (!over()) return true; } return false; };
  if (small(hall.querySelector('.art').offsetWidth - 4, 60)) return;
  hall.classList.add('rows'); const said = box.querySelector('.brief-me');
  for (const less of ['', 'brisk', 'bare']) { if (less) said.classList.add(less); if (small(72, less === 'bare' ? 36 : 44)) return; }
}
/** The window onto the runway at dusk. */
const GATEWAY = `<div class="gateway" aria-hidden="true"><svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="gw-dusk" x2="0" y2="1"><stop stop-color="#0D1440"/><stop offset=".45" stop-color="#3B2F73"/><stop offset=".75" stop-color="#B4527A"/><stop offset="1" stop-color="#FFA868"/></linearGradient><radialGradient id="gw-sun"><stop stop-color="#FFE2A8"/><stop offset=".3" stop-color="#FFB870" stop-opacity=".7"/><stop offset="1" stop-color="#FF9A62" stop-opacity="0"/></radialGradient></defs>
  <rect width="1200" height="420" fill="url(#gw-dusk)"/><circle cx="760" cy="372" r="250" fill="url(#gw-sun)"/><circle cx="760" cy="352" r="44" fill="#FFEBC2"/><g fill="#fff">${[[80, 60], [190, 130], [290, 40], [405, 96], [520, 34], [640, 84], [745, 30], [880, 100], [985, 48], [1100, 110], [1160, 30], [340, 170], [930, 180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.6 + i % 3 * .7}" opacity="${.45 + i % 3 * .2}"/>`).join('')}</g>
  <path d="M0 372q90-34 190-18t210-14 230 16 250-20 320 24v60H0z" fill="#4A2A5E" opacity=".75"/><path d="M968 384l6-130h-14l-6-34h60l-6 34h-14l6 130z" fill="#2A1C48"/><path d="M958 226h52l-3 20h-46z" fill="#FFD98A"/><circle class="beacon" cx="984" cy="210" r="6" fill="#FF4B4B"/>
  <path d="M0 384h1200v36H0z" fill="#241A42"/><g fill="#FFD25E">${Array.from({ length: 20 }, (_, i) => `<circle class="lamp" style="--n:${i}" cx="${30 + i * 60}" cy="398" r="3.500"/>`).join('')}</g></svg>
  <svg class="takeoff" viewBox="0 0 160 60"><path d="M8 36q-4-6 4-8l96-6q26 0 42 14-10 8-36 8H34q-18 0-26-8z" fill="#EDEBFA"/><path d="M10 30L2 6h12l20 22zM70 34l-30 22h14l44-22z" fill="#E0191F"/><path d="M46 31h70" stroke="#3B2F73" stroke-width="4" stroke-dasharray="4 5"/></svg><i class="panes"></i></div>`;
/** Show who is picked and who points where, without redrawing anybody. flags is {place in the line: [names]}. poll, when a team votes: {pick: the place they chose, say: how it stands}. */
export function dress(root, picked, flags, me, poll) {
  let name = '';
  for (const b of root.querySelectorAll('.lastcall .guest')) {
    const names = flags[b.dataset.id] || [], text = names.length > 3 ? `${names.length} votes` : names.join(', '), em = b.querySelector('em'), on = !b.disabled && (b.dataset.act === 'vote' ? names.includes(me) : String(picked) === b.dataset.id);
    if (em.textContent !== text) em.textContent = text;
    b.setAttribute('aria-pressed', on); if (on) name = b.dataset.name;
  }
  root.querySelector('.hall')?.classList.toggle('chosen', !!name);
  const p = root.querySelector('.tally'); if (p && poll && p.textContent !== poll.say) p.textContent = poll.say;
  const g = root.querySelector('.grab'); if (!g) return;
  if (poll) { picked = poll.pick; name = root.querySelector(`.lastcall .guest[data-id="${picked}"]:enabled`)?.dataset.name || ''; }
  g.hidden = !name; g.dataset.id = picked; g.textContent = name ? `Arrest ${name}` : 'Arrest';
}
