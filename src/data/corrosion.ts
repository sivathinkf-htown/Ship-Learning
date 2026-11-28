// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Source } from './types';
import { type RowId, type WastageTable } from './wastage';

export interface PartRow {
  row: RowId;
  /** Our reading of the table where it is not word-for-word (shown to the user). */
  interpretation?: string;
  /** Extra limit that applies to part of this member (e.g. outermost strake). */
  alsoRow?: { row: RowId; where: string };
}

export interface SuspectReason {
  text: string;
  source: Source;
}

export interface CorrosionConfig {
  table: WastageTable;
  /** Table columns that apply to this ship type, in display order. */
  columnIds: string[];
  defaultColumn: string;
  csrApplies: boolean;
  parts: Record<string, PartRow>;
  suspect: Record<string, SuspectReason[]>;
  /** Members exposed to corrosion on both faces (reach % limits sooner). */
  bothSides: string[];
  csrCriteria?: Source;
  /** Parts in the "top" and "bottom" of the transverse section, for the whole-hull average check. */
  zones: Zones;
  flangeRule?: boolean;
}

export interface Zones {
  topPlates: string[];
  topInternals: string[];
  bottomPlates: string[];
  bottomInternals: string[];
}

export const AVERAGE_SRC: Source = undefined as unknown as Source;

export const FLANGE_SRC: Source = undefined as unknown as Source;

export const ANNUAL_SUSPECT_SRC: Source = undefined as unknown as Source;

export const SUSPECT_DEF_SRC: Source = undefined as unknown as Source;

export const SUSPECT_SRC: Source = undefined as unknown as Source;

export const RATES_SRC: Source = undefined as unknown as Source;

export const SUBSTANTIAL_SRC: Source = undefined as unknown as Source;

export const SUBSTANTIAL_EXAMPLE_SRC: Source = undefined as unknown as Source;

export const CSR_CRITERIA_SRC: Source = undefined as unknown as Source;

export const CSR_CRITERIA_BC_SRC: Source = undefined as unknown as Source;

export const TANKER_CORROSION: CorrosionConfig = { defaultColumn: '', columnIds: [], rows: {}, suspect: [], csrApplies: false } as unknown as CorrosionConfig;

export const BULK_CORROSION: CorrosionConfig = { defaultColumn: '', columnIds: [], rows: {}, suspect: [], csrApplies: false } as unknown as CorrosionConfig;

export const CONTAINER_CORROSION: CorrosionConfig = { defaultColumn: '', columnIds: [], rows: {}, suspect: [], csrApplies: false } as unknown as CorrosionConfig;

export const GAS_CORROSION: CorrosionConfig = { defaultColumn: '', columnIds: [], rows: {}, suspect: [], csrApplies: false } as unknown as CorrosionConfig;

export const OSV_CORROSION: CorrosionConfig = { defaultColumn: '', columnIds: [], rows: {}, suspect: [], csrApplies: false } as unknown as CorrosionConfig;
