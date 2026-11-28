// Shared plumbing for building a ship's mid-ship block from starboard pieces (mirrored to port)
// and centreline pieces. Each ship type has its own file that uses this.

import type * as THREE from 'three';
import { merge, mirrorX, stiffener, type Profile, type V2 } from './geom';

export type Side = 'stbd' | 'port' | 'centre';

export interface PieceSpec {
  key: string;
  partId: string;
  side: Side;
  geometry: THREE.BufferGeometry;
}

export interface ShipModel {
  pieces: PieceSpec[];
  /** Label anchor per part (starboard side, usually on the forward face of the block). */
  anchors: Record<string, [number, number, number]>;
  dims: {
    half: number; // half breadth
    D: number; // depth to the strength deck
    L: number; // block length
    top: number; // highest point (e.g. top of hatch coaming / trunk)
  };
  /** Outer hull outline (closed loop, both sides), for the transverse-section "belt". */
  outline: V2[];
  /** Stiffener shape used for each stiffener part (for the Section library's "See it on the ship"). */
  profiles: Record<string, Profile[]>;
}

export class Builder {
  readonly stbd: Record<string, THREE.BufferGeometry[]> = {};
  readonly centre: Record<string, THREE.BufferGeometry[]> = {};
  readonly profiles: Record<string, Profile[]> = {};
  constructor(readonly L: number) {}

  /** Add starboard geometry (mirrored to port automatically). */
  s(id: string, ...g: THREE.BufferGeometry[]) {
    (this.stbd[id] ??= []).push(...g);
  }

  /** Add centreline geometry (not mirrored). */
  c(id: string, ...g: THREE.BufferGeometry[]) {
    (this.centre[id] ??= []).push(...g);
  }

  /** Starboard longitudinal stiffener. */
  stiff(id: string, profile: Profile, at: V2, n: V2, h?: number) {
    const list = (this.profiles[id] ??= []);
    if (!list.includes(profile)) list.push(profile);
    this.s(id, ...stiffener(profile, at, n, this.L, h));
  }

  assemble(anchors: ShipModel['anchors'], dims: ShipModel['dims'], outline: V2[]): ShipModel {
    const pieces: PieceSpec[] = [];
    for (const [id, geoms] of Object.entries(this.stbd)) {
      const g = merge(geoms);
      pieces.push({ key: `${id}-s`, partId: id, side: 'stbd', geometry: g });
      pieces.push({ key: `${id}-p`, partId: id, side: 'port', geometry: mirrorX(g) });
    }
    for (const [id, geoms] of Object.entries(this.centre)) {
      pieces.push({ key: `${id}-c`, partId: id, side: 'centre', geometry: merge(geoms) });
    }
    return { pieces, anchors, dims, outline, profiles: this.profiles };
  }
}

export const range = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let v = from; v <= to + 1e-6; v += step) out.push(Math.round(v * 100) / 100);
  return out;
};

export const awayFrom = (v: number, list: number[], gap: number) => list.every((x) => Math.abs(v - x) > gap);

/** Mirror a starboard half-outline (from top-centre, down the side, to bottom-centre) into a closed loop. */
export function closeOutline(stbd: V2[]): V2[] {
  const port = stbd
    .slice(0, -1)
    .reverse()
    .map(([x, y]) => [-x, y] as V2);
  return [...stbd, ...port, stbd[0]];
}
