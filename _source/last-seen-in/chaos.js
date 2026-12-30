import { castOf, witness } from './cast.js';
import { now, holdButton } from './still.js';
// THE THIEF STRIKES BACK: ten emergencies that need every pair of hands, and the clock they run on.
// An emergency is dealt out over the players: own[i] says who holds piece i. Playing on one device, a single player holds them all.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const deal = (n, hands) => { const h = mix(hands); return mix(Array.from({ length: n }, (_, i) => h[i % h.length])); };

export const EVENTS = {
  jam: { name: 'The gate is jammed!', tell: 'Everybody hammer the button!', won: 'The gate burst open', secs: [15, 13, 11] },
  fake: { name: 'A fake postcard!', tell: 'One of these is a lie. Read them out, then tap the fake.', won: 'You spotted the fake', secs: [40, 32, 25] },
  bomb: { name: 'A ticking hatbox!', tell: 'Match the picture on the box to the rulebook. Cut three wires.', won: 'The hatbox stopped ticking', secs: [45, 36, 28] },
  pass: { name: 'Passports everywhere!', tell: 'Tap them in order, starting from 1. Shout the numbers!', won: 'Every passport is back in line', secs: [35, 28, 22] },
  ducks: { name: 'Ducks on the runway!', tell: 'Count your ducks, add everybody\'s together, then tap the total.', won: 'The runway is clear', secs: [45, 36, 28] },
  creep: { name: 'Tiptoe past the guard!', tell: 'Tap to tiptoe while the guard sleeps. Freeze the moment those eyes open!', won: 'You slipped past the guard', secs: [34, 30, 26] },
  bags: { name: 'The wrong suitcase!', tell: 'The thief switched them. Read out what you know, then tap the right one.', won: 'You found the right suitcase', secs: [42, 34, 27] },
  lamps: { name: 'The runway is dark!', tell: 'Somebody has the plan. Switch the lights on in that order.', won: 'The runway is lit again', secs: [42, 34, 27] },
  sign: { name: 'The sign fell apart!', tell: 'Work out which city it is, then tap its letters in order.', won: 'The sign is back up', secs: [45, 38, 30] },
  queue: { name: 'The flights are scrambled!', tell: 'Tap them in order, earliest first. Shout your times!', won: 'Every flight is back in order', secs: [45, 36, 28] },
};
const WIRES = [['Red', '#D32F2F'], ['Blue', '#1766C2'], ['Green', '#23803C'], ['Orange', '#B85600'], ['Purple', '#7A3BA8']];
const TAGS = [['⭐', 'star'], ['👑', 'crown'], ['🌙', 'moon'], ['⚓', 'anchor'], ['🍀', 'clover'], ['🔥', 'fire'], ['🐟', 'fish'], ['🎈', 'balloon']];
const TAPS = 24, CUTS = 3, STEPS = 40;
export const CAUGHT = 1e6;                          // what a phone sends when somebody moved while the guard was looking
export const HAMMER = ['jam', 'creep'];             // emergencies where everybody taps as fast as they can
const BAGS = [[['red', '#C8322F'], ['blue', '#1F6FC4'], ['green', '#2B8A4B'], ['yellow', '#E9B13B']], ['plain', 'striped', 'spotted'], [['a star', '⭐'], ['a heart', '❤️'], ['an anchor', '⚓'], ['a clover', '🍀']]];
/** One suitcase that needs all three facts, among others that each miss one. */
function luggage(n) {
  const any = i => Math.floor(Math.random() * BAGS[i].length), good = [any(0), any(1), any(2)], other = (i, v) => (v + 1 + Math.floor(Math.random() * (BAGS[i].length - 1))) % BAGS[i].length, same = (a, b) => a.every((v, i) => v === b[i]), all = [good];
  for (let i = 0; all.length < n; i++) { const b = [...good]; b[i % 3] = other(i % 3, b[i % 3]); if (i > 3 && i % 2) b[(i + 1) % 3] = any((i + 1) % 3); if (!all.some(x => same(x, b))) all.push(b); }
  const bags = mix(all); return { bags, right: bags.indexOf(good) };
}

/** Set one up. level is 0, 1 or 2; postcards(n) gives n true sentences and one false one: [texts, which is false]; capital() gives [the city in capital letters, its country, its flag]. */
export function makeEvent(type, hands, level, postcards, capital) {
  const ev = { n: Date.now(), type, hands, t: EVENTS[type].secs[level] * 1000, cut: 0 };
  if (HAMMER.includes(type)) ev.taps = {};
  if (type === 'creep') {      // when the guard looks up, in milliseconds after the start: [from, to]
    ev.caught = {}; ev.looks = [];
    for (let t = 2200 + Math.random() * 1500; t < ev.t; t += 2400 + Math.random() * (3400 - level * 500)) { const to = t + 1700 + Math.random() * 1300; ev.looks.push([Math.round(t), Math.round(to)]); t = to; }
  }
  if (type === 'bags') {
    const { bags, right } = luggage(Math.max(6, Math.min(16, hands.length * 2)));
    Object.assign(ev, { bags, right, dead: [], own: deal(bags.length, hands), knows: deal(3, hands) });
  }
  if (type === 'lamps') {
    const boss = mix(hands)[0], rest = hands.filter(h => h !== boss), to = rest.length ? rest : hands, plan = [];
    for (let i = 0; i < 5 + level; i++) plan.push(mix([0, 1, 2, 3].filter(c => c !== plan.at(-1)))[0]);
    Object.assign(ev, { boss, plan, own: deal(Math.max(4, to.length), to), next: 0, at: 0 });
  }
  if (type === 'sign') {
    const [word, country, flag] = capital(), extra = Math.max(level, Math.min(hands.length, 14) - word.length), others = mix([...'ABDEGIKLMNOPRSTU'].filter(c => !word.includes(c)));
    ev.chars = mix([...word, ...others.slice(0, extra)]); Object.assign(ev, { word, country, flag, next: 0, used: [], own: deal(ev.chars.length, hands) });
  }
  if (type === 'fake') { const [cards, bad] = postcards(Math.max(4, Math.min(8, hands.length))); Object.assign(ev, { cards, bad, dead: [], own: deal(cards.length, hands) }); }
  if (type === 'bomb') {
    const boss = mix(hands)[0], rest = hands.filter(h => h !== boss);
    Object.assign(ev, { boss, rules: mix(TAGS.map((_, i) => i)).map(i => [i, Math.floor(Math.random() * WIRES.length)]), own: deal(TAGS.length, rest.length ? rest : hands), tag: Math.floor(Math.random() * TAGS.length), done: 0 });
  }
  if (type === 'pass') { ev.next = 0; ev.own = deal(Math.max(9, Math.min(16, hands.length * 3)), hands); ev.spots = mix(ev.own.map((_, i) => i)); }
  if (type === 'ducks') {
    ev.own = deal(Math.max(3, hands.length), hands); ev.flocks = ev.own.map(() => 1 + Math.floor(Math.random() * (4 + level))); ev.boss = mix(hands)[0];
    const sum = ev.flocks.reduce((a, b) => a + b, 0), low = Math.max(1, sum - Math.floor(Math.random() * 5));
    Object.assign(ev, { sum, opts: Array.from({ length: 5 }, (_, i) => low + i), dead: [] });
  }
  if (type === 'queue') {
    ev.own = deal(Math.max(6, Math.min(14, hands.length * 2)), hands); ev.next = 0;
    let t = 300 + Math.floor(Math.random() * 60);      // minutes past midnight, always getting later
    ev.times = ev.own.map(() => { t += 7 + Math.floor(Math.random() * 90); return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; });
    ev.spots = mix(ev.own.map((_, i) => i));
  }
  return ev;
}
/** Somebody left in the middle of it: their pieces go to somebody else. */
export function rehome(ev, gone, to) {
  ev.hands = ev.hands.filter(h => h !== gone); if (!ev.hands.length) ev.hands = [to];
  for (const list of ['own', 'knows']) if (ev[list]) ev[list] = ev[list].map(h => (h === gone ? to : h));
  if (ev.boss === gone) ev.boss = to;
}
const hammered = ev => Object.values(ev.taps).reduce((a, b) => a + b, 0) / ((ev.type === 'creep' ? STEPS : TAPS) * ev.hands.length);
/** Is the guard looking? ms counts from the start of the emergency. Gives back when they looked up, or 0. */
export const looking = (ev, ms) => ev.looks.find(([from, to]) => ms >= from && ms < to)?.[0] || 0;
/** One tap. Gives back 'won', 'slip' (a mistake, which burns seconds), 'ok', or '' when it means nothing. */
export function playEvent(ev, id, x) {
  if (!ev.hands.includes(id) || !Number.isInteger(x) || x < 0) return '';
  if (ev.type === 'jam') { ev.taps[id] = Math.max(ev.taps[id] || 0, Math.min(x, TAPS * 3)); return hammered(ev) >= 1 ? 'won' : 'ok'; }
  if (ev.type === 'creep') {
    if (x < CAUGHT) { ev.taps[id] = Math.max(ev.taps[id] || 0, Math.min(x, STEPS * 3)); return hammered(ev) >= 1 ? 'won' : 'ok'; }
    if (!ev.look || ev.caught[id] === ev.look) return '';      // once for every time the guard looks up
    ev.caught[id] = ev.look; ev.cut += 3000; return 'slip';
  }
  if (ev.type === 'bags') {
    if (ev.own[x] !== id || ev.dead.includes(x)) return '';
    if (x === ev.right) return 'won';
    ev.dead.push(x); ev.cut += 5000; return 'slip';
  }
  if (ev.type === 'lamps') {
    if (ev.own[x] !== id) return '';
    if (x % 4 === ev.plan[ev.next]) { ev.at = now(); return ++ev.next >= ev.plan.length ? 'won' : 'ok'; }
    if (x % 4 === ev.plan[ev.next - 1] && now() - ev.at < 1500) return '';      // two people had the same light
    ev.cut += 2000; return 'slip';
  }
  if (ev.type === 'sign') {
    if (ev.own[x] !== id || ev.used.includes(x)) return '';
    if (ev.chars[x] === ev.word[ev.next]) { ev.used.push(x); return ++ev.next >= ev.word.length ? 'won' : 'ok'; }
    ev.cut += 2000; return 'slip';
  }
  if (ev.type === 'fake') {
    if (ev.own[x] !== id || ev.dead.includes(x)) return '';
    if (x === ev.bad) return 'won';
    ev.dead.push(x); ev.cut += 5000; return 'slip';
  }
  if (ev.type === 'bomb') {
    if (ev.boss !== id || !WIRES[x]) return '';
    const good = ev.rules.find(r => r[0] === ev.tag)[1] === x;
    if (good && ++ev.done >= CUTS) return 'won';
    ev.tag = (ev.tag + 1 + Math.floor(Math.random() * (TAGS.length - 1))) % TAGS.length;
    if (good) return 'ok';
    ev.cut += 5000; return 'slip';
  }
  if (ev.type === 'ducks') {
    if (ev.boss !== id || ev.opts[x] == null || ev.dead.includes(x)) return '';
    if (ev.opts[x] === ev.sum) return 'won';
    ev.dead.push(x); ev.cut += 5000; return 'slip';
  }
  if (ev.own[x] !== id || x < ev.next) return '';
  if (x === ev.next) return ++ev.next >= ev.own.length ? 'won' : 'ok';
  ev.cut += 2000; return 'slip';
}
/** What one player may see. Never holds the answer. Without an id: only what belongs on the big screen. */
export function pieceOf(ev, id) {
  const mine = i => ev.own[i] === id;
  if (ev.type === 'jam') return { p: Math.min(100, Math.round(hammered(ev) * 100)) };
  if (ev.type === 'creep') return { p: Math.min(100, Math.round(hammered(ev) * 100)), look: ev.look || 0 };
  if (ev.type === 'bags') return { facts: ev.bags[ev.right].map((v, i) => [i, v]).filter(f => ev.knows[f[0]] === id), bags: ev.bags.map((b, i) => [i, ...b, ev.dead.includes(i)]).filter(b => mine(b[0])) };
  if (ev.type === 'lamps') return { next: ev.next, of: ev.plan.length, plan: ev.boss === id ? ev.plan : null, lamps: ev.own.map((_, i) => i).filter(mine) };
  if (ev.type === 'sign') return { country: ev.country, flag: ev.flag, got: ev.word.slice(0, ev.next), of: ev.word.length, letters: ev.chars.map((c, i) => [i, c, ev.used.includes(i)]).filter(c => mine(c[0])) };
  if (ev.type === 'fake') return { left: ev.cards.length - ev.dead.length, cards: ev.cards.map((c, i) => [i, c, ev.dead.includes(i)]).filter(c => mine(c[0])) };
  if (ev.type === 'bomb') return { done: ev.done, tag: ev.boss === id ? ev.tag : null, rules: ev.rules.filter((_, i) => mine(i)) };
  if (ev.type === 'ducks') return { flocks: ev.flocks.filter((_, i) => mine(i)), opts: ev.boss === id ? ev.opts : null, dead: ev.dead };
  if (ev.type === 'queue') return { left: ev.own.length - ev.next, times: ev.spots.filter(mine).map(i => [i, ev.times[i], i < ev.next]) };
  return { next: ev.next, of: ev.own.length, nums: ev.spots.filter(mine) };
}

const tap = (x, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="ev" data-x="${x}" ${extra}>${label}</button>`;
export const fuse = `<div class="fuse"><span></span><b></b>${holdButton()}</div>`;
const guard = look => `<div class="guard ${look ? 'awake' : ''}" role="img" aria-label="${look ? 'The guard is looking' : 'The guard is asleep'}">${witness(castOf('Museum'))}<b>${look ? 'FREEZE!' : 'Zzz…'}</b></div>`;
const suitcase = (c, p, s) => `<svg viewBox="0 0 120 104" aria-hidden="true"><path d="M44 24v-10q0-8 8-8h16q8 0 8 8v10" fill="none" stroke="#3A2A20" stroke-width="7"/><rect x="6" y="22" width="108" height="76" rx="13" fill="${BAGS[0][c][1]}"/>${p === 1 ? '<path d="M22 22h12v76H22zM86 22h12v76H86z" fill="#fff" opacity=".85"/>' : p === 2 ? `<g fill="#fff" opacity=".85">${[[22, 38], [98, 38], [22, 82], [98, 82], [60, 32], [60, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>` : ''}<circle cx="60" cy="61" r="21" fill="#FFFDF3"/><text x="60" y="70" text-anchor="middle" font-size="25">${BAGS[2][s][1]}</text></svg>`;
const fact = ([i, v]) => ['It is ', 'It is ', 'It has '][i] + (i === 1 ? BAGS[1][v] : BAGS[i][v][0]);
/** The emergency, drawn. big is the shared screen, where nobody taps. */
export function eventCard(type, v, big) {
  const e = EVENTS[type], look = '<p class="eyes">Look at your phones!</p>';
  const body = {
    jam: () => `<div class="force"><span style="width:${v.p}%"></span></div>${big ? look : tap(0, 'PUSH!', 'mash')}`,
    creep: () => `${guard(v.look)}<div class="force"><span style="width:${v.p}%"></span></div>${big ? look : tap(0, v.look ? 'FREEZE!' : 'Tiptoe', `mash soft ${v.look ? 'stop' : ''}`)}`,
    bags: () => (big ? look : `${v.facts.length ? `<ul class="facts-known">${v.facts.map(f => `<li>${fact(f)}.</li>`).join('')}</ul>` : '<p class="eyes">Listen to what the others know.</p>'}${v.bags.length ? `<div class="belt">${v.bags.map(([i, c, p, s, dead]) => tap(i, suitcase(c, p, s), dead ? 'dead' : '', `aria-label="${BAGS[0][c][0]}, ${BAGS[1][p]}, with ${BAGS[2][s][0]}" ${dead ? 'disabled' : ''}`)).join('')}</div>` : ''}`),
    lamps: () => `<div class="lamps-on" role="img" aria-label="${v.next} of ${v.of} lights are on">${Array.from({ length: v.of }, (_, i) => `<i class="${i < v.next ? 'on' : i === v.next ? 'now' : ''}" ${v.plan ? `style="--w:${WIRES[v.plan[i]][1]}"` : ''}>${v.plan ? `<span>${WIRES[v.plan[i]][0]}</span>` : ''}</i>`).join('')}</div>${big ? look : `${v.plan ? '<p class="eyes">You have the plan. Call out the colors!</p>' : '<p class="eyes">Listen for your color.</p>'}${v.lamps.length ? `<div class="wires">${v.lamps.map(i => tap(i, WIRES[i % 4][0], '', `style="--w:${WIRES[i % 4][1]}"`)).join('')}</div>` : ''}`}`,
    sign: () => `<p class="riddle">${v.flag} The capital of ${esc(v.country)}</p><div class="blanks" role="img" aria-label="${v.got.length} of ${v.of} letters">${Array.from({ length: v.of }, (_, i) => `<i>${v.got[i] || ''}</i>`).join('')}</div>${big ? look : v.letters.length ? `<div class="pile letters">${v.letters.map(([i, c, used]) => tap(i, c, used ? 'dead' : '', `style="--r:${(i * 37 % 13) - 6}deg" ${used ? 'disabled' : ''}`)).join('')}</div>` : '<p class="eyes">Help them spell it.</p>'}`,
    fake: () => (big ? `<p class="eyes">${v.left} postcards left. Read yours out loud!</p>` : v.cards.length ? `<div class="post">${v.cards.map(([i, c, dead]) => tap(i, `${esc(c)}${dead ? '<small>This one is true</small>' : ''}`, dead ? 'dead' : '', dead ? 'disabled' : '')).join('')}</div>` : '<p class="eyes">Listen, and help them spot the lie.</p>'),
    bomb: () => `<p class="cuts">${'✂️'.repeat(v.done)}<span>${CUTS - v.done} to cut</span></p>${big ? look : ''}${v.tag != null ? `<div class="hatbox"><i role="img" aria-label="${TAGS[v.tag][1]}">${TAGS[v.tag][0]}</i></div><div class="wires">${WIRES.map(([n, c], i) => tap(i, n, '', `style="--w:${c}"`)).join('')}</div>` : ''}${!big && v.rules.length ? `<div class="rules"><h3>Rulebook</h3>${v.tag == null ? '<p>Somebody else has the box. Ask what is on it.</p>' : ''}<ul>${v.rules.map(([t, w]) => `<li><i role="img" aria-label="${TAGS[t][1]}">${TAGS[t][0]}</i><b style="color:${WIRES[w][1]}">${WIRES[w][0]}</b></li>`).join('')}</ul></div>` : ''}`,
    pass: () => `<p class="next">Next: <b>${v.next + 1}</b> <span>of ${v.of}</span></p>${big ? look : `<div class="pile">${v.nums.map(i => tap(i, i + 1, i < v.next ? 'dead' : '', `style="--r:${(i * 37 % 13) - 6}deg" ${i < v.next ? 'disabled' : ''}`)).join('')}</div>`}`,
    ducks: () => (big ? look : `${v.flocks.length ? `<div class="ponds">${v.flocks.map(n => `<div role="img" aria-label="${n} ducks">${'<i>🦆</i>'.repeat(n)}</div>`).join('')}</div>` : ''}${v.opts ? `<div class="sums">${v.opts.map((n, i) => tap(i, n, v.dead.includes(i) ? 'dead' : '', v.dead.includes(i) ? 'disabled' : '')).join('')}</div>` : '<p class="eyes">Shout your number! Somebody else adds them up.</p>'}`),
    queue: () => `<p class="next">${v.left} to go</p>${big ? look : v.times.length ? `<div class="pile clocks">${v.times.map(([i, t, done]) => tap(i, t, done ? 'dead' : '', `style="--r:0deg" ${done ? 'disabled' : ''}`)).join('')}</div>` : '<p class="eyes">Listen, and keep the others in order.</p>'}`,
  }[type]();
  return `<div class="ev ev-${type}" data-look="${v.look || ''}">${fuse}<h2>${e.name}</h2><p>${e.tell}</p>${body}</div>`;
}
/** Move every burning fuse on the page. left and t are milliseconds. */
export function burn(left, t) {
  for (const f of document.querySelectorAll('.fuse')) {
    f.firstChild.style.width = `${Math.max(0, Math.min(100, left / t * 100))}%`;
    f.querySelector('b').textContent = Math.max(0, Math.ceil(left / 1000)); f.classList.toggle('hot', left < 8000);
  }
}
