// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Source } from './types';

export interface CycleItem {
  id: 'annual' | 'intermediate' | 'special' | 'drydock';
  name: string;
  plain: string;
  source: Source;
}

export type StepLens = 'closeup' | 'gauging' | 'ballast' | null;

export interface SurveyStep {
  title: string;
  plain: string[];
  /** What the model shows for this step. */
  lens: StepLens;
  goTo?: 'tm' | 'corrosion';
  sources: Source[];
}

export type SurveyPage = 'cycle' | 'steps' | 'coating' | 'age';

export const CYCLE: CycleItem[] = [] as unknown as CycleItem[];

export const ESP_NOTE: any = undefined;

export const SURVEY_STEPS: SurveyStep[] = [{ title: '', plain: [], lens: null, sources: [] }] as unknown as SurveyStep[];

export const SURVEY_PAGES: { id: SurveyPage; title: string }[] = [{ id: 'cycle', title: '' }] as unknown as { id: SurveyPage; title: string }[];

export const COATING_INTRO: any = undefined;
