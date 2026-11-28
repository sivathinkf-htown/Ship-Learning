// Simplified, not to scale for any real ship.

import { arc, ellipse, plate, polylinePlates, sectionPlate, type V2 } from './geom';
import { Builder, closeOutline, range, awayFrom, type ShipModel } from './builder';

export const BULK = {
  half: 16.1,
  D: 18,
  DB: 1.8,
  R: 2.4,
  hk: 10.5, // hopper knuckle (inner bottom meets hopper)
  hx: 10, // hatch side (coaming line)
  tsY: 12.5, // topside tank meets side shell
  L: 14,
  t: 0.09,
  s: 0.8,
  coamingH: 1.6,
  girderXs: [4.5, 9],
};

export function buildBulk(): ShipModel {
  const { half, D, DB, R, hk, hx, tsY, L, t, s, coamingH } = BULK;
  const hTop = DB + (half - hk); // hopper meets side shell (45° hopper)
  const bilgeC: V2 = [half - R, R];
  const zc = -L / 2 + 2.6; // aft end of hatch opening (cross deck is aft of this)
  const webs = [-2.8, 0.6, 4.0];
  const zf = L / 2 + 0.05;
  const b = new Builder(L);

  // Topside slope geometry
  const tsLen = Math.hypot(half - hx, D - tsY);
  const tsU: V2 = [(hx - half) / tsLen, (D - tsY) / tsLen]; // from side up to deck
  const tsN: V2 = [tsU[1], -tsU[0]]; // into the topside tank
  const slopeY = (x: number) => tsY + ((half - x) / (half - hx)) * (D - tsY);

  // ---- Plating ----
  b.s('deck-plating', plate([hx, D], [half - 1.6, D], t, L));
  b.s('stringer-plate', plate([half - 1.6, D], [half, D], t, L));
  b.s('sheerstrake', plate([half, 16], [half, D], t, L));
  b.s('side-shell', plate([half, R], [half, 16], t, L));
  b.s('bilge', ...polylinePlates(arc(bilgeC, R, -90, 0, 8), t, L));
  b.s('bottom-shell', plate([1, 0], [half - R, 0], t, L));
  b.c('keel', plate([-1, 0], [1, 0], t * 1.3, L));
  b.s('inner-bottom', plate([0, DB], [hk, DB], t, L));
  b.s('hopper', plate([hk, DB], [half, hTop], t, L));
  b.s('topside-slope', plate([half, tsY], [hx, D], t, L));

  // ---- Girders ----
  b.c('bottom-girders', plate([0, 0], [0, DB], 0.07, L));
  for (const x of BULK.girderXs) b.s('bottom-girders', plate([x, 0], [x, DB], 0.06, L));
  b.s('deck-girders', plate([12.6, slopeY(12.6)], [12.6, D], 0.06, L));

  // ---- Longitudinals (inside the tanks) ----
  for (const x of range(hx + 0.5, half - 0.4, s)) if (Math.abs(x - 12.6) > 0.3) b.stiff('deck-longis', 'L', [x, D - t / 2], [0, -1], 0.35);
  for (const y of [16.5, 17.3]) b.stiff('sheerstrake-longis', 'L', [half - t / 2, y], [-1, 0], 0.3);
  for (const k of range(0.8, tsLen - 0.6, s)) {
    const p: V2 = [half + tsU[0] * k + (tsN[0] * t) / 2, tsY + tsU[1] * k + (tsN[1] * t) / 2];
    if (Math.abs(p[0] - 12.6) > 0.3) b.stiff('topside-slope-longis', 'L', p, tsN, 0.3);
  }
  for (const y of [...range(2.9, hTop - 0.4, s), ...range(tsY + 0.5, 15.8, s)])
    b.stiff('side-longis', 'L', [half - t / 2, y], [-1, 0], 0.3);
  for (const a of [-67.5, -45, -22.5]) {
    const r = (a * Math.PI) / 180;
    const o: V2 = [Math.cos(r), Math.sin(r)];
    b.stiff('bilge-longis', 'L', [bilgeC[0] + (R - t / 2) * o[0], bilgeC[1] + (R - t / 2) * o[1]], [-o[0], -o[1]], 0.3);
  }
  for (const x of range(0.8, half - R - 0.2, s))
    if (awayFrom(x, [...BULK.girderXs, hk], 0.3)) b.stiff('bottom-longis', 'L', [x, t / 2], [0, 1], 0.4);
  for (const x of range(0.8, hk - 0.4, s))
    if (awayFrom(x, BULK.girderXs, 0.3)) b.stiff('inner-bottom-longis', 'L', [x, DB - t / 2], [0, -1], 0.4);
  const hu: V2 = [Math.SQRT1_2, Math.SQRT1_2];
  const hn: V2 = [Math.SQRT1_2, -Math.SQRT1_2];
  for (const k of range(0.8, 7.2, s)) b.stiff('hopper-longis', 'L', [hk + hu[0] * k + (hn[0] * t) / 2, DB + hu[1] * k + (hn[1] * t) / 2], hn, 0.3);

  // ---- Transverse members at web stations ----
  const floorOutline: V2[] = [
    [0.05, 0],
    [hk, 0],
    [hk, DB],
    [0.05, DB],
  ];
  const hopperOutline: V2[] = [[hk, 0], [half - R, 0], ...arc(bilgeC, R, -90, 0, 8).slice(1), [half, hTop], [hk, DB]];
  const topsideOutline: V2[] = [
    [hx, D],
    [half, D],
    [half, tsY],
  ];
  for (const z of webs) {
    b.s('db-floor', sectionPlate(floorOutline, [ellipse([2.2, 0.9], 0.7, 0.4), ellipse([6.75, 0.9], 0.7, 0.4)], 0.06, z));
    b.s('hopper-transverse', sectionPlate(hopperOutline, [ellipse([14.3, 2.6], 0.9, 0.7)], 0.06, z));
    b.s('topside-transverse', sectionPlate(topsideOutline, [ellipse([14.6, 16.6], 0.8, 0.5)], 0.06, z));
  }

  const frame: V2[] = [
    [half - 0.02, hTop],
    [half - 1.2, hTop - 1.2],
    [half - 0.55, hTop + 1.2],
    [half - 0.55, tsY - 1.2],
    [half + tsU[0] * 1.4, tsY + tsU[1] * 1.4],
    [half - 0.02, tsY],
  ];
  for (const z of range(zc + 0.6, L / 2 - 0.3, 0.85)) b.s('hold-frames', sectionPlate(frame, [], 0.05, z));

  const openLen = L / 2 - zc;
  const zMid = (L / 2 + zc) / 2;
  const coaming = plate([hx, D], [hx, D + coamingH], 0.07, openLen);
  coaming.translate(0, 0, zMid);
  const coamingTop = plate([hx - 0.05, D + coamingH], [hx + 0.5, D + coamingH], 0.06, openLen);
  coamingTop.translate(0, 0, zMid);
  b.s('hatch-coaming', coaming, coamingTop);
  b.c('hatch-coaming', sectionPlate([[-hx, D], [hx, D], [hx, D + coamingH], [-hx, D + coamingH]], [], 0.07, zc));

  const crossLen = zc + L / 2;
  const cross = plate([-hx, D], [hx, D], t, crossLen);
  cross.translate(0, 0, (zc - L / 2) / 2);
  b.c('cross-deck', cross);

  const coverLen = L / 2 - zc + 0.3;
  const coverTop = plate([-hx - 0.35, D + coamingH + 0.1], [hx + 0.35, D + coamingH + 0.1], 0.08, coverLen);
  coverTop.translate(0, 0, (L / 2 + zc - 0.3) / 2);
  b.c('hatch-cover', coverTop);
  const skirt = plate([hx + 0.35, D + coamingH - 0.45], [hx + 0.35, D + coamingH + 0.1], 0.06, coverLen);
  skirt.translate(0, 0, (L / 2 + zc - 0.3) / 2);
  b.s('hatch-cover', skirt);

  const bz = -L / 2 + 1.2;
  const holdOutline: V2[] = [
    [0.05, DB],
    [hk, DB],
    [half - 0.05, hTop],
    [half - 0.05, tsY],
    [hx, D],
    [0.05, D],
  ];
  b.s(
    'transverse-bulkhead',
    sectionPlate(holdOutline, [], 0.09, bz),
    sectionPlate(floorOutline, [], 0.09, bz),
    sectionPlate(hopperOutline, [], 0.09, bz),
    sectionPlate(topsideOutline, [], 0.09, bz),
  );
  for (const x of range(0.9, half - 0.8, 0.9)) {
    const yb = x <= hk ? DB : DB + (x - hk);
    const yt = x <= hx ? D : slopeY(x);
    if (yt - yb < 0.6) continue;
    const st = plate([x, yb], [x, yt], 0.04, 0.4);
    st.translate(0, 0, bz + 0.25);
    b.s('transverse-bulkhead', st);
  }

  const at = (deg: number, r: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [bilgeC[0] + r * Math.cos(a), bilgeC[1] + r * Math.sin(a)];
  };
  const wz = webs[webs.length - 1] + 0.05;
  const fz = range(zc + 0.6, L / 2 - 0.3, 0.85).at(-1)! + 0.05;
  const anchors: ShipModel['anchors'] = {
    'deck-plating': [12.2, D + 0.1, zf],
    'stringer-plate': [15.3, D + 0.1, zf],
    sheerstrake: [half + 0.15, 17, zf],
    'side-shell': [half + 0.15, 10, zf],
    bilge: [...at(-12, R + 0.15), zf],
    'bottom-shell': [12, -0.1, zf],
    keel: [0, -0.1, zf],
    'inner-bottom': [6.5, DB, zf],
    hopper: [13.3, DB + 2.8, zf],
    'topside-slope': [13.1, slopeY(13.1), zf],
    'deck-longis': [11.2, D - 0.4, zf],
    'deck-girders': [12.6, 16.8, zf],
    'sheerstrake-longis': [15.75, 17.3, zf],
    'topside-slope-longis': [14.8, slopeY(14.6) + 0.25, zf],
    'side-longis': [15.75, 5.0, zf],
    'bilge-longis': [...at(-67.5, R - 0.45), zf],
    'bottom-longis': [6.75, 0.4, zf],
    'bottom-girders': [9, 0.9, zf],
    'inner-bottom-longis': [3.0, DB - 0.4, zf],
    'hopper-longis': [14.6, 5.5, zf],
    'db-floor': [4.4, 0.9, wz],
    'hopper-transverse': [12.4, 1.2, wz],
    'topside-transverse': [15.6, 17.3, wz],
    'hold-frames': [half - 0.3, 10, fz],
    'hatch-coaming': [hx, D + 0.9, zf],
    'hatch-cover': [5, D + coamingH + 0.2, zf],
    'cross-deck': [5, D + 0.1, -L / 2 + 0.5],
    'transverse-bulkhead': [6, 10, bz - 0.1],
  };

  const pad = 0.6;
  const outline = closeOutline([[half + pad, D + pad], [half + pad, R], ...arc(bilgeC, R + pad, 0, -90, 10), [0, -pad]]);
  return b.assemble(anchors, { half, D, L, top: D + coamingH }, outline);
}
