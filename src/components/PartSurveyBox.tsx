// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { ShipDef } from '../data/ships';
import type { Construction } from '../data/types';

export function PartSurveyBox(_a0: {
  ship: ShipDef;
  partId: string;
  construction: Construction;
  onOpen: (page: 'corrosion' | 'tm' | 'surveys') => void;
}): null {
  return null;
}
