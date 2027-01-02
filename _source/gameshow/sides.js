// The games where everybody picks a side before the first round, on the same page as in Chorus: pickTeam in phone.js on the phones, 'teams' in host.js on the screen.
// What somebody picked is kept with the room (meta.teams), so it holds for the whole game. Everybody may pick the same side: the computer plays the other one.
// To give another game this page, add it here with its two names and pictures, and let its referee take the teams from H.teams() (see sides in simmer.js).
import { TEAMS as KITCHENS } from './simmer-rules.js';
import { cook } from './simmer-art.js';
import { TEAMS as TRUCKS } from './movers-rules.js';
import { crew } from './movers-doll.js';
import { TEAMS as CROOKS } from './heist-rules.js';
import { squad as sneaks } from './heist-art.js';
import { TEAMS as PAINTS } from './tide-rules.js';
import { squad } from './tide-art.js';
import { TEAMS as RUNNERS } from './snatch-rules.js';
import { squad as runners } from './snatch-art.js';
import { TEAMS as TOYS, gang } from './shove-art.js';
import { divers } from './guest-pics.js';
import { CREWS as DIVERS } from '../fathom/jobs.js';
import { riders } from '../charm/pics.js';
import { SIDES as WIZARDS } from '../charm/rules.js';
import { person, WHO, STAR } from './cast.js';
import { waiterSvg } from '../poise/folk.js';
const cooks = (t) => { const [n, l, r] = [[3, 0, 1], [4, 5, 7]][t], at = (i, x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${cook(i, t)}</g>`; return `<svg class="crew" viewBox="-166 -262 332 272" aria-hidden="true">${at(l, -96, -6, .84)}${at(r, 96, -6, .84)}${at(n, 0, 2, .96)}</svg>`; };
// Gust's two teams (../gust/folk.js draws the same people on its big screen).
const GUST = [['Huff', ['#FFC93C', '#F09A12', '#F09A12'], [[0, 2], [0, 0], [1, 1]]], ['Puff', ['#45D6FF', '#1487D4', '#1487D4'], [[1, 0], [0, 3], [1, 3]]]];
const valley = (t) => { const [, tone, W] = GUST[t], at = (n, x, y, z, o) => `<g transform="translate(${x} ${y}) scale(${z})">${person({ ...WHO[W[n][0]][W[n][1]], tone, mark: STAR, ...o })}</g>`; return `<svg class="crew" viewBox="-166 -236 332 246" aria-hidden="true">${at(1, -92, -6, .84, { tilt: -4 })}${at(2, 92, -6, .84, { tilt: 4, mood: 1 })}${at(0, 0, 2, .98, { hand: [[-33, -40], [66, -128]], mood: 2 })}</svg>`; };
// most = how many fit on a team (left out: as many as want to). Somebody who wants to come to a full one waits until somebody there wants to swap.
// pair = two people start on the same team, because they need somebody to yell at.
// team(t) = its name and picture. hint = what the page says under the two teams.
const waiters = (t) => { const [n, l, r] = [[3, 1, 2], [1, 3, 2]][t], at = (i, x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${waiterSvg(t, i)}</g>`; return `<svg class="crew" viewBox="-150 -214 300 232" aria-hidden="true">${at(l, -86, -6, .82)}${at(r, 86, -6, .82)}${at(n, 0, 12, 1)}</svg>`; };
export const SIDES = {
  simmer: { team: (t) => ({ name: KITCHENS[t].name, crew: cooks(t) }), hint: 'Cook together or against each other. The computer fills the empty places.' },
  movers: { most: 10, team: (t) => ({ name: TRUCKS[t].name, crew: crew(t) }), hint: 'Carry together or against each other. The computer fills the empty places.' },
  heist: { team: (t) => ({ name: CROOKS[t][0], crew: sneaks(t) }), hint: 'Both teams steal, and both teams guard. The computer fills the empty places.' },
  snatch: { team: (t) => ({ name: `Team ${RUNNERS[t].name}`, crew: runners(t) }), hint: 'Run together or against each other. The computer fills the empty places.' },
  tide: { team: (t) => ({ name: PAINTS[t].name, crew: squad(t) }), hint: 'Paint together or against each other. The computer fills the empty places.' },
  gust: { most: 10, team: (t) => ({ name: GUST[t][0], crew: valley(t) }), hint: 'Everybody on a plane gets a job, and the jobs change every round. The computer fills the empty places.' },
  fathom: { most: 10, team: (t) => ({ name: DIVERS[t].name, crew: divers(t) }), hint: 'Everybody on a team gets a job, and the jobs change every dive. The computer fills the empty places.' },
  poise: { most: 10, team: (t) => ({ name: ['Oops', 'Ouch'][t], crew: waiters(t) }), hint: 'Each crew has a patient of its own. The computer fills the empty places.' },
  charm: { most: 10, pair: true, team: (t) => ({ name: WIZARDS[t], crew: riders(t) }), hint: 'Yell your spells, and draw each other’s. The computer fills the empty places.' },
  shove: { team: (t) => ({ name: TOYS[t].name, crew: gang(t) }), hint: 'Fight together or against each other. The computer fills the empty places.' }
};
