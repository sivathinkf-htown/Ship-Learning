import { COMP_TYPE, COMP_TYPES, seriesOf, type Compartment } from '../data/compartments';
import { compExplain } from '../data/explain';
import type { ShipDef } from '../data/ships';
import { ExplainBlock } from './ExplainBlock';
import { useTermLinker } from './Glossary';

interface Props {
  ship: ShipDef;
  comps: Compartment[];
  comp: Compartment | null;
  blockComp: string;
  onPick: (id: string | null) => void;
  onSeeStructure: () => void;
}

export function CompartmentPanel({ ship, comps, comp, blockComp, onPick, onSeeStructure }: Props) {
  const link = useTermLinker();
  const types = COMP_TYPES.filter((t) => comps.some((c) => c.type === t.id));
  if (!comp) {
    return (
      <div className="panel-empty reading">
        <h2>The whole ship</h2>
        <p>
          {link(
            `The ${ship.name.toLowerCase().replace(/ \(.*\)/, '')}, split into its main spaces: where the cargo goes, the ballast tanks, the engine room and the rest. Simplified, not to scale.`,
          )}
        </p>
        <h3>Tap a compartment</h3>
        <p>
          Tap a space on the model or in the list below to see what it is and what it does. Drag to rotate, pinch or scroll to
          zoom, and use <strong>Pan</strong> to slide the view.
        </p>
        {types.map((t) => (
          <div key={t.id} className="comp-group">
            <h4>
              <span className="sw" style={{ background: t.color }} /> {t.name}
            </h4>
            <div className="comp-list">
              {comps
                .filter((c) => c.type === t.id && (!c.series || c.series.n === 1))
                .map((c) => (
                  <button key={c.id} onClick={() => onPick(c.id)}>
                    {c.series ? `${c.series.name} (${c.series.count})` : c.name}
                  </button>
                ))}
            </div>
          </div>
        ))}
        <p className="muted small">Draft: written from general ship knowledge, not yet checked by a surveyor.</p>
      </div>
    );
  }
  const t = COMP_TYPE[comp.type];
  return (
    <div className="reading">
      <button className="back" onClick={() => onPick(null)}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        All compartments
      </button>
      <p className="part-group">
        <span className="sw" style={{ background: t.color }} />
        {t.name}
      </p>
      <h2>{comp.series ? comp.series.name : comp.name}</h2>
      {comp.status === 'draft' && <span className="badge">Draft, not yet checked by an expert</span>}
      {comp.series && (
        <div className="series" role="group" aria-label={comp.series.name}>
          <p className="muted small">
            {comp.series.count} of them, all built and used the same way. Tap a number to pick one.
          </p>
          <div className="chapters-row">
            {seriesOf(comps, comp).map((c) => (
              <button
                key={c.id}
                className={`chap${c.id === comp.id ? ' on' : ''}`}
                aria-pressed={c.id === comp.id}
                aria-label={c.name}
                onClick={() => onPick(c.id)}
              >
                {c.series!.n}
              </button>
            ))}
          </div>
        </div>
      )}
      <h3>What it is</h3>
      <p>{link(comp.what)}</p>
      <h3>What it does</h3>
      <p>{link(comp.does)}</p>
      <ExplainBlock ex={compExplain(ship.id, comp.id)} link={link} />
      {comp.around && (
        <>
          <h3>{comp.series ? `Around ${comp.name.toLowerCase()}` : 'Around it'}</h3>
          <p>
            {comp.around}
            {comp.series && comp.id === blockComp ? ' The mid-ship block is a slice from this one.' : ''}
          </p>
        </>
      )}
      {comp.structure && (
        <div className="see-structure">
          <button className="primary" onClick={onSeeStructure}>
            See the structure here
          </button>
          {comp.id !== blockComp && (
            <p className="muted small">
              The structure view shows a slice of {comps.find((c) => c.id === blockComp)?.name.toLowerCase()}.{' '}
              {comp.series ? 'They are all built the same way.' : 'This space is built the same way along the cargo area.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
