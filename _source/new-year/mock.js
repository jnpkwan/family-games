// The made-up family of the victory page preview (?demo&end): ten players in every generation, each with a drawn selfie. Nothing of it is ever saved.
const FAMILY = {
  3: 'Tita Baby,Tito Boy,Tita Marissa,Tito Rey,Tita Cora,Tito Ben,Tita Luz,Tito Nonoy,Tita Linda,Tito Art',
  4: 'Kuya Jun,Ate Trina,Migs,Carlo,Bianca,Paolo,Kat,Enzo,Mika,Rafa',
  5: 'Bea,Sofia,Lucas,Mia,Noah,Ella,Gab,Zoe,Kian,Ava'
};
// [Tempo, Shade, Coke Hunt], in the order of the names. The three best come from three generations, and somebody else is best at each game.
const SCORES = {
  3: [[860, 850, 880], [930, 540, 610], [690, 700, 650], [720, 480, 700], [610, 560, 720], [780, 600, 580], [540, 620, 640], [650, 510, 690], [700, 640, 560], [590, 470, 730]],
  4: [[890, 880, 900], [850, 760, 790], [720, 790, 740], [810, 700, 760], [690, 820, 720], [760, 740, 810], [830, 690, 700], [640, 780, 830], [700, 650, 960], [740, 720, 690]],
  5: [[840, 870, 850], [480, 940, 760], [560, 830, 740], [620, 790, 700], [510, 850, 690], [670, 760, 720], [590, 800, 650], [530, 770, 780], [600, 720, 710], [570, 810, 660]]
};
const SKIN = ['#F0C8A0', '#D9A47A', '#B97F58', '#E5B58C'], HAIR = ['#1F1A1A', '#33231C', '#4A2F22'], GRAY = ['#B9BCC0', '#8E9297', '#D9DADB'], WALLS = ['#8FB7C9', '#E3A79E', '#B9CDA8', '#E8C98A', '#A9A6CE', '#D7B79C'], SHIRTS = ['#C8483E', '#2F5D73', '#F1E6D2', '#3F6B52', '#D9A03A', '#6C4A6E'];
function selfie(i, g) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 200; const n = i * 7 + g * 3, pick = (L, k) => L[(n + k) % L.length], lady = g === 3 ? i % 2 === 0 : g === 4 ? [1, 4, 6, 8].includes(i) : [0, 1, 3, 5, 7, 9].includes(i), kid = g === 5, hair = g === 3 ? GRAY[i % 3] : HAIR[(i + g) % 3];
  const oval = (a, b, w, h, f, from = 0, to = 6.3) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, w, h, 0, from, to); x.fill(); }, line = (w, f, go) => { x.lineWidth = w; x.strokeStyle = f; x.lineCap = 'round'; x.beginPath(); go(); x.stroke(); };
  x.fillStyle = WALLS[(i * 5 + g) % 6]; x.fillRect(0, 0, 200, 200); x.translate(100, kid ? 112 : 106); x.rotate(((i * 37) % 13 - 6) / 60); x.scale(1.12, 1.12); const skin = SKIN[(i * 3 + g) % 4], w = kid ? 43 : 40, h = kid ? 44 : 48;
  if (lady) oval(0, 8, w + 15, h + 20, hair); oval(0, 104, 74, 50, SHIRTS[(i + g * 2) % 6]); x.fillStyle = skin; x.fillRect(-13, 34, 26, 30); oval(0, 60, 17, 10, skin); oval(-w, 2, 7, 10, skin); oval(w, 2, 7, 10, skin); oval(0, 0, w, h, skin);
  if (lady) { x.save(); x.beginPath(); x.ellipse(0, 0, w + 2, h + 2, 0, 0, 6.3); x.clip(); oval(i % 4 < 2 ? -26 : 26, -40, 48, 30, hair); oval(i % 4 < 2 ? 34 : -34, -38, 26, 26, hair); x.restore(); } else if (g === 3 && i % 4 === 3) { oval(-w + 2, -10, 7, 18, hair); oval(w - 2, -10, 7, 18, hair); } else { oval(0, -16, w + 4, h - 10, hair, 3.14, 6.29); oval(0, -14, w - 6, 9, hair); }
  [-15, 15].forEach((e) => { oval(e, 0, 4.4, 5.4, '#221A1A'); oval(e + 1.6, -2, 1.5, 1.7, '#FFFFFF'); line(3, hair, () => { x.moveTo(e - 7, -13); x.quadraticCurveTo(e, -17, e + 7, -13); }); oval(e * 1.7, 14, 7, 4.5, 'rgba(214,92,80,.28)'); });
  if (i % 3 === 0) { x.fillStyle = '#7C2A26'; x.beginPath(); x.moveTo(-15, 17); x.quadraticCurveTo(0, 42, 15, 17); x.closePath(); x.fill(); x.fillStyle = '#FFFFFF'; x.fillRect(-11, 17, 22, 5); } else line(3.6, '#7C2A26', () => { x.moveTo(-13, 19); x.quadraticCurveTo(0, 32, 13, 19); });
  if (g === 3 ? i % 3 !== 1 : i % 5 === 2) [-15, 15].forEach((e) => line(2.8, '#2B2B2E', () => { x.moveTo(e + 12, 0); x.arc(e, 0, 12, 0, 6.3); if (e < 0) { x.moveTo(-3, 0); x.lineTo(3, 0); } }));
  if (i % 4 === 1) { x.fillStyle = pick(['#EDC548', '#C8483E', '#8FAF9A'], 1); x.beginPath(); x.moveTo(-20, -h + 6); x.lineTo(4, -h - 38); x.lineTo(22, -h + 8); x.closePath(); x.fill(); oval(4, -h - 38, 6, 6, '#FFFAF0'); }
  return c.toDataURL('image/jpeg', .86);
}
export function mock(t) {
  Object.keys(FAMILY).forEach((g) => FAMILY[g].split(',').forEach((name, i) => {
    const p = `pmock000${g}${i}`, s = Date.now() - 9e7 + i * 9e5, [a, b, c] = SCORES[g][i], put = (k, v, m) => { t.plays[p][k] = { s, k: 'x', p: v, d: '', f: s + m * 6e4 }; };
    t.players[p] = { name, gen: +g, at: s }; t.plays[p] = {}; t.faces[p] = selfie(i, +g); put('t1', a, 3); put('h1', b, 6); put('k1', c, 9);
  }));
}
