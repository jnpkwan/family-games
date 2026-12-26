import { pal } from './faces.js';
import { BIRDS, TRAITS, bird } from './birds.js';
// The four gadgets and the suspect list, drawn the same way on a player's phone and on the lead's own screen.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const btn = (act, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;

const GADGET = {
  nav: v => `<h3>Navigator</h3>${v ? `<p>${esc(v)}</p>` : `<p>Study the departures. You can cross off one city the thief did not fly to.</p>${btn('nav', 'Cross one off', 'wide')}`}`,
  inf: v => `<h3>Informant <small>For your ears only</small></h3>${v ? `<p><b>${esc(v)}</b></p><p>Tell the others, in your own words.</p>` : `<p>One pigeon in this city will only talk to you.</p>${btn('inf', 'Hear them out', 'wide')}`}`,
  pro: ([id, i]) => {
    const z = [2.6, 2.7, 2.4, 1.9, 1.35][i] || 1.35, at = ['24% 100%', '56% 34%', '50% 70%', '30% 60%', '50% 50%'][i] || '50% 50%';
    return `<h3>Profiler <small>Photo ${i + 1} of 5</small></h3><div class="snap" role="img" aria-label="A blurry photo of part of the thief" style="--b:${[6, 7, 6, 5, 4][i] || 4}px"><div style="position:absolute;inset:0;transform:scale(${z});transform-origin:${at}">${bird(BIRDS.find(b => b.id === id))}</div></div><p>Somebody caught this on camera. The next city gives you a better one.</p>`;
  },
  time: v => {
    if (!v) return `<h3>Timekeeper</h3><p>Answer one question about the world to win back 4 hours. One try in each city.</p>${btn('time', 'Ask me', 'wide')}`;
    return `<h3>Timekeeper</h3>${v.flag ? `<div class="bigflag">${v.flag}</div>` : ''}<p><b>${esc(v.q)}</b></p>${v.a.map((a, i) => btn('answer', esc(a), `wide ${v.said == null ? '' : i === v.ok ? 'right' : i === v.said ? 'wrong' : ''}`, `data-a="${i}" ${v.said == null ? '' : 'disabled'}`)).join('')}${v.said == null ? '' : `<p>${v.said === v.ok ? '4 hours won back.' : 'No hours this time.'}</p>`}`;
  },
};
const ROLES = [['nav', 'Navigator', 'Rules out wrong cities'], ['inf', 'Informant', 'Hears a secret clue'], ['pro', 'Profiler', 'Studies photos of the thief'], ['time', 'Timekeeper', 'Wins back hours']];
/** Who leads and who does what. folk is [[id, name, player]], roles is {nav: id}; a role nobody was given moves round the team. */
export function rolePicker(folk, lead, roles) {
  const row = (what, title, does, now, auto) => `<div class="role t-${what}" role="group" aria-label="${title}"><p><b>${title}</b>${does}</p><div>${auto ? btn('role', 'Rotate', 'chip', `data-t="${what}" data-id="" aria-pressed="${!now}"`) : ''}${folk.map(([id, n, p]) => btn('role', pal(p, n) + esc(n), 'chip', `data-t="${what}" data-id="${id}" aria-pressed="${now === id}"`)).join('')}</div></div>`;
  return `<div class="roles">${row('lead', 'Lead detective', 'Decides who to question and where to fly', lead)}${ROLES.map(([k, t, d]) => row(k, t, d, folk.some(f => f[0] === roles[k]) ? roles[k] : '', 1)).join('')}</div>`;
}
export const gadgetCards = mine => Object.entries(mine || {}).map(([k, v]) => `<section class="card tool t-${k}">${GADGET[k](v)}</section>`).join('');
export const suspectCard = open => `<details class="card suspects" ${open ? 'open' : ''}><summary>The ten suspects</summary>${BIRDS.map(b => `<div class="mate"><span class="face" style="--bg:${b.bg}">${bird(b)}</span><p><b>${esc(b.name)}</b>${TRAITS.map((t, i) => t.values[b.t[i]].replace(/^an? /, '')).join(', ')}</p></div>`).join('')}</details>`;
