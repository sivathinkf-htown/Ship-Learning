// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { ShipDef } from '../data/ships';
import type { Construction, ShipTypeId } from '../data/types';
import type { RefView } from '../lenses/structureLens';

export interface Props {
  ships: ShipDef[];
  ship: ShipDef;
  view: RefView;
  construction: Construction;
  tag: string | null;
  onPick: (tag: string, shipId?: ShipTypeId) => void;
  /** Column heading tapped: show that ship's model. */
  onPickShip: (shipId: ShipTypeId) => void;
  onPickPart: (partId: string) => void;
}

export function StructurePanel(_a0: Props): null {
  return null;
}
