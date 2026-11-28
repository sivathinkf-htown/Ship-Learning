// Whole-ship hull form and "loft" helper.
// A compartment is a midship cross-section polygon (x, y) swept from s0 to s1 along the ship,
// where s = 0 at the stern and s = 1 at the bow. Outside the parallel middle body the
// section is narrowed (and the bottom raised) so everything follows the hull shape.
// Simplified shapes for learning, not to scale for any real ship.

import * as THREE from 'three';
import type { V2 } from './geom';

export interface HullForm {
  /** Length of the ship (m). */
  L: number;
  /** Depth to the main deck (m). Must match the mid-ship block. */
  D: number;
  /** s where the parallel middle body starts (aft) and ends (forward). */
  aft: number;
  fwd: number;
  /** Width of the transom at deck level, as a fraction of the beam. */
  transom: number;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Fraction of the midship half-breadth at station s and relative height yr (0 keel, 1 deck). */
export function widthFactor(f: HullForm, s: number, yr: number): number {
  if (s > f.fwd) {
    const t = (s - f.fwd) / (1 - f.fwd);
    return Math.max(0, 1 - Math.pow(t, 1.5 + 1.5 * yr)); // finer low down, flared near the deck
  }
  if (s < f.aft) {
    const t = (f.aft - s) / f.aft;
    const tr = f.transom * Math.pow(yr, 0.8);
    return 1 - Math.pow(t, 1.8) * (1 - tr);
  }
  return 1;
}

/** How far the bottom rises at the ends (forefoot at the bow, stern overhang aft). */
export function bottomRise(f: HullForm, s: number): number {
  if (s > 0.95) return f.D * 0.45 * Math.pow((s - 0.95) / 0.05, 2);
  if (s < 0.05) return f.D * 0.3 * Math.pow((0.05 - s) / 0.05, 1.5);
  return 0;
}

/** Map a midship point to the 3D hull at station s. z runs aft (−) to forward (+), centred on midships. */
export function toShip(f: HullForm, s: number, x: number, y: number, taper = true): [number, number, number] {
  const wf = taper ? widthFactor(f, s, clamp(y / f.D, 0, 1)) : 1;
  const yb = bottomRise(f, s);
  const Y = y >= f.D ? y : yb + (y * (f.D - yb)) / f.D;
  return [x * wf, Y, (s - 0.5) * f.L];
}

/** Add points so no edge is longer than `max` (so tapering follows the hull curve). */
export function densify(poly: V2[], max: number): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / max));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  // Drop repeated points (they break triangulation).
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
  });
}

export interface LoftOpts {
  taper?: boolean;
  caps?: boolean;
  /** Longest polygon edge before tapering (m). */
  seg?: number;
}

/** Sweep a closed polygon from s0 to s1 along the hull into one solid. */
export function loft(f: HullForm, poly: V2[], s0: number, s1: number, opts: LoftOpts = {}): THREE.BufferGeometry {
  const { taper = true, caps = true, seg = f.D / 8 } = opts;
  const ring = densify(poly, seg);
  const N = ring.length;
  const n = Math.max(2, Math.ceil((s1 - s0) / 0.006) + 1);
  const pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const s = s0 + ((s1 - s0) * i) / (n - 1);
    for (const [x, y] of ring) pos.push(...toShip(f, s, x, y, taper));
  }
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * N + j;
      const b = i * N + ((j + 1) % N);
      const c = (i + 1) * N + j;
      const d = (i + 1) * N + ((j + 1) % N);
      idx.push(a, b, d, a, d, c);
    }
  }
  if (caps) {
    const tris = THREE.ShapeUtils.triangulateShape(
      ring.map(([x, y]) => new THREE.Vector2(x, y)),
      [],
    );
    for (const [a, b, c] of tris) {
      idx.push(a, c, b);
      const o = (n - 1) * N;
      idx.push(o + a, o + b, o + c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** The hull section at station s as a closed 3D line (for bulkhead marks on the ghost ship). */
export function ringAt(f: HullForm, poly: V2[], s: number): [number, number, number][] {
  const ring = densify(poly, f.D / 10);
  const pts = ring.map(([x, y]) => toShip(f, s, x, y));
  return [...pts, pts[0]];
}

// ---- Section helpers (midship polygons) ----

/** Starboard hull line from the deck edge down to the keel at the centreline. */
export function hullStbd(half: number, D: number, R: number): V2[] {
  const pts: V2[] = [[half, D]];
  for (let i = 0; i <= 8; i++) {
    const a = (-Math.PI / 2) * (i / 8);
    pts.push([half - R + R * Math.cos(a), R + R * Math.sin(a)]);
  }
  pts.push([0, 0]);
  return pts;
}

/** Keep the part of a starboard line (top → centre) at or below yTop, starting with the cut point. */
export function clipBelow(stbd: V2[], yTop: number): V2[] {
  for (let i = 0; i < stbd.length; i++) {
    if (stbd[i][1] <= yTop + 1e-6) {
      if (i === 0) return stbd.slice();
      const a = stbd[i - 1];
      const b = stbd[i];
      const t = (a[1] - yTop) / (a[1] - b[1]);
      const cut: V2 = [a[0] + (b[0] - a[0]) * t, yTop];
      const rest = stbd.slice(i);
      return Math.abs(rest[0][1] - yTop) < 1e-6 ? rest : [cut, ...rest];
    }
  }
  return [];
}

/** Mirror a starboard line (top → centreline, ending at x = 0) into a closed polygon. */
export function mirrorClose(stbd: V2[]): V2[] {
  const port = stbd
    .slice(0, -1)
    .reverse()
    .map(([x, y]) => [-x, y] as V2);
  return [...stbd, ...port];
}

/**
 * The space between the hull (below yTop) and an inner boundary: e.g. the U-shaped double-hull
 * ballast tank around a cargo tank. `inner` is the starboard inner line, top → centreline.
 */
export function between(outerStbd: V2[], inner: V2[]): V2[] {
  const outer = mirrorClose(outerStbd); // starboard top → keel → port top
  const innerPort = inner.map(([x, y]) => [-x, y] as V2); // port top → centre
  const innerStbd = inner
    .slice(0, -1)
    .reverse(); // centre → starboard top
  return [...outer, ...innerPort.slice(0, -1), [0, inner[inner.length - 1][1]], ...innerStbd];
}

/** A rectangle in the section. */
export function box(x0: number, x1: number, y0: number, y1: number): V2[] {
  return [
    [x1, y0],
    [x1, y1],
    [x0, y1],
    [x0, y0],
  ];
}

export const mirrorPoly = (poly: V2[]): V2[] => poly.map(([x, y]) => [-x, y] as V2).reverse();
