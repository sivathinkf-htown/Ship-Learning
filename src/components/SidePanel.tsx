import { BLOCK_WHERE } from '../data/compartments';
import { STRUCTURE_EXPLAIN } from '../data/explain';
import { tagOfPart } from '../data/structureTypes';
import { ExplainBlock } from './ExplainBlock';
import { PhotoStrip } from './PhotoStrip';
import { photosFor, refsFor } from '../data/photos';
import { FAMILY_BY_ID, type FamilyId } from '../data/sections';
import { TYPICAL_TANKER } from '../data/typical';
import type { Profile } from '../model/geom';
import { useTermLinker } from './Glossary';
import { GLOSSARY } from '../data/glossary';
import { connectionsOf } from '../data/connections';
import type { ReactNode } from 'react';
import type { CrackSpot } from '../lessons/cracks';
import { GROUPS } from '../data/groups';

/** Which Sections page shows each stiffener shape used in the models. */
const FAMILY_OF: Record<Profile, FamilyId> = { bulb: 'bulb', L: 'unequal', T: 'tbar', flat: 'flat' };
const SHAPE_WORD: Partial<Record<FamilyId, string>> = { bulb: 'bulb flats', unequal: 'angles', tbar: 'T-bars', flat: 'flat bars' };

const explainPart = (ship: ShipDef, partId: string) => {
  const tag = tagOfPart(ship, partId);
  return tag ? (STRUCTURE_EXPLAIN[tag] ?? null) : null;
};
import { GROUP_BY_ID } from '../data/groups';
import type { ShipDef } from '../data/ships';
import type { Part, PartGroup } from '../data/types';

/** Where a part of each group sits in the whole ship (plain English, draft). */
const GROUP_WHERE: Record<PartGroup, string> = {
  shell: 'The same outer plating carries on fore and aft along the whole hull.',
  deck: 'The main deck runs the full length of the ship.',
  hatch: 'There is a hatch like this over every cargo hold.',
  innerHull: 'The inner skin runs the length of the cargo area, between the cargo and the tanks around it.',
  longBhd: 'It runs fore and aft through the whole cargo area.',
  longitudinals: 'Longitudinals are continuous: they run fore and aft through every web frame of the cargo area.',
  girders: 'Girders run fore and aft along the whole cargo area.',
  webFrames: 'Web frames repeat every few metres along every tank or hold.',
  transBhd: 'There is one at each end of every tank or hold.',
};

/** Learn tab: what a part is and what it does. */
export function SidePanel({
  part,
  ship,
  profiles,
  onPickPart,
  onOpenSection,
  cracks,
  onOpenCracks,
  survey,
}: {
  part: Part | null;
  ship: ShipDef;
  /** Stiffener shapes used for each part of this ship's model. */
  profiles: Record<string, Profile[]>;
  onPickPart: (id: string) => void;
  onOpenSection: (id: FamilyId) => void;
  /** Where cracks usually start on this ship (from the lesson). */
  cracks: CrackSpot[];
  /** Open the cracks lesson at this spot (its number in `cracks`). */
  onOpenCracks: (spot: number) => void;
  /** Private site: what the rules say about this part at a survey. */
  survey?: ReactNode;
}) {
  // Underline glossary words, but not the part's own name (no "keel" link on the keel plate).
  const own = part ? GLOSSARY.filter((t) => t.match.some((m) => part.name.toLowerCase().includes(m))).map((t) => t.id) : [];
  const link = useTermLinker(own);
  if (!part) {
    return (
      <div className="panel-empty reading">
        <h2>{ship.name}</h2>
        <ul className="plain">
          {ship.about.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="muted">{BLOCK_WHERE[ship.id]} Set Whole ship to See-through, under the model, to see where the block sits.</p>
        <h3>Tap a part</h3>
        <p>Drag to rotate, pinch or scroll to zoom. Tap any plate or stiffener to learn what it is and what it does. Tap the cube at the top right to look from forward, aft, port, starboard, top or bottom.</p>
        <p className="muted">
          Tip: use <strong>Explode</strong> and <strong>Cut</strong> under the model to see inside.
        </p>
        <h3 id="all-parts">All parts</h3>
        <div className="parts-index">
          {GROUPS.filter((g) => ship.parts.some((p) => p.group === g.id)).map((g) => (
            <section key={g.id}>
              <h4>
                <span className="sw" style={{ background: g.color }} />
                {g.name}
              </h4>
              <ul>
                {ship.parts
                  .filter((p) => p.group === g.id)
                  .map((p) => (
                    <li key={p.id}>
                      <button className="linklike u" onClick={() => onPickPart(p.id)}>
                        {p.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="reading">
      <p className="part-group">
        <span className="sw" style={{ background: GROUP_BY_ID[part.group].color }} />
        {GROUP_BY_ID[part.group].name}
      </p>
      <h2>{part.name}</h2>
      {part.status === 'draft' && <span className="badge">Draft, not yet checked by an expert</span>}
      <h3>What it is</h3>
      <p>{link(part.whatItIs)}</p>
      <PhotoStrip key={part.id} photos={photosFor(tagOfPart(ship, part.id))} refs={refsFor(tagOfPart(ship, part.id))} />
      <h3>What it does</h3>
      <p>{link(part.whatItDoes)}</p>
      <SizeAndShape part={part} ship={ship} profiles={profiles} onOpenSection={onOpenSection} />
      <Connected part={part} ship={ship} onPick={onPickPart} />
      <Cracks spots={cracks.map((c, i) => ({ c, i })).filter(({ c }) => c.ids.includes(part.id))} onOpen={onOpenCracks} link={link} />
      {survey}
      <ExplainBlock ex={explainPart(ship, part.id)} link={link} />
      <h3>Where it is in the ship</h3>
      <p>
        {BLOCK_WHERE[ship.id]} {GROUP_WHERE[part.group]}
      </p>
      {part.analogy && (
        <>
          <h3>Think of it like</h3>
          <p>{part.analogy}</p>
        </>
      )}
    </div>
  );
}

/** Typical size (tanker) and a link to the Sections page for the stiffener shape. */
function SizeAndShape({
  part,
  ship,
  profiles,
  onOpenSection,
}: {
  part: Part;
  ship: ShipDef;
  profiles: Record<string, Profile[]>;
  onOpenSection: (id: FamilyId) => void;
}) {
  const typical = ship.id === 'tanker' ? TYPICAL_TANKER[part.id] : undefined;
  const fams = [...new Set((profiles[part.id] ?? []).map((p) => FAMILY_OF[p]))];
  if (!typical && !fams.length) return null;
  return (
    <>
      <h3>Size and shape</h3>
      {typical && (
        <p>
          {typical} <span className="muted small">Rough guide for a mid-size tanker; real ships vary.</span>
        </p>
      )}
      {fams.length > 0 && (
        <p className="shape-links">
          Made from{' '}
          {fams.map((f, i) => (
            <span key={f}>
              {i > 0 && (i === fams.length - 1 ? ' and ' : ', ')}
              <button className="linklike u" onClick={() => onOpenSection(f)}>
                {SHAPE_WORD[f] ?? FAMILY_BY_ID[f].name}
              </button>
            </span>
          ))}
          . Tap to see the standard sizes.
        </p>
      )}
    </>
  );
}

/** Parts this one rests on and holds up, so you can walk the structure. */
function Connected({ part, ship, onPick }: { part: Part; ship: ShipDef; onPick: (id: string) => void }) {
  const has = (id: string) => ship.parts.some((p) => p.id === id);
  const { restsOn, holdsUp } = connectionsOf(part.id, has);
  if (!restsOn.length && !holdsUp.length) return null;
  const nameOf = (id: string) => ship.parts.find((p) => p.id === id)!.name;
  const row = (label: string, ids: string[]) =>
    ids.length > 0 && (
      <>
        <dt>{label}</dt>
        <dd>
          {ids.map((id) => (
            <button key={id} className="pchip" onClick={() => onPick(id)}>
              {nameOf(id)}
            </button>
          ))}
        </dd>
      </>
    );
  return (
    <>
      <h3>Connected parts</h3>
      <dl className="connected">
        {row('Holds up', holdsUp)}
        {row('Rests on', restsOn)}
      </dl>
    </>
  );
}

/** Where this part usually cracks, from the "Where cracks start" lesson. */
function Cracks({ spots, onOpen, link }: { spots: { c: CrackSpot; i: number }[]; onOpen: (spot: number) => void; link: (t: string) => ReactNode }) {
  if (!spots.length) return null;
  return (
    <>
      <h3>Where it cracks</h3>
      {spots.map(({ c, i }) => (
        <p key={c.title} className="part-crack">
          <strong>{c.title}.</strong> {link(c.look)}{' '}
          <button className="linklike u" onClick={() => onOpen(i)}>
            Why it cracks there
          </button>
        </p>
      ))}
    </>
  );
}
