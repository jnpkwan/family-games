// How do you want to play? The same three ways as Passage (last-seen-in/game.js), and picked once: the choice goes along to the next game.
// Without a big screen (seat), this person's own player page sits in front of the big screen, on the same device. The two take turns: the
// player page when there's something to do, the big screen when there's something to see.
import { opening, play } from './opening.js';
import { onward, homeward } from './soft.js';
import { calm } from './motion.js';
import { front, other, spell } from './turns.js';
import { sfx } from './sound.js';
import { lookOf, NAMES } from './common.js';
const $ = (id) => document.getElementById(id);
// Kept for as long as this tab is open, under the names Passage uses: 'one' device, 'own' phones, or 'phones' round a big screen.
const WAY = 'party-way', HOW = { one: 'phone', own: 'phones', phones: 'big' };
export const way = (v) => { try { if (v === undefined) return sessionStorage.getItem(WAY) || ''; if (v) sessionStorage.setItem(WAY, v); else sessionStorage.removeItem(WAY); } catch { /* asked again next time */ } return v || ''; };
const link = new URLSearchParams(location.search).get('seat'), asked = Object.values(HOW).includes(link) ? link : HOW[way()] || '';
if (asked) way(Object.keys(HOW).find((k) => HOW[k] === asked));
export const seat = { on: /^phones?$/.test(asked || ''), crowd: asked === 'phones', level: '', pack: undefined }; // crowd = friends are joining, so show them the code first

// What ask.js asks after the landing page. seat.level = easy, medium or hard ('' until it's answered, and for a game without levels). seat.pack = '' for the usual rounds, one pack or a few ('trivia-songs'), undefined as long as nobody was asked.
// A reloaded page keeps both, in its address.
export const HARD = ['easy', 'medium', 'hard']; const LAST = 'party-level', last = (v) => { try { if (v) localStorage.setItem(LAST, v); return localStorage.getItem(LAST); } catch { return v || ''; } };
export const lastLevel = () => (HARD.includes(last()) ? last() : 'medium');
// '' (level) or undefined (pack) = not answered any more: somebody went back to the question.
export const pickLevel = (id) => { seat.level = id; if (id) last(id); const u = new URL(location.href); if (id) u.searchParams.set('level', id); else u.searchParams.delete('level'); history.replaceState(null, '', u); };
export const pickPack = (id) => { seat.pack = id; const u = new URL(location.href); if (id === undefined) u.searchParams.delete('pack'); else u.searchParams.set('pack', id || 'usual'); history.replaceState(null, '', u); };

// Runs begin() once we know how this screen is used. joinURL is the page that asks for a code.
// big = it can only be played with a big screen, because phones point at it (guests.js).
// own = this game has a page of its own, as Tempo and Shade do. It asks, and playing alone happens there too.
// together = this game needs at least two, so there's no playing it alone.
// levels, packs = what it has, to read the answers in the address. They're asked later, after the landing page (ask.js).
export function chooseSeat({ game, home, joinURL, own, together, big, levels, packs }, begin) {
  const q = new URLSearchParams(location.search), set = q.get('level'), about = q.get('pack'); if (levels && HARD.includes(set)) seat.level = set;
  if (packs && about !== null) seat.pack = about.split('-').filter((id) => id && packs[id]).join('-');
  if (own && !['phones', 'big'].includes(asked)) return lend(begin, game);
  if ($('lent')) { $('lent').remove(); asking(false); } if (asked && !(together && asked === 'phone') && !(big && asked !== 'big')) return begin();
  const box = document.createElement('div'); box.id = 'how'; box.dataset.game = lookOf(game);
  const ways = `<h2>How do you want to play?</h2>
    ${together || big ? '' : '<button type="button" class="way" data-how="phone"><b>Just this device</b><span>Play alone. Friends can still join later.</span></button>'}
    ${big ? '<p class="mix">You point your phone at a big screen in this one, so you need both.</p>' : '<button type="button" class="way" data-how="phones"><b>Each on our own phone</b><span>You lead from this one. The others scan your code.</span></button>'}
    <button type="button" class="way" data-how="big"><b>Big screen and phones</b><span>This is the projector. Everybody joins by phone.</span></button>
    <a class="code" href="${joinURL}">I have a code to join</a>`;
  box.innerHTML = `${opening(lookOf(game), NAMES[game])}<div class="ups"><a class="up" href="${home}">‹ Games</a><button type="button" data-full="text" data-remote="off" aria-label="Full screen"></button></div><section class="pick">${ways}</section>`;
  document.body.append(box); asking(true); play(box, lookOf(game));
  box.onclick = (e) => {
    if (goingHome(e, game)) return; const b = e.target.closest('[data-how]'); if (!b || box.inert) return; settle(b.dataset.how);
    // The room can take a few seconds to open, so the button says right away that it was heard, and everything else steps back. The rest waits until that can be seen.
    box.inert = true; box.classList.add('going'); b.classList.add('heard'); setTimeout(() => { const y = scrollY; asking(false); box.style.cssText = `position:fixed;top:${-y}px;left:0;width:100%`; begin(); drawn(() => away(box)); }, 50);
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
