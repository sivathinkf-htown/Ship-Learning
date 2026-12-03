// Web address for each page, so the browser's back button, refresh and bookmarks work.
//   #/home                       home page
//   #/explore/whole  #/explore/block?part=side-longis
//   #/lesson/loads?step=2         one of the five lessons
//   #/sections  #/sections/bulb   the Section library (and one shape)
//   #/rules/surveys/cycle         private side only (topic, then its page)
// `ship` is added when it is not the first ship (the tanker).

export type Side = 'learn' | 'rules';

export interface Route {
  side: Side;
  /** learn: home | explore | lesson | sections. rules: the topic. */
  page: string;
  /** explore: whole | block. lesson: its id. sections: a shape. rules: the topic's own page. */
  sub: string | null;
  ship: string | null;
  part: string | null;
  space: string | null;
  step: number;
}

const DEFAULT_SHIP = 'tanker';

export const HOME: Route = { side: 'learn', page: 'home', sub: null, ship: null, part: null, space: null, step: 0 };

export function toHash(r: Route): string {
  const path = [r.side === 'rules' ? 'rules' : null, r.page, r.sub].filter(Boolean).join('/');
  const q = new URLSearchParams();
  if (r.ship && r.ship !== DEFAULT_SHIP) q.set('ship', r.ship);
  if (r.part) q.set('part', r.part);
  if (r.space) q.set('space', r.space);
  if (r.step > 0) q.set('step', String(r.step + 1)); // shown counting from 1
  const qs = q.toString();
  return `#/${path}${qs ? `?${qs}` : ''}`;
}

/** The page part of an address, without the details after "?". */
export const pathOf = (hash: string) => hash.split('?')[0];

const SAFE = /^[A-Za-z0-9_-]{1,60}$/;
const safe = (s: string | null | undefined) => (s && SAFE.test(s) ? s : null);

export function parseHash(hash: string): Route {
  const [path, qs = ''] = hash.replace(/^#\/?/, '').split('?');
  const bits = path.split('/').filter(Boolean).map((b) => safe(b));
  if (bits.some((b) => b === null)) return HOME;
  const rules = bits[0] === 'rules';
  const [page, sub] = rules ? bits.slice(1) : bits;
  if (!page) return { ...HOME };
  const q = new URLSearchParams(qs);
  const step = Math.max(0, (parseInt(q.get('step') ?? '1', 10) || 1) - 1);
  return {
    side: rules ? 'rules' : 'learn',
    page: page!,
    sub: sub ?? null,
    ship: safe(q.get('ship')),
    part: safe(q.get('part')),
    space: safe(q.get('space')),
    step,
  };
}
