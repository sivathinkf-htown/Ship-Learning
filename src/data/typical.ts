// Rough typical sizes, so a learner gets a feel for scale. Draft: not from any rule table.
// Figures are for a mid-size double-hull tanker (about 240–250 m long, 42–44 m beam), the size
// the tanker model is drawn at. Real ships vary with size, steel grade and design.

/** One line per tanker part: plate thickness, stiffener size or spacing. */
export const TYPICAL_TANKER: Record<string, string> = {
  'deck-plating': 'Plates about 15–18 mm thick.',
  'stringer-plate': 'About 18–22 mm thick, usually the thickest deck plate.',
  sheerstrake: 'About 18–22 mm thick, often thicker than the side shell below it.',
  'side-shell': 'About 15–18 mm thick.',
  bilge: 'About 16–20 mm thick, with a turn radius of roughly 2–5 m.',
  'bottom-shell': 'About 16–20 mm thick.',
  keel: 'About 18–22 mm thick and roughly 2 m wide.',
  'inner-bottom': 'About 15–18 mm thick, about 2–2.5 m above the bottom shell (2.2 m in this model).',
  hopper: 'About 14–17 mm thick.',
  'inner-side': 'About 14–17 mm thick, about 2–2.5 m in from the side shell (2.4 m in this model).',
  'lb-top-strake': 'About 14–18 mm thick.',
  'lb-plating': 'About 12–16 mm thick.',
  'lb-bottom-strake': 'About 14–18 mm thick.',
  'bottom-girders': 'About 13–16 mm thick, the full height of the double bottom. The centre girder is usually the thickest.',
  'wing-stringers': 'About 11–14 mm thick, spaced about 3–5 m apart up the side.',
  'deck-longis': 'T-bars about 300–400 mm deep, about 800–900 mm apart (900 mm in this model).',
  'sheerstrake-longis': 'About 250–400 mm deep, about 800–900 mm apart.',
  'side-longis': 'Bulb flats or T-bars about 250–450 mm deep, about 800–900 mm apart. Deeper near the bottom, where the sea pressure is higher.',
  'bilge-longis': 'About 250–400 mm deep, about 800–900 mm apart.',
  'bottom-longis': 'T-bars about 400–500 mm deep, about 800–900 mm apart.',
  'inner-bottom-longis': 'T-bars about 350–450 mm deep, about 800–900 mm apart.',
  'hopper-longis': 'About 300–400 mm deep, about 800–900 mm apart.',
  'inner-side-longis': 'About 250–400 mm deep, about 800–900 mm apart.',
  'lb-longis': 'About 250–400 mm deep, about 800–900 mm apart.',
  'deck-transverse': 'Webs about 1–1.5 m deep, one at each web frame, roughly every 3.5–5 m (4.2 m in this model).',
  'wing-vertical-web': 'About 11–14 mm thick, one at each web frame, roughly every 3.5–5 m (4.2 m in this model).',
  'db-floor': 'About 13–16 mm thick, one at each web frame, roughly every 3.5–5 m (4.2 m in this model).',
  'lb-vertical-web': 'Webs about 1–2 m deep, one at each web frame.',
  'transverse-bulkhead': 'Plating about 12–16 mm thick, usually thicker towards the bottom, where the liquid pressure is highest.',
};
