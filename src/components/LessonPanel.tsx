import { useState } from 'react';
import type { ShipDef } from '../data/ships';
import { crackSpots } from '../lessons/cracks';
import { tourSteps } from '../lessons/tour';
import { LOAD_PATHS, type LessonId } from '../lessons/lessons';
import type { ShipModel } from '../model/builder';
import { CrackSketch } from './CrackSketch';
import { useTermLinker } from './Glossary';


/** Side view of a ship bending on a wave: hogging (middle lifted) or sagging (ends lifted). */
function BendDrawing({ hog }: { hog: boolean }) {
  // Hogging: hull curves up in the middle; sagging: down. k flips the curve.
  const k = hog ? -1 : 1;
  const mid = (y: number) => y + k * 18;
  const wave = hog ? 'M0 128 C 70 128, 120 92, 176 92 S 282 128, 352 128' : 'M0 92 C 70 92, 120 128, 176 128 S 282 92, 352 92';
  const deckIn = !hog; // sagging squeezes the deck
  // Arrows: outward = stretched (tension), inward = squeezed (compression).
  const arrows = (y: number, outward: boolean, color: string) => {
    const a = outward ? [150, 100] : [100, 150];
    const b = outward ? [202, 252] : [252, 202];
    const head = (x1: number, x2: number) => {
      const d = x2 > x1 ? -7 : 7;
      return `M${x1} ${y} L ${x2} ${y} M${x2} ${y} l${d} -4 M${x2} ${y} l${d} 4`;
    };
    return <path d={`${head(a[0], a[1])} ${head(b[0], b[1])}`} stroke={color} strokeWidth={2} fill="none" />;
  };
  return (
    <svg
      className="bend"
      viewBox="0 0 352 150"
      role="img"
      aria-label={
        hog
          ? 'A ship on a wave crest bends up in the middle: deck stretched, bottom squeezed'
          : 'A ship between two wave crests bends down in the middle: deck squeezed, bottom stretched'
      }
    >
      <path d={wave} fill="none" stroke="#56636b" strokeWidth={1.5} />
      <path
        d={`M24 56 Q 176 ${mid(56) + k * 18} 328 56 L 328 86 Q 176 ${mid(86) + k * 18} 24 86 Z`}
        fill="#e7ebea"
        stroke="#1c2b36"
        strokeWidth={1.5}
      />
      <path d={`M24 72 Q 176 ${mid(72) + k * 18} 328 72`} fill="none" stroke="#1c2b36" strokeWidth={1.2} strokeDasharray="5 4" />
      {arrows(hog ? 28 : 50, !deckIn, '#2f5d8a')}
      {arrows(hog ? 82 : 116, deckIn, '#b4532a')}
      <text x="176" y="16" textAnchor="middle" fontSize="13" fill="#1c2b36">
        {hog ? 'Deck stretched (tension)' : 'Deck squeezed (compression)'}
      </text>
      <text x="176" y="147" textAnchor="middle" fontSize="13" fill="#1c2b36">
        {hog ? 'Bottom squeezed (compression)' : 'Bottom stretched (tension)'}
      </text>
    </svg>
  );
}


export function LessonPanel({
  lesson,
  ship,
  step,
  setStep,
  model,
  onExplore,
}: {
  lesson: LessonId;
  ship: ShipDef;
  model: ShipModel;
  /** Leave the tour to tap parts freely on the mid-ship block. */
  onExplore?: () => void;
  step: number;
  setStep: (n: number) => void;
}) {
  const [hog, setHog] = useState(true);
  const link = useTermLinker();

  if (lesson === 'beam') {
    return (
      <div className="reading lesson">
        <h2>The ship as a beam</h2>
        <p>Waves and cargo don’t hold the ship up evenly along its length, so the whole hull bends like a long hollow beam.</p>
        <div className="seg sm" role="group" aria-label="Bending">
          <button className={hog ? 'on' : ''} aria-pressed={hog} onClick={() => setHog(true)}>
            Hogging
          </button>
          <button className={!hog ? 'on' : ''} aria-pressed={!hog} onClick={() => setHog(false)}>
            Sagging
          </button>
        </div>
        <BendDrawing hog={hog} />
        <p className="muted">
          {hog
            ? 'Hogging: a wave crest lifts the middle of the ship. A loaded ship with heavy ends does the same in calm water.'
            : 'Sagging: two wave crests lift the ends and the middle drops. Heavy cargo in the middle does the same.'}
        </p>
        <h3>On the model</h3>
        <p>
          {link(
            'The deck is the top flange and the bottom is the bottom flange: they do most of the work. The sides and the bulkheads that run fore and aft are the web, which joins them. The web frames and transverse bulkheads run across the ship, so they are faded: they don’t help in bending.',
          )}
        </p>
        <h3>Why it matters</h3>
        <p>
          {link(
            'The neutral axis, the dashed line, is neither stretched nor squeezed. It sits a little below half depth, so the deck is usually the most stressed. That is why deck and bottom plates are the thickest, and the most watched for thinning.',
          )}
        </p>
      </div>
    );
  }

  if (lesson === 'tour') {
    const steps = tourSteps(ship.parts);
    const last = step === steps.length - 1;
    return (
      <div className="reading lesson">
        <h2>Tour of the mid-ship block</h2>
        <p>
          {link(
            'A slice from the middle of the cargo area, with every plate and stiffener. Go through it from the outside in: each step lights up one group of parts.',
          )}
        </p>
        <ol className="load-steps">
          {steps.map((x, i) => (
            <li key={x.group} className={i === step ? 'now' : i < step ? 'done' : ''}>
              <button className="load-step" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
                <span className="load-num">{i + 1}</span>
                <span>
                  <strong>{x.title}</strong>
                  {i === step ? <span className="load-text"> {link(x.text)}</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="lesson-buttons">
          <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Previous step
          </button>
          {!last && (
            <button className="btn primary" onClick={() => setStep(step + 1)}>
              Next step
            </button>
          )}
        </div>
        <p className="muted small">
          Tap any part on the model to read about it.{' '}
          {onExplore && (
            <button className="linklike u" onClick={onExplore}>
              Explore the block freely
            </button>
          )}
        </p>
      </div>
    );
  }
  if (lesson === 'cracks') {
    const spots = crackSpots(ship.id, model);
    const c = spots[step];
    return (
      <div className="reading lesson">
        <h2>Where cracks start</h2>
        <p>
          {link(
            'Most cracks in a hull are fatigue cracks. Each wave loads the steel and lets it go again, millions of times in a ship’s life. Cracks start where stress piles up: sudden changes in shape, the ends of welds, and the edges of holes. Corrosion makes them start sooner.',
          )}
        </p>
        <ol className="load-steps">
          {spots.map((x, i) => (
            <li key={x.title} className={i === step ? 'now crack' : ''}>
              <button className="load-step" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
                <span className="load-num">{i + 1}</span>
                <span>
                  <strong>{x.title}</strong>
                </span>
              </button>
              {i === step && c && (
                <div className="step-body">
                  <CrackSketch kind={c.sketch} />
                  <p>{link(c.why)}</p>
                  <p>
                    <strong>What to look for: </strong>
                    {c.look}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ol>
        <div className="lesson-buttons">
          <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Previous step
          </button>
          {step < spots.length - 1 && (
            <button className="btn primary" onClick={() => setStep(step + 1)}>
              Next step
            </button>
          )}
        </div>
        <p className="muted small">The orange parts on the model meet at the spot. The drawing shows where on them the crack starts.</p>
      </div>
    );
  }
  const steps = LOAD_PATHS[ship.id];
  const s = steps[step];
  const last = step === steps.length - 1;
  return (
    <div className="reading lesson">
      <h2>How loads flow</h2>
      <p>Every part is there to pass load to a bigger one. Follow the sea pressing on the side of the ship.</p>
      <ol className="load-steps">
        {steps.map((x, i) => (
          <li key={x.title} className={i === step ? 'now' : i < step ? 'done' : ''}>
            <button className="load-step" aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}>
              <span className="load-num">{i + 1}</span>
              <span>
                <strong>{x.title}</strong>
                {i === step ? <span className="load-text"> {x.text}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="lesson-buttons">
        <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Previous step
        </button>
        {!last && (
          <button className="btn primary" onClick={() => setStep(step + 1)}>
            Next step
          </button>
        )}
      </div>
      {s && !last && <p className="muted small">Tap any step to jump to it. The numbers on the model match the steps.</p>}
    </div>
  );
}
