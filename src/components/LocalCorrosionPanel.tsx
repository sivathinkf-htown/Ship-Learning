// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Lens } from './ShipViewer';
import type { Construction, Part, ShipTypeId } from '../data/types';

export function localLens(_a0: Part[]): Lens {
  return undefined as unknown as Lens;
}

export function LocalCorrosionPanel(_a0: { ship: ShipTypeId; construction: Construction }): null {
  return null;
}
