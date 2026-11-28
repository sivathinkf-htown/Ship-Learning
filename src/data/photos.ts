// Real-world photos for the Learn part panel, grouped by structure tag (src/data/structures.ts),
// so one set of photos serves every ship type that has that structure.
//
// Allowed licences (owner's choice, Nov 2026):
//   1. No copyright: public domain (US government works, old photos) or CC0.
//   2. Free with credit: CC BY or CC BY-SA, with the photographer named in the footnote.
// Not allowed: non-commercial (NC), no-changes (ND), "no known restrictions", company or press photos.
// Every photo needs its licence checked on Wikimedia Commons and a footnote reference.
// Photos are shown from Wikimedia Commons (not copied into this repo).

export interface Photo {
  /** Wikimedia Commons file name, without "File:". */
  file: string;
  /** What you're looking at, in plain words. */
  caption: string;
  /** Who took or published it, and when. */
  credit: string;
  /** Where the original is kept (archive and ID). */
  archive?: string;
  /** Why it is free to use. */
  licence: string;
  /** A drawing rather than a photo. */
  drawing?: boolean;
}

/** A link to real-world pictures we don't copy (accident reports etc.). Linking is fine for any source. */
export interface PhotoRef {
  title: string;
  /** What you'll see there. */
  note: string;
  publisher: string;
  url: string;
}

const LOC_OWI =
  'Public domain: Library of Congress, Farm Security Administration / Office of War Information collection (US government photos, free to use).';
const OWI = 'US Office of War Information, Liberty ship building series, 1943';

/** Liberty ship (1943 US cargo ship) building series on Wikimedia Commons, from the Library of Congress. */
const L = (n: string, caption: string, extra: Partial<Photo> = {}): Photo => ({
  file: `Liberty ship construction ${n}.jpg`,
  caption,
  credit: OWI,
  licence: LOC_OWI,
  ...extra,
});

const keelLaying = L('02 keel laying', 'Keel plates being laid on the second day of building a Liberty cargo ship.', {
  credit: 'US Office of War Information, Bethlehem-Fairfield shipyard, Baltimore, March 1943',
  archive: 'Library of Congress, Prints and Photographs, fsa.8e01452',
});
const keelPlates = L('03 keel plates', 'Keel plates in place along the centreline: the first strip of the bottom.');
const bottom = L('04 bottom', 'The bottom taking shape on the building berth: bottom plating with the double bottom being built on it.');
const midBhd = L('05 midship bulkhead', 'A transverse bulkhead standing up amidships early in the build.');
const sidePlates = L('06 side plates', 'Side shell plates being fitted to the frames.', { credit: 'Alfred T. Palmer, US Office of War Information, 1943' });
const bulkheads = L('07 bulkheads', 'Transverse bulkheads standing across the hull, dividing it into compartments.');
const collision = L('08 collision bulkhead', 'The collision bulkhead: the first watertight wall behind the bow.');
const lowerDecks = L('09 lower decks', 'Lower decks being built inside the hull.');
const upperDecks = L('10 upper decks', 'Upper deck plating going on: the top of the hull girder.');

// ---- Colour photos ----
const CC0 = 'No copyright: the photographer gave it to the public domain (CC0).';
const BYSA2 = 'Free to use with credit (CC BY-SA 2.0).';
const BYSA4 = 'Free to use with credit (CC BY-SA 4.0).';

const nyon: Photo = {
  file: 'Bulk carrier Nyon.jpg',
  caption: 'Bulk carrier Nyon moored at a shipyard in Bremerhaven, Germany. The big painted wall along its length is the side shell.',
  credit: 'Tvabutzku1234, 2012',
  licence: CC0,
};
const leonardo: Photo = {
  file: 'LEONARDO (IMO 1030832), Bulk Carrier.jpg',
  caption: 'Bulk carrier Leonardo in the Port of Amsterdam. Side shell below, deck edge (sheerstrake) at the top of the side.',
  credit: 'Alfvanbeem, 2026',
  licence: CC0,
};
const asalet: Photo = {
  file: 'ASALET (IMO 9574169), Bulk Carrier, 001.jpg',
  caption: 'Bulk carrier Asalet. The row of large steel lids along the deck are the hatch covers over each hold.',
  credit: 'Wikimedia Commons contributor',
  licence: CC0,
};
const oocl: Photo = {
  file: 'OOCL DALIAN.(Container ship) (28237039302).jpg',
  caption: 'Container ship OOCL Dalian. The side shell runs the full length; the top strip of it, at the deck edge, is the sheerstrake.',
  credit: 'Bernard Spragg',
  licence: CC0,
};
const topView: Photo = {
  file: 'Bulk carrier ship view from top.jpg',
  caption: 'A bulk carrier seen from a drone: the deck, the raised hatch coamings and the hatch covers over each hold, with the narrow cross decks between them.',
  credit: 'Alet123, 2021',
  licence: BYSA4,
};
const keelBlocksBelfast: Photo = {
  file: 'Keel blocks, Belfast Dry Dock - geograph.org.uk - 878916.jpg',
  caption: 'Keel blocks in an empty dry dock in Belfast: the ship\'s keel sits on this row when the water is pumped out.',
  credit: 'Ross (geograph.org.uk)',
  licence: BYSA2,
};
const capeTown: Photo = {
  file: 'Workers painting a Boat in the dry-dock of Cape Town Harbour - South Africa.jpg',
  caption: 'Workers painting a vessel\'s hull in dry dock in Cape Town: the only time the bottom shell can be seen and repaired.',
  credit: 'Ian Barbour, 2012',
  licence: BYSA2,
};

// HAER (Historic American Engineering Record, US National Park Service): public domain.
const racerSection: Photo = {
  file: 'Cross Sections, Looking Aft and Looking Forward - American Racer, Suisun Bay Reserve Fleet, Benicia, Solano County, CA HAER CA-346 (sheet 6 of 7).png',
  caption:
    'A real ship\'s cross-sections, measured and drawn in 2008: the 1964 cargo ship American Racer. Look for the double bottom with its floors and girders, the side frames and the decks.',
  credit: 'Bryana Dubard, Historic American Engineering Record (HAER CA-346), 2008',
  archive: 'Library of Congress, Prints and Photographs',
  licence: 'Public domain: a US government (National Park Service) drawing.',
  drawing: true,
};

export const PHOTOS: Record<string, Photo[]> = {
  keel: [keelLaying, keelBlocksBelfast, keelPlates],
  bottom_shell: [capeTown, bottom, keelPlates],
  floor: [bottom, racerSection],
  bottom_girder: [bottom, racerSection],
  inner_bottom: [bottom],
  side_shell: [nyon, leonardo, sidePlates],
  sheerstrake: [leonardo, oocl],
  side_frame: [sidePlates, racerSection],
  transverse_bulkhead: [midBhd, bulkheads, collision],
  deck_plating: [topView, upperDecks, lowerDecks],
  cross_deck: [topView],
  hatch_coaming: [topView],
  hatch_cover: [topView, asalet],
};

// ---- Links to real damage (we link, we don't copy) ----
const lakeCarling: PhotoRef = {
  title: 'Hull fracture, bulk carrier Lake Carling (2002)',
  note: 'Photos of a 6 m crack in the side shell that started at the weld at the foot of a side frame.',
  publisher: 'Transportation Safety Board of Canada, report M02L0021',
  url: 'https://bst-tsb.gc.ca/eng/rapports-reports/marine/2002/m02l0021/m02l0021.html',
};
const americanMariner: PhotoRef = {
  title: 'Grounding of the bulk carrier American Mariner (2023)',
  note: 'Figure 5 (page 6): damage to the port water ballast tanks, photographed by the US Coast Guard.',
  publisher: 'US National Transportation Safety Board, MIR-24-16',
  url: 'https://ntsb.gov/investigations/AccidentReports/Reports/MIR2416.pdf',
};
const hammerhead: PhotoRef = {
  title: 'Flooding of the dive support vessel Hammerhead (2016)',
  note: 'Corroded bottom plating in the engine-room bilge, where the paint had broken down to bare steel.',
  publisher: 'US National Transportation Safety Board, MAB-17/20',
  url: 'https://www.ntsb.gov/investigations/AccidentReports/Reports/MAB1720.pdf',
};

export const PHOTO_REFS: Record<string, PhotoRef[]> = {
  side_shell: [lakeCarling, americanMariner],
  side_frame: [lakeCarling],
  bottom_shell: [americanMariner, hammerhead],
  bilge_plating: [americanMariner],
};

export const refsFor = (tag: string | null | undefined): PhotoRef[] => (tag ? (PHOTO_REFS[tag] ?? []) : []);

export const photosFor = (tag: string | null | undefined): Photo[] => (tag ? (PHOTOS[tag] ?? []) : []);

/** Image served by Wikimedia at the given width. */
export const photoUrl = (p: Photo, width: number) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(p.file)}?width=${width}`;

/** The photo's page on Wikimedia Commons (licence and full details). */
export const photoPage = (p: Photo) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file.replace(/ /g, '_'))}`;
