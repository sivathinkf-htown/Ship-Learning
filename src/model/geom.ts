// Small geometry toolkit for building ship sections out of plates and stiffeners.
// Coordinates: x = athwartships (starboard +), y = up from baseline, z = fore-aft.
// Units are metres.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type V2 = [number, number];
export type Profile = 'T' | 'L' | 'bulb' | 'flat';

const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];

/** A plate running fore-aft: section line a→b, thickness t, length L centred on z = 0. */
export function plate(a: V2, b: V2, t: number, L: number): THREE.BufferGeometry {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const g = new THREE.BoxGeometry(Math.hypot(dx, dy), t, L);
  g.rotateZ(Math.atan2(dy, dx));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
  return g;
}

/** Points on a circular arc (angles in degrees). */
export function arc(c: V2, r: number, a0: number, a1: number, n: number): V2[] {
  const pts: V2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = THREE.MathUtils.degToRad(a0 + ((a1 - a0) * i) / n);
    pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
  }
  return pts;
}

export function polylinePlates(pts: V2[], t: number, L: number): THREE.BufferGeometry[] {
  return pts.slice(1).map((p, i) => plate(pts[i], p, t, L));
}

/**
 * A longitudinal stiffener attached at point `at` on a plate, growing along unit normal `n`.
 * h = web height. Runs the full length L.
 */
export function stiffener(profile: Profile, at: V2, n: V2, L: number, h = 0.45): THREE.BufferGeometry[] {
  const tw = 0.04;
  const tf = 0.05;
  const bf = 0.2;
  const u: V2 = [-n[1], n[0]];
  const tip = add(at, mul(n, h));
  const parts = [plate(at, tip, tw, L)];
  if (profile === 'T') parts.push(plate(add(tip, mul(u, -bf / 2)), add(tip, mul(u, bf / 2)), tf, L));
  if (profile === 'L') parts.push(plate(tip, add(tip, mul(u, bf * 0.8)), tf, L));
  if (profile === 'bulb') {
    const c = add(tip, mul(u, 0.03));
    const g = new THREE.CylinderGeometry(0.05, 0.05, L, 10);
    g.rotateX(Math.PI / 2);
    g.translate(c[0], c[1], 0);
    parts.push(g);
  }
  return parts;
}

export function ellipse(c: V2, rx: number, ry: number, n = 24): V2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [c[0] + rx * Math.cos(a), c[1] + ry * Math.sin(a)] as V2;
  });
}

/** A transverse plate (web, floor, bulkhead) in the section plane at station z. */
export function sectionPlate(outline: V2[], holes: V2[][], thickness: number, z: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 4 });
  g.translate(0, 0, z - thickness / 2);
  return g;
}

/** Face flat along the free edge of a transverse web (edge points in the section plane). */
export function edgeFlange(pts: V2[], width: number, z: number): THREE.BufferGeometry[] {
  return pts.slice(1).map((p, i) => {
    const g = plate(pts[i], p, 0.05, width);
    g.translate(0, 0, z);
    return g;
  });
}

/** Mirror a starboard-side geometry to port (x → -x), keeping faces pointing outward. */
export function mirrorX(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = (src.index ? src.toNonIndexed() : src.clone()).applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1));
  for (const name of Object.keys(g.attributes)) {
    const attr = g.getAttribute(name) as THREE.BufferAttribute;
    const size = attr.itemSize;
    const arr = attr.array as Float32Array;
    for (let tri = 0; tri < attr.count; tri += 3) {
      for (let k = 0; k < size; k++) {
        const i1 = (tri + 1) * size + k;
        const i2 = (tri + 2) * size + k;
        const tmp = arr[i1];
        arr[i1] = arr[i2];
        arr[i2] = tmp;
      }
    }
    attr.needsUpdate = true;
  }
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** Merge many pieces into one geometry (one draw call, one clickable mesh). */
export function merge(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepared = geoms.map((g) => {
    const ni = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(ni.attributes)) {
      if (name !== 'position' && name !== 'normal') ni.deleteAttribute(name);
    }
    return ni;
  });
  const merged = mergeGeometries(prepared, false);
  if (!merged) throw new Error('Geometry merge failed');
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}
