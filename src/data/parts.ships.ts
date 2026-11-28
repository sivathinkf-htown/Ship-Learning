import { TANKER_PARTS } from './parts.tanker';
import type { AbsRef, Part, PartGroup } from './types';

// Parts for the bulk carrier, container ship, gas carrier and offshore supply vessel models.
// Common members reuse the tanker's plain-English text. All descriptions are drafts.

const base = Object.fromEntries(TANKER_PARTS.map((p) => [p.id, p]));

const reuse = (id: string, over: Partial<Part> = {}, from = id): Part => {
  const { abs: _abs, ...rest } = base[from];
  void _abs;
  return { ...rest, id, ...over };
};

const P = (
  id: string,
  name: string,
  group: PartGroup,
  whatItIs: string,
  whatItDoes: string,
  analogy?: string,
  abs?: AbsRef,
): Part => ({ id, name, group, whatItIs, whatItDoes, analogy, abs, status: 'draft' });


export const BULK_PARTS: Part[] = [
  reuse('deck-plating', { whatItIs: 'The strength deck between the hatch coaming and the side. On a bulk carrier the deck is mostly hatch openings, so this strip carries the hull bending.' }),
  reuse('stringer-plate', { }),
  reuse('sheerstrake', { }),
  reuse('side-shell', { whatItIs: 'The single outer side plating. In the cargo hold it is the only wall between cargo and sea (single skin).' }),
  reuse('bilge', { }),
  reuse('bottom-shell', { }),
  reuse('keel', { }),
  P('deck-longis', 'Deck longitudinals', 'longitudinals', 'Stiffeners under the deck, inside the topside tank.', 'Stop the deck plating from buckling and add to deck strength.', 'Stringers under a skin.'),
  P('deck-girders', 'Deck girders', 'girders', 'A deep fore-aft plate under the deck inside the topside tank.', 'Supports the deck longitudinals between the tank transverses.', 'A deep beam under a floor.'),
  P('sheerstrake-longis', 'Sheerstrake longitudinals', 'longitudinals', 'Stiffeners on the inside of the sheerstrake, in the topside tank.', 'Stiffen the top of the side shell.', undefined),
  P('topside-slope', 'Topside tank sloping plating', 'innerHull', 'The sloped plate under each side of the deck, forming the bottom of the triangular topside (ballast) tank.', 'Closes the topside tank and makes the hold self-trimming: bulk cargo slides into the corners instead of leaving gaps.', 'A chamfer that closes a triangular box beam along each side.'),
  P('topside-slope-longis', 'Topside sloping plating longitudinals', 'longitudinals', 'Stiffeners on the tank side of the topside sloping plate.', 'Support the sloping plate between the tank transverses.', undefined),
  P('bottom-longis', 'Bottom longitudinals', 'longitudinals', base['bottom-longis'].whatItIs, base['bottom-longis'].whatItDoes, base['bottom-longis'].analogy),
  P('bottom-girders', 'Bottom girders', 'girders', base['bottom-girders'].whatItIs, base['bottom-girders'].whatItDoes, base['bottom-girders'].analogy),
  P('bilge-longis', 'Bilge longitudinals', 'longitudinals', base['bilge-longis'].whatItIs, base['bilge-longis'].whatItDoes, undefined),
  P('side-longis', 'Side shell longitudinals', 'longitudinals', 'Stiffeners on the side shell inside the topside and hopper tanks (the hold part of the side uses hold frames instead).', 'Carry sea pressure to the tank transverses.', undefined),
  P('inner-bottom', 'Inner bottom plating', 'innerHull', 'The tank top: the floor of the cargo hold, above the double bottom.', 'Takes the full weight of the bulk cargo and the knocks from grabs during unloading.', 'A heavy-duty floor plate over a sandwich.'),
  P('inner-bottom-longis', 'Inner bottom longitudinals', 'longitudinals', 'Stiffeners under the tank top, inside the double bottom.', 'Carry cargo weight to the floors and girders.', undefined),
  P('hopper', 'Hopper side plating', 'innerHull', 'The sloped plate at the lower corner of the hold, forming the hopper (ballast) tank.', 'Guides cargo towards the middle for unloading and makes a strong lower corner.', 'A chamfer at the bottom corner of a box.'),
  P('hopper-longis', 'Hopper side longitudinals', 'longitudinals', 'Stiffeners on the tank side of the hopper plate.', 'Support the hopper plate between the hopper transverses.', undefined),
  P('db-floor', 'Double bottom floors', 'webFrames', 'Vertical plates across the double bottom at each web station, with lightening holes.', 'Support the bottom and tank-top longitudinals and carry the cargo load to the sides.', 'Ribs in a sandwich panel.'),
  P('topside-transverse', 'Topside tank transverses', 'webFrames', 'Triangular webs inside the topside tank at each web station.', 'Support the deck, side and sloping-plate longitudinals and keep the tank in shape.', 'Diaphragms inside a triangular box beam.'),
  P('hopper-transverse', 'Hopper side tank transverses', 'webFrames', 'Webs inside the hopper tank at each web station.', 'Support the hopper, bilge and bottom longitudinals.', 'Diaphragms inside the lower corner box.'),
  P('hatch-coaming', 'Hatch coamings', 'hatch', 'The raised steel rim around each hatch opening, with a flat on top.', 'Keeps water out, supports the hatch cover, and stiffens the deck edge at the big opening.', 'A raised flange around a hole cut in a plate.'),
  P('cross-deck', 'Deck plating between hatches', 'hatch', 'The narrow strip of deck between two hatch openings (cross deck), over the hold bulkhead.', 'Ties the two sides of the ship together across the hatch openings.', 'A cross-tie between the flanges of an open section.'),
  P('hatch-cover', 'Hatch covers', 'hatch', 'Steel lids (pontoons or folding panels) that close each hatch.', 'Keep the hold weathertight and carry green water and deck loads.', 'A stiffened lid on a box.'),
  P('hold-frames', 'Hold frames', 'webFrames', 'Close-spaced vertical frames on the side shell inside the cargo hold, with brackets at top and bottom.', 'Stiffen the single side shell against sea pressure and cargo. They see grab damage and corrosion, so they are checked closely.', 'Ribs on a single-skin wall.'),
  P(
    'transverse-bulkhead',
    'Cargo hold transverse bulkhead',
    'transBhd',
    'The watertight wall between two cargo holds. Real bulk carriers usually have corrugated bulkheads on stools; this model shows a flat stiffened one.',
    base['transverse-bulkhead'].whatItDoes,
    base['transverse-bulkhead'].analogy,
  ),
];

// ---------------- Container ship ----------------
export const CONTAINER_PARTS: Part[] = [
  reuse('deck-plating', { whatItIs: 'The narrow strip of upper deck beside the hatch, on top of the side structure. Most of the deck is hatch opening.' }),
  reuse('stringer-plate'),
  reuse('sheerstrake'),
  reuse('side-shell'),
  reuse('bilge'),
  reuse('bottom-shell'),
  reuse('keel'),
  reuse('inner-bottom', { whatItDoes: 'Floor of the hold where the bottom container stack sits; protects the double-bottom tanks.' }),
  reuse('inner-side', { name: 'Inner side (longitudinal bulkhead)', whatItIs: 'The inner wall of the double side, between the hold and the side tanks.' }),
  P('torsion-box', 'Torsion box (passage deck)', 'girders', 'A horizontal plate inside the top of the double side. With the deck, sheerstrake and inner side it forms a closed box running the length of the hold.', 'Container ships have huge deck openings, so they are weak in twisting. This closed box gives back torsional stiffness.', 'A closed box section added to an open channel so it resists twist.'),
  P('hatch-coaming', 'Continuous hatch coaming', 'hatch', 'A tall, heavy coaming running fore-aft along each side of the hatch.', 'Supports the hatch covers and deck containers, and acts as part of the hull girder because it is continuous.', 'A tall flange on top of the beam that adds section modulus.'),
  P('hatch-cover', 'Hatch cover', 'hatch', 'Large steel pontoon lids over the hold; containers are stacked on top.', 'Close the hold and carry the deck container stacks.', 'A stiffened lid that is also a loaded floor.'),
  reuse('bottom-girders'),
  P('side-stringers', 'Side stringers (stringer decks)', 'girders', 'Horizontal platforms inside the double side.', 'Tie side shell and inner side together, support the side longitudinals, and give access for inspection.', 'Shelves between two skins.'),
  reuse('deck-longis', { whatItIs: 'Stiffeners under the upper deck, inside the torsion box.' }),
  reuse('side-longis'),
  reuse('inner-side-longis', { whatItIs: 'Stiffeners on the inner side, facing into the side tank.' }),
  reuse('bilge-longis'),
  reuse('bottom-longis'),
  reuse('inner-bottom-longis'),
  reuse('db-floor', { name: 'Double bottom floors' }),
  P('side-web', 'Side web frames', 'webFrames', 'Vertical plates across the double side (and the torsion box) at each web station, with access holes.', 'Support the side and inner-side longitudinals and tie the two skins together.', 'Ribs between two skins.'),
  reuse('transverse-bulkhead', { name: 'Transverse bulkhead (between holds)' }),
  P('cell-guides', 'Cell guides', 'webFrames', 'Vertical guide angles in the hold where the corners of each container stack sit.', 'Guide containers into place and hold the stacks in position at sea. Not main hull strength.', 'Locating rails for stacked boxes.'),
];

// ---------------- Membrane LNG carrier ----------------
export const GAS_PARTS: Part[] = [
  P('trunk-deck', 'Trunk deck', 'deck', 'The raised deck on top of the cargo tank, above the main deck.', 'The top of the hull girder over the tanks, and the roof of the tank space.', 'The top flange, raised up on a narrower box.'),
  P('trunk-side', 'Trunk side', 'deck', 'The vertical side wall of the raised trunk, between main deck and trunk deck.', 'Connects the trunk deck to the main deck and helps carry hull bending.', 'The web of the raised part of the box beam.'),
  reuse('deck-plating', { name: 'Main deck plating', whatItIs: 'The main deck outside the trunk, from the trunk side to the ship side.' }),
  reuse('stringer-plate'),
  reuse('sheerstrake'),
  reuse('side-shell'),
  reuse('bilge'),
  reuse('bottom-shell'),
  reuse('keel'),
  reuse('inner-bottom', { whatItDoes: 'Bottom of the cargo tank space; the membrane and insulation sit on it.' }),
  P('lower-chamfer', 'Lower chamfer (hopper)', 'innerHull', 'The sloped inner-hull plate at the lower corner of the tank.', 'Gives the tank its octagon-like shape, which reduces sloshing loads and strengthens the corner.', 'A chamfer on the bottom corner of a box.'),
  reuse('inner-side', { whatItIs: 'The inner wall of the double side, the side wall of the cargo tank.', whatItDoes: 'Supports the membrane and insulation and keeps the cargo away from the outer shell.' }),
  P('upper-chamfer', 'Upper chamfer', 'innerHull', 'The sloped inner-hull plate at the upper corner of the tank, up to the trunk.', 'Shapes the top of the tank to reduce sloshing and forms a strong upper corner.', 'A chamfer on the top corner of a box.'),
  reuse('bottom-girders'),
  P('side-stringers', 'Side stringers', 'girders', 'Horizontal platforms inside the double side.', 'Tie the two skins together and support the side longitudinals.', 'Shelves between two skins.'),
  reuse('deck-longis', { whatItIs: 'Stiffeners under the trunk deck and main deck.' }),
  reuse('side-longis'),
  reuse('inner-side-longis', { whatItIs: 'Stiffeners on the inner side, facing into the ballast tank (the tank side is kept smooth for the membrane).' }),
  P('chamfer-longis', 'Chamfer longitudinals', 'longitudinals', 'Stiffeners on the ballast side of the upper and lower chamfers.', 'Support the chamfer plates between web frames.', 'Stiffeners on sloped panels.'),
  reuse('bilge-longis'),
  reuse('bottom-longis'),
  reuse('inner-bottom-longis'),
  reuse('db-floor', { name: 'Double bottom floors', whatItIs: 'Vertical plates across the double bottom and lower chamfer space at each web station.' }),
  P('side-web', 'Side and upper web frames', 'webFrames', 'Vertical webs across the double side and the upper wing space at each web station.', 'Support the side, inner-side and chamfer longitudinals.', 'Ribs between two skins.'),
  reuse('transverse-bulkhead', { name: 'Cofferdam bulkhead', whatItIs: 'A transverse bulkhead at the end of a cargo tank. LNG tanks are separated by a pair of these with a gap between (a cofferdam).' }),
];

// ---------------- Offshore supply vessel (under 90 m) ----------------
export const OSV_PARTS: Part[] = [
  P('main-deck', 'Main (cargo) deck', 'deck', 'The open aft deck where pipes, containers and equipment are carried.', 'Strength deck of the hull girder, and a heavy-duty working floor for deck cargo.', 'The top flange, made thick because it is also a loading platform.'),
  reuse('sheerstrake'),
  reuse('side-shell', { whatItIs: 'The single outer side plating. On an OSV it is framed with close-spaced transverse frames because the side takes knocks from rigs and quays.' }),
  reuse('bilge'),
  reuse('bottom-shell'),
  reuse('keel'),
  P('inner-bottom', 'Tank top (inner bottom)', 'innerHull', 'The plate above the shallow double bottom.', 'Floor of the tanks above, closes the double-bottom tanks (fuel, water, ballast).', 'The inner skin of a shallow sandwich.'),
  P('long-bulkhead', 'Longitudinal bulkheads', 'longBhd', 'Fore-aft walls that bound the centre tanks (for example liquid mud or brine).', 'Divide the tanks and support the deck.', 'Internal walls of a multi-cell box.'),
  P('bulwark', 'Bulwark', 'shell', 'The low wall along the edge of the open deck.', 'Protects people and cargo on deck from the sea. Not part of hull strength.', 'A guard rail made of plate.'),
  reuse('bottom-girders'),
  reuse('deck-longis', { whatItIs: 'Stiffeners under the cargo deck.' }),
  reuse('bottom-longis'),
  P('bulkhead-stiffeners', 'Bulkhead stiffeners', 'longitudinals', 'Horizontal stiffeners on the longitudinal bulkheads.', 'Stop the bulkhead plates from buckling under tank pressure.', 'Stiffeners on a tank wall.'),
  P('side-frames', 'Side frames', 'webFrames', 'Close-spaced vertical frames on the inside of the side shell, with brackets top and bottom.', 'Carry sea pressure and impact loads from the side shell to the deck and bottom.', 'Ribs on a single-skin wall.'),
  reuse('db-floor', { name: 'Floors', whatItIs: 'Vertical plates across the double bottom at each web station.' }),
  P('web-frames', 'Web frames and deck transverses', 'webFrames', 'Deep side webs and deck beams at every few frames.', 'Support the deck longitudinals and the side frames, and stiffen the section.', 'Heavy ribs every few light ones.'),
  reuse('transverse-bulkhead'),
];
