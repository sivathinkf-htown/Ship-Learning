// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Source } from './types';

export type TmFormId = string;

export interface TmForm {
  id: TmFormId;
  number: number;
  code: string;
  title: string;
  /** Plain-English: what this form is for. */
  plain: string;
  /** Plain-English: where / how readings are taken. */
  how: string;
  /** Parts in this 3D model that go on this form. */
  partIds: string[];
  /** Extra note shown in the panel (e.g. items not in this model). */
  note?: string;
  color: string;
  source: Source;
}

export interface TmSet {
  /** e.g. "DHT" for double-hull tankers, "BC" for bulk carriers. */
  suffix: string;
  title: string;
  forms: TmForm[];
  tm2i: string[];
  summarySource: Source;
  csrSource: Source;
}

export function formsForPart(_a0: TmSet, _a1: string): TmForm[] {
  return undefined as unknown as TmForm[];
}

export const GENERAL_REPORT_SRC: Source = undefined as unknown as Source;

export const TM_COLORS: any = [];

export const TANKER_TM: TmSet = null as unknown as TmSet;

export const BULK_TM: TmSet = null as unknown as TmSet;

export function formById(_a0: TmSet, _a1: TmFormId): any {
  return undefined as unknown as any;
}
