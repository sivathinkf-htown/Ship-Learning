// Whole-ship compartments: what each space is and what it does, per ship type.
// until a naval architect or surveyor checks it.

import type { ShipTypeId } from './types';

export type CompType = 'cargo' | 'ballast' | 'machinery' | 'peak' | 'accommodation' | 'tank' | 'service';

export const COMP_TYPES: { id: CompType; name: string; color: string }[] = [
  { id: 'cargo', name: 'Cargo', color: '#e8a35c' },
  { id: 'ballast', name: 'Ballast', color: '#6aa6d8' },
  { id: 'machinery', name: 'Machinery', color: '#8c9bab' },
  { id: 'peak', name: 'Peak tanks', color: '#4fa3ad' },
  { id: 'accommodation', name: 'Accommodation', color: '#b39470' },
  { id: 'tank', name: 'Other tanks', color: '#9a8f4a' },
  { id: 'service', name: 'Service spaces', color: '#b5735f' },
];
export const COMP_TYPE = Object.fromEntries(COMP_TYPES.map((t) => [t.id, t])) as Record<
  CompType,
  (typeof COMP_TYPES)[number]
>;

export interface Compartment {
  id: string;
  type: CompType;
  name: string;
  /** Short label on the 3D model. */
  short: string;
  what: string;
  does: string;
  around?: string;
  part7: string;
  /** Part of the cargo area, so the mid-ship structure view applies. */
  structure?: boolean;
  /** One of a numbered set of identical spaces (cargo tanks 1-6): shown as one entry and one page. */
  series?: { name: string; n: number; count: number };
  status: 'draft' | 'reviewed';
}

type C = Omit<Compartment, 'status'>;
const draft = (list: C[]): Compartment[] => list.map((c) => ({ ...c, status: 'draft' }));

// ---- Shared spaces ----
const ACC = (where: string): C => ({
  id: 'acc',
  type: 'accommodation',
  name: 'Accommodation and bridge',
  short: 'Accom.',
  what: `The deckhouse ${where}: cabins, galley, mess rooms and offices, with the navigation bridge on top.`,
  does: 'Where the crew live and work, and where the ship is steered and navigated from.',
  part7: '',
});
const ER = (around: string): C => ({
  id: 'er',
  type: 'machinery',
  name: 'Engine room',
  short: 'Engine',
  what: 'The main machinery space: main engine, generators, boilers, pumps, and fuel and lube oil service tanks.',
  does: 'Drives the propeller and makes the electric power, steam and compressed air the ship needs.',
  around,
  part7: '',
});
const AP = (around: string): C => ({
  id: 'ap',
  type: 'peak',
  name: 'Aft peak tank and steering gear',
  short: 'Aft peak',
  what: 'The narrow space at the very stern, around the propeller shaft. The steering gear room (rudder machinery) sits above it.',
  does: 'Holds ballast water to trim the ship and stiffens the stern, where the propeller shakes the hull.',
  around,
  part7: '',
});
const FP = (around: string): C => ({
  id: 'fp',
  type: 'peak',
  name: 'Fore peak tank',
  short: 'Fore peak',
  what: 'The tank right at the bow. Its aft wall is the collision bulkhead; the raised forecastle deck and stores are above it.',
  does: 'Holds ballast and takes slamming and collision loads. The collision bulkhead stops flooding from spreading aft after a bow impact.',
  around,
  part7: '',
});

/** Text for a numbered cargo tank or hold, from aft (n = count) to forward (n = 1). */
const numbered = (
  prefix: string,
  shortPrefix: string,
  count: number,
  what: string,
  does: string,
  part7: string,
  ends: { aft: string; fwd: string },
  sides: string,
): C[] =>
  Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const fwd = n === 1 ? ends.fwd : `${prefix} ${n - 1}`;
    const aft = n === count ? ends.aft : `${prefix} ${n + 1}`;
    return {
      id: `${shortPrefix.toLowerCase()}${n}`,
      type: 'cargo' as const,
      name: `${prefix} ${n}`,
      short: `${shortPrefix}${n}`,
      what,
      does,
      around: `Forward: ${fwd} · Aft: ${aft} · ${sides}`,
      series: { name: `${prefix}s`, n, count },
      part7,
      structure: true,
    };
  });

// ---- Oil tanker ----
const TANKER: C[] = [
  ACC('at the stern, above the engine room'),
  AP('Forward: engine room · Above: steering gear room.'),
  ER('Aft: aft peak · Forward: cargo pump room · Above: accommodation.'),
  {
    id: 'pr',
    type: 'service',
    name: 'Cargo pump room',
    short: 'Pump rm',
    what: 'A narrow space between the engine room and the cargo area, holding the cargo pumps.',
    does: 'Pumps the oil out of the cargo tanks at the discharge port. Kept apart from the engine room because of the gas risk.',
    around: 'Aft: engine room · Forward: slop tanks.',
    part7: '',
  },
  {
    id: 'slop',
    type: 'tank',
    name: 'Slop tanks',
    short: 'Slop',
    what: 'Small tanks at the aft end of the cargo area.',
    does: 'Collect the oily water from tank cleaning, so the oil can settle out and be handled safely.',
    around: 'Aft: pump room · Forward: cargo tank 6.',
    part7: '',
    structure: true,
  },
  ...numbered(
    'Cargo tank',
    'CT',
    6,
    'One of the big tanks that hold the oil. The centreline bulkhead splits it into port and starboard tanks.',
    'Carries the cargo. Oil is loaded through deck lines and pumped out through pipes running aft to the pump room.',
    'Examined and gauged at hull surveys. How many tanks get a close-up survey and thickness readings grows with ship age. See TM forms and Corrosion limits for this ship.',
    { aft: 'slop tanks', fwd: 'cofferdam, then fore peak' },
    'Below: double-bottom ballast tank · Sides: wing ballast tanks · Above: main deck.',
  ),
  {
    id: 'ballast',
    type: 'ballast',
    name: 'Ballast tanks (double bottom and wings)',
    short: 'Ballast',
    what: 'The U-shaped tanks wrapped around the cargo tanks: under them (double bottom) and up each side (wing tanks). On a real ship there is a pair for each cargo tank.',
    does: 'Take sea water in or out to keep the ship stable and at a safe draught when it has no cargo. They are also the double hull that protects the oil if the outer shell is damaged.',
    around: 'Inside: cargo tanks · Outside: the sea.',
    part7: '',
    structure: true,
  },
  {
    id: 'coff',
    type: 'service',
    name: 'Forward cofferdam',
    short: 'Coff.',
    what: 'A narrow empty space between the forward cargo tank and the fore peak.',
    does: 'A gap between oil and other spaces, so a leak in one wall cannot reach the next space directly.',
    around: 'Aft: cargo tank 1 · Forward: fore peak.',
    part7: '',
  },
  FP('Aft: forward cofferdam and cargo tank 1 · Above: forecastle store.'),
];

// ---- Bulk carrier ----
const BULK: C[] = [
  ACC('at the stern, above the engine room'),
  AP('Forward: engine room · Above: steering gear room.'),
  ER('Aft: aft peak · Forward: fuel oil tanks · Above: accommodation.'),
  {
    id: 'fo',
    type: 'tank',
    name: 'Fuel oil tanks',
    short: 'Fuel',
    what: 'Tanks for the ship’s own fuel. Shown here as a block just forward of the engine room; on many bulkers some are also in the double bottom.',
    does: 'Store heavy fuel oil and diesel for the engines.',
    around: 'Aft: engine room · Forward: hold 5.',
    part7: '',
  },
  ...numbered(
    'Cargo hold',
    'H',
    5,
    'One of the big holds for loose dry cargo. Single side shell with hold frames, sloping hopper and topside tanks, and a hatch on deck.',
    'Carries ore, coal or grain poured in from above. The steel hatch cover closes it at sea.',
    'Holds get close-up surveys of hold frames and the bulkheads between holds, and the hatch covers and coamings are checked at every annual survey. See TM forms and Corrosion limits for this ship.',
    { aft: 'fuel oil tanks, then engine room', fwd: 'fore peak' },
    'Below and lower corners: hopper and double-bottom tanks · Upper corners: topside tanks.',
  ),
  {
    id: 'topside',
    type: 'ballast',
    name: 'Topside (upper wing) tanks',
    short: 'Topside',
    what: 'Triangular tanks under the deck at each side of every hold.',
    does: 'Hold ballast water high up, which helps the ship roll more gently in ballast. Their sloping floor also shapes the top of the cargo pile.',
    around: 'Below: the cargo hold · Above: main deck · Outboard: side shell.',
    part7: '',
    structure: true,
  },
  {
    id: 'hopper',
    type: 'ballast',
    name: 'Hopper and double-bottom tanks',
    short: 'Hopper',
    what: 'The tanks under each hold and at its lower corners, with the sloping hopper plates.',
    does: 'Hold ballast water. The sloping hoppers make the cargo slide to the middle, so it is easy to unload with grabs.',
    around: 'Above: the cargo hold · Below and outboard: the sea.',
    part7: '',
    structure: true,
  },
  FP('Aft: cargo hold 1 · Above: forecastle store.'),
  {
    id: 'fcle',
    type: 'service',
    name: 'Forecastle and stores',
    short: 'Fcle',
    what: 'The raised short deck at the bow, with store rooms underneath.',
    does: 'Keeps green seas off the forward hatch and holds the anchor and mooring gear.',
    around: 'Below: fore peak tank · Aft: hatch of hold 1.',
    part7: '',
  },
];

// ---- Container ship ----
const CONTAINER: C[] = [
  ACC('aft, tall enough for the bridge to see over the deck stacks (on the biggest ships it moves forward)'),
  AP('Forward: engine room · Above: steering gear room.'),
  ER('Aft: aft peak · Forward: cargo hold 7 · Above: accommodation.'),
  ...numbered(
    'Cargo hold',
    'H',
    7,
    'A box-shaped hold with cell guides: vertical rails that hold each container stack in place.',
    'Carries containers stacked inside, with more stacked on top of the hatch cover.',
    'Hatch covers and coamings are checked at annual surveys; the hold structure is examined at hull surveys (topic coming). See Corrosion limits for this ship.',
    { aft: 'engine room', fwd: 'bow thruster room' },
    'Below: double-bottom tanks · Sides: double-side tanks and torsion box.',
  ),
  {
    id: 'stacks',
    type: 'cargo',
    name: 'Deck stacks on the hatch covers',
    short: 'Deck stacks',
    what: 'Containers lashed in stacks on top of the hatch covers.',
    does: 'About half the cargo on many container ships. Lashing bars and twistlocks hold them down.',
    around: 'Below: hatch covers and holds · Aft: accommodation.',
    part7: '',
  },
  {
    id: 'dbside',
    type: 'ballast',
    name: 'Double-bottom and double-side tanks',
    short: 'Ballast',
    what: 'The tanks under each hold and in the double side, with the torsion box at the top of the side.',
    does: 'Hold ballast water, and some fuel kept away from the outer shell. The double side and torsion box give the open ship its twisting strength.',
    around: 'Inside: the cargo holds · Outside: the sea.',
    part7: '',
    structure: true,
  },
  {
    id: 'bt',
    type: 'service',
    name: 'Bow thruster room',
    short: 'Thruster',
    what: 'A space low in the bow with a propeller in a tunnel running across the ship.',
    does: 'Pushes the bow sideways so the ship can berth without tugs.',
    around: 'Aft: cargo hold 1 · Forward: fore peak.',
    part7: '',
  },
  FP('Aft: bow thruster room · Above: forecastle store.'),
];

// ---- LNG carrier ----
const GAS_SHIP: C[] = [
  ACC('at the stern, above the engine room'),
  AP('Forward: engine room · Above: steering gear room.'),
  ER('Aft: aft peak · Forward: cofferdam, then cargo tank 4 · Above: accommodation.'),
  ...numbered(
    'Cargo tank',
    'T',
    4,
    'A big insulated tank. The thin membrane and insulation that hold the LNG are fixed to the inner hull, so the hull steel is the tank’s support.',
    'Carries liquefied natural gas at about −162 °C. The raised trunk deck on top holds the domes and pipework.',
    'The cargo containment (membrane and insulation) has its own gas-carrier survey requirements. The hull steel around it is surveyed like other ships (Hull surveys topic, coming).',
    { aft: 'cofferdam, then engine room', fwd: 'bow thruster room' },
    'Between tanks: cofferdams · Below and sides: ballast tanks.',
  ),
  {
    id: 'coff',
    type: 'service',
    name: 'Cofferdams',
    short: 'Coff.',
    what: 'Narrow spaces between the cargo tanks, and between the cargo area and the engine room.',
    does: 'Separate the tanks. They are kept warm with heating so the cold from the cargo does not make the hull steel brittle.',
    around: 'Fore and aft: cargo tanks.',
    part7: '',
  },
  {
    id: 'ballast',
    type: 'ballast',
    name: 'Ballast tanks (double bottom and sides)',
    short: 'Ballast',
    what: 'The tanks wrapped around the cargo tanks: double bottom, double sides and the spaces behind the chamfers.',
    does: 'Hold ballast water. They are also the double hull around the cargo, and keep the sea away from the cold tanks.',
    around: 'Inside: cargo tanks · Outside: the sea.',
    part7: '',
    structure: true,
  },
  {
    id: 'cmr',
    type: 'service',
    name: 'Cargo machinery room',
    short: 'Cargo mach.',
    what: 'A deckhouse on the trunk deck with the cargo compressors and heaters.',
    does: 'Handles the gas that boils off from the cargo, and warms gas for the engines or for unloading.',
    around: 'Below: trunk deck · Aft: accommodation.',
    part7: '',
  },
  {
    id: 'bt',
    type: 'service',
    name: 'Bow thruster room',
    short: 'Thruster',
    what: 'A space low in the bow with a side thruster.',
    does: 'Pushes the bow sideways for berthing.',
    around: 'Aft: cargo tank 1 · Forward: fore peak.',
    part7: '',
  },
  FP('Aft: bow thruster room · Above: forecastle store.'),
];

// ---- Offshore supply vessel ----
const OSV_SHIP: C[] = [
  ACC('at the bow, so the crew are clear of the open deck and the bridge looks aft over the cargo'),
  {
    id: 'deck',
    type: 'cargo',
    name: 'Open cargo deck',
    short: 'Cargo deck',
    what: 'The long, flat, heavily built deck aft of the accommodation, with a low bulwark round it.',
    does: 'Carries pipes, containers and equipment out to the rig.',
    around: 'Below: cargo and fuel tanks · Forward: accommodation.',
    part7: '',
    structure: true,
  },
  {
    id: 'liquid',
    type: 'cargo',
    name: 'Liquid cargo tanks',
    short: 'Liquid cargo',
    what: 'Tanks below the deck between the two longitudinal bulkheads.',
    does: 'Carry drilling mud, brine and other liquids for the rig.',
    around: 'Sides: fuel and water tanks · Below: double bottom · Above: cargo deck.',
    part7: '',
    structure: true,
  },
  {
    id: 'fuel',
    type: 'tank',
    name: 'Fuel and water tanks',
    short: 'Fuel/water',
    what: 'The tanks between the longitudinal bulkheads and the side shell.',
    does: 'Fuel and fresh water for the ship, and to deliver to the rig.',
    around: 'Inboard: liquid cargo tanks · Outboard: the sea.',
    part7: '',
    structure: true,
  },
  {
    id: 'drybulk',
    type: 'cargo',
    name: 'Dry bulk tanks',
    short: 'Dry bulk',
    what: 'Upright round pressure tanks below deck.',
    does: 'Carry cement and barite powder, which is blown out to the rig with compressed air.',
    around: 'Aft: liquid cargo tanks · Forward: engine room.',
    part7: '',
  },
  {
    id: 'dbt',
    type: 'ballast',
    name: 'Double-bottom tanks',
    short: 'DB tanks',
    what: 'The shallow tanks under the cargo tanks.',
    does: 'Ballast water (and some fuel) to keep the ship upright and trimmed.',
    around: 'Above: cargo tanks · Below: the sea.',
    part7: '',
    structure: true,
  },
  ER('Aft: dry bulk tanks · Forward: bow thruster room · Above: accommodation.'),
  {
    id: 'thr',
    type: 'service',
    name: 'Thruster rooms (bow and stern)',
    short: 'Thrusters',
    what: 'Spaces at each end with thrusters: azimuth propellers aft and tunnel thrusters in the bow.',
    does: 'Push the ship in any direction so it can hold its position next to the rig.',
    around: 'At the stern and just behind the fore peak.',
    part7: '',
  },
  AP('Forward: stern thruster room · Above: open cargo deck.'),
  FP('Aft: bow thruster room · Above: accommodation.'),
];

const BY_SHIP: Record<ShipTypeId, Compartment[]> = {
  tanker: draft(TANKER),
  bulk: draft(BULK),
  container: draft(CONTAINER),
  gas: draft(GAS_SHIP),
  osv: draft(OSV_SHIP),
};

export const compartmentsFor = (id: ShipTypeId) => BY_SHIP[id];

/** Plain-English line per ship: where the mid-ship block comes from. */
export const BLOCK_WHERE: Record<ShipTypeId, string> = {
  tanker: 'This block is a slice from cargo tank 3, near the middle of the ship.',
  bulk: 'This block is a slice from cargo hold 3, near the middle of the ship.',
  container: 'This block is a slice from cargo hold 4, near the middle of the ship.',
  gas: 'This block is a slice from cargo tank 2, near the middle of the ship.',
  osv: 'This block is a slice from under the open cargo deck, around the liquid cargo tanks.',
};

/** The other spaces in the same numbered set (including this one), in order. */
export const seriesOf = (comps: Compartment[], comp: Compartment): Compartment[] =>
  comp.series ? comps.filter((c) => c.series?.name === comp.series!.name) : [comp];
