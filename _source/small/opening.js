// The choices on the opening screen of Tempo and Shade, the same three as in the other games. Playing alone happens right here.
// With others it's the shared room of Carat and Chorus (gameshow/): one code, one selfie, and points on the same leaderboard.
// The game brings begin(), forget(), which clears the saved score, and bestWords(), which is '' when there is none. scene is its moving picture.
const how = document.getElementById('how'), sheet = how.querySelector('.pick'), demo = /[?&]demo\b/.test(location.search);
const WAY = 'party-way', WITH = { own: 'phones', phones: 'big' }; // kept for as long as this tab is open, under the same names in every game (_source/gameshow/seat.js)
const carried = v => { try { if (v) sessionStorage.setItem(WAY, v); return sessionStorage.getItem(WAY) || ''; } catch { return v || ''; } };
const together = w => { carried(w); location.replace(`../gameshow/host.html?game=${how.dataset.game}&seat=${WITH[w]}${demo ? '&demo' : ''}`); };
const way = (id, b, s) => `<button type="button" class="way" data-do="${id}"><b>${b}</b><span>${s}</span></button>`;
function choices() {
  const b = bestWords();
  sheet.innerHTML = `<h2>How do you want to play?</h2>${way('play', 'Just this device', 'Play alone and beat your best score.')}${way('own', 'Each on our own phone', 'You lead from this one. The others scan your code.')}${way('phones', 'Big screen and phones', 'This is the projector. Everybody joins by phone.')}`
    + (b ? `<button type="button" class="code" data-do="forget">Clear ${b}</button>` : `<a class="code" href="../gameshow/${demo ? '?demo' : ''}">I have a code to join</a>`);
}
// The scene stands on the sheet.
const stand = () => { if (!how.hidden) how.style.setProperty('--sheet', sheet.offsetTop + 'px'); };
addEventListener('resize', stand);
function openHow() { how.hidden = false; choices(); stand(); scene.start(); }
sheet.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'), d = b && b.dataset.do; if (!b) return;
  if (d === 'play') { how.hidden = true; scene.stop(); begin(); } else if (d === 'forget') { forget(); choices(); stand(); } else together(d);
});
// Friends who joined in the last game come along to this one, so nobody has to choose again.
if (WITH[carried()] && !document.querySelector('.outside')) together(carried());
