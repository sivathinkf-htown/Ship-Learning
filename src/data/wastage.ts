// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Source } from './types';

export type RowId =
  | 'deck'
  | 'hatchCoamingBox'
  | 'deckInHatchLine'
  | 'superstructure'
  | 'tweenDeck'
  | 'sheer'
  | 'side'
  | 'bilge'
  | 'bottom'
  | 'ibOuter'
  | 'ibOther'
  | 'lbTop'
  | 'lbBottom'
  | 'lbOther'
  | 'internals'
  | 'topOfTanks'
  | 'boxGirders'
  | 'hatchCovers'
  // Table 2 (vessels under 90 m) uses broader rows:
  | 'u90Deck'
  | 'u90Bottom'
  | 'u90Keel'
  | 'u90Sheer'
  | 'u90Bilge'
  | 'u90Side'
  | 'u90Forecastle'
  | 'u90Internals';

export interface Column {
  id: string;
  /** Short label for chips, e.g. "Contract 2005+". */
  label: string;
  /** Full column heading in plain words. */
  heading: string;
}

export interface Row {
  id: RowId;
  label: string;
  values: (number | null)[];
}

export interface WastageTable {
  id: '1A' | '1B' | '1C' | '2';
  title: string;
  columns: Column[];
  rows: Row[];
  /** Plain-English summary of the table notes that matter for learning. */
  notes: string[];
  source: Source;
}

export function allowance(_a0: WastageTable, _a1: RowId, _a2: string): number | null {
  return undefined as unknown as number | null;
}

export const TABLE_1A: WastageTable = undefined as unknown as WastageTable;

export const TABLE_1B: WastageTable = undefined as unknown as WastageTable;

export const TABLE_1C: WastageTable = undefined as unknown as WastageTable;

export const TABLE_2: WastageTable = undefined as unknown as WastageTable;

export const TABLES: any = undefined;
