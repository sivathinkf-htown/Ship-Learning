import type { ShipDef } from '../data/ships';
import type { ShipTypeId } from '../data/types';
import { CHAPTERS } from '../lessons/chapters';

export interface Door {
  title: string;
  blurb: string;
  go: () => void;
  /** Only on the private site. */
  locked?: boolean;
}

/** Home page: what this is, the ways in (Explore, Learn, Look up…), the five lessons and the ship to use. */
export function HomePanel({
  ships,
  ship,
  doors,
  onPickShip,
  onOpenChapter,
}: {
  ships: ShipDef[];
  ship: ShipDef;
  doors: Door[];
  onPickShip: (id: ShipTypeId) => void;
  onOpenChapter: (i: number) => void;
}) {
  return (
    <div className="reading home-page">
      <h2>How a ship’s hull is built, one part at a time</h2>
      <p>Turn the 3D model, tap any part to see what it is, or follow five short lessons from the whole ship down to single stiffeners.</p>

      <div className={`doors n${doors.length}`}>
        {doors.map((d) => (
          <button key={d.title} className={`door${d.locked ? ' locked' : ''}`} onClick={d.go}>
            <strong>
              {d.title}
              {d.locked && (
                <svg width="13" height="13" viewBox="0 0 24 24" aria-label="private">
                  <rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2.4" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              )}
            </strong>
            <span>{d.blurb}</span>
          </button>
        ))}
      </div>

      <button className="home-first" onClick={() => onOpenChapter(0)}>
        <span>
          <span className="muted small">New here? Start with</span>
          <strong>Lesson 1: {CHAPTERS[0].title}</strong>
        </span>
        <span className="home-first-go">Start</span>
      </button>

      <h3>The lessons</h3>
      <ol className="start-list">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <button className="start-item" onClick={() => onOpenChapter(i)}>
              <span className="load-num" aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <strong>{c.title}</strong>
                <span className="muted small"> {c.blurb}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <h3>Ship</h3>
      <div className="start-ships" role="group" aria-label="Ship">
        {ships.map((s) => (
          <button key={s.id} className={`pill${s.id === ship.id ? ' on' : ''}`} aria-pressed={s.id === ship.id} onClick={() => onPickShip(s.id)}>
            {s.short}
          </button>
        ))}
      </div>
      <p className="muted small">Everything follows the ship you pick. The oil tanker is a good first choice.</p>
    </div>
  );
}
