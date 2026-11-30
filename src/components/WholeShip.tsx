import { Html, Line } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useContext, useMemo, useState, type RefObject } from 'react';
import { LabelLayer } from './labelLayer';
import * as THREE from 'three';
import { COMP_TYPE, type CompType, type Compartment } from '../data/compartments';
import type { V2 } from '../model/geom';
import { loft, ringAt, toShip } from '../model/hullForm';
import type { ShipLayout, Volume } from '../model/layouts';

const noRaycast = () => null;
export type HullMode = 'see' | 'solid' | 'hidden';

/** Outer hull polygon (padded block outline without the repeated last point). */
export const hullPoly = (outline: V2[]): V2[] => outline.slice(0, -1);

function volumeGeometry(layout: ShipLayout, v: Volume): THREE.BufferGeometry {
  if (v.kind === 'cyl') {
    const g = new THREE.CylinderGeometry(v.r, v.r, v.y1 - v.y0, 24);
    const [x, y, z] = toShip(layout.form, v.s, v.x, (v.y0 + v.y1) / 2);
    g.translate(x, y, z);
    g.computeBoundingBox();
    return g;
  }
  return loft(layout.form, v.poly, v.s0, v.s1, { taper: v.taper ?? true });
}

/** Hull shell coloured like a real ship: red antifouling below the waterline, grey topsides. */
function paintHull(g: THREE.BufferGeometry, draught: number) {
  const pos = g.getAttribute('position');
  const col = new Float32Array(pos.count * 3);
  const red = new THREE.Color('#9b3d2f');
  const grey = new THREE.Color('#4b5866');
  for (let i = 0; i < pos.count; i++) (pos.getY(i) < draught ? red : grey).toArray(col, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

interface WholeProps {
  layout: ShipLayout;
  outline: V2[];
  comps: Compartment[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  hull: HullMode;
  hidden: CompType[];
  names: boolean;
}

/** Centre of the volume that best represents a compartment (for its label and the camera). */
export function compAnchor(layout: ShipLayout, id: string, comp?: Compartment): THREE.Vector3 | null {
  const vols = layout.volumes.filter((v) => v.comp === id);
  if (!vols.length) return null;
  const boxes = vols.map((v) => volumeGeometry(layout, v).boundingBox!.clone());
  const all = boxes.reduce((a, b) => a.clone().union(b));
  const midZ = all.getCenter(new THREE.Vector3()).z;
  const main = boxes.reduce((a, b) =>
    Math.abs(b.getCenter(new THREE.Vector3()).z - midZ) < Math.abs(a.getCenter(new THREE.Vector3()).z - midZ) ? b : a,
  );
  const c = main.getCenter(new THREE.Vector3());
  // Tanks wrapped round the cargo (ballast) get their label low down, near the bilge.
  const y = comp?.type === 'ballast' ? main.min.y + (main.max.y - main.min.y) * 0.18 : c.y;
  return new THREE.Vector3(main.max.x, y, c.z);
}

/** The whole ship as translucent, tappable compartments inside a hull. */
export function WholeShipScene({ layout, outline, comps, selectedId, onSelect, hull, hidden, names }: WholeProps) {
  const D = layout.form.D;
  const yOff = -D / 2;
  const [hoverId, setHoverId] = useState<string | null>(null);
  const portal = (useContext(LabelLayer) ?? undefined) as RefObject<HTMLElement> | undefined;
  const byId = useMemo(() => new Map(comps.map((c) => [c.id, c])), [comps]);

  const meshes = useMemo(
    () =>
      layout.volumes.map((v, i) => {
        const g = volumeGeometry(layout, v);
        return { key: `${v.comp}-${i}`, comp: v.comp, geometry: g, edges: new THREE.EdgesGeometry(g, 28) };
      }),
    [layout],
  );
  const hullGeo = useMemo(() => {
    const g = loft(layout.form, hullPoly(outline), 0, 1, { caps: true });
    paintHull(g, D * 0.55);
    return { g, edges: new THREE.EdgesGeometry(g, 30) };
  }, [layout, outline, D]);
  // Solid hull: cut off at the deck so the compartments can be seen from above.
  const deckCut = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), D + yOff - 0.05)], [D, yOff]);
  const anchors = useMemo(() => new Map(comps.map((c) => [c.id, compAnchor(layout, c.id, c)])), [layout, comps]);
  const kinIds = useMemo(() => {
    const sel = selectedId ? byId.get(selectedId) : undefined;
    return new Set(sel?.series ? comps.filter((c) => c.series?.name === sel.series!.name).map((c) => c.id) : []);
  }, [selectedId, comps, byId]);

  return (
    <group position={[0, yOff, 0]}>
      {hull !== 'hidden' && (
        <>
          <mesh key={hull} geometry={hullGeo.g} raycast={noRaycast} renderOrder={hull === 'see' ? 2 : 0}>
            {hull === 'solid' ? (
              <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.7} clippingPlanes={deckCut} />
            ) : (
              <meshStandardMaterial color="#9fb0c2" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
            )}
          </mesh>
          <lineSegments key={`e-${hull}`} geometry={hullGeo.edges} raycast={noRaycast}>
            <lineBasicMaterial color="#2b3a4a" transparent opacity={hull === 'see' ? 0.35 : 0.5} clippingPlanes={hull === 'solid' ? deckCut : []} />
          </lineSegments>
        </>
      )}

      {meshes.map((m) => {
        const c = byId.get(m.comp);
        if (!c || hidden.includes(c.type)) return null;
        const color = COMP_TYPE[c.type].color;
        const sel = selectedId === m.comp;
        // The rest of the same numbered set (the other cargo tanks) stays lit, a little softer.
        const kin = !sel && kinIds.has(m.comp);
        const dim = selectedId !== null && !sel && !kin;
        return (
          <group key={m.key}>
            <mesh
              geometry={m.geometry}
              renderOrder={sel ? 3 : 1}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onSelect(m.comp);
              }}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                setHoverId(m.comp);
              }}
              onPointerOut={() => setHoverId(null)}
            >
              <meshStandardMaterial
                color={color}
                emissive={sel || kin ? '#ffc400' : hoverId === m.comp ? '#2a3a4a' : '#000000'}
                emissiveIntensity={sel ? 0.35 : kin ? 0.12 : 1}
                transparent
                opacity={sel ? 0.88 : kin ? 0.6 : dim ? 0.16 : 0.42}
                depthWrite={sel}
                side={THREE.DoubleSide}
                roughness={0.6}
              />
            </mesh>
            <lineSegments geometry={m.edges} raycast={noRaycast}>
              <lineBasicMaterial color="#1b2430" transparent opacity={sel ? 0.8 : kin ? 0.5 : dim ? 0.12 : 0.32} />
            </lineSegments>
          </group>
        );
      })}

      {comps.map((c) => {
        const a = anchors.get(c.id);
        if (!a || hidden.includes(c.type) || (!names && c.id !== selectedId && !kinIds.has(c.id))) return null;
        return (
          <Html portal={portal} key={c.id} position={a} center zIndexRange={c.id === selectedId ? [30, 0] : [20, 0]}>
            <button
              className={`num comp${c.id === selectedId ? ' on' : ''}`}
              style={c.id === selectedId ? undefined : { borderColor: COMP_TYPE[c.type].color }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(c.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              aria-label={c.name}
              title={c.name}
            >
              {c.id === selectedId ? c.name : c.short}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

interface GhostProps {
  layout: ShipLayout;
  outline: V2[];
  /** Length of the mid-ship block (m): the ghost hull leaves a gap here so the block shows. */
  blockL: number;
  yOff: number;
  opacity: number;
}

/** See-through whole ship around the mid-ship block, for context. */
export function GhostShip({ layout, outline, blockL, yOff, opacity }: GhostProps) {
  const f = layout.form;
  const gap = blockL / 2 / f.L;
  const sb0 = layout.block.s - gap;
  const sb1 = layout.block.s + gap;
  const poly = useMemo(() => hullPoly(outline), [outline]);
  const parts = useMemo(() => {
    const hulls = [loft(f, poly, 0, sb0, { caps: false }), loft(f, poly, sb1, 1, { caps: false })];
    const houses = layout.volumes
      .filter((v) => v.kind !== 'cyl' && Math.min(...v.poly.map((p) => p[1])) >= f.D - 1e-6)
      .map((v) => volumeGeometry(layout, v));
    return [...hulls, ...houses].map((g) => ({ g, edges: new THREE.EdgesGeometry(g, 30) }));
  }, [layout, poly, f, sb0, sb1]);
  // Bulkhead marks: where one compartment ends and the next starts (below deck).
  const rings = useMemo(() => {
    const ss: number[] = [];
    for (const v of layout.volumes) {
      if (v.kind === 'cyl' || Math.min(...v.poly.map((p) => p[1])) >= f.D) continue;
      for (const s of [v.s0, v.s1]) {
        if (s <= 0.001 || s >= 0.999 || (s > sb0 - 0.004 && s < sb1 + 0.004)) continue;
        if (ss.every((x) => Math.abs(x - s) > 0.004)) ss.push(s);
      }
    }
    return ss.map((s) => ringAt(f, poly, s));
  }, [layout, poly, f, sb0, sb1]);

  return (
    <group position={[0, yOff, -(layout.block.s - 0.5) * f.L]}>
      {parts.map((p, i) => (
        <group key={i}>
          <mesh geometry={p.g} raycast={noRaycast} renderOrder={5}>
            <meshStandardMaterial color="#7f93a8" transparent opacity={opacity} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <lineSegments geometry={p.edges} raycast={noRaycast} renderOrder={5}>
            <lineBasicMaterial color="#33475c" transparent opacity={Math.min(1, opacity * 2.6)} depthWrite={false} />
          </lineSegments>
        </group>
      ))}
      {rings.map((r, i) => (
        <Line key={i} points={r} color="#33475c" lineWidth={1} transparent opacity={Math.min(1, opacity * 2.2)} depthWrite={false} />
      ))}
    </group>
  );
}
