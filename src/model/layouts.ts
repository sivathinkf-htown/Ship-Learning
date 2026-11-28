// Whole-ship compartment layouts, one per ship type. Each compartment is one or more
// "volumes": a midship section polygon swept between two stations (s = 0 stern, 1 bow).
// Proportions are typical, not taken from any real ship. Section sizes match the mid-ship blocks.

import type { ShipTypeId } from '../data/types';
import { BULK } from './bulk';
import { CONTAINER } from './container';
import { GAS } from './gas';
import { OSV } from './osv';
import { DIM as TANKER } from './tanker';
import { between, box, clipBelow, hullStbd, mirrorClose, mirrorPoly, type HullForm } from './hullForm';
import type { V2 } from './geom';

export interface LoftVolume {
  kind?: 'loft';
  comp: string;
  s0: number;
  s1: number;
  poly: V2[];
  /** Follow the hull taper (default true). */
  taper?: boolean;
}
/** Upright cylinder (e.g. OSV dry bulk tanks). */
export interface CylVolume {
  kind: 'cyl';
  comp: string;
  s: number;
  x: number;
  r: number;
  y0: number;
  y1: number;
}
export type Volume = LoftVolume | CylVolume;

export interface ShipLayout {
  form: HullForm;
  /** Outer hull section, starboard, deck edge → keel (unpadded). */
  hull: V2[];
  volumes: Volume[];
  /** The compartment the mid-ship block is cut from, and the station of its centre. */
  block: { comp: string; s: number };
}

/** Split [s0, s1] into n equal tanks. Returns [start, end] pairs from aft to forward. */
const split = (s0: number, s1: number, n: number, gap = 0): [number, number][] => {
  const len = (s1 - s0 - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => [s0 + i * (len + gap), s0 + i * (len + gap) + len] as [number, number]);
};

// ---------------------------------------------------------------- Oil tanker
function tanker(): ShipLayout {
  const { half, D, DB, W, R, hopperKnuckleX: hk, hopperTopY: hTop } = TANKER;
  const xi = half - W;
  const hull = hullStbd(half, D, R);
  const full = mirrorClose(hull);
  const cargoStbd: V2[] = [[xi, D], [xi, hTop], [hk, DB], [0, DB]];
  const cargo = mirrorClose(cargoStbd);
  const ballast = between(hull, cargoStbd);
  const tanks = split(0.225, 0.895, 6); // aft → forward: CT6 ... CT1
  const v: Volume[] = [
    { comp: 'ap', s0: 0, s1: 0.035, poly: full },
    { comp: 'er', s0: 0.035, s1: 0.165, poly: full },
    { comp: 'pr', s0: 0.165, s1: 0.19, poly: full },
    { comp: 'slop', s0: 0.19, s1: 0.225, poly: cargo },
    ...tanks.map(([a, b], i) => ({ comp: `ct${6 - i}`, s0: a, s1: b, poly: cargo })),
    { comp: 'ballast', s0: 0.19, s1: 0.225, poly: ballast },
    ...tanks.map(([a, b]) => ({ comp: 'ballast', s0: a, s1: b, poly: ballast })),
    { comp: 'coff', s0: 0.895, s1: 0.91, poly: full },
    { comp: 'fp', s0: 0.91, s1: 1, poly: full },
    // Deckhouse: four decks, wheelhouse with bridge wings on top, funnel behind.
    { comp: 'acc', s0: 0.03, s1: 0.13, poly: box(-13, 13, D, D + 12) },
    { comp: 'acc', s0: 0.1, s1: 0.13, poly: box(-half + 1.5, half - 1.5, D + 12, D + 15) },
    { comp: 'acc', s0: 0.035, s1: 0.06, poly: box(-3.5, 3.5, D + 12, D + 20), taper: false },
    // Forecastle deck at the bow.
    { comp: 'fp', s0: 0.93, s1: 1, poly: box(-half, half, D, D + 2.5) },
  ];
  const ct3 = tanks[3];
  return {
    form: { L: 250, D, aft: 0.22, fwd: 0.72, transom: 0.62 },
    hull,
    volumes: v,
    block: { comp: 'ct3', s: (ct3[0] + ct3[1]) / 2 },
  };
}

// ---------------------------------------------------------------- Bulk carrier
function bulk(): ShipLayout {
  const { half, D, DB, R, hk, hx, tsY, coamingH } = BULK;
  const hTop = DB + (half - hk);
  const hull = hullStbd(half, D, R);
  const full = mirrorClose(hull);
  const hold = mirrorClose([[hx, D], [half, tsY], [half, hTop], [hk, DB], [0, DB]]);
  const topS: V2[] = [[hx, D], [half, D], [half, tsY]];
  const hopper = between(clipBelow(hull, hTop), [[hk, DB], [0, DB]]);
  const holds = split(0.185, 0.885, 5); // aft → forward: hold 5 ... hold 1
  const v: Volume[] = [
    { comp: 'ap', s0: 0, s1: 0.035, poly: full },
    { comp: 'er', s0: 0.035, s1: 0.17, poly: full },
    { comp: 'fo', s0: 0.17, s1: 0.185, poly: full },
    ...holds.flatMap(([a, b], i) => [
      { comp: `h${5 - i}`, s0: a, s1: b, poly: hold },
      // Hatch coaming and cover over each hold.
      { comp: `h${5 - i}`, s0: a + 0.015, s1: b - 0.015, poly: box(-hx, hx, D, D + coamingH + 0.5) },
      { comp: 'topside', s0: a, s1: b, poly: topS },
      { comp: 'topside', s0: a, s1: b, poly: mirrorPoly(topS) },
      { comp: 'hopper', s0: a, s1: b, poly: hopper },
    ]),
    { comp: 'fp', s0: 0.885, s1: 1, poly: full },
    { comp: 'fcle', s0: 0.92, s1: 1, poly: box(-half, half, D, D + 2.6) },
    { comp: 'acc', s0: 0.03, s1: 0.13, poly: box(-11, 11, D, D + 12) },
    { comp: 'acc', s0: 0.1, s1: 0.13, poly: box(-half + 1, half - 1, D + 12, D + 15) },
    { comp: 'acc', s0: 0.035, s1: 0.06, poly: box(-3, 3, D + 12, D + 19), taper: false },
  ];
  const h3 = holds[2];
  return {
    form: { L: 190, D, aft: 0.22, fwd: 0.74, transom: 0.6 },
    hull,
    volumes: v,
    block: { comp: 'h3', s: (h3[0] + h3[1]) / 2 },
  };
}

// ---------------------------------------------------------------- Container ship
function container(): ShipLayout {
  const { half, D, DB, W, R, coamingH } = CONTAINER;
  const xi = half - W;
  const hull = hullStbd(half, D, R);
  const full = mirrorClose(hull);
  const holdStbd: V2[] = [[xi, D], [xi, DB], [0, DB]];
  const hold = mirrorClose(holdStbd);
  const tanks = between(hull, holdStbd);
  const holds = split(0.165, 0.875, 7); // aft → forward: hold 7 ... hold 1
  const stackTop = D + coamingH + 0.6 + 4 * 2.6; // four tiers on the hatch covers
  const v: Volume[] = [
    { comp: 'ap', s0: 0, s1: 0.03, poly: full },
    { comp: 'er', s0: 0.03, s1: 0.165, poly: full },
    ...holds.flatMap(([a, b], i) => [
      { comp: `h${7 - i}`, s0: a, s1: b, poly: hold },
      { comp: `h${7 - i}`, s0: a + 0.006, s1: b - 0.006, poly: box(-xi, xi, D, D + coamingH + 0.6) },
      { comp: 'stacks', s0: a + 0.008, s1: b - 0.008, poly: box(-xi + 0.4, xi - 0.4, D + coamingH + 0.6, stackTop) },
      { comp: 'dbside', s0: a, s1: b, poly: tanks },
    ]),
    { comp: 'bt', s0: 0.875, s1: 0.91, poly: full },
    { comp: 'fp', s0: 0.91, s1: 1, poly: full },
    { comp: 'fp', s0: 0.93, s1: 1, poly: box(-half, half, D, D + 2.6) },
    // Tall deckhouse so the bridge can see over the deck stacks.
    { comp: 'acc', s0: 0.05, s1: 0.12, poly: box(-12, 12, D, stackTop + 4) },
    { comp: 'acc', s0: 0.095, s1: 0.12, poly: box(-half + 1, half - 1, stackTop + 4, stackTop + 7) },
    { comp: 'acc', s0: 0.035, s1: 0.05, poly: box(-3, 3, D, stackTop + 6), taper: false },
  ];
  const h4 = holds[3];
  return {
    form: { L: 270, D, aft: 0.25, fwd: 0.68, transom: 0.72 },
    hull,
    volumes: v,
    block: { comp: 'h4', s: (h4[0] + h4[1]) / 2 },
  };
}

// ---------------------------------------------------------------- LNG carrier (membrane)
function gas(): ShipLayout {
  const { half, D, DB, W, R, lowKx, lowTopY, upY, trunkX, trunkH } = GAS;
  const xi = half - W;
  const TD = D + trunkH;
  const hull = hullStbd(half, D, R);
  const full = mirrorClose(hull);
  const tankBelowDeck: V2[] = [[trunkX, D], [xi, upY], [xi, lowTopY], [lowKx, DB], [0, DB]];
  const tank = mirrorClose([[trunkX, TD], ...tankBelowDeck]);
  const ballast = between(hull, tankBelowDeck);
  const gap = 0.014;
  const tanks = split(0.185 + gap, 0.88, 4, gap); // aft → forward: tank 4 ... tank 1
  const coffs: [number, number][] = [[0.185, 0.185 + gap], ...tanks.slice(0, -1).map(([, b]) => [b, b + gap] as [number, number])];
  const v: Volume[] = [
    { comp: 'ap', s0: 0, s1: 0.03, poly: full },
    { comp: 'er', s0: 0.03, s1: 0.185, poly: full },
    ...tanks.map(([a, b], i) => ({ comp: `t${4 - i}`, s0: a, s1: b, poly: tank })),
    ...coffs.map(([a, b]) => ({ comp: 'coff', s0: a, s1: b, poly: tank })),
    { comp: 'ballast', s0: 0.185, s1: 0.88, poly: ballast },
    { comp: 'cmr', s0: 0.2, s1: 0.235, poly: box(-8, 8, TD, TD + 5) },
    { comp: 'bt', s0: 0.88, s1: 0.91, poly: full },
    { comp: 'fp', s0: 0.91, s1: 1, poly: full },
    { comp: 'fp', s0: 0.93, s1: 1, poly: box(-half, half, D, D + 2.6) },
    { comp: 'acc', s0: 0.03, s1: 0.13, poly: box(-14, 14, D, D + 13) },
    { comp: 'acc', s0: 0.1, s1: 0.13, poly: box(-half + 1, half - 1, D + 13, D + 16) },
    { comp: 'acc', s0: 0.035, s1: 0.06, poly: box(-3.5, 3.5, D + 13, D + 21), taper: false },
  ];
  const t2 = tanks[2];
  return {
    form: { L: 285, D, aft: 0.22, fwd: 0.72, transom: 0.65 },
    hull,
    volumes: v,
    block: { comp: 't2', s: (t2[0] + t2[1]) / 2 },
  };
}

// ---------------------------------------------------------------- Offshore supply vessel
function osv(): ShipLayout {
  const { half, D, DB, R, lbX } = OSV;
  const hull = hullStbd(half, D, R);
  const full = mirrorClose(hull);
  const db = mirrorClose(clipBelow(hull, DB));
  const centre = box(-lbX, lbX, DB, D);
  // Side tank: between the longitudinal bulkhead and the shell, above the double bottom.
  const sideTank: V2[] = [[lbX, D], ...hull.filter(([, y]) => y > DB), clipBelow(hull, DB)[0], [lbX, DB]];
  const v: Volume[] = [
    { comp: 'ap', s0: 0, s1: 0.05, poly: full },
    { comp: 'thr', s0: 0.05, s1: 0.12, poly: full },
    { comp: 'liquid', s0: 0.12, s1: 0.58, poly: centre },
    { comp: 'fuel', s0: 0.12, s1: 0.58, poly: sideTank },
    { comp: 'fuel', s0: 0.12, s1: 0.58, poly: mirrorPoly(sideTank) },
    { comp: 'dbt', s0: 0.12, s1: 0.66, poly: db },
    { kind: 'cyl', comp: 'drybulk', s: 0.61, x: 4.3, r: 2.2, y0: DB, y1: D - 0.2 },
    { kind: 'cyl', comp: 'drybulk', s: 0.61, x: -4.3, r: 2.2, y0: DB, y1: D - 0.2 },
    { comp: 'er', s0: 0.66, s1: 0.84, poly: full },
    { comp: 'thr', s0: 0.84, s1: 0.89, poly: full },
    { comp: 'fp', s0: 0.89, s1: 1, poly: full },
    // Open cargo deck aft, with a low bulwark line.
    { comp: 'deck', s0: 0.02, s1: 0.6, poly: box(-half + 0.4, half - 0.4, D, D + 0.35) },
    // Accommodation forward, bridge on top with all-round windows.
    { comp: 'acc', s0: 0.62, s1: 0.93, poly: box(-half + 0.6, half - 0.6, D, D + 8.4) },
    { comp: 'acc', s0: 0.72, s1: 0.86, poly: box(-half + 0.6, half - 0.6, D + 8.4, D + 11.4) },
  ];
  return {
    form: { L: 80, D, aft: 0.14, fwd: 0.58, transom: 0.86 },
    hull,
    volumes: v,
    block: { comp: 'liquid', s: 0.35 },
  };
}

export const LAYOUTS: Record<ShipTypeId, () => ShipLayout> = { tanker, bulk, container, gas, osv };

const cache = new Map<ShipTypeId, ShipLayout>();
export function layoutFor(id: ShipTypeId): ShipLayout {
  if (!cache.has(id)) cache.set(id, LAYOUTS[id]());
  return cache.get(id)!;
}
