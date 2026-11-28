// Search hull parts and compartments by name, structure type, tag or common alternative names.

import { compartmentsFor, COMP_TYPE } from './compartments';
import { compExplain, STRUCTURE_EXPLAIN } from './explain';
import { GROUP_BY_ID } from './groups';
import type { ShipDef } from './ships';
import { STRUCTURES, membersOn } from './structureTypes';
import type { ShipTypeId } from './types';

export interface SearchHit {
  kind: 'part' | 'comp';
  ship: ShipTypeId;
  id: string;
  name: string;
  /** Small grey line: what kind of thing it is. */
  detail: string;
  /** What it is matched on: tag for parts, compartment base for compartments (to drop repeats). */
  key: string;
  score: number;
}

interface Entry extends Omit<SearchHit, 'score'> {
  name_l: string;
  /** Name, structure type, tag and other names. */
  text: string;
  /** Broad group (e.g. "web frames & floors"): weakest match. */
  group: string;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[_\-/·,.()&]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

let cache: Entry[] | null = null;
function index(ships: ShipDef[]): Entry[] {
  if (cache) return cache;
  const out: Entry[] = [];
  for (const sh of ships) {
    for (const st of STRUCTURES) {
      for (const id of membersOn(st, sh)) {
        const p = sh.parts.find((x) => x.id === id)!;
        const aka = STRUCTURE_EXPLAIN[st.tag]?.aka ?? [];
        out.push({
          kind: 'part',
          ship: sh.id,
          id,
          name: p.name,
          detail: `Hull part · ${GROUP_BY_ID[p.group].name}`,
          key: st.tag,
          name_l: norm(p.name),
          text: norm([p.name, st.label, st.tag, ...aka].join(' ')),
          group: norm(GROUP_BY_ID[p.group].name),
        });
      }
    }
    for (const c of compartmentsFor(sh.id)) {
      const aka = compExplain(sh.id, c.id)?.aka ?? [];
      out.push({
        kind: 'comp',
        ship: sh.id,
        id: c.id,
        name: c.name,
        detail: `Compartment · ${COMP_TYPE[c.type].name}`,
        key: `comp:${c.id.replace(/\d+$/, '')}:${c.name.replace(/\d+$/, '')}`,
        name_l: norm(c.name),
        text: norm([c.name, c.short, ...aka].join(' ')),
        group: norm(COMP_TYPE[c.type].name),
      });
    }
  }
  cache = out;
  return out;
}

/**
 * Hits for the current ship first. Other ship types are listed only for things this ship
 * doesn't have, so the list doesn't repeat "Deck plating" five times.
 */
export function search(ships: ShipDef[], current: ShipTypeId, query: string): { here: SearchHit[]; elsewhere: SearchHit[] } {
  const q = norm(query);
  if (!q) return { here: [], elsewhere: [] };
  const words = q.split(' ');
  // Match at the start of a word, so "top" finds "top strake" but not "topside".
  const has = (text: string, w: string) => text.startsWith(w) || text.includes(` ${w}`);
  const scored: SearchHit[] = [];
  for (const e of index(ships)) {
    let score: number;
    if (e.name_l === q) score = 0;
    else if (e.name_l.startsWith(q)) score = 1;
    else if (has(e.name_l, q)) score = 2;
    else if (has(e.text, q)) score = 2.5; // whole phrase in another name or alias
    else if (words.every((w) => has(e.text, w))) score = 4;
    else if (words.every((w) => has(`${e.text} ${e.group}`, w))) score = 6;
    else continue;
    if (e.kind === 'comp') score += 0.1;
    scored.push({ kind: e.kind, ship: e.ship, id: e.id, name: e.name, detail: e.detail, key: e.key, score });
  }
  // When there are good matches, drop the loose ones.
  const best = Math.min(...scored.map((h) => h.score));
  const cutoff = best < 3 ? 3 : best < 5 ? 5 : 7;
  const hits = scored.filter((h) => h.score < cutoff);
  const byScore = (a: SearchHit, b: SearchHit) => a.score - b.score || a.name.localeCompare(b.name, 'en', { numeric: true });
  const here = hits.filter((h) => h.ship === current).sort(byScore);
  const seen = new Set(here.map((h) => h.key));
  const elsewhere: SearchHit[] = [];
  for (const h of hits.filter((x) => x.ship !== current).sort(byScore)) {
    if (seen.has(`${h.key}@${h.ship}`) || seen.has(h.key)) continue;
    // One line per thing per ship type (several ships can have it).
    seen.add(`${h.key}@${h.ship}`);
    elsewhere.push(h);
  }
  return { here: here.slice(0, 25), elsewhere: elsewhere.slice(0, 15) };
}
