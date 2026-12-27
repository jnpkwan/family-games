// The picture for the group chat, drawn on this phone: 1080 by 1350.
const W = 1080, H = 1350;
export async function picture({ gen, G, name, total, line, games, clan, title, site }) {
  if (document.fonts && document.fonts.load) await Promise.all(['100px Abril', '700 40px Inter', '500 40px Inter'].map((f) => document.fonts.load(f, '0123456789').catch(() => {})));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = G.color; g.fillRect(0, 0, W, H);
  const t = (s, x, y, font, color = G.ink, most = W - 160, align = 'left') => { const [, a, n, b] = /^(.*?)(\d+)px (.*)$/.exec(font); let z = +n; g.textAlign = align; g.fillStyle = color; do { g.font = `${a}${z}px ${b}`; z -= 2; } while (g.measureText(s).width > most && z > 14); g.fillText(s, x, y); };
  g.textAlign = 'right'; g.fillStyle = G.deep; g.font = '1420px Abril'; g.fillText(String(gen), W + 70, 1010);
  t(title, 80, 130, '70px Abril'); t(`${clan}, New Year 2027`, 80, 188, '500 40px Inter');
  t(name, 80, 560, '700 64px Inter'); t(total, 72, 790, '270px Abril'); t(`points for the ${G.name}`, 80, 866, '600 50px Inter'); t(line, 80, 962, '68px Abril');
  g.fillStyle = '#120E24'; g.fillRect(0, 1060, W, H - 1060);
  games.forEach(([n, p], i) => { const x = 80 + i * 315; t(n, x, 1130, '600 42px Inter', '#C9C2E6', 290); t(p, x, 1206, '76px Abril', '#FFFFFF', 290); });
  t(`Play at ${site}`, 80, 1298, '700 40px Inter', '#FFD266'); return c.toDataURL('image/jpeg', .9);
}
