import type * as THREE from 'three';
// Parametric mid-ship block of a double-hull oil tanker (single centreline bulkhead),
// for any real ship: plate and stiffener sizes are exaggerated so they are visible.

import { arc, edgeFlange, ellipse, plate, polylinePlates, sectionPlate, type V2 } from './geom';
import { awayFrom, Builder, closeOutline, range, type ShipModel } from './builder';

export const DIM = {
  half: 21, // half breadth (B = 42 m)
  D: 21, // depth
  DB: 2.2, // double-bottom height
  W: 2.4, // double-side (wing ballast tank) width
  R: 3.5, // bilge radius
  hopperKnuckleX: 14, // where the inner bottom meets the hopper
  hopperTopY: 6.8, // where the hopper meets the inner side
  stringerPlateX: 19, // inboard edge of the stringer plate
  sheerY: 18.6, // bottom edge of the sheerstrake
  lbTopY: 18.6, // longitudinal bulkhead: bottom of top strake
  lbBotY: 4.6, // longitudinal bulkhead: top of bottom strake
  L: 12.6, // block length (three web-frame spaces)
  webs: [-4.2, 0, 4.2], // web-frame stations
  bhdZ: -6.3, // transverse bulkhead at the aft end of the block
  s: 0.9, // longitudinal spacing
  t: 0.09, // shell plate thickness (exaggerated)
  stringerYs: [10.5, 15.5],
  girderXs: [5, 10],
};

export function buildTanker(): ShipModel {
  const d = DIM;
  const { half, D, DB, W, R, L, t, s } = d;
  const xi = half - W; // inner side x
  const bilgeC: V2 = [half - R, R];
  const hk = d.hopperKnuckleX;
  const hTop = d.hopperTopY;
  const zf = L / 2 + 0.05; // forward face, for labels

  const b = new Builder(L);
  const put = (bag: 'stbd' | 'centre', id: string, g: THREE.BufferGeometry[]) => (bag === 'stbd' ? b.s(id, ...g) : b.c(id, ...g));
  const stbd = 'stbd' as const;
  const centre = 'centre' as const;
  const stiff = b.stiff.bind(b);

  // ---- Plating -------------------------------------------------------------
  put(stbd, 'deck-plating', [plate([0, D], [d.stringerPlateX, D], t, L)]);
  put(stbd, 'stringer-plate', [plate([d.stringerPlateX, D], [half, D], t, L)]);
  put(stbd, 'sheerstrake', [plate([half, d.sheerY], [half, D], t, L)]);
  put(stbd, 'side-shell', [plate([half, R], [half, d.sheerY], t, L)]);
  put(stbd, 'bilge', polylinePlates(arc(bilgeC, R, -90, 0, 8), t, L));
  put(stbd, 'bottom-shell', [plate([1, 0], [half - R, 0], t, L)]);
  put(centre, 'keel', [plate([-1, 0], [1, 0], t * 1.3, L)]);
  put(stbd, 'inner-bottom', [plate([0, DB], [hk, DB], t, L)]);
  put(stbd, 'hopper', [plate([hk, DB], [xi, hTop], t, L)]);
  put(stbd, 'inner-side', [plate([xi, hTop], [xi, D], t, L)]);
  put(centre, 'lb-top-strake', [plate([0, d.lbTopY], [0, D], t, L)]);
  put(centre, 'lb-plating', [plate([0, d.lbBotY], [0, d.lbTopY], t, L)]);
  put(centre, 'lb-bottom-strake', [plate([0, DB], [0, d.lbBotY], t, L)]);

  // ---- Girders and stringers -----------------------------------------------
  for (const y of d.stringerYs) put(stbd, 'wing-stringers', [plate([xi, y], [half, y], 0.06, L)]);
  put(centre, 'bottom-girders', [plate([0, 0], [0, DB], 0.07, L)]);
  for (const x of d.girderXs) put(stbd, 'bottom-girders', [plate([x, 0], [x, DB], 0.06, L)]);

  // ---- Longitudinals (stiffeners running fore-aft) ------------------------------
  for (const x of range(s, half - s / 2, s)) stiff('deck-longis', 'T', [x, D - t / 2], [0, -1], 0.5);
  for (const y of [19.4, 20.3]) stiff('sheerstrake-longis', 'bulb', [half - t / 2, y], [-1, 0], 0.35);
  for (const y of range(4.4, 18.2, s))
    if (awayFrom(y, d.stringerYs, 0.35)) stiff('side-longis', 'bulb', [half - t / 2, y], [-1, 0], 0.35);
  for (const a of [-67.5, -45, -22.5]) {
    const r = (a * Math.PI) / 180;
    const out: V2 = [Math.cos(r), Math.sin(r)];
    stiff('bilge-longis', 'L', [bilgeC[0] + (R - t / 2) * out[0], bilgeC[1] + (R - t / 2) * out[1]], [-out[0], -out[1]], 0.35);
  }
  for (const x of range(s, half - R - 0.2, s))
    if (awayFrom(x, d.girderXs, 0.3)) stiff('bottom-longis', 'T', [x, t / 2], [0, 1], 0.45);
  for (const x of range(s, hk - 0.4, s))
    if (awayFrom(x, d.girderXs, 0.3)) stiff('inner-bottom-longis', 'T', [x, DB - t / 2], [0, -1], 0.45);
  const hu: V2 = [Math.SQRT1_2, Math.SQRT1_2];
  const hn: V2 = [Math.SQRT1_2, -Math.SQRT1_2];
  for (const k of range(0.9, 5.4, s))
    stiff('hopper-longis', 'L', [hk + hu[0] * k + (hn[0] * t) / 2, DB + hu[1] * k + (hn[1] * t) / 2], hn, 0.35);
  for (const y of range(7.6, 20.2, s))
    if (awayFrom(y, d.stringerYs, 0.35)) stiff('inner-side-longis', 'bulb', [xi + t / 2, y], [1, 0], 0.3);
  for (const y of range(3.1, 20.1, s)) stiff('lb-longis', 'bulb', [t / 2, y], [1, 0], 0.35);

  // ---- Web frame ring (transverse members) at each station --------------------
  const floorOutline: V2[] = [
    [0.05, 0],
    [half - R, 0],
    ...arc(bilgeC, R, -90, 0, 8).slice(1),
    [half, hTop],
    [xi, hTop],
    [hk, DB],
    [0.05, DB],
  ];
  const wingOutline: V2[] = [
    [xi, hTop],
    [half, hTop],
    [half, D],
    [xi, D],
  ];
  const deckTrans: V2[] = [
    [0.05, D],
    [xi, D],
    [xi, 17.0],
    [16.2, 19.4],
    [2.05, 19.4],
    [0.05, 17.4],
  ];
  const lbWeb: V2[] = [
    [0.05, DB],
    [3.25, DB],
    [1.25, 4.2],
    [1.25, 18.6],
    [0.05, 17.4],
  ];
  for (const z of d.webs) {
    put(stbd, 'db-floor', [
      sectionPlate(
        floorOutline,
        [ellipse([2.5, 1.1], 0.8, 0.45), ellipse([7.5, 1.1], 0.8, 0.45), ellipse([12, 1.1], 0.8, 0.45), ellipse([17.6, 3.8], 0.7, 0.7)],
        0.06,
        z,
      ),
    ]);
    put(stbd, 'wing-vertical-web', [
      sectionPlate(wingOutline, [8.6, 13, 18].map((y) => ellipse([19.8, y], 0.6, 0.9)), 0.06, z),
    ]);
    put(stbd, 'deck-transverse', [sectionPlate(deckTrans, [], 0.06, z), ...edgeFlange(deckTrans.slice(2), 0.5, z)]);
    put(stbd, 'lb-vertical-web', [sectionPlate(lbWeb, [], 0.06, z), ...edgeFlange(lbWeb.slice(1, 4), 0.45, z)]);
  }

  const bz = d.bhdZ;
  const cargoOutline: V2[] = [
    [0.05, DB],
    [hk, DB],
    [xi, hTop],
    [xi, D],
    [0.05, D],
  ];
  put(stbd, 'transverse-bulkhead', [
    sectionPlate(cargoOutline, [], 0.09, bz),
    sectionPlate(floorOutline, [], 0.09, bz),
    sectionPlate(wingOutline, [], 0.09, bz),
  ]);
  for (const x of range(1.0, xi - 0.6, s)) {
    const yb = x <= hk ? DB : DB + (x - hk);
    const web = plate([x, yb], [x, D], 0.04, 0.4);
    web.translate(0, 0, bz + 0.25);
    put(stbd, 'transverse-bulkhead', [web]);
  }

  const wz = d.webs[d.webs.length - 1] + 0.05;

  // Label anchors, spread out so the item-number bubbles do not overlap.
  const at = (deg: number, r: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [bilgeC[0] + r * Math.cos(a), bilgeC[1] + r * Math.sin(a)];
  };
  const anchors: ShipModel['anchors'] = {
    'deck-plating': [9, D + 0.1, zf],
    'stringer-plate': [20, D + 0.1, zf],
    sheerstrake: [half + 0.15, 18.9, zf],
    'side-shell': [half + 0.15, 12.5, zf],
    bilge: [...at(-12, R + 0.15), zf],
    'bottom-shell': [14.5, -0.1, zf],
    keel: [0, -0.1, zf],
    'inner-bottom': [8.5, DB, zf],
    hopper: [15.0, 3.2, zf],
    'inner-side': [xi, 14.2, zf],
    'lb-top-strake': [0, 19.8, zf],
    'lb-plating': [0, 11.5, zf],
    'lb-bottom-strake': [0, 3.4, zf],
    'wing-stringers': [19.8, 15.5, zf],
    'bottom-girders': [10, 0.9, zf],
    'deck-longis': [4.5, D - 0.5, zf],
    'sheerstrake-longis': [20.55, 20.3, zf],
    'side-longis': [20.6, 7.1, zf],
    'bilge-longis': [...at(-67.5, R - 0.45), zf],
    'bottom-longis': [6.3, 0.45, zf],
    'inner-bottom-longis': [12.6, DB - 0.45, zf],
    'hopper-longis': [17.45, 5.1, zf],
    'inner-side-longis': [xi + 0.35, 9.0, zf],
    'lb-longis': [0.35, 8.2, zf],
    'db-floor': [3.9, 1.1, wz],
    'wing-vertical-web': [19.8, 17.6, wz],
    'deck-transverse': [12.5, 19.9, wz],
    'lb-vertical-web': [0.7, 15.5, wz],
    'transverse-bulkhead': [9, 11, d.bhdZ - 0.1],
  };

  return b.assemble(anchors, { half, D, L, top: D }, hullOutline(0.6));
}

/** Outer hull outline of the section (closed loop, both sides), pushed out by `pad` metres. */
export function hullOutline(pad = 0.6): V2[] {
  const { half, D, R } = DIM;
  const h = half + pad;
  return closeOutline([[h, D + pad], [h, R], ...arc([half - R, R], R + pad, 0, -90, 10), [0, -pad]]);
}
