// What Heist says to people, on the big screen and on the phones, and the page before each half that tells everybody what they are.
import { G } from './common.js';
import { TEAMS } from './heist-rules.js';
import { mapOf, tellOf } from './heist-maps.js';
import { head, hat, loot, body, TORCH } from './heist-art.js';
export const face = (team, role) => `<span class="hsface">${head(team)}<i>${hat(role)}</i></span>`;
export const portrait = (team, role) => `<svg class="hsbody" viewBox="-62 -112 124 188" aria-hidden="true">${body(team, role, role === 'g' ? `<g transform="translate(26 32)">${TORCH}</g>` : `<g transform="translate(-26 -108) scale(.82)">${loot('mic').replace(/^<svg[^>]*viewBox="[^"]*"[^>]*>/, '<g transform="translate(32 0)">').replace('</svg>', '</g>')}</g>`)}</svg>`;
export const JOB = { t: 'Thieves', g: 'Guards' }, VERB = { t: 'steal', g: 'guard' };
const I = (h) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${h}</svg>`;
const ICON = { grab: () => loot('mango'), door: () => I('<rect x="9" y="7" width="30" height="34" rx="4" fill="#2FBF71" stroke="none"/><path d="M17 24h14M25 17l7 7-7 7" stroke="#fff"/>'), dash: () => I('<path d="M8 15h12M5 24h12M8 33h12"/><path d="M25 12l13 12-13 12"/>'), cell: () => I('<path d="M9 9h30v30H9zM18 9v30M30 9v30M24 9v30"/>'), light: () => I('<path d="M6 18h13v12H6z" fill="currentColor"/><path d="M19 18l20-9v30l-20-9z" fill="#FFD968" stroke="none"/>'), touch: () => I('<circle cx="17" cy="24" r="10"/><circle cx="33" cy="24" r="10"/>'), save: () => loot('tin'), near: () => I('<circle cx="24" cy="24" r="17" fill="#FFE27A" stroke="none"/><path d="M24 14v12M24 33v.5" stroke="#20142B" stroke-width="5"/>') };
// A thief's page and a guard's page: four short lines each, with a picture.
export const RULES = {
  t: [['grab', '<b>Walk into treasure</b> to pick it up. Big things are worth more, and slow you down.'], ['door', '<b>Take it to a green door.</b> Guards can’t follow you there.'], ['light', '<b>Stay out of the light.</b> In the dark nobody can see you.'], ['cell', '<b>Caught?</b> A teammate who reaches the cell lets everybody out.']],
  g: [['light', '<b>Point your flashlight</b> by walking. It shows thieves on the big screen.'], ['touch', '<b>Touch a thief</b> to catch them. Hold Shine to slow them down.'], ['near', '<b>? and !</b> over your head mean somebody’s close.'], ['save', '<b>Dropped treasure?</b> Touch it and it goes back.']]
};
// few = after the first mansion everybody knows how it goes, and the chaos needs the room.
export const rules = (role, alone, few) => `<ul class="hsrules">${RULES[role].slice(0, few ? 2 : 4).map(([i, t]) => `<li><i>${ICON[i]()}</i><span>${alone ? t.replace(' on the big screen', '') : t}</span></li>`).join('')}</ul>`;
// role = whose phone it's on: a thief and a guard need to know something else. Without one it's for everybody.
export const twist = (id, tw, role) => { const m = mapOf(id), t = tw && (G.heist.twists || {})[tw]; return `${t ? `<div class="hstwist hschaos"><b>${t[0]}</b><span>${t[1]}</span></div>` : ''}<div class="hstwist"><b>${m.twist}</b><span>${tellOf(id, role)}</span></div>`; };
export const named = (t) => TEAMS[t][0];
// A big word over everything: 3, 2, 1, Go! It lands, stays a moment, and goes.
export { shout } from './simmer-say.js';
