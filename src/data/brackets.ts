// Bracket types for the Section library. Brackets have no catalogue sizes: class design rules
// size each one from the members it joins. Plain-English text, all 'draft' until reviewed.

export interface BracketType {
  id: string;
  name: string;
  /** What it does. */
  does: string;
  /** What sets its size. */
  sizedBy: string;
  /** Where cracks usually start (shown as orange dots on the drawing). */
  cracks: string;
  status: 'draft' | 'reviewed';
}

export const BRACKETS: BracketType[] = [
  {
    id: 'end',
    name: 'End (knee / beam) bracket',
    does: 'Joins the end of a stiffener to another member, e.g. a side frame to a deck beam, so bending passes from one to the other instead of stopping at a weak corner.',
    sizedBy: 'Arm lengths a and b, and plate thickness t, worked out from the size of the stiffeners it joins.',
    cracks: 'At the two toes, where the bracket ends on each member.',
    status: 'draft',
  },
  {
    id: 'flanged',
    name: 'Flanged bracket',
    does: 'A large bracket with a flange (or face flat) along its free edge, so the long thin edge does not buckle.',
    sizedBy: 'Arms a and b, thickness t, and flange width f. Rules ask for a flange once the free edge gets long.',
    cracks: 'At the toes, and where the flange ends.',
    status: 'draft',
  },
  {
    id: 'soft',
    name: 'Soft-toe bracket',
    does: 'The toes are tapered and curved so load fades in gently instead of stopping at a sharp point. Used where fatigue (cracking from repeated loads) is a risk.',
    sizedBy: 'Arms, thickness, and the toe height and taper.',
    cracks: 'Far less likely than a hard toe. That is the point of it.',
    status: 'draft',
  },
  {
    id: 'tripping',
    name: 'Tripping bracket',
    does: 'Braces a stiffener or girder flange so it cannot twist over sideways ("trip") when it is squeezed.',
    sizedBy: 'Spacing along the member and the size of the flange it holds.',
    cracks: 'At its toe on the plating, e.g. on corrugated bulkheads and deck girders.',
    status: 'draft',
  },
  {
    id: 'docking',
    name: 'Docking bracket',
    does: 'Extra brackets in the double bottom that stiffen it locally where the ship rests on the keel blocks in dry dock.',
    sizedBy: 'Docking loads and where the blocks sit.',
    cracks: 'Not usually a crack spot. Look for buckling of nearby plating after docking.',
    status: 'draft',
  },
  {
    id: 'backing',
    name: 'Backing bracket',
    does: 'Fitted on the other side of a plate, lined up with a bracket, so the load carries straight through instead of bending the plate.',
    sizedBy: 'Lines up with, and usually matches, the bracket it backs.',
    cracks: 'If missing or out of line, cracks start in the plate between the two.',
    status: 'draft',
  },
];

export const BRACKET_SOURCES = [
  'Wärtsilä Encyclopedia of Ship Technology (tripping and docking bracket definitions)',
  'Ship Structure Committee report SSC-331, Design guide for ship structural details (where cracks start)',
  'ASTM F1455, Standard guide for selection of structural details for ship construction',
];
