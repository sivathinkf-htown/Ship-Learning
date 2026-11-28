// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { ShipTypeId, Source } from './types';

export interface ExtentItem {
  text: string;
  ids: string[];
}

export interface SurveyExtent {
  /** Close-up survey: members examined within hand's reach. */
  closeUp: ExtentItem[];
  /** Thickness measurement. */
  gauging: ExtentItem[];
  /** Transverse sections to gauge (0 = none required). */
  sections: number;
  sources: Source[];
}

export const SURVEY_NUMBERS: any = undefined;

export const SURVEY_EXTENT: Partial<Record<ShipTypeId, SurveyExtent[]>> = undefined as unknown as Partial<Record<ShipTypeId, SurveyExtent[]>>;

export const EXTENT_NOTE: any = undefined;
