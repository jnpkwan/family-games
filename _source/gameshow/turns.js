import { PLAYED } from './quick-rules.js';
// With no big screen, every phone has two pages: the board, when there's something to see, and the player page, when there's something to do.
// The phone that hosts (seat.js) and everyone else's (phone.js) take turns between them by the same rules.
// p is the player page's own word (window.PLAYER in phone.js): up() = this player has to act, typing() = they're writing an answer, arms() = they can throw something at the other team (Chorus), or guess the next letter (Carat).
export function front(st, type, p, crowd) {
  if (p.typing()) return 'phone';
  if (type === 'try') return 'phone'; // the practice round
  if (type === 'simmer' && ['cook', 'done'].includes(st.phase)) return 'phone'; // so is your kitchen
  if (type === 'tide' && ['fight', 'done'].includes(st.phase)) return 'phone'; // the whole battle is on there, the result too
  if (type === 'ending' && st.phase === 'vote') return p.up() ? 'phone' : 'board'; // Easel's gallery: vote, and back to the wall
  if (['rule', 'intro', 'board', 'final', 'ending'].includes(type) || ['twist', 'done', 'won'].includes(st.phase)) return 'board';
  if (type === 'teams') return 'phone'; // pick a side
  if (type === 'lobby') return crowd ? 'board' : 'phone';
  return PLAYED.includes(type) && !p.up() && !(p.arms && p.arms()) ? 'board' : 'phone';
}
// Switching by hand lasts until the game moves on: another screen, the end of the round, or somebody else's turn to be in front.
export const spell = (st, want) => `${want}|${st.key}|${st.phase === 'done'}`;
// What the button that switches by hand says: always what it opens. '' = there's nothing worth seeing there, so no button.
// During a round of Tempo, Shade, Easel, Echo, Seek, Tide and Simmer the player page has everything, so only these four have something on the board to look up.
const SEE = { lobby: 'Invite', wheel: 'See the wheel', feud: 'See the board', bingo: 'See the numbers', ruse: 'See the table', teams: 'See both teams', board: 'See the scores', final: 'See the winners', ending: 'See the winner' };
// p.label() is the name of the player page right now (phone.js). want = the page the game itself would show.
export function other(st, type, now, want, p) {
  if (now === 'board') return (p.label && p.label()) || (want === 'phone' ? 'My turn' : '');
  if (p.joined && !p.joined()) return type === 'lobby' ? SEE.lobby : 'See the game'; // no name yet, or they left: they can still look
  if (st.key === 'w-bonus' || st.phase === 'toss') return 'See the board'; // no wheel in the bonus round or in a Toss-up
  if (st.key === 'e-doodle') return 'See the gallery';
  return SEE[type] || (want === 'board' ? 'See the scores' : '');
}
