// Settings for the game shows: timings and points. They apply to every party.
// The puzzles, questions, answers and team names are edited on edit.html, not here.
window.SHOW = {
  // The warm-up in the lobby. Two people who find each other both pick one side. Three of these per meeting.
  spark: {
    questions: [
      ['Beach', 'Mountains'], ['Adobo', 'Sinigang'], ['Early bird', 'Night owl'], ['Window seat', 'Aisle seat'], ['Call', 'Text'],
      ['Sweet', 'Salty'], ['Cook', 'Wash the dishes'], ['Coffee', 'Tea'], ['Dogs', 'Cats'], ['Sing', 'Dance'],
      ['Plan everything', 'Wing it'], ['Lechon skin', 'Lechon meat'], ['Movie at home', 'Movie at the cinema'], ['Too hot', 'Too cold'], ['Halo-halo', 'Leche flan'],
      ['Be the driver', 'Be the DJ'], ['Save it', 'Spend it'], ['Big party', 'Small dinner'], ['Rice', 'Noodles'], ['The past', 'The future'],
      ['Fly', 'Be invisible'], ['First to arrive', 'Last to leave'], ['City', 'Province'], ['Book', 'Podcast'], ['Tell the joke', 'Laugh the loudest'],
      ['Karaoke ballad', 'Karaoke rap'], ['Pack light', 'Pack everything'], ['Japan', 'Italy'], ['Haggle', 'Just pay'], ['Breakfast', 'Midnight snack'],
      ['Shoes', 'Bags'], ['Rainy day', 'Sunny day'], ['Puzzle', 'Sport'], ['Mango', 'Durian'], ['Take the photo', 'Be in the photo'],
      ['Ask for directions', 'Get lost'], ['Comedy', 'Horror'], ['Shower', 'Bath'], ['Pandesal', 'Croissant'], ['Win the argument', 'Keep the peace']
    ]
  },
  wheel: {
    line: 'Spin, pick a letter, get paid. Know the answer? Anyone can solve it, any time.',
    freeLetters: 3,     // letters already showing when a puzzle starts
    spinSeconds: 15,    // then the wheel spins by itself
    letterSeconds: 20,  // then the turn passes
    spinsPerTurn: 3,    // so nobody hogs the wheel
    vowelCost: 250,     // a vowel is bought with points from this puzzle, and pays nothing. Free once only vowels are left
    solvePerLetter: 100, solveLeast: 300, // solving pays for every letter still hidden
    lockTurns: 2        // turns to sit out after a wrong solve
  },
  feud: {
    line: 'Two teams. One question. Find the top answers.',
    points: [500, 400, 300, 200, 150, 100], // top answer first. This also sets the most answers on a board
    foundIt: 100,       // extra for the person who found an answer
    faceSeconds: 20, answerSeconds: 25, stealSeconds: 30
  }
};
