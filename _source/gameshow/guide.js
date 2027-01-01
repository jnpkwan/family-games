// The phone is every player's guide. With a big screen in the room, one line at the bottom of the phone always says what to do now, in the same place in every game:
// wait, look up, get ready, or do something. How it looks, and how big everything on a phone has to be, is in gameshow/guide.css.
//
// To give a game its own lines, add it to LINES: (c) => [kind, words], '' where the screen itself already says it in big letters (your turn, a clock to stop, a picture to search),
// or nothing at all for the usual line. Keep it short and plain, a grandmother reads it at arm's length. c = what's going on, see guideFor.
//   kind: 'wait' = nothing to do yet, 'look' = it's all on the big screen, 'next' = you're up soon, 'do' = it's up to you
import { screenTall } from '../basics/screen.js';
const ICON = { wait: '✋', look: '👀', next: '⚡', do: '👉' };
const LOOK = ['look', 'Look at the big screen'], NEXT = ['next', 'Get ready. You’re next!'], ROUND = ['wait', 'Wait for the next round'], OTHERS = ['wait', 'Wait for the others'];

const LINES = {
  wheel: ({ st, ph, me, mine, next, guess, up }) => {
    if (st.key === 'w-bonus') return ph === 'meet' || ph === 'done' ? LOOK : ph === 'steal' ? (up ? ['do', 'Type it! One guess'] : OTHERS) : mine ? '' : ['wait', 'Watch, and don’t say it'];
    if (ph === 'shake') return LOOK; // a surprise between two turns
    if (ph === 'toss') return (((st.tries || {})[me] || {}).until || 0) > st.no ? ['wait', 'Wait for the next letter'] : ['do', 'Know it? Type it fast!'];
    if (guess) return ['do', 'Guess the letter'];
    return ['spin', 'turning', 'letter', 'said'].includes(ph) ? (mine && ph === 'turning' ? LOOK : mine && (ph !== 'said' || st.go === 'again') ? '' : next ? NEXT : ['wait', 'Wait for your turn']) : undefined;
  },
  feud: ({ st, ph, me, mine, next, team, up, name, did, arms }) => {
    if (st.key === 'f-fast') { const in_ = Object.values(st.duo || {}).includes(me); if (ph === 'pick') return up ? (did ? OTHERS : ['do', 'Tap I’ll go, or wait']) : OTHERS; if (in_ && ['ready', 'quick'].includes(ph)) return up || ph === 'ready' ? '' : OTHERS; return ph === 'quick' ? ['wait', 'Wait. No helping!'] : LOOK; }
    if (did && ['face', 'choice', 'play', 'steal'].includes(ph)) return LOOK; if (up) return ''; if (arms) return ['do', ph === 'done' ? 'Pick something to throw' : 'Throw something at them!']; if (ph === 'choice') return LOOK; if (ph === 'hold' || ph === 'said') return LOOK;
    if (ph === 'face') return ['look', 'Watch the face-off']; if (ph === 'steal') return ['wait', team === st.team ? 'Wait. They’re trying to steal' : 'Wait for your team'];
    return ph === 'play' ? (next ? NEXT : team === st.team ? ['wait', 'Wait for your turn'] : ['wait', st.turn ? `Wait. ${name(st.turn)}’s team is playing` : 'Wait. The other team is playing']) : undefined;
  },
  tempo: ({ ph, sent }) => (ph === 'clock' ? (sent ? OTHERS : '') : undefined),
  shade: ({ ph, up }) => (ph === 'race' ? (up ? '' : OTHERS) : undefined),
  bingo: ({ ph, up }) => (ph !== 'done' ? (up ? '' : LOOK) : undefined),
  doodle: ({ st, ph, me, mine, next, up }) => {
    if (ph === 'pick') return mine ? (up ? '' : ['next', 'Get ready to draw!']) : ['next', 'Get ready to guess']; if (ph === 'done') return next ? ['next', 'Get ready. You draw next!'] : st.fin ? ['look', 'The gallery is next. Look up!'] : ['wait', 'Wait for the next drawing']; if (ph !== 'draw') return undefined;
    const L = Object.values(st.crew || {}); if (!mine && L.includes(me)) return (L.indexOf(me) - st.leg % L.length + L.length) % L.length === 1 ? NEXT : ['wait', 'Wait for the pencil']; // pass the pencil
    return up ? '' : OTHERS;
  },
  // The same words for everybody at the same moment, or the phone would give somebody's card away.
  ruse: ({ st, ph, sent, up, out }) => ({
    keys: ['wait', 'Wait. Your card is coming'], cards: sent ? OTHERS : '', night: sent ? ['wait', 'Keep looking down and wait'] : '', dawn: LOOK, verdict: LOOK,
    talk: out ? ['wait', 'Listen, and say nothing'] : ['do', sent ? 'Keep talking. The vote is next' : 'Talk! Tap Ready to vote'], vote: sent ? OTHERS : '', done: st.log && st.log.length ? LOOK : undefined // it all gets played back
  }[ph]),
  differ: ({ ph, up }) => (ph === 'look' ? (up ? '' : OTHERS) : undefined), // up is also: all eight found, and somebody to send trouble to
  seek: ({ ph }) => (ph === 'look' ? '' : ph === 'show' ? ['wait', 'Wait a moment'] : undefined),
  tide: ({ st, ph, plays, now }) => (ph === 'over' ? '' : ph === 'done' && now < st.t0 + 3400 ? LOOK : ph === 'fight' ? (plays ? '' : ['look', 'Watch the big screen. You’re in the next one']) : undefined),
  heist: ({ ph }) => (ph === 'sneak' ? '' : ph === 'swap' ? LOOK : undefined),
  simmer: ({ ph, plays }) => (ph === 'cook' ? (plays ? '' : ['look', 'Watch the big screen. You cook next']) : undefined),
  movers: ({ ph, plays }) => (ph === 'move' ? (plays ? '' : ['look', 'Watch the big screen. You carry next']) : undefined),
  shove: ({ st, ph, plays, now }) => (ph === 'over' ? '' : ph === 'done' && now < st.t0 + 1100 ? LOOK : ph === 'fight' ? (plays ? '' : ['look', 'Watch the big screen. You’re in the next one']) : undefined),
  snatch: ({ st, ph, plays, now }) => (ph === 'over' ? '' : ph === 'done' && now < st.t0 + 2500 ? LOOK : ph === 'run' ? (plays ? '' : ['look', 'Watch the big screen. You’re in the next one']) : undefined),
  toss: ({ st, ph, me }) => (ph === 'toss' ? ((st.got || []).includes(me) ? OTHERS : ['do', 'Know it? Type it fast!']) : undefined)
};

// What the line says right now. c: st, type (the kind of screen), ph = phase, mine = it's this player's turn, next = they're after that, up = this phone has something to do,
// did = this phone has answered what was asked (sent = the same, for the games where everybody plays at once), arms = they can throw something at the other team (Chorus), team, guess = they can still guess the next letter (Carat), out = they left the round, plays = they're in this round, solo = they play alone, name(player), me, now.
export function guideFor(c) { const g = lineFor(c); return c.solo && g && ALONE.includes(g[1]) ? LOOK : g; }
// Somebody who plays alone has nobody to wait for.
const ALONE = ['Wait for your turn', 'Wait for the others', 'Watch, and don’t say it', 'Get ready. You’re next!'];
function lineFor(c) {
  const { type, ph, more } = c;
  if (type === 'lobby') return ['wait', 'Wait here. We start soon']; if (type === 'intro' || type === 'rule') return LOOK;
  if (type === 'teams') return ['do', 'Sit with your team. Tap to switch']; if (type === 'ending' && ph === 'vote') return c.up ? '' : OTHERS; if (['board', 'final', 'ending'].includes(type)) return LOOK;
  if (ph === 'twist') return ['next', 'Get ready!']; const own = LINES[type] ? LINES[type](c) : undefined; if (own !== undefined) return own;
  return (ph === 'done' && !c.st.fin) || more ? ROUND : LOOK; // fin = that was the last round, so what comes next is on the big screen
}
export const guideHTML = ([kind, text]) => `<i aria-hidden="true">${ICON[kind]}</i><b>${text}</b>`;

/* ---------- big letters ---------- */
// A screen with only a few words on it fills the phone. The sizes go by how much there is to say: --w = the longest word, --n = everything.
const plain = (h) => String(h).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/&\w+;/g, '.').replace(/\s+/g, ' ').trim();
const step = (n, L) => { const i = L.findIndex((x) => n <= x); return i < 0 ? L.length : i; };
export function big(em, h, p = '') {
  const t = plain(h), q = plain(p), w = Math.max(4, ...t.split(/[\s-]/).map((x) => x.length + (x.match(/[mw]/gi) || []).length * .5)); // m and w take more room
  return `<div class="wait" style="--w:${w}"><div class="em">${em}</div><h1 class="h${step(t.length, [10, 22, 40])}">${h}</h1>${p ? `<p class="p${step(q.length, [45, 100])}">${p}</p>` : ''}</div>`;
}
// If it still doesn't fit (a small phone, a long name), everything gets a little smaller until it does. Nobody has to scroll to read what to do.
// room = how much there is: the screen, or what the keyboard leaves of it (--vv in phone.js). Never innerHeight (../basics/screen.js).
export function fit() {
  const root = document.documentElement, room = (root.classList.contains('typing') && parseFloat(root.style.getPropertyValue('--vv'))) || screenTall(), app = document.getElementById('app'), small = () => { const e = app.querySelector('main:not(.passing) > .keys:has(~ #take) button, main:not(.passing) .fw'); return !!e && e.offsetHeight < (e.className === 'fw' ? Math.min(230, innerWidth * .56) : 38); }, over = () => app.offsetHeight > room + 1 || app.scrollHeight > room + 1 || small(); root.style.removeProperty('--k'); if (!document.querySelector('.wait,.now,.hkq,#take,.fw')) return;
  // Measure how it's going to be: without the screen that's on its way out, and with everything that slides in already in its place.
  const gone = [...app.querySelectorAll('.passing')], moving = (app.getAnimations ? app.getAnimations({ subtree: true }) : []).map((a) => [a, a.currentTime, a.effect && a.effect.getComputedTiming().endTime]).filter(([, t, end]) => t !== null && isFinite(end) && t < end);
  gone.forEach((e) => { e.style.display = 'none'; }); moving.forEach(([a, , end]) => { a.currentTime = end - .01; });
  for (let k = .94; k > (small() ? .55 : .4) && over(); k -= .06) root.style.setProperty('--k', k.toFixed(2));
  moving.forEach(([a, t]) => { a.currentTime = t; });
  gone.forEach((e) => { e.style.display = ''; });
}
