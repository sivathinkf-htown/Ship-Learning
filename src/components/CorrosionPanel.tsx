// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import { type CorrosionConfig } from '../data/corrosion';
import type { Construction, Part } from '../data/types';
import { type CorrosionMode } from '../lenses/corrosionLens';

export interface Props {
  cfg: CorrosionConfig;
  mode: CorrosionMode;
  column: string;
  construction: Construction;
  part: Part | null;
  parts: Part[];
  onPickPart: (id: string) => void;
}

export function CorrosionPanel(_a0: Props): null {
  return null;
}
