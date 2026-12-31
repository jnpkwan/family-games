// Turns any camera photo into a small square picture for next to the player's scores.
const MAX = 19500;
// Older browsers draw a photo the way the camera was held. Read which way is up from the file itself.
export async function turnOf(file) {
  if (window.CSS && CSS.supports && CSS.supports('image-orientation', 'from-image')) return 1; // the browser does it
  const v = new DataView(await new Response(file.slice(0, 131072)).arrayBuffer()); let i = 2;
  if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return 1;
  while (i + 4 < v.byteLength) {
    const mark = v.getUint16(i), len = v.getUint16(i + 2);
    if (mark === 0xFFE1 && v.getUint32(i + 4) === 0x45786966) {
      const t = i + 10, le = v.getUint16(t) === 0x4949, dir = t + v.getUint32(t + 4, le);
      for (let n = v.getUint16(dir, le), k = 0; k < n; k++) if (v.getUint16(dir + 2 + k * 12, le) === 0x0112) return v.getUint16(dir + 10 + k * 12, le);
      return 1;
    }
    if ((mark & 0xFF00) !== 0xFF00) return 1; i += 2 + len;
  }
  return 1;
}
export const picture = (src) => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; setTimeout(no, 15000); i.src = src; });
// A camera photo of any size -> a small square picture, about 14 KB. Only for a photo without a face that can be cut out (people.js).
export async function shrink(file) {
  const src = URL.createObjectURL(file);
  try {
    const img = await picture(src);
    const turn = await turnOf(file).catch(() => 1), w = img.naturalWidth, h = img.naturalHeight, s = Math.min(w, h); if (!s) throw new Error('empty');
    for (const [size, q] of [[320, .72], [320, .55], [256, .6], [256, .42], [200, .5], [160, .4]]) {
      const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
      x.translate(size / 2, size / 2); x.rotate({ 3: Math.PI, 6: Math.PI / 2, 8: -Math.PI / 2 }[turn] || 0);
      // Faces sit a little above the middle of a tall photo.
      const lift = turn === 1 && h > w ? (h - s) * .4 : (h - s) / 2;
      x.drawImage(img, (w - s) / 2, lift, s, s, -size / 2, -size / 2, size, size);
      const d = c.toDataURL('image/jpeg', q); if (d.length > 1000 && d.length <= MAX) return d;
    }
    throw new Error('too big');
  } finally { URL.revokeObjectURL(src); }
}
