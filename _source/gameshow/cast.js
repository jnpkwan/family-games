// Everybody who is drawn, in every game: Haul's movers, Chorus's two teams, Ruse's guests, Lola in Carat's mine, the kids of Eclipse. One family, so one drawing. Plain SVG, no imports, no ids.
// Real players are bobbleheads with their own face (bobble.js). These are the people on the cards, the opening screens and the explanations, where nobody in particular is meant.
//
// person({...}) is somebody from head to toe, 200 tall, with the middle of the feet at 0,0. headOf({...}) is only the head, with the middle of the face at 0,0.
//   skin, hair    a color each
//   tone          [shirt and hat, their dark side, the brim]. cap = the same three for another color of hat, or false for a bare head.
//   mark          what's on the hat, around 0,-30
//   mood          the mouth: 0 smiles, 1 a little, 2 cheers, 3 strains or sulks, 4 sings a long note, 5 a big laugh. shut = laughing eyes
//   look, tilt    where the eyes go, how far the head hangs
//   hand, foot    where they are. lean = how far the shoulders go to the side. legs = false where something hides them anyway. pants, shoe = their colors
//   back          [[shape, color]...] behind the head: a bun, long hair. It gets the white edge too.
//   behind        SVG behind all of the head, without an edge of its own. hat = SVG in place of the cap and its brim. blinks = true puts the eyes in a group with the class blinks
//   wear          SVG on the face, under the hat's brim: glasses, a beard, hair without a hat
//   over          SVG on top of all of the head, like a mask
//   chest         SVG on top of the shirt
//   hands = false leaves the hands out, to draw them with palm(x, y, skin) in front of something they hold
// behind, back, hat, wear and over are in the head's own coordinates: ears at -66 and 66, eyes at -22,16 and 22,16, mouth at 0,34, chin at 0,67, top of the head at 0,-50. They hang with the head.
const e = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`, l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`, p = (d, c, o = '') => `<path d="${d}" fill="${c}"${o}/>`, w = '#fff', LIP = '#7E2B2B';
export const SKINS = ['#F0C39C', '#C98A5B', '#E0A878', '#F6D2B4', '#B97A4C', '#EDBB90'], HAIRS = ['#2A1C18', '#1B1B22', '#4A2E1F'];
const MOUTH = ['M-20 27Q0 48 20 27', 'M-16 30Q0 40 16 30', 'M-18 24Q0 52 18 24z', 'M-13 34Q0 26 13 34'];
const mouth = (m) => m === 4 ? `<ellipse cx="0" cy="40" rx="10" ry="12.500" fill="${LIP}"/>${p('M-7 47Q0 40 7 47Q4 52 0 52T-7 47z', '#FF8A7A')}` : m === 5 ? `${p('M-19 27H19Q17 53 0 53T-19 27z', LIP, ` stroke="${LIP}" stroke-width="3"`)}${p('M-15 28H15L13 34H-13z', w)}${p('M-9 48Q0 40 9 48Q5 52 0 52T-9 48z', '#FF8A7A')}` : `<path d="${MOUTH[m]}" fill="${m === 2 ? LIP : 'none'}" stroke="${LIP}" stroke-width="4.500"/>`;
const HEAD = 'M-52 1C-55-66 55-66 52 1 66 1 66 27 50 27 46 80-46 80-50 27-66 27-66 1-52 1z';
const features = ({ skin = SKINS[2], hair = HAIRS[0], tone = ['#F5A524', '#C97A0E', '#D58A10'], cap, mark = '', mood = 0, shut, look = 0, back = [], wear = '', over = '', behind = '', hat, blinks }) => { const [c, , brim] = cap || tone; return `${behind}${back.map(([d]) => `<path d="${d}" fill="${w}" stroke="${w}" stroke-width="15"/>`).join('')}<path d="${HEAD}" fill="${skin}" stroke="${w}" stroke-width="15"/>${back.map(([d, f]) => p(d, f)).join('')}<path d="${HEAD}" fill="${skin}"/>${p('M-51-12h13v32h-11zM51-12H38v32h11z', hair)}${hat !== undefined ? hat : cap === false ? '' : `${p('M-54 0C-56-68 56-68 54 0 20-12-20-12-54 0z', c)}${p('M-62 0C-54-20 54-20 62 0 26 12-26 12-62 0z', brim)}`}${blinks ? '<g class="blinks">' : ''}${shut ? l('M-29 19Q-22 9-15 19M15 19Q22 9 29 19', '#241A1C', 4.5) : `${e(-22 + look, 16, 5.5, 7, '#241A1C')}${e(22 + look, 16, 5.5, 7, '#241A1C')}${e(-20 + look, 13.500, 1.900, 2.300, w)}${e(24 + look, 13.500, 1.900, 2.300, w)}`}${blinks ? '</g>' : ''}${e(-34, 32, 8, 5, 'rgba(232,96,84,.32)')}${e(34, 32, 8, 5, 'rgba(232,96,84,.32)')}${wear}${mouth(mood)}
    ${cap === false || hat !== undefined ? '' : mark}${over}`; };
export const headOf = (o = {}) => `<g stroke-linecap="round" stroke-linejoin="round">${features(o)}</g>`;
export function person({ hand = [[-33, -40], [33, -40]], foot = [[-13, 0], [13, 0]], tilt = 0, lean = 0, legs = true, hands = true, pants = '#2C3150', shoes = w, chest = '', ...o } = {}) {
  const { skin = SKINS[2], tone: [c, dark] = ['#F5A524', '#C97A0E'] } = o;
  const arm = (i) => { const k = i ? 1 : -1, [a, b] = hand[i], x = k * 19 + lean, far = Math.hypot(a - x, b + 70) < 50 ? 12 : 5; return `M${x}-70Q${(x + a) / 2 + k * far} ${(b - 70) / 2 + (b < -70 ? 8 : 2)} ${a} ${b}`; }, leg = (i) => `M${i ? 10 : -10}-36Q${(foot[i][0] + (i ? 10 : -10)) / 2} ${(foot[i][1] - 42) / 2} ${foot[i][0]} ${foot[i][1] - 6}`, shoe = (i) => `M${foot[i][0] - 9} ${foot[i][1] - 3}q0-9 9-9t10 9q-10 7-19 0z`, both = (f) => (legs ? [0, 1].map(f).join('') : '');
  const torso = `M${-15 + lean}-81H${15 + lean}Q${27 + lean}-79 ${26 + lean}-60L22-38Q21-27 10-27H-10Q-21-27-22-38L${-26 + lean}-60Q${-27 + lean}-79 ${-15 + lean}-81z`;
  return `<g stroke-linecap="round" stroke-linejoin="round">${both((i) => l(leg(i), w, 29) + `<path d="${shoe(i)}" fill="${w}" stroke="${w}" stroke-width="14"/>`)}<path d="${torso}" fill="${w}" stroke="${w}" stroke-width="14"/>${[0, 1].map((i) => l(arm(i), w, 28) + `${hands ? `<circle cx="${hand[i][0]}" cy="${hand[i][1]}" r="16" fill="${w}"/>` : ''}`).join('')}
    ${both((i) => l(leg(i), pants, 15) + `<path d="${shoe(i)}" fill="${shoes}" stroke="#1C2038" stroke-width="3"/>`)}${p(torso, c)}${p(`M${8 + lean}-81H${15 + lean}Q${27 + lean}-79 ${26 + lean}-60L22-38Q21-27 10-27H4Q16-54 ${8 + lean}-81z`, dark)}${chest}${l(arm(0), c, 14)}${l(arm(1), dark, 14)}${hands ? hand.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="${skin}"/>`).join('') : ''}
    <g transform="translate(${lean * 1.3} -136) rotate(${tilt})">${features(o)}</g></g>`;
}

export const palm = (x, y, skin) => `<circle cx="${x}" cy="${y}" r="16" fill="${w}"/><circle cx="${x}" cy="${y}" r="9" fill="${skin}"/>`;

// Eight of them come back again and again, four to a team. who(team, which, {...}) is one of them from head to toe, in the color of the team; anything above can be changed.
export const TEAMS = [['#F5A524', '#C97A0E', '#D58A10'], ['#1FAE7C', '#11805A', '#148A61']], STAR = '<path d="M0-44L3.900-35.500 13-34.500 6.200-28.300 8.100-19.300 0-23.800-8.100-19.300-6.200-28.300-13-34.500-3.900-35.500z" fill="#fff"/>';
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
export const WHO = [[
  // long hair and gold hoops
  { skin: '#E0A878', hair: '#2B1A1E', mood: 2, back: [['M-45-18C-64 8-66 42-60 62Q-57 73-45 72Q-20 70 0 71T45 72Q57 73 60 62C66 42 64 8 45-18z', '#2B1A1E']], wear: '<g fill="none" stroke="#FFD15C" stroke-width="4"><circle cx="-53" cy="34" r="7"/><circle cx="53" cy="34" r="7"/></g>' },
  // Lola: silver hair in a bun, and glasses
  { skin: '#F0C39C', hair: '#C9CED8', mood: 0, tilt: -4, back: [[disc(0, -62, 15), '#C9CED8']], wear: '<g fill="rgba(255,255,255,.28)" stroke="#7A2430" stroke-width="4"><circle cx="-22" cy="15" r="12.500"/><circle cx="22" cy="15" r="12.500"/><path d="M-9.500 13Q0 9 9.500 13" fill="none"/></g>' },
  // headphones
  { skin: '#8F5A38', hair: '#1D1418', mood: 5, shut: 1, tilt: 4, back: [['M-57-2C-62-74 62-74 57-2L50-2C52-64-52-64-50-2z', '#F4F6FA']], wear: '<rect x="-65" y="-6" width="16" height="32" rx="8" fill="#E5342B"/><rect x="49" y="-6" width="16" height="32" rx="8" fill="#E5342B"/>' },
  // a mustache
  { skin: '#C98A5B', hair: '#2E2226', mood: 5, wear: '<path d="M-25 28Q-12 16 0 23Q12 16 25 28Q12 31 0 27Q-12 31-25 28z" fill="#2E2226"/>' }
], [
  // pigtails
  { skin: '#F0C39C', hair: '#4A2618', mood: 2, back: [[disc(-64, -14, 18) + disc(64, -14, 18), '#4A2618'], [disc(-50, -20, 6) + disc(50, -20, 6), '#FF5E7A']] },
  // a beard and sunglasses
  { skin: '#B97A4C', hair: '#2B2024', mood: 5, tilt: -4, wear: '<path d="M-47 26C-38 34-26 28-14 29H14C26 28 38 34 47 26C43 78-43 78-47 26z" fill="#2B2024"/><path d="M-23 27Q0 21 23 27Q21 58 0 58T-23 27z" fill="#B97A4C"/><path d="M-39 6H-4V15Q-6 30-21 30T-39 15zM4 6H39V15Q37 30 22 30T4 15z" fill="#15151C"/><path d="M-6 10H6" stroke="#15151C" stroke-width="5"/><path d="M-33 10H-23L-31 21zM10 10H20L12 21z" fill="#fff" opacity=".35"/>' },
  // a headscarf
  { skin: '#E0A878', hair: '#1B1B22', mood: 5, shut: 1, tilt: 4, cap: false, back: [['M-60 8C-68-72 68-72 60 8C64 44 54 70 36 80Q0 90-36 80C-54 70-64 44-60 8z', '#E8568F']], wear: '<path fill-rule="evenodd" d="M-60 8C-68-72 68-72 60 8C62 44 42 76 0 76S-62 44-60 8zM-39 13C-39 46-22 65 0 65S39 46 39 13C39-25-39-25-39 13z" fill="#F47BAB"/>' },
  // a high bun
  { skin: '#F6D2B4', hair: '#1D1A22', mood: 4, back: [[disc(0, -62, 17), '#1D1A22']] }
]];
export const who = (t, n, o = {}) => person({ ...WHO[t][n % 4], tone: TEAMS[t], mark: STAR, ...o });
// One face, or three of a team standing together.
export const face = (t, n = 0) => `<svg class="face" viewBox="-76 -76 152 152" aria-hidden="true">${headOf({ ...WHO[t][n % 4], tone: TEAMS[t], mark: STAR })}</svg>`;
export const crew = (t) => `<svg class="crew" viewBox="-166 -226 332 236" aria-hidden="true">${[[-100, .84, 1], [100, .84, 2]].map(([x, s, n]) => `<g transform="translate(${x} -6) scale(${s})"><g class="bob">${who(t, n)}</g></g>`).join('')}<g transform="translate(0 2) scale(.96)"><g class="bob">${who(t, t ? 3 : 0, { hand: [[-33, -40], [68, -134]] })}</g></g></svg>`;
