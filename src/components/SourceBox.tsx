import type { Source } from '../data/types';

export function SourceBox({ source }: { source: Source }) {
  return (
    <div className="source">
      <div className="source-label">Source</div>
      <div>{source.edition}</div>
      <div>
        <strong>{source.paragraph}</strong>
        {source.table && <>, {source.table}</>}
        {source.page !== undefined && (
          <>
            , {typeof source.page === 'string' ? 'pages' : 'page'} {source.page}
          </>
        )}
      </div>
    </div>
  );
}
