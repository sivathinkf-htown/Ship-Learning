import type { Lens } from '../components/ShipViewer';
import type { ShipTypeId } from '../data/types';
import type { ShipModel } from '../model/builder';

// "Where cracks start": the usual crack spots on the mid-ship block. Plain-English draft; no rule references here.

export type CrackSketch = 'ends' | 'frame' | 'toe' | 'knuckle' | 'hole' | 'hatch';

export interface CrackSpot {
  title: string;
  /** Parts that meet at the spot; the first carries the tag on the model. */
  ids: string[];
  why: string;
  look: string;
  sketch: CrackSketch;
}

const WEBS = ['wing-vertical-web', 'side-web', 'web-frames'];

const ENDS: CrackSpot = {
  title: 'Stiffener ends at the web frames',
  ids: ['side-longis', ...WEBS],
  why: 'Each longitudinal is a small beam that the sea pushes in and out with every wave. All of its load goes into the web frame through a few short welds where it passes through the web. Millions of waves bend those welds back and forth, like bending a paper clip. The side near the waterline is worst, because the water pressure there changes the most.',
  look: 'Cracks at the end of the welds joining the longitudinal to the web, often hidden behind the web. A thin rust line in the paint is the usual first sign.',
  sketch: 'ends',
};

const FRAMES: CrackSpot = {
  title: 'Side frame brackets',
  ids: ['hold-frames', 'hopper-transverse', 'topside-transverse'],
  why: 'On this single-skin side, each upright frame carries the sea pressure up and down into the tanks above and below. Its end brackets take all of it. Cargo grabs knock the frames, and the bottom of the frame sits in wet cargo and rusts. A thinned, cracked frame foot can let the side plating come away.',
  look: 'Cracks at the toe of the lower bracket where it lands on the hopper tank, and thinning or bending of the frame just above it.',
  sketch: 'frame',
};

const TOES: CrackSpot = {
  title: 'Bracket toes',
  ids: ['deck-transverse', 'db-floor', ...WEBS],
  why: 'A bracket is a triangle of plate that stiffens a corner, for example where the web frame meets the deck or the bottom. Where the bracket stops in a point (its toe), the structure goes from stiff to soft in a few centimetres. Stress piles up right there.',
  look: 'Cracks starting at the very tip of the bracket and running into the plate or the stiffener it lands on. A long, tapered, smoothly ground toe helps.',
  sketch: 'toe',
};

const KNUCKLE: CrackSpot = {
  title: 'Corners where plating bends',
  ids: ['inner-bottom', 'hopper', 'lower-chamfer', 'inner-side'],
  why: 'Where the inner bottom turns up into the sloping hopper (or the hopper meets the side), the plate changes direction. When the tank fills, that fold wants to open or close, so stress gathers along the bend. A floor or bracket lined up exactly under the fold holds it. If the support is even a little off line, cracks start along the bend.',
  look: 'Cracks running along the line of the bend, and at the welds of the floor or bracket that supports it from below.',
  sketch: 'knuckle',
};

const HOLES: CrackSpot = {
  title: 'Edges of openings',
  ids: ['db-floor', 'bottom-girders', ...WEBS],
  why: 'Floors, girders and web frames are full of holes: manholes to get through, lightening holes to save weight, and slots for the longitudinals. Stress flows round a hole like water round a rock, and is highest at its edge. Sharp corners, rough cut edges and edge corrosion all make a crack more likely. That is why openings are round or have rounded corners.',
  look: 'Cracks growing out from the edge of a hole, most often at its top or bottom, or from the corners of a slot.',
  sketch: 'hole',
};

const HATCH: CrackSpot = {
  title: 'Hatch corners',
  ids: ['hatch-coaming', 'deck-plating', 'cross-deck'],
  why: 'A hatch is a very large hole in the deck, which is the top flange of the hull girder. As the hull bends and twists, the deck stress has to flow round the opening and crowds into its corners. Hatch corners are rounded or elliptical, and the deck plate there is often thicker or a stronger steel.',
  look: 'Cracks starting at the rounded corner of the deck opening and running out across the deck, and at the end of the coaming.',
  sketch: 'hatch',
};

/** The crack spots that exist on this ship's model, each limited to the parts it has. */
export function crackSpots(ship: ShipTypeId, model: ShipModel): CrackSpot[] {
  const has = (id: string) => !!model.anchors[id];
  const list = ship === 'bulk' ? [FRAMES, TOES, KNUCKLE, HOLES, HATCH] : [ENDS, TOES, KNUCKLE, HOLES, HATCH];
  return list
    .map((s) => ({ ...s, ids: s.ids.filter(has) }))
    .filter((s) =>
      s.sketch === 'hatch'
        ? s.ids.includes('hatch-coaming')
        : s.sketch === 'ends'
          ? s.ids.includes('side-longis') && s.ids.length >= 2
          : s.sketch === 'knuckle'
            ? s.ids.length >= 2
            : s.ids.length > 0,
    );
}

export const CRACK_COLORS = { now: '#d9480f' };

export function crackLens(spots: CrackSpot[], step: number): Lens {
  const now = new Set(spots[step]?.ids ?? []);
  // One number per spot, on a part no earlier spot has used.
  const first = new Map<string, number>();
  spots.forEach((s, i) => {
    const id = s.ids.find((x) => !first.has(x));
    if (id) first.set(id, i);
  });
  return {
    colorOf: (id) => (now.has(id) ? CRACK_COLORS.now : null),
    labelOf: (id) => {
      const i = first.get(id);
      return i === undefined ? null : String(i + 1);
    },
    labelBgOf: (id) => (first.get(id) === step ? CRACK_COLORS.now : '#1c2b36'),
    labelFgOf: () => '#ffffff',
    caption: `Crack spot ${step + 1}: ${spots[step]?.title.toLowerCase() ?? ''}`,
    legend: [
      { key: 'now', label: 'Parts that meet at this spot', color: CRACK_COLORS.now },
    ],
  };
}
