// Kinds of structure, one tag each, across all ship types: names, where they sit, which 3D parts
// carry them. Plain structure only, so the Learn side (search, part panels) can use it.

import type { ShipDef } from './ships';
import type { ShipTypeId } from './types';

export type SectionId = 'shell' | 'deck' | 'inner' | 'longBhd' | 'transBhd' | 'longis' | 'girders' | 'webs' | 'hatch' | 'other';

export const SECTIONS: { id: SectionId; name: string }[] = [
  { id: 'shell', name: 'Outer shell' },
  { id: 'deck', name: 'Decks' },
  { id: 'inner', name: 'Inner hull' },
  { id: 'longBhd', name: 'Longitudinal bulkheads' },
  { id: 'transBhd', name: 'Transverse bulkheads' },
  { id: 'longis', name: 'Longitudinals (stiffeners)' },
  { id: 'girders', name: 'Girders and stringers' },
  { id: 'webs', name: 'Web frames, floors and frames' },
  { id: 'hatch', name: 'Hatches' },
  { id: 'other', name: 'Not in the 3D blocks yet' },
];


export interface StructureType {
  /** Fixed tag for tagging 3D parts (snake_case). Never change once handed to developers. */
  tag: string;
  label: string;
  section: SectionId;
  /** Part ids that carry this tag (same id on every ship unless listed per ship). */
  parts: string[];
  /** Ship-specific part ids. */
  perShip?: Partial<Record<ShipTypeId, string[]>>;
  note?: string;
}

export const STRUCTURES: StructureType[] = [
  // Outer shell
  { tag: 'keel', label: 'Keel plate', section: 'shell', parts: ['keel'] },
  { tag: 'bottom_shell', label: 'Bottom shell plating', section: 'shell', parts: ['bottom-shell'] },
  { tag: 'bilge_plating', label: 'Bilge plating', section: 'shell', parts: ['bilge'] },
  { tag: 'side_shell', label: 'Side shell plating', section: 'shell', parts: ['side-shell'] },
  { tag: 'sheerstrake', label: 'Sheerstrake', section: 'shell', parts: ['sheerstrake'] },
  { tag: 'bulwark', label: 'Bulwark', section: 'shell', parts: ['bulwark'] },
  // Decks
  { tag: 'deck_plating', label: 'Strength (main) deck plating', section: 'deck', parts: ['deck-plating', 'main-deck'] },
  { tag: 'stringer_plate', label: 'Deck stringer plate', section: 'deck', parts: ['stringer-plate'] },
  { tag: 'cross_deck', label: 'Deck between hatches (cross deck)', section: 'deck', parts: ['cross-deck'] },
  { tag: 'trunk_deck', label: 'Trunk deck', section: 'deck', parts: ['trunk-deck'] },
  { tag: 'trunk_side', label: 'Trunk side', section: 'deck', parts: ['trunk-side'] },
  // Inner hull
  { tag: 'inner_bottom', label: 'Inner bottom (tank top) plating', section: 'inner', parts: ['inner-bottom'] },
  { tag: 'hopper_plating', label: 'Hopper / lower chamfer plating', section: 'inner', parts: ['hopper', 'lower-chamfer'] },
  { tag: 'inner_side', label: 'Inner side plating', section: 'inner', parts: ['inner-side'] },
  { tag: 'topside_slope', label: 'Topside slope / upper chamfer plating', section: 'inner', parts: ['topside-slope', 'upper-chamfer'] },
  { tag: 'torsion_box', label: 'Torsion box (passage deck)', section: 'inner', parts: ['torsion-box'] },
  // Longitudinal bulkheads
  { tag: 'long_bhd_top_strake', label: 'Longitudinal bulkhead: top strake', section: 'longBhd', parts: ['lb-top-strake'] },
  { tag: 'long_bhd_plating', label: 'Longitudinal bulkhead plating', section: 'longBhd', parts: ['lb-plating', 'long-bulkhead'] },
  { tag: 'long_bhd_bottom_strake', label: 'Longitudinal bulkhead: bottom strake', section: 'longBhd', parts: ['lb-bottom-strake'] },
  // Transverse bulkheads
  { tag: 'transverse_bulkhead', label: 'Transverse bulkhead', section: 'transBhd', parts: ['transverse-bulkhead'] },
  // Longitudinals
  { tag: 'deck_longitudinal', label: 'Deck longitudinals', section: 'longis', parts: ['deck-longis'] },
  { tag: 'sheerstrake_longitudinal', label: 'Sheerstrake longitudinals', section: 'longis', parts: ['sheerstrake-longis'] },
  { tag: 'side_longitudinal', label: 'Side shell longitudinals', section: 'longis', parts: ['side-longis'] },
  { tag: 'bilge_longitudinal', label: 'Bilge longitudinals', section: 'longis', parts: ['bilge-longis'] },
  { tag: 'bottom_longitudinal', label: 'Bottom longitudinals', section: 'longis', parts: ['bottom-longis'] },
  { tag: 'inner_bottom_longitudinal', label: 'Inner bottom longitudinals', section: 'longis', parts: ['inner-bottom-longis'] },
  { tag: 'hopper_longitudinal', label: 'Hopper longitudinals', section: 'longis', parts: ['hopper-longis'] },
  { tag: 'chamfer_longitudinal', label: 'Chamfer longitudinals', section: 'longis', parts: ['chamfer-longis'] },
  { tag: 'topside_slope_longitudinal', label: 'Topside slope longitudinals', section: 'longis', parts: ['topside-slope-longis'] },
  { tag: 'inner_side_longitudinal', label: 'Inner side longitudinals', section: 'longis', parts: ['inner-side-longis'] },
  { tag: 'long_bhd_longitudinal', label: 'Longitudinal bulkhead longitudinals', section: 'longis', parts: ['lb-longis'] },
  { tag: 'bulkhead_stiffener', label: 'Bulkhead stiffeners', section: 'longis', parts: ['bulkhead-stiffeners'] },
  // Girders and stringers
  { tag: 'bottom_girder', label: 'Bottom girders', section: 'girders', parts: ['bottom-girders'] },
  { tag: 'deck_girder', label: 'Deck girders', section: 'girders', parts: ['deck-girders'] },
  { tag: 'side_stringer', label: 'Side stringers / horizontal girders', section: 'girders', parts: ['side-stringers', 'wing-stringers'] },
  // Web frames, floors, frames
  { tag: 'floor', label: 'Double bottom floors', section: 'webs', parts: ['db-floor'] },
  { tag: 'deck_transverse', label: 'Deck transverses', section: 'webs', parts: ['deck-transverse'] },
  {
    tag: 'side_web_frame',
    label: 'Side / wing web frames',
    section: 'webs',
    parts: ['wing-vertical-web', 'side-web', 'web-frames'],
    note: 'On the OSV this part also includes the deck transverses.',
  },
  { tag: 'long_bhd_vertical_web', label: 'Longitudinal bulkhead vertical webs', section: 'webs', parts: ['lb-vertical-web'] },
  { tag: 'topside_transverse', label: 'Topside tank transverses', section: 'webs', parts: ['topside-transverse'] },
  { tag: 'hopper_transverse', label: 'Hopper tank transverses', section: 'webs', parts: ['hopper-transverse'] },
  { tag: 'side_frame', label: 'Hold frames / side frames', section: 'webs', parts: ['hold-frames', 'side-frames'] },
  { tag: 'cell_guide', label: 'Cell guides', section: 'webs', parts: ['cell-guides'] },
  // Hatches
  { tag: 'hatch_coaming', label: 'Hatch coamings', section: 'hatch', parts: ['hatch-coaming'] },
  { tag: 'hatch_cover', label: 'Hatch covers', section: 'hatch', parts: ['hatch-cover'] },
  // On the ship, not in the block
  {
    tag: 'superstructure_deck',
    label: 'Forecastle, poop and bridge decks',
    section: 'other',
    parts: [],
    note: 'Not in the mid-ship blocks, so nothing to highlight.',
  },
];

export const STRUCTURE_BY_TAG = Object.fromEntries(STRUCTURES.map((s) => [s.tag, s])) as Record<string, StructureType>;

/** Parts of this ship that carry the tag. */
export function membersOn(st: StructureType, ship: ShipDef): string[] {
  const ids = st.perShip?.[ship.id] ?? st.parts;
  return ship.parts.filter((p) => ids.includes(p.id)).map((p) => p.id);
}

/** The tag of a part on this ship (every part has exactly one). */
export function tagOfPart(ship: ShipDef, partId: string): string | null {
  return STRUCTURES.find((s) => membersOn(s, ship).includes(partId))?.tag ?? null;
}
