// Parametric mid-ship block of a membrane-type LNG carrier: double hull with a chamfered
// (octagon-like) inner hull, upper and lower chamfers, and a raised trunk deck on top of the tank.
// The thin membrane and insulation inside the tank are not hull structure and are not shown.
// Simplified, not to scale for any real ship.

import { arc, ellipse, plate, polylinePlates, sectionPlate, type V2 } from './geom';
import { awayFrom, Builder, closeOutline, range, type ShipModel } from './builder';

export const GAS = {
  half: 21.5,
  D: 26, // main deck
  DB: 2.8,
  W: 3.2,
  R: 3,
  lowKx: 13, // lower chamfer starts (inner bottom edge)
  lowTopY: 8.1, // lower chamfer meets inner side
  upY: 20.5, // upper chamfer starts on inner side
  trunkX: 13.5, // trunk side
  trunkH: 4, // trunk height above main deck
  L: 12.6,
  t: 0.09,
  s: 0.9,
  stringerYs: [11.5, 16],
  girderXs: [5, 10],
};

export function buildGas(): ShipModel {
  const { half, D, DB, W, R, lowKx, lowTopY, upY, trunkX, trunkH, L, t, s } = GAS;
  const xi = half - W;
  const TD = D + trunkH; // trunk deck height
  const bilgeC: V2 = [half - R, R];
  const webs = [-4.2, 0, 4.2];
  const zf = L / 2 + 0.05;
  const b = new Builder(L);

  // ---- Outer hull and decks ----
  b.s('trunk-deck', plate([0, TD], [trunkX, TD], t, L));
  b.s('trunk-side', plate([trunkX, D], [trunkX, TD], t, L));
  b.s('deck-plating', plate([trunkX, D], [half - 1.4, D], t, L));
  b.s('stringer-plate', plate([half - 1.4, D], [half, D], t, L));
  b.s('sheerstrake', plate([half, D - 2.6], [half, D], t, L));
  b.s('side-shell', plate([half, R], [half, D - 2.6], t, L));
  b.s('bilge', ...polylinePlates(arc(bilgeC, R, -90, 0, 8), t, L));
  b.s('bottom-shell', plate([1, 0], [half - R, 0], t, L));
  b.c('keel', plate([-1, 0], [1, 0], t * 1.3, L));

  // ---- Inner hull (cargo tank boundary) ----
  b.s('inner-bottom', plate([0, DB], [lowKx, DB], t, L));
  b.s('lower-chamfer', plate([lowKx, DB], [xi, lowTopY], t, L));
  b.s('inner-side', plate([xi, lowTopY], [xi, upY], t, L));
  b.s('upper-chamfer', plate([xi, upY], [trunkX, D], t, L));

  // ---- Girders and stringers ----
  b.c('bottom-girders', plate([0, 0], [0, DB], 0.07, L));
  for (const x of GAS.girderXs) b.s('bottom-girders', plate([x, 0], [x, DB], 0.06, L));
  for (const y of GAS.stringerYs) b.s('side-stringers', plate([xi, y], [half, y], 0.06, L));

  // ---- Longitudinals ----
  for (const x of range(s, trunkX - 0.5, s)) b.stiff('deck-longis', 'T', [x, TD - t / 2], [0, -1], 0.45);
  for (const x of range(trunkX + 0.6, half - 0.4, s)) b.stiff('deck-longis', 'L', [x, D - t / 2], [0, -1], 0.3);
  for (const y of range(R + 0.6, D - 0.5, s))
    if (awayFrom(y, GAS.stringerYs, 0.35)) b.stiff('side-longis', 'bulb', [half - t / 2, y], [-1, 0], 0.32);
  for (const y of range(lowTopY + 0.6, upY - 0.4, s))
    if (awayFrom(y, GAS.stringerYs, 0.35)) b.stiff('inner-side-longis', 'bulb', [xi + t / 2, y], [1, 0], 0.3);
  for (const x of range(s, half - R - 0.2, s))
    if (awayFrom(x, GAS.girderXs, 0.3)) b.stiff('bottom-longis', 'T', [x, t / 2], [0, 1], 0.5);
  for (const x of range(s, lowKx - 0.4, s))
    if (awayFrom(x, GAS.girderXs, 0.3)) b.stiff('inner-bottom-longis', 'T', [x, DB - t / 2], [0, -1], 0.5);
  // Chamfer longitudinals sit on the ballast/void side.
  const lowLen = Math.hypot(xi - lowKx, lowTopY - DB);
  const lu: V2 = [(xi - lowKx) / lowLen, (lowTopY - DB) / lowLen];
  const ln: V2 = [lu[1], -lu[0]];
  for (const k of range(0.9, lowLen - 0.6, s))
    b.stiff('chamfer-longis', 'L', [lowKx + lu[0] * k + (ln[0] * t) / 2, DB + lu[1] * k + (ln[1] * t) / 2], ln, 0.3);
  const upLen = Math.hypot(xi - trunkX, D - upY);
  const uu: V2 = [(trunkX - xi) / upLen, (D - upY) / upLen];
  const un: V2 = [uu[1], -uu[0]];
  for (const k of range(0.9, upLen - 0.6, s))
    b.stiff('chamfer-longis', 'L', [xi + uu[0] * k + (un[0] * t) / 2, upY + uu[1] * k + (un[1] * t) / 2], un, 0.3);
  for (const a of [-67.5, -45, -22.5]) {
    const r = (a * Math.PI) / 180;
    const o: V2 = [Math.cos(r), Math.sin(r)];
    b.stiff('bilge-longis', 'L', [bilgeC[0] + (R - t / 2) * o[0], bilgeC[1] + (R - t / 2) * o[1]], [-o[0], -o[1]], 0.3);
  }

  // ---- Transverse members at web stations ----
  const lowerOutline: V2[] = [[0.05, 0], [half - R, 0], ...arc(bilgeC, R, -90, 0, 8).slice(1), [half, lowTopY], [xi, lowTopY], [lowKx, DB], [0.05, DB]];
  const sideOutline: V2[] = [
    [xi, lowTopY],
    [half, lowTopY],
    [half, upY],
    [xi, upY],
  ];
  const upperOutline: V2[] = [
    [xi, upY],
    [half, upY],
    [half, D],
    [trunkX, D],
  ];
  for (const z of webs) {
    b.s('db-floor', sectionPlate(lowerOutline, [ellipse([3, 1.4], 0.9, 0.5), ellipse([8, 1.4], 0.9, 0.5), ellipse([17.5, 3.6], 0.8, 0.8)], 0.06, z));
    b.s('side-web', sectionPlate(sideOutline, [9.8, 13.8, 18.2].map((y) => ellipse([xi + W / 2, y], 0.7, 0.9)), 0.06, z));
    b.s('side-web', sectionPlate(upperOutline, [ellipse([19.5, 23.4], 0.8, 0.8)], 0.06, z));
  }

  // ---- Transverse (cofferdam) bulkhead at the aft end ----
  const bz = -L / 2;
  const tankOutline: V2[] = [
    [0.05, DB],
    [lowKx, DB],
    [xi, lowTopY],
    [xi, upY],
    [trunkX, D],
    [trunkX, TD],
    [0.05, TD],
  ];
  b.s(
    'transverse-bulkhead',
    sectionPlate(tankOutline, [], 0.09, bz),
    sectionPlate(lowerOutline, [], 0.09, bz),
    sectionPlate(sideOutline, [], 0.09, bz),
    sectionPlate(upperOutline, [], 0.09, bz),
  );
  for (const x of range(1, xi - 0.6, 1.2)) {
    const yb = x <= lowKx ? DB : DB + ((x - lowKx) / (xi - lowKx)) * (lowTopY - DB);
    const yt = x <= trunkX ? TD : upY + ((xi - x) / (xi - trunkX)) * (D - upY);
    const st = plate([x, yb], [x, yt], 0.04, 0.45);
    st.translate(0, 0, bz + 0.27);
    b.s('transverse-bulkhead', st);
  }

  const wz = webs[webs.length - 1] + 0.05;
  const anchors: ShipModel['anchors'] = {
    'trunk-deck': [7, TD + 0.1, zf],
    'trunk-side': [trunkX, D + 2, zf],
    'deck-plating': [17, D + 0.1, zf],
    'stringer-plate': [20.8, D + 0.1, zf],
    sheerstrake: [half + 0.15, 24.7, zf],
    'side-shell': [half + 0.15, 12, zf],
    bilge: [bilgeC[0] + (R + 0.15) * Math.cos(-0.2), bilgeC[1] + (R + 0.15) * Math.sin(-0.2), zf],
    'bottom-shell': [13, -0.1, zf],
    keel: [0, -0.1, zf],
    'inner-bottom': [7, DB, zf],
    'lower-chamfer': [15.6, 5.2, zf],
    'inner-side': [xi, 14, zf],
    'upper-chamfer': [15.9, 23.2, zf],
    'bottom-girders': [10, 1.4, zf],
    'side-stringers': [19.9, 16, zf],
    'deck-longis': [4.5, TD - 0.45, zf],
    'side-longis': [21.1, 6, zf],
    'inner-side-longis': [xi + 0.3, 18.5, zf],
    'chamfer-longis': [16.4, 4.8, zf],
    'bilge-longis': [bilgeC[0] + (R - 0.45) * Math.cos(-1.18), bilgeC[1] + (R - 0.45) * Math.sin(-1.18), zf],
    'bottom-longis': [6.3, 0.5, zf],
    'inner-bottom-longis': [11.7, DB - 0.5, zf],
    'db-floor': [5.5, 1.4, wz],
    'side-web': [19.9, 22, wz],
    'transverse-bulkhead': [6, 14, bz - 0.1],
  };

  const pad = 0.6;
  const outline = closeOutline([
    [trunkX + pad, TD + pad],
    [trunkX + pad, D + pad],
    [half + pad, D + pad],
    [half + pad, R],
    ...arc(bilgeC, R + pad, 0, -90, 10),
    [0, -pad],
  ]);
  return b.assemble(anchors, { half, D, L, top: TD }, outline);
}
