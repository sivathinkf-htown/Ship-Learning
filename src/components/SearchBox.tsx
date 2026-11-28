import { useId, useMemo, useState } from 'react';
import { search, type SearchHit } from '../data/search';
import type { ShipDef } from '../data/ships';
import type { ShipTypeId } from '../data/types';
import { IconSearch } from './icons';

interface Props {
  ships: ShipDef[];
  shipId: ShipTypeId;
  onPick: (hit: SearchHit) => void;
}

/** Search hull parts and compartments by name (or other common names). */
export function SearchBox({ ships, shipId, onPick }: Props) {
  const [q, setQ] = useState('');
  const listId = useId();
  const res = useMemo(() => search(ships, shipId, q), [ships, shipId, q]);
  const shipName = (id: ShipTypeId) => ships.find((s) => s.id === id)!.name;
  const all = [...res.here, ...res.elsewhere];
  const pick = (h: SearchHit) => {
    onPick(h);
    setQ('');
  };
  const row = (h: SearchHit, other: boolean) => (
    <li key={`${h.ship}:${h.kind}:${h.id}`}>
      <button className="search-hit" onClick={() => pick(h)}>
        <span className="search-name">{h.name}</span>
        <span className="search-detail">
          {h.detail}
          {other && ` (${shipName(h.ship)})`}
        </span>
      </button>
    </li>
  );
  return (
    <div className="search">
      <label className="search-field">
        <IconSearch />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && all[0]) pick(all[0]);
            if (e.key === 'Escape') setQ('');
          }}
          placeholder="Find a part or space, like keel or tank top"
          aria-label="Search hull parts and compartments"
          aria-controls={listId}
          autoComplete="off"
        />
      </label>
      {q.trim() && (
        <div className="search-results" id={listId} aria-live="polite">
          {all.length === 0 ? (
            <p className="search-none">
              No results found for “{q.trim()}”. Try a simpler word, like <em>deck</em>, <em>bulkhead</em> or <em>engine room</em>.
            </p>
          ) : (
            <>
              {res.here.length > 0 && (
                <>
                  <div className="search-head">On this ship</div>
                  <ul>{res.here.map((h) => row(h, false))}</ul>
                </>
              )}
              {res.elsewhere.length > 0 && (
                <>
                  <div className="search-head">On other ship types (switches ship)</div>
                  <ul>{res.elsewhere.map((h) => row(h, true))}</ul>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
