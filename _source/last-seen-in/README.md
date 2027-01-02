# Last Seen In…

A family travel mystery, playable on a big screen or on one phone. Ten bird thieves, 198 countries, one trail to follow. `index.html` is one self-contained file, and an open case is saved in that browser only.

The code is in `_source/last-seen-in/`. `last-seen-in/index.html` and `last-seen-in/phone.html` are built from it, so never edit those two by hand.

- `places.js`: 24 places with their own full entry. `family` holds clues from your own trips.
- `facts.js`: what all 198 countries are known for: clues in three levels (sights, food, nature, people, history) and two or three "Good to know" lines that players read once they have landed. Clues are about the place itself, never about the letters in its name. Add as many as you like.
- `heard.js`: remembers on each device which clues, facts and countries have come by, so new ones are told first and a clue only returns once the others have been used. Phones remember what their team heard, in case the next game runs on them.
- `world.js`: every country with its money, language and neighbours, which also turn into clues (mledoze/countries, ODbL 1.0; GeoNames, CC BY 4.0).
- `birds.js`: the suspects. `scenes.js`: the posters. `game.js`: the rules, with stops, hours and difficulty at the top.
- After any change: `node _source/build-last-seen-in.mjs`, from the top folder. Nothing to install.

## Phones

Optional. **Each on our own phone**: the device you start on is the lead detective's, and the others scan its code. **Big screen and phones**: the projector shows a QR code for `phone.html`, and the first to join leads, running the game from their phone. Everyone gets gadgets (Navigator, Informant, Profiler, Timekeeper) that move on at every city; up to four people split them, more than four share.

- `net.js`: each game uses its own room at `rooms/CODE` in the Firebase database named in `config.js`. No sign-in.
- On a big screen the code people scan is the one shared with Carat and Chorus (`_source/gameshow/party.js`, and "One code for every game" in `game.js`). Add `?db=` to test without it.
- `phone.js`, `phone.css`: the phone. The phone half of the rules is under "phones" in `game.js`.
- Beside a big screen, the bar at the bottom of every phone says what to do now (`guide()` in `phone.js`; the sizes are at the end of `phone.css`). A new moment in the game gets a line there. Nothing to read is under 18px, except the birds' facts in the last call on a small phone.
- With no big screen, every phone shows what the lead's shows: streets, flights, big moments and the ending. `views.js` draws those screens for both pages, and `atlas.js` holds the places, distances and routes. Beside a big screen the phones stay simple. The music plays on the lead's phone only. Every phone plays its own taps, and with no big screen also what happens to everybody (`near` in `phone.js`).
- `fresh.js`: a browser can keep an old copy of a page after a release. Each page knows its version, asks `last-seen-in/version.json` (written by the build) which one is current, and swaps itself at a quiet moment (`../basics/newest.js`, as on every page). A case under way is not interrupted, and a phone only swaps in the middle of one when the game itself runs another version.
- `faces.js`: the selfies. They come from the room shared with Carat and Chorus, so nobody takes a second one. Without a photo it is the first letter of the name.
- Every case after the first gets a twist (`TWISTS` in `game.js`), and none comes back before the whole pack has been played. The ones marked `team` need two players or more. With whispering witnesses a note belongs to whoever asked (`to`), and only that player's screen gets it.
- The team decides together (`votes.js`): everybody may question witnesses, look at the departures and vote for the next flight, the warrant and the arrest. More than half decides at once; otherwise the most votes win when everybody has voted or 20 seconds after the lead asked, and the lead's vote breaks a tie. The lead can only take the step the team picked, and `game.js` checks that. The warrant is written by itself once half the team has voted. Alone, nothing changes. Whoever asked a question waits until eight seconds after the answer (`SHARED` in `cast.js`, `justAsked()` in `game.js` and `phone.js`), so one fast thumb cannot spend all the hours. It only counts while somebody else is awake.
- The team card is `teamList` in `faces.js`: the lead up front, then everybody else with their gadget. The sound button sits at the top of the lead's phone, because it turns the big screen's sound on and off.
- At most 20 people in one game, the lead included (`MOST` in `net.js`). The next one waits, and goes in when somebody leaves.
- With others in the game, whatever closes, restarts or hands it over needs a second tap (`CAREFUL` in `game.js` and `phone.js`).
- `qr.js`: QR Code Generator by Kazuhiko Arase (MIT).
- Phones only work from a website, not from a saved file.

## Menu bar and command center

Flight has the family's dock on every page but the landing page (that one has ‹ Games at the top, like everywhere). `dockNow()` in `game.js` says what is in it: ‹ Back while the case is being set up and after it, Games (asks first while a case is open), Command center (D), full screen, Pause, Line-up and the one big button. `command.js` writes the bar and the panel, with the family's class names.

The look is not written again here. `build-last-seen-in.mjs` takes the `.dock` rules out of `gameshow/host.html` and the `.desk` rules out of `gameshow/desk.css` and puts them where `dock.css` says FAMILY. `dock.css` only makes room for the bar on each of Flight's layouts. After a change to either of those two files, run `build-all.mjs`. Phones of guests (`phone.html`) have no dock.

## Pause

The same Pause as in the other games (`../gameshow/pause.js`), at any moment of a case: **Pause** in the menu bar and in the command center, the button next to the clock of an emergency or Last call, or the P key. The game's own screen can do it, and whoever leads. Everything stands still (emergencies, Last call, the votes, the witness who is talking, the clock that never stops, animations, music), every screen says Paused, and Go on counts 3, 2, 1.

- **Whatever belongs to the case takes its time from `still.js`**: `now()`, `later()`, `unlater()`, `frame()` and `ticks()` instead of `Date.now()`, `setTimeout()` and the like. Use the browser's own only for what has to go on: the room, who is here, the little notes.
- `G.ps` is the pause and `G.held` is what a reload needs to bring back that very moment (`moment` and `bringBack` in `game.js`). A pause lasts up to twelve hours.
- The phones get `ps` with what the clock still has, and count by themselves, because their clocks may be minutes off (`keepTime` in `phone.js`). Taps that come in while it's paused are ignored. A phone that locks during the break keeps its piece of an emergency until the game goes on.

## Characters, countries and roles

- `cast.js`: the twelve witnesses, with their costumes, moods, voices and lines. Add one by copying an entry.
- `worlds.js`: what each country feels like (colors, pattern, greeting, what is in the air, who goes past, music). The 24 written places have their own; the rest follow their landscape. A country colors its cloth, its welcome and its street (`--a`, `--b`, `--pat`). Buttons and bars stay Flight blue everywhere (`--tint`), and red only means that time is running out. Every sky starts in deep blue behind the white name of the city (`skyOf` in `scenes.js`, `.back::after` in `style.css`): at least 4 to 1 for all 198.
- Roles are kept in `G.roles` in `game.js`. A role nobody was given moves round the team.
- `chaos.js`: the emergencies (jammed gate, fake postcard, ticking hatbox, spilled passports, ducks on the runway, scrambled flights, sleeping guard, wrong suitcase, dark runway, broken sign). Seconds for easy, medium and hard are in `EVENTS`; the hours won and lost are `PRIZE`, `PRICE` and `SLIP` in `game.js`.
- `lounge.js`: Last call, the ending. Four, five or six suspects (`STAND`) stand still at the gate with their details underneath, and the clues decide. On medium and hard they are the birds most like the thief. Whoever is on the warrant is always there. Seconds before the gate closes are in `GATE`. On an upright phone `fitLine()` keeps every suspect on the screen: smaller birds first, then one suspect to a row, and beside a big screen the clues stay up there. `clearBars()` in `views.js` does the same for the witnesses above the bottom bar.
- The ending shows the whole team as bobbleheads in front of the cage (`photo()` and `rowed()` in `faces.js`), dancing after an arrest. Up to six stand in one row, up to twelve in two, more in three.
- The kinds of case (two thieves, a lying witness, doubling back, more traps) are `TWISTS` in `game.js`. They are dealt from a shuffled deck, so each comes up before any repeats. The first case on a device is always a plain one.

## Credits

Country facts: mledoze/countries (ODbL 1.0) and GeoNames (CC BY 4.0). Map: Natural Earth. Type: Inter (SIL OFL, see `fonts`). QR codes: Kazuhiko Arase (MIT).
