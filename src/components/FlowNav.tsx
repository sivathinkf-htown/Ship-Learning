export interface FlowStep {
  name: string;
  go: () => void;
}

/** Back / next along a path of pages, at the end of what you are reading. */
export function FlowNav({
  steps,
  at,
  label,
  before,
  after,
  counter,
}: {
  steps: FlowStep[];
  at: number;
  label: string;
  /** Where Back goes from the first page (another path), if anywhere. */
  before?: FlowStep;
  /** Where Next goes from the last page (another path), if anywhere. */
  after?: FlowStep;
  /** Text above the buttons instead of "label, page x of n"; empty hides it. */
  counter?: string;
}) {
  const prev = steps[at - 1] ?? before;
  const next = steps[at + 1] ?? after;
  return (
    <nav className="flow" aria-label={`${label}: back and next`}>
      {counter !== '' && <p className="flow-at">{counter ?? `${label}, page ${at + 1} of ${steps.length}`}</p>}
      <div className="flow-row">
        {prev ? (
          <button className="btn flow-btn" onClick={prev.go}>
            <span className="flow-dir">Back</span>
            <span className="flow-name">‹ {prev.name}</span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button className="btn primary flow-btn next" onClick={next.go}>
            <span className="flow-dir">Next</span>
            <span className="flow-name">{next.name} ›</span>
          </button>
        ) : (
          <span />
        )}
      </div>
    </nav>
  );
}
