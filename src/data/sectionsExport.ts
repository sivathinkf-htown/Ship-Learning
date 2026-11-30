import type { Sheet } from '../components/tableExport';
import { FAMILIES, toUnits, unitOf, type FamilyId, type Units } from './sections';

// The whole Section library as a workbook: an About sheet, then one sheet per rolled shape with every size
// and every property. Metric numbers are exactly as printed in the source tables; imperial ones are converted.

const num = (printed: string | undefined, value: number | undefined, qty: Parameters<typeof toUnits>[1], u: Units): number | null => {
  if (value === undefined || !Number.isFinite(value)) return null;
  if (u === 'metric') {
    const p = printed !== undefined ? Number(printed) : value;
    return Number.isFinite(p) ? p : value;
  }
  return Number(toUnits(value, qty, u).toPrecision(4));
};

/** `pictures`: a generic cross-section PNG per shape, placed above its table (see library/sectionImages). */
export function sectionsWorkbook(u: Units, pictures: Partial<Record<FamilyId, Uint8Array>> = {}, size = { w: 380, h: 320 }): Sheet[] {
  const catalogue = FAMILIES.filter((f) => f.kind === 'catalogue' && f.rows.length);
  const made = FAMILIES.filter((f) => f.kind === 'calculated');

  const about: Sheet = {
    name: 'About',
    title: 0,
    bold: [3, 4 + catalogue.length + 1],
    widths: [28, 10, 34, 46, 40, 60],
    rows: [
      ['Steel stiffener sections'],
      [
        `Standard rolled sections used to stiffen hull plating. Properties are for the bar alone (no attached plate). Units: ${
          u === 'metric' ? 'metric, exactly as printed in the source tables' : 'imperial, converted from the metric tables (4 significant figures)'
        }.`,
      ],
      [],
      ['Sheet', 'Sizes', 'Published by', 'Table', 'Standard', 'Link'],
      ...catalogue.map((f) => [`${f.name}s`, f.rows.length, f.source?.publisher ?? '', f.source?.title ?? '', f.source?.standard ?? '', f.source?.url ?? '']),
      [],
      ['How each shape is measured'],
      ...catalogue.map((f) => [`${f.name}s`, null, f.axes ?? '']),
      [],
      ...made.map((f) => [`${f.name}s`, null, 'Cut and welded from plate to any size, so there is no table: use the calculator in the app.']),
    ],
  };

  const sheets = catalogue.map<Sheet>((f) => {
    const head = ['Size', ...f.fields.map((x) => `${x.label} (${unitOf(x.qty, u)})`)];
    const symbols = ['', ...f.fields.map((x) => x.short)];
    const png = pictures[f.id];
    // Room for the picture under the title: 20 px rows by default, plus one spare.
    const gap = png ? Math.ceil(size.h / 20) + 1 : 0;
    const top: (string | null)[][] = [
      [`${f.name}s`],
      [`${f.rows.length} sizes. ${f.source ? `Source: ${f.source.publisher}, ${f.source.title}.` : ''}`],
      png ? ['A typical size, with the letters used in the column headings. The orange dot is the centroid (balance point).'] : [],
      ...Array.from({ length: gap ? gap + 1 : 0 }, () => []),
    ];
    const headAt = top.length;
    return {
      name: `${f.name}s`,
      title: 0,
      bold: [headAt, headAt + 1],
      freezeAbove: png ? undefined : headAt + 2,
      // Wide enough for each heading in full.
      widths: [16, ...head.slice(1).map((h) => Math.min(34, Math.max(12, Math.ceil(h.length * 0.95) + 2)))],
      images: png ? [{ png, col: 0, row: 4, w: size.w, h: size.h, name: `${f.name} cross-section` }] : undefined,
      rows: [...top, head, symbols, ...f.rows.map((r) => [r.name, ...f.fields.map((x) => num(r.s[x.key], r.v[x.key], x.qty, u))])],
    };
  });

  return [about, ...sheets];
}
