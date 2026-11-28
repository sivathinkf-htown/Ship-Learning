// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Lens } from '../components/ShipViewer';
import type { CorrosionConfig } from '../data/corrosion';
import type { Construction } from '../data/types';

export type CorrosionMode = 'limits' | 'global' | 'suspect' | 'local';

export function partAllowance(_a0: CorrosionConfig, _a1: string, _a2: string): number | null {
  return undefined as unknown as number | null;
}

export function corrosionLens(_a0: CorrosionConfig, _a1: CorrosionMode, _a2: string, _a3: Construction): Lens {
  return undefined as unknown as Lens;
}

export const ZONE_COLORS: any = undefined;

export const PCT_COLORS: Record<number, string> = undefined as unknown as Record<number, string>;

export function pctColor(_a0: number): any {
  return undefined as unknown as any;
}
