import { buildBulk } from '../model/bulk';
import type { ShipModel } from '../model/builder';
import { buildContainer } from '../model/container';
import { buildGas } from '../model/gas';
import { buildOsv } from '../model/osv';
import { buildTanker } from '../model/tanker';
import { BULK_CORROSION, CONTAINER_CORROSION, GAS_CORROSION, OSV_CORROSION, TANKER_CORROSION, type CorrosionConfig } from './corrosion';
import { BULK_PARTS, CONTAINER_PARTS, GAS_PARTS, OSV_PARTS } from './parts.ships';
import { TANKER_PARTS } from './parts.tanker';
import { BULK_TM, TANKER_TM, type TmSet } from './tm';
import type { Part, ShipTypeId } from './types';

export interface ShipDef {
  id: ShipTypeId;
  name: string;
  /** Short name for table headings. */
  short: string;
  /** Plain-English "what is this ship" for the Learn tab. */
  about: string[];
  build: () => ShipModel;
  parts: Part[];
  tm: TmSet | null;
  corrosion: CorrosionConfig;
}

export const SHIPS: ShipDef[] = [
  {
    id: 'tanker',
    name: 'Oil tanker (double hull)',
    short: 'Tanker',
    about: [
      'Carries crude oil or products in large liquid tanks.',
      'Double hull: a second skin (inner bottom and inner side) keeps oil away from the outer shell, with ballast tanks in between.',
      'Long, stiffened by longitudinals; a centreline bulkhead splits the cargo space into port and starboard tanks.',
    ],
    build: buildTanker,
    parts: TANKER_PARTS,
    tm: TANKER_TM,
    corrosion: TANKER_CORROSION,
  },
  {
    id: 'bulk',
    name: 'Bulk carrier (single skin)',
    short: 'Bulker',
    about: [
      'Carries loose dry cargo such as iron ore, coal and grain, poured straight into the holds.',
      'Triangular topside and hopper tanks in each hold make the cargo settle into a stable shape and hold ballast water.',
      'The hold side is a single skin stiffened by hold frames. Big hatches on deck, closed by steel hatch covers.',
    ],
    build: buildBulk,
    parts: BULK_PARTS,
    tm: BULK_TM,
    corrosion: BULK_CORROSION,
  },
  {
    id: 'container',
    name: 'Container ship',
    short: 'Container',
    about: [
      'Carries standard containers stacked in box-shaped holds and on the hatch covers.',
      'The deck is almost all opening, so the ship is weak in twisting: a closed "torsion box" in each side and a tall continuous hatch coaming make up for it.',
      'Double bottom and double side, used for ballast and fuel. Cell guides hold the container stacks in place.',
    ],
    build: buildContainer,
    parts: CONTAINER_PARTS,
    tm: null,
    corrosion: CONTAINER_CORROSION,
  },
  {
    id: 'gas',
    name: 'Gas carrier (membrane LNG)',
    short: 'LNG',
    about: [
      'Carries liquefied natural gas at about −162 °C.',
      'Membrane type: the hull itself is the tank structure. A thin stainless or Invar membrane plus insulation lines the inner hull (not shown).',
      'Upper and lower chamfers give the tank an octagon-like shape that reduces sloshing; a raised trunk deck sits on top.',
    ],
    build: buildGas,
    parts: GAS_PARTS,
    tm: null,
    corrosion: GAS_CORROSION,
  },
  {
    id: 'osv',
    name: 'Offshore supply vessel (under 90 m)',
    short: 'OSV',
    about: [
      'A small workboat that supplies offshore rigs: deck cargo (pipes, containers) plus liquids in tanks below (fuel, water, drilling mud).',
      'Under 90 m long: a small, hard-working ship built for heavy deck loads.',
      'Heavy open cargo deck, single side with close-spaced frames, shallow double bottom.',
    ],
    build: buildOsv,
    parts: OSV_PARTS,
    tm: null,
    corrosion: OSV_CORROSION,
  },
];

const cache = new Map<ShipTypeId, ShipModel>();
/** Build each ship model once and reuse it. */
export function modelFor(ship: ShipDef): ShipModel {
  if (!cache.has(ship.id)) cache.set(ship.id, ship.build());
  return cache.get(ship.id)!;
}
