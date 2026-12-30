// Every game keeps the colors of its card while it's played. A place still has its own floor, light and dark, but in the hues of the card, so all of them belong to one family.
// What you play with (treasure, furniture, flags) and the two teams keep their own colors: that's how they stand out.
const rgb = (h) => (h.length === 4 ? [1, 2, 3].map((i) => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))), hex = (a) => `#${a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const lightness = (h) => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
// ramp = the card from dark to light, as [how light the color was, what it turns into]. keep = how much of the old color stays.
export const toner = (ramp) => (h, keep = 0) => { const l = lightness(h), i = Math.max(1, ramp.findIndex(([at]) => at >= l)), [a, x] = ramp[i - 1], [b, y] = ramp[i]; return hex(mix(mix(rgb(x), rgb(y), (l - a) / (b - a)), rgb(h), keep)); };
export const ECLIPSE = toner([[0, '#5A3A00'], [.35, '#B27A00'], [.6, '#DFA21A'], [.78, '#F4C544'], [.92, '#FFE28A'], [1, '#FFF3C9']]);
// Haven is a cream house on a rose street: outside follows the card's sky, inside the card's house.
export const HAVEN = toner([[0, '#35102C'], [.35, '#6E2850'], [.55, '#A8486A'], [.75, '#CE7088'], [.9, '#FFE6DC'], [1, '#FFF7F1']]);
export const HAVEN_IN = toner([[0, '#6E2850'], [.4, '#C9788A'], [.6, '#EBB3A8'], [.75, '#FAD6C4'], [.9, '#FFEEE2'], [1, '#FFF9F4']]);
// Stealth's floors turn creamy at the light end, so a torch is warm on them and the dark stays teal.
export const STEALTH = toner([[0, '#03191F'], [.3, '#083F47'], [.5, '#14716F'], [.72, '#6FB3A0'], [.9, '#CFE0C4'], [1, '#F8F6E2']]);
// Tide lies in the indigo of its card, by day and by night: the sea, the sky and what's under the deck. The deck itself keeps its own colors.
export const TIDE = toner([[0, '#060A2E'], [.3, '#141D66'], [.55, '#2A3AA8'], [.8, '#5563D8'], [1, '#9FAAF3']]);
