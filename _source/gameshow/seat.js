// Opened on a phone, the big screen can't ask that same phone to scan its code. So a phone is asked first: play right here, join somebody
// else's game with its code, or be the big screen after all. "Play here" (seat) puts this person's own player page in front of the big screen.
// The two take turns: the player page when there's something to do, the big screen when there's something to see.
const $ = (id) => document.getElementById(id);
const phone = matchMedia('(hover:none) and (pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
const asked = new URLSearchParams(location.search).get('seat'); // in the address, so a reload keeps it and a new visit asks again
export const seat = { on: /^phones?$/.test(asked || ''), crowd: asked === 'phones' }; // crowd = friends are joining, so show them the code first

// Runs begin() once we know how this screen is used. joinURL is the page that asks for a code.
export function chooseSeat({ name, home, joinURL }, begin) {
  if (!phone || asked) return begin();
  const box = document.createElement('div'); box.id = 'how';
  box.innerHTML = `<a class="up" href="${home}">‹ Games</a><div><h1>${name}</h1><p>How do you want to play?</p><button type="button" class="big" data-how="phone">Just this phone<small>Play alone. Friends can still join later</small></button><button type="button" class="big" data-how="phones">Each on our own phone<small>You play and lead from this one. The others scan your code or open your link</small></button><button type="button" class="big" data-how="big">Big screen and phones<small>This is the projector. Everybody joins by phone</small></button><a class="plain" href="${joinURL}">I have a code to join</a></div>`;
  document.body.append(box);
  box.onclick = (e) => {
    const b = e.target.closest('[data-how]'); if (!b) return; const how = b.dataset.how, u = new URL(location.href);
    u.searchParams.set('seat', how); history.replaceState(null, '', u); seat.on = how !== 'big'; seat.crowd = how === 'phones'; box.remove(); begin();
  };
}

let frame = null, auto = '', hand = '';
const page = () => (frame && frame.contentWindow && frame.contentWindow.PLAYER) || null;
export function sit(url) { frame = document.createElement('iframe'); frame.id = 'seat'; frame.title = 'Your phone'; frame.allow = 'camera; clipboard-write'; frame.src = url; document.body.append(frame); document.body.classList.add('seated'); }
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
