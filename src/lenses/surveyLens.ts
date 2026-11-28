// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Lens } from '../components/ShipViewer';
import type { StepLens } from '../data/howItWorks';
import type { Part, ShipTypeId } from '../data/types';

export function surveyLens(_a0: StepLens, _a1: ShipTypeId, _a2: Part[]): Lens | undefined {
  return undefined as unknown as Lens | undefined;
}

export function extentLens(_a0: ShipTypeId, _a1: number): Lens | undefined {
  return undefined as unknown as Lens | undefined;
}
