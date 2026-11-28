// Plain-English glossary for the Learn side. Draft: not yet checked by an expert.

export interface Term {
  id: string;
  term: string;
  /** Words in panel text that link to this term (lower case; plurals are matched too). */
  match: string[];
  def: string;
  aka?: string;
  /** Parts to show on the model, first one found on the current ship. */
  parts?: string[];
}

export const GLOSSARY: Term[] = [
  {
    id: 'fatigue',
    term: 'Fatigue',
    match: ['fatigue'],
    def: 'Steel cracking after being loaded and unloaded many times, even though each load is well below what would break it. Like bending a paper clip back and forth until it snaps. Every wave is one cycle.',
  },
  {
    id: 'toe',
    term: 'Bracket toe',
    match: ['toe'],
    def: 'The pointed end of a bracket, where it stops on the plate or stiffener it is welded to. Stress gathers there, so a long, tapered, smooth toe is best.',
  },
  {
    id: 'knuckle',
    term: 'Knuckle',
    match: ['knuckle'],
    def: 'A line where a plate bends to a new direction, like where the inner bottom turns up into the hopper slope.',
    parts: ['hopper', 'lower-chamfer'],
  },
  {
    id: 'strake',
    term: 'Strake',
    match: ['strake'],
    def: 'One row of plates running fore and aft along the hull. Plating is built up strake by strake, like rows of tiles.',
    parts: ['sheerstrake', 'keel'],
  },
  {
    id: 'longitudinal',
    term: 'Longitudinal',
    match: ['longitudinal stiffener', 'longitudinals'],
    def: 'A stiffener that runs fore and aft along a plate, about 800–900 mm from the next one. It stops the plate buckling and carries its load to the web frames.',
    aka: 'longitudinal stiffener, longi',
    parts: ['side-longis', 'bottom-longis', 'deck-longis'],
  },
  {
    id: 'web-frame',
    term: 'Web frame',
    match: ['web frame', 'web-frame', 'web ring'],
    def: 'A deep ring of plates around the inside of the hull, repeated every few metres (4.2 m in the tanker model). The longitudinals pass through it and rest on it.',
    aka: 'transverse web, web ring. Made up of the floor, the vertical webs and the deck transverse.',
    parts: ['wing-vertical-web', 'side-web', 'web-frames', 'db-floor'],
  },
  {
    id: 'floor',
    term: 'Floor',
    match: ['floors'],
    def: 'A vertical plate across the double bottom at each web frame. It holds up the bottom and inner-bottom longitudinals. The holes in it save weight and let people crawl through.',
    parts: ['db-floor'],
  },
  {
    id: 'girder',
    term: 'Girder',
    match: ['girders', 'centre girder'],
    def: 'A deep plate running fore and aft that supports smaller members, for example the bottom girders inside the double bottom.',
    parts: ['bottom-girders'],
  },
  {
    id: 'stringer',
    term: 'Stringer',
    match: ['stringers', 'side stringer'],
    def: 'A horizontal platform or girder inside the double side. It braces the vertical webs and gives surveyors somewhere to stand.',
    aka: 'horizontal girder',
    parts: ['wing-stringers', 'side-stringers'],
  },
  {
    id: 'bulkhead',
    term: 'Bulkhead',
    match: ['bulkheads', 'bulkhead'],
    def: 'A wall inside the ship. Transverse bulkheads run side to side and split the ship into tanks or holds; longitudinal bulkheads run fore and aft.',
    parts: ['transverse-bulkhead', 'lb-plating', 'long-bulkhead'],
  },
  {
    id: 'double-bottom',
    term: 'Double bottom',
    match: ['double bottom', 'double-bottom'],
    def: 'The space between the bottom shell and the inner bottom, about 2 m deep on a large ship. It protects the cargo if the bottom is holed and is used for ballast.',
    parts: ['inner-bottom', 'db-floor'],
  },
  {
    id: 'double-hull',
    term: 'Double hull',
    match: ['double hull', 'double side', 'double-hull'],
    def: 'A second skin inside the outer shell, at the bottom and sides, so a hole in the outer shell does not reach the cargo. Required on most oil tankers since the 1990s.',
    parts: ['inner-side', 'inner-bottom'],
  },
  {
    id: 'inner-bottom',
    term: 'Inner bottom',
    match: ['inner bottom', 'tank top'],
    def: 'The plating on top of the double bottom. In a tanker it is the floor of the cargo tanks.',
    aka: 'tank top',
    parts: ['inner-bottom'],
  },
  {
    id: 'hopper',
    term: 'Hopper',
    match: ['hopper'],
    def: 'The sloping plate at the lower corner of a tank or hold, joining the inner bottom to the side. It makes a strong corner and helps cargo slide to the middle.',
    parts: ['hopper', 'lower-chamfer'],
  },
  {
    id: 'bilge',
    term: 'Bilge',
    match: ['bilge'],
    def: 'The curved turn of the hull where the bottom meets the side.',
    parts: ['bilge'],
  },
  {
    id: 'keel',
    term: 'Keel',
    match: ['keel'],
    def: 'The strip of bottom plating on the centreline. The ship rests on it on the keel blocks in dry dock.',
    aka: 'flat keel',
    parts: ['keel'],
  },
  {
    id: 'sheerstrake',
    term: 'Sheerstrake',
    match: ['sheerstrake'],
    def: 'The top strake of the side shell, just under the deck. It is one of the most stressed plates in the hull.',
    parts: ['sheerstrake'],
  },
  {
    id: 'stringer-plate',
    term: 'Stringer plate',
    match: ['stringer plate'],
    def: 'The outermost strake of the deck, where the deck meets the side.',
    parts: ['stringer-plate'],
  },
  {
    id: 'bulb-flat',
    term: 'Bulb flat',
    match: ['bulb flats', 'bulb flat'],
    def: 'A rolled steel bar with a rounded bulb along one edge. The most common shape for longitudinals on the side of a ship.',
    aka: 'HP (Holland profile), bulb plate',
  },
  {
    id: 'bracket',
    term: 'Bracket',
    match: ['brackets', 'bracket'],
    def: 'A small triangular plate that joins two members and stops them twisting. Its toes, the pointed ends, are where cracks often start.',
  },
  {
    id: 'hull-girder',
    term: 'Hull girder',
    match: ['hull girder', 'box beam'],
    def: 'The whole hull seen as one long hollow beam. The deck and bottom are its flanges and the sides are its webs.',
  },
  {
    id: 'neutral-axis',
    term: 'Neutral axis',
    match: ['neutral axis'],
    def: 'The level in the hull that is neither stretched nor squeezed when the ship bends. It sits a little below half depth, so the deck is usually the most stressed.',
  },
  {
    id: 'hogging',
    term: 'Hogging',
    match: ['hogging'],
    def: 'Bending with the middle of the ship lifted, for example on a wave crest. The deck is stretched and the bottom squeezed.',
  },
  {
    id: 'sagging',
    term: 'Sagging',
    match: ['sagging'],
    def: 'Bending with the ends lifted and the middle dropped, for example between two wave crests. The deck is squeezed and the bottom stretched.',
  },
  {
    id: 'buckling',
    term: 'Buckling',
    match: ['buckling', 'buckle', 'buckles'],
    def: 'A thin plate or bar suddenly bowing sideways when it is squeezed. Stiffeners are there to stop it.',
  },
  {
    id: 'ballast',
    term: 'Ballast',
    match: ['ballast'],
    def: 'Sea water pumped into tanks to keep the ship stable and deep enough in the water when it has little or no cargo.',
  },
  {
    id: 'cofferdam',
    term: 'Cofferdam',
    match: ['cofferdam'],
    def: 'A narrow empty space between two tanks, so a leak in one wall cannot reach the next space directly.',
  },
  {
    id: 'scantlings',
    term: 'Scantlings',
    match: ['scantlings'],
    def: 'The sizes of the structure: plate thicknesses and stiffener sizes.',
  },
  {
    id: 'fore-aft',
    term: 'Fore and aft',
    match: ['fore and aft', 'fore-aft'],
    def: 'Along the length of the ship, from bow (fore) to stern (aft). Across the ship is called transverse.',
  },
];

export const TERM_BY_ID = Object.fromEntries(GLOSSARY.map((t) => [t.id, t])) as Record<string, Term>;
