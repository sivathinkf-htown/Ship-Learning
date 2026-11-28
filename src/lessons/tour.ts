import type { Lens } from '../components/ShipViewer';
import { GROUP_BY_ID } from '../data/groups';
import type { Part, PartGroup } from '../data/types';

// "Tour of the mid-ship block": one group of parts at a time, outside in. Plain-English draft; no rule references.

const ORDER: PartGroup[] = ['shell', 'deck', 'hatch', 'innerHull', 'longBhd', 'longitudinals', 'webFrames', 'girders', 'transBhd'];

const TEXT: Record<PartGroup, string> = {
  shell:
    'The watertight skin: bottom, bilge and sides. It keeps the sea out and, together with the deck, does most of the work when the whole hull bends.',
  deck: 'Closes the top of the hull, like the lid of a box. Because it is the top of the hull beam, its plates are among the thickest.',
  hatch: 'The raised walls round each cargo hatch, and the covers that sit on them to keep water out of the hold.',
  innerHull:
    'A second skin inside the first: the inner bottom (tank top), and on many ships the inner side. The space between the two skins is the double bottom and the wing tanks, used for ballast.',
  longBhd:
    'A wall running fore and aft down the middle. It splits the cargo space into port and starboard, cuts down liquid sloshing, and adds strength.',
  longitudinals:
    'Stiffeners running fore and aft on the plates, a little under a metre apart. They stop the plates buckling and carry the load to the web frames.',
  webFrames:
    'Deep rings across the ship every few metres: floors in the bottom, webs up the sides, deck transverses on top. They hold up the longitudinals.',
  girders:
    'Deep plates running fore and aft in the double bottom (girders) and along the sides (stringers). They tie the web frames together and share their load.',
  transBhd:
    'Watertight walls across the ship at each end of a tank or hold. They divide the ship into compartments and take load from all the parts above.',
};

export interface TourStep {
  group: PartGroup;
  title: string;
  text: string;
  ids: string[];
}

/** The tour for this ship: only the groups its model has, outside in. */
export function tourSteps(parts: Part[]): TourStep[] {
  return ORDER.map((g) => ({ group: g, title: GROUP_BY_ID[g].name, text: TEXT[g], ids: parts.filter((p) => p.group === g).map((p) => p.id) })).filter(
    (s) => s.ids.length > 0,
  );
}

export const TOUR_COLORS = { now: '#ffc400', seen: '#7d8fa3' };

export function tourLens(steps: TourStep[], step: number): Lens {
  const stepOf = new Map<string, number>();
  steps.forEach((s, i) => s.ids.forEach((id) => stepOf.set(id, i)));
  const cur = steps[step];
  return {
    colorOf: (id) => {
      const i = stepOf.get(id);
      return i === undefined || i > step ? null : i === step ? TOUR_COLORS.now : TOUR_COLORS.seen;
    },
    labelOf: () => null,
    tags: cur ? [{ at: cur.ids[0], text: cur.title }] : [],
    caption: cur ? `Tour, step ${step + 1}: ${cur.title.toLowerCase()}` : 'Tour of the mid-ship block',
    legend: [
      { key: 'now', label: 'This step', color: TOUR_COLORS.now },
      { key: 'seen', label: 'Seen already', color: TOUR_COLORS.seen },
    ],
  };
}
