// How do you want to play? The same three ways as Passage (last-seen-in/game.js), and picked once: the choice goes along to the next game.
// Without a big screen (seat), this person's own player page sits in front of the big screen, on the same device. The two take turns: the
// player page when there's something to do, the big screen when there's something to see.
import { opening, play } from './opening.js';
const $ = (id) => document.getElementById(id);
// Kept for as long as this tab is open, under the names Passage uses: 'one' device, 'own' phones, or 'phones' round a big screen.
const WAY = 'party-way', HOW = { one: 'phone', own: 'phones', phones: 'big' };
export const way = (v) => { try { if (v === undefined) return sessionStorage.getItem(WAY) || ''; if (v) sessionStorage.setItem(WAY, v); else sessionStorage.removeItem(WAY); } catch { /* asked again next time */ } return v || ''; };
const link = new URLSearchParams(location.search).get('seat'), asked = Object.values(HOW).includes(link) ? link : HOW[way()] || '';
if (asked) way(Object.keys(HOW).find((k) => HOW[k] === asked));
export const seat = { on: /^phones?$/.test(asked || ''), crowd: asked === 'phones' }; // crowd = friends are joining, so show them the code first

// Runs begin() once we know how this screen is used. joinURL is the page that asks for a code.
export function chooseSeat({ game, home, joinURL }, begin) {
  if (asked) return begin();
  const box = document.createElement('div'); box.id = 'how';
  box.innerHTML = `${opening(game)}<a class="up" href="${home}">‹ Games</a><section class="pick"><h2>How do you want to play?</h2>
    <button type="button" class="way" data-how="phone"><b>Just this device</b><span>Play alone. Friends can still join later.</span></button>
    <button type="button" class="way" data-how="phones"><b>Each on our own phone</b><span>You lead from this one. The others scan your code.</span></button>
    <button type="button" class="way" data-how="big"><b>Big screen and phones</b><span>This is the projector. Everybody joins by phone.</span></button>
    <a class="code" href="${joinURL}">I have a code to join</a></section>`;
  document.body.append(box); play(box, game);
  box.onclick = (e) => {
    const b = e.target.closest('[data-how]'); if (!b) return; const how = b.dataset.how, u = new URL(location.href);
    u.searchParams.set('seat', how); history.replaceState(null, '', u); way(Object.keys(HOW).find((k) => HOW[k] === how)); seat.on = how !== 'big'; seat.crowd = how === 'phones'; box.remove(); begin();
  };
}

let frame = null, auto = '', hand = '';
const page = () => (frame && frame.contentWindow && frame.contentWindow.PLAYER) || null;
export function sit(url) { frame = document.createElement('iframe'); frame.id = 'seat'; frame.title = 'Your own screen'; frame.allow = 'camera; clipboard-write'; frame.src = url; document.body.append(frame); document.body.classList.add('seated'); }
// Which of the two is in front. players and s (the step) come from the big screen.
export function turnSeat(st, s, players) {
  if (!frame) return; const p = page(), ph = st.phase, mine = !!p && st.turn === p.me;
  let want = 'phone';
  if (p && players[p.me] && !p.typing()) {
    if (['intro', 'teams', 'board', 'final'].includes(s.type) || (s.type === 'lobby' && seat.crowd) || ['twist', 'done'].includes(ph)) want = 'board';
    else if (s.type === 'wheel') want = mine && ['turning', 'said'].includes(ph) ? 'board' : 'phone';
    else if (s.type === 'feud') want = p.up() ? 'phone' : 'board';
  }
  if (want !== auto) { auto = want; hand = ''; }
  const now = hand || auto; document.body.classList.toggle('see', now === 'board'); frame.inert = now === 'board';
  const t = s.type === 'lobby' ? (now === 'board' ? 'Phone' : 'Invite') : now === 'board' ? 'Phone' : 'Board'; if ($('flip').textContent !== t) $('flip').textContent = t;
}
export const flip = () => { hand = document.body.classList.contains('see') ? 'phone' : 'board'; };
// Pick again. The room and everyone in it stay.
export function askAgain() { way(''); const u = new URL(location.href); u.searchParams.delete('seat'); location.replace(u); }
