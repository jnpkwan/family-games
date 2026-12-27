// How each of Tide's places looks (tide-rules.js says which map has which). Only colors: tide-gl.js draws every place with the same shapes.
// sea = what the deck lies in: 0 water, 1 lava, 2 clouds. around = what stands around the deck.
const L = {
  day: { sea: 0, sky: ['#DBF2FF', '#4D8CF2'], tile: ['#F4ECDD', '#ECE2D1'], line: '#FFFFFF', water: ['#0854A3', '#0985C4', '#1FB3D6'], foam: '#F2FCFF', wall: ['#E8ECFA', '#5766A8'], rim: '#FFFBF2', under: ['#1A2B6B', '#243B85'], around: 'buoys' },
  lagoon: { sea: 0, sky: ['#E2FFF6', '#36B6E8'], tile: ['#FBF1D0', '#F3E5BB'], line: '#FFFFFF', water: ['#0A7F95', '#10B0B4', '#5CE6CF'], foam: '#FFFFFF', wall: ['#F7F2E6', '#8A7A58'], rim: '#C98F55', under: ['#7A4E2B', '#8C5C34'], around: 'bushes', green: ['#2FA45A', '#57C46B'] },
  sunset: { sea: 0, sky: ['#FFD9A8', '#B05CC8'], tile: ['#F6D9C0', '#EECBB1'], line: '#FFF3E2', water: ['#3E2470', '#7A3C94', '#F08A6E'], foam: '#FFE3C4', wall: ['#FFE9D2', '#A2607C'], rim: '#8C4B4B', under: ['#4E2A50', '#5E335C'], around: 'lamps', glow: '#FFC65A' },
  night: { sea: 0, sky: ['#8E9BFF', '#141A52'], tile: ['#4A4F86', '#424779'], line: '#8088C8', water: ['#070B2E', '#0E1650', '#2A3AA0'], foam: '#7C8CF0', wall: ['#F6C65B', '#7E3F86'], rim: '#6C5BB0', under: ['#17194A', '#1F2260'], around: 'lamps', glow: '#FFD873' },
  volcano: { sea: 1, sky: ['#FFC9A0', '#5A2A3C'], tile: ['#6E6572', '#645B69'], line: '#A79CAB', water: ['#2A0F16', '#FF9A1F', '#FFE26A'], foam: '#FFF0A8', wall: ['#A89AA6', '#3E3344'], rim: '#4A3D4C', under: ['#241B28', '#2E2331'], around: 'rocks', green: ['#3A2F3C', '#51424F'] },
  clouds: { sea: 2, sky: ['#FFFFFF', '#6FB4FF'], tile: ['#E6F0FF', '#D9E6FC'], line: '#FFFFFF', water: ['#5FA8F5', '#BFE0FF', '#FFFFFF'], foam: '#FFFFFF', wall: ['#FFFFFF', '#8FA6E0'], rim: '#FFD36E', under: ['#C9932E', '#D9A43C'], around: 'puffs', green: ['#E9F3FF', '#FFFFFF'] },
  reef: { sea: 0, sky: ['#E6FBFF', '#3FA0E0'], tile: ['#F2DDB0', '#EAD3A0'], line: '#FFF6DC', water: ['#075E8F', '#0E93B8', '#48D2D0'], foam: '#FFFFFF', wall: ['#FFB9A8', '#A8485E'], rim: '#D9BC84', under: ['#8A6D45', '#977A50'], around: 'rocks', green: ['#E0708A', '#F59BA8'] },
  jungle: { sea: 0, sky: ['#E8FFD8', '#5E9E6A'], tile: ['#CFD3B4', '#C2C7A5'], line: '#EEF2D8', water: ['#12402F', '#1F6645', '#4C9A5C'], foam: '#CFEBB8', wall: ['#B9C68E', '#55694A'], rim: '#7F8C62', under: ['#33452F', '#3D5138'], around: 'bushes', green: ['#1E6B3C', '#358F4C'] },
  candy: { sea: 0, sky: ['#FFF0FA', '#F08CC8'], tile: ['#FFF3F8', '#FFE4F0'], line: '#FF9CC8', water: ['#C04A98', '#F07ABC', '#FFB8DC'], foam: '#FFFFFF', wall: ['#8FE8D0', '#2E9C8E'], rim: '#FFFFFF', under: ['#D85A9C', '#F7F0F4'], around: 'candy' },
  storm: { sea: 0, sky: ['#C4D0DC', '#465566'], tile: ['#A5AFB8', '#9AA4AE'], line: '#E3E9EE', water: ['#13242F', '#234250', '#4A7482'], foam: '#DCEBF0', wall: ['#F2A541', '#8A4A22'], rim: '#D94F3D', under: ['#2A333C', '#343E48'], around: 'buoys' }
};
export const lookOf = (n) => L[n] || L.day;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// In the order the shaders know them: sky low and high, two slabs, the lines, the sea far, near and at the edge, foam, a wall's top and side, the rim, two colors underneath.
export const paletteOf = (l) => new Float32Array([...l.sky, ...l.tile, l.line, ...l.water, l.foam, ...l.wall, l.rim, ...l.under].flatMap(rgb));
