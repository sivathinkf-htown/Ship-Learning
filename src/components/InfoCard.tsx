// Part 7 (ABS Rules) side of the app: kept in a private repository, because it summarises
// copyrighted class rules. This stand-in has the same exports, types and signatures but no data,
// so the shared code builds; the public app runs with SHOW_RULES = false and never shows it.
import { createContext } from 'react';
import { type ShipDef } from '../data/ships';
import type { Part } from '../data/types';

export interface CardProps {
  ship: ShipDef;
  target: InfoTarget;
  onClose: () => void;
  onOpenLearn: (shipId: ShipDef['id'], partId: string) => void;
}

export interface InfoTarget {
  partId?: string;
  tag?: string;
}

export function InfoButton(_a0: { target: InfoTarget; name: string; withText?: boolean }): null {
  return null;
}

export function resolveInfo(_a0: ShipDef, _a1: InfoTarget): { tag: string | null; part: Part | null; onShip: ShipDef | null } {
  return undefined as unknown as { tag: string | null; part: Part | null; onShip: ShipDef | null };
}

export function InfoCard(_a0: CardProps): null {
  return null;
}

export function PartChip(_a0: { id: string; name: string; onPick: (id: string) => void }): null {
  return null;
}

export const InfoContext = createContext<((t: InfoTarget) => void) | null>(null);

export function IconInfoSmall(): null {
  return null;
}
