// How do you want to play? The same three ways as Passage (last-seen-in/game.js), and picked once: the choice goes along to the next game.
// Without a big screen (seat), this person's own player page sits in front of the big screen, on the same device. The two take turns: the
// player page when there's something to do, the big screen when there's something to see.
import { opening, play } from './opening.js';
import { fadeFrom, onward, homeward } from './soft.js';
import { calm } from './motion.js';
import { front, other, spell } from './turns.js';
import { sfx } from './sound.js';
import { lookOf, INSIDE } from './common.js';
const $ = (id) => document.getElementById(id);
// Kept for as long as this tab is open, under the names Passage uses: 'one' device, 'own' phones, or 'phones' round a big screen.
const WAY = 'party-way', HOW = { one: 'phone', own: 'phones', phones: 'big' };
export const way = (v) => { try { if (v === undefined) return sessionStorage.getItem(WAY) || ''; if (v) sessionStorage.setItem(WAY, v); else sessionStorage.removeItem(WAY); } catch { /* asked again next time */ } return v || ''; };
const link = new URLSearchParams(location.search).get('seat'), asked = Object.values(HOW).includes(link) ? link : HOW[way()] || '';
if (asked) way(Object.keys(HOW).find((k) => HOW[k] === asked));
export const seat = { on: /^phones?$/.test(asked || ''), crowd: asked === 'phones', level: '', pack: undefined }; // crowd = friends are joining, so show them the code first

/* How hard? Easy, medium or hard, the same list as Passage. A game that has levels in content.js gets this question after the one above, every time it's opened from the home page.
   seat.level is the answer ('' for a game without levels). A reloaded page keeps it, in its address. */
const HARD = ['easy', 'medium', 'hard'], LAST = 'party-level', last = (v) => { try { if (v) localStorage.setItem(LAST, v); return localStorage.getItem(LAST); } catch { return v || ''; } };
const listed = (levels) => HARD.map((id) => `<label class="opt"><input type="radio" name="level" value="${id}"${id === (HARD.includes(last()) ? last() : 'medium') ? ' checked' : ''}><span><b>${levels[id].name}</b>${seat.pack ? levels[id].note.split(',')[0] : levels[id].note}</span></label>`).join('');
export const pickLevel = (id) => { seat.level = id; last(id); const u = new URL(location.href); u.searchParams.set('level', id); history.replaceState(null, '', u); };

/* What's it about? A game that can play packs (packs.js) asks this too, every time it's opened. seat.pack is the answer: '' for the usual rounds, one pack or a few ('trivia-songs'), undefined as long as nobody was asked.
   The usual is what's ticked first. Ticking a pack takes its place, and without any pack it's back. */
export const pickPack = (id) => { seat.pack = id; const u = new URL(location.href); u.searchParams.set('pack', id || 'usual'); history.replaceState(null, '', u); };

// Runs begin() once we know how this screen is used. joinURL is the page that asks for a code.
// big = it can only be played with a big screen, because phones point at it (guests.js).
// own = this game has a page of its own, as Tempo and Shade do. It asks, and playing alone happens there too.
// together = this game needs at least two, so there's no playing it alone.
// levels = this game's easy, medium and hard, from content.js. packs = the packs it can play. few = what to say instead of what it's about, for the ones that are nearly played out tonight.
export function chooseSeat({ game, home, joinURL, own, together, big, levels, packs, few = {} }, begin) {
  const set = new URLSearchParams(location.search).get('level'); if (levels && HARD.includes(set)) seat.level = set;
  const about = new URLSearchParams(location.search).get('pack'); if (packs && about !== null) seat.pack = about.split('-').filter((id) => id && packs[id]).join('-'); const askPack = !!packs && seat.pack === undefined, askLevel = levels && !seat.level;
  if (own && !['phones', 'big'].includes(asked)) return lend(begin, game);
  if ($('lent')) { $('lent').remove(); asking(false); } const known = asked && !(together && asked === 'phone') && !(big && asked !== 'big'); if (known && !askLevel && !askPack) return begin();
  const box = document.createElement('div'); box.id = 'how'; box.dataset.game = lookOf(game); box.classList.toggle('hard', !!known);
  // Glint is a game inside Carat, so Carat's page asks which one before it asks what it's about. The other one is a page of its own that knows all the answers already, so it goes straight on.
  const both = packs && INSIDE[lookOf(game)]; let one = game; const which = () => `<h2>Which one?</h2>${both.map(([id, name, note]) => `<button type="button" class="way" data-one="${id}"><b>${name}</b><span>${note}</span></button>`).join('')}<div class="go"><button type="button" data-ways>Back</button></div>`, first = () => (both ? which() : abouts());
  const ways = `<h2>How do you want to play?</h2>
    ${together || big ? '' : '<button type="button" class="way" data-how="phone"><b>Just this device</b><span>Play alone. Friends can still join later.</span></button>'}
    ${big ? '<p class="mix">You point your phone at a big screen in this one, so you need both.</p>' : '<button type="button" class="way" data-how="phones"><b>Each on our own phone</b><span>You lead from this one. The others scan your code.</span></button>'}
    <button type="button" class="way" data-how="big"><b>Big screen and phones</b><span>This is the projector. Everybody joins by phone.</span></button>
    <a class="code" href="${joinURL}">I have a code to join</a>`, hard = () => `<h2>How hard?</h2><fieldset aria-label="How hard?">${listed(levels)}</fieldset><div class="go"><button type="button" ${packs ? 'data-abouts' : 'data-ways'}>Back</button><button type="button" data-start>Start</button></div>`,
    abouts = () => `<h2>What’s it about?</h2><p class="mix">Pick one, or mix a few.</p><div class="packs" role="group" aria-label="What’s it about?">${Object.entries(packs).map(([id, p]) => `<label class="way"><input type="checkbox" name="pack" value="${id}"${(seat.pack || '').split('-').includes(id) ? ' checked' : ''}><b>${p.name}</b><span${few[id] ? ' class="few"' : ''}>${few[id] || p.note}</span></label>`).join('')}</div><div class="go"><button type="button" ${both ? 'data-which' : 'data-ways'}>Back</button><button type="button" data-about>${levels ? 'Next' : 'Start'}</button></div>`;
  box.innerHTML = `${opening(lookOf(game))}<div class="ups"><a class="up" href="${home}">‹ Games</a><button type="button" data-full="text" data-remote="off" aria-label="Full screen"></button></div><section class="pick">${!known ? ways : askPack ? first() : hard()}</section>`;
  document.body.append(box); asking(true); play(box, lookOf(game));
  // The next question comes up in the same spot, so the second half of a double tap would answer it before anybody has read it.
  // Only that one: whoever is quick but taps once is heard.
  let since = performance.now(); const early = (e) => e.detail > 0 && e.timeStamp - since < (e.detail > 1 ? 500 : 250); // when it was tapped, not when a busy phone got to it
  box.onchange = (e) => { if (e.target.name !== 'pack') return; const L = [...box.querySelectorAll('[name=pack]')], on = e.target.value && L.some((x) => x.value && x.checked); L.forEach((x) => { if (!on) x.checked = !x.value; else if (!x.value) x.checked = false; }); };
  box.onclick = (e) => {
    if (goingHome(e, game)) return; if (early(e)) return e.preventDefault();
    const b = e.target.closest('[data-how],[data-start],[data-ways],[data-about],[data-abouts],[data-which],[data-one]'), pick = box.querySelector('.pick'); if (!b || box.inert) return;
    // The next question takes the place of this one, on the same sheet.
    const small = matchMedia('(max-aspect-ratio:1/1) and (max-width:600px)').matches, turn = (h, on) => { since = performance.now(); scrollTo(0, 0); fadeFrom(small ? box : pick, { ms: 260 }); if (!small) pick.style.minHeight = `${pick.offsetHeight}px`; box.classList.toggle('hard', on); pick.innerHTML = h; dispatchEvent(new Event('resize')); (pick.querySelector(':checked') || pick.querySelector('button')).focus({ preventScroll: true }); };
    if (b.dataset.ways !== undefined) return turn(ways, false);
    if (b.dataset.which !== undefined) return turn(which(), true); if (b.dataset.one) { one = b.dataset.one; return turn(abouts(), true); }
    if (b.dataset.abouts !== undefined) return turn(abouts(), true);
    if (b.dataset.how) { settle(b.dataset.how); if (packs) return turn(first(), true); if (levels) return turn(hard(), true); }
    else if (b.dataset.about !== undefined) { pickPack([...pick.querySelectorAll('[name=pack]:checked')].map((x) => x.value).filter(Boolean).join('-')); if (levels) return turn(hard(), true); }
    else pickLevel(pick.querySelector('[name=level]:checked').value);
    // The room can take a few seconds to open, so the button says right away that it was heard, and everything else steps back. The rest waits until that can be seen.
    box.inert = true; box.classList.add('going'); b.classList.add('heard'); if (!b.dataset.how) b.textContent = 'Starting…'; setTimeout(() => {
    if (one !== game) { const u = new URL(location.href); u.searchParams.set('game', one); return onward(getComputedStyle($('deco')).getPropertyValue('--card'), () => location.replace(u)); } const y = scrollY; asking(false); box.style.cssText = `position:fixed;top:${-y}px;left:0;width:100%`;  begin(); drawn(() => away(box)); }, 50);
  };
}
// "‹ Games" on that page.
function goingHome(e, game) {
  const up = e.target.closest('.up'); if (!up || e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault(); homeward(lookOf(game), getComputedStyle($('deco')).getPropertyValue('--card').trim(), () => { location.href = up.href; }); return true;
}
// While the question is up, the page itself scrolls (host.html), so the world runs on behind the phone's address bar.
const asking = (on) => { document.documentElement.classList.toggle('asking', on); scrollTo(0, 0); };
function settle(how) { const u = new URL(location.href); u.searchParams.set('seat', how); history.replaceState(null, '', u); way(Object.keys(HOW).find((k) => HOW[k] === how)); seat.on = how !== 'big'; seat.crowd = how === 'phones'; }
// The game's own page lies over this one (host.html puts it there), so choosing never loads another page. It stays up until the next screen is drawn, then fades away.
function lend(begin, game) {
  seat.on = seat.crowd = false; const f = $('lent'), hear = () => { const d = f.contentDocument; if (d && !d.heard) { d.heard = true; sfx.listen(d); d.addEventListener('click', (e) => goingHome(e, game)); } }; hear(); f.addEventListener('load', hear);
  window.CHOSEN = (how) => {
    delete window.CHOSEN; sfx.play('touch'); settle(how); f.inert = true; const y = scrollY; asking(false); f.contentWindow.scrollTo(0, y); begin(); drawn(() => away(f));
  };
  if (window.CHOICE) window.CHOSEN(window.CHOICE); // tapped before this script was in
}

// The page underneath is still being put together. Runs then() once there's something to see: the player's page, the big screen's first page, or what went wrong.
export function drawn(then) {
  const since = Date.now(), up = () => { if (!$('gate').classList.contains('wait') && !$('gate').hidden) return true; if (!seat.on) return !!$('stage').childElementCount; try { return !!frame.contentDocument.querySelector('#app main'); } catch { return false; } };
  const t = setInterval(() => { if (!up() && Date.now() - since < 8000) return; clearInterval(t); then(); }, 60);
}
const away = (e) => { e.classList.add('gone'); setTimeout(() => e.remove(), calm ? 0 : 600); };

let frame = null, auto = '', hand = '';
const page = () => (frame && frame.contentWindow && frame.contentWindow.PLAYER) || null;
export function sit(url) { frame = document.createElement('iframe'); frame.id = 'seat'; frame.title = 'Your own screen'; frame.allow = 'camera; clipboard-write'; frame.src = url; document.body.append(frame); // it plays its sounds through this page, so a tap in there has to wake this one
  frame.addEventListener('load', () => { try { sfx.listen(frame.contentDocument); } catch { /* it asks by itself */ } }); document.body.classList.add('seated'); }
// Which of the two is in front. players and s (the step) come from the big screen.
export function turnSeat(st, s, players) {
  if (!frame) return; const p = page(), want = p && players[p.me] ? front(st, s.type, p, seat.crowd) : 'phone';
  const sp = spell(st, want); if (sp !== auto) { auto = sp; hand = ''; }
  let now = hand || want, t = other(st, s.type, now, want, p || {}); if (!t && now !== want) { hand = ''; now = want; t = other(st, s.type, now, want, p || {}); }
  document.body.classList.toggle('see', now === 'board'); frame.inert = now === 'board';
  $('flip').hidden = !t; if (t && $('flip').textContent !== t) $('flip').textContent = t;
}
export const flip = () => {
  hand = document.body.classList.contains('see') ? 'phone' : 'board'; if (hand === 'board') return;
  document.body.classList.remove('see'); frame.inert = false; const p = page(); if (p) p.solve(); // right away: iPhones only open the keyboard during the tap itself
};
// This device stops playing along and becomes the big screen. The room, everyone else in it and the scores stay.
export function toBig() { settle('big'); onward(getComputedStyle($('deco')).getPropertyValue('--card'), () => location.reload()); }
// Whoever played on this device leaves the room once it's the big screen, however it became that. Only the player who sat here (SAT holds the room):
// somebody may be trying out a phone in another tab of the same browser. A device that never kept the note clears its player once.
const SAT = 'gameshow-sat';
export function standUp(room, leave) {
  try { const sat = localStorage.getItem(SAT), me = localStorage.getItem('gameshow-me'); localStorage.setItem(SAT, seat.on ? room : ''); if (!seat.on && me && (sat === null || sat === room)) leave(me); } catch { /* private mode: they can still be taken out in the lobby */ }
}
// Pick again. The room and everyone in it stay.
export function askAgain() { way(''); const u = new URL(location.href); u.searchParams.delete('seat'); u.searchParams.delete('level'); u.searchParams.delete('pack'); onward(getComputedStyle($('deco')).getPropertyValue('--card'), () => location.replace(u)); }
