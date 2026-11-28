// Cross-section drawing for the Section library: the shape to scale, with dimension lines,
// the centroid (balance point) and a scale bar. Sizes in mm; labels in the chosen units.

import type { FamilyId } from '../../data/sections';
import { sig3, type Units } from '../../data/sections';

type P = [number, number];

export interface Shape {
  /** Outline in mm, y up, the edge welded to the plate at y = 0. */
  outline: P[];
  /** Centroid in mm. */
  g?: P;
  /** Dimension lines: vertical ('v') or horizontal ('h'), from a to b at offset `at` (mm). */
  dims: { dir: 'v' | 'h'; a: number; b: number; at: number; label: string; mm?: number; side?: 'start' | 'end' }[];
  /** Draw the plate it is welded to. */
  plate: boolean;
}

/** Rough quarter-circle corner from p1 via corner c to p2 (good enough for a drawing). */
function corner(p1: P, c: P, p2: P, n = 4): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = 1 - t;
    out.push([a * a * p1[0] + 2 * a * t * c[0] + t * t * p2[0], a * a * p1[1] + 2 * a * t * c[1] + t * t * p2[1]]);
  }
  return out;
}

const fmtLen = (mm: number, u: Units) => (u === 'metric' ? `${+mm.toFixed(1)}` : sig3(mm / 25.4));

/** Build the outline + dimensions for one size of a family (all numbers in mm). */
export function shapeOf(family: FamilyId, v: Record<string, number>, u: Units): Shape {
  const L = (mm: number) => fmtLen(mm, u);
  if (family === 'bulb') {
    const { b, t, c, d, r } = v;
    const y1 = b - c;
    const y2 = Math.min(y1 + (d - t) * Math.tan(Math.PI / 6), b - r);
    return {
      outline: [[0, 0], [t, 0], ...corner([t, y1 - r * 0.6], [t, y1], [t + r * 0.5, y1 + r * 0.3]), [d, y2], ...corner([d, b - r], [d, b], [d - r, b]), [0, b]],
      g: [v.ey, v.e],
      dims: [
        { dir: 'v', a: 0, b, at: -1, label: `b = ${L(b)}` },
        { dir: 'v', a: y1, b, at: 1, label: `c = ${L(c)}` },
        { dir: 'h', a: 0, b: t, at: -1, label: `t = ${L(t)}` },
        { dir: 'h', a: 0, b: d, at: 1, label: `d = ${L(d)}` },
      ],
      plate: true,
    };
  }
  if (family === 'unequal' || family === 'equal') {
    const A = v.a;
    const B = family === 'equal' ? v.a : v.b;
    const t = v.t;
    const r1 = v.r1 ?? Math.max(6, Math.round(A * 0.09)); // equal-angle radii are not listed: approximate
    const r2 = v.r2 ?? r1 / 2;
    const cx = family === 'equal' ? v.C : v.Cy;
    const cy = family === 'equal' ? A - v.C : A - v.Cx;
    return {
      outline: [[0, 0], [t, 0], ...corner([t, A - t - r1], [t, A - t], [t + r1, A - t]), ...corner([B - r2, A - t], [B, A - t], [B, A - t + r2 * 0.6], 2), [B, A], [0, A]],
      g: [cx, cy],
      dims: [
        { dir: 'v', a: 0, b: A, at: -1, label: `A = ${L(A)}` },
        { dir: 'h', a: 0, b: B, at: 1, label: `B = ${L(B)}` },
        { dir: 'h', a: 0, b: t, at: -1, label: `t = ${L(t)}` },
      ],
      plate: true,
    };
  }
  if (family === 'channel') {
    const { h, bf: b, tw, tf, r } = v;
    return {
      outline: [[0, 0], [b, 0], [b, tf], ...corner([tw + r, tf], [tw, tf], [tw, tf + r]), ...corner([tw, h - tf - r], [tw, h - tf], [tw + r, h - tf]), [b, h - tf], [b, h], [0, h]],
      g: [v.Cy, h / 2],
      dims: [
        { dir: 'v', a: 0, b: h, at: -1, label: `h = ${L(h)}` },
        { dir: 'h', a: 0, b, at: 1, label: `b = ${L(b)}` },
        { dir: 'v', a: h - tf, b: h, at: 1, label: `tf = ${L(tf)}`, side: 'end' },
        { dir: 'h', a: 0, b: tw, at: -1, label: `tw = ${L(tw)}` },
      ],
      plate: false,
    };
  }
  // T-bar or flat bar (tf = 0), centred on x = 0.
  const { hw, tw, bf, tf, e } = v;
  const flat = !(bf > 0 && tf > 0);
  const H = flat ? hw : hw + tf;
  const outline: P[] = flat
    ? [[-tw / 2, 0], [tw / 2, 0], [tw / 2, hw], [-tw / 2, hw]]
    : [[-tw / 2, 0], [tw / 2, 0], [tw / 2, hw], [bf / 2, hw], [bf / 2, H], [-bf / 2, H], [-bf / 2, hw], [-tw / 2, hw]];
  const dims: Shape['dims'] = [
    { dir: 'v', a: 0, b: hw, at: -1, label: `hw = ${L(hw)}` },
    { dir: 'h', a: -tw / 2, b: tw / 2, at: -1, label: `tw = ${L(tw)}` },
  ];
  if (!flat) {
    dims.push({ dir: 'h', a: -bf / 2, b: bf / 2, at: 1, label: `bf = ${L(bf)}` });
    dims.push({ dir: 'v', a: hw, b: H, at: 1, label: `tf = ${L(tf)}`, side: 'end' });
  }
  return { outline, g: [0, e], dims, plate: true };
}

const W = 380;
const H = 320;

export function SectionDrawing({
  shape,
  units,
  calculated,
  centroidLabel,
  compact,
  label,
}: {
  shape: Shape;
  units: Units;
  calculated?: boolean;
  centroidLabel?: string;
  /** Small thumbnail: no dimensions or scale bar. */
  compact?: boolean;
  label: string;
}) {
  const xs = shape.outline.map((p) => p[0]);
  const ys = shape.outline.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const w = Math.max(x1 - x0, 1);
  const h = Math.max(y1 - y0, 1);
  // Leave room for dimension text on the left/right and a scale bar below.
  const padL = compact ? 8 : 92;
  const padR = compact ? 8 : 92;
  const padT = compact ? 8 : 44;
  const padB = compact ? 8 : 56;
  const vw = compact ? 120 : W;
  const vh = compact ? 90 : H;
  const s = Math.min((vw - padL - padR) / w, (vh - padT - padB) / h);
  const ox = padL + (vw - padL - padR - w * s) / 2 - x0 * s;
  const oy = vh - padB - (vh - padT - padB - h * s) / 2 + y0 * s;
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy - y * s;
  const d = shape.outline.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ') + ' Z';
  const fill = calculated ? '#fbe3cf' : '#dbe7f3';

  // Scale bar: a round length about a quarter of the larger side.
  const big = Math.max(w, h);
  const opts = units === 'metric' ? [10, 20, 25, 50, 100, 200].map((m) => [m, `${m} mm`] as const) : [0.5, 1, 2, 4, 6, 8].map((i) => [i * 25.4, `${i} in`] as const);
  const [barMm, barLabel] = opts.reduce((best, o) => (Math.abs(o[0] - big / 4) < Math.abs(best[0] - big / 4) ? o : best), opts[0]);

  const ink = '#15191e';
  const dimc = '#1f5f99';
  return (
    <svg className={compact ? 'sec-thumb' : 'sec-draw'} viewBox={`0 0 ${vw} ${vh}`} role="img" aria-label={label}>
      {shape.plate && <rect x={compact ? 4 : 30} y={Y(0)} width={vw - (compact ? 8 : 60)} height={compact ? 4 : 7} fill="#c9d2dc" />}
      <path d={d} fill={fill} stroke={ink} strokeWidth={compact ? 1.2 : 1.6} strokeLinejoin="round" />
      {!compact &&
        shape.dims.map((m, i) => {
          if (m.dir === 'v') {
            const xL = m.at < 0 ? X(x0) - 22 : X(x1) + 22;
            const ya = Y(m.a);
            const yb = Y(m.b);
            const ty = m.side === 'end' ? Math.min(ya, yb) - 6 : (ya + yb) / 2 + 4;
            return (
              <g key={i}>
                <line x1={xL} y1={ya} x2={xL} y2={yb} stroke={dimc} strokeWidth="1.2" />
                <line x1={xL - 5} y1={ya} x2={xL + 5} y2={ya} stroke={dimc} />
                <line x1={xL - 5} y1={yb} x2={xL + 5} y2={yb} stroke={dimc} />
                <text x={m.at < 0 ? xL - 6 : xL + 6} y={ty} textAnchor={m.at < 0 ? 'end' : 'start'} className="dimt">
                  {m.label}
                </text>
              </g>
            );
          }
          const yL = m.at < 0 ? Y(y0) + (shape.plate ? 24 : 18) : Y(y1) - 14;
          const xa = X(m.a);
          const xb = X(m.b);
          const narrow = Math.abs(xb - xa) < 40;
          return (
            <g key={i}>
              <line x1={xa} y1={yL} x2={xb} y2={yL} stroke={dimc} strokeWidth="1.2" />
              <line x1={xa} y1={yL - 5} x2={xa} y2={yL + 5} stroke={dimc} />
              <line x1={xb} y1={yL - 5} x2={xb} y2={yL + 5} stroke={dimc} />
              <text
                x={narrow ? Math.max(xa, xb) + 8 : (xa + xb) / 2}
                y={m.at < 0 ? yL + 16 : yL - 6}
                textAnchor={narrow ? 'start' : 'middle'}
                className="dimt"
              >
                {m.label}
              </text>
            </g>
          );
        })}
      {shape.g && (
        <>
          <circle cx={X(shape.g[0])} cy={Y(shape.g[1])} r={compact ? 2.5 : 4.5} fill="#e8792b" stroke="#fff" strokeWidth="1" />
          {!compact && centroidLabel && (
            <text x={Math.min(X(x1) + 22, vw - 112)} y={Y(shape.g[1]) + 4} className="dimt cg">
              ● {centroidLabel}
            </text>
          )}
        </>
      )}
      {!compact && (
        <g>
          <line x1={8} y1={12} x2={8 + barMm * s} y2={12} stroke={ink} strokeWidth="3" />
          <text x={8} y={28} className="dimt muted-t">
            {barLabel} (drawn to scale)
          </text>
        </g>
      )}
    </svg>
  );
}
