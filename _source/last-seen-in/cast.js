import { bird } from './birds.js';
// THE WITNESSES. Twelve characters, one for each kind of place in a city. They wear nothing a suspect wears, so nobody gets confused.
//   place, name, job   where they work, what they are called, what they do
//   look               the bird itself (same settings as the suspects in birds.js)
//   head, front, back  the costume: drawn on the head, over the body, and behind it
//   mood               how they stand: fidget bounce doze stiff sway strut
//   voice              [pitch, how much it wobbles, sound, milliseconds per word]
//   hi, bye            what they say before and after the clue        again   when you ask twice
//   lost               the thief never came here                      near    the thief is hiding in this city
const S = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const P = (d, c) => `<path d="${d}" fill="${c}"/>`, C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const comb = c => P('M-18-20q-6-20 6-18q2-14 14-6q8-12 14 2q12 2 4 18q-20-10-38 4z', c);

export const CAST = [
  { place: 'Airport desk', name: 'Connie Flaps', job: 'check-in', mood: 'fidget', voice: [560, 1.3, 'triangle', 62],
    look: { body: '#F4F1EA', wing: '#D5D0C4', beak: '#F2882D', tip: '#C9641B', leg: '#F2882D', neck: 52, s: 'duck' },
    head: P('M-24-18q4-22 28-20q22 2 24 18z', '#1C3F73') + P('M-28-19h58q2 7-4 7h-50z', '#122B52') + P('M4-31l-13-5 9 9-5 5h18l-5-5 9-9z', '#F7C948') + S('M-22-14Q-34 6-14 14L22 18', '#22343C', 4) + C(24, 18, 5, '#22343C') + C(-22, 0, 9, '#22343C'),
    front: P('M-6-44q26 14 42-4l4 14q-24 18-48 4z', '#D6402F') + P('M22-32l22 20-24 6z', '#D6402F') + `<g class="wave" transform="translate(58 0)">${P('M-10-22h32v46h-32z', '#1C3F73')}${C(6, -4, 8, '#F7C948')}${S('M-3 14h18', '#fff', 3)}</g>`,
    hi: ['Next! Passport, ticket, big smile!', 'Window or aisle? Oh! You are the detectives!', 'Quick, quick, there is a queue!'], bye: ['Have a lovely flight! Next!', 'Boarding now! Go, go, go!', 'Mind the trolley! Bye-bye!'], again: ['Final call for this information!'],
    lost: ['I check in every bird here, and that one never came to my desk. Never!', 'Not on my list. Not on any list. And I LOVE lists.'], near: ['They have NOT checked out of this city. I would have stamped them!', 'All the gates are shut. They are still here!'] },
  { place: 'Night market', name: 'Sizzle', job: 'street cook', mood: 'bounce', voice: [300, 1.5, 'square', 66],
    look: { body: '#3E7A56', wing: '#2B5B3F', belly: '#D9C7A0', beak: '#F7B733', tip: '#D18A17', leg: '#E8743B', neck: 22, s: 'duck' },
    head: P('M-26-16h54l-4 10h-46z', '#D6402F') + P('M-20-16q-2-18 20-18t22 18z', '#D6402F') + S('M-24-10l-16 12M-24-10l-18-2', '#D6402F', 6) + C(-8, -24, 3, '#fff') + C(8, -26, 3, '#fff') + C(20, -20, 3, '#fff') + S('M-2-19l16 5', '#1F3D2B', 4),
    front: P('M-22-20h58l10 62h-74z', '#FDF8EE') + S('M-22-20l-14-14M36-20l8-14', '#FDF8EE', 5) + P('M-4 8h26v18h-26z', '#E7DCC4') + `<g class="wave" transform="translate(66 -6)">${S('M0 40V-34', '#C99A5B', 5)}${C(0, -28, 11, '#A6482B')}${C(0, -6, 11, '#C96A2F')}${C(0, 15, 11, '#A6482B')}</g><g class="steam">${S('M58-56q-8-10 0-20t0-20M74-54q-8-10 0-20t0-20', '#fff', 5)}</g>`,
    hi: ['HOT HOT HOT! Try one! Try two!', 'You look hungry! No? Then you look nosy!', 'Best skewers in town! Second best gossip!'], bye: ['Now buy something!', 'Extra chilli for the road!', 'Tell your friends! Not about the thief, about my SKEWERS!'], again: ['I shout it once, I shout it twice!'],
    lost: ['Nobody like that ate here. And EVERYBODY eats here!', 'Nope! Wrong city, hungry detective!'], near: ['Somebody stole a skewer one minute ago! One! Minute!', 'I smell a thief. Or I am burning something.'] },
  { place: 'Hotel lobby', name: 'Mr. Doze', job: 'night porter', mood: 'doze', voice: [150, .7, 'sine', 135], sleepy: 1,
    look: { body: '#8D86A8', wing: '#6E678A', belly: '#BDB6D2', beak: '#E9C08A', tip: '#C99A5B', leg: '#C99A5B', neck: 16, s: 'small' },
    head: P('M-26-12Q-20-44 10-40Q-28-58-50-18q-4 16 0 26l8-2q0-14 8-20z', '#7B2434') + P('M-28-16q30-16 56 2l-2 10q-26-14-52-2z', '#FDF8EE') + C(-46, 10, 9, '#FDF8EE'),
    front: P('M-30-30q34 22 66-4l14 40q-6 26-34 28t-46-18z', '#A62A3A') + S('M8-20V36', '#7B2434', 3) + [-8, 8, 24].map(y => C(-4, y, 4, '#F7C948') + C(20, y, 4, '#F7C948')).join('') + S('M-30-26q34 20 66-4', '#F7C948', 5) + `<g transform="translate(60 30)">${P('M-16 8q0-22 16-22t16 22z', '#F7C948')}${P('M-20 8h40v7h-40z', '#7B2434')}${C(0, -17, 4, '#F7C948')}</g><g class="zzz" fill="#fff" font-family="inherit" font-weight="700"><text x="44" y="-86" font-size="22">z</text><text x="60" y="-104" font-size="30">z</text><text x="82" y="-126" font-size="38">Z</text></g>`,
    hi: ['Zzz… hm? What? I was awake.', 'Five more minutes… oh. Guests.', 'Is it morning? It is never morning.'], bye: ['Do not… ring… the… zzz.', 'Lights out, please.', 'I am just going to rest my… zzz.'], again: ['Did I not say this in a dream?'],
    lost: ['Quiet night. Nobody like that. I would have… zzz… noticed.', 'No such guest. Lovely and dull.'], near: ['Somebody is tiptoeing upstairs. I hate tiptoeing.', 'Room twelve is snoring, and room twelve is empty.'] },
  { place: 'Museum', name: 'Sergeant Stern', job: 'museum guard', mood: 'stiff', voice: [120, .6, 'sawtooth', 88],
    look: { body: '#2E3440', wing: '#1C212B', beak: '#4B5563', tip: '#343B47', leg: '#5B6472', neck: 26, s: 'crow', tall: 1 },
    head: P('M-28-16q-4-24 30-24t32 22z', '#355C8A') + P('M-28-18h60l8 9q-34-8-66-1z', '#142236') + P('M4-37l7 5-2 10h-10l-2-10z', '#F7C948') + S('M-6-16l22 6', '#0B0D12', 6),
    front: P('M-26-44q34 24 58 0l10 40q2 44-20 56h-34q-24-18-22-56z', '#355C8A') + S('M4-32V48', '#24436A', 3) + P('M-26-6h72v10h-72z', '#142236') + P('M0-8h14v14H0z', '#F7C948') + P('M20-28l6 5-2 9h-8l-2-9z', '#F7C948') + `<g class="wave" transform="translate(56 10)">${P('M-8-6h34v12h-34z', '#22272F')}${P('M26-11h12v22h-12z', '#F7C948')}<path class="beam" d="M38-9L110-44V44L38 9z" fill="#FFF3B0" opacity=".45"/></g>`,
    hi: ['Behind the line, please. I ask the questions here.', 'Hands off the statue.', 'State your business. Slowly.'], bye: ['That is all. Move along.', 'I am watching you too.', 'No running. No fun. Goodbye.'], again: ['For the record, once more.'],
    lost: ['Negative. No such bird on my cameras.', 'Nothing to report. I checked it four times.'], near: ['Fresh footprints by the dinosaur. Nobody move.', 'One of my statues just blinked.'] },
  { place: 'Train station', name: 'Miss Minute', job: 'ticket seller', mood: 'stiff', voice: [480, .5, 'sine', 70],
    look: { body: '#E9EEF1', wing: '#2B3A44', beak: '#D6402F', tip: '#A52F22', leg: '#D6402F', neck: 66, s: 'stork' },
    head: P('M-26-16q2-18 28-18t26 18z', '#1F6B57') + P('M-28-18h58v7h-58z', '#F7C948') + `<g fill="#fff" fill-opacity=".5" stroke="#1D1D1F" stroke-width="3"><circle cx="7" cy="-6" r="12"/></g>` + S('M-5-6h-18', '#1D1D1F', 3),
    front: P('M-20-30q24 16 48 0l12 50q-34 24-70 2z', '#1F6B57') + S('M4-20v46', '#F7C948', 3) + `<g class="tick" transform="translate(64 -4)">${C(0, 0, 22, '#F7C948') + C(0, 0, 17, '#fff')}${S('M0 0V-11M0 0L8 5', '#1D1D1F', 3)}${P('M-4-29h8v8h-8z', '#F7C948')}</g>`,
    hi: ['You are forty seconds late.', 'It was 7:42 and eleven seconds. I remember exactly.', 'Tickets, please. And good posture.'], bye: ['That took nine seconds. Well done.', 'Your time is up. Mind the gap.', 'Do hurry. I would.'], again: ['As I said one minute and six seconds ago:'],
    lost: ['No such passenger. My records are perfect.', 'Wrong platform, detectives. Wrong city, too.'], near: ['No train has left since they arrived. Draw your own conclusion.', 'They missed the 9:15. Everybody who is late regrets it.'] },
  { place: 'Corner café', name: 'Beau Latté', job: 'waiter', mood: 'sway', voice: [210, 1.4, 'triangle', 92],
    look: { body: '#C9A27E', wing: '#A67C57', belly: '#F0E0CB', beak: '#4A3527', tip: '#33241A', leg: '#4A3527', neck: 40, s: 'small' },
    head: P('M-26-10q-4-26 24-26q26-2 26 14q-20-10-30 0q-10 12-20 12z', '#33241A') + S('M10 12q8-9 17 0M10 12q-10 0-10-9M27 12q11 0 11-9', '#33241A', 5) + S('M-2-20q9-7 18 0', '#33241A', 4),
    front: P('M-20-26q26 18 50-2l10 34h-66z', '#fff') + P('M-26 8h74l4 50h-80z', '#1D1D1F') + `<g class="wave" transform="translate(66 -22)">${P('M-26 0h54v6h-54z', '#C7CDD3')}${P('M-10-22h22v18q-2 4-6 4h-10q-6 0-6-6z', '#fff')}${S('M12-17q9 0 7 8t-7 4', '#fff', 4)}${S('M-28 6q-4 18 0 24', '#fff', 9)}<g class="steam">${S('M-4-28q-6-8 0-16M6-28q-6-8 0-16', '#fff', 4)}</g></g>`,
    hi: ['Ah. You have the face of someone who needs coffee, and the truth.', 'Sit. This is a sad story. All the best ones are.', 'They broke my heart. And a saucer.'], bye: ['And then… gone. Like foam.', 'Leave a tip. Any tip. I gave you one.', 'I must now go and stare out of a window.'], again: ['You make me live it all again?'],
    lost: ['I have waited all day for such a stranger. They never came. Story of my life.', 'No. Only the regulars, and the rain.'], near: ['Their cup is still warm. So is my grief.', 'They paid, they bowed, they hid. I saw the curtain move.'] },
  { place: 'Souvenir shop', name: 'Trinket', job: 'shopkeeper', mood: 'bounce', voice: [660, 1.6, 'triangle', 58],
    look: { body: '#E08A3C', wing: '#B96A24', belly: '#FBE3C2', beak: '#5A4632', tip: '#3D2F21', leg: '#5A4632', neck: 12, s: 'small', round: 1 },
    head: P('M-24-18q2-16 26-16t26 16z', '#C0202A') + P('M-20-33q2-15 22-15t22 15z', '#2F8FD8') + P('M-15-47q2-13 17-13t17 13z', '#3BB273') + C(2, -62, 5, '#F7C948') + `<g fill="#E86FA6" stroke="#B73E77" stroke-width="2"><path d="M7-18l4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z"/></g>` + C(7, -6, 5, '#1D1D1F') + C(8.5, -7.5, 1.6, '#fff'),
    front: S('M-24-36q30 40 56 0', '#F7C948', 7) + S('M-28-30q36 56 66 0', '#E86FA6', 7) + S('M-32-24q42 72 76 0', '#2F8FD8', 7) + `<g class="wave" transform="translate(74 6)">${C(0, -6, 23, '#BFE6F5') + P('M-12 4l12-20 12 20z', '#fff') + C(-10, -14, 2, '#fff') + C(8, -20, 2, '#fff') + C(14, -8, 2, '#fff')}${P('M-20 12h40l4 14h-48z', '#7B3F14')}</g>`,
    hi: ['Magnets! Snow globes! Secrets, half price!', 'Ooh, detectives! I have a mug for that!', 'You break it, you bought it! Hello!'], bye: ['That will be nine ninety-nine! Kidding! Mostly!', 'Free sticker with every clue!', 'Come back! Bring a bigger suitcase!'], again: ['Repeat clues are buy one, get one free!'],
    lost: ['I would remember! I sell to EVERYBODY! Not them, though!', 'Never seen them! Want a keyring that says so?'], near: ['They are here! They bought a neck pillow! I sold it! Sorry!', 'Something moved behind the postcards!'] },
  { place: 'Money changer', name: 'Penny Wise', job: 'cashier', mood: 'fidget', voice: [390, .8, 'square', 74],
    look: { body: '#B7C7D3', wing: '#8CA0AF', belly: '#E6EDF1', beak: '#F0B63A', tip: '#C98F1E', leg: '#F0B63A', neck: 20, s: 'hen' },
    head: `<path d="M-26-14q26-18 54-4l20 9q-34-4-74 3z" fill="#2E9E6B" fill-opacity=".85"/>` + S('M-26-13q26-16 52-3', '#1B6B46', 6) + S('M-2-15l16 3', '#4C5C68', 4),
    front: P('M-20-28q24 16 46 0l6 48q-28 16-58 0z', '#5B4B8A') + S('M3-18v40', '#fff', 3) + `<g class="wave" transform="translate(64 8)">${[0, 1, 2, 3].map(i => `<ellipse cx="${i % 2 * 3}" cy="${22 - i * 10}" rx="20" ry="8" fill="#F7C948" stroke="#C98F1E" stroke-width="2.5"/>`).join('')}</g>`,
    hi: ['Forty-one, forty-two… you made me lose count.', 'One question costs two hours. No refunds.', 'Numbers never lie. Birds do.'], bye: ['That adds up. Next!', 'Keep the change. Actually, do not.', 'One, two, three… goodbye, four…'], again: ['Same clue, same exchange rate:'],
    lost: ['Zero. That is how many suspects I served today.', 'I counted every customer twice. Your thief was not one of them.'], near: ['They changed money ten minutes ago. That is six hundred seconds.', 'One bird came in. No bird went out. Do the sum.'] },
  { place: 'Taxi rank', name: 'Gus Throttle', job: 'taxi driver', mood: 'strut', voice: [170, 1.2, 'sawtooth', 60],
    look: { body: '#F7F8F8', wing: '#8D9AA5', beak: '#F7B733', tip: '#D6402F', leg: '#F2A23A', neck: 22, s: 'gull' },
    head: P('M-28-12q-4-24 26-26q26 0 30 16l12 6q-2 6-14 4z', '#6B5B45') + S('M-26-13q26-8 54-1', '#4C3F2E', 4) + C(2, -37, 3, '#4C3F2E') + S('M-2-13l17-3', '#3C4650', 5),
    front: P('M-32-30q10-12 22-10l4 78q-30-4-34-34zM36-30q-8-8-16-8l0 76q24-6 28-36z', '#8A3B22') + S('M-14-34q18 30 38 0', '#F7C948', 5) + C(5, -15, 7, '#F7C948') + `<g class="spinwheel" transform="translate(68 10)"><circle r="23" fill="none" stroke="#1D1D1F" stroke-width="7"/>${S('M-20 0h40M0 0v20', '#1D1D1F', 5)}${C(0, 0, 6, '#F7C948')}</g>`,
    hi: ['Get in, get in! Where to? Oh. Questions.', 'Meter is running, friend.', 'Traffic? Do not talk to me about traffic.'], bye: ['Five stars, yeah?', 'I know a shortcut. It is longer, but I know it.', 'BEEP BEEP! Not you, him!'], again: ['Going round the block again, are we?'],
    lost: ['I drive everyone in this town. Never drove them.', 'You took a wrong turn, friend. Happens to me hourly.'], near: ['Dropped them round the corner. Did not tip. Get them!', 'Every road out is jammed. They are stuck here with us.'] },
  { place: 'Barber shop', name: 'Curly Quiff', job: 'barber', mood: 'sway', voice: [440, 1.8, 'sine', 68],
    look: { body: '#F2B8C6', wing: '#DB8CA2', belly: '#FCE4EA', beak: '#F7C948', tip: '#D9A21F', leg: '#D9A21F', neck: 36, s: 'hen' },
    head: P('M-28-6q-14-30 6-40q-6-18 18-20q26-6 36 14q10 16-6 22q-4-10-16-10q-16 0-20 14q-6 16-18 20z', '#7A2E86') + S('M-10-44q14-14 30-2M-16-32q14-12 28-6', '#A95BB5', 4) + S('M-1-19q8-6 17-1', '#7A2E86', 4) + S('M-1-10l-7-5M1-13l-5-6', '#22141F', 3),
    front: P('M-26-28q28 20 58-2l12 62q-40 22-80 0z', '#7AD3C4') + S('M3-16v56', '#fff', 4) + P('M12 8h22v20h-22z', '#4FA898') + S('M18 10V-2M27 10V0', '#F7C948', 4) + `<g class="snip" transform="translate(66 -14)"><g class="cutA">${S('M-8 22L10-26', '#AEB8C0', 6)}<circle cx="-11" cy="29" r="8" fill="none" stroke="#D6402F" stroke-width="5"/></g><g class="cutB">${S('M10 22L-8-26', '#D5DCE1', 6)}<circle cx="13" cy="29" r="8" fill="none" stroke="#D6402F" stroke-width="5"/></g></g>`,
    hi: ['Darling! Who did this to your hair? Later. Listen.', 'Sit, sit! I tell nobody anything. So, guess what.', 'You did NOT hear this from me.'], bye: ['And that is all I know. Until Tuesday.', 'My beak is sealed. Mwah!', 'Now, about that fringe…'], again: ['Fine, but lean in this time, darling:'],
    lost: ['Darling, if they had come here, I would have told the whole street.', 'Not a feather of them. I am as upset as you.'], near: ['They asked me for a new look. NOBODY needs a new look that fast.', 'Do not turn round. I said do NOT turn round!'] },
  { place: 'Post office', name: 'Old Airmail', job: 'postmaster', mood: 'stiff', voice: [105, .9, 'triangle', 100],
    look: { body: '#8FA3B0', wing: '#6F8593', belly: '#B9C8CF', beak: '#F2C08A', tip: '#D19A5E', leg: '#E27A6B', neck: 24, s: 'small', collar: 1 },
    head: P('M-26-14q0-24 28-24t28 22z', '#8A3A1D') + P('M-26-16h56l10 9q-30-6-66-1z', '#5E2411') + P('M-8-33h20v13h-20z', '#fff') + S('M-8-33l10 7 10-7', '#8A3A1D', 2) + S('M-5-16q10-8 21-2', '#fff', 7) + S('M16 11q-10 12-20 4M20 11q12 10 20 1', '#fff', 8),
    front: S('M-34-26L40 22', '#5E2411', 8) + `<g transform="translate(34 26)">${P('M-24-14h50v34h-50z', '#A85A2A') + P('M-24-14h50l-25 20z', '#8A3A1D') + C(1, 4, 4, '#F7C948')}</g><g class="wave" transform="translate(70 -24)">${P('M-20-14h42v28h-42z', '#fff') + S('M-20-14l21 16 21-16', '#C9CED4', 3) + P('M10 2h8v8h-8z', '#D6402F')}</g>` + C(-20, 0, 6, '#F7C948') + P('M-26-14h12l-3 10h-6z', '#D6402F'),
    hi: ['Forty years I flew the mail. No maps. Just nerve.', 'In my day, thieves said good morning.', 'Speak up! Storm of ’88 took this ear.'], bye: ['Off you go. Wind is from the west.', 'Write to your grandmother.', 'Kids. No sense of direction.'], again: ['I will say it louder, for the young folk:'],
    lost: ['Never landed here. I know every wing in this sky.', 'You have flown the wrong way. Happened to me once. Once.'], near: ['My feathers are up. They are close.', 'No bird has taken off since noon. They are on the ground.'] },
  { place: 'Bakery', name: 'Dot Crumb', job: 'baker', mood: 'bounce', voice: [350, 1.1, 'sine', 82],
    look: { body: '#A8623A', wing: '#874A28', belly: '#E3B68C', beak: '#F0B63A', tip: '#C98F1E', leg: '#F0B63A', neck: 14, s: 'hen', round: 1 },
    head: P('M-24-14q-18-8-10-24q6-12 18-8q6-16 22-12q16-4 20 12q14 0 14 14q0 12-12 18z', '#fff') + P('M-24-18h52v10h-52z', '#EDE7DB') + C(-8, 10, 6, '#F0A08A'),
    front: P('M-30-26q34 24 66-2l10 60q-40 22-84 0z', '#FCE4EA') + S('M-30-26q34 24 66-2', '#E86FA6', 5) + [[-14, 6], [6, 20], [24, 4], [-6, 34], [28, 30]].map(([x, y]) => C(x, y, 4, '#E86FA6')).join('') + `<g class="wave" transform="translate(74 -4)">${P('M-8-28h18v52h-18z', '#D9A066') + P('M-4-42h10v14h-10zM-4 24h10v14h-10z', '#A8703A')}</g>`,
    hi: ['Oh, sweetheart, you look thin. Eat first.', 'Careful, tray is hot! Come here, my ducklings.', 'Flour everywhere! Never mind. Listen, dears.'], bye: ['Take a bun for the plane. Take two.', 'Wrap up warm, my loves.', 'Give them back their things, but be kind about it.'], again: ['Of course, dear. Chew while I talk:'],
    lost: ['No, petal, nobody like that. Have you been eating properly?', 'Not here, my loves. Sit down a minute before you fly.'], near: ['Somebody is hiding in my pantry, and it is not the mouse.', 'There are little footprints in my flour, going IN.'] },
];
export const castOf = place => CAST.find(c => c.place === place) || CAST[0];

/** One witness in costume. The neckerchief takes the colors of the country. */
export function witness(c) {
  const b = { t: [], kind: `${c.name}, ${c.job}`, jaw: 1, ...c.look, dress: c };
  return bird(b);
}
/** What they say, one word at a time, in step with the beak. The clue itself is set larger than the chatter. */
export function speech(t, c) {
  let i = 0;
  const say = (text, cls) => (text ? `<p class="${cls}">${text.split(' ').map(w => `<span style="--w:${i++}">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join(' ')}</p>` : '');
  const html = say(t.open, 'chat') + t.lines.map(l => say(l, 'clue')).join('') + say(t.bye, 'chat');
  return { html, words: i, ms: i * c.voice[3] };
}
/** How long nobody else may ask, so that everybody has time to read what a fast talker said too. */
export const turn = ms => Math.min(6000, Math.max(3500, ms));
/** Then everybody else gets this long before the same person may ask again. */
export const SHARED = 8000;
export const SHARE = 'Let somebody else ask the next one.';
