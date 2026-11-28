import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { GizmoHelper, GizmoViewcube, Html, Line, OrbitControls } from '@react-three/drei';
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import { GROUPS, GROUP_BY_ID, groupsFor } from '../data/groups';
import type { Part, PartGroup } from '../data/types';
import type { PieceSpec, ShipModel } from '../model/builder';
import type { ShipLayout } from '../model/layouts';
import { COMP_TYPES, type CompType, type Compartment } from '../data/compartments';
import { LabelLayer } from './labelLayer';
import { compAnchor, GhostShip, WholeShipScene, type HullMode } from './WholeShip';
import { IconInfoSmall } from './InfoCard';
import { IconBlock, IconHome, IconInfo, IconMinus, IconPan, IconPlus, IconRotate, IconShip } from './icons';

const HIGHLIGHT = '#ffc400';

const DIM_COLOR = '#e6eae9';
// Camera home position for the tanker (42 m beam); other ships scale from this.
const BASE_CAM = new THREE.Vector3(30, 17, 50);
const sizeOf = (m: ShipModel) => Math.max(m.dims.half * 2, m.dims.top) / 42;
const homeCam = (m: ShipModel) => BASE_CAM.clone().multiplyScalar(sizeOf(m));

/**
 * A "lens" recolours and relabels the same model for a rules topic (TM forms, corrosion...).
 * colorOf returning null means "not part of this view": the part is faded out, but can still be tapped
 * (a tap goes to a highlighted part behind it first).
 */
export interface Lens {
  colorOf: (partId: string) => string | null;
  /** Bubble text on the model, or null for no bubble. */
  labelOf: (partId: string) => string | null;
  /** CSS background for the bubble. */
  labelBgOf?: (partId: string) => string;
  /** Text colour for the bubble (default white). */
  labelFgOf?: (partId: string) => string;
  /** Show the transverse-section "belt" ring. */
  belt?: boolean;
  /** Note for the title block. */
  caption?: string;
  /** Draw the neutral axis: a dashed line round the block at this height above the keel (m). */
  na?: number;
  /** Load-path arrows between parts (label anchors). `sea` = from outside the hull onto that part. */
  arrows?: LensArrow[];
  /** Name tags pinned to parts (at their label anchors). */
  tags?: { at: string; text: string }[];
  /** Colour key for the bottom strip. With keyOf, tapping a key hides/shows those parts. */
  legend?: LegendItem[];
  keyOf?: (partId: string) => string | null;
}

export interface LensArrow {
  from?: string;
  to: string;
  /** Pressure from the sea, drawn from outside the side onto `to`. */
  sea?: boolean;
  /** The arrow for the step on screen: yellow and thicker. */
  active?: boolean;
}

export interface LegendItem {
  key: string;
  label: string;
  color: string;
}

// How far each group moves in the exploded view (multiplied by the slider).
const EXPLODE_WEIGHT: Record<PartGroup, number> = {
  shell: 1,
  deck: 1,
  hatch: 1,
  innerHull: 0.45,
  longBhd: 0,
  longitudinals: 0.7,
  girders: 0.55,
  webFrames: 0.2,
  transBhd: 1,
};

interface ViewState {
  layers: Record<PartGroup, boolean>;
  explode: number;
  cut: number; // 0 = no cut, 1 = cut almost to the back of the block
  labels: boolean;
  halfOnly: boolean;
}
const cutZ = (m: ShipModel, amount: number) => {
  const off = m.dims.L / 2 + 0.5;
  const min = -m.dims.L / 2 + 0.6;
  return off - amount * (off - min);
};

function explodeOffset(m: ShipModel, piece: PieceSpec, group: PartGroup, amount: number): THREE.Vector3 {
  if (amount === 0) return new THREE.Vector3();
  const k = amount * 8 * sizeOf(m);
  if (group === 'transBhd') return new THREE.Vector3(0, 0, -k);
  if (!piece.geometry.boundingBox) piece.geometry.computeBoundingBox();
  const c = piece.geometry.boundingBox!.getCenter(new THREE.Vector3()).sub(new THREE.Vector3(0, m.dims.D / 2, 0));
  c.z = 0;
  if (c.lengthSq() < 0.01) return new THREE.Vector3();
  return c.normalize().multiplyScalar(k * EXPLODE_WEIGHT[group]);
}

type Controls = (THREE.EventDispatcher<{ start: object }> & { target: THREE.Vector3; update: () => void }) | null;

/** A camera position plus what it looks at. `ctx` changes (new ship or view) jump; other changes fly. */
export interface Shot {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  ctx: string;
  key: number;
}

// Straight views (a cube face): draw flat, like a 2D drawing, with no perspective.
// A real orthographic camera would break tap-picking and zoom, so instead the camera backs far away
// with a very narrow lens: same framing, perspective too small to see. Rotating away brings it back.
const NORMAL_FOV = 40;
const FLAT_FOV = 0.5;
const FLAT_K = Math.tan(((NORMAL_FOV / 2) * Math.PI) / 180) / Math.tan(((FLAT_FOV / 2) * Math.PI) / 180);
type OrbitLike = NonNullable<Controls> & { minDistance: number; maxDistance: number };

function setFlat(camera: THREE.PerspectiveCamera, controls: OrbitLike, on: boolean) {
  const flat = camera.fov < 1;
  if (flat === on) return;
  const k = on ? FLAT_K : 1 / FLAT_K;
  const off = camera.position.clone().sub(controls.target).multiplyScalar(k);
  camera.position.copy(controls.target).add(off);
  camera.fov = on ? FLAT_FOV : NORMAL_FOV;
  if (!on) {
    camera.near = 0.3;
    camera.far = 4000;
  }
  camera.updateProjectionMatrix();
  // Zoom limits grow with the distance. On the way back, restore them unless the app has set new ones meanwhile.
  if (on) {
    flatBase.set(controls, { min: controls.minDistance, max: controls.maxDistance });
    controls.minDistance *= FLAT_K;
    controls.maxDistance *= FLAT_K;
  } else {
    const b = flatBase.get(controls);
    if (b && Math.abs(controls.maxDistance - b.max * FLAT_K) < 1e-6) {
      controls.minDistance = b.min;
      controls.maxDistance = b.max;
    }
    flatBase.delete(controls);
  }
  controls.update();
}
const flatBase = new WeakMap<object, { min: number; max: number }>();

/** Watches the view: lined up with an axis and still → flat; turned away → perspective again. */
function FlatViews() {
  const controls = useThree((s) => s.controls) as unknown as OrbitLike | null;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const last = useRef(new THREE.Vector3());
  const still = useRef(0);
  useFrame(() => {
    if (!controls) return;
    const moved = camera.position.distanceToSquared(last.current) > 1e-8;
    last.current.copy(camera.position);
    still.current = moved ? 0 : still.current + 1;
    const dir = controls.target.clone().sub(camera.position).normalize();
    const aligned = Math.max(Math.abs(dir.x), Math.abs(dir.y), Math.abs(dir.z)) > 0.99995;
    const flat = camera.fov < 1;
    if (aligned && !flat && still.current >= 3) setFlat(camera, controls, true);
    // Leave only once the view has settled, so the cube's own turning animation isn't cut short.
    else if (!aligned && flat && still.current >= 3) setFlat(camera, controls, false);
    if (camera.fov < 1) {
      // Keep the depth range around the model as you zoom in and out.
      const d = camera.position.distanceTo(controls.target);
      camera.near = d / 8;
      camera.far = d * 8;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/**
 * Moves the camera: jumps to a new ship/view, flies to "zoom" shots, follows the selected part,
 * and pulls back on tall, narrow screens (phones) so everything fits.
 */
function CameraRig({ shot, goal, dolly }: { shot: Shot; goal: THREE.Vector3 | null; dolly: { k: number; key: number } }) {
  const controls = useThree((s) => s.controls) as unknown as Controls;
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const tween = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const lastCtx = useRef<string | null>(null);
  const aspect = size.width / Math.max(size.height, 1);
  const fit = aspect < 1.3 ? Math.min(2.4, 1.3 / aspect) : 1;

  const dest = () => ({
    target: shot.target.clone(),
    pos: shot.target.clone().add(shot.pos.clone().sub(shot.target).multiplyScalar(fit)),
  });
  const unflat = () => {
    const cam = camera as THREE.PerspectiveCamera;
    if (controls && cam.fov < 1) setFlat(cam, controls as OrbitLike, false);
  };
  const jump = () => {
    if (!controls) return;
    unflat();
    const d = dest();
    camera.position.copy(d.pos);
    controls.target.copy(d.target);
    controls.update();
    tween.current = null;
  };

  useEffect(() => {
    if (!controls) return;
    if (lastCtx.current !== shot.ctx) {
      lastCtx.current = shot.ctx;
      jump();
    } else {
      unflat();
      tween.current = dest();
    }
  }, [shot, controls]); // eslint-disable-line react-hooks/exhaustive-deps

  // Screen size changed (rotate phone, resize window): refit.
  useEffect(() => {
    if (lastCtx.current) jump();
  }, [size.width, size.height]); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the selection: slide the view so it is centred, keeping the same angle and distance.
  useEffect(() => {
    if (!goal || !controls) return;
    const off = camera.position.clone().sub(controls.target);
    tween.current = { target: goal.clone(), pos: goal.clone().add(off) };
  }, [goal, controls, camera]);

  // Zoom buttons: move the camera nearer to / further from what it looks at.
  useEffect(() => {
    if (!controls || dolly.key === 0) return;
    const from = tween.current?.pos ?? camera.position;
    const target = tween.current?.target ?? controls.target;
    const off = from.clone().sub(target).multiplyScalar(dolly.k);
    tween.current = { target: target.clone(), pos: target.clone().add(off) };
  }, [dolly]); // eslint-disable-line react-hooks/exhaustive-deps

  // The user grabbed the view: stop any automatic move.
  useEffect(() => {
    if (!controls) return;
    const stop = () => {
      tween.current = null;
    };
    controls.addEventListener('start', stop);
    return () => controls.removeEventListener('start', stop);
  }, [controls]);

  useFrame(() => {
    const t = tween.current;
    if (!t || !controls) return;
    camera.position.lerp(t.pos, 0.12);
    controls.target.lerp(t.target, 0.12);
    controls.update();
    if (camera.position.distanceTo(t.pos) < 0.05 && controls.target.distanceTo(t.target) < 0.02) tween.current = null;
  });
  return null;
}

interface MeshProps {
  piece: PieceSpec;
  color: string;
  faded: boolean;
  /** Faded but still tappable (false when the user hid it with the colour key). */
  pickable: boolean;
  selected: boolean;
  glow: boolean;
  hovered: boolean;
  offset: THREE.Vector3;
  planes: THREE.Plane[];
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

const noRaycast = () => null;

/** A faded part lets the tap through when a highlighted part is behind it on the same ray. */
const solidBehind = (e: ThreeEvent<MouseEvent | PointerEvent>) => e.intersections.some((i) => i.object.userData.solid);

function PartMesh({ piece, color, faded, pickable, selected, glow, hovered, offset, planes, onSelect, onHover }: MeshProps) {
  const edges = useMemo(() => new THREE.EdgesGeometry(piece.geometry, 30), [piece.geometry]);
  const emissive = selected && glow ? '#ffd24d' : hovered && !selected ? '#2a3a4a' : '#000000';
  return (
    <group position={offset}>
      <mesh
        geometry={piece.geometry}
        raycast={faded && !pickable ? noRaycast : undefined}
        userData={{ solid: !faded }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (faded && solidBehind(e)) return;
          e.stopPropagation();
          onSelect(piece.partId);
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          if (faded && solidBehind(e)) return;
          e.stopPropagation();
          onHover(piece.partId);
        }}
        onPointerOut={() => onHover(null)}
      >
        <meshStandardMaterial
          color={faded ? DIM_COLOR : selected && !glow ? HIGHLIGHT : color}
          emissive={emissive}
          emissiveIntensity={selected && glow ? 0.55 : 1}
          metalness={0.15}
          roughness={0.65}
          side={THREE.DoubleSide}
          transparent={faded}
          opacity={faded ? 0.12 : 1}
          depthWrite={!faded}
          clippingPlanes={planes}
        />
      </mesh>
      {selected && !glow && (
        // X-ray copy so the picked part shows through anything in front of it.
        <mesh geometry={piece.geometry} raycast={noRaycast} renderOrder={20}>
          <meshBasicMaterial color={HIGHLIGHT} transparent opacity={0.45} depthTest={false} depthWrite={false} side={THREE.DoubleSide} clippingPlanes={planes} />
        </mesh>
      )}
      <lineSegments geometry={edges} raycast={noRaycast}>
        <lineBasicMaterial
          color="#1b2430"
          transparent
          opacity={faded ? 0.06 : selected && glow ? 0.9 : 0.35}
          clippingPlanes={planes}
        />
      </lineSegments>
    </group>
  );
}

interface SceneProps {
  model: ShipModel;
  parts: Part[];
  view: ViewState;
  lens?: Lens;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  shot: Shot;
  dolly: { k: number; key: number };
  ghost: { layout: ShipLayout; opacity: number } | null;
  /** Colour-key entries the user has hidden in the bottom strip. */
  hiddenKeys: string[];
  onInfo?: (partId: string) => void;
}

/** A straight arrow drawn over the model. DoubleSide: the scene is mirrored, which turns faces away. */
function Arrow3D({ from, to, color, width, head }: { from: THREE.Vector3; to: THREE.Vector3; color: string; width: number; head: number }) {
  const dir = to.clone().sub(from);
  const len = dir.length();
  if (len < 1e-3) return null;
  dir.normalize();
  const tail = to.clone().sub(dir.clone().multiplyScalar(head));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const mid = tail.clone().add(dir.clone().multiplyScalar(head / 2));
  return (
    <>
      <Line points={[from, tail]} color={color} lineWidth={width} depthTest={false} renderOrder={12} side={THREE.DoubleSide} />
      <mesh position={mid} quaternion={q} renderOrder={12} raycast={() => null}>
        <coneGeometry args={[head * 0.38, head, 16]} />
        <meshBasicMaterial color={color} depthTest={false} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}

/** Model y offset: a little above centre so the bottom clears the controls bar. */
const blockY = (m: ShipModel) => -m.dims.D * 0.42;

function ShipScene({ model, parts, view, lens, selectedId, onSelect, shot, dolly, ghost, hiddenKeys, onInfo }: SceneProps) {
  const yOff = blockY(model);
  const portal = (useContext(LabelLayer) ?? undefined) as RefObject<HTMLElement> | undefined;
  const byId = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts]);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 1000), []);
  const planes = useMemo(() => [plane], [plane]);
  plane.constant = cutZ(model, view.cut);
  const belt = useMemo(() => model.outline.map(([x, y]) => [x, y + yOff, 0] as [number, number, number]), [model, yOff]);
  // Neutral axis: where a level line at that height crosses the hull outline, run fore and aft round the block.
  const naLoop = useMemo(() => {
    if (lens?.na === undefined) return null;
    const y = lens.na;
    const xs: number[] = [];
    const o = model.outline;
    for (let i = 0; i < o.length; i++) {
      const [x1, y1] = o[i];
      const [x2, y2] = o[(i + 1) % o.length];
      if ((y1 - y) * (y2 - y) <= 0 && y1 !== y2) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    if (xs.length < 2) return null;
    const a = Math.min(...xs);
    const b = Math.max(...xs);
    const z = model.dims.L / 2 + 0.05;
    const yy = y + yOff;
    return [[a, yy, z], [b, yy, z], [b, yy, -z], [a, yy, -z], [a, yy, z]] as [number, number, number][];
  }, [lens?.na, model, yOff]);

  const visible = (p: PieceSpec) => {
    const part = byId.get(p.partId);
    if (!part || !view.layers[part.group]) return false;
    return !(view.halfOnly && p.side === 'port');
  };

  const offsets = useMemo(() => {
    const m = new Map<string, THREE.Vector3>();
    for (const p of model.pieces) {
      const part = byId.get(p.partId);
      m.set(p.key, part ? explodeOffset(model, p, part.group, view.explode) : new THREE.Vector3());
    }
    return m;
  }, [model, byId, view.explode]);

  // Label position = anchor + the exploded offset of the starboard (or centre) piece.
  const labelPos = (partId: string) => {
    const a = model.anchors[partId];
    if (!a) return null;
    const piece = model.pieces.find((p) => p.partId === partId && p.side !== 'port');
    const off = piece ? offsets.get(piece.key)! : new THREE.Vector3();
    return new THREE.Vector3(a[0], a[1] + yOff, a[2]).add(off);
  };

  const selected = selectedId ? byId.get(selectedId) : undefined;
  const goal = useMemo(() => (selectedId ? labelPos(selectedId) : null), [selectedId, offsets]);
  // Callout leans left by default; when the picked part is on the left of the screen, lean right so the name stays in view.
  const anchor = useRef<THREE.Group>(null);
  const [leanRight, setLeanRight] = useState(false);
  const camera = useThree((st) => st.camera);
  useFrame(() => {
    if (!anchor.current) return;
    const x = anchor.current.getWorldPosition(new THREE.Vector3()).project(camera).x;
    if (!leanRight && x < -0.2) setLeanRight(true);
    else if (leanRight && x > -0.05) setLeanRight(false);
  });

  const bubble = (p: Part): { text: string; bg?: string; fg?: string } | null => {
    if (lens) {
      const text = lens.labelOf(p.id);
      return text ? { text, bg: lens.labelBgOf?.(p.id), fg: lens.labelFgOf?.(p.id) } : null;
    }
    if (!view.labels) return null;
    return { text: p.abs?.item !== undefined ? String(p.abs.item) : (p.abs?.form.replace('-DHT', '') ?? '?') };
  };

  return (
    <>
      <group position={[0, yOff, 0]}>
        {model.pieces.filter(visible).map((p) => {
          const part = byId.get(p.partId)!;
          const hiddenByKey = !!lens?.keyOf && hiddenKeys.includes(lens.keyOf(p.partId) ?? '');
          const lensColor = lens ? (hiddenByKey ? null : lens.colorOf(p.partId)) : undefined;
          return (
            <PartMesh
              key={p.key}
              piece={p}
              color={lensColor ?? GROUP_BY_ID[part.group].color}
              faded={lens ? lensColor === null : false}
              pickable={!hiddenByKey}
              selected={p.partId === selectedId}
              glow={!!lens}
              hovered={p.partId === hoverId}
              offset={offsets.get(p.key)!}
              planes={planes}
              onSelect={onSelect}
              onHover={setHoverId}
            />
          );
        })}
      </group>

      {lens?.arrows?.map((a, i) => {
        const to = labelPos(a.to);
        if (!to) return null;
        const k = sizeOf(model);
        const from = a.sea ? to.clone().add(new THREE.Vector3(9 * k, 0, 0)) : a.from ? labelPos(a.from) : null;
        if (!from) return null;
        return (
          <Arrow3D
            key={`${a.from ?? 'sea'}-${a.to}-${i}`}
            from={from}
            to={to}
            color={a.active ? '#ffc400' : '#1c2b36'}
            width={a.active ? 6 : 3.5}
            head={(a.active ? 2.2 : 1.6) * k}
          />
        );
      })}
      {lens?.tags?.map((t) => {
        const at = labelPos(t.at);
        return at ? (
          <Html key={t.at} portal={portal} position={at} center zIndexRange={[25, 0]}>
            <div className="beam-tag">{t.text}</div>
          </Html>
        ) : null;
      })}
      {naLoop && (
        <>
          <Line points={naLoop} color="#1c2b36" lineWidth={2.5} dashed dashSize={0.8} gapSize={0.5} depthTest={false} renderOrder={10} side={THREE.DoubleSide} />
          <Html portal={portal} position={naLoop[1]} zIndexRange={[20, 0]}>
            <div className="na-tag">Neutral axis</div>
          </Html>
        </>
      )}
      {lens?.belt && (
        // DoubleSide: the scene is mirrored (scale x = -1), which turns the line's quads to face away.
        <Line points={belt} color="#e8792b" lineWidth={3} dashed dashSize={1.2} gapSize={0.6} depthTest={false} renderOrder={10} side={THREE.DoubleSide} />
      )}
      {parts
        .filter((p) => view.layers[p.group])
        .map((p) => {
          if (lens?.keyOf && hiddenKeys.includes(lens.keyOf(p.id) ?? '')) return null;
          const b = bubble(p);
          const pos = b && labelPos(p.id);
          if (!b || !pos) return null;
          return (
            <Html portal={portal} key={p.id} position={pos} center zIndexRange={[20, 0]}>
              <button
                className={`num${p.id === selectedId ? ' on' : ''}${b.bg ? ' lens' : ''}`}
                style={b.bg && p.id !== selectedId ? { background: b.bg, color: b.fg } : undefined}
                onClick={(e) => {
                  // Stop the click reaching the 3D canvas, which would treat it as "clicked empty space".
                  e.stopPropagation();
                  onSelect(p.id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                aria-label={p.name}
                title={p.name}
              >
                {b.text}
              </button>
            </Html>
          );
        })}

      {selected && lens && onInfo && goal && (
        <Html portal={portal} position={goal} zIndexRange={[30, 0]}>
          <Callout right={leanRight}>
            {selected.name}
            <button
              className="ib on-dark"
              aria-label={`What is the ${selected.name}?`}
              title={`What is the ${selected.name}?`}
              onClick={(e) => {
                e.stopPropagation();
                onInfo(selected.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
            >
              <IconInfoSmall />
            </button>
          </Callout>
        </Html>
      )}
      {selected && !lens && !view.labels && goal && (
        <Html portal={portal} position={goal} zIndexRange={[30, 0]}>
          <Callout right={leanRight}>{selected.name}</Callout>
        </Html>
      )}

      {goal && <group ref={anchor} position={goal} />}
      {ghost && <GhostShip layout={ghost.layout} outline={model.outline} blockL={model.dims.L} yOff={yOff} opacity={ghost.opacity} />}
      <CameraRig shot={shot} goal={goal} dolly={dolly} />
    </>
  );
}

const ALL_LAYERS = Object.fromEntries(GROUPS.map((g) => [g.id, true])) as Record<PartGroup, boolean>;
const DEFAULT_VIEW: ViewState = { layers: ALL_LAYERS, explode: 0, cut: 0, labels: false, halfOnly: false };

/** Camera offset for a whole-ship view: from starboard, a little forward and above. */
const shipOffset = (Ls: number) => new THREE.Vector3(1.1, 0.5, 0.22).multiplyScalar(Ls);

export type ViewMode = 'block' | 'whole';

/**
 * A name tag joined to the picked part by a leader line, like a callout on a drawing.
 * Placed with its corner on the part (no centring), so the dot sits on the part.
 */
export function Callout({ children, right }: { children: ReactNode; right?: boolean }) {
  return (
    <div className={`callout${right ? ' right' : ''}`}>
      <span className="callout-dot" />
      <span className="callout-line" />
      <div className={`tag${Array.isArray(children) ? ' pick' : ''}`}>{children}</div>
    </div>
  );
}

/** The key cell of the title strip. On phones it shows one row with a button for the rest. */
export function Strip({
  title,
  hint,
  label,
  count,
  children,
  after,
}: {
  title: string;
  hint?: string;
  label: string;
  count: number;
  children: React.ReactNode;
  after?: React.ReactNode;
}) {
  const [more, setMore] = useState(false);
  return (
    <div className={`vkey${more ? ' more' : ''}`} role="group" aria-label={label}>
      <div className="vkey-head">
        <span className="vkey-title">{title}</span>
        {hint && <span className="vkey-hint">{hint}</span>}
        {after}
        {count > 3 && (
          <button className="vkey-more" aria-expanded={more} onClick={() => setMore((m) => !m)}>
            {more ? 'Show fewer' : `Show all ${count}`}
          </button>
        )}
      </div>
      <div className="vkey-items">{children}</div>
    </div>
  );
}

/** Colour key that also hides and shows. Tap = hide or show that colour; tap twice quickly = only that colour. */
export function ColorStrip({
  title,
  items,
  hidden,
  onChange,
}: {
  title: string;
  items: LegendItem[];
  hidden: string[];
  onChange: (hidden: string[]) => void;
}) {
  const last = useRef<{ key: string; t: number } | null>(null);
  const tap = (key: string) => {
    const now = Date.now();
    if (items.length > 1 && last.current?.key === key && now - last.current.t < 400) {
      onChange(items.map((i) => i.key).filter((k) => k !== key));
      last.current = null;
      return;
    }
    last.current = { key, t: now };
    onChange(hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key]);
  };
  return (
    <Strip
      title={title}
      hint="Tap a name to hide it"
      label={`${title}: tap to hide or show, tap twice for only this`}
      count={items.length}
      after={
        hidden.length > 0 && (
          <button className="vkey-all" onClick={() => onChange([])}>
            Show all
          </button>
        )
      }
    >
      {items.map((i) => {
        const on = !hidden.includes(i.key);
        return (
          <button
            key={i.key}
            className={`vchip${on ? '' : ' off'}`}
            aria-pressed={on}
            onClick={() => tap(i.key)}
            title="Tap to hide or show. Tap twice quickly to show only this."
          >
            <span className="sw" style={on ? { background: i.color } : { borderColor: i.color }} />
            {i.label}
          </button>
        );
      })}
    </Strip>
  );
}

interface Props {
  mode: ViewMode;
  shipId: string;
  model: ShipModel;
  layout: ShipLayout;
  parts: Part[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  comps: Compartment[];
  compId: string | null;
  onPickComp: (id: string | null) => void;
  lens?: Lens;
  /** Title block at the bottom of the 3D view: which ship, which view, and a note. */
  sheet: { ship: string; view: string; note: string };
  /** Replaces the bottom colour strip (e.g. the TM form picker). */
  bottomBar?: ReactNode;
  onInfo?: (partId: string) => void;
  infoOnTap?: boolean;
  onToggleInfoOnTap?: () => void;
  /** Reset view: also clear what the page around the model has picked (table row, TM form). */
  onReset?: () => void;
}

export function ShipViewer(props: Props) {
  const { mode, shipId, model, layout, parts, selectedId, onSelect, comps, compId, onPickComp, lens, sheet, bottomBar, onInfo, infoOnTap, onToggleInfoOnTap, onReset } = props;
  const whole = mode === 'whole';
  const [view, setView] = useState<ViewState>(DEFAULT_VIEW);
  const [ghostOn, setGhostOn] = useState(false);
  const [fade, setFade] = useState(0.13);
  const [hull, setHull] = useState<HullMode>('see');
  const [hiddenTypes, setHiddenTypes] = useState<CompType[]>([]);
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  // Names crowd a phone screen: start with them off there (tapping still shows the name).
  const [names, setNames] = useState(() => typeof window === 'undefined' || window.innerWidth > 600);
  const [pan, setPan] = useState(false);
  // Smaller orientation cube on phones.
  const narrow = typeof window !== 'undefined' && window.innerWidth <= 760;
  // Phones: which slider is open under the view bar.
  const [slider, setSlider] = useState<'cut' | 'explode' | 'fade' | null>(null);
  const [dolly, setDolly] = useState({ k: 1, key: 0 });
  // Which camera shot: the home view, or (block view only) zoomed out to the whole ship.
  const [zoom, setZoom] = useState<{ which: 'home' | 'ship'; key: number }>({ which: 'home', key: 0 });
  const set = (patch: Partial<ViewState>) => setView((v) => ({ ...v, ...patch }));
  const Ls = layout.form.L;
  const labelLayer = useRef<HTMLDivElement>(null);

  // New ship or new view: back to the home shot.
  useEffect(() => setZoom((z) => ({ which: 'home', key: z.key + 1 })), [shipId, mode]);
  // Picked a part (e.g. from search) whose layer is hidden: show that layer again.
  useEffect(() => {
    const g = selectedId ? parts.find((p) => p.id === selectedId)?.group : undefined;
    if (g && !view.layers[g]) setView((v) => ({ ...v, layers: { ...v.layers, [g]: true } }));
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
  // A different colour key: show everything again.
  const legendSig = lens?.legend?.map((l) => l.key).join('|') ?? '';
  useEffect(() => setHiddenKeys([]), [legendSig]);

  const shot = useMemo<Shot>(() => {
    const ctx = `${mode}:${shipId}`;
    if (whole) {
      // Aim a little forward of midships: the bow is nearer the camera and looks bigger.
      const target = new THREE.Vector3(0, 0, Ls * 0.04);
      return { ctx, key: zoom.key, target, pos: target.clone().add(shipOffset(Ls)) };
    }
    if (zoom.which === 'ship') {
      const target = new THREE.Vector3(0, blockY(model) + model.dims.D / 2, -(layout.block.s - 0.5) * Ls);
      return { ctx, key: zoom.key, target, pos: target.clone().add(shipOffset(Ls)) };
    }
    return { ctx, key: zoom.key, target: new THREE.Vector3(), pos: homeCam(model) };
  }, [mode, shipId, whole, zoom, model, layout, Ls]);

  const compGoal = useMemo(() => {
    if (!whole || !compId) return null;
    const a = compAnchor(layout, compId, comps.find((c) => c.id === compId));
    return a ? new THREE.Vector3(0, a.y - layout.form.D / 2, a.z) : null;
  }, [whole, compId, layout, comps]);

  const goHome = () => setZoom((z) => ({ which: 'home', key: z.key + 1 }));
  const zoomBy = (k: number) => setDolly((d) => ({ k, key: d.key + 1 }));
  const zoomedOut = !whole && zoom.which === 'ship';

  // Bottom strip: the lens colour key, else layers (block) or kinds of space (whole ship).
  const groupItems = groupsFor(parts).map((g) => ({ key: g.id, label: g.name, color: g.color }));
  const typeItems = COMP_TYPES.filter((t) => comps.some((c) => c.type === t.id)).map((t) => ({
    key: t.id,
    label: t.name,
    color: t.color,
  }));
  const strip = bottomBar ?? (
    whole ? (
      <ColorStrip title="Key" items={typeItems} hidden={hiddenTypes} onChange={(h) => setHiddenTypes(h as CompType[])} />
    ) : lens?.legend ? (
      lens.keyOf ? (
        <ColorStrip title="Key" items={lens.legend} hidden={hiddenKeys} onChange={setHiddenKeys} />
      ) : (
        <Strip title="Key" label="Colour key" count={lens.legend.length}>
          {lens.legend.map((i) => (
            <span key={i.key} className="vchip static">
              <span className="sw" style={{ background: i.color }} />
              {i.label}
            </span>
          ))}
        </Strip>
      )
    ) : lens ? null : (
      <ColorStrip
        title="Key"
        items={groupItems}
        hidden={groupItems.filter((g) => !view.layers[g.key as PartGroup]).map((g) => g.key)}
        onChange={(h) => set({ layers: Object.fromEntries(GROUPS.map((g) => [g.id, !h.includes(g.id)])) as Record<PartGroup, boolean> })}
      />
    )
  );

  const resetView = () => {
    setPan(false);
    setSlider(null);
    if (whole) {
      setHull('see');
      setHiddenTypes([]);
      setNames(window.innerWidth > 600);
      onPickComp(null);
    } else {
      setView(DEFAULT_VIEW);
      setGhostOn(false);
      setFade(0.13);
      setHiddenKeys([]);
      onSelect(null);
    }
    onReset?.();
    goHome();
  };

  const ghostToggle = (on: boolean) => {
    setGhostOn(on);
    if (!on && zoomedOut) goHome();
    if (!on && slider === 'fade') setSlider(null);
  };
  const cutPct = Math.round(view.cut * 100);
  const explodePct = Math.round(view.explode * 100);
  const sliderEl = (which: 'cut' | 'explode' | 'fade') =>
    which === 'cut' ? (
      <input type="range" min={0} max={1} step={0.01} value={view.cut} aria-label="Section cut" onChange={(e) => set({ cut: Number(e.target.value) })} />
    ) : which === 'explode' ? (
      <input type="range" min={0} max={1} step={0.01} value={view.explode} aria-label="Exploded view" onChange={(e) => set({ explode: Number(e.target.value) })} />
    ) : (
      <input type="range" min={0.04} max={0.45} step={0.01} value={fade} aria-label="Whole ship fade" onChange={(e) => setFade(Number(e.target.value))} />
    );
  // Phone: one row of buttons; each slider opens in a drawer under the row.
  const chip = (which: 'cut' | 'explode' | 'fade', label: string, value?: string) => (
    <button className={`vc-chip${slider === which ? ' open' : ''}`} aria-expanded={slider === which} onClick={() => setSlider(slider === which ? null : which)}>
      {label}
      {value && <span className="vc-val">{value}</span>}
    </button>
  );
  const reset = (
    <button className="vc-reset" onClick={resetView}>
      Reset view
    </button>
  );

  const controls = whole ? (
    <div className="vs-ctrl" role="toolbar" aria-label="View">
      <div className="vc-flow">
        <div className="vc-row">
          <span className="vc-label">Hull</span>
          <div className="seg sm" role="group" aria-label="Hull">
            {(
              [
                ['see', 'See-through'],
                ['solid', 'Solid'],
                ['hidden', 'Hidden'],
              ] as const
            ).map(([m, label]) => (
              <button key={m} className={hull === m ? 'on' : ''} aria-pressed={hull === m} onClick={() => setHull(m)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <label className="vc-check">
          <input type="checkbox" checked={names} onChange={() => setNames((n) => !n)} />
          Names on the model
        </label>
        {reset}
      </div>
    </div>
  ) : (
    <div className="vs-ctrl" role="toolbar" aria-label="View">
      <div className="vc-row">
        <span className="vc-label">Whole ship</span>
        <div className="seg sm" role="group" aria-label="Whole ship around the block">
          <button className={!ghostOn ? 'on' : ''} aria-pressed={!ghostOn} onClick={() => ghostToggle(false)}>
            Off
          </button>
          <button className={ghostOn ? 'on' : ''} aria-pressed={ghostOn} onClick={() => ghostToggle(true)}>
            <span className="long">See-through</span>
            <span className="short">On</span>
          </button>
        </div>
      </div>
      {ghostOn && (
        <label className="vc-row vc-wide">
          <span className="vc-label">Fade</span>
          {sliderEl('fade')}
        </label>
      )}
      <label className="vc-row vc-wide">
        <span className="vc-label">Cut</span>
        {sliderEl('cut')}
      </label>
      <label className="vc-row vc-wide">
        <span className="vc-label">Explode</span>
        {sliderEl('explode')}
      </label>
      <div className="vc-row vc-wide">
        <label className="vc-check" title="Show the starboard half only">
          <input type="checkbox" checked={view.halfOnly} onChange={() => set({ halfOnly: !view.halfOnly })} />
          Starboard half only
        </label>
        {reset}
      </div>
      <div className="vc-chips vc-narrow">
        {ghostOn && chip('fade', 'Fade')}
        {chip('cut', 'Cut', cutPct ? `${cutPct}%` : undefined)}
        {chip('explode', 'Explode', explodePct ? `${explodePct}%` : undefined)}
        <button className={`vc-chip${view.halfOnly ? ' on' : ''}`} aria-pressed={view.halfOnly} onClick={() => set({ halfOnly: !view.halfOnly })}>
          Half
        </button>
        <button className="vc-chip" onClick={resetView}>
          Reset
        </button>
      </div>
      {slider && (
        <label className="vc-drawer vc-narrow">
          <span className="vc-label">{slider === 'cut' ? 'Section cut' : slider === 'explode' ? 'Exploded view' : 'Whole ship fade'}</span>
          {sliderEl(slider)}
        </label>
      )}
    </div>
  );

  // Title block: what you are looking at, like the box in the corner of a ship drawing.
  const plainNote = !lens;
  const titleBlock = (
    <div className="vs-title">
      <div className="tb-cell tb-ship">
        <span className="tb-k">Ship</span>
        <span className="tb-v">{sheet.ship}</span>
      </div>
      <div className="tb-pair">
        <div className="tb-cell">
          <span className="tb-k">View</span>
          <span className="tb-v">{sheet.view}</span>
        </div>
        <div className="tb-cell tb-scale">
          <span className="tb-k">Scale</span>
          <span className="tb-v">Not to scale</span>
        </div>
      </div>
      <div className={`tb-cell tb-note${plainNote ? ' plain' : ''}`} aria-live="polite">
        <span className="tb-k">Note</span>
        <span className="tb-v">{sheet.note}</span>
      </div>
    </div>
  );

  return (
    <LabelLayer.Provider value={labelLayer}>
      <div className="vstage">
      <div className="vtools" role="toolbar" aria-label="View tools">
        <button className={`vt only-wide${!pan ? ' on' : ''}`} aria-pressed={!pan} aria-label="Rotate (drag turns the model)" title="Rotate: drag turns the model" onClick={() => setPan(false)}>
          <IconRotate />
          <span className="vt-txt">Rotate</span>
        </button>
        <button
          className={`vt${pan ? ' on' : ''}`}
          aria-pressed={pan}
          aria-label="Pan (drag slides the view)"
          title={pan ? 'Pan is on: drag slides the view. Tap to rotate again.' : 'Pan: drag slides the view'}
          onClick={() => setPan((p) => !p)}
        >
          <IconPan />
          <span className="vt-txt">Pan</span>
        </button>
        <span className="vt-sep only-wide" aria-hidden="true" />
        <button className="vt only-wide" aria-label="Zoom in" title="Zoom in" onClick={() => zoomBy(0.75)}>
          <IconPlus />
          <span className="vt-txt">Zoom in</span>
        </button>
        <button className="vt only-wide" aria-label="Zoom out" title="Zoom out" onClick={() => zoomBy(1.33)}>
          <IconMinus />
          <span className="vt-txt">Zoom out</span>
        </button>
        <button className="vt" aria-label="Home view" title="Back to the starting view" onClick={goHome}>
          <IconHome />
          <span className="vt-txt">Home</span>
        </button>
        {!whole && ghostOn && (
          <button
            className={`vt${zoomedOut ? ' on' : ''}`}
            aria-label={zoomedOut ? 'Zoom back to the block' : 'Zoom out to the whole ship'}
            title={zoomedOut ? 'Zoom back to the block' : 'Zoom out to the whole ship'}
            onClick={() => setZoom((z) => ({ which: zoomedOut ? 'home' : 'ship', key: z.key + 1 }))}
          >
            {zoomedOut ? <IconBlock /> : <IconShip />}
            <span className="vt-txt">{zoomedOut ? 'Block' : 'Ship'}</span>
          </button>
        )}
        {onToggleInfoOnTap && <span className="vt-sep only-wide" aria-hidden="true" />}
        {onToggleInfoOnTap && (
          <button
            className={`vt${infoOnTap ? ' on' : ''}`}
            aria-pressed={!!infoOnTap}
            aria-label="Info on tap"
            title={infoOnTap ? 'Info on tap is on: tapping a part opens what it is. Tap to turn off.' : 'Info on tap: tapping a part opens what it is'}
            onClick={onToggleInfoOnTap}
          >
            <IconInfo />
            <span className="vt-txt">Info</span>
          </button>
        )}
      </div>
        <div className="vcanvas">
      <Canvas
        camera={{ position: homeCam(model).toArray(), fov: NORMAL_FOV, near: 0.3, far: 4000 }}
        dpr={[1, 2]}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
        }}
        onPointerMissed={() => (whole ? onPickComp(null) : onSelect(null))}
        style={{ touchAction: 'none' }}
      >
        <color attach="background" args={['#cdd3d1']} />
        <hemisphereLight args={['#ffffff', '#aab6c2', 1.0]} />
        <directionalLight position={[30, 50, 40]} intensity={1.5} />
        <directionalLight position={[-40, 20, -30]} intensity={0.5} />
        {/* Models are built with starboard at +x and the bow at +z, which is a mirror image of a real ship.
            Flip x so starboard is on the right when looking forward, as on a real ship. */}
        <group scale={[-1, 1, 1]}>
        {whole ? (
          <>
            <WholeShipScene
              layout={layout}
              outline={model.outline}
              comps={comps}
              selectedId={compId}
              onSelect={onPickComp}
              hull={hull}
              hidden={hiddenTypes}
              names={names}
            />
            <CameraRig shot={shot} goal={compGoal} dolly={dolly} />
          </>
        ) : (
          <ShipScene
            model={model}
            parts={parts}
            view={view}
            lens={lens}
            selectedId={selectedId}
            onSelect={onSelect}
            shot={shot}
            dolly={dolly}
            ghost={ghostOn ? { layout, opacity: fade } : null}
            hiddenKeys={hiddenKeys}
            onInfo={onInfo}
          />
        )}
        </group>
        <OrbitControls
          makeDefault
          enableDamping
          target={[0, 0, 0]}
          minDistance={whole ? Ls * 0.05 : 6 * sizeOf(model)}
          maxDistance={Ls * 2.4}
          mouseButtons={{
            LEFT: pan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: pan ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN,
          }}
          touches={{ ONE: pan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
        />
        <FlatViews />
        {/* Orientation cube: tap a face, edge or corner to turn the view (faces: +x, -x, +y, -y, +z, -z). */}
        <GizmoHelper alignment="top-right" margin={narrow ? [38, 38] : [52, 52]}>
          <group scale={narrow ? 0.6 : 0.875}>
          <GizmoViewcube
            faces={['Port', 'Stbd', 'Top', 'Bottom', 'Fwd', 'Aft']}
            font="600 30px 'Barlow Semi Condensed', Arial, sans-serif"
            color="#fbfcfb"
            hoverColor="#ffe38a"
            textColor="#1c2b36"
            strokeColor="#1c2b36"
            opacity={1}
          />
          </group>
        </GizmoHelper>
      </Canvas>
      <div className="label-layer" ref={labelLayer} />
        </div>
      </div>
      <div className={`vsheet${whole ? ' whole' : ''}${strip ? '' : ' nokey'}`}>
        {strip && <div className="vs-key">{strip}</div>}
        {controls}
        {titleBlock}
      </div>
    </LabelLayer.Provider>
  );
}
