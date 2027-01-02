// BIRDS (ten drawings) , GEMS (what sits on each wedge), TEAMS (four faces each) and DOODLES (small pictures) are put in by the build.
const $ = (s, el = document) => el.querySelector(s), all = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const SPRING = 'cubic-bezier(.3,1.5,.5,1)', OUT = 'cubic-bezier(.22,1,.36,1)';
const wait = ms => new Promise(r => setTimeout(r, ms));
const cards = all('.card'), [trail, carat, chorus, easel, quint, ruse] = ['trail', 'carat', 'chorus', 'easel', 'quint', 'ruse'].map(c => $('.card.' + c));

// The newest games stand below the others, as high as the big cards above them (home.css).
const newest = cards.slice(12);
if (newest.length) { const fit = () => { const b = document.body.style; b.setProperty('--big', getComputedStyle(carat).height); b.setProperty('--rows', new Set(newest.map(c => c.offsetTop)).size); }; fit(); new ResizeObserver(fit).observe(carat); addEventListener('resize', fit); }

// A rehearsal stays a rehearsal.
if (new URLSearchParams(location.search).has('demo')) { document.querySelectorAll('a[href*="game="]').forEach(c => { c.href += '&demo'; }); all('.card:has(.trial):not([href*="game="])').forEach(c => { c.href += '?demo'; }); $('#players').href += '?demo'; }

/* ---------- The travel mystery: a suspect hurries around the world. Look too closely and another takes over ---------- */
const walker = $('.walker'), planet = $('.planet');
let who = Math.floor(Math.random() * BIRDS.length), turn = 0, hurry = 1, rush = 1, swapping = false;
walker.innerHTML = BIRDS[who];
async function swap() {
  if (swapping) return; swapping = true; rush = 7;
  await walker.animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-8deg)', offset: .3, easing: 'ease-in' }, { transform: 'translate(210%,30%) rotate(34deg)' }], { duration: 620, easing: 'ease-out', fill: 'forwards' }).finished;
  who = (who + 1 + Math.floor(Math.random() * (BIRDS.length - 1))) % BIRDS.length; walker.innerHTML = BIRDS[who];
  walker.getAnimations().forEach(a => a.cancel());
  await walker.animate([{ transform: 'translateY(-260%) rotate(-12deg)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'scale(1.16,.82)', offset: .62 }, { transform: 'scale(.95,1.07)', offset: .8 }, { transform: 'none' }], { duration: 900, easing: 'ease-in' }).finished;
  swapping = false;
}

/** Somebody is looking: the suspect jumps and hurries on, but stays in the picture. */
function startle() {
  rush = 5; if (swapping) return;
  walker.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.06,.92)', offset: .16, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-17%) rotate(-4deg)', offset: .46, easing: 'cubic-bezier(.6,0,.8,.5)' }, { transform: 'scale(1.05,.94)', offset: .76, easing: 'ease-out' }, { transform: 'none' }], { duration: 760 });
}

/* ---------- The gem wheel: a wheel with weight. A flick spins it up, and the stone it lands on throws light and jumps out ---------- */
const wheel = $('.wheel'), pin = $('.pin');
let angle = Math.random() * 360, speed = 7, shove = 0, flicked = false, kick = 0;
const flick = () => { if (speed < 60 && shove < 1) { shove = 500 + Math.random() * 280; flicked = true; } };
function toss() {
  const f = GEMS[Math.round((((-angle % 360) + 360) % 360) / 30) % 12];
  const l = document.createElement('i'); l.className = 'light'; $('.scene', carat).append(l);
  l.animate([{ transform: 'scale(.15)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'scale(1) rotate(45deg)', opacity: 0 }], { duration: 1700, easing: OUT }).onfinish = () => l.remove();
  for (let i = 0; i < 7; i++) {
    const b = document.createElement('b'); b.className = 'toss'; b.innerHTML = f; $('.scene', carat).append(b);
    const x = (i - 3) * 105 + Math.random() * 40 - 20, up = -50 - Math.random() * 90, r = x * 1.4;
    b.animate([{ transform: 'scale(.2)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translate(${x * .55}%,${up}%) rotate(${r * .5}deg)`, offset: .38, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x * 1.5}%,760%) rotate(${r * 2}deg)` }], { duration: 1500 + Math.random() * 400 }).onfinish = () => b.remove();
  }
}

/* ---------- The show: the teams take turns to shout, answers flip up, and now and then one is not on the board ---------- */
const BOARD = ['🎂', '🎤', '🎈'], SAID = ['🎤', '🎂', '🧦', '🎈'], board = $('.board'), teams = all('.team'), says = all('.says', chorus);
board.innerHTML = BOARD.map((a, i) => `<div class="slot"><b>${i + 1}</b><span>${a}<u style="width:${70 - i * 17}%"></u></span></div>`).join('');
// Two answers are up before anybody looks, so the board is never bare.
board.children[0].classList.add('up', 't1'); board.children[1].classList.add('up');
let said = 2, turns = 0, talking = false;
async function answer() {
  if (talking) return; talking = true;
  if (said === SAID.length) {
    said = 0; for (const s of [...board.children].reverse()) { s.classList.remove('up'); await wait(90); }
    await wait(600); [...board.children].forEach(s => s.classList.remove('t1'));
  }
  const a = SAID[said], t = said++ % 2, i = BOARD.indexOf(a), who = all('.p:not(.far)', teams[t])[(turns++ >> 1) % 2];
  says[t].textContent = a; says[t].classList.add('on'); who.classList.add('hop'); await wait(480);
  if (i < 0) { board.classList.add('no'); await wait(460); board.classList.remove('no'); }
  else { board.children[i].classList.toggle('t1', t === 1); board.children[i].classList.add('up'); }
  await wait(620); says[t].classList.remove('on'); who.classList.remove('hop'); await wait(220); talking = false;
}

/* ---------- The hill of paint: the pencil draws one small picture after another, and the crayons work out what it is ---------- */
const INKS = ['#1D1D1F', '#E5342B', '#F58A1F', '#F7C61E', '#2FA84F', '#2478D8', '#8A3FC7', '#F27BB0', '#8B5A33'], sheet = $('.page svg'), crayons = all('.crayon'), guess = $('.says', easel);
let pic = Math.floor(Math.random() * DOODLES.length), drawing = false;
function doodle() {
  if (drawing) return; drawing = true; const d = DOODLES[pic++ % DOODLES.length]; easel.classList.remove('got'); guess.textContent = '?'; guess.classList.add('on');
  sketch(sheet, d.d, INKS[d.c], calm ? 1 : 2600, () => { drawing = false; if (calm) $('.pen', sheet).setAttribute('transform', 'translate(96 70) rotate(24)'); guess.textContent = '!'; easel.classList.add('got'); });
}

/* ---------- The garden: the butterfly picks another flower, and all five open up for it, one after the other ---------- */
const butterfly = $('.butterfly'), REST = [[-26, 272], [84, 192], [200, 140], [318, 196], [428, 276]]; let perch = 2, flying = false;
const sit = i => `translate(calc(var(--k)*${REST[i][0] - 200}),calc(var(--k)*${REST[i][1] - 26})) rotate(${i < 2 ? -14 : 12}deg)`;
butterfly.style.transform = sit(perch);
async function pop() {
  if (flying) return; flying = true; const from = perch; while (perch === from) perch = Math.floor(Math.random() * 5);
  const mid = (REST[from][0] + REST[perch][0]) / 2 - 200, high = Math.max(84, Math.min(REST[from][1], REST[perch][1]) - 110); quint.classList.add('five');
  butterfly.classList.add('fly'); butterfly.style.transform = sit(perch);
  await butterfly.animate([{ transform: sit(from), easing: 'ease-out' }, { transform: `translate(calc(var(--k)*${mid}),calc(var(--k)*${high})) rotate(${REST[perch][0] > REST[from][0] ? 26 : -26}deg)`, easing: 'ease-in' }, { transform: sit(perch) }], { duration: 1500 }).finished;
  butterfly.classList.remove('fly'); await wait(500); quint.classList.remove('five'); flying = false;
}

/* ---------- The hidden clock: it runs, goes blank, and now and then somebody stops it dead on ---------- */
const watch = $('.watch'), tempo = $('.clock'), hand = $('.hand'), digits = $('b', watch);
let clock = 0, held = 0, shown = '';
// A browser can be set to show text larger than the page asks for, so the numbers are measured and shrunk if they would touch the ring.
function fitDigits() { digits.style.transform = ''; digits.textContent = '0.00'; shown = ''; const r = document.createRange(); r.selectNodeContents(digits); const share = r.getBoundingClientRect().width / watch.getBoundingClientRect().width; if (share > .46) digits.style.transform = `scale(${.46 / share})`; }
new ResizeObserver(fitDigits).observe(watch); document.fonts?.ready.then(fitDigits);
function stopClock() { if (held > 0) return; clock = 5; held = 1.5; tempo.classList.add('hit'); }
function runClock(dt) {
  if (held > 0) { held -= dt; if (held <= 0) { clock = 0; fitDigits(); tempo.classList.remove('hit'); } } else if ((clock += dt) > 5) stopClock();
  const t = clock < 2 || held > 0 ? clock.toFixed(2) : '?'; if (t !== shown) digits.textContent = shown = t;
  hand.style.transform = `rotate(${clock * 72}deg)`;
}

/* ---------- The odd tile: a crowd of them, all alike but one. They look at it, and the colors change ---------- */
const crowd = $('.tiles'), FACE = '<svg viewBox="-50 -50 100 100"><g class="eyes" fill="#fff"><circle cx="-16" cy="-5" r="12"/><circle cx="16" cy="-5" r="12"/><g class="pu" fill="#12181F"><circle cx="-16" cy="-5" r="6"/><circle cx="16" cy="-5" r="6"/></g></g><path class="sm" d="M-8 18q8 7 16 0" fill="none" stroke="#12181F" stroke-width="4.500" stroke-linecap="round"/><ellipse class="oh" cy="21" rx="6" ry="8" fill="#12181F"/></svg>';
// Places on the hill, counted from the right edge of the card. The hill climbs to the right, so the words stay clear.
const SPOTS = [];
for (let r = 0; r < 4; r++) for (let c = -1; c < 16; c++) { const x = c * 104 + (r % 2 ? 52 : 0) + 8, y = 96 + r * 102 + x * x / (r < 3 ? 2600 : 12000); if (y < 440 && (r > 2 || x < 640)) SPOTS.push([x, y]); }
crowd.innerHTML = SPOTS.map(([x, y], i) => `<i${x > 270 && y < 312 || x > 520 ? ' class="far"' : ''} style="--x:${x};--y:${y.toFixed(1)};--t:${1.3 + i % 4 * .22}s;--d:-${(i * .77 % 4.6).toFixed(2)}s"><b>${FACE}</b></i>`).join('');
const tiles = [...crowd.children], pupils = tiles.map(e => $('.pu', e)), CAN = SPOTS.flatMap(([x, y], i) => x > 10 && x < 260 && y > 90 && y < 300 ? [i] : []); let hue = 8, odd = CAN[1], finding = false;
const stare = i => tiles.forEach((e, n) => { const a = SPOTS[n], b = SPOTS[i], dx = a[0] - b[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); pupils[n].style.transform = d ? `translate(${(dx / d * 6).toFixed(1)}px,${(dy / d * 5).toFixed(1)}px)` : ''; });
const paint = () => { crowd.style.setProperty('--c', `hsl(${hue},72%,50%)`); crowd.style.setProperty('--o', `hsl(${hue},84%,71%)`); tiles.forEach((e, i) => e.classList.toggle('odd', i === odd)); };
paint(); stare(odd);
// Whatever size the card is, a tile that would stand on the words or the count steps aside. Measured again once the card has landed, because it flies in at an angle.
function makeRoom() {
  tiles.forEach(e => e.classList.remove('off')); const card = crowd.closest('.card'), words = all('h2,p', card).flatMap(e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; });
  if (!mouse) words.push($('.seats', card).getBoundingClientRect()); // the count is always there on a phone or tablet
  const boxes = tiles.map(e => e.getBoundingClientRect()); tiles.forEach((e, i) => { const b = boxes[i]; e.classList.toggle('off', b.width > 0 && words.some(w => b.left < w.right + 8 && b.right > w.left && b.top < w.bottom + 2 && b.bottom > w.top - 2)); });
  if (tiles[odd].classList.contains('off') && !finding) { odd = pickOdd(); paint(); stare(odd); }
}
const pickOdd = () => { const L = CAN.filter(i => i !== odd && !tiles[i].classList.contains('off')); return L.length ? L[Math.floor(Math.random() * L.length)] : odd; };
new ResizeObserver(makeRoom).observe(crowd.closest('.card')); document.fonts?.ready.then(makeRoom); crowd.closest('.card').addEventListener('animationend', e => { if (e.target === e.currentTarget) makeRoom(); });
async function find() { if (finding) return; finding = true; stare(odd); crowd.classList.add('found'); await wait(900); crowd.classList.remove('found'); await wait(300); hue = (hue + 70 + Math.random() * 90) % 360; odd = pickOdd(); paint(); pupils.forEach(p => { p.style.transform = ''; }); finding = false; }

/* ---------- one clock for everything that turns ---------- */
const tilt = cards.map(() => ({ x: 0, y: 0, s: 1, tx: 0, ty: 0, ts: 1 }));
let last = 0;
function frame(now) {
  if (going) { last = now; requestAnimationFrame(frame); return; } // a game is opening, or closing into its card: nothing else moves, so that one thing can be smooth
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  rush += (1 - rush) * Math.min(1, dt * 1.4); hurry += (rush - hurry) * Math.min(1, dt * 5); turn -= 7 * hurry * dt; planet.style.transform = `rotate(${turn}deg)`;
  const before = Math.floor((angle + 15) / 30), give = shove * Math.min(1, dt * 7); shove -= give; speed += give; speed += (7 - speed) * Math.min(1, dt * (speed > 60 ? .85 : 1.9)); angle += speed * dt;
  if (Math.floor((angle + 15) / 30) !== before) kick = Math.min(24, 5 + speed / 14);
  kick -= kick * Math.min(1, dt * 11); wheel.style.transform = `rotate(${angle}deg)`; pin.style.transform = `rotate(${-kick}deg)`;
  if (flicked && shove < 1 && speed < 22) { flicked = false; toss(); }
  tilt.forEach((t, i) => {
    const k = Math.min(1, dt * 9); t.x += (t.tx - t.x) * k; t.y += (t.ty - t.y) * k; t.s += (t.ts - t.s) * k;
    const now = `rotateX(${t.x.toFixed(2)}deg) rotateY(${t.y.toFixed(2)}deg) scale(${t.s.toFixed(4)})`;
    if (now !== t.now) cards[i].style.transform = t.now = now;      // a card at rest is left alone
  });
  runClock(dt);
  if (mouseAt) lookAt();
  requestAnimationFrame(frame);
}

function lookAt() {
  const r = walker.getBoundingClientRect(), dx = mouseAt.clientX - (r.left + r.width * .6), dy = mouseAt.clientY - (r.top + r.height * .3), d = Math.hypot(dx, dy) || 1, m = Math.min(2.6, d / 40);
  mouseAt = null; walker.style.setProperty('--ex', (dx / d * m - 1.6).toFixed(2)); walker.style.setProperty('--ey', (dy / d * m).toFixed(2));
}

/* ---------- The masked party: a mask slips, and goes right back ---------- */
const slips = all('.guests .slip'), windows = all('.win'); let slid = -1;
function slip() { windows.forEach(w => w.classList.toggle('dark', Math.random() < .25)); let i; do i = Math.floor(Math.random() * slips.length); while (i === slid); slid = i; slips[i].classList.add('off'); setTimeout(() => slips[i].classList.remove('off'), 1500); }

/* ---------- The two houses: something changes on one of them, and gets a ring ---------- */
const things = all('.differ .ei'); let changed = -1, changing = false;
async function change() { if (changing) return; changing = true; let i; do i = Math.floor(Math.random() * things.length); while (i === changed); changed = i; const e = things[i]; e.classList.add('on'); await wait(700); e.classList.add('got'); await wait(1500); e.classList.remove('got'); await wait(300); e.classList.remove('on'); changing = false; }

/* ---------- The huddle of penguins: the glass goes and finds who doesn't belong there. All of its lens stays on the card ---------- */
const spyer = $('.spyer'), finds = all('.seek .find'); let spied = -1, spying = false;
const lens = (e) => { const d = e.dataset; $('.under', spyer).innerHTML = `<g transform="translate(0 ${-124 + d.h * d.s / 2}) scale(${d.s})">${e.innerHTML}</g>`; }, over = (e) => { spyer.style.transform = `translate(calc(var(--s)*${Math.min(316, e.dataset.x) - 200}),calc(var(--s)*${Math.min(348, Math.max(248, e.dataset.y)) - 294}))`; };
async function spy() {
  if (spying) return; spying = true; spied = (spied + 1) % finds.length; const e = finds[spied]; spyer.classList.add('on-way'); over(e); await wait(1050);
  lens(e); spyer.classList.remove('on-way'); await wait(200); e.classList.add('yes'); await wait(1500); e.classList.remove('yes'); spying = false;
}
over(finds[spied = 0]); lens(finds[0]);

/* ---------- The pot: it goes off, and everything in it flies ---------- */
const stove = $('.card.simmer'); let boiling = false;
async function boil() { if (boiling) return; boiling = true; stove.classList.add('boil'); await wait(1100); stove.classList.remove('boil'); boiling = false; }

/* ---------- The sofa: it goes up in the air ---------- */
const sofa = $('.card.movers'); let lifting = false;
async function heave() { if (lifting) return; lifting = true; sofa.classList.add('heave'); await wait(950); sofa.classList.remove('heave'); lifting = false; }

/* ---------- The donut: the high note ---------- */
const rim = $('.card.shove'); let bashing = false;
async function bash() { if (bashing) return; bashing = true; rim.classList.add('bash'); await wait(900); rim.classList.remove('bash'); bashing = false; }

/* ---------- The house at midnight: the light finds the thieves, and they jump ---------- */
const house = $('.card.heist'); let lit = false;
async function shine() { if (lit) return; lit = true; house.classList.add('found'); await wait(1550); house.classList.remove('found'); lit = false; }

/* ---------- The flag: they put on a sprint ---------- */
const field = $('.card.snatch'); let raiding = false;
async function raid() { if (raiding) return; raiding = true; field.classList.add('raid'); await wait(1000); field.classList.remove('raid'); raiding = false; }

/* ---------- The four pointer games: fireworks, a fish that snaps, a spell that hits, a cake that nearly falls ---------- */
const zapping = {}, zap = (name, ms = 1250) => async () => { if (zapping[name]) return; zapping[name] = true; const c = $(`.card.${name}`); c.classList.add('zap'); await wait(ms); c.classList.remove('zap'); zapping[name] = false; };

/* ---------- The two waves: they pull back, crash into each other, and the paint flies ---------- */
const sea = $('.tidal svg'), swells = all('.tide .swell'); let crashing = false;
async function crash() {
  if (crashing) return; crashing = true;
  swells.forEach(w => w.animate([{ translate: '0 0', easing: 'ease-out' }, { translate: '-34px 16px', offset: .22, easing: 'cubic-bezier(.5,0,.3,1)' }, { translate: '74px -34px', offset: .5, easing: 'ease-in-out' }, { translate: '0 0' }], { duration: 1500 }));
  all('.tide .rider').forEach(r => r.animate([{ translate: '0 0' }, { translate: '0 6px', offset: .25 }, { translate: '10px -46px', offset: .55, easing: 'ease-in' }, { translate: '0 0' }], { duration: 1500, easing: 'ease-out' }));
  await wait(560);
  for (let i = 0; i < 22; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), x = (i - 10.5) * 17 + Math.random() * 24 - 12, up = 90 + Math.random() * 150;
    c.setAttribute('cx', 6); c.setAttribute('cy', -190); c.setAttribute('r', 5 + Math.random() * 11); c.setAttribute('fill', ['#FF5340', '#3A66FF', '#FF8B79', '#86A3FF'][i % 4]); sea.append(c);
    c.animate([{ translate: '0 0', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: `${x * .7}px ${-up}px`, opacity: 1, offset: .42, easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: `${x * 1.5}px 260px`, opacity: 1 }], { duration: 1100 + Math.random() * 400, fill: 'forwards' }).onfinish = () => c.remove();
  }
  await wait(1100); crashing = false;
}

/* ---------- Somebody is looking: whoever is on the card jumps, at once, whatever the card was in the middle of ---------- */
// How high: a share of itself for a picture of its own, px (units of its drawing) for a part of one.
const CAST = { carat: ['.ride', '-9%'], chorus: ['.p', '-30px'], easel: ['.crayon', '-9%'], quint: ['.bloom', '-11%'], ruse: ['.guest', '-7%'], simmer: ['.bob6', '-30px'], snatch: ['.dashr', '-30px'], movers: ['.who6', '-14px'], heist: ['.tip', '-26px'], shove: ['.svsing,.svrun', '-26px'], deadon: ['.boss,.egg,.glass', '-16%'], shade: ['.tiles b', '-34%'], differ: ['.purr', '-30px'], seek: ['.who', '-26px'], gust: ['.gufly', '-30px'], fathom: ['.faswim,.fatug', '-22px'], charm: ['.chwitch,.chrival', '-14px'], poise: ['.powalk,.posly', '-24px'] };
const casts = cards.map(c => { const k = Object.keys(CAST).find(n => c.classList.contains(n)); return k ? all(CAST[k][0], c).map(e => [e, CAST[k][1]]) : []; });
const hop = i => casts[i].forEach(([e, up], n) => e.animate([{ translate: '0 0', easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: `0 ${up}`, offset: .38, easing: 'cubic-bezier(.6,0,.8,.5)' }, { translate: '0 0', offset: .74, easing: 'ease-out' }, { translate: `0 calc(${up}*.18)`, offset: .86, easing: 'ease-in' }, { translate: '0 0' }], { duration: 640, delay: Math.min(n * 60, 60 * (n % 7)) }));

/* ---------- which card has the room's attention ---------- */
// By name, so the cards can stand in any order: what each one does when somebody looks, and the color it gives the room.
const LOOKED = { deadon: [stopClock, '#012121'], shade: [find, '#131C2C'], differ: [change, '#281423'], seek: [spy, '#0A201B'], trail: [startle, '#071C35'], carat: [flick, '#1D1632'], chorus: [answer, '#271424'], easel: [doodle, '#25142A'], quint: [pop, '#00202D'], ruse: [slip, '#1A1734'], tide: [crash, '#121936'], simmer: [boil, '#261427'], snatch: [raid, '#171835'], movers: [heave, '#25142A'], heist: [shine, '#00202D'], shove: [bash, '#151836'], gust: [zap('gust'), '#271029'], fathom: [zap('fathom', 1750), '#071F38'], charm: [zap('charm', 1450), '#1D1637'], poise: [zap('poise', 1700), '#111F33'] };
const [TRICK, ROOM] = [0, 1].map(n => cards.map(c => LOOKED[Object.keys(LOOKED).find(k => c.classList.contains(k))][n]));
let active = -1, trickTimer = 0, mouseAt = null; const lastTrick = cards.map(() => 0), lastHop = cards.map(() => 0);
function focus(i) {
  if (i === active) return; active = i;
  cards.forEach((c, n) => { c.classList.toggle('on', n === i); tilt[n].ts = n === i && mouse && !calm ? 1.025 : 1; if (n !== i) tilt[n].tx = tilt[n].ty = 0; });
  document.body.style.backgroundColor = i < 0 ? '' : ROOM[i];
  clearTimeout(trickTimer);
  if (i >= 0 && !calm && Date.now() - lastHop[i] > 700) { lastHop[i] = Date.now(); hop(i); }
  // Only for somebody who stays, and not again and again when the mouse slips in and out.
  if (i >= 0 && !calm) trickTimer = setTimeout(() => { if (Date.now() - lastTrick[i] < 1600) return; lastTrick[i] = Date.now(); TRICK[i](); }, mouse ? 90 : 0);
}
if (mouse) {
  // Where the cards lie flat. A tilted card moves its own edge, so asking the card itself makes it flicker under the mouse.
  const home = $('main');
  home.addEventListener('pointermove', e => {
    const m = home.getBoundingClientRect(), o = cards[0], x = e.clientX - m.left, y = e.clientY - m.top;
    const i = cards.findIndex(c => { const l = c.offsetLeft - o.offsetLeft, t = c.offsetTop - o.offsetTop; return x >= l && x <= l + c.offsetWidth && y >= t && y <= t + c.offsetHeight; });
    focus(i); if (i < 0 || calm) return;
    const c = cards[i]; tilt[i].ty = ((x - c.offsetLeft + o.offsetLeft) / c.offsetWidth - .5) * 9; tilt[i].tx = -((y - c.offsetTop + o.offsetTop) / c.offsetHeight - .5) * 7;
  });
  home.addEventListener('pointerleave', () => focus(-1));
  // The suspect keeps an eye on you.
  addEventListener('pointermove', e => { mouseAt = e; });
} else {
  // On a phone or tablet, the card under your finger comes alive.
  cards.forEach((c, i) => c.addEventListener('pointerdown', () => focus(i)));
}
cards.forEach((c, i) => { c.addEventListener('focus', () => { if (c.matches(':focus-visible')) focus(i); }); c.addEventListener('blur', () => focus(-1)); });

// While a game opens or closes, every picture on the page stands still.
let going = false; const rest = (on) => { going = on; };
// A card that's scrolled away rests, to save the battery.
const seen = new IntersectionObserver(L => L.forEach(e => e.target.classList.toggle('away', !e.isIntersecting))); cards.forEach(c => seen.observe(c));
doodle();
if (calm) { wheel.style.transform = 'rotate(8deg)'; }
else {
  requestAnimationFrame(frame);
  // Nobody touching anything? The cards take turns showing off.
  let n = 0; setTimeout(flick, 900);
  setInterval(() => { if (document.hidden || going) return; answer(); if (n % 2) find(); if (n % 3 === 2) doodle(); if (n % 3 === 1) pop(); if (n % 4 === 1) slip(); if (n % 4 === 3) change(); if (n % 3 === 0) spy(); if (n % 4 === 2) boil(); if (n % 4 === 0) crash(); if (++n % 4 === 0) n % 8 ? cards[active] === trail || swap() : flick(); }, 2100);
}

/* ---------- the music: soft, from the first moment the browser allows it. Whoever picks a game hears its band strike up ---------- */
const S = sound('home', () => 1); S.wake(); addEventListener('pageshow', e => { if (e.persisted) S.wake(); });
const strike = c => S.as(c === trail ? 'trail' : new URL(c.href).searchParams.get('game'), 'welcome');

/* ---------- picking one ---------- */
let picked = null;
basics({ root: './', still: false, newest: { version: 'PAGE-VERSION', ready: (quiet) => !going && quiet() } });
const named = c => c === trail ? 'trail' : new URL(c.href).searchParams.get('game') || new URL(c.href).pathname.split('/').filter(Boolean).pop();
// The color that opens out of a card, and closes into it again. It only ever moves and grows, which a tablet can do smoothly whatever else the page is busy with. Cutting it out (clip-path) had to be drawn again for every picture.
// Its corners are as round as the card's while it lies on the card (lieOn), and outside of the screen when it's open (FULL).
const FULL = 'scale(1.3)', coverOf = (paint) => { const v = document.createElement('div'); v.className = 'cover'; v.style.background = paint; document.body.append(v); return v; };
function lieOn(c, v) { const r = c.getBoundingClientRect(), x = r.width / innerWidth, y = r.height / innerHeight; v.style.borderRadius = `${40 / x}px / ${40 / y}px`; return `translate(${r.left + r.width / 2 - innerWidth / 2}px,${r.top + r.height / 2 - innerHeight / 2}px) scale(${x},${y})`; }
cards.forEach(c => c.addEventListener('click', e => {
  if (calm || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
  e.preventDefault(); if (going) return; rest(true); picked = c;
  const name = document.createElement('span'), cover = coverOf(getComputedStyle(c).backgroundImage); name.className = 'cover-name'; name.textContent = $('h2', c).textContent; document.body.append(name);
  name.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: SPRING, fill: 'backwards' });
  cover.animate([{ transform: lieOn(c, cover), opacity: .4 }, { opacity: 1, offset: .2 }, { transform: FULL, opacity: 1 }], { duration: 560, easing: OUT, fill: 'forwards' });
  setTimeout(() => strike(c), 40); // once it's moving: starting the band takes a moment
  // The pointer games don't say where somebody comes back from, so it's written down here, and their color closes into their card too.
  if ($('.trial', c)) try { sessionStorage.setItem('party-from', JSON.stringify({ g: named(c), c: getComputedStyle(c).backgroundImage.replace(/rgb\((\d+), (\d+), (\d+)\)/g, (_, ...p) => `#${p.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('')}`) })); } catch { /* it just opens */ }
  setTimeout(() => { location.href = c.href; }, 640);
}));
// Back from a game: its color closes into its own card, the way it opened.
function close(c, paint) {
  rest(true); const v = coverOf(paint), root = document.documentElement; v.style.transform = FULL; root.classList.add('home'); root.classList.remove('back'); root.removeAttribute('style');
  c.scrollIntoView({ block: 'nearest' }); const to = lieOn(c, v), gone = () => { v.remove(); rest(false); };
  v.animate([{ transform: FULL, opacity: 1 }, { transform: to, opacity: 1, offset: .72 }, { transform: to, opacity: 0 }], { duration: 820, delay: 120, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }).onfinish = gone; setTimeout(gone, 1600);
}
const FROM = window.FROM, home = FROM && cards.find(c => named(c) === FROM.g);
if (home && !calm) requestAnimationFrame(() => setTimeout(() => close(home, FROM.c), 30)); // that color first, on its own: the ten pictures take a moment to draw
 else { document.documentElement.classList.remove('back'); document.documentElement.removeAttribute('style'); }
// With the Back button the page is just as it was left, still covered.
addEventListener('pageshow', e => { if (!e.persisted) return; rest(false); try { sessionStorage.removeItem('party-from'); } catch { /* private mode */ } const v = $('.cover'); all('.cover,.cover-name').forEach(x => x.remove()); if (v && picked) close(picked, v.style.background); });
