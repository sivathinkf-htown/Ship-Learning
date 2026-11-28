// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import { type SurveyPage } from '../data/howItWorks';
import type { ShipDef } from '../data/ships';
import type { ShipTypeId } from '../data/types';

export type SurveyMode = SurveyPage;

export function SurveysPanel(_a0: {
  step: number;
  setStep: (n: number) => void;
  onGoTo: (topic: 'tm' | 'corrosion' | 'local' | 'structures') => void;
  mode: SurveyMode;
  surveyNo: number;
  setSurveyNo: (n: number) => void;
  ship: ShipDef;
  onPickShip: (id: ShipTypeId) => void;
}): null {
  return null;
}
