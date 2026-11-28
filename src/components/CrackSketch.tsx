import type { CrackSketch as Kind } from '../lessons/cracks';

const INK = '#1c2b36';
const STEEL = '#e7ebea';
const CRACK = '#d9480f';

/** A zig-zag crack line from (x, y) going (dx, dy). */
const crack = (x: number, y: number, dx: number, dy: number) => {
  const n = 5;
  let d = `M${x} ${y}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const off = i % 2 ? 2.5 : -2.5;
    d += ` L${x + dx * t + (dy !== 0 ? off : 0)} ${y + dy * t + (dx !== 0 ? off : 0)}`;
  }
  return <path d={d} fill="none" stroke={CRACK} strokeWidth={2.2} strokeLinejoin="round" />;
};

const Label = ({ x, y, children, anchor = 'start' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} fontSize="11" fill="#56636b" textAnchor={anchor}>
    {children}
  </text>
);

/** Small drawings of each crack spot, with the crack in orange. */
export function CrackSketch({ kind }: { kind: Kind }) {
  const common = { className: 'crack-sketch', viewBox: '0 0 300 150', role: 'img' as const };
  if (kind === 'ends') {
    return (
      <svg {...common} aria-label="A longitudinal passing through a slot in a web frame, with a crack at the end of the weld">
        <rect x="20" y="10" width="180" height="122" fill={STEEL} stroke={INK} />
        <rect x="10" y="132" width="280" height="10" fill={STEEL} stroke={INK} />
        <path d="M88 132 V 70 a 8 8 0 0 1 8 -8 h 28 a 8 8 0 0 1 8 8 V 132 Z" fill="#fff" stroke={INK} />
        <rect x="106" y="76" width="8" height="56" fill="#cdd3d1" stroke={INK} />
        <rect x="92" y="70" width="36" height="7" fill="#cdd3d1" stroke={INK} />
        <rect x="106" y="10" width="8" height="60" fill="#cdd3d1" stroke={INK} />
        {crack(114, 66, 22, -26)}
        <path d="M140 42 L 204 36" stroke="#9aa6ac" strokeWidth={1} />
        <path d="M128 74 L 204 98" stroke="#9aa6ac" strokeWidth={1} />
        <Label x={26} y={26}>Web frame</Label>
        <Label x={208} y={32}>Crack at the</Label>
        <Label x={208} y={45}>weld end</Label>
        <Label x={208} y={102}>Longitudinal</Label>
      </svg>
    );
  }
  if (kind === 'frame') {
    return (
      <svg {...common} aria-label="An upright side frame with a bracket at its foot on the sloping hopper tank, with a crack at the bracket toe">
        <rect x="20" y="4" width="10" height="142" fill={STEEL} stroke={INK} />
        <path d="M30 96 L 200 146 L 200 136 L 30 86 Z" fill={STEEL} stroke={INK} />
        <rect x="30" y="4" width="10" height="84" fill="#cdd3d1" stroke={INK} />
        <path d="M40 50 L 40 89 L 118 112 Z" fill="#cdd3d1" stroke={INK} />
        {crack(118, 112, 10, 16)}
        <Label x={50} y={22}>Side frame</Label>
        <Label x={66} y={64}>Bracket</Label>
        <Label x={130} y={100}>Crack at the bracket toe</Label>
        <Label x={206} y={142}>Hopper slope</Label>
      </svg>
    );
  }
  if (kind === 'toe') {
    return (
      <svg {...common} aria-label="A triangular bracket joining a deck beam to an upright web, with a crack starting at its pointed toe">
        <rect x="20" y="10" width="260" height="10" fill={STEEL} stroke={INK} />
        <rect x="40" y="20" width="12" height="124" fill={STEEL} stroke={INK} />
        <path d="M52 20 H 150 L 52 110 Z" fill="#cdd3d1" stroke={INK} />
        <circle cx="150" cy="20" r="5" fill="none" stroke={CRACK} strokeWidth={1.5} />
        <circle cx="52" cy="110" r="5" fill="none" stroke={CRACK} strokeWidth={1.5} />
        {crack(150, 20, 34, 0)}
        {crack(52, 110, 0, 24)}
        <Label x={160} y={40}>Toe: stiff to soft in a few cm</Label>
        <Label x={66} y={60}>Bracket</Label>
        <Label x={60} y={140}>Toe</Label>
      </svg>
    );
  }
  if (kind === 'knuckle') {
    return (
      <svg {...common} aria-label="The inner bottom bending up into the hopper slope, with a floor underneath slightly off the bend and a crack along the bend">
        <path d="M10 100 H 160 L 280 20" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="miter" />
        <path d="M10 100 H 160 L 280 20" fill="none" stroke={STEEL} strokeWidth={5.5} strokeLinejoin="miter" />
        {/* floor underneath, a little off the knuckle line */}
        <rect x="170" y="104" width="8" height="40" fill="#cdd3d1" stroke={INK} />
        <path d="M160 104 v40" stroke={INK} strokeDasharray="3 3" />
        {crack(160, 100, 0, 16)}
        <Label x={20} y={90}>Inner bottom</Label>
        <Label x={236} y={72}>Hopper</Label>
        <Label x={186} y={130}>Floor a little off line</Label>
        <Label x={96} y={130}>Knuckle</Label>
      </svg>
    );
  }
  if (kind === 'hole') {
    return (
      <svg {...common} aria-label="A floor plate with a manhole and slots for longitudinals, with cracks growing from the hole edge and from a slot corner">
        <rect x="20" y="10" width="260" height="130" fill={STEEL} stroke={INK} />
        <rect x="60" y="44" width="92" height="56" rx="28" fill="#fff" stroke={INK} />
        {[50, 150, 250].map((cx) => (
          <path key={cx} d={`M${cx - 10} 140 V 124 a 6 6 0 0 1 6 -6 h 8 a 6 6 0 0 1 6 6 V 140`} fill="#fff" stroke={INK} />
        ))}
        {crack(106, 44, 0, -22)}
        {crack(256, 120, 14, -18)}
        <Label x={112} y={30}>From the hole edge</Label>
        <Label x={262} y={94} anchor="end">From a slot corner</Label>
        <Label x={106} y={76} anchor="middle">Manhole</Label>
      </svg>
    );
  }
  return (
    <svg {...common} aria-label="Plan view of a deck with a hatch opening; cracks start at its rounded corner">
      <rect x="10" y="10" width="280" height="130" fill={STEEL} stroke={INK} />
      <rect x="70" y="40" width="160" height="70" rx="14" fill="#fff" stroke={INK} />
      {crack(222, 43, 30, -24)}
      <circle cx="222" cy="43" r="6" fill="none" stroke={CRACK} strokeWidth={1.5} />
      <Label x={150} y={80} anchor="middle">Hatch opening</Label>
      <Label x={20} y={26}>Deck</Label>
      <Label x={150} y={130} anchor="middle">Stress crowds into the corners</Label>
    </svg>
  );
}
