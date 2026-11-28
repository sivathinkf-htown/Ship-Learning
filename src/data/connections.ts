// Which parts each part rests on (passes its load to). "Holds up" is worked out from the same list.
// Written for the tanker; other ships use the entries whose part ids they share. Draft.

export const RESTS_ON: Record<string, string[]> = {
  'deck-plating': ['deck-longis'],
  'stringer-plate': ['deck-longis', 'sheerstrake'],
  sheerstrake: ['sheerstrake-longis'],
  'side-shell': ['side-longis', 'hold-frames', 'side-frames'],
  bilge: ['bilge-longis'],
  'bottom-shell': ['bottom-longis'],
  keel: ['bottom-longis', 'bottom-girders'],
  'inner-bottom': ['inner-bottom-longis'],
  hopper: ['hopper-longis'],
  'inner-side': ['inner-side-longis'],
  'lb-top-strake': ['lb-longis'],
  'lb-plating': ['lb-longis'],
  'lb-bottom-strake': ['lb-longis'],
  'deck-longis': ['deck-transverse', 'transverse-bulkhead'],
  'sheerstrake-longis': ['wing-vertical-web', 'transverse-bulkhead'],
  'side-longis': ['wing-vertical-web', 'side-web', 'transverse-bulkhead'],
  'bilge-longis': ['db-floor', 'transverse-bulkhead'],
  'bottom-longis': ['db-floor', 'transverse-bulkhead'],
  'inner-bottom-longis': ['db-floor', 'transverse-bulkhead'],
  'hopper-longis': ['db-floor', 'transverse-bulkhead'],
  'inner-side-longis': ['wing-vertical-web', 'side-web', 'transverse-bulkhead'],
  'lb-longis': ['lb-vertical-web', 'transverse-bulkhead'],
  'deck-transverse': ['inner-side', 'lb-vertical-web'],
  'wing-vertical-web': ['wing-stringers', 'db-floor'],
  'side-web': ['side-stringers', 'db-floor'],
  'wing-stringers': ['transverse-bulkhead'],
  'side-stringers': ['transverse-bulkhead'],
  'db-floor': ['bottom-girders', 'transverse-bulkhead'],
  'lb-vertical-web': ['db-floor'],
  'bottom-girders': ['transverse-bulkhead'],
  'transverse-bulkhead': ['side-shell', 'deck-plating', 'bottom-shell'],
  // Bulk carrier: single-skin side, framed up and down.
  'hold-frames': ['topside-transverse', 'hopper-transverse'],
  'topside-slope': ['topside-slope-longis'],
  'topside-slope-longis': ['topside-transverse', 'transverse-bulkhead'],
  'topside-transverse': ['transverse-bulkhead'],
  'hopper-transverse': ['db-floor'],
  // Offshore supply vessel: transverse framing.
  'side-frames': ['web-frames', 'deck-longis', 'bottom-longis'],
  'web-frames': ['transverse-bulkhead'],
};

/** Parts this part rests on, and parts that rest on it, limited to parts the ship has. */
export function connectionsOf(partId: string, has: (id: string) => boolean) {
  const restsOn = (RESTS_ON[partId] ?? []).filter(has);
  const holdsUp = Object.entries(RESTS_ON)
    .filter(([id, on]) => on.includes(partId) && has(id))
    .map(([id]) => id);
  return { restsOn, holdsUp };
}
