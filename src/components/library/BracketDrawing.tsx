// Simple sketches of each bracket type (not to scale). Orange dots = where cracks usually start.

const PLATE = '#c9d2dc';
const MEMBER = '#9aa5b1';
const FILL = '#e6e0f3';
const INK = '#15191e';
const CRACK = '#e8792b';

/** Two members meeting at a corner (vertical frame on the left, horizontal beam at the bottom). */
const Corner = () => (
  <>
    <rect x="20" y="120" width="260" height="8" fill={PLATE} />
    <rect x="40" y="10" width="8" height="110" fill={MEMBER} />
    <rect x="48" y="104" width="232" height="8" fill={MEMBER} />
  </>
);
const Dot = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="6" fill={CRACK} stroke="#fff" strokeWidth="1.5" />;

const ART: Record<string, React.ReactNode> = {
  end: (
    <>
      <Corner />
      <path d="M48 104 L48 40 L118 104 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <Dot x={48} y={40} />
      <Dot x={118} y={104} />
      <text x="56" y="74" className="dimt">a</text>
      <text x="80" y="99" className="dimt">b</text>
    </>
  ),
  flanged: (
    <>
      <Corner />
      <path d="M48 104 L48 24 L148 104 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <path d="M48 24 L148 104" stroke="#5b4b8a" strokeWidth="7" />
      <Dot x={48} y={24} />
      <Dot x={148} y={104} />
      <text x="104" y="56" className="dimt">flange f</text>
    </>
  ),
  soft: (
    <>
      <Corner />
      <path d="M48 104 L48 34 L54 34 Q60 60 100 92 Q118 100 138 100 L138 104 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <text x="146" y="96" className="dimt">soft toe (tapered)</text>
    </>
  ),
  tripping: (
    <>
      <rect x="20" y="124" width="260" height="8" fill={PLATE} />
      <rect x="146" y="34" width="8" height="90" fill={MEMBER} />
      <rect x="116" y="26" width="68" height="8" fill={MEMBER} />
      <path d="M154 34 L184 34 L230 124 L154 124 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <Dot x={230} y={124} />
      <text x="20" y="18" className="dimt">looking along the stiffener</text>
    </>
  ),
  docking: (
    <>
      <rect x="20" y="124" width="260" height="8" fill={MEMBER} />
      <rect x="20" y="30" width="260" height="8" fill={PLATE} />
      <rect x="146" y="38" width="8" height="86" fill={MEMBER} />
      <path d="M154 124 L154 70 L196 124 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <path d="M146 124 L146 70 L104 124 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <text x="20" y="148" className="dimt">bottom shell (sits on the keel blocks)</text>
    </>
  ),
  backing: (
    <>
      <rect x="146" y="10" width="8" height="130" fill={PLATE} />
      <rect x="40" y="70" width="106" height="8" fill={MEMBER} />
      <path d="M146 78 L146 118 L106 78 Z" fill={FILL} stroke={INK} strokeWidth="2" />
      <path d="M154 78 L154 118 L194 78 Z" fill={FILL} stroke={INK} strokeWidth="2" strokeDasharray="5 3" />
      <text x="200" y="74" className="dimt">backing bracket</text>
    </>
  ),
};

export function BracketDrawing({ id, compact }: { id: string; compact?: boolean }) {
  return (
    <svg className={compact ? 'sec-thumb' : 'bk-draw'} viewBox={compact ? '20 0 160 140' : '0 0 300 155'} role="img" aria-label={`${id} bracket sketch`}>
      {ART[id]}
    </svg>
  );
}
