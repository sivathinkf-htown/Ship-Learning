import { useEffect, useRef } from 'react';

export interface MenuItem {
  label: string;
  /** This is the page on screen. */
  on?: boolean;
  go: () => void;
}
export interface MenuGroup {
  title: string;
  /** Shown as a row of buttons, not a list. */
  row?: boolean;
  items: MenuItem[];
}

/** The contents menu: every page in one list, the current one marked, and a way back. */
export function ContentsMenu({
  groups,
  back,
  onHome,
  onClose,
}: {
  groups: MenuGroup[];
  back: { label: string; go: () => void } | null;
  onHome: () => void;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    // Start at the current page, so a long list opens where you are.
    const here = box.current?.querySelector<HTMLElement>('[aria-current="page"]');
    (here ?? box.current?.querySelector<HTMLElement>('button'))?.focus();
    here?.scrollIntoView({ block: 'center' });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, [onClose]);
  const pick = (go: () => void) => () => {
    onClose();
    go();
  };
  return (
    <div className="menu-wrap" onClick={onClose}>
      <div className="menu" ref={box} role="dialog" aria-modal="true" aria-label="Contents" onClick={(e) => e.stopPropagation()}>
        <div className="menu-head">
          <button className="menu-x" onClick={onClose} aria-label="Close contents">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <h2>Contents</h2>
          <button className="linklike u menu-home" onClick={pick(onHome)}>
            Home
          </button>
        </div>
        {back && (
          <button className="menu-back" onClick={pick(back.go)}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            Back to: <strong>{back.label}</strong>
          </button>
        )}
        <nav className="menu-body" aria-label="All pages">
          {groups.map((g) => (
            <section key={g.title} className="menu-group">
              <h3>{g.title}</h3>
              <ul className={g.row ? 'menu-row' : 'menu-list'}>
                {g.items.map((it) => (
                  <li key={it.label}>
                    <button className={it.on ? 'on' : ''} aria-current={it.on ? 'page' : undefined} onClick={pick(it.go)}>
                      {it.label}
                      {it.on && !g.row && <span className="menu-here">You are here</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </div>
  );
}
