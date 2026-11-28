// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Lens } from '../components/ShipViewer';
import { type TmFormId, type TmSet } from '../data/tm';

export type TmSelection = 'all' | TmFormId;

export function tmLens(_a0: TmSet | null, _a1: TmSelection): Lens {
  return undefined as unknown as Lens;
}
