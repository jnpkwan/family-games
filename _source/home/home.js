// BIRDS (ten drawings) , GEMS (what sits on each wedge) and TEAMS (four faces each) are put in by the build.
const $ = (s, el = document) => el.querySelector(s), all = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const SPRING = 'cubic-bezier(.3,1.5,.5,1)', OUT = 'cubic-bezier(.22,1,.36,1)';
const wait = ms => new Promise(r => setTimeout(r, ms));
const [trail, carat, chorus] = all('.card'), cards = [trail, carat, chorus];

// A rehearsal stays a rehearsal.
if (new URLSearchParams(location.search).has('demo')) [carat, chorus].forEach(c => { c.href += '&demo'; });

/* ---------- title: the letters land one by one, and hop when you brush past them ---------- */
const h1 = $('h1');
h1.innerHTML = [...h1.textContent].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
if (!calm) h1.addEventListener('pointerover', e => { if (e.target !== h1 && !e.target.getAnimations().length) e.target.animate([{ transform: 'none' }, { transform: 'translateY(-.16em) rotate(-4deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); });

/* ---------- The travel mystery: a suspect hurries around the world. Look too closely and another takes over ---------- */
const walker = $('.walker'), planet = $('.planet');
let who = Math.floor(Math.random() * BIRDS.length), turn = 0, hurry = 1, swapping = false;
walker.innerHTML = BIRDS[who];
async function swap() {
  if (swapping) return; swapping = true; hurry = 9;
  await walker.animate([{ transform: 'none' }, { transform: 'translateY(-16%) rotate(-8deg)', offset: .3, easing: 'ease-in' }, { transform: 'translate(210%,30%) rotate(34deg)' }], { duration: 620, easing: 'ease-out', fill: 'forwards' }).finished;
  who = (who + 1 + Math.floor(Math.random() * (BIRDS.length - 1))) % BIRDS.length; walker.innerHTML = BIRDS[who];
  walker.getAnimations().forEach(a => a.cancel());
  await walker.animate([{ transform: 'translateY(-260%) rotate(-12deg)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'scale(1.16,.82)', offset: .62 }, { transform: 'scale(.95,1.07)', offset: .8 }, { transform: 'none' }], { duration: 900, easing: 'ease-in' }).finished;
  swapping = false;
}

/* ---------- The gem wheel: a wheel with weight. A flick spins it up, and the stone it lands on throws light and jumps out ---------- */
const wheel = $('.wheel'), pin = $('.pin');
let angle = Math.random() * 360, speed = 7, flicked = false, kick = 0;
const flick = () => { if (speed < 60) { speed = 460 + Math.random() * 260; flicked = true; } };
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

/* ---------- The two teams: the teams take turns, answers flip up, and now and then one is not on the board ---------- */
const BOARD = ['🎂', '🎤', '🍗', '🪩', '🎈'], SAID = ['🎤', '🎂', '🧦', '🎈', '🍗', '🪩'], board = $('.board'), teams = all('.team');
board.innerHTML = BOARD.map((a, i) => `<div class="slot"><b>${i + 1}</b><span>${a}<u style="width:${78 - i * 14}%"></u></span></div>`).join('');
let said = 0, talking = false;
teams.forEach((e, t) => { $('b', e).innerHTML = TEAMS[t][0]; });
async function answer() {
  if (talking) return; talking = true;
  if (said === SAID.length) {
    said = 0; for (const s of [...board.children].reverse()) { s.classList.remove('up'); await wait(90); }
    await wait(600); [...board.children].forEach(s => s.classList.remove('t1'));
  }
  const a = SAID[said], t = said++ % 2, i = BOARD.indexOf(a);
  $('b', teams[t]).innerHTML = TEAMS[t][(said - 1 >> 1) % 4]; $('span', teams[t]).textContent = a; teams[t].classList.add('say'); await wait(480);
  if (i < 0) { board.classList.add('no'); await wait(460); board.classList.remove('no'); }
  else { board.children[i].classList.toggle('t1', t === 1); board.children[i].classList.add('up'); }
  await wait(620); teams[t].classList.remove('say'); await wait(220); talking = false;
}

/* ---------- one clock for everything that turns ---------- */
const tilt = cards.map(() => ({ x: 0, y: 0, s: 1, tx: 0, ty: 0, ts: 1 }));
let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  hurry += (1 - hurry) * Math.min(1, dt * 1.6); turn -= 7 * hurry * dt; planet.style.transform = `rotate(${turn}deg)`;
  const before = Math.floor((angle + 15) / 30); speed += (7 - speed) * Math.min(1, dt * (speed > 60 ? .85 : 1.9)); angle += speed * dt;
  if (Math.floor((angle + 15) / 30) !== before) kick = Math.min(24, 5 + speed / 14);
  kick -= kick * Math.min(1, dt * 11); wheel.style.transform = `rotate(${angle}deg)`; pin.style.transform = `rotate(${-kick}deg)`;
  if (flicked && speed < 22) { flicked = false; toss(); }
  tilt.forEach((t, i) => {
    const k = Math.min(1, dt * 9); t.x += (t.tx - t.x) * k; t.y += (t.ty - t.y) * k; t.s += (t.ts - t.s) * k;
    const st = cards[i].style; st.setProperty('--rx', t.x.toFixed(3)); st.setProperty('--ry', t.y.toFixed(3)); st.setProperty('--s', t.s.toFixed(4));
  });
  requestAnimationFrame(frame);
}

/* ---------- which card has the room's attention ---------- */
const TRICK = [swap, flick, answer], ROOM = ['#E6F1FB', '#F2EAFA', '#FCEBE4'];
let active = -1;
function focus(i) {
  if (i === active) return; active = i;
  cards.forEach((c, n) => { c.classList.toggle('on', n === i); tilt[n].ts = n === i && mouse && !calm ? 1.025 : 1; if (n !== i) tilt[n].tx = tilt[n].ty = 0; });
  document.body.style.backgroundColor = i < 0 ? '' : ROOM[i];
  if (i >= 0 && !calm) TRICK[i]();
}
if (mouse) {
  cards.forEach((c, i) => {
    c.addEventListener('pointerenter', () => focus(i));
    c.addEventListener('pointerleave', () => focus(-1));
    c.addEventListener('pointermove', e => { if (calm) return; const r = c.getBoundingClientRect(); tilt[i].ty = ((e.clientX - r.left) / r.width - .5) * 9; tilt[i].tx = -((e.clientY - r.top) / r.height - .5) * 7; });
  });
  // The suspect keeps an eye on you.
  addEventListener('pointermove', e => { const r = walker.getBoundingClientRect(), dx = e.clientX - (r.left + r.width * .6), dy = e.clientY - (r.top + r.height * .3), d = Math.hypot(dx, dy) || 1, m = Math.min(2.6, d / 40); walker.style.setProperty('--ex', dx / d * m - 1.6); walker.style.setProperty('--ey', dy / d * m); });
} else {
  // On a phone, the card in the middle of the screen comes alive as you scroll.
  const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) focus(cards.indexOf(e.target)); }), { rootMargin: '-46% 0px -46% 0px' });
  setTimeout(() => cards.forEach(c => see.observe(c)), 1300);
}
cards.forEach((c, i) => { c.addEventListener('focus', () => { if (c.matches(':focus-visible')) focus(i); }); c.addEventListener('blur', () => focus(-1)); });

if (calm) { [0, 1, 3].forEach(i => board.children[i].classList.add('up')); wheel.style.transform = 'rotate(8deg)'; }
else {
  requestAnimationFrame(frame);
  // Nobody touching anything? The cards take turns showing off.
  let n = 0; setTimeout(flick, 900);
  setInterval(() => { if (document.hidden) return; answer(); if (++n % 4 === 0) (n % 8 ? swap : flick)(); }, 2100);
}

/* ---------- picking one ---------- */
let going = false;
cards.forEach(c => c.addEventListener('click', e => {
  if (calm || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
  e.preventDefault(); if (going) return; going = true;
  const r = c.getBoundingClientRect(), cover = document.createElement('div'), name = document.createElement('span');
  cover.className = 'cover'; cover.style.background = getComputedStyle(c).backgroundImage; name.textContent = $('h2', c).textContent; cover.append(name); document.body.append(cover);
  const from = `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 40px)`;
  name.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: SPRING });
  cover.animate([{ clipPath: from, opacity: .4 }, { opacity: 1, offset: .2 }, { clipPath: 'inset(0 round 0)', opacity: 1 }], { duration: 560, easing: OUT });
  setTimeout(() => { location.href = c.href; }, 640);
}));
// Coming back with the Back button: close the card again.
addEventListener('pageshow', e => { if (e.persisted) { going = false; all('.cover').forEach(x => x.remove()); } });
