// THE THIEF STRIKES BACK: four emergencies that need every pair of hands, and the clock they run on.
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
  queue: { name: 'The flights are scrambled!', tell: 'Tap them in order, earliest first. Shout your times!', won: 'Every flight is back in order', secs: [45, 36, 28] },
};
const WIRES = [['Red', '#D32F2F'], ['Blue', '#1766C2'], ['Green', '#23803C'], ['Orange', '#B85600'], ['Purple', '#7A3BA8']];
const TAGS = [['⭐', 'star'], ['👑', 'crown'], ['🌙', 'moon'], ['⚓', 'anchor'], ['🍀', 'clover'], ['🔥', 'fire'], ['🐟', 'fish'], ['🎈', 'balloon']];
const TAPS = 24, CUTS = 3;

/** Set one up. level is 0, 1 or 2; postcards(n) gives n true sentences and one false one: [texts, which is false]. */
export function makeEvent(type, hands, level, postcards) {
  const ev = { n: Date.now(), type, hands, t: EVENTS[type].secs[level] * 1000, cut: 0 };
  if (type === 'jam') ev.taps = {};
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
  if (ev.own) ev.own = ev.own.map(h => (h === gone ? to : h));
  if (ev.boss === gone) ev.boss = to;
}
const hammered = ev => Object.values(ev.taps).reduce((a, b) => a + b, 0) / (TAPS * ev.hands.length);
/** One tap. Gives back 'won', 'slip' (a mistake, which burns seconds), 'ok', or '' when it means nothing. */
export function playEvent(ev, id, x) {
  if (!ev.hands.includes(id) || !Number.isInteger(x) || x < 0) return '';
  if (ev.type === 'jam') { ev.taps[id] = Math.max(ev.taps[id] || 0, Math.min(x, TAPS * 3)); return hammered(ev) >= 1 ? 'won' : 'ok'; }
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
  if (ev.type === 'fake') return { left: ev.cards.length - ev.dead.length, cards: ev.cards.map((c, i) => [i, c, ev.dead.includes(i)]).filter(c => mine(c[0])) };
  if (ev.type === 'bomb') return { done: ev.done, tag: ev.boss === id ? ev.tag : null, rules: ev.rules.filter((_, i) => mine(i)) };
  if (ev.type === 'ducks') return { flocks: ev.flocks.filter((_, i) => mine(i)), opts: ev.boss === id ? ev.opts : null, dead: ev.dead };
  if (ev.type === 'queue') return { left: ev.own.length - ev.next, times: ev.spots.filter(mine).map(i => [i, ev.times[i], i < ev.next]) };
  return { next: ev.next, of: ev.own.length, nums: ev.spots.filter(mine) };
}

const tap = (x, label, cls = '', extra = '') => `<button type="button" class="${cls}" data-act="ev" data-x="${x}" ${extra}>${label}</button>`;
export const fuse = '<div class="fuse"><span></span><b></b></div>';
/** The emergency, drawn. big is the shared screen, where nobody taps. */
export function eventCard(type, v, big) {
  const e = EVENTS[type], look = '<p class="eyes">Look at your phones!</p>';
  const body = {
    jam: () => `<div class="force"><span style="width:${v.p}%"></span></div>${big ? look : tap(0, 'PUSH!', 'mash')}`,
    fake: () => (big ? `<p class="eyes">${v.left} postcards left. Read yours out loud!</p>` : v.cards.length ? `<div class="post">${v.cards.map(([i, c, dead]) => tap(i, `${esc(c)}${dead ? '<small>This one is true</small>' : ''}`, dead ? 'dead' : '', dead ? 'disabled' : '')).join('')}</div>` : '<p class="eyes">Listen, and help them spot the lie.</p>'),
    bomb: () => `<p class="cuts">${'✂️'.repeat(v.done)}<span>${CUTS - v.done} to cut</span></p>${big ? look : ''}${v.tag != null ? `<div class="hatbox"><i role="img" aria-label="${TAGS[v.tag][1]}">${TAGS[v.tag][0]}</i></div><div class="wires">${WIRES.map(([n, c], i) => tap(i, n, '', `style="--w:${c}"`)).join('')}</div>` : ''}${!big && v.rules.length ? `<div class="rules"><h3>Rulebook</h3>${v.tag == null ? '<p>Somebody else has the box. Ask what is on it.</p>' : ''}<ul>${v.rules.map(([t, w]) => `<li><i role="img" aria-label="${TAGS[t][1]}">${TAGS[t][0]}</i><b style="color:${WIRES[w][1]}">${WIRES[w][0]}</b></li>`).join('')}</ul></div>` : ''}`,
    pass: () => `<p class="next">Next: <b>${v.next + 1}</b> <span>of ${v.of}</span></p>${big ? look : `<div class="pile">${v.nums.map(i => tap(i, i + 1, i < v.next ? 'dead' : '', `style="--r:${(i * 37 % 13) - 6}deg" ${i < v.next ? 'disabled' : ''}`)).join('')}</div>`}`,
    ducks: () => (big ? look : `${v.flocks.length ? `<div class="ponds">${v.flocks.map(n => `<div role="img" aria-label="${n} ducks">${'<i>🦆</i>'.repeat(n)}</div>`).join('')}</div>` : ''}${v.opts ? `<div class="sums">${v.opts.map((n, i) => tap(i, n, v.dead.includes(i) ? 'dead' : '', v.dead.includes(i) ? 'disabled' : '')).join('')}</div>` : '<p class="eyes">Shout your number! Somebody else adds them up.</p>'}`),
    queue: () => `<p class="next">${v.left} to go</p>${big ? look : v.times.length ? `<div class="pile clocks">${v.times.map(([i, t, done]) => tap(i, t, done ? 'dead' : '', `style="--r:0deg" ${done ? 'disabled' : ''}`)).join('')}</div>` : '<p class="eyes">Listen, and keep the others in order.</p>'}`,
  }[type]();
  return `<div class="ev ev-${type}">${fuse}<h2>${e.name}</h2><p>${e.tell}</p>${body}</div>`;
}
/** Move every burning fuse on the page. left and t are milliseconds. */
export function burn(left, t) {
  for (const f of document.querySelectorAll('.fuse')) {
    f.firstChild.style.width = `${Math.max(0, Math.min(100, left / t * 100))}%`;
    f.lastChild.textContent = Math.max(0, Math.ceil(left / 1000)); f.classList.toggle('hot', left < 8000);
  }
}
