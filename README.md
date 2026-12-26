# Family games

Games for one screen, or a big screen and everybody's phone.

- **Flight** (`last-seen-in/`): a travel mystery. Source and notes: `_source/last-seen-in/`. Build: `node _source/build-last-seen-in.mjs`.
- **Carat** and **Chorus** (`gameshow/`): two party games for a big screen and everybody's phone. Notes below.

- **Easel** (`gameshow/host.html?game=doodle`): one player draws on their phone, the others race to guess it. `doodle` in the code. The words are in `_source/gameshow/doodle-words.js`, the rules and how a drawing travels in `doodle-rules.js`, the times and points in `gameshow/content.js`. It needs two players, and no database rule of its own: a drawing goes up as short answers under `ans/ink-<round>`.
- **Tempo** (`spark/`) and **Shade** (`shade/`): quick games to play in your seat while waiting. Playing alone is one page each, written by hand, with no database. With others they run in the shared room of Carat and Chorus (`gameshow/host.html?game=tempo` or `shade`), on the same leaderboard. `build-home.mjs` fills in what they share: the look and choices of the opening screen (`_source/small/`). The moving scene behind it is in each page. Both are different every game: Tempo draws five times that always add up to 42 seconds, with one odd round; Shade mixes shade, shape and movement, six at a time in the same proportions. That keeps scores at the table comparable.

The names people see are in `_source/names.json`; build after a change. Folders and web addresses keep their first names (`last-seen-in`, `gameshow`), so old links work.

The home page (`index.html`) is the only place to choose a game: one card each. Source: `_source/home/`. It borrows the birds and the wheel from the games. Build: `node _source/build-home.mjs`.

## The shared database

One Firebase project links phones to games. Without it, Flight still plays on one device.

1. In the [Firebase console](https://console.firebase.google.com), create a project. Analytics is not needed.
2. Create a Realtime Database in locked mode.
3. On its Rules tab, replace everything with `database.rules.json`, with `HOST_EMAIL@gmail.com` changed to the host's Google address, and publish.
4. Put the database address in `_source/last-seen-in/config.js`, and build.
5. For the game shows: turn on Google and Anonymous sign-in (Authentication), add this site's domain to its authorized domains, paste the web app settings in `gameshow/config.js`, and build.

`rooms` belongs to Flight, and `g` to the game shows: `g/show` holds the saved parties, `g/rooms/<CODE>` one group's game.

### One code for all three

Whenever others join by phone, with a big screen or without, Flight uses the same `g/rooms` room as Carat and Chorus, as long as all three are opened on the same device. People scan once and take one selfie, and their phones follow from game to game. The answer to "How do you want to play?" goes along too (`party-way` in the tab's sessionStorage), and so does the host's name.

- `_source/gameshow/party.js` is what Flight's big screen loads to get at that room. It writes the state `trail`, with the code of Flight's own room in `rooms`, and the phones move to `last-seen-in/phone.html?r=<Flight's room>&c=<the shared code>`. When the state changes to anything else, they go back to `gameshow/?c=<the shared code>`.
- If the shared room can't be reached within eight seconds, Flight shows a code of its own.
- When somebody else takes over a Flight case, their phone opens a shared room of its own. Flight's `h` carries that code (`party`), and the other phones switch to it. Each phone keeps its own last selfie, so nobody is asked again.
- Scores belong to Carat and Chorus. Flight is won or lost as a team.

## Carat and Chorus

Big screen: `gameshow/host.html?game=wheel` (Carat) or `?game=feud` (Chorus); the home page has a card for each. Players and scores carry over between the two. Phones: `gameshow/`. Editing: `gameshow/edit.html`.

`host.html` first asks how to play (`_source/gameshow/seat.js`; the scene behind it is `opening.js`). **Just this device** and **Each on our own phone** put the host's own player page in front of the big screen, on the same device, and the two take turns; the dock's Board / Phone button switches by hand. **Big screen and phones** is the usual big screen. The choice sits in the address (`&seat=phone`, `phones` or `big`), so a reload keeps it. With no big screen, `info.alone` tells everybody else's phone to show the same board: `phone.js` lays `host.html?watch=<CODE>` over the player page. That copy only looks, it never writes, and it stays silent. `turns.js` decides which of the two is in front, for the host and for everyone else. One person can play Chorus this way: no teams, no face-off, no steal. On a big screen Chorus still needs two.

- **Carat:** spin the gem wheel, pick a letter, get paid. A vowel costs 250 of the points earned in that puzzle and pays nothing; it's free once only vowels are left. Anyone can type the whole answer at any time; a wrong guess sits out two turns.
- **Chorus:** two teams find the top answers. Face-off, three misses, then the other team steals with its most common answer. If a good answer gets refused, press **That counts** and pick its number.
- **Every game is a new draw** (`_source/gameshow/draw.js`): 8 rounds from the party's own content plus the big pool in `bank.js`. Rounds somebody wrote for that party come first while they're new. The host's screen remembers what it has shown (in that browser) and repeats nothing until everything has had a turn. The draw is kept in the room's `meta`, so a reload carries on.
- **One round per game has a twist**, never one of the first two. Names, wording and numbers are in `gameshow/content.js` (`twists: 0` turns them off).
- Every party (its puzzles, questions, answers, team names and title) is saved in the database and changed on the edit page. `gameshow/decks.js` only holds the two starter parties, used until the owner opens the edit page for the first time.
- **At most 20 players** in one game (`most` in `gameshow/content.js`). The next one hears that it is full; whoever is in can always come back, also on another phone, and a spot opens when somebody leaves or the host removes them in the lobby.
- **Tap your score** on a phone to see where it came from, by game and by round (`_source/gameshow/scores.js`). The numbers are the scores themselves; `meta.log` only holds what each round was and who got its bonus. Another game joins by adding itself to `BOOK`.
- **Anyone can host.** Opening a game gives that device its own room and a four-letter code, so groups never meet. Nobody signs in; Firebase gives the device an id behind the scenes, and the rules let only that id change the room. **Close the game** deletes the room at once; after six idle hours (`QUIET` in `_source/gameshow/room.js`, and 21600000 in the rules) it's deleted, photos included, by the next big screen anybody opens (the free plan has no timed jobs). The rules cap the size of everything that gets written. Only the edit page asks for the owner's Google account, and the saved parties are never swept.
- **New game**, in the lobby, clears names, photos and scores. It keeps the saved parties.
- `gameshow/host.html?game=wheel&demo` is a rehearsal: it stays in that one browser and can add pretend players. Until `gameshow/config.js` is filled in, every page is a rehearsal.
- **Tempo and Shade** in the shared room are `_source/gameshow/quick.js` (big screen: the referee and what it shows), `quick-phone.js` (the clock and the tiles, which run on the phone) and `quick-rules.js` (rounds, scoring, pictures), with their look in `gameshow/quick.css`. Everybody plays at once. The phones time themselves and send only the result, as text (`7.12`, `3.40+7.12`, or `tiles,wrong,done`), so the database rules didn't have to change. `gameshow/host.html?game=tempo` is the way in. It lays `spark/` (or `shade/`) over itself, which asks how they want to play and is where playing alone happens. Choosing the shared room fades that away over the same page, so nothing loads again (`lend` in `seat.js`).
- **Differ** lives only in the shared room (`gameshow/host.html?game=differ`), also when somebody plays alone. `differ.js` is the big screen, `differ-phone.js` the two pictures on the phone, `differ-rules.js` picks the eight changes and scores them. Everybody gets the same pair, because it follows from the round's number, and that number is all that's sent. The eight places are drawn in code: `differ-fiesta.js` and `differ-places.js`, with the shared people, animals and things in `differ-ink.js`. `differ-sizes.js` says where every change sits and how well it hides (1 easy, 3 hard). It's measured from the drawings, so measure again after changing one. A finished pair always has one easy change, three middling and four hard.
- **Quint** (`gameshow/host.html?game=bingo`, called bingo in the code) is `_source/gameshow/bingo.js` (big screen: the referee, the number that's up, the bed of 75), `bingo-phone.js` (the card), `bingo-rules.js` (shapes, cards, prizes) and `quint-flowers.js` (everything drawn: the five flowers, one for each column, the butterfly on the free square, the bouquet for the winner; the card on the home page uses the same flowers), with its look in `gameshow/bingo.css`. No card is ever sent: it follows from the round's number and the player, so the phone and the big screen always agree on it. The host's screen draws the numbers and checks every call against them. The five columns carry the letters of the name, so another name needs five letters. The host can pause the numbers (P) and set its speed.
- **Ruse** (`gameshow/host.html?game=ruse`, a game of hidden roles for 5 to 20) is `_source/gameshow/ruse.js` (big screen: the referee and the night, talk and vote scenes), `ruse-phone.js` (the secret card and the choices) and `ruse-rules.js` (how many impostors, who wins, how secrets are locked), with its look in `gameshow/ruse.css` and its times, points and twists in `gameshow/content.js`. Anyone with the code can read the room, so cards and choices only travel locked: each phone makes its own key, the host's page makes one per party, and every locked text has the same length so its size gives nothing away. The host's page keeps the roles in its own storage and never shows them, not even to the host. It needs no database rule of its own.
- Timings and points are in `gameshow/content.js`. After any change: `cd _source && npm install && node build-gameshow.mjs`.
