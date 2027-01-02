// The three jobs on a plane, as people see them: on the card before a flight, on a phone, and beside everybody's pointer. The pictures are white with the color of the team (class c), in a box of 100.
export const JOB = {
  pilot: { name: 'Pilot', does: 'Points where to fly. Tap to dodge.', you: 'Point where to fly. Tap to dodge a cloud or a rock.', tap: 'Point where to fly', svg: '<path d="M4 50L96 8 70 92 50 62z" fill="#fff"/><path d="M50 62L96 8 62 79z" class="c"/>' },
  wind: { name: 'Wind', does: 'Blows from behind, one big breath at a time.', you: 'Tap behind the plane. One big breath at a time, not fast!', tap: 'Tap behind the plane', svg: '<g fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"><path d="M6 36H62A15 15 0 1 0 48 16"/><path d="M6 78H46A13 13 0 1 1 35 95"/></g><path d="M6 57H82A13 13 0 1 1 70 78" fill="none" stroke-width="11" stroke-linecap="round" class="s"/>' },
  trouble: { name: 'Troublemaker', does: 'Grabs and throws storm clouds.', you: 'Grab a storm cloud near your plane. Then aim at the others and tap.', tap: 'Tap a cloud, then tap to throw', svg: '<path d="M26 62C4 62 4 34 26 34 28 10 62 8 68 28 92 22 100 62 74 62z" fill="#fff"/><path d="M54 50L34 76H49L42 98 68 68H53L62 50z" class="c" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>' }
};
/** As a picture for a page. color = the team's. */
export const pic = (job, color) => `<svg viewBox="0 0 100 100" aria-hidden="true">${paint(job, color)}</svg>`;
export const paint = (job, color) => JOB[job].svg.replace(/class="c"/g, `fill="${color}"`).replace(/class="s"/g, `stroke="${color}"`);
