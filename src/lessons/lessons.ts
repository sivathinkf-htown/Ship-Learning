import type * as THREE from 'three';
import type { Lens } from '../components/ShipViewer';
import type { ShipTypeId } from '../data/types';
import type { ShipModel } from '../model/builder';

// Learn lessons drawn on the mid-ship block. Plain-English drafts; no rule references here.

export type LessonId = 'beam' | 'loads' | 'cracks' | 'tour';

// ---------------- The ship as a beam ----------------

export type BeamRole = 'top' | 'bottom' | 'web';

const TOP = new Set([
  'deck-plating', 'stringer-plate', 'sheerstrake', 'deck-longis', 'sheerstrake-longis', 'lb-top-strake', 'deck-girders',
  'topside-slope', 'topside-slope-longis', 'hatch-coaming', 'trunk-deck', 'trunk-side', 'upper-chamfer', 'torsion-box', 'main-deck',
]);
const BOTTOM = new Set([
  'bottom-shell', 'keel', 'bilge', 'bottom-longis', 'bilge-longis', 'inner-bottom', 'inner-bottom-longis', 'bottom-girders',
  'lb-bottom-strake', 'hopper', 'hopper-longis', 'lower-chamfer',
]);
const WEB = new Set([
  'side-shell', 'side-longis', 'inner-side', 'inner-side-longis', 'lb-plating', 'lb-longis', 'wing-stringers', 'side-stringers',
  'long-bulkhead', 'bulkhead-stiffeners', 'chamfer-longis',
]);

/** Which job a part does when the hull bends. Null = runs across the ship, so it doesn't help in bending. */
export const beamRole = (partId: string): BeamRole | null =>
  TOP.has(partId) ? 'top' : BOTTOM.has(partId) ? 'bottom' : WEB.has(partId) ? 'web' : null;

export const BEAM_COLORS: Record<BeamRole, string> = { top: '#2f5d8a', bottom: '#b4532a', web: '#9aa6ac' };

/** Volume and height of the centroid of a closed mesh (sum of tetrahedra from the origin). */
function volumeAndY(g: THREE.BufferGeometry): { v: number; y: number } {
  const pos = g.attributes.position;
  const idx = g.index;
  const n = idx ? idx.count : pos.count;
  let v = 0;
  let vy = 0;
  for (let i = 0; i < n; i += 3) {
    const a = idx ? idx.getX(i) : i;
    const b = idx ? idx.getX(i + 1) : i + 1;
    const c = idx ? idx.getX(i + 2) : i + 2;
    const ax = pos.getX(a), ay = pos.getY(a), az = pos.getZ(a);
    const bx = pos.getX(b), by = pos.getY(b), bz = pos.getZ(b);
    const cx = pos.getX(c), cy = pos.getY(c), cz = pos.getZ(c);
    const t = (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    v += t;
    vy += (t * (ay + by + cy)) / 4;
  }
  return { v, y: v === 0 ? 0 : vy / v };
}

/**
 * Height of the neutral axis above the baseline: the centroid of all the fore-and-aft steel in the model.
 * Every fore-and-aft piece runs the full block length, so volume is proportional to cross-section area.
 */
export function neutralAxisY(model: ShipModel): number {
  let a = 0;
  let ay = 0;
  for (const p of model.pieces) {
    if (!beamRole(p.partId)) continue;
    const { v, y } = volumeAndY(p.geometry);
    const w = Math.abs(v);
    a += w;
    ay += w * y;
  }
  return a ? ay / a : model.dims.D / 2;
}

/** Tags that name the beam's parts on the model. */
const beamTags = (model: ShipModel) => {
  const first = (ids: string[]) => ids.find((id) => model.anchors[id]);
  const out: { at: string; text: string }[] = [];
  const top = first(['deck-plating', 'main-deck', 'trunk-deck']);
  const bottom = first(['bottom-shell']);
  const web = first(['side-shell']);
  if (top) out.push({ at: top, text: 'Deck: top flange' });
  if (web) out.push({ at: web, text: 'Side: web' });
  if (bottom) out.push({ at: bottom, text: 'Bottom: bottom flange' });
  return out;
};

export function beamLens(model: ShipModel): Lens {
  const na = neutralAxisY(model);
  const pct = Math.round((na / model.dims.D) * 100);
  return {
    colorOf: (id) => {
      const r = beamRole(id);
      return r ? BEAM_COLORS[r] : null;
    },
    labelOf: () => null,
    na,
    tags: beamTags(model),
    caption: `Neutral axis ${na.toFixed(1)} m above the keel, ${pct}% of the depth (worked out from this model's steel)`,
    legend: [
      { key: 'top', label: 'Top flange', color: BEAM_COLORS.top },
      { key: 'bottom', label: 'Bottom flange', color: BEAM_COLORS.bottom },
      { key: 'web', label: 'Web (sides)', color: BEAM_COLORS.web },
    ],
  };
}

// ---------------- How loads flow ----------------

export interface LoadStep {
  ids: string[];
  title: string;
  text: string;
}

const HULL_GIRDER: LoadStep = {
  ids: [],
  title: 'The hull girder',
  text: 'The bulkheads hand the load to the deck, bottom and sides, and the whole hull carries it as one long beam. On the model: deck = top flange, bottom = bottom flange, sides = web, with the neutral axis dashed. The next lesson looks at this beam closely.',
};

const LONGI_PATH = (webs: string, stringers: string): LoadStep[] => [
  { ids: ['side-shell'], title: 'Side shell plating', text: 'Takes the water pressing on the side of the ship.' },
  {
    ids: ['side-longis'],
    title: 'Side longitudinals',
    text: 'Hold the plate up between them, like joists under floorboards, and carry the load fore and aft to the web frames.',
  },
  { ids: [webs], title: 'Vertical webs', text: 'The web frames collect the load from every longitudinal, one ring every few metres.' },
  { ids: [stringers], title: 'Side stringers', text: 'Brace the webs and share the load sideways along the ship.' },
  { ids: ['transverse-bulkhead'], title: 'Transverse bulkheads', text: 'Take the load at each end of the tank or hold, and pass it into the deck, bottom and sides.' },
  HULL_GIRDER,
];

/** Sea pressure on the side, step by step, for each ship's framing. */
export const LOAD_PATHS: Record<ShipTypeId, LoadStep[]> = {
  tanker: LONGI_PATH('wing-vertical-web', 'wing-stringers'),
  container: LONGI_PATH('side-web', 'side-stringers'),
  gas: LONGI_PATH('side-web', 'side-stringers'),
  bulk: [
    { ids: ['side-shell'], title: 'Side shell plating', text: 'Takes the water pressing on the side of the ship.' },
    {
      ids: ['hold-frames'],
      title: 'Side frames',
      text: 'This single-skin side is framed the other way: upright frames, close together, hold the plate up and carry the load up and down.',
    },
    {
      ids: ['topside-transverse', 'hopper-transverse'],
      title: 'Topside and hopper tanks',
      text: 'Each frame is bracketed into the tank above and the tank below. Their webs pass the load into these strong boxes.',
    },
    { ids: ['transverse-bulkhead'], title: 'Transverse bulkheads', text: 'Take the load at each end of the hold, and pass it into the deck, bottom and sides.' },
    HULL_GIRDER,
  ],
  osv: [
    { ids: ['side-shell'], title: 'Side shell plating', text: 'Takes the water pressing on the side of the ship.' },
    { ids: ['side-frames'], title: 'Side frames', text: 'Upright frames, close together, hold the plate up and carry the load up and down to the deck and bottom.' },
    { ids: ['web-frames'], title: 'Web frames', text: 'Deeper frames every few frames take more of the load and stiffen the ring.' },
    { ids: ['transverse-bulkhead'], title: 'Transverse bulkheads', text: 'Take the load at the ends of each space, and pass it into the deck, bottom and sides.' },
    HULL_GIRDER,
  ],
};

export const LOAD_COLORS = { now: '#ffc400', done: '#4f6d8a', later: '#9fb3c4' };

/** Parts that stand for the deck and the bottom when the load reaches the hull girder. */
const FLANGE_TOP = ['deck-plating', 'main-deck', 'trunk-deck'];
const FLANGE_BOTTOM = ['bottom-shell'];

export function loadLens(ship: ShipTypeId, step: number, model: ShipModel): Lens {
  const steps = LOAD_PATHS[ship];
  const stepOf = new Map<string, number>();
  steps.forEach((s, i) => s.ids.forEach((id) => stepOf.set(id, i)));
  const last = step === steps.length - 1;
  const has = (id: string) => !!model.anchors[id];

  // Arrows: sea onto the side shell, then from each step to the next, up to the step on screen.
  const arrows: NonNullable<Lens['arrows']> = [{ to: steps[0].ids[0], sea: true, active: step === 0 }];
  for (let i = 1; i <= step; i++) {
    const from = steps[i - 1].ids[0];
    const tos = i === steps.length - 1 ? [FLANGE_TOP.find(has), FLANGE_BOTTOM.find(has)] : steps[i].ids;
    for (const to of tos) if (to && has(from) && has(to)) arrows.push({ from, to, active: i === step });
  }

  if (last) {
    // The hull girder: colour the hull as a beam, with its neutral axis.
    const beam = beamLens(model);
    return {
      ...beam,
      arrows,
      caption: 'The whole hull carries the load as one beam: deck and bottom are its flanges',
      legend: [...(beam.legend ?? []), { key: 'arrow', label: 'Load path', color: '#1c2b36' }],
    };
  }
  return {
    colorOf: (id) => {
      const i = stepOf.get(id);
      if (i === undefined) return null;
      return i === step ? LOAD_COLORS.now : i < step ? LOAD_COLORS.done : LOAD_COLORS.later;
    },
    labelOf: (id) => {
      const i = stepOf.get(id);
      return i === undefined ? null : String(i + 1);
    },
    labelBgOf: (id) => (stepOf.get(id) === step ? LOAD_COLORS.now : '#1c2b36'),
    labelFgOf: (id) => (stepOf.get(id) === step ? '#1c2b36' : '#ffffff'),
    arrows,
    caption: `Step ${step + 1}: ${steps[step].title.toLowerCase()}`,
    legend: [
      { key: 'now', label: 'This step', color: LOAD_COLORS.now },
      { key: 'done', label: 'Steps already done', color: LOAD_COLORS.done },
      { key: 'later', label: 'Steps still to come', color: LOAD_COLORS.later },
      { key: 'arrow', label: 'Load path (arrows)', color: '#1c2b36' },
    ],
  };
}
