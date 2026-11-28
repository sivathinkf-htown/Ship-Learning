// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { ShipTypeId, Source } from './types';

export type Grade = 'GOOD' | 'FAIR' | 'POOR';

export interface YearlyRule {
  who: string;
  rows: { grade: Grade; answer: string; level: 'no' | 'some' | 'yes' }[];
  notes: string[];
  source: Source;
}

export interface LocalKind {
  id: 'pitting' | 'grooving' | 'edge';
  name: string;
  plain: string;
  source: Source;
}

export const COATING_GRADES: { grade: Grade; color: string; plain: string }[] = [] as unknown as { grade: Grade; color: string; plain: string }[];

export const COATING_GRADES_SOURCE: any = undefined;

export const HARD_COATING: any = undefined;

export const YEARLY: Record<'tanker' | 'bulk' | 'other', YearlyRule> = undefined as unknown as Record<'tanker' | 'bulk' | 'other', YearlyRule>;

export function yearlyFor(_a0: ShipTypeId): any {
  return undefined as unknown as any;
}

export const INTERMEDIATE_BALLAST: any = undefined;

export const LOCAL_KINDS: LocalKind[] = [] as unknown as LocalKind[];

export const LOCAL_NON_CSR: any = undefined;

export function csrLocalLimits(_a0: number, _a1: number, _a2: number): any {
  return undefined as unknown as any;
}

export const CSR_LOCAL: Record<'tanker' | 'bulk', { rules: { name: string; plain: string }[]; sources: Source[] }> = undefined as unknown as Record<'tanker' | 'bulk', { rules: { name: string; plain: string }[]; sources: Source[] }>;
