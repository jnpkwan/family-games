// The games with pages of their own that belong to the family all the same: a phone is what you point with, so they don't fit in the phone's page.
// Everything around the game is the family's: the page that asks how you want to play, the code to scan, the register page, how to play, and the leaderboard. So are the dock, the command center, pause and the sound. Only the game itself is on its own two pages.
//   The big screen: host.html?game=fathom, and at the first round ../fathom/ opens in a frame on that page (guest.js, ../family/big.js).
//   The phones: they register on index.html like for every game, and for as long as the round is on ../fathom/phone.html opens in a frame under that page's top line (visit in phone.js, ../family/phone.js). That page knows who they are.
// To add one: a line here, its name in names.json, its colors in gameshow/theme.css, --earth in gameshow/host.html, its line in gameshow/content.js, its pictures in guest-art.js and guest-pics.js, and its two pages use ../family/.
// steps = the short list under the sentence on the page that says how to play. Teams: sides.js, as in every game, so they're picked on the family's own page.
// pre = what its round key starts with (one letter that no other game has, quick-rules.js). tune = the music in the lobby and on the leaderboard, one of ../sound/scores.js ('party' if it's left out); during the round the game plays its own. one, bonus, rest = the words for a player's own score (scores.js). says = what the opening page says, one after the other.
export const GUESTS = {
  charm: { pre: 'q', tune: 'party', one: 'Duel', bonus: 'Your side won', rest: 'Rounds won, and friends still normal', says: ['Ember: “Lola is a panda!”', 'Frost: “Who flipped me over?”', 'Ember: “Tap! Tap! Tap!”', 'Frost: “Somebody free me!”', 'Ember: “Right back at them!”'] },
  fathom: { pre: 'u', tune: 'party', steps: ['<b>Hold your phone like a remote.</b> Where you point is where you aim. Tap to act.', '<b>The diver</b> swims down. Every meter is a point.', '<b>The light</b> shows what’s in the dark.', '<b>The harpoon</b> shoots creatures over to the other team.', '<b>The air</b> pops bubbles, and says when to go back up.'], one: 'Dives', bonus: 'Your team won', rest: 'How deep your team went', says: ['12 m and all is well', '31 m. What was that?', '48 m. Ten seconds of air', 'Up! Up! Up!', '64 m, and back in time'] }
};
export const isGuest = (g) => Object.prototype.hasOwnProperty.call(GUESTS, g || '');
/** The guest whose own page the phones are on right now, or ''. */
export const guestOf = (st) => (st && isGuest(st.game) && !st.shut && String(st.key).startsWith(`${GUESTS[st.game].pre}-`) ? st.game : '');
