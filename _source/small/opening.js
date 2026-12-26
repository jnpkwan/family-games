// The choices on the opening screen of Tempo and Shade. A page opened from the code (?go) is already on its own phone, so it only asks if you're ready.
// The game brings begin(), forget(), which clears the saved score, and bestWords(), which is '' when there is none. scene is its moving picture.
const how = document.getElementById('how'), sheet = how.querySelector('.pick'), QR = how.querySelector('template').innerHTML, words = how.dataset, scanned = new URLSearchParams(location.search).has('go');
const way = (id, b, s) => `<button type="button" class="way" data-do="${id}"><b>${b}</b><span>${s}</span></button>`;
function choices() {
  const b = bestWords();
  sheet.innerHTML = (scanned ? `<h2>Ready to play?</h2>${way('play', 'Start', words.compare)}` : `<h2>How do you want to play?</h2>${way('play', 'Just this device', 'Play alone and beat your best score.')}${way('scan', 'Each on our own phone', 'The others scan a code. ' + words.compare)}`) + (b ? `<button type="button" class="code" data-do="forget">Clear ${b}</button>` : '');
}
// The scene stands on the sheet with the choices, and stays put when the taller sheet with the code slides over it.
const stand = () => { if (!how.hidden && !sheet.querySelector('.scan')) how.style.setProperty('--sheet', sheet.offsetTop + 'px'); };
addEventListener('resize', stand);
function openHow() { how.hidden = false; choices(); stand(); scene.start(); }
sheet.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  if (b.dataset.do === 'play') { how.hidden = true; scene.stop(); begin(); }
  if (b.dataset.do === 'forget') { forget(); choices(); stand(); }
  if (b.dataset.do === 'back') { choices(); stand(); }
  if (b.dataset.do === 'scan') { sheet.innerHTML = `<h2>Scan to play</h2><div class="scan">${QR}<p>${words.compare}</p></div>${way('play', 'I’m playing too', 'Start on this device.')}<button type="button" class="code" data-do="back">Back</button>`; }
});
