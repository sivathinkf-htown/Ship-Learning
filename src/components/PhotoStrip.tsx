// "Real ships" photos for a part, with numbered footnotes giving each photo's source and licence.

import { useEffect, useRef, useState } from 'react';
import { photoPage, photoUrl, type Photo, type PhotoRef } from '../data/photos';

export function PhotoStrip({ photos, refs = [] }: { photos: Photo[]; refs?: PhotoRef[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [broken, setBroken] = useState<Set<string>>(new Set());
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  const shown = photos.filter((p) => !broken.has(p.file));

  return (
    <section className="photos" aria-label="Real ship photos">
      <h3>On a real ship</h3>
      {shown.length === 0 ? (
        <p className="muted small">No free photo of this part yet.</p>
      ) : (
        <>
          <div className="photo-row">
            {shown.map((p, i) => (
              <button key={p.file} className="photo-thumb" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}: ${p.caption}`}>
                <img
                  src={photoUrl(p, 320)}
                  alt={p.caption}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setBroken((b) => new Set(b).add(p.file))}
                />
                <sup>{i + 1}</sup>
              </button>
            ))}
          </div>
          <ol className="photo-notes">
            {shown.map((p) => (
              <li key={p.file}>
                {p.drawing && <strong>Drawing: </strong>}
                {p.caption} <span className="muted">{p.credit}.</span>{' '}
                {p.archive && <span className="muted">{p.archive}. </span>}
                <span className="muted">{p.licence} </span>
                <a href={photoPage(p)} target="_blank" rel="noreferrer">
                  Wikimedia Commons
                </a>
              </li>
            ))}
          </ol>
        </>
      )}
      {refs.length > 0 && (
        <div className="photo-refs">
          <h4>See real damage (opens the report)</h4>
          <ul>
            {refs.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.title}
                </a>
                : {r.note} <span className="muted">{r.publisher}.</span>
              </li>
            ))}
          </ul>
          <p className="muted small">Links only: these pictures belong to their publishers, so they stay on their sites.</p>
        </div>
      )}
      <dialog ref={dlg} className="photo-dlg" onClose={() => setOpen(null)} onClick={(e) => e.target === dlg.current && setOpen(null)}>
        {open !== null && shown[open] && (
          <figure>
            <img src={photoUrl(shown[open], 1280)} alt={shown[open].caption} referrerPolicy="no-referrer" />
            <figcaption>
              <strong>{open + 1}.</strong> {shown[open].caption}
              <br />
              <span className="muted">
                {shown[open].credit}. {shown[open].licence}
              </span>
            </figcaption>
            <div className="photo-dlg-bar">
              {shown.length > 1 && (
                <button onClick={() => setOpen((open + shown.length - 1) % shown.length)} aria-label="Previous photo">
                  ‹
                </button>
              )}
              {shown.length > 1 && (
                <button onClick={() => setOpen((open + 1) % shown.length)} aria-label="Next photo">
                  ›
                </button>
              )}
              <button onClick={() => setOpen(null)} className="primary">
                Close
              </button>
            </div>
          </figure>
        )}
      </dialog>
    </section>
  );
}
