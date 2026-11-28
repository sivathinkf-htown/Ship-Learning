// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import { type TmSet } from '../data/tm';
import type { Construction, Part } from '../data/types';
import type { TmSelection } from '../lenses/tmLens';

export interface Props {
  set: TmSet | null;
  shipName: string;
  sel: TmSelection;
  part: Part | null;
  parts: Part[];
  construction: Construction;
  onPickForm: (f: TmSelection) => void;
  onPickPart: (id: string) => void;
}

export function TmPanel(_a0: Props): null {
  return null;
}
