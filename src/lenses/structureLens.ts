// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Lens } from '../components/ShipViewer';
import type { ShipDef } from '../data/ships';
import { tagOfPart } from '../data/structures';
import type { Construction } from '../data/types';

export type RefView = 'both' | 'tm' | 'corr';

export function structureLens(_a0: ShipDef, _a1: RefView, _a2: string | null, _a3: Construction): Lens {
  return undefined as unknown as Lens;
}

export { tagOfPart };
