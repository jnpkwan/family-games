// Settings for the game shows: timings and points. They apply to every party.
// The puzzles, questions, answers and team names are edited on edit.html, not here.
window.SHOW = {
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
