// Parametric mid-ship block of an offshore supply vessel (under 90 m): single side shell with
// close-spaced transverse side frames, a heavy open cargo deck, a shallow double bottom and
// longitudinal bulkheads bounding the centre tanks (e.g. liquid mud). Simplified, not to scale.

import { arc, plate, polylinePlates, sectionPlate, ellipse, type V2 } from './geom';
import { awayFrom, Builder, closeOutline, range, type ShipModel } from './builder';

export const OSV = {
  half: 9,
  D: 7.5,
  DB: 1.1,
  R: 1.2,
  lbX: 4.2, // longitudinal bulkheads (tank boundaries)
  L: 7.2,
  t: 0.05,
  s: 0.6,
  girderXs: [2.1, 6.3],
};

export function buildOsv(): ShipModel {
  const { half, D, DB, R, lbX, L, t, s } = OSV;
  const bilgeC: V2 = [half - R, R];
  const webs = [-2.4, 0, 2.4];
  const zf = L / 2 + 0.03;
  const b = new Builder(L);

  // ---- Plating ----
  b.s('main-deck', plate([0, D], [half, D], t * 1.4, L));
  b.s('sheerstrake', plate([half, D - 1.2], [half, D], t, L));
  b.s('side-shell', plate([half, R], [half, D - 1.2], t, L));
  b.s('bilge', ...polylinePlates(arc(bilgeC, R, -90, 0, 6), t, L));
  b.s('bottom-shell', plate([0.6, 0], [half - R, 0], t, L));
  b.c('keel', plate([-0.6, 0], [0.6, 0], t * 1.3, L));
  b.s('inner-bottom', plate([0, DB], [half - R + 0.3, DB], t, L));
  b.s('long-bulkhead', plate([lbX, DB], [lbX, D], t, L));
  const bulwark = plate([half, D], [half, D + 1], t * 0.8, L);
  b.s('bulwark', bulwark, plate([half - 0.15, D + 1], [half + 0.05, D + 1], 0.04, L));

  // ---- Girders, longitudinals ----
  b.c('bottom-girders', plate([0, 0], [0, DB], 0.05, L));
  for (const x of OSV.girderXs) b.s('bottom-girders', plate([x, 0], [x, DB], 0.04, L));
  for (const x of range(s, half - 0.3, s)) if (Math.abs(x - lbX) > 0.2) b.stiff('deck-longis', 'T', [x, D - 0.035], [0, -1], 0.3);
  for (const x of range(s, half - R - 0.2, s))
    if (awayFrom(x, OSV.girderXs, 0.2)) b.stiff('bottom-longis', 'L', [x, t / 2], [0, 1], 0.25);
  for (const y of range(DB + 0.6, D - 0.5, s)) b.stiff('bulkhead-stiffeners', 'L', [lbX + t / 2, y], [1, 0], 0.22);

  // ---- Transverse side frames (close spaced) and deck webs ----
  const frame: V2[] = [
    [half - 0.01, DB + 0.4],
    [half - 0.6, DB + 0.4],
    [half - 0.22, DB + 0.9],
    [half - 0.22, D - 0.7],
    [half - 0.7, D - 0.05],
    [half - 0.01, D - 0.05],
  ];
  for (const z of range(-L / 2 + 0.3, L / 2 - 0.2, 0.6)) if (awayFrom(z, webs, 0.2)) b.s('side-frames', sectionPlate(frame, [], 0.03, z));

  const floor: V2[] = [[0.03, 0], [half - R, 0], ...arc(bilgeC, R, -90, -10, 5).slice(1), [half - R + 0.3, DB], [0.03, DB]];
  const sideWeb: V2[] = [
    [half - 0.01, DB],
    [half - 0.5, DB],
    [half - 0.5, D - 1.2],
    [half - 1.6, D - 0.05],
    [half - 0.01, D - 0.05],
  ];
  const deckWeb: V2[] = [
    [0.03, D - 0.05],
    [half - 1.6, D - 0.05],
    [half - 1.6, D - 0.75],
    [0.03, D - 0.75],
  ];
  for (const z of webs) {
    b.s('db-floor', sectionPlate(floor, [ellipse([1.05, 0.55], 0.45, 0.25), ellipse([4.2, 0.55], 0.6, 0.25)], 0.04, z));
    b.s('web-frames', sectionPlate(sideWeb, [], 0.04, z), sectionPlate(deckWeb, [ellipse([6.3, D - 0.4], 0.4, 0.18)], 0.04, z));
  }

  // ---- Transverse bulkhead at the aft end ----
  const bz = -L / 2;
  const hold: V2[] = [
    [0.03, DB],
    [half - 0.03, DB],
    [half - 0.03, D],
    [0.03, D],
  ];
  b.s('transverse-bulkhead', sectionPlate(hold, [], 0.06, bz), sectionPlate(floor, [], 0.06, bz));
  for (const x of range(0.6, half - 0.4, 0.6)) {
    const st = plate([x, DB], [x, D], 0.03, 0.25);
    st.translate(0, 0, bz + 0.15);
    b.s('transverse-bulkhead', st);
  }

  const wz = webs[webs.length - 1] + 0.03;
  const anchors: ShipModel['anchors'] = {
    'main-deck': [6.5, D + 0.08, zf],
    sheerstrake: [half + 0.08, D - 0.6, zf],
    'side-shell': [half + 0.08, 4, zf],
    bilge: [bilgeC[0] + (R + 0.08) * Math.cos(-0.5), bilgeC[1] + (R + 0.08) * Math.sin(-0.5), zf],
    'bottom-shell': [5.5, -0.06, zf],
    keel: [0, -0.06, zf],
    'inner-bottom': [3, DB, zf],
    'long-bulkhead': [lbX, 4.6, zf],
    bulwark: [half + 0.05, D + 0.6, zf],
    'bottom-girders': [6.3, 0.55, zf],
    'deck-longis': [2.4, D - 0.3, zf],
    'bottom-longis': [3.6, 0.25, zf],
    'bulkhead-stiffeners': [lbX + 0.2, 3.5, zf],
    'side-frames': [half - 0.22, 4.5, range(-L / 2 + 0.3, L / 2 - 0.2, 0.6).at(-1)! + 0.03],
    'db-floor': [2.9, 0.55, wz],
    'web-frames': [7.8, 3, wz],
    'transverse-bulkhead': [2.5, 4.3, bz - 0.05],
  };

  const pad = 0.3;
  const outline = closeOutline([[half + pad, D + pad], [half + pad, R], ...arc(bilgeC, R + pad, 0, -90, 8), [0, -pad]]);
  return b.assemble(anchors, { half, D, L, top: D + 1 }, outline);
}
