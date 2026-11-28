import type { ShipDef } from '../data/ships';
import type { ShipTypeId } from '../data/types';
import { CHAPTERS, type ChapterId } from '../lessons/chapters';

/** Learn landing page: what you will learn, pick a ship, the five lessons, things to look up. */
export function StartPanel({
  ships,
  ship,
  seen,
  onPickShip,
  onOpenChapter,
  onOpenSections,
  onOpenTerms,
  nextStep,
}: {
  ships: ShipDef[];
  ship: ShipDef;
  seen: ChapterId[];
  onPickShip: (id: ShipTypeId) => void;
  onOpenChapter: (i: number) => void;
  onOpenSections: () => void;
  onOpenTerms: () => void;
  nextStep?: { name: string; go: () => void };
}) {
  const firstNew = CHAPTERS.findIndex((c) => !seen.includes(c.id));
  const resume = seen.length === 0 ? 0 : firstNew === -1 ? 0 : firstNew;
  const label = seen.length === 0 ? 'Start lesson 1' : firstNew === -1 ? 'Go through again' : `Continue: lesson ${resume + 1}`;
  return (
    <div className="reading start-page">
      <h2>How a ship’s hull is built</h2>
      <p>
        Five short lessons on the 3D model, from the whole ship down to single plates and stiffeners: what each part is,
        what it does, how load passes from part to part, and where trouble starts.
      </p>

      <h3>Ship to learn on</h3>
      <div className="start-ships" role="group" aria-label="Ship to learn on">
        {ships.map((s) => (
          <button key={s.id} className={`pill${s.id === ship.id ? ' on' : ''}`} aria-pressed={s.id === ship.id} onClick={() => onPickShip(s.id)}>
            {s.short}
          </button>
        ))}
      </div>
      <p className="muted small">The lessons follow the ship you pick. The oil tanker is a good first choice. You can change it any time at the top.</p>

      <h3>The lessons</h3>
      <ol className="start-list">
        {CHAPTERS.map((c, i) => {
          const done = seen.includes(c.id);
          return (
            <li key={c.id}>
              <button className="start-item" onClick={() => onOpenChapter(i)}>
                <span className={`load-num${done ? ' seen' : ''}`} aria-hidden="true">
                  {done ? '✓' : i + 1}
                </span>
                <span>
                  <strong>{c.title}</strong>
                  <span className="muted small"> {c.blurb}</span>
                  {done && <span className="sr-only"> (opened before)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <button className="btn primary start-go" onClick={() => onOpenChapter(resume)}>
        {label}
      </button>

      <h3>Look up any time</h3>
      <ul className="start-look">
        <li>
          <button className="linklike u" onClick={onOpenSections}>
            Sections
          </button>
          <span className="muted small"> The steel shapes stiffeners are made from, with their standard sizes.</span>
        </li>
        <li>
          <button className="linklike u" onClick={onOpenTerms}>
            All terms
          </button>
          <span className="muted small"> Every underlined word in the lessons, in plain English.</span>
        </li>
      </ul>
      {nextStep && (
        <p className="muted small">
          After the lessons:{' '}
          <button className="linklike u" onClick={nextStep.go}>
            {nextStep.name}
          </button>
        </p>
      )}
    </div>
  );
}
