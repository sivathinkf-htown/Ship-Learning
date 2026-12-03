import { downloadWorkbook } from '../tableExport';
import { sectionsWorkbook } from '../../data/sectionsExport';
import type { ReactNode } from 'react';
// Learn → Section library: a catalogue of stiffener sections used on ships (like a supplier
// catalogue), each family with a size table, a drawing to scale and its properties.

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FAMILIES,
  FAMILY_BY_ID,
  fieldOf,
  findSizes,
  show,
  showCalc,
  teeProps,
  unitOf,
  type Family,
  type FamilyId,
  type SectionRow,
  type Units,
} from '../../data/sections';
import { BRACKETS, BRACKET_SOURCES } from '../../data/brackets';
import type { Part } from '../../data/types';
import type { Profile } from '../../model/geom';
import { SectionDrawing, shapeOf } from './SectionDrawing';
import { BracketDrawing } from './BracketDrawing';
import { IconSearch } from '../icons';

type Page = { view: 'home' } | { view: 'family'; id: FamilyId; rowId?: string } | { view: 'brackets' };

/** Size shown first on each family page (and on the catalogue card). */
const TYPICAL: Partial<Record<FamilyId, string>> = {
  bulb: '200×10',
  unequal: '200×100×10',
  equal: '100×100×10',
  channel: '300×100×46',
};
const PREFIX: Record<FamilyId, string> = { bulb: 'HP', unequal: 'L', equal: 'L', channel: 'PFC', flat: 'FB', tbar: 'T' };

function loadUnits(): Units {
  try {
    return localStorage.getItem('units') === 'imperial' ? 'imperial' : 'metric';
  } catch {
    return 'metric';
  }
}

/** Depths: whole mm in metric, 3 figures in inches. */
const fmtDepth = (mm: number, u: Units) => (u === 'metric' ? String(mm) : showCalc(mm, 'mm', u));

const isPhone = () => window.matchMedia('(max-width: 760px)').matches;

export interface LibraryProps {
  /** Open this family's page (key changes each time, so the same family can be opened again). */
  open?: { id: FamilyId | null; key: number } | null;
  shipName: string;
  parts: Part[];
  /** Stiffener shape(s) used for each part of the current ship's model. */
  profiles: Record<string, Profile[]>;
  onSeeOnShip: (partId: string, from: { id: FamilyId; name: string }) => void;
  /** "Back to …" link, when you came here from somewhere else. */
  backChip?: ReactNode;
  /** Back / next bar along the Learn path. */
  footer?: ReactNode;
  /** Tells the app which shape's page is open (null: the library's front page), for the web address. */
  onPage?: (id: FamilyId | null) => void;
}

export function SectionLibrary(props: LibraryProps) {
  const [page, setPage] = useState<Page>(() => (props.open?.id ? { view: 'family', id: props.open.id } : { view: 'home' }));
  // Opened from a part (family page), or the Sections tab tapped again (home).
  useEffect(() => {
    const id = props.open?.id;
    setPage(id ? { view: 'family', id } : { view: 'home' });
  }, [props.open]);
  const [units, setUnitsState] = useState<Units>(loadUnits);
  const setUnits = (u: Units) => {
    setUnitsState(u);
    try {
      localStorage.setItem('units', u);
    } catch {
      /* private mode: just don't remember */
    }
  };
  const top = useRef<HTMLDivElement>(null);
  const pageId = page.view === 'family' ? page.id : null;
  const { onPage } = props;
  useEffect(() => {
    // New page: start at the top (the page itself scrolls on phones).
    top.current?.scrollTo({ top: 0 });
    if (isPhone()) window.scrollTo({ top: 0 });
    onPage?.(pageId);
  }, [page.view, pageId, onPage]);

  const unitSwitch = (
    <div className="lib-tools">
      <div className="switch" role="group" aria-label="Units">
        <button className={units === 'metric' ? 'on' : ''} aria-pressed={units === 'metric'} onClick={() => setUnits('metric')}>
          Metric
        </button>
        <button className={units === 'imperial' ? 'on' : ''} aria-pressed={units === 'imperial'} onClick={() => setUnits('imperial')}>
          Imperial
        </button>
      </div>
      <button
        className="lib-download"
        onClick={async () => {
          const { sectionPictures, PICTURE_SIZE } = await import('./sectionImages');
          const pics = await sectionPictures(units).catch(() => ({}));
          downloadWorkbook(sectionsWorkbook(units, pics, PICTURE_SIZE), `steel-sections-${units}`);
        }}
        title="Every shape and size in this library, one sheet per shape"
      >
        Download all sections (Excel)
      </button>
    </div>
  );
  const back = (
    <button className="lib-back" onClick={() => setPage({ view: 'home' })}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      All sections
    </button>
  );

  let body;
  if (page.view === 'home') body = <Home units={units} unitSwitch={unitSwitch} onOpen={setPage} />;
  else if (page.view === 'brackets') body = <Brackets back={back} />;
  else {
    const fam = FAMILY_BY_ID[page.id];
    body =
      fam.kind === 'catalogue' ? (
        <FamilyPage key={fam.id} fam={fam} units={units} rowId={page.rowId} back={back} unitSwitch={unitSwitch} {...props} />
      ) : (
        <CalcPage key={fam.id} fam={fam} units={units} back={back} unitSwitch={unitSwitch} {...props} />
      );
  }
  return (
    <div className="lib" ref={top}>
      <div className="lib-inner">
        {props.backChip}
        {body}
        {props.footer}
      </div>
    </div>
  );
}

// ---------- Catalogue (home) ----------

/** "59 sizes" and "120 to 430 mm deep" for a catalogue family. */
function rangeText(f: Family, units: Units) {
  if (!f.depthKey || !f.rows.length) return null;
  const vals = f.rows.map((r) => r.v[f.depthKey!]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const fmt = (mm: number) => fmtDepth(mm, units);
  return { count: `${f.rows.length} sizes`, range: `${fmt(lo)} to ${fmt(hi)} ${unitOf('mm', units)} deep` };
}

/** Representative size for a family's thumbnail. */
function thumbShape(f: Family, units: Units) {
  if (f.id === 'flat') return shapeOf('tbar', { hw: 200, tw: 14, bf: 0, tf: 0, e: 100 }, units);
  if (f.id === 'tbar') return shapeOf('tbar', { hw: 300, tw: 12, bf: 120, tf: 16, e: 0 }, units);
  const row = f.rows.find((r) => r.name === TYPICAL[f.id]) ?? f.rows[0];
  return shapeOf(f.id, row.v, units);
}

function Home({ units, unitSwitch, onOpen }: { units: Units; unitSwitch: React.ReactNode; onOpen: (p: Page) => void }) {
  const [q, setQ] = useState('');
  const hits = useMemo(() => findSizes(q), [q]);
  const row = (f: Family) => {
    const r = rangeText(f, units);
    return (
      <li key={f.id}>
        <button className="lib-row" onClick={() => onOpen({ view: 'family', id: f.id })}>
          <SectionDrawing shape={thumbShape(f, units)} units={units} compact calculated={f.kind === 'calculated'} label={`${f.name} shape`} />
          <span className="lib-row-name">
            <strong>{f.name}</strong>
            <span>{f.short}</span>
          </span>
          {r ? (
            <>
              <span className="lib-row-meta">{r.count}</span>
              <span className="lib-row-meta">{r.range}</span>
            </>
          ) : (
            <span className="lib-row-meta wide">Type a size and see its strength</span>
          )}
        </button>
      </li>
    );
  };
  return (
    <>
      <div className="lib-top">
        <div>
          <h2>Sections</h2>
          <p>The steel shapes used to stiffen hull plating, with their standard sizes. Pick one to see every size drawn to scale.</p>
        </div>
        {unitSwitch}
      </div>
      <div className="lib-find">
        <label className="search-field">
          <IconSearch />
          <input
            type="search"
            inputMode="decimal"
            placeholder="Find a size, like 200×10"
            aria-label="Find a size"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
        </label>
        {q.trim() && (
          <div className="lib-hits" role="list">
            {hits.length === 0 ? (
              <p className="muted">No sizes start with “{q.trim()}”. Sizes are in mm: height × thickness, or leg × leg × thickness.</p>
            ) : (
              hits.map((h) => (
                <button
                  key={h.family.id + h.row.id}
                  role="listitem"
                  className="lib-hit"
                  onClick={() => onOpen({ view: 'family', id: h.family.id, rowId: h.row.id })}
                >
                  <strong>
                    {PREFIX[h.family.id]} {h.row.name}
                  </strong>
                  <span className="muted">
                    {h.family.name}, {show(h.row, fieldOf(h.family, 'G'), units)} {unitOf('kgm', units)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <h3 className="lib-group">Rolled at the mill, in standard sizes</h3>
      <ul className="lib-list">{FAMILIES.filter((f) => f.kind === 'catalogue').map(row)}</ul>

      <h3 className="lib-group">Cut and welded from plate, any size</h3>
      <ul className="lib-list">
        {FAMILIES.filter((f) => f.kind === 'calculated').map(row)}
        <li>
          <button className="lib-row" onClick={() => onOpen({ view: 'brackets' })}>
            <BracketDrawing id="end" compact />
            <span className="lib-row-name">
              <strong>Brackets</strong>
              <span>Join two members and stop them twisting</span>
            </span>
            <span className="lib-row-meta wide">6 types, draft</span>
          </button>
        </li>
      </ul>
      <p className="muted lib-foot">Each table names the steel standard its sizes come from.</p>
    </>
  );
}

// ---------- Family page (catalogue sizes) ----------

function SeeOnShip({ fam, shipName, parts, profiles, onSeeOnShip }: { fam: Family } & LibraryProps) {
  const used = fam.profile ? parts.filter((p) => profiles[p.id]?.includes(fam.profile!)) : [];
  return (
    <div className="lib-sec">
      <h3>See it on the ship</h3>
      {used.length ? (
        <>
          <p className="muted">Parts of the {shipName} model drawn with this shape. Tap one to see it in the mid-ship block.</p>
          <div className="lib-chips">
            {used.map((p) => (
              <button key={p.id} className="pchip" onClick={() => onSeeOnShip(p.id, { id: fam.id, name: fam.name })}>
                {p.name}
              </button>
            ))}
          </div>
          <p className="muted small">The model shows the shape only, not the real size used on any ship.</p>
        </>
      ) : (
        <p className="muted">
          {fam.profile
            ? `The ${shipName} model doesn't use this shape. Try another ship type at the top.`
            : 'Not drawn in our simplified ship models.'}
        </p>
      )}
    </div>
  );
}

function Explain({ fam }: { fam: Family }) {
  return (
    <div className="lib-sec">
      <p>{fam.whatItIs}</p>
      <h3>Used for</h3>
      <p>{fam.usedFor}</p>
      <h3>Why this shape</h3>
      <p>{fam.why}</p>
      <h3>Watch for</h3>
      <p>{fam.watch}</p>
      <span className="badge">Draft text: to be checked by a naval architect</span>
    </div>
  );
}

function FamilyPage({
  fam,
  units,
  rowId,
  back,
  unitSwitch,
  ...ship
}: { fam: Family; units: Units; rowId?: string; back: React.ReactNode; unitSwitch: React.ReactNode } & LibraryProps) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [selId, setSelId] = useState(rowId ?? TYPICAL[fam.id] ?? fam.rows[0].id);
  // Phones: start with only the picked size's depth, so the table stays short.
  const [depth, setDepth] = useState<number | null>(() =>
    isPhone() ? (fam.rows.find((r) => r.id === selId) ?? fam.rows[0]).v[fam.depthKey!] : null,
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const sel = fam.rows.find((r) => r.id === selId) ?? fam.rows[0];

  const depths = useMemo(() => [...new Set(fam.rows.map((r) => r.v[fam.depthKey!]))].sort((a, b) => a - b), [fam]);
  const rows = useMemo(() => {
    let out = depth === null ? fam.rows : fam.rows.filter((r) => r.v[fam.depthKey!] === depth);
    if (sort) out = [...out].sort((a, b) => (a.v[sort.key] - b.v[sort.key]) * sort.dir);
    return out;
  }, [fam, depth, sort]);

  // Opening from search: keep the picked row visible in the table.
  useEffect(() => {
    if (!rowId) return;
    document.querySelector(`[data-row="${CSS.escape(rowId)}"]`)?.scrollIntoView({ block: 'center' });
    if (isPhone()) window.scrollTo({ top: 0 });
  }, [rowId]);

  const pick = (r: SectionRow) => {
    setSelId(r.id);
    if (isPhone()) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const sortBy = (key: string) =>
    setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }));

  const centroid = fam.id === 'bulb' ? 'e' : fam.id === 'unequal' ? 'Cx' : fam.id === 'equal' ? 'C' : 'Cy';
  const cf = fieldOf(fam, centroid);
  const src = fam.source!;

  return (
    <>
      <div className="lib-bar">
        {back}
        {unitSwitch}
      </div>
      <h2>{fam.name}s</h2>
      <p className="muted">Also called: {fam.aka}</p>
      <div className="lib-fam">
        <div className="lib-card-big" ref={cardRef}>
          <div className="lib-card-head">
            <strong>
              {PREFIX[fam.id]} {sel.name}
            </strong>
            <span className="muted">{units === 'metric' ? 'mm' : 'inches'}</span>
          </div>
          <SectionDrawing
            shape={shapeOf(fam.id, sel.v, units)}
            units={units}
            label={`${fam.name} ${sel.name} cross-section, drawn to scale`}
            centroidLabel={`centroid ${show(sel, cf, units)}`}
          />
          <dl className="lib-props">
            {fam.fields.map((f) => (
              <div key={f.key} title={f.help}>
                <dt>{f.label}</dt>
                <dd>
                  {show(sel, f, units)} <span>{unitOf(f.qty, units)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <details className="lib-help">
            <summary>What do these numbers mean?</summary>
            <ul>
              {fam.fields
                .filter((f) => f.help)
                .map((f) => (
                  <li key={f.key}>
                    <strong>{f.label}:</strong> {f.help}
                  </li>
                ))}
            </ul>
            {fam.axes && <p>{fam.axes}</p>}
            <p>All values are for the bar alone. On a ship, a strip of the plate it is welded to works with it, which makes it much stronger.</p>
          </details>
          <div className="source">
            <span className="source-label">Source:</span> {src.publisher}, <a href={src.url} target="_blank" rel="noreferrer">{src.title}</a>.{' '}
            {src.standard}. {src.note}
            {units === 'imperial' && ' Imperial values are converted from the metric table.'}
          </div>
        </div>

        <div className="lib-tablebox">
          <div className="lib-chips" role="group" aria-label={`Filter by ${fieldOf(fam, fam.depthKey!).label}`}>
            <span className="muted">{fieldOf(fam, fam.depthKey!).label}:</span>
            <button className={`pill${depth === null ? ' on' : ''}`} onClick={() => setDepth(null)}>
              All
            </button>
            {depths.map((d) => (
              <button key={d} className={`pill${depth === d ? ' on' : ''}`} onClick={() => setDepth(depth === d ? null : d)}>
                {fmtDepth(d, units)}
              </button>
            ))}
          </div>
          <p className="muted small">Tap a row to draw it. Tap a column heading to sort.</p>
          <div className="lib-scroll">
            <table className="lib-table">
              <thead>
                <tr>
                  <th className="stick">Size</th>
                  {fam.table.map((k) => {
                    const f = fieldOf(fam, k);
                    const on = sort?.key === k;
                    return (
                      <th key={k} aria-sort={on ? (sort!.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                        <button onClick={() => sortBy(k)} title={f.label}>
                          {f.short}
                          <small>{unitOf(f.qty, units)}</small>
                          {on ? (sort!.dir === 1 ? ' ▲' : ' ▼') : ''}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} data-row={r.id} className={r.id === sel.id ? 'on' : ''} onClick={() => pick(r)}>
                    <th className="stick">
                      <button aria-pressed={r.id === sel.id} onClick={(e) => (e.stopPropagation(), pick(r))}>
                        {PREFIX[fam.id]} {r.name}
                      </button>
                    </th>
                    {fam.table.map((k) => (
                      <td key={k}>{show(r, fieldOf(fam, k), units)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Explain fam={fam} />
          <SeeOnShip fam={fam} {...ship} />
        </div>
      </div>
    </>
  );
}

// ---------- Flat bar / T-bar calculator ----------

type Dims = { hw: number; tw: number; bf: number; tf: number };
const EXAMPLES: Record<'flat' | 'tbar', { label: string; d: Dims }[]> = {
  flat: [
    { label: '150×12', d: { hw: 150, tw: 12, bf: 0, tf: 0 } },
    { label: '200×14', d: { hw: 200, tw: 14, bf: 0, tf: 0 } },
    { label: '250×16', d: { hw: 250, tw: 16, bf: 0, tf: 0 } },
  ],
  tbar: [
    { label: '300×12 + 100×15', d: { hw: 300, tw: 12, bf: 100, tf: 15 } },
    { label: '450×12 + 150×18', d: { hw: 450, tw: 12, bf: 150, tf: 18 } },
    { label: '600×13 + 200×20', d: { hw: 600, tw: 13, bf: 200, tf: 20 } },
  ],
};
const toText = (mm: number, u: Units) => (u === 'metric' ? String(+mm.toFixed(1)) : String(+(mm / 25.4).toFixed(3)));

function CalcPage({
  fam,
  units,
  back,
  unitSwitch,
  ...ship
}: { fam: Family; units: Units; back: React.ReactNode; unitSwitch: React.ReactNode } & LibraryProps) {
  const kind = fam.id as 'flat' | 'tbar';
  const [mm, setMm] = useState<Dims>(EXAMPLES[kind][kind === 'flat' ? 1 : 0].d);
  const keys = kind === 'flat' ? (['hw', 'tw'] as const) : (['hw', 'tw', 'bf', 'tf'] as const);
  const fillText = (x: Dims) => Object.fromEntries(keys.map((k) => [k, toText(x[k], units)]));
  const [txt, setTxt] = useState<Record<string, string>>(() => fillText(mm));
  const mmRef = useRef(mm);
  mmRef.current = mm;
  // Units changed: show the same sizes in the new units.
  useEffect(() => setTxt(fillText(mmRef.current)), [units]); // eslint-disable-line react-hooks/exhaustive-deps
  const onType = (k: keyof Dims, s: string) => {
    setTxt((t) => ({ ...t, [k]: s }));
    const x = Number(s);
    if (s.trim() !== '' && Number.isFinite(x) && x >= 0) setMm((m) => ({ ...m, [k]: units === 'metric' ? x : x * 25.4 }));
  };
  const pickExample = (x: Dims) => {
    setMm(x);
    setTxt(fillText(x));
  };

  const d = kind === 'flat' ? { ...mm, bf: 0, tf: 0 } : mm;
  const p = teeProps(d.hw, d.tw, d.bf, d.tf);
  const label = { hw: 'Web height hw', tw: 'Web thickness tw', bf: 'Flange width bf', tf: 'Flange thickness tf' } as const;
  const u = unitOf('mm', units);
  const ratio = d.tw > 0 ? d.hw / d.tw : NaN;

  type Row = [string, number, Parameters<typeof showCalc>[1]];
  const out: Row[] = [
    ['Mass per length', p.G, 'kgm'],
    ['Cross-section area', p.A, 'cm2'],
    ['Centroid above plate edge', p.e, 'mm'],
    ['Second moment of area I', p.I, 'cm4'],
    [kind === 'flat' ? 'Section modulus' : 'Section modulus at flange', p.Ztop, 'cm3'],
    ...(kind === 'tbar' ? [['Section modulus at plate edge', p.Zplate, 'cm3'] as Row] : []),
  ];

  return (
    <>
      <div className="lib-bar">
        {back}
        {unitSwitch}
      </div>
      <h2>{fam.name} calculator</h2>
      <p className="muted">Also called: {fam.aka}</p>
      <div className="lib-fam">
        <div className="lib-card-big">
          <div className="lib-card-head">
            <strong>
              {PREFIX[fam.id]} {kind === 'flat' ? `${toText(d.hw, units)}×${toText(d.tw, units)}` : `${toText(d.hw, units)}×${toText(d.tw, units)} + ${toText(d.bf, units)}×${toText(d.tf, units)}`}
            </strong>
            <span className="muted">{units === 'metric' ? 'mm' : 'inches'}</span>
          </div>
          <SectionDrawing
            shape={shapeOf('tbar', { ...d, e: p.e }, units)}
            units={units}
            calculated
            label={`${fam.name} cross-section, drawn to scale`}
            centroidLabel={`centroid ${showCalc(p.e, 'mm', units)}`}
          />
          <dl className="lib-props">
            {out.map(([l, x, q]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>
                  {showCalc(x, q, units)} <span>{unitOf(q, units)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="source">
            <span className="source-label">Worked out by the app</span> from the sizes you type (steel 7.85 t/m³, square corners, no weld
            fillets). For the bar alone, without the plate it is welded to.
          </div>
        </div>
        <div className="lib-tablebox">
          <div className="lib-inputs">
            {keys.map((k) => (
              <label key={k}>
                <span>
                  {label[k]} ({u})
                </span>
                <input type="number" inputMode="decimal" min={0} step="any" value={txt[k] ?? ''} onChange={(e) => onType(k, e.target.value)} />
              </label>
            ))}
          </div>
          <p className="muted small">Examples (common sizes, not a standard):</p>
          <div className="lib-chips">
            {EXAMPLES[kind].map((x) => (
              <button key={x.label} className="pill" onClick={() => pickExample({ ...x.d })}>
                {x.label}
              </button>
            ))}
          </div>
          {kind === 'flat' && Number.isFinite(ratio) && (
            <p className="lib-note">
              Height ÷ thickness = <strong>{ratio.toFixed(1)}</strong>. The taller and thinner a flat bar is, the easier it buckles sideways, so
              class rules set a limit on this ratio.
            </p>
          )}
          <Explain fam={fam} />
          <SeeOnShip fam={fam} {...ship} />
        </div>
      </div>
    </>
  );
}

// ---------- Brackets ----------

function Brackets({ back }: { back: React.ReactNode }) {
  return (
    <>
      <div className="lib-bar">{back}</div>
      <h2>Brackets</h2>
      <p className="muted">
        Brackets join members and keep them from twisting. There are no catalogue sizes: the class design rules size each one from the members
        it joins. The <span className="crack-key">orange dot</span> marks where cracks usually start, so surveyors look there.
      </p>
      <div className="lib-brackets">
        {BRACKETS.map((b) => (
          <section key={b.id} className="lib-bk">
            <BracketDrawing id={b.id} />
            <h3>{b.name}</h3>
            <p>{b.does}</p>
            <p className="muted">
              <strong>Sized by:</strong> {b.sizedBy}
            </p>
            <p className="muted">
              <strong>Cracks:</strong> {b.cracks}
            </p>
          </section>
        ))}
      </div>
      <span className="badge">Draft text: to be checked by a naval architect</span>
      <div className="source">
        <span className="source-label">Sources:</span> {BRACKET_SOURCES.join('; ')}.
      </div>
    </>
  );
}
