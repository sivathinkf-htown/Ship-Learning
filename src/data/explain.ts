// "Why it's there" and "If it fails" for every structure type and compartment, plus other
// names people use (for search). Plain English from general ship-structure knowledge,

import type { ShipTypeId } from './types';

export interface Explain {
  /** Why it is structurally there: what load it carries or what job it does. */
  why: string;
  /** What happens if it corrodes, cracks or fails. */
  ifFails: string;
  /** Other names people search for. */
  aka?: string[];
}

const longi = (where: string, extra = ''): Explain => ({
  why: `Stiffeners welded to the ${where} and running fore and aft. They stop the plate between them from buckling, carry water or cargo pressure to the web frames, and add steel to the hull girder. Like the ribs on the back of a stamped steel panel.${extra ? ` ${extra}` : ''}`,
  ifFails:
    'The plate between them buckles or bulges and the panel loses strength. Cracks usually start where a longitudinal passes through or is bracketed to a web frame, because stress concentrates there.',
  aka: ['longitudinal', 'longi', 'stiffener'],
});

export const STRUCTURE_EXPLAIN: Record<string, Explain> = {
  keel: {
    why: 'The centre strip of the bottom, along the ship’s “spine”. It is part of the bottom flange of the hull girder and takes the load when the ship sits on the keel blocks in dry dock or touches the ground.',
    ifFails: 'Thinning or cracks weaken the bottom of the hull girder right at its centre, and docking loads then go into weak plate. A hole floods the double bottom.',
    aka: ['flat keel', 'keel plate'],
  },
  bottom_shell: {
    why: 'The bottom flange of the hull girder. Think of the whole hull as one long box beam: as waves lift the middle or the ends, the bottom is pulled or squeezed hard. It also holds back the sea pressure, which is highest at the bottom.',
    ifFails: 'The hull girder loses strength, and plates can buckle when squeezed. Cracks or holes flood the double-bottom tanks; in the worst case the hull girder can collapse.',
    aka: ['bottom plating', 'bottom plate'],
  },
  bilge_plating: {
    why: 'The curved plate joining bottom and side. Its curve makes it naturally stiff, and it passes load between the bottom and the side. The bilge keel is welded to it.',
    ifFails: 'Cracks often start at the ends of the bilge keel. A leak floods the double-bottom or wing tank next to it.',
    aka: ['bilge', 'turn of bilge', 'bilge strake'],
  },
  side_shell: {
    why: 'The side walls of the hull girder: the “web” of the box beam. They carry the shear force from uneven loading along the ship, hold back sea pressure, and take bumps from tugs, fenders and quays.',
    ifFails: 'Shear strength drops. Dents and cracks let sea water into the wing tanks; on a single-skin ship (bulk carrier, OSV) the hold or tank behind floods directly.',
    aka: ['side plating', 'side plate', 'shell plating'],
  },
  sheerstrake: {
    why: 'The top strake of the side shell, where side meets deck: the top corner of the box beam. It is the furthest point from the hull’s bending axis, so it sees the highest bending stress. That is why it is usually thicker and often higher-strength steel.',
    ifFails: 'Fatigue cracks here can run down into the side and across into the deck: one of the most dangerous places for a crack. That is why it is watched so closely for corrosion and cracks.',
    aka: ['sheer strake', 'sheer'],
  },
  bulwark: {
    why: 'A low wall round the edge of the open deck. It keeps people and deck cargo from going overboard and breaks up waves coming on deck. It is not counted as part of the hull’s main strength.',
    ifFails: 'Mainly a safety problem: crew and cargo are less protected from the sea. It does not weaken the hull girder.',
    aka: ['rail', 'deck edge wall'],
  },
  deck_plating: {
    why: 'The top flange of the hull girder. As the ship bends in waves (hogging and sagging), the deck is pulled or squeezed harder than almost anything else. It also closes the hull from above.',
    ifFails: 'Deck thinning reduces hull girder strength more than thinning anywhere else, and squeezed deck plates can buckle. On tankers, cracks can let oil or gas out onto the deck.',
    aka: ['main deck', 'upper deck', 'strength deck', 'deck plate'],
  },
  stringer_plate: {
    why: 'The outermost deck strake, joined to the sheerstrake at the deck edge. Together they form the hull girder’s highly stressed top corner.',
    ifFails: 'As for the sheerstrake: cracks at the deck edge can grow across the deck and down the side.',
    aka: ['deck stringer', 'stringer'],
  },
  cross_deck: {
    why: 'The strip of deck between two hatch openings on a bulk carrier. It ties the two sides of the ship together across the gap and stops the hatch openings from twisting out of shape.',
    ifFails: 'It can buckle, or crack at the hatch corners; the hatch openings then distort and the covers may not seal.',
    aka: ['deck between hatches', 'cross deck strip'],
  },
  trunk_deck: {
    why: 'The raised deck over the LNG cargo tanks. It closes the top of the tanks, forms the top flange of the hull girder there, and carries the tank domes and pipework.',
    ifFails: 'Loss of strength at the top of the hull girder, and weakening of the supports for the gas piping.',
    aka: ['trunk'],
  },
  trunk_side: {
    why: 'The upright walls of the trunk. They join the trunk deck to the main deck and pass shear load between them.',
    ifFails: 'Cracks tend to start where the trunk side meets the main deck, weakening the upper hull.',
  },
  inner_bottom: {
    why: 'The floor of the cargo space and the top of the double bottom. It spreads the cargo weight into the floors and girders below, and is the second skin if the bottom is damaged. Like the top sheet of a sandwich panel.',
    ifFails: 'A hole lets cargo leak into the ballast tank below (or ballast into the cargo). On bulk carriers it also wears from grabs and bulldozers.',
    aka: ['tank top', 'tanktop', 'double bottom top', 'inner bottom plating'],
  },
  hopper_plating: {
    why: 'The sloping plate in each lower corner. It stiffens the joint between bottom and side, and on a bulk carrier it makes the cargo slide to the middle for easy unloading. On an LNG carrier the lower chamfer gives the tank its shape.',
    ifFails: 'The knuckle where the slope meets the inner bottom is a known crack spot, because stress concentrates at the bend. A crack lets cargo and ballast mix.',
    aka: ['hopper', 'hopper plate', 'lower chamfer', 'sloping plate'],
  },
  inner_side: {
    why: 'The inner skin of the double side. With the side shell it forms a strong box that carries shear and keeps the cargo away from the sea if the outer skin is holed.',
    ifFails: 'Leaks between cargo and the wing ballast tank, and the double-hull protection is lost at that spot.',
    aka: ['inner skin', 'inner hull', 'longitudinal bulkhead (inner side)'],
  },
  topside_slope: {
    why: 'The sloping plate under the deck at each side (bulk carrier topside tank, or LNG upper chamfer). It closes a triangular box along the deck edge that stiffens the upper hull and shapes the top of the hold.',
    ifFails: 'A hole lets ballast water from the topside tank into the hold. Corrosion weakens the deck-edge region.',
    aka: ['topside tank sloping plate', 'upper chamfer', 'sloping bulkhead'],
  },
  torsion_box: {
    why: 'A closed box girder at the top of each side of a container ship. With such big deck openings the hull behaves like an open channel, which twists easily. A closed box resists twisting far better: think of a closed tube versus a slit tube.',
    ifFails: 'The hull twists more in waves, the hatch corners crack, and the hatch covers and cell guides can distort.',
    aka: ['box girder', 'passageway', 'upper deck box', 'underdeck box girder'],
  },
  long_bhd_top_strake: {
    why: 'The top plate of a longitudinal bulkhead, next to the deck. It is highly stressed by hull bending, like the deck itself. In tankers it also sits in the tank’s vapour space, where corrosion can be fast.',
    ifFails: 'Cracks here can join up with the deck. Leaks between the tanks on either side.',
    aka: ['top strake'],
  },
  long_bhd_plating: {
    why: 'A fore-and-aft wall dividing the cargo space. It works as an extra web of the hull girder (carrying shear), supports the deck and bottom in the middle, and reduces sloshing by splitting wide tanks.',
    ifFails: 'Leaks between the tanks either side, and less shear strength.',
    aka: ['centreline bulkhead', 'centerline bulkhead', 'longitudinal bulkhead', 'CL bulkhead'],
  },
  long_bhd_bottom_strake: {
    why: 'The lowest plate of a longitudinal bulkhead. It sees the highest liquid pressure and high shear.',
    ifFails: 'It can buckle under shear or leak between tanks.',
    aka: ['bottom strake'],
  },
  transverse_bulkhead: {
    why: 'A crosswise wall at each end of every tank or hold. It splits the ship into watertight compartments so one leak cannot flood the whole ship, and it acts as a stiff diaphragm holding the shell, deck and bottom in shape, like the bulkheads in an aircraft fuselage.',
    ifFails: 'Flooding or leaking spreads into the next compartment. If a flooded hold’s bulkhead gives way, flooding can spread hold by hold.',
    aka: ['bulkhead', 'tank bulkhead', 'corrugated bulkhead', 'watertight bulkhead', 'cofferdam bulkhead'],
  },
  deck_longitudinal: longi('underside of the deck'),
  sheerstrake_longitudinal: longi('sheerstrake'),
  side_longitudinal: longi('side shell', 'Near the waterline they flex with every wave, so their end connections are a well-known place for fatigue cracks.'),
  bilge_longitudinal: longi('bilge plating'),
  bottom_longitudinal: longi('bottom shell'),
  inner_bottom_longitudinal: longi('inner bottom'),
  hopper_longitudinal: longi('hopper slope'),
  chamfer_longitudinal: longi('chamfer plating'),
  topside_slope_longitudinal: longi('topside slope'),
  inner_side_longitudinal: longi('inner side'),
  long_bhd_longitudinal: longi('longitudinal bulkhead'),
  bulkhead_stiffener: {
    why: 'Stiffeners welded to a bulkhead so the plate does not bulge under the liquid pressure in the tank.',
    ifFails: 'The bulkhead plate bulges or cracks at the stiffener ends, and the tanks either side can leak into each other.',
    aka: ['stiffener', 'bulkhead stiffener'],
  },
  bottom_girder: {
    why: 'Deep fore-and-aft plates inside the double bottom: the centre girder and side girders. With the floors they form a grid that carries the cargo weight and sea pressure. The centre girder also carries the ship on the keel blocks in dry dock.',
    ifFails: 'The double bottom gets less stiff, panels buckle, and docking can damage the bottom.',
    aka: ['centre girder', 'center girder', 'side girder', 'keelson', 'double bottom girder'],
  },
  deck_girder: {
    why: 'Deep fore-and-aft girders under the deck, beside the hatch openings. They support the deck and carry the hatch coaming loads.',
    ifFails: 'The deck sags or buckles near the hatches, and the coamings can crack.',
    aka: ['hatch side girder', 'longitudinal deck girder'],
  },
  side_stringer: {
    why: 'Horizontal girders in the double side. They tie the inner and outer skins together so they work as one, support the vertical webs, and give walkways for inspection.',
    ifFails: 'The two skins can move separately, panels can buckle, and inspection access becomes unsafe.',
    aka: ['stringer', 'horizontal girder', 'wing tank stringer', 'side stringer'],
  },
  floor: {
    why: 'Crosswise plates in the double bottom at each web frame. They carry the bottom pressure and cargo weight sideways to the girders and the ship’s sides. With the girders they make a grid, like the joists under a floor.',
    ifFails: 'The bottom panels deflect more; cracks start where floors meet girders or longitudinals.',
    aka: ['floors', 'plate floor', 'solid floor', 'double bottom floor'],
  },
  deck_transverse: {
    why: 'A deep crosswise web under the deck at each web frame. It holds up the deck longitudinals and is the top of the transverse ring that keeps the cross-section in shape.',
    ifFails: 'The deck longitudinals lose support and the deck can sag or buckle between bulkheads.',
    aka: ['deck web', 'deck beam', 'transverse web under deck'],
  },
  side_web_frame: {
    why: 'A deep upright web every few metres in the double side or wing tank. It holds up the side longitudinals and, with the floor and deck transverse, forms a ring that keeps the hull cross-section from squashing.',
    ifFails: 'Side longitudinals lose support, the shell can bulge, and the cross-section can start to deform.',
    aka: ['web frame', 'vertical web', 'transverse web', 'wing tank web'],
  },
  long_bhd_vertical_web: {
    why: 'Deep upright webs on the longitudinal bulkhead. They support the bulkhead longitudinals and connect the deck transverse to the bottom structure.',
    ifFails: 'The bulkhead panel loses support and can buckle or crack.',
    aka: ['vertical web', 'bulkhead web'],
  },
  topside_transverse: {
    why: 'Crosswise webs inside each topside tank. They keep the triangular tank in shape and support its longitudinals.',
    ifFails: 'The topside tank can distort and its longitudinals lose support.',
    aka: ['topside web'],
  },
  hopper_transverse: {
    why: 'Crosswise webs inside each hopper tank. They keep the lower corner box in shape and carry load from the bottom into the side.',
    ifFails: 'The hopper corner can distort; cracks at the knuckle grow faster.',
    aka: ['hopper web'],
  },
  side_frame: {
    why: 'Upright frames on a single-skin side shell (bulk carrier holds, OSV sides). They carry the sea pressure on the side up to the deck and down to the bottom.',
    ifFails: 'The side shell bulges and can tear away. Failures of hold frames in the forward hold were linked to bulk carrier losses in the 1990s, which is why the rules look at them closely.',
    aka: ['hold frames', 'frames', 'main frame', 'side frame'],
  },
  cell_guide: {
    why: 'Upright steel rails in a container hold that keep each stack of containers in place at sea. They are not part of the hull’s strength.',
    ifFails: 'Bent guides jam containers or let them shift; loading and unloading stop.',
    aka: ['cell guides', 'container guides'],
  },
  hatch_coaming: {
    why: 'The raised rim round each hatch opening. It holds up the hatch cover, keeps water out of the hold, and stiffens the edges of the opening. On container ships the long side coaming is also part of the hull girder.',
    ifFails: 'The cover no longer seals and water gets into the hold. Cracks start at coaming ends and hatch corners.',
    aka: ['coaming', 'hatch coaming'],
  },
  hatch_cover: {
    why: 'The steel lid that closes each hatch. It keeps the sea out of the hold and, on container ships, carries containers stacked on top.',
    ifFails: 'Water gets into the hold: wet cargo at best, flooding at worst. Hatch cover failures have been a cause of bulk carrier losses.',
    aka: ['hatch', 'hatch lid', 'hatch cover'],
  },
  superstructure_deck: {
    why: 'The decks of the raised structures at the bow (forecastle), stern (poop) and midships (bridge). They protect spaces from the sea; they are mostly not counted in the main hull strength.',
    ifFails: 'Water gets into the spaces below and local structure is damaged; the hull girder is not much affected.',
    aka: ['forecastle deck', 'poop deck', 'bridge deck'],
  },
};

// ---- Compartments ----
// Keyed by compartment id; numbered ones (ct3, h2, t1) use their prefix; ship-specific entries win.
export const COMP_EXPLAIN: Record<string, Explain> = {
  ap: {
    why: 'Closes the hull at the stern, behind the aft peak bulkhead. It is heavily built because it carries the stern tube, rudder and steering loads and the shaking from the propeller. Ballast here sets the trim.',
    ifFails: 'A leak round the stern tube floods towards the engine room, and damage here can affect steering.',
    aka: ['aft peak', 'steering gear', 'steering gear room', 'afterpeak'],
  },
  er: {
    why: 'Keeps the heavy machinery low and near the propeller. Its double bottom is extra strong to carry the engine seating, and its bulkheads separate it from the cargo for fire and gas safety.',
    ifFails: 'Flooding here is one of the worst cases: the ship loses propulsion and power. Fire spreads if the boundaries fail.',
    aka: ['engine room', 'machinery space', 'engine'],
  },
  fp: {
    why: 'The forward-most tank. Its aft wall, the collision bulkhead, is placed to stay intact after a head-on collision, and the structure is stiffened for slamming in waves.',
    ifFails: 'If water gets past the collision bulkhead the forward cargo space floods and the ship goes down by the head.',
    aka: ['fore peak', 'forepeak', 'collision bulkhead', 'forecastle store'],
  },
  acc: {
    why: 'Holds the crew and the bridge. It sits on the main deck and is mostly not counted in the hull’s main strength, but it must resist wind, waves and vibration.',
    ifFails: 'Crew safety and navigation are at risk; water gets into living spaces.',
    aka: ['accommodation', 'bridge', 'deckhouse', 'superstructure', 'wheelhouse', 'living quarters'],
  },
  pr: {
    why: 'A gas-safe separation between the engine room and the cargo tanks, with the cargo pumps low in the ship.',
    ifFails: 'Leaks or gas build-up are a fire and explosion risk, and the ship cannot discharge its cargo.',
    aka: ['pump room', 'cargo pump room'],
  },
  slop: {
    why: 'Holds oily water from tank cleaning so it can settle instead of going overboard. Built like the cargo tanks.',
    ifFails: 'Oil leaks into the ballast tanks or the sea.',
    aka: ['slop tank', 'slops'],
  },
  'tanker:ct': {
    why: 'Holds the oil inside the double hull. The tank boundaries are part of the hull structure, and tank size is limited so damage spills less and sloshing is smaller.',
    ifFails: 'Oil leaks into the ballast tanks (an explosion risk if gas collects there) or into the sea.',
    aka: ['cargo tank', 'oil tank', 'centre tank', 'wing tank'],
  },
  'tanker:ballast': {
    why: 'The double hull: an empty gap that protects the cargo if the outer shell is holed. Ballast water keeps the ship upright, at a safe draught, and with the propeller under water when it has no cargo. Its plating and stiffeners are a big part of the hull’s strength.',
    ifFails: 'Corrosion here is the main reason hull steel is renewed. Holes let oil into the ballast water or sea water into the cargo, and lost steel weakens the hull girder.',
    aka: ['ballast tank', 'wbt', 'double bottom tank', 'wing tank', 'water ballast'],
  },
  coff: {
    why: 'An empty gap between two spaces that must never mix (oil, fuel, water, gas), so a leak in one wall cannot reach the next space.',
    ifFails: 'The separation is lost: leaks can reach the next space directly.',
    aka: ['cofferdam'],
  },
  fo: {
    why: 'Stores the ship’s own fuel. Its boundaries are part of the hull, and it is placed away from the cargo.',
    ifFails: 'Fuel leaks into the next space or the sea, with fire and pollution risk.',
    aka: ['fuel tank', 'bunker tank', 'fuel oil'],
  },
  'bulk:h': {
    why: 'A big box for loose cargo. The bulkheads between holds keep flooding of one hold from spreading; the single side shell is held up by hold frames.',
    ifFails: 'A flooded hold full of heavy ore can overload the bulkhead and the hull. This is why surveyors look closely at hatch covers, hold frames and bulkheads on bulk carriers.',
    aka: ['cargo hold', 'hold'],
  },
  topside: {
    why: 'Triangular tanks that stiffen the deck edge and hold ballast high up, so the ship rolls more gently when empty.',
    ifFails: 'Leaks into the hold, and the deck-edge region weakens.',
    aka: ['topside tank', 'upper wing tank'],
  },
  hopper: {
    why: 'The double bottom and lower corner tanks form a strong box under the cargo. The slopes make the cargo slide to the middle for unloading.',
    ifFails: 'Grab damage and corrosion lead to leaks between ballast and cargo, and bottom strength is lost.',
    aka: ['hopper tank', 'double bottom tank', 'lower wing tank'],
  },
  fcle: {
    why: 'The raised deck at the bow keeps waves off the forward hatch and houses stores and mooring gear.',
    ifFails: 'More green water hits the forward hatch cover; stores and gear get damaged.',
    aka: ['forecastle', 'fo\'c\'sle', 'bosun store'],
  },
  'container:h': {
    why: 'An open box with cell guides for stacks of containers. Because the deck is mostly openings, the double bottom, double side and torsion box carry the hull’s strength.',
    ifFails: 'A flooded hold is serious; damaged cell guides stop loading.',
    aka: ['cargo hold', 'hold'],
  },
  stacks: {
    why: 'Containers lashed on the hatch covers. Their weight and the rolling forces go into the hatch covers, coamings and lashing gear.',
    ifFails: 'Containers can be lost overboard and the hatch covers overloaded.',
    aka: ['deck cargo', 'containers on deck', 'deck stacks'],
  },
  dbside: {
    why: 'Double-bottom and double-side tanks. With the torsion box they carry most of the hull’s strength on an open container ship, and hold ballast.',
    ifFails: 'Corrosion here weakens the main strength structure; leaks between tanks.',
    aka: ['ballast tank', 'double bottom tank', 'double side tank', 'wbt'],
  },
  bt: {
    why: 'A tunnel through the bow for a side thruster. It is an opening in the shell, so the structure round it is reinforced.',
    ifFails: 'The thruster room floods and the ship loses side thrust for berthing.',
    aka: ['bow thruster', 'thruster room'],
  },
  'gas:t': {
    why: 'The hull carries all the loads; the thin membrane is only a liner, and the insulation keeps the hull steel away from the −162 °C cargo.',
    ifFails: 'If the membrane or insulation fails and the cold cargo reaches ordinary hull steel, the steel can become brittle and crack.',
    aka: ['cargo tank', 'lng tank', 'membrane tank'],
  },
  'gas:coff': {
    why: 'Gaps between the cargo tanks, heated so the steel next to the cold tanks stays warm and tough.',
    ifFails: 'If heating fails, the steel can get cold and brittle; leaks can reach the next tank space.',
    aka: ['cofferdam'],
  },
  'gas:ballast': {
    why: 'The double hull round the cold cargo tanks: it protects them from collision and grounding, and holds ballast. Its steel is a big part of the hull’s strength.',
    ifFails: 'Corrosion weakens the hull girder; a breach lets sea water reach the insulation.',
    aka: ['ballast tank', 'double bottom tank', 'wing tank', 'wbt'],
  },
  cmr: {
    why: 'Houses the compressors and heaters that handle gas boiling off the cargo; it sits on the trunk deck, away from the accommodation.',
    ifFails: 'Boil-off gas cannot be handled, with a risk of gas release.',
    aka: ['cargo machinery room', 'compressor room'],
  },
  deck: {
    why: 'A very strong, closely stiffened deck that carries heavy concentrated cargo such as pipes and equipment.',
    ifFails: 'The deck dents and cracks, and water can get into the tanks below.',
    aka: ['cargo deck', 'open deck', 'working deck'],
  },
  liquid: {
    why: 'Tanks between the two longitudinal bulkheads; those bulkheads also help hold up the heavily loaded deck.',
    ifFails: 'Cargoes mix or leak, and the deck loses some support.',
    aka: ['liquid cargo tank', 'mud tank', 'brine tank'],
  },
  fuel: {
    why: 'Fuel and fresh-water tanks along each side, between the longitudinal bulkhead and the shell.',
    ifFails: 'Fuel can leak to the sea or into the next tank.',
    aka: ['fuel tank', 'water tank', 'side tank'],
  },
  drybulk: {
    why: 'Upright pressure tanks for cement and barite powder, sitting on foundations in the hull.',
    ifFails: 'A pressure tank failure releases powder and air under pressure; the foundations can crack.',
    aka: ['dry bulk tank', 'cement tank', 'barite tank', 'pneumatic tank'],
  },
  dbt: {
    why: 'The double bottom: a protective gap against grounding, and ballast to keep the ship upright and trimmed.',
    ifFails: 'A grounding can flood it, and corrosion weakens the bottom.',
    aka: ['double bottom', 'ballast tank', 'db tank'],
  },
  thr: {
    why: 'Spaces round the thrusters, with openings in the hull that are reinforced. The thrusters hold the ship in position next to a rig.',
    ifFails: 'The space floods and the ship can lose position next to the rig, which is dangerous.',
    aka: ['thruster room', 'azimuth thruster', 'bow thruster', 'stern thruster'],
  },
};

export function compExplain(ship: ShipTypeId, compId: string): Explain | null {
  const base = compId.replace(/\d+$/, '');
  return COMP_EXPLAIN[`${ship}:${compId}`] ?? COMP_EXPLAIN[`${ship}:${base}`] ?? COMP_EXPLAIN[compId] ?? COMP_EXPLAIN[base] ?? null;
}
