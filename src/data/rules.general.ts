// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import type { Rule } from './types';

export const EDITION_2026: any = '';

export const GENERAL_RULES: Rule[] = [] as unknown as Rule[];
