// Three jobs in a crew, and they need each other. The surgeon pulls things out. The nurse holds a lamp: in its light the way out is wider, and a tap on the head calms the patient. The joker tickles the others' patient, blows out their lamp, and hits tarts away.
// They move on by one every round, so in a game everybody had all three. The computer's helpers do the jobs nobody has. No page in here.
export const ORDER = ['cut', 'lamp', 'joke'];
/** The job of the i-th in a crew in round no. Something long needs two surgeons, and so do hot tweezers: those rounds have no nurse, and it's light everywhere. */
export const deal = (i, no, rule = {}) => (rule.two || rule.hot ? ['cut', 'cut', 'joke'] : ORDER)[(i + no) % 3];
// What people see. The pictures are white with the crew's color (class c).
export const JOBS = {
  cut: { name: 'Surgeon', does: 'Pulls it all out, without touching the sides', how: 'Point at something, hold, and pull it out. Don’t touch the sides.', svg: '<path d="M30 6Q24 40 47 62L44 92Q50 98 56 92L53 62Q76 40 70 6L60 6Q62 34 50 48 38 34 40 6Z" fill="#fff"/><path d="M45 70H55L54 88Q50 92 46 88Z" class="c"/>' },
  lamp: { name: 'Nurse', does: 'Lights the way, and keeps your patient calm', how: 'Keep your light on your surgeon: it makes the way out wider. Tap your patient’s head to calm them down.', svg: '<path d="M8 66L44 30 70 56 34 92Q28 98 22 92L8 78Q2 72 8 66Z" fill="#fff"/><path d="M40 24L56 8 92 44 76 60Z" fill="#fff"/><path d="M49 24L57 16 84 43 76 51Z" class="c"/><path d="M26 66L34 74" stroke="#102231" stroke-width="7" stroke-linecap="round"/>' },
  joke: { name: 'Joker', does: 'Tickles the others, and blows out their lamp', how: 'Tap the others’ patient to tickle them. Tap their nurse’s light to blow it out.', svg: '<path d="M14 92Q10 84 20 76 14 40 46 20 72 6 92 8 94 30 78 54 58 84 26 80 20 86 22 94Z" fill="#fff"/><path d="M26 74Q24 46 48 28 68 15 84 15 48 36 34 66Z" class="c"/>' }
};
/** What to read about a job in this round. Without a nurse, everybody calms, and there's no lamp to blow out. */
export const about = (job, rule = {}) => (job === 'joke' && (rule.two || rule.hot) ? { ...JOBS.joke, does: 'Tickles the others, and keeps yours calm', how: 'Tap the others’ patient to tickle them. Tap your own to calm them down.' } : JOBS[job] || JOBS.cut);
export const pic = (job, c) => `<svg viewBox="0 0 100 100" aria-hidden="true"${c ? ` style="--c:${c}"` : ''}>${JOBS[job].svg}</svg>`;
