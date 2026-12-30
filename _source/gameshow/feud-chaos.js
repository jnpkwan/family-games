// The mischief in Chorus: the rounds that play tricks with the question, and what the waiting team throws at whoever has to answer.
// The big screen keeps the list (st.mess = who, what, when, in which turn). Every screen plays it from there.
import { setTimeout } from './pause.js';

// name and does = on the button, did = what the big screen says, ms = how long it bothers them, sound = from sound.js
export const TRICKS = {
  tomato: { e: '🍅', name: 'Tomato', does: 'Splat on their screen', did: 'threw a tomato!', hit: 'got you with a tomato!', ms: 6500, sound: 'splat' },
  peel: { e: '🍌', name: 'Banana peel', does: 'Send slides away', did: 'threw a banana peel!', hit: 'made your button slippery!', ms: 8000, sound: 'away' },
  horn: { e: '📣', name: 'Air horn', does: 'Scare them silly', did: 'blew the air horn!', hit: 'blew the air horn!', ms: 2600, sound: 'honk' },
  time: { e: '⏱️', name: 'Steal time', does: 'Take 5 seconds', did: 'stole five seconds!', hit: 'stole five seconds!', ms: 1600, sound: 'time' }
};
export const messIn = (st) => Object.values(st.mess || {});
const GAP = 3000, STOLEN = 5000, MOST = 4; // time between two throws, what Steal time takes, and how many can land in one turn

/** The question as it's shown right now. Two twists play with it, and everybody gets it back at the end. gone = it has vanished. */
export function questionOf(st) {
  const q = st.q || ''; if (st.phase === 'done') return { text: q };
  if (st.tw === 'back') return { text: [...q].reverse().join('') };
  return st.tw === 'gone' && st.team !== undefined && st.phase !== 'choice' && (st.x || Object.keys(st.open || {}).length) ? { text: 'What was the question again?', gone: true } : { text: q };
}
/** Everybody on the team answers at once: a steal, or a turn in In chorus. */
export const allAnswer = (st) => st.phase === 'steal' || (st.phase === 'play' && st.tw === 'all');
/** Whether this player still has something to throw. Once a round (a saved one comes on top), and in Total chaos once every turn. */
export const armed = (st, pid) => { const u = (st.used || {})[pid]; return !u || (st.tw === 'chaos' && u !== st.tk); };

/** The referee: what lands now, as a change to the state, or null. foes = the waiting team, said = what each of them sent. It waits until there's room for it. */
export function landing(st, now, foes, said) {
  const L = messIn(st), left = st.t0 + st.limit - now, mine = L.filter((m) => m.tk === st.tk), last = L[L.length - 1];
  if (now < st.t0 + 1500 || left < STOLEN || mine.length >= MOST || (last && now < last.t + GAP)) return null;
  const can = (k) => !!TRICKS[k] && (k !== 'time' || (left > STOLEN + 7000 && !mine.some((m) => m.k === 'time')));
  const sent = foes.map((p) => ({ p, v: said[p] })).filter(({ p, v }) => v && v.tk === st.tk && String(v.text).charAt(0) === '*' && can(v.text.slice(1)) && armed(st, p)).sort((a, b) => a.v.t - b.v.t)[0];
  let k = sent && sent.v.text.slice(1); const p = sent ? sent.p : '';
  // Total chaos throws something every turn by itself.
  if (!sent) { const K = st.tw === 'chaos' && !mine.some((m) => !m.p) ? Object.keys(TRICKS).filter((x) => can(x) && (!last || x !== last.k)) : []; if (!K.length) return null; k = K[Math.floor(Math.random() * K.length)]; }
  return Object.assign({ mess: L.concat({ p, k, t: now, tk: st.tk }).slice(-6) }, p ? { used: Object.assign({}, st.used, { [p]: st.tk }) } : {}, k === 'time' ? { t0: st.t0 - STOLEN } : {});
}

// A team that held the board the whole round never got to throw. It gets one for the next round, which lands the moment the others have to answer: in the face-off, or right after.
/** Whether this team still has a throw coming, once the round is over. Not after the last one (st.end): there's nowhere for it to land. */
export const owed = (st, t) => st.phase === 'done' && !st.end && !(st.could || {})[`t${t}`];
/** What can be saved: not Steal time, because in a face-off both of them would lose it. */
export const SAVED = Object.keys(TRICKS).filter((k) => k !== 'time');
/** The throws that go with the next round. was = the round that just ended, side(t) = the players, said = what they picked. Nobody picked: somebody on the team throws something anyway. */
export function savedUp(was, side, said) {
  const L = []; [0, 1].forEach((t) => {
    if (!owed(was, t) || !side(t).length || !side(1 - t).length) return;
    const P = side(t).map((p) => ({ p, v: said[p] })).filter(({ v }) => v && v.tk === was.tk && String(v.text).charAt(0) === '*' && SAVED.includes(String(v.text).slice(1))).sort((a, b) => a.v.t - b.v.t)[0], any = (A) => A[Math.floor(Math.random() * A.length)];
    L.push({ p: P ? P.p : any(side(t)), k: P ? P.v.text.slice(1) : any(SAVED), to: 1 - t });
  }); return L.length ? L : undefined;
}
/** Lands a saved throw, as a change to the state, or null. up(t) = somebody on that team is answering right now. */
export function payback(st, now, up) {
  const S = Object.values(st.save || {}), L = messIn(st), last = L[L.length - 1]; if (!S.length || now < st.t0 + 1500 || st.t0 + st.limit - now < STOLEN || (last && now < last.t + GAP)) return null;
  const x = S.find((s) => up(s.to)), rest = S.filter((s) => s !== x); return x ? { mess: L.concat({ p: x.p, k: x.k, to: x.to, t: now, tk: st.tk }).slice(-6), save: rest.length ? rest : undefined } : null;
}

const splat = (n) => `<svg viewBox="-60 -60 120 130" aria-hidden="true"><path d="M0-42C14-58 26-38 38-34 58-30 44-10 50 4 58 22 38 24 32 38 28 50 14 40 6 50L5 64Q0 70-4 64L-5 46C-18 56-30 44-34 32-56 28-46 8-48-6-60-22-38-28-30-38-22-54-10-34 0-42Z" fill="${n % 2 ? '#D92B1C' : '#EF4030'}"/><path d="M-20-16Q-10-30 6-26" fill="none" stroke="#FF9C86" stroke-width="7" stroke-linecap="round"/><g fill="#FFD98A"><ellipse cx="14" cy="4" rx="4" ry="6"/><ellipse cx="-12" cy="12" rx="4" ry="6"/><ellipse cx="6" cy="24" rx="4" ry="5"/></g></svg>`;
const div = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };

/** On the phone of whoever is answering. Plays what's new, and tidies up as soon as the turn is over. root = the page, button = Send. */
export function makeBother({ calm, sfx, name }) {
  const seen = new Set(); let on = [], tk = '';
  const clear = () => { on.forEach((e) => (e.cancel ? e.cancel() : e.remove())); on = []; };
  const add = (e, ms) => { document.body.append(e); on.push(e); setTimeout(() => e.remove(), ms); return e; };
  return (st, now, up, team) => {
    if (tk !== (up ? st.tk : '')) { clear(); tk = up ? st.tk : ''; } if (!up) return;
    messIn(st).forEach((m) => {
      const h = TRICKS[m.k], gone = now - m.t; if (!h || m.tk !== st.tk || (m.to !== undefined && m.to !== team) || seen.has(m.t) || gone > h.ms) return; seen.add(m.t); sfx(h.sound); if (navigator.vibrate) navigator.vibrate(m.k === 'horn' ? [200, 60, 300] : [80, 40, 80]);
      add(div('fhey', `<span>${h.e}</span> ${m.p ? name(m.p) : 'Somebody'} ${h.hit}`), 2600);
      if (m.k === 'tomato') [[24, 26, 46], [66, 40, 58], [34, 58, 40]].forEach(([x, y, s], i) => { const e = add(div('fsplat', splat(i)), h.ms); e.style.cssText = `left:${x}%;top:calc(var(--vv,100vh)*${y / 100});width:${s}vmin`; if (!calm) on.push(e.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.15)', opacity: 1, offset: .03 }, { transform: 'translate(-50%,-50%)', opacity: 1, offset: .06 }, { transform: 'translate(-50%,-30%)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,40%)', opacity: 0 }], { duration: h.ms, delay: i * 130, fill: 'backwards' })); });
      if (calm) return; const b = document.querySelector('#say .go'), page = document.querySelector('main');
      // The button skids from place to place, and stays long enough in each to be caught. The key on the keyboard always works.
      if (m.k === 'peel' && b) { const w = Math.min(560, b.offsetWidth), r = b.getBoundingClientRect(), high = Math.min(170, Math.max(20, r.top - 90)), P = [[-.3, -.5], [.3, -.95], [-.28, -.05], [.32, -.4], [0, -.8], [-.3, -.3], [.3, -.05], [0, -.6]], F = [{ transform: 'none', offset: 0 }]; P.forEach(([x, y], i) => { const to = `translate(${(x * w).toFixed(0)}px,${(y * high).toFixed(0)}px) rotate(${i % 2 ? 6 : -6}deg)`, a = i / P.length; F.push({ transform: to, offset: a + .035 }, { transform: to, offset: a + .11 }); }); F.push({ transform: 'none', offset: 1 }); b.classList.add('slick'); const dry = () => b.classList.remove('slick'); on.push({ cancel: dry }, b.animate(F, { duration: h.ms, easing: 'ease-in-out' })); setTimeout(dry, h.ms); }
      if (m.k === 'horn') { add(div('fbig', h.e), 1300); if (page) on.push(page.animate(Array.from({ length: 25 }, (_, i) => { const k = (1 - i / 24) * 13; return { transform: `translate(${(i % 2 ? k : -k).toFixed(1)}px,${(i % 3 - 1) * k * .6 | 0}px) rotate(${(i % 2 ? k : -k) * .12}deg)` }; }), { duration: 1300 })); }
      if (m.k === 'time') add(div('fbig', '−5'), 1300);
    });
  };
}

/** On the big screen: it flies from the thrower to the one it's meant for. from and to = boxes on the screen, face = the one who gets it in the face. */
export function fling(m, { from, to, face, stage, clock, calm, sfx, name }) {
  const h = TRICKS[m.k]; if (!h || !to) return; const note = div('fnote', `<span>${h.e}</span> ${m.p ? `<b>${name(m.p)}</b> ${h.did}` : `<b>Look out!</b> ${h.name}`}`); stage.append(note); setTimeout(() => note.remove(), 2600);
  const land = () => {
    sfx(h.sound); const b = face && face.querySelector('.fpb'); if (!b) return;
    if (m.k === 'tomato') { const e = div('fmark', splat(0)); b.append(e); setTimeout(() => e.remove(), 5200); if (!calm) e.animate([{ transform: 'scale(.1)' }, { transform: 'scale(1.25)', offset: .05 }, { transform: 'none', offset: .1 }, { transform: 'translateY(8%)', opacity: 1, offset: .75 }, { transform: 'translateY(38%)', opacity: 0 }], 5200); }
    if (calm) return;
    if (m.k === 'peel') b.animate([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(200deg)', offset: .4 }, { transform: 'translateY(6%) rotate(360deg)', offset: .75 }, { transform: 'rotate(360deg)' }], { duration: 1100, easing: 'ease-in-out' });
    if (m.k === 'horn') { b.animate(Array.from({ length: 23 }, (_, i) => { const k = 9 * (1 - i / 22); return { transform: `translate(${i % 2 ? k : -k}%,${-k}%) rotate(${i % 2 ? k : -k}deg)` }; }), 1200); stage.animate(Array.from({ length: 15 }, (_, i) => { const k = 9 * (1 - i / 14); return { transform: `translate(${i % 2 ? k : -k}px,${i % 3 - 1}px)` }; }), 700); }
    if (m.k === 'time' && clock) clock.animate([{ transform: 'none' }, { transform: 'scale(1.7) rotate(-14deg)', offset: .2 }, { transform: 'scale(1.5) rotate(12deg)', offset: .45 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
  };
  if (calm) return land();
  const goal = m.k === 'time' && clock && clock.offsetWidth ? clock : to, a = (from || stage).getBoundingClientRect(), z = goal.getBoundingClientRect(), e = div('ffly', m.k === 'time' ? '<b>−5</b>' : h.e); document.body.append(e);
  const x0 = a.left + a.width / 2, y0 = from ? a.top + a.height * .4 : -60, x1 = z.left + z.width / 2, y1 = z.top + z.height * (goal === clock ? .5 : .4), up = Math.min(y0, y1) - innerHeight * .2, at = (x, y, r, s) => `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;
  e.animate([{ transform: at(x0, y0, 0, .4), easing: 'cubic-bezier(.2,.6,.5,1)' }, { transform: at((x0 + x1) / 2, Math.max(40, up), 330, 1.35), easing: 'cubic-bezier(.5,0,.8,.4)', offset: .5 }, { transform: at(x1, y1, 720, 1) }], { duration: 780, fill: 'forwards' }).onfinish = () => { e.remove(); land(); };
}

/** The final round: the ticket of one player's answer to question n. Both play at their own pace, so each question has its own. */
export const fastTk = (st, n) => `${st.tk}.${n}`;
export const ROLL = 2600; // by then it has landed, also on a slow computer
/** The twist is drawn like a prize on a wheel: the names roll by, slower and slower, and the last one stays. */
export function rollName(h1, names, last, { calm, tick, done }) {
  if (calm) return done(); const line = h1.nextElementSibling, L = [...names].sort(() => Math.random() - .5).filter((n) => n !== last); if (line) line.style.visibility = 'hidden'; h1.style.animation = 'none'; let i = 0;
  const step = () => { if (!h1.isConnected) return; if (i >= 13) { h1.textContent = last; if (line) line.style.visibility = ''; h1.animate([{ transform: 'scale(1.5)', opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' }); return done(); } h1.textContent = L[i % L.length]; h1.animate([{ transform: 'translateY(-34%)', opacity: .2 }, { transform: 'none', opacity: .75 }], { duration: 70, fill: 'forwards' }); tick(); i++; setTimeout(step, 55 + i * i * 1.5); };
  step();
}
