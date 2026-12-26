// THE FLYAWAYS: ten suspects, four things a witness might notice about each.
// The four numbers follow one rule (the last is the sum of the others, mod 4),
// so any three clues always point to exactly one bird. Keep to it when adding one.

export const TRAITS = [
  { key: 'wears', label: 'Wears', values: ['a bow tie', 'goggles', 'a striped scarf', 'a straw hat'], say: [
    ['There was a very neat bow tie, I remember that.', 'They stopped at my mirror to straighten a bow tie.'],
    ['They had goggles on. Indoors.', 'I could not see their eyes behind those goggles.'],
    ['Their striped scarf got caught in my door.', 'Lovely striped scarf. In this weather!'],
    ['They tipped a straw hat at me.', 'The wind took their straw hat, and they chased it down the street.']] },
  { key: 'carries', label: 'Carries', values: ['a trunk', 'a backpack', 'a violin case', 'a hatbox'], say: [
    ['It took two of us to lift their trunk.', 'They sat on a big old trunk to get it shut.'],
    ['Everything they owned was in one backpack.', 'Their backpack knocked over my whole display.'],
    ['They had a violin case. It did not sound like a violin.', 'They would not let me touch the violin case.'],
    ['They were hugging a round hatbox.', 'Something inside their hatbox was ticking.']] },
  { key: 'eats', label: 'Always eating', values: ['mangoes', 'popcorn', 'pickles', 'doughnuts'], say: [
    ['They left a mango stone on my counter.', 'Their feathers were sticky with mango.'],
    ['I followed a trail of popcorn to the door.', 'They crunched popcorn the whole time I was talking.'],
    ['They ate pickles straight from the jar.', 'You could smell the pickles before you saw them.'],
    ['They paid me in coins covered in doughnut sugar.', 'They bought every doughnut I had.']] },
  { key: 'habit', label: 'Can\'t stop', values: ['whistling', 'doing card tricks', 'tap dancing', 'telling jokes'], say: [
    ['They whistled the same tune, over and over.', 'I heard whistling long after they had gone.'],
    ['They pulled the ace of spades out of my ear.', 'They made me pick a card. Any card.'],
    ['They tap danced the whole time they stood in the queue.', 'My floor is covered in scuffs from all that tap dancing.'],
    ['They told me a joke about a chicken and a road.', 'They laughed at their own jokes, all of them.']] },
];

export const BIRDS = [
  { id: 'rosa', name: 'Rosa Stiltz', kind: 'Flamingo', t: [0, 1, 2, 3], bg: '#F7C948', body: '#F27C8D', wing: '#D9566C', beak: '#FBE9DC', tip: '#173B45', leg: '#D9566C', neck: 78, s: 'hook' },
  { id: 'bill', name: 'Bill Overdue', kind: 'Toucan', t: [1, 0, 0, 1], bg: '#8ED1C6', body: '#1F3138', wing: '#0F2026', belly: '#FFF3DC', beak: '#F2882D', tip: '#B7371F', leg: '#5B8FA8', neck: 26, s: 'huge' },
  { id: 'hoot', name: 'Hoot Couture', kind: 'Owl', t: [2, 3, 1, 2], bg: '#F2A65A', body: '#8A5A3C', wing: '#6B4129', belly: '#EBCFA6', beak: '#F7C948', leg: '#F7C948', neck: 12, s: 'owl' },
  { id: 'pouch', name: 'Pouch Mahoney', kind: 'Pelican', t: [3, 2, 0, 1], bg: '#4FA3B8', body: '#FDF8EE', wing: '#CBD8D8', beak: '#F7B733', tip: '#E8743B', leg: '#E8743B', neck: 50, s: 'pouch' },
  { id: 'stubbs', name: 'Stubbs Seaworthy', kind: 'Puffin', t: [1, 1, 1, 3], bg: '#F4B8A8', body: '#22343C', wing: '#14242B', belly: '#FFFFFF', face: '#FFFFFF', beak: '#E8562A', tip: '#F7C948', leg: '#E8562A', neck: 18, s: 'wedge' },
  { id: 'gloria', name: 'Vane Gloria', kind: 'Peacock', t: [0, 2, 3, 1], bg: '#F6DFA4', body: '#1F6FA8', wing: '#175582', beak: '#CBD8D8', leg: '#8A7A5C', neck: 56, s: 'small', fan: 1 },
  { id: 'tux', name: 'Tux Deluxe', kind: 'Penguin', t: [0, 0, 0, 0], bg: '#BFDCE6', body: '#26343F', wing: '#17222B', belly: '#FFFFFF', beak: '#F2882D', leg: '#F2882D', neck: 14, s: 'small', tall: 1 },
  { id: 'slim', name: 'Slim Wader', kind: 'Heron', t: [2, 0, 3, 1], bg: '#A8C686', body: '#7F98A8', wing: '#5D7788', belly: '#E8EEF0', face: '#F4F7F7', beak: '#F0B63A', leg: '#6E6248', neck: 84, s: 'spear', crest: '#22343C' },
  { id: 'polly', name: 'Polly Graph', kind: 'Parrot', t: [3, 3, 2, 0], bg: '#F7D774', body: '#2E9E6B', wing: '#E0432F', belly: '#8FD16A', beak: '#F4EBDD', tip: '#22343C', leg: '#6B6257', neck: 22, s: 'hook' },
  { id: 'nigel', name: 'No-Fly Nigel', kind: 'Kiwi', t: [2, 2, 2, 2], bg: '#C9B7E0', body: '#7A5640', wing: '#6A4835', beak: '#E9D9B8', leg: '#C99A5B', neck: 10, s: 'long', round: 1 },
];

export const PIGEON = { id: 'pigeon', name: 'Pigeon', kind: 'Pigeon', t: [], body: '#8FA3B0', wing: '#6F8593', belly: '#B9C8CF', beak: '#F2C08A', leg: '#E27A6B', neck: 24, s: 'small', collar: 1 };

const BEAKS = {
  small: (x, y, b) => `<path d="M${x + 20} ${y - 6}l24 9-24 7z" fill="${b.beak}"/>`,
  spear: (x, y, b) => `<path d="M${x + 16} ${y - 7}l62 9-62 7z" fill="${b.beak}"/>`,
  long: (x, y, b) => `<path d="M${x + 14} ${y - 6}q44 4 58 44q-26-26-60-28z" fill="${b.beak}"/>`,
  hook: (x, y, b) => `<path d="M${x + 12} ${y - 16}q36-2 34 30q-2 10-8 14q-2-20-26-22z" fill="${b.beak}"/><path d="M${x + 45} ${y + 6}q2 16-7 22q-2-10-6-15z" fill="${b.tip}"/>`,
  huge: (x, y, b) => `<path d="M${x + 12} ${y - 20}q62-16 74 26q2 10-6 14q-20-18-68-12z" fill="${b.beak}"/><path d="M${x + 72} ${y - 14}q13 10 14 20q2 10-6 14q-6-6-12-8q8-12 4-26z" fill="${b.tip}"/>`,
  pouch: (x, y, b) => `<path d="M${x + 12} ${y - 2}h66q-6 40-40 40q-24 0-30-26z" fill="${b.beak}"/><path d="M${x + 12} ${y - 10}q40 0 74 8q2 6-4 6h-70z" fill="${b.tip}"/>`,
  wedge: (x, y, b) => `<path d="M${x + 14} ${y - 18}q36 2 40 24q-14 14-40 14z" fill="${b.beak}"/><path d="M${x + 14} ${y - 18}q8 1 14 4v32q-6 2-14 2z" fill="${b.tip}"/>`,
  duck: (x, y, b) => `<path d="M${x + 14} ${y - 6}q18-6 28 2q14 2 14 7q0 3-42 2z" fill="${b.beak}"/>`,
  crow: (x, y, b) => `<path d="M${x + 14} ${y - 12}q34 0 46 16l-46 2z" fill="${b.beak}"/>`,
  stork: (x, y, b) => `<path d="M${x + 16} ${y - 8}l56 12-56 1z" fill="${b.beak}"/>`,
  gull: (x, y, b) => `<path d="M${x + 14} ${y - 9}q30-2 40 8q2 6-2 10q-6-8-38-5z" fill="${b.beak}"/>`,
  hen: (x, y, b) => `<path d="M${x + 14} ${y + 8}q0 16 8 16t6-16z" fill="#D6402F"/><path d="M${x + 16} ${y - 9}l24 12-24 2z" fill="${b.beak}"/>`,
  owl: (x, y, b) => `<path d="M${x - 8} ${y + 4}h16l-8 16z" fill="${b.beak}"/>`,
};

// The lower half of a witness's beak. It opens and shuts while they talk.
const JAW = { small: 34, duck: 50, crow: 50, stork: 58, gull: 46, hen: 34 };

const BAGS = [
  '<g><rect x="4" y="186" width="54" height="42" rx="4" fill="#A6482B"/><path d="M4 200h54M18 186v42M44 186v42" stroke="#F7C948" stroke-width="4"/></g>',
  '<g><path d="M20 186q0-16 11-16t11 16" fill="none" stroke="#173B45" stroke-width="5"/><rect x="8" y="180" width="46" height="48" rx="14" fill="#2F7F8C"/><rect x="16" y="204" width="30" height="18" rx="5" fill="#F7C948"/></g>',
  '<g><path d="M14 228q-14-2-12-20t14-16q2-8-2-14q-2-14 14-16h8q14 2 12 16q-4 6-2 14q14 0 14 16t-12 20z" fill="#22343C"/><path d="M31 170v50" stroke="#F2A65A" stroke-width="4"/></g>',
  '<g><rect x="4" y="190" width="56" height="38" rx="4" fill="#E98BA0"/><rect x="0" y="180" width="64" height="14" rx="5" fill="#C5546F"/><path d="M14 180q18-26 36 0" fill="none" stroke="#C5546F" stroke-width="4"/></g>',
];

/** Clothes and luggage on their own. nx, ny is the neck and hx, hy the head. */
export const wearArt = (v, nx, ny, hx, hy) => [
  `<path d="M${nx} ${ny}l-20-12v24zM${nx} ${ny}l20-12v24z" fill="#E8562A"/><circle cx="${nx}" cy="${ny}" r="6" fill="#B7371F"/>`,
  `<path d="M${hx - 26} ${hy - 8}h30" stroke="#6B4129" stroke-width="7"/><circle cx="${hx + 7}" cy="${hy - 6}" r="14" fill="#BFE6EE" fill-opacity=".85" stroke="#E0A526" stroke-width="5"/><circle cx="${hx + 9}" cy="${hy - 6}" r="4" fill="#10242B"/>`,
  `<path d="M${nx - 22} ${ny - 4}q22 14 44 0" fill="none" stroke="#E0432F" stroke-width="15" stroke-linecap="round"/><path d="M${nx - 14} ${ny}l-8 46h18l6-42z" fill="#E0432F"/><path d="M${nx - 17} ${ny + 14}h17M${nx - 20} ${ny + 30}h17M${nx - 2} ${ny - 4}v14M${nx + 12} ${ny - 7}v13" stroke="#fff" stroke-width="5"/>`,
  `<ellipse cx="${hx}" cy="${hy - 20}" rx="42" ry="8" fill="#E9C46A"/><path d="M${hx - 22} ${hy - 21}v-20q22-10 44 0v20q-22 7-44 0z" fill="#F4D88B"/><path d="M${hx - 22} ${hy - 30}q22 7 44 0v9q-22 7-44 0z" fill="#2F7F8C"/>`,
][v];
export const bagArt = v => BAGS[v];

/** One bird as an SVG string. Everything is drawn from the entry above. */
export function bird(b, { bag = true, wear = true } = {}) {
  const cx = 104, rx = b.round ? 56 : b.tall ? 42 : 48, ry = b.round ? 50 : b.tall ? 60 : 44;
  const by = b.tall ? 162 : b.neck > 70 ? 150 : 166;
  const hx = cx + (b.s === 'owl' ? 0 : b.tall ? 4 : 20), hy = Math.max(44, by - ry - b.neck + 8), hr = b.s === 'owl' ? 38 : 26;
  const o = [];
  if (b.fan) {
    for (let i = -4; i <= 4; i++) o.push(`<g transform="rotate(${i * 19} ${cx - 6} ${by})"><path d="M${cx - 6} ${by}L${cx - 22} 46q16-34 32 0z" fill="${i % 2 ? '#2E9E6B' : '#23805A'}"/><circle cx="${cx - 6}" cy="50" r="10" fill="#F7C948"/><circle cx="${cx - 6}" cy="50" r="5" fill="#1F6FA8"/></g>`);
  }
  o.push(`<path d="M${cx - 14} ${by + ry - 8}V228h-10m10 0h12M${cx + 16} ${by + ry - 8}V228h-10m10 0h12" fill="none" stroke="${b.leg}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
  if (!b.round && !b.fan) o.push(`<path d="M${cx - rx + 14} ${by - 8}l-34 26 6 12 44 4z" fill="${b.wing}"/>`);
  o.push(`<path d="M${cx + 10} ${by - 14}Q${hx - (b.neck > 60 ? 34 : 6)} ${(by + hy) / 2} ${hx} ${hy}" fill="none" stroke="${b.body}" stroke-width="${b.neck > 60 ? 22 : 42}" stroke-linecap="round"/>`);
  o.push(`<ellipse cx="${cx}" cy="${by}" rx="${rx}" ry="${ry}" fill="${b.body}"/>`);
  o.push(`<ellipse cx="${cx + 2}" cy="${by - ry * .3}" rx="${rx * .8}" ry="${ry * .6}" fill="#fff" opacity=".09"/>`);
  if (b.belly) o.push(`<ellipse cx="${cx + 14}" cy="${by + 8}" rx="${rx * .62}" ry="${ry * .74}" fill="${b.belly}"/>`);
  o.push(`<path d="M${cx - rx + 8} ${by - 18}q44-14 52 22q-10 26-44 22q-14-20-8-44z" fill="${b.wing}"/>`);
  o.push('<g class="head">', `<circle cx="${hx}" cy="${hy}" r="${hr}" fill="${b.body}"/>`);
  if (b.crest) o.push(`<path d="M${hx + 8} ${hy - 24}q-40-6-60 14q26-4 48 6z" fill="${b.crest}"/>`);
  if (b.fan) o.push([-1, 0, 1].map(i => `<path d="M${hx} ${hy - 22}l${i * 10} -18" stroke="#175582" stroke-width="3"/><circle cx="${hx + i * 10}" cy="${hy - 42}" r="4" fill="#F7C948"/>`).join(''));
  if (b.s === 'owl') o.push(`<path d="M${hx - 34} ${hy - 14}l-4-30 28 14zM${hx + 34} ${hy - 14}l4-30-28 14z" fill="${b.wing}"/><circle cx="${hx - 16}" cy="${hy - 4}" r="17" fill="${b.belly}"/><circle cx="${hx + 16}" cy="${hy - 4}" r="17" fill="${b.belly}"/>`);
  if (b.face) o.push(`<ellipse cx="${hx + 6}" cy="${hy + 1}" rx="17" ry="19" fill="${b.face}"/>`);
  if (b.collar) o.push(`<path d="M${hx - 26} ${hy + 22}q22 14 44 4" fill="none" stroke="#4E9C83" stroke-width="9" stroke-linecap="round"/>`);
  if (b.jaw) o.push(`<path class="jaw" d="M${hx + 14} ${hy + 1}L${hx + JAW[b.s]} ${hy + 4}Q${hx + 26} ${hy + 14} ${hx + 14} ${hy + 11}z" fill="${b.tip}"/>`);
  o.push(BEAKS[b.s](hx, hy, b));
  const eye = (x, y) => `<g class="lid"><circle cx="${x}" cy="${y}" r="7" fill="#fff"/><circle cx="${x + 2}" cy="${y}" r="3.6" fill="#10242B"/><circle cx="${x + 3.4}" cy="${y - 1.6}" r="1.2" fill="#fff"/></g>`;
  o.push(b.s === 'owl' ? eye(hx - 14, hy - 4) + eye(hx + 14, hy - 4) : eye(hx + 6, hy - 6));
  if (b.dress) {
    if (b.dress.sleepy) o.push(`<path d="M${hx - 3} ${hy - 5}a9 9 0 0118 0z" fill="${b.wing}"/>`);
    o.push(`<g transform="translate(${hx} ${hy})">${b.dress.head}</g>`);
  }
  o.push('</g>');
  if (b.dress) o.splice(o.indexOf('<g class="head">'), 0, `<g transform="translate(${cx} ${by})"><path d="M26-4L62 6" stroke="${b.wing}" stroke-width="15" stroke-linecap="round"/>${b.dress.front}</g>`);
  if (wear && b.t.length) {
    const ny = hy + hr + 4, nx = hx - (b.s === 'owl' ? 0 : b.neck > 60 ? 12 : 4);
    o.push(wearArt(b.t[0], nx, ny, hx, hy));
  }
  if (bag && b.t.length) o.push(BAGS[b.t[1]]);
  return `<svg class="bird" viewBox="0 0 200 240" role="img" aria-label="${b.kind}">${o.join('')}</svg>`;
}
