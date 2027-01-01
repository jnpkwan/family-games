// The choices on the opening screen of Tempo and Shade, the same three as in the other games. Playing alone happens right here.
// With others it's the shared room of Carat and Chorus (gameshow/): one code, one selfie, and points on the same leaderboard.
// The game brings begin(), forget(), which clears the saved score, and bestWords(), which is '' when there is none. scene is its moving picture.
const how = document.getElementById('how'), sheet = how.querySelector('.pick'), demo = /[?&]demo\b/.test(location.search);
const WITH = { own: 'phones', phones: 'big' }; // what seat.js calls them (_source/gameshow/)
// This page lies over the big screen's (gameshow/host.html), which takes over in place. Opened by itself, it goes there first.
const inside = parent !== self;
if (!inside) location.replace(`../gameshow/host.html?game=${how.dataset.game}${demo ? '&demo' : ''}`);
const together = (w, b) => { sheet.classList.add('chosen'); b.classList.add('on'); parent.CHOICE = WITH[w]; if (parent.CHOSEN) parent.CHOSEN(WITH[w]); };
const way = (id, b, s) => `<button type="button" class="way" data-do="${id}"><b>${b}</b><span>${s}</span></button>`;
function choices() {
  const b = bestWords();
  sheet.innerHTML = `<h2>How do you want to play?</h2>${way('play', 'Just this device', 'Play alone and beat your best score.')}${way('own', 'Each on our own phone', 'You lead from this one. The others scan your code.')}${way('phones', 'Big screen and phones', 'This is the projector. Everybody joins by phone.')}`
    + (b ? `<button type="button" class="code" data-do="forget">Clear ${b}</button>` : `<a class="code" target="_top" href="../gameshow/${demo ? '?demo' : ''}">I have a code to join</a>`);
}
// This page gets a newer version by itself too, while the choices are up and nobody has chosen. What else every page does is the business of the page around it.
basics({ outside: false, newest: inside && { version: 'PAGE-VERSION', ready: () => !how.hidden && !sheet.classList.contains('chosen') } });
// The page around this one scrolls, not this one, so the frame is as tall as what's in it. 100svh and 100lvh are the screen with and without the address bar.
const screenIs = u => { const d = parent.document, e = d.createElement('i'); e.style.cssText = `position:absolute;visibility:hidden;height:100vh;height:100${u}`; d.documentElement.append(e); const h = e.offsetHeight; e.remove(); return `${h}px`; };
const asking = on => { [document, parent.document].forEach(d => d.documentElement.classList.toggle('asking', on)); parent.scrollTo(0, 0); };
// The scene stands on the sheet.
const stand = () => {
  if (how.hidden) return; const box = inside && frameElement;
  if (box) { box.style.setProperty('--tall', screenIs('lvh')); void box.offsetHeight; } // as tall as the screen first, so the layout fits the way it's held
  how.style.setProperty('--s', screenIs('svh')); how.style.setProperty('--l', screenIs('lvh')); how.style.setProperty('--sheet', sheet.offsetTop + 'px');
  if (box) box.style.setProperty('--tall', how.offsetHeight + 'px');
};
// Only when the screen itself changes, as when a phone is turned. Safari's bar coming and going is a resize too, in the middle of a scroll, and the frame's own height is another.
let drawnFor = ''; const screenSize = () => `${parent.innerWidth} ${screenIs('lvh')}`;
(inside ? parent : self).addEventListener('resize', () => { const now = screenSize(); if (now !== drawnFor) { drawnFor = now; stand(); } });
function openHow() { how.hidden = false; asking(true); choices(); drawnFor = screenSize(); stand(); scene.start(); }
sheet.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'), d = b && b.dataset.do; if (!b) return;
  if (d === 'play') { how.hidden = true; asking(false); scene.stop(); begin(); } else if (d === 'forget') { forget(); choices(); stand(); } else together(d, b);
});
