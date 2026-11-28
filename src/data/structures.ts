// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { ShipDef } from './ships';
import { type TmForm } from './tm';
import type { Construction, Source, ShipTypeId } from './types';
import { type RowId } from './wastage';
import { type StructureType } from './structureTypes';

export interface Extra {
  ships: ShipTypeId[];
  rows: Partial<Record<'1A' | '1B' | '1C' | '2', RowId>>;
}

export type TmStatus = 'covered' | 'not_on_ship' | 'general_report' | 'no_form' | 'not_mapped';

export type CorrStatus = 'covered' | 'not_on_ship' | 'not_in_tables' | 'not_mapped' | 'csr';

export interface CorrLimit {
  /** One value per era column of the ship's table (newer first). */
  values: (number | null)[];
  rowLabel: string;
  /** Extra stricter limit on part of the member (e.g. top strake). */
  also?: { values: (number | null)[]; where: string };
}

export interface Cell {
  onShip: boolean;
  /** True when the structure is on the ship but not in our 3D block. */
  notInModel: boolean;
  parts: string[];
  tm: { status: TmStatus; forms: TmForm[]; source?: Source };
  corr: { status: CorrStatus; limit?: CorrLimit; interp: string[]; source?: Source };
}

export function cellFor(_a0: StructureType, _a1: ShipDef, _a2?: Construction): Cell {
  return undefined as unknown as Cell;
}

export const RULE_NOTE: Record<string, string> = undefined as unknown as Record<string, string>;

export function fmtVals(_a0: (number | null)[]): any {
  return undefined as unknown as any;
}

export const TM_STATUS_TEXT: Record<TmStatus, string> = undefined as unknown as Record<TmStatus, string>;

export const CORR_STATUS_TEXT: Record<CorrStatus, string> = undefined as unknown as Record<CorrStatus, string>;

export { SECTIONS, STRUCTURES, STRUCTURE_BY_TAG, membersOn, tagOfPart } from './structureTypes';

export type { SectionId, StructureType } from './structureTypes';
