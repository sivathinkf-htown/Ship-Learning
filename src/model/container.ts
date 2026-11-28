// Parametric mid-ship block of a container ship: double bottom, double side with stringer decks,
// an upper "torsion box" in each side, a tall continuous hatch coaming and a hatch cover.
// Simplified, not to scale for any real ship.

import { arc, ellipse, plate, polylinePlates, sectionPlate, type V2 } from './geom';
import { awayFrom, Builder, closeOutline, range, type ShipModel } from './builder';

export const CONTAINER = {
  half: 20,
  D: 24,
  DB: 2.2,
  W: 2.6, // double-side width
  R: 3,
  L: 13.2,
  t: 0.09,
  s: 0.85,
  boxY: 21.2, // torsion-box bottom plate (passage deck)
  stringerYs: [7.5, 13, 17.5],
  girderXs: [5, 10, 15],
  coamingH: 2.4,
};

export function buildContainer(): ShipModel {
  const { half, D, DB, W, R, L, t, s, boxY, coamingH } = CONTAINER;
  const xi = half - W;
  const bilgeC: V2 = [half - R, R];
  const webs = [-4.4, 0, 4.4];
  const zf = L / 2 + 0.05;
  const b = new Builder(L);

  // Where the bilge arc reaches double-bottom height.
  const aDB = (Math.asin((DB - R) / R) * 180) / Math.PI;
  const xDB = bilgeC[0] + R * Math.cos((aDB * Math.PI) / 180);

  // ---- Plating ----
  b.s('deck-plating', plate([xi, D], [half - 1.2, D], t, L));
  b.s('stringer-plate', plate([half - 1.2, D], [half, D], t, L));
  b.s('sheerstrake', plate([half, D - 3], [half, D], t, L));
  b.s('side-shell', plate([half, R], [half, D - 3], t, L));
  b.s('bilge', ...polylinePlates(arc(bilgeC, R, -90, 0, 8), t, L));
  b.s('bottom-shell', plate([1, 0], [half - R, 0], t, L));
  b.c('keel', plate([-1, 0], [1, 0], t * 1.3, L));
  b.s('inner-bottom', plate([0, DB], [xDB, DB], t, L));
  b.s('inner-side', plate([xi, DB], [xi, D], t, L));
  b.s('torsion-box', plate([xi, boxY], [half, boxY], t, L));

  // ---- Girders and stringer decks ----
  b.c('bottom-girders', plate([0, 0], [0, DB], 0.07, L));
  for (const x of CONTAINER.girderXs) b.s('bottom-girders', plate([x, 0], [x, DB], 0.06, L));
  for (const y of CONTAINER.stringerYs) b.s('side-stringers', plate([xi, y], [half, y], 0.06, L));

  // ---- Longitudinals ----
  for (const x of range(xi + 0.6, half - 0.4, s)) b.stiff('deck-longis', 'T', [x, D - t / 2], [0, -1], 0.4);
  const sideYs = [...CONTAINER.stringerYs, boxY];
  for (const y of range(R + 0.6, D - 0.6, s))
    if (awayFrom(y, sideYs, 0.35)) b.stiff('side-longis', 'bulb', [half - t / 2, y], [-1, 0], 0.32);
  for (const y of range(DB + 0.7, D - 0.6, s))
    if (awayFrom(y, sideYs, 0.35)) b.stiff('inner-side-longis', 'bulb', [xi + t / 2, y], [1, 0], 0.3);
  for (const a of [-67.5, -45]) {
    const r = (a * Math.PI) / 180;
    const o: V2 = [Math.cos(r), Math.sin(r)];
    b.stiff('bilge-longis', 'L', [bilgeC[0] + (R - t / 2) * o[0], bilgeC[1] + (R - t / 2) * o[1]], [-o[0], -o[1]], 0.32);
  }
  for (const x of range(s, half - R - 0.2, s))
    if (awayFrom(x, CONTAINER.girderXs, 0.3)) b.stiff('bottom-longis', 'T', [x, t / 2], [0, 1], 0.45);
  for (const x of range(s, xDB - 0.4, s))
    if (awayFrom(x, CONTAINER.girderXs, 0.3)) b.stiff('inner-bottom-longis', 'T', [x, DB - t / 2], [0, -1], 0.45);

  // ---- Transverse members at web stations ----
  const floorOutline: V2[] = [[0.05, 0], [half - R, 0], ...arc(bilgeC, R, -90, aDB, 6).slice(1), [0.05, DB]];
  const sideWeb: V2[] = [[xi, DB], [xDB, DB], ...arc(bilgeC, R, aDB, 0, 4).slice(1), [half, boxY], [xi, boxY]];
  const boxWeb: V2[] = [
    [xi, boxY],
    [half, boxY],
    [half, D],
    [xi, D],
  ];
  for (const z of webs) {
    b.s('db-floor', sectionPlate(floorOutline, [2.5, 7.5, 12.5].map((x) => ellipse([x, 1.1], 0.8, 0.45)), 0.06, z));
    b.s('side-web', sectionPlate(sideWeb, [5, 10.2, 15.3, 19.3].map((y) => ellipse([xi + W / 2, y], 0.6, 0.9)), 0.06, z));
    b.s('side-web', sectionPlate(boxWeb, [ellipse([xi + W / 2, (boxY + D) / 2], 0.6, 0.6)], 0.06, z));
  }

  // ---- Hatch coaming (continuous, on top of the inner side) and hatch cover ----
  b.s('hatch-coaming', plate([xi, D], [xi, D + coamingH], 0.08, L), plate([xi - 0.1, D + coamingH], [xi + 0.6, D + coamingH], 0.07, L));
  b.c('hatch-cover', plate([-xi - 0.4, D + coamingH + 0.12], [xi + 0.4, D + coamingH + 0.12], 0.09, L));
  b.s('hatch-cover', plate([xi + 0.4, D + coamingH - 0.5], [xi + 0.4, D + coamingH + 0.12], 0.06, L));

  // ---- Transverse bulkhead at the aft end, with cell guides on its forward face ----
  const bz = -L / 2;
  const holdOutline: V2[] = [
    [0.05, DB],
    [xi, DB],
    [xi, D],
    [0.05, D],
  ];
  b.s(
    'transverse-bulkhead',
    sectionPlate(holdOutline, [], 0.09, bz),
    sectionPlate(floorOutline, [], 0.09, bz),
    sectionPlate(sideWeb, [], 0.09, bz),
    sectionPlate(boxWeb, [], 0.09, bz),
  );
  for (const y of [8, 14, 19.5]) {
    const st = plate([0.05, y], [xi, y], 0.05, 0.6);
    st.translate(0, 0, bz + 0.35);
    b.s('transverse-bulkhead', st);
  }
  // Cell guides: vertical angles where container corners sit (every 2.5 m here).
  for (const x of range(1.25, xi - 0.6, 2.5)) {
    const g1 = plate([x, DB], [x, D], 0.25, 0.04);
    g1.translate(0, 0, bz + 0.2);
    const g2 = plate([x - 0.12, DB], [x - 0.12, D], 0.04, 0.4);
    g2.translate(0, 0, bz + 0.25);
    b.s('cell-guides', g1, g2);
  }

  const wz = webs[webs.length - 1] + 0.05;
  const anchors: ShipModel['anchors'] = {
    'deck-plating': [18.4, D + 0.1, zf],
    'stringer-plate': [19.5, D + 0.1, zf],
    sheerstrake: [half + 0.15, 22.5, zf],
    'side-shell': [half + 0.15, 10, zf],
    bilge: [bilgeC[0] + (R + 0.15) * Math.cos(-0.2), bilgeC[1] + (R + 0.15) * Math.sin(-0.2), zf],
    'bottom-shell': [12, -0.1, zf],
    keel: [0, -0.1, zf],
    'inner-bottom': [8, DB, zf],
    'inner-side': [xi, 11, zf],
    'torsion-box': [18.7, boxY, zf],
    'bottom-girders': [10, 1.1, zf],
    'side-stringers': [18.7, 13, zf],
    'deck-longis': [19.1, D - 0.4, zf],
    'side-longis': [19.7, 5.4, zf],
    'inner-side-longis': [xi + 0.3, 16, zf],
    'bilge-longis': [bilgeC[0] + (R - 0.45) * Math.cos(-1.18), bilgeC[1] + (R - 0.45) * Math.sin(-1.18), zf],
    'bottom-longis': [6.8, 0.45, zf],
    'inner-bottom-longis': [12.6, DB - 0.45, zf],
    'db-floor': [3.9, 1.1, wz],
    'side-web': [18.7, 3.0, wz],
    'hatch-coaming': [xi, D + 1.2, zf],
    'hatch-cover': [8, D + coamingH + 0.2, zf],
    'transverse-bulkhead': [6, 11, bz - 0.1],
    'cell-guides': [3.75, 16, bz + 0.3],
  };

  const pad = 0.6;
  const outline = closeOutline([[half + pad, D + pad], [half + pad, R], ...arc(bilgeC, R + pad, 0, -90, 10), [0, -pad]]);
  return b.assemble(anchors, { half, D, L, top: D + coamingH }, outline);
}
