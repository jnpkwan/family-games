// How Ruse works, told twice from the same words: the walkthrough on the big screen before the first party, where five masked guests act out every step,
// and the guide behind the "?" on every phone, which is there the whole game.
import { G } from './common.js';
import { masked } from './masked.js';
import { ROLE, impostors } from './ruse-rules.js';

// The five in the pictures: which person, which mask, and the card they got.
const CAST = [[0, 1, 0, 'guest'], [1, 2, 3, 'det'], [0, 0, 4, 'imp'], [1, 3, 1, 'gua'], [1, 0, 2, 'guest']];
const DOES = { guest: 'Finds out who’s lying.', imp: 'Sends a guest home every night.', det: 'Checks one person every night.', gua: 'Protects one person every night.' };
const CARDS = ['guest', 'imp', 'det', 'gua'];
// How they stand: at night they hold their phones, a winner throws both arms up, and whoever is out hangs their head.
const POSE = { dim: { hand: [[-15, -50], [15, -50]], mood: 1 }, home: { mood: 3, tilt: 7 }, voted: { mood: 3, hand: [[-58, -78], [58, -78]] }, won: { mood: 2, hand: [[-62, -112], [62, -112]] } };
const pose = (cls) => Object.assign({}, ...cls.split(' ').map((c) => POSE[c]));
const who = (i, cls = '', more = '') => { const [t, n, m, r] = CAST[i]; return `<div class="hw ${r} ${cls}" style="--i:${i}"><svg viewBox="-92 -212 184 215" aria-hidden="true">${masked(t, n, m, pose(cls))}</svg>${more}</div>`; };
const tag = (t) => `<em>${t}</em>`, says = (t) => `<q>${t}</q>`, line = (h) => `<div class="hcast">${h}</div>`;

// Each step: a title, what to know, and its picture. n = how many are playing, 0 when that doesn't matter yet.
export const STEPS = [
  { t: 'Somebody here is an impostor', p: (n) => `${n >= G.ruse.least ? `${impostors(n)} of the ${n} of you ${impostors(n) > 1 ? 'are impostors' : 'is an impostor'}. ` : ''}Everybody else is a guest. Guests try to catch the impostors. Impostors try not to get caught.`,
    art: () => line([0, 1, 2, 3, 4].map((i) => who(i, '', [0, 2, 4].includes(i) ? says('Not me!') : '')).join('')) },
  { t: 'Your phone deals you a secret card', p: () => 'It says who you are and what to do, so there’s nothing to remember. Show it to nobody.',
    art: () => `<div class="hcards">${CARDS.map((r, k) => `<div style="--i:${k}">${who(CAST.findIndex((c) => c[3] === r), 'bare')}<b>${ROLE[r].name}</b><span>${DOES[r]}</span></div>`).join('')}</div>` },
  { t: 'At night, everybody picks a name', p: () => 'The lights go out and you all look at your phones, so nobody stands out. The guest the impostors pick has to leave. The first night is practice: nobody leaves.',
    art: () => line([0, 1, 2, 3, 4].map((i) => who(i, `dim${i === 4 ? ' home' : ''}`, i === 4 ? tag('Has to leave') : '')).join('')) },
  { t: 'By day, you talk and vote', p: () => 'Say who you suspect, and why. Then vote on your phone. Whoever gets the most votes has to leave and show their card.',
    art: () => line([0, 1, 2, 3, 4].map((i) => who(i, i === 2 ? 'voted bare' : '', i === 2 ? `<s>${[0, 1, 3].map((k) => { const [t, n, m] = CAST[k]; return `<svg viewBox="-80 -218 160 160" aria-hidden="true">${masked(t, n, m)}</svg>`; }).join('')}</s>${tag('Impostor')}` : i === 0 ? says('It’s you!') : '')).join('')) },
  { t: 'Night and day, until one side wins', p: () => 'If you have to leave, you still vote, together with everybody else who’s out.',
    art: () => `<div class="hends"><div>${line([0, 1, 2, 3].map((i) => who(i, i === 2 ? 'home' : 'bare won')).join(''))}<b>Guests win</b><span>when every impostor is out.</span></div><div>${line([0, 1, 2, 3].map((i) => who(i, i === 2 ? 'bare won' : i === 0 ? '' : 'home')).join(''))}<b>Impostors win</b><span>when there are as many of them as guests.</span></div></div>` }
];
export const LAST = STEPS.length - 1;

/* ---------- the walkthrough ---------- */
// The first one is Ruse's landing page, laid out like every other game's: its name, and its garden at night from edge to edge (landing in opening.js).
export const told = (k, n) => (k ? STEPS[k].p(n) : `<b>${STEPS[0].t}.</b> ${STEPS[0].p(n)}`);
export const front = (name, n) => `<div class="intro"><div class="art"></div><div><h1>${name}</h1><p class="lede">${told(0, n)}</p></div></div>`;
export const page = (k, n) => `<div class="hpage" data-k="${k}"><div class="hart">${STEPS[k].art()}</div><h1>${STEPS[k].t}</h1><p class="lede">${STEPS[k].p(n)}</p></div>`;
export const dots = (k) => STEPS.map((s, i) => `<button type="button" data-step="${i}" aria-label="Step ${i + 1}: ${s.t}"${i === k ? ' aria-current="step"' : ''}></button>`).join('');

/* ---------- the guide ---------- */
// Everything on one page, to read while waiting or in the middle of a party. It's the same for everybody, so opening it gives nothing away.
export function guide() {
  const R = G.ruse, box = document.createElement('div'); box.id = 'guide'; box.hidden = true;
  box.innerHTML = `<div role="dialog" aria-modal="true" aria-label="How to play"><h2>How to play</h2><div class="gbook"><ol>${STEPS.map((s, k) => `<li><b>${s.t}</b><p>${s.p(0)}</p>${k === 1 ? `<dl>${CARDS.map((r) => `<div><dt>${ROLE[r].name}</dt><dd>${DOES[r]}</dd></div>`).join('')}</dl>` : ''}${k === LAST ? '<p>Guests win when every impostor is out. Impostors win when there are as many of them as guests.</p>' : ''}</li>`).join('')}</ol>
    <h3>What to say</h3><ul>${ASK.map((a) => `<li>${a}</li>`).join('')}</ul>
    <h3>Points</h3><dl class="gpts"><div><dt>Guests win</dt><dd>${R.townWin} each</dd></div><div><dt>Impostors win</dt><dd>${R.impWin} each</dd></div><div><dt>Every vote for an impostor</dt><dd>${R.right}</dd></div><div><dt>Guardian, for every guest they save</dt><dd>${R.save}</dd></div><div><dt>Detective, for every impostor they find</dt><dd>${R.found}</dd></div><div><dt>Impostor, for every vote they get through</dt><dd>${R.missed}</dd></div></dl></div><button type="button" class="go" data-guide-shut>Got it</button></div>`;
  document.body.append(box);
  const show = (on) => { if (on) { box.querySelector('.gbook').scrollTop = 0; if (document.activeElement) document.activeElement.blur(); } box.hidden = !on; };
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-guide]')) show(true); else if (e.target === box || (e.target.closest && e.target.closest('[data-guide-shut]'))) show(false); });
  document.addEventListener('keydown', (e) => { if (!box.hidden && e.key === 'Escape') show(false); });
  return { show, open: () => !box.hidden };
}

// Something to ask when nobody knows how to start.
export const ASK = ['Who did you pick last night, and why?', 'Who’s been very quiet?', 'Who do you trust, and why?', 'If it isn’t you, who is it?', 'Who are you going to vote for?'];
