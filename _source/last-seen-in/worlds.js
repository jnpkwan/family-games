import { PIGEON, bird } from './birds.js';
import { landscape } from './scenes.js';
// WHAT EACH COUNTRY FEELS LIKE: colors, pattern, greeting, what drifts through the air, who goes past, and how the music sounds.
// Places in LOOK have their own. Everywhere else is worked out from its region, landscape and language.
//   a, b     main color (dark enough for white text) and second color
//   native   the city as it is written there        hi   how people say hello
//   pat      pattern: waves weave tiles stripes check zigzag dots clouds
//   air      petals lanterns snow sand leaves confetti bubbles fireflies birds
//   go       who crosses the street: train camel taxi boat tuktuk bike none
//   key      music: see SCALES in sound.js
const LOOK = {
  ph: { a: '#B3261E', b: '#F7C948', native: 'Maynila', hi: 'Mabuhay!', pat: 'weave', air: 'confetti', go: 'none', key: 'fiesta' },
  jp: { a: '#B4232F', b: '#F6B8C6', native: '東京', hi: 'Konnichiwa!', pat: 'waves', air: 'petals', go: 'train', key: 'japan', tall: 1 },
  kr: { a: '#1F5FA8', b: '#E5484D', native: '서울', hi: 'Annyeonghaseyo!', pat: 'clouds', air: 'leaves', go: 'none', key: 'penta', tall: 1 },
  hk: { a: '#A8174B', b: '#FFB13D', native: '香港', hi: 'Néih hóu!', pat: 'clouds', air: 'lanterns', go: 'taxi', key: 'penta', tall: 1 },
  tw: { a: '#0B6B63', b: '#F2882D', native: '臺北', hi: 'Nǐ hǎo!', pat: 'clouds', air: 'lanterns', go: 'bike', key: 'penta', tall: 1 },
  th: { a: '#7A2E86', b: '#F7C948', native: 'กรุงเทพฯ', hi: 'Sawasdee!', pat: 'tiles', air: 'fireflies', go: 'tuktuk', key: 'penta' },
  vn: { a: '#A62A1C', b: '#F7D046', native: 'Hà Nội', hi: 'Xin chào!', pat: 'waves', air: 'lanterns', go: 'none', key: 'penta' },
  sg: { a: '#B3203A', b: '#7AD3C4', native: '新加坡', hi: 'Hello, lah!', pat: 'dots', air: 'bubbles', go: 'boat', key: 'jazz', tall: 1 },
  id: { a: '#7B3F14', b: '#E9A23B', native: 'Yogyakarta', hi: 'Selamat datang!', pat: 'tiles', air: 'fireflies', go: 'none', key: 'gong' },
  in: { a: '#A3245F', b: '#FF9A3D', native: 'आगरा', hi: 'Namaste!', pat: 'tiles', air: 'confetti', go: 'tuktuk', key: 'raga' },
  ae: { a: '#8A5A12', b: '#F1D08A', native: 'دبي', hi: 'Marhaba!', pat: 'tiles', air: 'sand', go: 'camel', key: 'desert' },
  eg: { a: '#94560B', b: '#1C8C9C', native: 'القاهرة', hi: 'Ahlan!', pat: 'zigzag', air: 'sand', go: 'camel', key: 'desert' },
  tr: { a: '#0F6A86', b: '#E05A47', native: 'İstanbul', hi: 'Merhaba!', pat: 'tiles', air: 'birds', go: 'boat', key: 'desert' },
  gr: { a: '#1559A6', b: '#FFFFFF', native: 'Αθήνα', hi: 'Yassas!', pat: 'stripes', air: 'birds', go: 'boat', key: 'taverna' },
  it: { a: '#1F6B3B', b: '#D6402F', native: 'Roma', hi: 'Ciao!', pat: 'check', air: 'birds', go: 'bike', key: 'waltz' },
  ch: { a: '#C0202A', b: '#FFFFFF', native: 'Zermatt', hi: 'Grüezi!', pat: 'check', air: 'snow', go: 'train', key: 'waltz' },
  fr: { a: '#27408B', b: '#E4596B', native: 'Paris', hi: 'Bonjour!', pat: 'stripes', air: 'petals', go: 'bike', key: 'waltz' },
  es: { a: '#AD3A12', b: '#F7C948', native: 'Barcelona', hi: '¡Hola!', pat: 'tiles', air: 'confetti', go: 'bike', key: 'flamenco' },
  gb: { a: '#9B1C2E', b: '#27408B', native: 'London', hi: 'Hello there!', pat: 'check', air: 'rain', go: 'none', key: 'march' },
  nl: { a: '#B84500', b: '#2E7D4F', native: 'Amsterdam', hi: 'Hallo!', pat: 'check', air: 'petals', go: 'bike', key: 'waltz' },
  us: { a: '#1F4E9E', b: '#F7C948', native: 'New York', hi: 'Hey, how ya doin’?', pat: 'stripes', air: 'confetti', go: 'taxi', key: 'jazz' },
  pe: { a: '#A5275E', b: '#F2A33A', native: 'Qusqu', hi: '¡Hola!', pat: 'zigzag', air: 'birds', go: 'none', key: 'andes' },
  au: { a: '#A8480E', b: '#16808C', native: 'Sydney', hi: 'G’day!', pat: 'dots', air: 'birds', go: 'boat', key: 'surf' },
  nz: { a: '#1E6B57', b: '#8FC8DC', native: 'Tāhuna', hi: 'Kia ora!', pat: 'zigzag', air: 'snow', go: 'none', key: 'surf' },
};
const IDS = { '¡Hola!': 'ar bo cl co cr cu do ec sv gq gt hn mx ni pa py uy ve', 'Bonjour!': 'bj bf cm td ga gn ci ml mc ne sn tg cg cd cf dj be km', 'Marhaba!': 'dz bh iq jo kw lb ly mr ma om ps qa sa sd sy tn ye', 'Olá!': 'br pt ao cv gw mz st', 'Hallo!': 'at de li sr', 'Ciao!': 'sm', 'Privet!': 'ru', 'Nǐ hǎo!': 'cn', 'Annyeong!': 'kp' };
const HELLO = {};
for (const [hi, ids] of Object.entries(IDS)) for (const id of ids.split(' ')) HELLO[id] = hi;
const TONGUE = { Swahili: 'Jambo!', Khmer: 'Suostei!', Lao: 'Sabaidee!', Malay: 'Selamat datang!', Nepali: 'Namaste!', Sinhala: 'Ayubowan!', Burmese: 'Mingalaba!', Mongolian: 'Sain uu!', Icelandic: 'Halló!', Swedish: 'Hej!', Danish: 'Hej!', Norwegian: 'Hei!', Finnish: 'Moi!', Estonian: 'Tere!', Latvian: 'Sveiki!', Lithuanian: 'Labas!', Polish: 'Cześć!', Czech: 'Ahoj!', Slovak: 'Ahoj!', Hungarian: 'Szia!', Romanian: 'Bună!', Bulgarian: 'Zdravei!', Serbian: 'Zdravo!', Croatian: 'Bok!', Bosnian: 'Zdravo!', Montenegrin: 'Zdravo!', Slovene: 'Živjo!', Macedonian: 'Zdravo!', Albanian: 'Përshëndetje!', Greek: 'Yassas!', Ukrainian: 'Pryvit!', Belarusian: 'Pryvitannie!', Armenian: 'Barev!', Georgian: 'Gamarjoba!', Azerbaijani: 'Salam!', Kazakh: 'Salem!', Kyrgyz: 'Salam!', Uzbek: 'Salom!', Tajik: 'Salom!', Turkmen: 'Salam!', Persian: 'Salaam!', Dari: 'Salaam!', Bengali: 'Nomoskar!', Hebrew: 'Shalom!', Amharic: 'Selam!', Kinyarwanda: 'Muraho!', Kirundi: 'Amahoro!', Malagasy: 'Manao ahoana!', Afrikaans: 'Hallo!', Tswana: 'Dumela!', Sotho: 'Dumela!', Fijian: 'Bula!', Samoan: 'Talofa!', Tongan: 'Mālō e lelei!', Marshallese: 'Iakwe!', Palauan: 'Alii!', Maltese: 'Merħba!', Irish: 'Dia duit!', 'Jamaican Patois': 'Wah gwaan!', 'Haitian Creole': 'Bonjou!', Luxembourgish: 'Moien!', Catalan: 'Hola!', Latin: 'Salve!', Dzongkha: 'Kuzuzangpo!' };
const LANDS = {
  island: { a: '#0B6F86', b: '#FF9A6B', pat: 'waves', air: 'bubbles', go: 'boat', key: 'surf' }, mountain: { a: '#2C5F7C', b: '#F4C95D', pat: 'zigzag', air: 'snow', go: 'none', key: 'andes' },
  desert: { a: '#935014', b: '#2A9D8F', pat: 'tiles', air: 'sand', go: 'camel', key: 'desert' }, savanna: { a: '#A3400F', b: '#F2B134', pat: 'zigzag', air: 'birds', go: 'none', key: 'drums' },
  north: { a: '#1E5B8A', b: '#E45757', pat: 'check', air: 'snow', go: 'train', key: 'march' }, oldtown: { a: '#8C2F39', b: '#E9B44C', pat: 'check', air: 'leaves', go: 'bike', key: 'waltz' },
  jungle: { a: '#1F6B45', b: '#F28F3B', pat: 'weave', air: 'fireflies', go: 'none', key: 'fiesta' }, steppe: { a: '#3E6B2A', b: '#E07A3F', pat: 'clouds', air: 'birds', go: 'none', key: 'penta' },
};
export function look(p) {
  return LOOK[p.id] || { ...LANDS[landscape(p)], native: '', hi: HELLO[p.id] || TONGUE[p.lang] || 'Welcome!' };
}

/* ---------- patterns ---------- */
const TILE = {
  waves: [60, 30, (a, b) => [0, 30, 60].map(x => [28, 20, 12, 5].map((r, i) => `<circle cx="${x}" cy="30" r="${r}" fill="${i % 2 ? b : a}"/>`).join('')).join('')],
  weave: [48, 48, (a, b) => `<path d="M0 0h24v24H0zM24 24h24v24H24z" fill="${b}"/><path d="M4 0v24M12 0v24M20 0v24M28 24v24M36 24v24M44 24v24M24 4h24M24 12h24M24 20h24M0 28h24M0 36h24M0 44h24" stroke="${a}" stroke-width="3"/>`],
  tiles: [60, 60, (a, b) => `<path d="M30 0L40 20 60 30 40 40 30 60 20 40 0 30 20 20z" fill="${b}"/><circle cx="30" cy="30" r="7" fill="${a}"/><circle cx="0" cy="0" r="9" fill="${b}"/><circle cx="60" cy="0" r="9" fill="${b}"/><circle cx="0" cy="60" r="9" fill="${b}"/><circle cx="60" cy="60" r="9" fill="${b}"/>`],
  stripes: [40, 40, (a, b) => `<path d="M0 0h20v40H0z" fill="${b}"/>`],
  check: [48, 48, (a, b) => `<path d="M0 0h16v48H0zM0 0h48v16H0z" fill="${b}" opacity=".55"/><path d="M32 0v48M0 32h48" stroke="${b}" stroke-width="2"/>`],
  zigzag: [48, 36, (a, b) => `<path d="M0 12L12 0l12 12L36 0l12 12v10L36 10 24 22 12 10 0 22z" fill="${b}"/><path d="M8 32l4-5 4 5-4 4zM32 32l4-5 4 5-4 4z" fill="${b}"/>`],
  dots: [40, 40, (a, b) => `<circle cx="10" cy="10" r="7" fill="${b}"/><circle cx="30" cy="30" r="4" fill="${b}"/>`],
  clouds: [80, 40, (a, b) => `<path d="M6 30h50a9 9 0 000-18h-6a10 10 0 00-20 0h-8a9 9 0 00-4 9" fill="none" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="8" r="4" fill="${b}"/>`],
};
export function pattern(t) {
  const [w, h, draw] = TILE[t.pat];
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${t.a}"/>${draw(t.a, t.b)}</svg>`)}")`;
}

/* ---------- things in the air ---------- */
const BIT = {
  petals: '<path d="M12 2q9 7 0 20q-9-13 0-20z" fill="#F59DB4"/>', leaves: '<path d="M12 1l3 7 7-1-4 6 3 6-7-1-2 5-2-5-7 1 3-6-4-6 7 1z" fill="#D9622B"/>',
  snow: '<circle cx="12" cy="12" r="7" fill="#fff"/>', sand: '<path d="M0 12h24" stroke="#FCE9BE" stroke-width="3" stroke-linecap="round"/>', rain: '<path d="M13 0l-3 24" stroke="#DCEBF5" stroke-width="2.5" stroke-linecap="round"/>',
  bubbles: '<circle cx="12" cy="12" r="10" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="1.5"/><circle cx="8" cy="8" r="2.5" fill="#fff"/>', fireflies: '<circle cx="12" cy="12" r="11" fill="#FFF1A8" opacity=".35"/><circle cx="12" cy="12" r="5" fill="#FFF6C9"/>',
  lanterns: '<path d="M4 3q8-4 16 0l-3 17H7z" fill="#F0592B"/><path d="M8 16h8l-1 4H9z" fill="#FFE08A"/>', birds: '<path d="M1 10q6-7 11 1q5-8 11-1q-7-2-11 5q-4-7-11-5z" fill="#1D2B38"/>',
};
const PAPER = ['#E0432F', '#F7C948', '#2F8FD8', '#3BB273', '#E86FA6', '#fff'];
/** A handful of drifting shapes. n is how many. */
export function air(kind, n = 22) {
  const r = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
  return `<div class="air ${kind}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--x:${(r(i + 1) * 100).toFixed(1)}%;--y:${(r(i + 40) * 100).toFixed(1)}%;--s:${(.5 + r(i + 80)).toFixed(2)};--d:${(-r(i + 120) * 16).toFixed(1)}s;--t:${(8 + r(i + 160) * 9).toFixed(1)}s;--w:${(r(i + 200) * 160 - 80).toFixed(0)}px"><svg viewBox="0 0 24 24">${BIT[kind] || `<path d="M6 3h12v18H6z" fill="${PAPER[i % 6]}"/>`}</svg></i>`).join('')}</div>`;
}

/* ---------- who goes past ---------- */
const wheel = (x, y, r = 13) => `<g class="wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#1D1D1F"/><path d="M${x - r + 4} ${y}h${2 * r - 8}M${x} ${y - r + 4}v${2 * r - 8}" stroke="#D5D9DE" stroke-width="3"/></g>`;
const rider = (x, y, s = .42) => `<g transform="translate(${x} ${y}) scale(${s})">${bird({ ...PIGEON }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
const RIDE = {
  train: ['0 0 620 90', 620, () => `<path d="M0 74V22h470q90 4 146 44q4 8-10 8z" fill="#fff"/><path d="M0 52h590l14 12H0z" fill="var(--tint)"/>${Array.from({ length: 13 }, (_, i) => `<rect x="${16 + i * 34}" y="30" width="22" height="15" rx="4" fill="#27414F"/>`).join('')}<path d="M500 28q46 6 74 26h-74z" fill="#27414F"/><path d="M0 80h620" stroke="#5A646C" stroke-width="5"/>`],
  camel: ['0 0 210 170', 190, () => `<g fill="#B97A3C"><path d="M30 80q14-46 38-10q18-52 44 0q26 6 34-14q4-30 22-40h22q12 6 8 16l-20 4q0 60-36 72q-60 20-104 0q-14-10-8-28z"/><path class="leg" d="M44 100h12l-2 64H42z"/><path class="leg b" d="M66 100h12l2 64H68z"/><path class="leg" d="M116 100h12l-2 64h-12z"/><path class="leg b" d="M136 98h12l2 66h-12z"/></g><path d="M58 66q30 20 60 0l6 26H54z" fill="var(--tint)"/>${rider(52, -24, .42)}`],
  taxi: ['0 0 190 90', 170, () => `<path d="M8 66V46q2-8 12-9l30-4 22-22q4-4 10-4h42q8 0 12 6l18 22 22 6q8 2 8 12v13z" fill="#F7C31F"/><path d="M58 33l16-16h22v16zM102 17h22l12 16h-34z" fill="#27414F"/><path d="M8 50h176" stroke="#1D1D1F" stroke-width="6" stroke-dasharray="8 8"/><rect x="86" y="0" width="28" height="9" rx="3" fill="#fff"/>${wheel(46, 68, 16)}${wheel(144, 68, 16)}`],
  boat: ['0 0 210 130', 200, () => `<path d="M10 92h190l-24 30H36z" fill="#fff"/><path d="M14 98h182l-6 8H20z" fill="var(--tint)"/><path d="M104 4v86h74z" fill="#fff"/><path d="M96 18v72H40z" fill="var(--b)"/><path d="M100 0v94" stroke="#6B4129" stroke-width="5"/>`],
  tuktuk: ['0 0 170 120', 150, () => `<path d="M12 92V48h90l24 22h20q8 4 8 22z" fill="var(--tint)"/><path d="M8 34q60-20 112 0l-4 12H12z" fill="var(--b)"/><path d="M20 44v48M106 44l16 28" stroke="#1D1D1F" stroke-width="5"/>${rider(28, 18, .36)}${wheel(38, 98, 15)}${wheel(136, 98, 15)}`],
  bike: ['0 0 150 150', 120, () => `${rider(26, 6, .5)}<path d="M34 118l26-36h38l18 36M60 82l22 36h34M98 82l-6-16h14" fill="none" stroke="var(--tint)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${wheel(34, 120, 24)}${wheel(116, 120, 24)}`],
};
export function passer(kind) {
  const r = RIDE[kind];
  return r ? `<div class="passer ${kind}" style="--len:${r[1]}" aria-hidden="true"><svg viewBox="${r[0]}">${r[2]()}</svg></div>` : '';
}

/** The thief's shadow, slipping away as you land. Always the same shape, so it gives nothing away but the fact that you are close. */
export const shadow = stay => `<div class="shadow ${stay ? 'stay' : ''}" aria-hidden="true">${bird(PIGEON)}<svg class="sack" viewBox="0 0 60 60"><path d="M24 14q-22 12-20 32q2 12 26 12t26-12q2-20-20-32l6-10H18z"/></svg></div>`;
export const tumbleweed = '<div class="tumble" aria-hidden="true"><svg viewBox="0 0 80 80"><g fill="none" stroke="#7A5A34" stroke-width="3"><circle cx="40" cy="40" r="34"/><path d="M8 34q30 22 64-4M14 60q20-40 54-34M30 8q-10 40 20 64M52 8q8 40-24 62M10 46q40-24 60 8"/></g></svg></div>';
