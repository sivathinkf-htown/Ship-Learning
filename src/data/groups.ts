import type { PartGroup } from './types';

export const GROUPS: { id: PartGroup; name: string; color: string }[] = [
  { id: 'shell', name: 'Outer shell', color: '#4f6d8a' },
  { id: 'deck', name: 'Deck', color: '#9a7b52' },
  { id: 'hatch', name: 'Hatch coamings & covers', color: '#6b7f3a' },
  { id: 'innerHull', name: 'Inner hull', color: '#5f8a6f' },
  { id: 'longBhd', name: 'Centreline bulkhead', color: '#8a5f7a' },
  { id: 'longitudinals', name: 'Longitudinals', color: '#b3bec6' },
  { id: 'girders', name: 'Girders & stringers', color: '#3f8f9a' },
  { id: 'webFrames', name: 'Web frames & floors', color: '#7d8fa3' },
  { id: 'transBhd', name: 'Transverse bulkhead', color: '#a35f4f' },
];

/** Groups that actually appear in a given parts list (for the layer chips). */
export const groupsFor = (parts: { group: PartGroup }[]) => GROUPS.filter((g) => parts.some((p) => p.group === g.id));

export const GROUP_BY_ID = Object.fromEntries(GROUPS.map((g) => [g.id, g])) as Record<
  PartGroup,
  (typeof GROUPS)[number]
>;
