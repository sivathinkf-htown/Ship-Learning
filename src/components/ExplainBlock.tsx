import type { ReactNode } from 'react';
import type { Explain } from '../data/explain';

/** "Why it's there" and "If it fails", plus other names people use. */
export function ExplainBlock({ ex, link = (s) => s }: { ex: Explain | null; link?: (s: string) => ReactNode }) {
  if (!ex) return null;
  return (
    <>
      <h3>Why it’s there</h3>
      <p>{link(ex.why)}</p>
      <div className="fails">
        <h3>If it fails</h3>
        <p>{link(ex.ifFails)}</p>
      </div>
      {ex.aka && ex.aka.length > 0 && (
        <p className="muted small">
          <strong>Also called:</strong> {ex.aka.join(', ')}
        </p>
      )}
    </>
  );
}
