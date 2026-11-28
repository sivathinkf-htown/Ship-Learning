// The Learn path: five short lessons, in order.

export type ChapterId = 'whole' | 'tour' | 'loads' | 'beam' | 'cracks';

export const CHAPTERS: { id: ChapterId; title: string; blurb: string }[] = [
  { id: 'whole', title: 'The whole ship', blurb: 'The main spaces, and what each one is for.' },
  { id: 'tour', title: 'Tour of the mid-ship block', blurb: 'A slice of the hull, one group of parts at a time.' },
  { id: 'loads', title: 'How loads flow', blurb: 'Follow the sea pressing on the side, part to part.' },
  { id: 'beam', title: 'The ship as a beam', blurb: 'Why the whole hull bends, and why deck and bottom matter most.' },
  { id: 'cracks', title: 'Where cracks start', blurb: 'The spots where steel usually cracks first, and why.' },
];

// Which lessons have been opened, kept in this browser only.
const KEY = 'learn-seen';
export function loadSeen(): ChapterId[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => CHAPTERS.some((c) => c.id === x)) : [];
  } catch {
    return [];
  }
}
export function saveSeen(ids: ChapterId[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Private mode or storage off: progress just isn't kept.
  }
}
