// Settings for the game shows: timings and points. They apply to every party.
// The puzzles, questions and answers are in bank.js and the packs (_source/gameshow), and in decks.js.
window.SHOW = {
  most: 20,             // players in one game. The next one hears that it's full
  rounds: 8,            // rounds in one game, drawn at random. The host's screen doesn't repeat one until it has shown them all
  twists: 1,            // how many of those rounds get a surprise rule. 0 turns them off. Carat has its own plan: wheel.climb
  twistSeconds: 5,      // how long the surprise stays up
  // The game moves on by itself, so nobody has to press Next between rounds. Seconds each screen stays up. Next still works, and Pause stops the count.
  auto: {
    on: 1,              // 0 = every screen waits for Next
    intro: 12,          // what the game is about
    rule: 16,           // that every game counts the same, once, before the first game of the night
    page: 20,           // each page of how Ruse works
    teams: 25, moved: 10, // to pick a side. Whenever somebody switches, there's at least this long left
    ending: 20,         // Carat's champion, before the scores
    wall: 26,           // Easel's gallery once the votes are in, or without a vote
    done: { any: 10, bonus: 14, fast: 22 }, // how a round went, and then the next one: 10 in every game. Whatever a result plays has to fit in here. Only the rounds that end a game have longer: Carat's bonus round and Chorus's final round
    many: 8, manyMore: 4 // more players than this: those two, and how a game finished, stay up this much longer, because there's more to read. Never the time between two rounds
  },
  // Before the first round everybody tries the game once, on their own phone. Nothing counts. Everybody practices for as long as they like and says when they're ready. Then it starts, or as soon as the host presses Start.
  // Once a night for each game, and again when somebody new has come in. Ruse, Simmer and Movers teach themselves, so they have none. Take a game out of the two lists and it has none either.
  practice: {
    on: 1,              // 0 = no practice rounds at all
    games: ['wheel', 'feud', 'tempo', 'shade', 'doodle', 'bingo', 'differ', 'seek', 'toss'], // everybody at their own pace, on their own phone. It lasts until everybody's ready, or the host presses Start
    seconds: { tide: 20, shove: 25, snatch: 25 }, // everybody together: how long one practice battle is. Then they're ready, or they go again
    floor: 'harbor',    // where Tide's practice battle is
    say: {              // on the big screen
      wheel: 'Spin the wheel on your phone, then pick a letter.',
      feud: 'Type an answer on your phone and send it.',
      tempo: 'Tap your phone when you think it’s at 5.00 seconds.',
      shade: 'Tap the tile that doesn’t match, three times. A wrong tap freezes your board for 2 seconds.',
      doodle: 'Draw a sun on your phone.',
      bingo: 'Tap the ones that light up. Three flowers come up, and you keep one. Row full? Tap the big button.',
      bingoPack: 'Tap the ones that light up. A clue comes up, and you tap the answer on your card. Row full? Tap the big button.', // with a pack
      differ: 'Find two things that aren’t the same in both pictures.',
      seek: 'Drag the picture around on your phone and tap what it asks for.',
      toss: 'Letters come up by themselves. Know the answer? Type it on your phone.'
    }
  },
  // The leaderboard that all the games share. Every game counts the same: it pays for the place you finish in, not for how many points the game itself gave.
  night: {
    pay: [1000, 800, 650, 500, 400, 300, 250, 200, 150], // 1st, 2nd, 3rd...
    least: 100,         // every place after those, and whoever played without scoring
    seconds: 12         // how long "How Carat finished" stays up, before the leaderboard takes over
  },
  // Glint: Carat's puzzles without the wheel. Every round is worth the same. What a round pays and how fast the letters come are Carat's: tossMost, tossLeast and tossSeconds, below. A wrong answer costs nothing.
  toss: {
    line: 'The answer fills up, letter by letter. The first to type it gets the most. There’s nothing to send: it counts the moment it’s right.',
    solo: 'The answer fills up, letter by letter. The sooner you type it, the more you get. There’s nothing to send.',
    rounds: 10,
    // After the first right answer the letters stop for a moment, and the next ones can still score. The last one never does: two players have one prize, three have two.
    shares: [.5, .25],  // what second and third get of what first got. [] = only the first one scores
    nextSeconds: 6      // how long that moment is
  },
  wheel: {
    line: 'Spin, pick a letter, get paid. Know the answer? Anyone can solve it, any time.',
    freeLetters: 0,     // letters already showing when a puzzle starts. 0 = an empty board
    spinSeconds: 15,    // then the wheel spins by itself
    letterSeconds: 20,  // then the turn passes
    spinsPerTurn: 3,    // so nobody hogs the wheel
    crowd: 8,           // with more players than this it's one spin per turn, so nobody waits too long
    vowelCost: 250,     // a vowel is bought with points from this puzzle, and pays nothing. Free once only vowels are left
    solvePerLetter: 100, solveLeast: 300, // solving pays for every letter still hidden
    // How a game builds up, puzzle by puzzle. x = what every prize is multiplied by. kind = '' plain, 'any' a surprise from the twists, or the name of one twist.
    climb: [
      { x: 1, kind: '' }, { x: 1, kind: 'any', shakes: 1 }, { x: 1, kind: 'toss' },
      { x: 2, kind: 'any', shakes: 2 }, { x: 2, kind: 'any', shakes: 2 }, { x: 2, kind: 'toss' },
      { x: 3, kind: 'any', shakes: 3 }, { x: 3, kind: 'jackpot', shakes: 3 }
    ],
    // Surprises that strike between two turns. Keep them fair: none of them takes anybody's points. shakes in the plan above = the most a puzzle gets. Take a line out and that one never comes.
    shakes: {
      bolt: 'Lightning',    // turns over a letter
      bird: 'Magpie',       // takes a letter off the board
      rain: 'Gem shower',   // something for everybody
      hike: 'Price hike'    // prizes go up one more step
    },
    shakeOdds: .7, shakeSeconds: 4.2, // how likely one is when the wheel moves on, and how long its card stays up
    rainPays: 100,      // a shower gives everybody one to five times this
    tossMost: 1500, tossLeast: 300, tossSeconds: 45, tossHold: 500, // Toss-up, and every round of Glint: what it pays with everything hidden, what it pays at the end, and how long the board takes to fill
    hotPays: 1000,      // the lucky letter
    guessPays: 100,     // while somebody else is up, everybody can guess which letter they'll call. What a right guess pays, if it's in the puzzle. 0 turns it off
    guessSeconds: 5,    // guessing stays open this long after the wheel stops
    lockTurns: 2,       // turns to sit out after a wrong solve
    quickSeconds: 8,    // the clock in Quick hands
    // The bonus round, after the last puzzle: the highest scorer plays it alone, for the gem in the box.
    bonus: {
      given: 'RSTLNE',          // letters everybody gets for free
      consonants: 3, vowels: 1, // how many more they pick
      pickSeconds: 30,          // then the rest is picked for them
      solveSeconds: 20,         // to type the answer, with as many tries as they like
      stealSeconds: 15,         // if they miss: everybody else gets one guess, and the first right one takes the gem. 0 turns it off
      prizes: [2000, 3000, 4000, 5000] // points in the box: an emerald, a sapphire, a ruby or a diamond
    },
    twists: {
      free: ['Free vowels', 'Vowels cost nothing this round.'],
      gems: ['Double gems', 'Every gem pays twice as much.'],
      hint: ['Hidden clue', 'No clue until somebody guesses wrong.'],
      rush: ['Quick hands', 'Eight seconds to spin, eight to pick a letter.'],
      hot: ['Lucky letter', 'One consonant hides a treasure. Find it, or solve it first.'],
      back: ['Backwards', 'The answer is spelled back to front. Type it the right way around.'],
      dark: ['Lights out', 'Letters go dark again after every turn. Remember them.'],
      one: ['Hot potato', 'One spin each, then the wheel moves on.'],
      toss: ['Toss-up', 'No wheel, no turns. Letters appear one by one. First to type the answer wins.'],
      jackpot: ['Big finish', 'Solving it pays double.']
    }
  },
  feud: {
    line: 'Two teams. One question. Find the top answers.',
    solo: 'One question. Find the top answers before you run out of misses.', // for one person on one phone
    points: [500, 400, 300, 200, 150, 100, 75, 50], // top answer first. This also sets the most answers on a board
    fewest: 4,          // boards change size from round to round, from this many answers up. A question you wrote yourself always shows all of its answers
    foundIt: 100,       // extra for the person who found an answer
    faceSeconds: 20, answerSeconds: 25, stealSeconds: 30, chooseSeconds: 12, // choose = play or pass
    againSeconds: 5, // what's left at least after the first answer in a turn that was already up
    // The final round: one player from each team, the same questions at the same time, on one clock. What they score goes on top of what their team has, and the higher total wins.
    finalQuestions: 6, pickSeconds: 25, fastSeconds: 60, fastPays: 2, // fastPays = every answer pays double
    goal: 1000, goalBonus: 1000, // for somebody who plays alone: what they need, and what they get on top
    holdSeconds: 1, holdLong: 1.5, // the drumroll before the board shows. The long one is for the last miss and for a steal
    quickSeconds: 10,   // the clock in Ten seconds
    twists: {           // one in every round but the first
      flip: ['Upside down', 'The least common answer pays the most.'],
      double: ['Double points', 'Every answer is worth twice as much.'],
      one: ['One chance', 'One miss, and the other team can steal.'],
      rush: ['Ten seconds', 'Everyone gets ten seconds to answer. Go!'],
      all: ['All together', 'The whole team answers at once. The most common answer counts.'],
      gone: ['Vanishing question', 'It disappears once the board opens. Remember it!'],
      back: ['Backwards', 'The question is written back to front.'],
      lucky: ['Lucky draw', 'The points are shuffled. Any answer could be the big one.'],
      chaos: ['Total chaos', 'Double points, and trouble comes flying by itself.'] // always the last round
    }
  },
  // Tempo and Shade: everybody at once, each on their own phone. A good round pays about what a good round of Carat does.
  tempo: {
    line: 'Stop the clock right on time. It hides after two seconds, so count in your head.',
    rounds: 5,
    best: 500,          // for stopping dead on. It drops the further off you are
    gone: 2.5,          // seconds off that pay nothing
    goneTwist: 4,       // the same in a round with a twist, because those are harder
    first: 100,         // extra for whoever was closest
    leadSeconds: 5,     // to read the time, with three, two, one at the end
    lateSeconds: 6,     // how long after the time somebody can still stop
    wild: 3,            // how many of the five rounds get one of these
    twists: {
      twice: ['Stop twice', 'Tap at the first time, keep counting, then tap at the second.'],
      blind: ['No peeking', 'The clock is hidden from the start.'],
      down: ['Countdown', 'The clock runs down. Stop it at zero.'],
      liar: ['Lying clock', 'The clock is right for 2 seconds. Then it lies, so count in your head.'],
      noise: ['Number soup', 'Wrong numbers keep popping up while you count. Don’t listen to them.'],
      flee: ['Runaway button', 'The button won’t sit still, and you have to hit it.'],
      swap: ['Change of plan', 'The time changes while you’re counting. Stop at the new one.']
    }
  },
  shade: {
    line: 'One tile is odd. Tap it, thirty times, while the boards go wild. The fastest wins.',
    rounds: 2,
    seconds: 180,       // the longest a round can take
    lastSeconds: 30,    // and what the others still get once somebody has all thirty
    each: 30,           // for every odd tile
    second: 3,          // for every second under the longest, for whoever finds them all
    first: 100,         // extra for the fastest
    zap: 14,            // every so many seconds somebody gets trouble from the others. It goes around, so everybody gets some. 0 turns it off
    wrong: 2,           // seconds your board freezes after a wrong tap
    leadSeconds: 4
  },
  // Easel (doodle in the code): one player draws, everybody else types guesses. Its words are in _source/gameshow/doodle-words.js.
  doodle: {
    line: 'One of you draws. Everybody else races to guess it.',
    many: '# of you draw the same word. Everybody else races to guess it.', // the same, when several people draw at once. # = how many
    each: 3, artists: 6, // one artist for every three players, and never more than six: 2 with 6 players, 3 with 9, 4 with 12. They draw the same word at the same time, each on their own paper
    levels: { // which words there are to pick from. They're sorted in doodle-words.js
      easy: { name: 'Doodle', note: 'Easy things, like a cat' },
      medium: { name: 'Sketch', note: 'Trickier things, and common sayings' },
      hard: { name: 'Masterpiece', note: 'Hard ideas, and difficult sayings' }
    },
    rounds: 8, fewest: 4, // drawings in one game: one each, or two each with four players or fewer, within these limits. With several drawing at a time, enough for everybody to draw once, or twice each when that would be only three rounds
    pickSeconds: 15,    // to pick one of three words. Then one is picked for them
    drawSeconds: 80,
    quickSeconds: 40,   // the clock in Quick draw
    best: 500, least: 200, // a right guess pays the most at the start and the least at the end
    first: 100,         // extra for the first one to get it
    artist: 500,        // for the one who draws, when everybody gets it. Half of them get it, half the points
    hints: [.5, .75],   // when a letter shows up, as a part of the time
    twists: {
      one: ['One line', 'The artist gets a single line. Lift the finger and it’s over.'],
      blind: ['Eyes closed', 'The artist can’t see what they’re drawing.'],
      rush: ['Quick draw', 'Half the time to draw it.'],
      mirror: ['Through the mirror', 'Whatever the artist draws comes out the other way round.'],
      shaky: ['Shaky hands', 'The artist’s pencil won’t hold still.'],
      fade: ['Vanishing ink', 'Every line disappears after a few seconds. Guess fast.'],
      spin: ['Merry-go-round', 'The drawing never stops turning.'],
      relay: ['Pass the pencil', 'Several artists, one drawing. The pencil keeps moving on.'],
      giant: ['Giant crayon', 'Only the fattest brush. No details.'],
      shrink: ['Shrinking paper', 'The artist’s paper gets smaller and smaller.'],
      mayhem: ['Total mayhem', 'The last drawing. Anything can happen, and it will.'] // always the last one
    },
    relaySeconds: 12, relayArtists: 3, // Pass the pencil: how long everybody draws, and how many take turns. It needs four players
    mayhemSeconds: 6,   // Total mayhem: something happens this often
    voteSeconds: 45     // the gallery at the end: to pick the funniest drawing. It takes three players
  },
  // Petal is bingo with a card on every phone. Three rounds: five in a row, a shape, and two rows. Three numbers are up at a time, and everybody keeps one of them.
  bingo: {
    line: 'Find it on your card, and tap it.\nFill a row before anyone else does.',
    solo: 'Find it on your card, and tap it.\nHow fast can you fill a row?',
    seconds: 8,         // three numbers are up this long, and everybody keeps one. The host can pick Slow or Fast in the bar
    clueSeconds: 14,    // with a pack: one clue is up this long, or shorter when everybody who has the answer has tapped it
    readSeconds: 4,     // but never shorter than this, to read it
    calls: 18,          // the round ends after this many calls, if there are still prizes left
    clueCalls: 22,      // the same, with a pack
    tellSeconds: 3,     // the answers are told this long before the next clue, and then it's too late to tap them
    pickSeconds: 16,    // to pick one of three cards. It's over sooner when everybody has one
    sureSeconds: 3,     // to change your mind, once the last one has picked
    openSeconds: 8,     // to mark the few numbers that are out at the start
    checkSeconds: 3,    // while a card is checked, somebody else with the same number can call it too, and share
    wonSeconds: 8,      // how long the winning card stays up
    prizes: [400, 300, 200], // with a pack only the first two
    first: 200,         // extra for the first one to call it
    solo: { most: 600, less: 30, from: 4, least: 150 }, // playing alone: this much, and less for every call after the fourth
    close: [100, 60, 30], // for everybody else: one square to go, two, three
    twists: {
      wild: ['One for free', 'Mark any one square you like. Choose well.'],
      rush: ['In a hurry', 'You get a lot less time for every call.'],
      double: ['Double prizes', 'Every prize is worth twice as much.']
    }
  },
  // Ruse: a masked party with a few impostors in it. Everybody gets a secret card.
  ruse: {
    line: 'A masked party. A few of you are impostors. Work out who’s lying.',
    rounds: 2,          // parties in one game. With 10 players, one takes about 15 minutes
    bigGroup: 13,       // from this many players on it's one party, because that takes about half an hour
    least: 5,           // it needs this many players
    cardSeconds: 45,    // to read your card
    nightSeconds: 40, nightLeast: 10, // a night is never shorter than nightLeast, so a quick one gives nothing away
    dawnSeconds: 9, verdictSeconds: 9, // how long what happened stays up
    talkSeconds: 120, shortSeconds: 60, // to argue. shortSeconds is for Hurry up
    bigTalk: 75,        // with a big group, every talk after the first one
    voteSeconds: 30,
    taleSeconds: 3.2,   // at the end every night is played back. How long each line of it stays
    townWin: 600, impWin: 900, // for everybody on the winning side
    right: 100,         // every vote for an impostor, also from people who are out
    missed: 100,        // for an impostor, every vote that didn't send them away
    save: 200,          // for the Guardian, every guest they saved
    found: 100,         // for the Detective, every impostor they checked
    twists: {
      secret: ['Secret ballot', 'You’ll see how many votes, but not who voted for whom.'],
      short: ['Hurry up', 'One minute to talk. Then you vote.'],
      closed: ['No goodbyes', 'Whoever leaves doesn’t show their card.']
    }
  },
  // Echo (differ in the code): two pictures, eight differences, everybody at once on their own phone.
  differ: {
    line: 'Two pictures, eight differences. First to tap them all wins.',
    solo: 'Two pictures, eight differences. How fast can you find them all?',
    rounds: 4,
    leadSeconds: 4,     // three, two, one
    seconds: 150,       // to find them
    lastSeconds: 30,    // what's left for everybody else once somebody has all eight
    rushSeconds: 75,    // the clock in Quick look
    waitSeconds: 2,     // how long a wrong tap holds you up
    waitLong: [4, 7, 10], waitForget: 15, // the third wrong tap in a row, the fourth, and every one after that. A find starts it over, and so does waitForget seconds without a wrong tap
    helpSeconds: 45,    // after this long without finding one, a glow passes over one you're missing
    each: 50,           // for every difference
    first: 200,         // extra for whoever found the most, and soonest
    blinkSeconds: 2.2,  // Blink: how long each picture stays
    shiftFirst: 3, shiftEvery: 5, // Shapeshifter: when the first thing changes, and how long until the next
    tumbleSeconds: 7,   // Somersault: how long the second picture lies still
    fadeSeconds: 9,     // Fading echo: how often the second picture comes back by itself
    paybackSeconds: 5,  // Payback: how long the trouble lasts that somebody else's find brings
    paybackRest: [1.5, 8, 1.1], // and how long it's quiet after that: with two players, at most, and how much more for every player over two
    troubleEvery: 38, troubleSeconds: 8, // in the other rounds: how often trouble comes, and how long it lasts. troubleEvery 0 = never
    sendSeconds: 5, sendLasts: 5, sendRest: 3, // whoever has all eight sends trouble to the others: how soon they can send the next one, how long it lasts, and how long somebody is left alone after it
    // Easy, medium and hard. What a level doesn't mention is as above. How well the changes hide is in differ-rules.js.
    levels: {
      easy: { name: 'Loud and clear', note: 'Bigger changes, plenty of time', seconds: 210, rushSeconds: 105, helpSeconds: 25, waitSeconds: 1, troubleEvery: 60 },
      medium: { name: 'Faint', note: 'Some stand out, some hide' },
      hard: { name: 'Whisper', note: 'Tiny changes, less time, no hints', seconds: 120, rushSeconds: 60, helpSeconds: 0, waitSeconds: 3, troubleEvery: 25 }
    },
    trouble: {          // what can happen to everybody while they look, and what their phone says
      parrots: 'Parrots! Shoo them away', fog: 'Fog! Wipe the glass', disco: 'Disco time!', loose: 'They’re getting away!', camera: 'Who’s holding the camera?'
    },
    // Every round but the first has one of these.
    twists: {
      mirror: ['Mirror, mirror', 'The second picture is the wrong way round.'],
      upside: ['Upside down', 'The second picture stands on its head.'],
      rush: ['Quick look', 'Half the time. Go!'],
      double: ['Double points', 'Every difference is worth twice as much.'],
      blink: ['Blink', 'You only see one picture at a time. What changes when it blinks?'],
      shift: ['Shapeshifter', 'The two pictures start out the same. Then things change, one by one, while you look.'],
      pieces: ['In pieces', 'The second picture is cut up and mixed up. Every find puts a piece back.'],
      search: ['Searchlight', 'It’s dark. One light sweeps over both pictures.'],
      tumble: ['Somersault', 'The second picture won’t lie still. It keeps flipping over.'],
      fade: ['Fading echo', 'The second picture fades away. Every find brings it back.'],
      payback: ['Payback', 'Every difference you find sends trouble to everybody else.']
    }
  },
  // Seek: everybody gets the same clue and the same crowded scene, and drags it around to find what's asked for.
  seek: {
    line: 'Everybody gets the same clue. Drag the picture around and be the first to find it.',
    rounds: 3,          // three of the thirty places
    clues: 5,           // things to find in a round
    firstSeconds: 5, leadSeconds: 2.5, // to read the clue before the clock starts. The first one also shows the scene
    seconds: 75,        // to find it
    hintSeconds: 30,    // after this long, whoever is still looking hears where to look
    peekSeconds: 2.5,   // how long you see it in the One look round
    moreSeconds: 15,    // what the others still get once somebody has it
    lastSeconds: 7,     // and what the last ones still get once most people have it
    showSeconds: 5,     // how long the answer stays up
    wrong: 1.5,         // seconds a wrong tap costs
    best: 120, least: 20, half: 12, // for a find: every second counts, and it's halfway down after this many
    ahead: 30,          // extra for whoever finds something first
    first: 100,         // extra for the best of the round
    bluff: 100,         // extra for the first to call the bluff in No-show
    callSeconds: 5, wrongCall: 100,      // what a wrong call costs there
    troubleSeconds: 8, troubleAt: 3, // how long trouble lasts, and how many seconds into a clue it hits everybody at once. 0 = never
    troubleAfter: 18,   // the same for somebody who plays alone
    levels: {           // the names and lines on the How hard? screen, and what's different from the numbers above. hintSeconds 0 = no hints. ask = which of the things in the picture: the ones that show the most, any, or the ones that show the least
      easy: { name: 'In plain sight', note: 'Easier to spot, hints and extra time', seconds: 110, hintSeconds: 12, moreSeconds: 25, lastSeconds: 12, wrong: 1, troubleAfter: 0, ask: 'most' },
      medium: { name: 'Lost in the crowd', note: 'Well hidden, with a hint if stuck' },
      hard: { name: 'Without a trace', note: 'Barely showing, no hints, less time', seconds: 45, hintSeconds: 0, moreSeconds: 10, lastSeconds: 5, wrong: 3, troubleAfter: 9, ask: 'least' }
    },
    trouble: {          // what can happen to everybody while they search, and what their phone says
      splat: 'Cream pies! Tap them away', parade: 'Make way for the penguins!', storm: 'Balloons! Pop them', turn: 'Whoa, upside down!', quake: 'Earthquake!', grey: 'Who took the color?'
    },
    twists: {           // one in every round but the first
      rush: ['Rush hour', 'Nobody stands still. Not even what you’re looking for.'],
      copy: ['Copycats', 'Dozens of lookalikes just walked in. Only one is right.'],
      grey: ['Out of color', 'The color drains away. It comes back only in flashes.'],
      storm: ['Balloon storm', 'Balloons all over the picture. Pop them to see.'],
      dark: ['Lights out', 'It’s pitch dark. Your finger is the flashlight.'],
      run: ['Runaway', 'Get close and it runs off to a new hiding place. Only once.'],
      gone: ['No-show', 'One of the five isn’t there at all. Call the bluff, but a wrong call costs 100.'],
      peek: ['One look', 'You see what to find, but only for a moment.'],
      flip: ['Upside down', 'The whole picture stands on its head.']
    }
  },
  // Movers: two crews each empty a house into a truck. Tiles are the squares of the floor. Seconds everywhere, unless it says otherwise.
  movers: {
    line: 'Two houses, two trucks. Get everything out before they do.',
    rounds: 5, wins: 3, // first to three rounds takes it
    leadSeconds: 6,     // before it starts, when nobody has to read anything
    briefSeconds: 45,   // to read what's odd about the house, at the most. It starts as soon as everybody has tapped I’m ready
    seconds: 180,       // at the most. The round is over as soon as one house is empty
    fewest: 3, side: 10, // movers in a house, at the least and at the most. The computer fills the empty places
    levels: {           // the names and lines on the How hard? screen, and what changes. Which houses a level has is in LEVELS (_source/gameshow/movers-rules.js)
      easy: { name: 'One box at a time', note: 'Fewer things, and nothing takes more than two', crew: .36, heaviest: 2, drag: .75, things: [10, 3.4], tired: 1.6, ghost: 1.1, traffic: 9, toss: .2, dim: .5, coach: 99, surprises: 1, bark: 5 },
      medium: { name: 'Full truck', note: 'Pianos take three' },
      hard: { name: 'Everything must go', note: 'More of it, and the other crew doesn’t rest', crew: .9, drag: .3, things: [14, 5], surprises: 3, bark: 8, ghost: 1.9, traffic: 4, ponder: .3, toss: .8, dim: .92, coach: 1 }
    },
    speed: 7, robot: 4.4,       // tiles a second: you, and the computer's movers (times crew)
    crew: .65, ponder: .5,      // how fast the computer's movers work, and how long they think
    toss: .5,                   // how often they throw
    things: [14, 4.4],          // how much is in a house: this many, and this many more for every mover
    floor: [12, 19],            // how much stands around at once, in a small house and in a big one. The rest comes down from upstairs
    big: .34, huge: .1,         // how much of it takes two, and how much takes three
    heaviest: 3,
    drag: .4,                   // one hand short: this much of the usual speed
    coach: 3,                   // the computer's movers leave you the thing you're heading for until your truck has this many in it, and after that when you do nothing for four seconds. Nobody is told what to get
    tired: .9,                  // how long an animal rests after running away
    ghost: 1.5, traffic: 6, dim: .84, // how fast the ghosts are, seconds between two jeepneys, how dark a brownout is
    surprises: 2,               // how many surprises (rain, a tita, videoke, merienda, a late delivery) hit both houses in a round, from the second round on
    bark: 6.5,                  // how many seconds Bantay stays awake
    win: 300,                   // for everybody on the team that takes the round
    each: 16, most: 400         // for everything you carried into the truck: once for a small thing, twice or three times for a big one. The most from it in one round
  },
  // Simmer: two kitchens race through the same orders. Seconds everywhere, unless it says otherwise.
  heist: {
    line: 'Thieves carry treasure out of a dark house. Guards hunt them with flashlights. Then you swap.',
    rounds: 3, wins: 2, // first to two mansions takes it. In every mansion both teams steal once and guard once
    leadSeconds: 6,     // before it starts, when nobody has to read anything
    briefSeconds: 35,   // to read what you are, at the most. It starts as soon as everybody has tapped I’m ready
    seconds: 100,       // how long each team gets to steal
    swapSeconds: 4,     // the score at half time. With a big screen the best getaway comes on top of that
    fewest: 3,          // players a side, at the least. The computer fills up both teams until they're even. Up to ten a side all play at once
    levels: {           // the names and lines on the How hard? screen. How long you sit in the cell, how sharp the computer is and how often lightning strikes: LEVELS (_source/gameshow/heist-rules.js)
      easy: { name: 'Sleepy guards', note: 'Short waits in the cell, and slow computer players' },
      medium: { name: 'Night watch', note: 'Sharper guards, and more tricks in the house' },
      hard: { name: 'Top security', note: 'Long waits in the cell, and guards who never look away' }
    },
    steal: .1,          // points for every peso you carried out yourself
    catch: 25, free: 20, save: 10, // for every thief you caught, every teammate you let out, and every dropped treasure you sent back
    most: 400,          // the most anybody gets for all of that in one mansion
    win: 300,           // for everybody on the team that stole more
    turnSeconds: 45,    // how long a turn is with Quick swaps, when each team gets two
    twists: {           // every mansion after the first has one of these on top of its own trick
      cut: ['Power cut', 'Every now and then all the lights go out. The guards’ too.'],
      double: ['Double loot', 'Everything you steal is worth twice as much.'],
      turns: ['Quick swaps', 'You swap every 45 seconds. Steal, guard, steal, guard.'],
      rush: ['Rush hour', 'Everybody runs a third faster.'],
      lock: ['Broken lock', 'Every 20 seconds the cell springs open and everybody’s out.'],
      legs: ['Runaway treasure', 'The treasure has grown legs. Catch it first.']
    }
  },
  simmer: {
    line: 'Two kitchens, the same orders. Chop, cook and serve faster than they do.',
    rounds: 5, wins: 3, // first to three rounds takes it
    leadSeconds: 6,     // before it starts, when nobody has to read anything
    briefSeconds: 45,   // to read the recipes before a round, at the most. It starts as soon as every cook has tapped I’m ready
    seconds: 180,
    fewest: 2, cooks: 5, // cooks in a kitchen, at the least and at the most. The computer fills the empty places. With more than ten in the room, the others watch and cook the next round
    levels: {           // the names and lines on the How hard? screen, how good the computer's cooks are, and how patient the customers. Which dishes and kitchens a level has is in LEVELS (_source/gameshow/simmer-rules.js)
      easy: { name: 'Low heat', note: 'Short recipes, and nobody leaves', cook: .5, ponder: 1.2, patience: 150, burnSeconds: 30, chopSeconds: 1.2, potSeconds: 6, panSeconds: 5, orderEvery: 22, calm: 1, dishes: false, trouble: false, dim: .3, coach: 99 },
      medium: { name: 'Rolling boil', note: 'Longer recipes, plates to wash, and nobody leaves', patience: 100, burnSeconds: 14 },
      hard: { name: 'Grease fire', note: 'Every recipe, food burns fast, and customers walk out', cook: .9, ponder: .4, robot: 5.2, patience: 60, burnSeconds: 9, coach: 1, rail: 4, leave: true }
    },
    cook: .65, ponder: .8,               // how fast the computer's cooks work, and how long they think
    speed: 7, robot: 4.4,                // tiles a second: you, and the computer's cooks (times cook)
    coach: 3,                            // an arrow shows everybody the next step until their kitchen has served this many in the round, and after that whoever does nothing for five seconds
    chopSeconds: 1.7, washSeconds: 1.8, potSeconds: 9, panSeconds: 6,
    burnSeconds: 11, spreadSeconds: 7,   // from done to on fire, and from one counter to the next
    patience: 62, orderEvery: 17,
    leave: false,                        // true = a customer who has waited too long walks out. false = they get angry and wait, and only the tip is gone. No order ever costs money
    calm: 0, rail: 4,                    // this many orders fewer at once, and the most at once in a full kitchen
    dim: .8,                             // how dark the Night Market gets
    dishes: true, plateBack: 5,          // plates come back dirty after this long (never with ensalada)
    trouble: true, streak: 4, troubleSeconds: 9, // this many orders in a row send trouble to the other kitchen
    win: 300, each: 4, most: 400         // points: for everybody in the winning kitchen, for every bit of work, and the most that work can pay
  },
  // Tide: two teams on one floor. Every phone is a joystick, and the battle is on the big screen. Distances are in steps: the floor is 160 by 80.
  tide: {
    line: 'Two teams, one floor. Paint it your color, and splat anyone who’s in your way.',
    rounds: 5, wins: 3, // first to three rounds takes it
    leadSeconds: 7,     // to pick a weapon and find yourself before it starts. The first round has three more
    seconds: 90,
    hideSeconds: 15,    // the score is hidden for the last stretch
    holdSeconds: 40,    // how long the ring has to be yours to take the round early
    fewest: 3,          // players a side. The computer fills the empty places
    botSpeed: .92, botBrave: .75,        // how fast the computer's players run, and how often they go for somebody
    levels: {           // the names and lines on the How hard? screen, and how good the computer's players are
      easy: { name: 'Low tide', note: 'A slow computer that rarely shoots', speed: .66, brave: .3, slow: 1.7 },
      medium: { name: 'High tide', note: 'The computer keeps up with you' },
      hard: { name: 'Riptide', note: 'A fast computer that hunts you', speed: 1, brave: .97, slow: .6 }
    },
    grip: 26, stop: 42, iceGrip: 2.4,    // how sharply players turn and how dead they stop. Higher is less slippery
    speed: 21, fast: 1.3, slow: .5,      // on bare floor. Faster on your own color, slower on theirs
    shotEvery: .14, shotSpeed: 72, range: 24, shotInk: 4.5, shotHurt: 21, aimHelp: .42, // five hits splat somebody
    refill: 11, refillHome: 34,          // ink per second, and on your own color
    splatSize: 4.5, backSeconds: 3, safeSeconds: 3, // how wide somebody bursts, how long they're out, and how long nobody can touch them when they're back
    // The weapons. Whatever one of these doesn't say is as above, so the brush is the plain one.
    // trail = how wide you paint as you run, run = how fast, fan = drops per shot, spread = how far they fan out, boom = how wide it lands,
    // near = what it does to somebody right beside, line = how often a shot drips on its way, load = how fast the wave fills up.
    kits: [
      { name: 'Brush', note: 'Good at everything' },
      { name: 'Roller', note: 'Paints wide, only reaches close up', trail: 1.95, run: .97, shotEvery: .55, range: 13, shotSpeed: 58, shotInk: 10, shotHurt: 21, fan: 5, spread: 1.1, load: .75 },
      { name: 'Bucket', note: 'One big slosh, then a pause', run: .97, shotEvery: .64, range: 22, shotSpeed: 52, shotInk: 13, shotHurt: 43, boom: 5, near: 25, aimHelp: .5 },
      { name: 'Jet', note: 'Hits from far away in a straight line', run: .97, shotEvery: .5, range: 46, shotSpeed: 125, shotInk: 12, shotHurt: 34, line: 1.5, loose: .02, aimHelp: .24 }
    ],
    waveCharge: .05, waveSpeed: 62, waveFar: 40, waveWide: 7,
    dropAt: [62, 30], bigSeconds: 8,     // when a giant brush lands, by seconds left, and how long it lasts
    mostClosedIn: .12,  // the biggest patch that can be closed in, as a part of the floor
    win: 300, paint: 3, splat: 25,       // points: for everybody on the winning team, for every percent of the floor, for every splat
    twists: {
      giant: ['Giant brushes', 'Everybody paints twice as wide.'],
      ice: ['On ice', 'The floor is frozen. Stopping is the hard part.'],
      dark: ['Lights out', 'You only see what’s near a player.'],
      surge: ['Big surf', 'Waves fill up three times as fast.'],
      glass: ['One hit', 'A single hit splats you.']
    }
  },
  shove: {
    line: 'Two teams, five quick rounds. The card says what scores. Be the first to do it, and shove the others so they can’t.',
    rounds: 5, wins: 3, // first to three rounds takes it
    leadSeconds: 6,     // to read what this place does and find yourself. The first round has three more
    calmSeconds: 9, coreSeconds: 46, lastSeconds: 60, // when the first piece falls, when only the middle is left, and when that goes too. So a round is never longer than about a minute
    warnSeconds: 2.6,   // how long a piece shakes before it falls
    fewest: 3,          // players a side. The computer fills the empty places
    idleSeconds: 6,     // nobody touches a phone for this long: the computer plays for them, until they touch it
    levels: {           // the names and lines on the How hard? screen. hang = seconds you can hold on to the edge, brave = how often the computer goes for somebody, guard = you don't slide off by yourself either, drive = how much harder the computer tries when the other side has more real people
      easy: { name: 'Nudge', note: 'A sleepy computer, and lots of time to climb back', hang: 5, brave: .18, speed: .62, slow: 1.8, guard: 1, power: .82, drive: .5 },
      medium: { name: 'Shove', note: 'The computer keeps up with you', hang: 3.4, brave: .38, speed: .86, slow: 1, power: 1, drive: .7 },
      hard: { name: 'Slam', note: 'A quick computer, and no time to hang around', hang: 2.7, brave: .5, speed: 1, slow: .6, power: 1.12, drive: .5 }
    },
    speed: 25, grip: 17, stop: 26,       // how fast you walk, how sharply you turn and how dead you stop
    charge: .7,                          // seconds of holding the button for the biggest shove
    final: { calmSeconds: 7, coreSeconds: 62, lastSeconds: 1e4 }, // the last round: when the first piece falls, and when only the middle is left
    tug: .15,                            // how far one tap pulls you up when you hang on the edge (1 = all the way). Smaller = more time to shove somebody off
    rest: .6,                            // after a shove nobody can hit you again for this long
    dash: 78, dashMore: 20,              // how fast you're at somebody who's in reach
    step: 24, stepTime: .1,              // with nobody in reach you only take a small step
    beat: .09, daze: .4,                 // the moment everything stops when it lands, and how long they can't do anything back
    hit: 56, hitMore: 26, wear: 3.1,     // how hard it lands, and how soon the slide wears off
    brace: .32,                          // every teammate who stands still next to you takes this much off a shove, up to three of them
    duo: { within: .3, rest: 3, force: 1.35, daze: 1 }, // two teammates who shove the same one within this many seconds: rest = with 20 people at least this many seconds between two of the same team (with fewer less), how much harder than the biggest shove, and how long they're dizzy
    aimHelp: .95, reach: 14, reachMore: 3, // a thumb isn't precise, so a shove bends toward somebody who's nearly in line. reach = how far away they can be, reachMore = and what holding adds
    miss: .06, missMore: .1,             // seconds you're off balance after shoving nobody
    throwEvery: 1.5, throwTime: .75, throwHit: 32, throwWide: 4.6, // slippers from the saucers
    // How each round is won, a different way every time (shove-goals.js). first = what takes the round, seconds = after that whoever is ahead has it, extra = and if it's a tie, this much more. back = seconds on the saucer before you're back in
    goals: {
      ball: { first: 4, seconds: 70, extra: 20, back: 3, kick: 24, kickMore: 26, push: .45, drag: 1.2 }, // push = how fast it goes when you walk into it, compared with you, kick = how fast the ball goes from a tap, kickMore = and what holding adds, drag = how soon it slows down
      bomb: { first: 3, seconds: 80, extra: 20, back: 3, fuse: [9, 14] }, // fuse = seconds until it goes off, somewhere in between
      crown: { first: 15, seconds: 75, extra: 15, back: 3 },
      giant: { back: 4 },
      pack: { first: 8, seconds: 75, extra: 15, back: 3, slow: .84, toss: 19 }, // slow = how fast you are with a present in your arms, toss = how far you throw one
      // videoke: first = seconds on the mic, song = after how many of them it goes back to the middle, slow = how fast the singer is on the stage, carry = and on the way there, charge = seconds until the next high note, again = until somebody who lost the mic can pick it up
      videoke: { first: 18, song: 6, seconds: 85, extra: 15, back: 3, slow: .5, carry: .84, charge: 3.5, again: 1 },
      lechon: { first: 2, seconds: 80, extra: 15, back: 3, slow: .78, toss: 17 }, // slow = how fast you are with it when you're alone
      halo: { first: 5, seconds: 90, extra: 15, back: 3, slow: .86, toss: 18 },
      feed: { first: 6, seconds: 80, extra: 15, back: 3, slow: .88, toss: 17 },
      potluck: { first: 4, seconds: 85, extra: 15, back: 3, slow: .8, toss: 16 },
      candles: { first: 8, seconds: 75, extra: 15, back: 3, blow: .8, dark: 7 }, // seconds it takes to blow one out, and until it lights itself again
      lola: { first: 2, seconds: 85, extra: 15, back: 3, walk: 5.4, fast: 7.6 }, // how fast she walks with one of you, and with two
      chairs: { first: 12, seconds: 75, extra: 15, back: 2 },
      tower: { first: 7, seconds: 85, extra: 15, back: 3, slow: .8, toss: 15 },
      photo: { first: 12, seconds: 75, extra: 15, back: 2.5, pose: 4.6 }, // pose = seconds until the flash
      captain: { first: 14, seconds: 80, extra: 15, back: 3 },
      jaws: { first: 6, seconds: 85, extra: 15, back: 3, kick: 25, kickMore: 20, swim: .9 }, // swim = how fast the shark goes round
      brawl: { first: 8, seconds: 75, extra: 15, back: 3 }
    },
    giantWeight: .42,                    // how far a giant flies, compared with everybody else
    win: 300, ko: 60, block: 15, save: 40, stand: 100, // block = knocking somebody off when that isn't what the round is about
                                             // points: for everybody on the winning team, for knocking somebody off, for pulling somebody up, for still standing at the end
    did: { ball: 100, bomb: 80, crown: 10, giant: 150, pack: 60, videoke: 10, lechon: 100, halo: 60, jaws: 100, captain: 60, feed: 60, potluck: 80, candles: 30, lola: 10, chairs: 40, tower: 60, photo: 40 } // and for a goal, for somebody the bomb got after you passed it on, for every second with the crown, for knocking the giant off, for packing a present, for every second on the mic
  },
  // The rules and the rounds are in _source/charm/rules.js.
  charm: { line: 'One grumpy dragon, and nobody wants it. Shove it over to the other side.' },
  // The rounds themselves are in _source/poise/rules.js.
  poise: { line: 'Your patient ate the silverware. Yell what has to come out.' },
  // The dives themselves are in _source/fathom/rules.js.
  fathom: {
    line: 'Three divers, one breath. Free the animals, and get back up in time.',
    levels: {           // the names and lines on the How hard? screen, and what changes (LEVEL in _source/fathom/rules.js). bots = how good the seals are, even = how much better they get when their team is behind, air = seconds in one breath, gap = how long between two creatures, cost = how much air one takes, sure = how many seconds early the air diver hears it's time to swim up, pairs = 1: a big net needs a hit from both harpoons, in a crew that has two
      easy: { name: 'Shallows', note: 'More air, fewer creatures, slow seals', bots: .35, even: .25, air: 31, gap: 1.5, cost: .7, sure: 3.5, pairs: 0 },
      medium: { name: 'Open water', note: 'The seals keep up with you', bots: .5, even: .35 },
      hard: { name: 'Deep sea', note: 'Less air, more creatures, quick seals', bots: .75, even: .2, air: 23, gap: .75, cost: 1.25, sure: 1.8 }
    }
  },
  // The flight itself is in _source/gust/rules.js, and its skies are in skies.js.
  gust: {
    line: 'Two crews, two giant paper planes. Get yours home before the storm does.',
    levels: {           // the names and lines on the How hard? screen, how good the computer's players are, how wide the gaps between the rocks (1 = the whole height of the screen), how many walls with two holes, how far it is from rock to rock, how many storm clouds, and how many big ones that swallow a plane until the whole crew taps at once
      easy: { name: 'Golden hour', note: 'Wide gaps, and a slow computer', bots: .35, gap: .52, walls: 2, step: 1.75, clouds: .8, banks: 2 },
      medium: { name: 'Nightfall', note: 'The computer keeps up with you', bots: .6, gap: .47, walls: 3, step: 1.6, clouds: 1, banks: 2 },
      hard: { name: 'Midnight', note: 'Tight gaps, more walls, more clouds', bots: .85, gap: .4, walls: 4, step: 1.5, clouds: 1.5, banks: 3 }
    }
  },
  // Capture the flag for two teams, one in the sun and one in the moonlight.
  snatch: {
    line: 'Two teams, two flags. Take theirs, and get it home before they catch you.',
    rounds: 5, wins: 3, // first to three rounds takes it
    leadSeconds: 6,     // to find yourself before it starts. The first round has three more
    seconds: 150, extraSeconds: 40, // and if it's a tie then, this much more for one last flag
    first: 5,           // flags that take the round
    fewest: 4,          // players a side. The computer fills the empty places
    botSpeed: .9, botBrave: .65,         // how fast the computer's players run, and how often they go for somebody
    levels: {           // the names and lines on the How hard? screen, and how good the computer's players are
      easy: { name: 'Recess', note: 'A slow computer that hardly ever tags', speed: .74, brave: .22, slow: 2 },
      medium: { name: 'Field day', note: 'The computer keeps up with you' },
      hard: { name: 'Finals', note: 'A fast computer that plays as a team', speed: 1, brave: .95, slow: .6 }
    },
    speed: 29, carry: 1.04, raid: 1.06,  // steps a second (the field is 160 by 80), how much of that with a flag, and on the other team's half
    grip: 26, stop: 46, iceGrip: 2.6,    // how sharply players turn and how dead they stop. Higher is less slippery
    dashSpeed: 72, dashSeconds: .2, dashEvery: 3, aimHelp: .6, // a dash is what tags. aimHelp = how far off you can point and still go for somebody
    restSeconds: .7, missSeconds: .45,   // slower for a moment after a tag, or a dash that hit nobody
    graceSeconds: 1.3,                   // whoever just took the flag can't be tagged for this long
    throwFar: 38, throwSpeed: 62,
    returnSeconds: 2.5, looseSeconds: 8, // how long you have to stay with your own flag to send it home, and when it goes by itself
    backSeconds: 3, stunSeconds: .9, heldSeconds: 7,
    circleAt: 40,       // in a round about one flag: how far the circles are from the middle
    win: 300, flag: 60, grab: 10, tag: 10, save: 20, most: 200, // points: for everybody on the winning team, and for what you did yourself, up to most
    twists: {
      line: ['Long days', 'The line between day and night moves. Watch your feet.'],
      freeze: ['Freeze tag', 'Tagged? You freeze. A teammate’s touch gets you out.'],
      jail: ['Jailbreak', 'Tagged? Off to the cage. A teammate can touch it to free everybody.'],
      turbo: ['Quick feet', 'Your dash is back in no time.'],
      many: ['Flag day', 'Every base has three flags.']
    }
  }
};
