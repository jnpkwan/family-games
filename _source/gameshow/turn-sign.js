// Whose turn it is, said the same way in every game where people take turns. The look is gameshow/turn-sign.css.
//
// On the big screen (and on the board everybody sees when there isn't one):
//   caller.call({ key, face, name, line })  A new turn (many: [{ face, name }] = several people at once): the face and the name fill the screen for a moment. The same key never shows twice, so call it on every redraw.
//   sign({ face, name, label, side, next })        The white sign that stays up for as long as the turn lasts. Put it where the game has room: .ts sizes itself with --ts.
// On the phones, for free, once the game has a line in YOURS: the whole screen flashes, the top bar turns white and says it's your turn, and a white frame stays until the turn is over.
//   The one who's up next reads "You're next" there. That comes from state.nx, which the referee keeps up to date (nextUp in host.js).
import { setTimeout, clearTimeout } from './pause.js';
import { draws } from './doodle-rules.js';

const NUM = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six'];
// When it's your turn, by game. st = the state, me = this player, team = their team. key = one per turn, word = what the phone says, line = what to do.
export const YOURS = {
  // Chorus: the face-off, play or pass, your own answer, a steal (the whole team at once) and the two in the final round, whose key stays the same for all their questions.
  feud: (st, me, team) => {
    const turn = (word, line, key = st.tk) => ({ key: `${st.key}|${st.at}|${key}`, word, line }), mine = st.turn === me;
    if (st.key === 'f-fast') return Object.values(st.duo || {}).includes(me) && ['ready', 'quick'].includes(st.phase) ? turn('You’re up!', 'Quick questions. Type fast!', 'fast') : null;
    if (st.phase === 'face') return (st.face || []).includes(me) ? turn('Face-off!', 'Be higher on the board') : null;
    if (st.phase === 'choice') return mine ? turn('Your call!', 'Play or pass?') : null;
    if (st.phase === 'play' && st.tw === 'all') return team === st.team ? turn('All together!', 'Your whole team answers') : null;
    if (st.phase === 'play') return mine ? turn('Your turn!', 'Give your answer') : null;
    return st.phase === 'steal' && team === 1 - st.team ? turn('Steal it!', 'Your whole team answers') : null;
  },
  wheel: (st, me) => (st.key === 'w-bonus' ? (st.turn === me && ['letters', 'flip', 'solve'].includes(st.phase) ? { key: `${st.key}|${st.at}`, word: 'Your turn!', line: 'Pick your letters' } : null) : (st.turn === me && (['spin', 'turning', 'letter'].includes(st.phase) || (st.phase === 'said' && st.go === 'again')) ? { key: `${st.key}|${st.at}|${st.no}`, word: 'Your turn!', line: 'Spin the wheel' } : null)),
  doodle: (st, me) => (draws(st, me) && ['pick', 'draw'].includes(st.phase) ? { key: `${st.tk}|${st.leg || 0}`, word: 'You’re drawing!', line: st.phase === 'pick' ? (st.all ? `${NUM[Object.values(st.crew).length]} of you draw the same word` : 'Pick a word. Don’t say it out loud.') : 'The pencil is yours. Go!' } : null)
};

// Several people at once (Easel with six players or more): their faces in a row, each with the name under it.
export const row = (L) => `<div class="tsr" style="--k:${L.length}">${L.map((x) => `<span>${x.face}<b>${x.name}</b></span>`).join('')}</div>`;
export const sign = ({ face, name, label = 'Up now', side = '', next = '' }) => `<div class="ts"><i class="tsf">${face}</i><span class="tsn"><small>${label}</small><b class="${name.replace(/&\w+;/g, '.').length > 11 ? 'long' : ''}">${name}</b></span>${side}</div>${next ? `<p class="tsx"><span>Next</span> ${next}</p>` : ''}`;

const HOLD = 1500;
export function makeCaller(calm) {
  let last = '', e = null, t = 0;
  const clear = (fast) => { clearTimeout(t); const o = e; e = null; if (!o) return; if (calm || !o.isConnected) { o.remove(); return; } o.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.05)' }], { duration: fast ? 160 : 300, easing: 'ease-in', fill: 'forwards' }).onfinish = () => o.remove(); };
  return {
    clear,
    // quiet = remember this turn without showing it, for a page that was reloaded in the middle of one
    call({ key, face, name, many, line = 'You’re up!' }, quiet) {
      if (key === last) return false; last = key; clear(true); if (quiet) return false;
      e = document.createElement('div'); e.className = 'tsc'; e.innerHTML = `${many ? row(many) : `<div class="tscf">${face}</div><h1>${name}</h1>`}<p>${line}</p>`; document.body.append(e); t = setTimeout(clear, many ? HOLD * 1.6 : HOLD); return true;
    }
  };
}

// The phone's side. show(turn, face) on every redraw: turn = what YOURS says, or null.
export function makeMine(calm) {
  let last = null; const root = document.documentElement;
  return (turn, face) => {
    root.classList.toggle('tson', !!turn); const key = turn ? turn.key : '', was = last; last = key; if (!key || was === null || was === key) return;
    document.querySelectorAll('.tsy').forEach((x) => x.remove());
    const e = document.createElement('div'); e.className = 'tsy'; e.setAttribute('role', 'status'); e.innerHTML = `<div class="tscf">${face}</div><h1>${turn.word}</h1><p>${turn.line}</p>`; document.body.append(e);
    setTimeout(() => { if (calm) { e.remove(); return; } e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove(); }, 1150);
  };
}
