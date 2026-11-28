import { createContext, Fragment, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { GLOSSARY, TERM_BY_ID } from '../data/glossary';

export const GlossaryContext = createContext<((id: string | null) => void) | null>(null);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PHRASE_TO_ID = new Map<string, string>();
for (const t of GLOSSARY) for (const m of t.match) PHRASE_TO_ID.set(m, t.id);
// Longest phrases first, so "hull girder" wins over "girder".
const PATTERN = new RegExp(
  `\\b(${[...PHRASE_TO_ID.keys()].sort((a, b) => b.length - a.length).map(escape).join('|')})(?:e?s)?\\b`,
  'gi',
);
const idOf = (hit: string) => {
  const low = hit.toLowerCase();
  return PHRASE_TO_ID.get(low) ?? PHRASE_TO_ID.get(low.replace(/e?s$/, '')) ?? null;
};

/**
 * Returns a function that underlines glossary words in a string. Each term is linked once per panel
 * (its first appearance), and a term can be left out (the part's own name, say).
 */
export function useTermLinker(skip: string[] = []) {
  const open = useContext(GlossaryContext);
  const used = new Set(skip);
  return (text: string): ReactNode => {
    if (!open || !text) return text;
    const out: ReactNode[] = [];
    let last = 0;
    for (const m of text.matchAll(PATTERN)) {
      const id = idOf(m[0]);
      if (!id || used.has(id)) continue;
      used.add(id);
      out.push(text.slice(last, m.index));
      out.push(
        <button key={m.index} className="term" onClick={() => open(id)} aria-label={`${m[0]}: what this word means`}>
          {m[0]}
        </button>,
      );
      last = m.index! + m[0].length;
    }
    if (!out.length) return text;
    out.push(text.slice(last));
    return out.map((x, i) => <Fragment key={i}>{x}</Fragment>);
  };
}

/** Glossary card: one term, or all terms (id null). */
export function GlossaryCard({
  termId,
  onOpen,
  onClose,
  showOnModel,
}: {
  termId: string | null;
  onOpen: (id: string | null) => void;
  onClose: () => void;
  /** First part of this term found on the current ship, or null. */
  showOnModel: (id: string) => (() => void) | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [termId, onClose]);
  const t = termId ? TERM_BY_ID[termId] : null;
  const show = t ? showOnModel(t.id) : null;
  const [all] = useState(() => [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term)));

  return (
    <>
      <div className="infocard-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="infocard glossary" role="dialog" aria-label={t ? `Glossary: ${t.term}` : 'Glossary'} tabIndex={-1} ref={ref}>
        <div className="infocard-head">
          <div>
            <div className="infocard-kicker">Glossary</div>
            <h3>{t ? t.term : 'All terms'}</h3>
          </div>
          <button className="infocard-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {t ? (
          <div className="infocard-body">
            <p>{t.def}</p>
            {t.aka && <p className="muted small">Also called: {t.aka}</p>}
            <div className="glossary-links">
              {show && (
                <button className="linklike u" onClick={show}>
                  Show on the model
                </button>
              )}
              <button className="linklike u" onClick={() => onOpen(null)}>
                All terms
              </button>
            </div>
          </div>
        ) : (
          <ul className="glossary-list">
            {all.map((x) => (
              <li key={x.id}>
                <button className="linklike" onClick={() => onOpen(x.id)}>
                  <strong>{x.term}</strong>
                  <span className="muted small">{(x.def.match(/^.*?\.(\s|$)/)?.[0] ?? x.def).trim()}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
