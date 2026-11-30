import { FAMILIES, type FamilyId, type Units } from '../../data/sections';
import { SectionDrawing, shapeOf } from './SectionDrawing';

// Generic cross-section pictures for the Excel download: one typical size per shape, labelled with the
// same letters as the column headings (b, t, c, d…), turned into PNG in the browser.

const W = 380;
const H = 320;
const STYLE =
  '<style>.dimt{font:600 13px Arial,Helvetica,sans-serif;fill:#1f5f99}.dimt.cg{fill:#b45309}.dimt.muted-t{fill:#4b5563;font-weight:500}</style>';

async function svgToPng(svg: string, scale = 2): Promise<Uint8Array> {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

/** PNG of each rolled shape, keyed by family. Letters only, no sizes, so one picture fits every row. */
export async function sectionPictures(units: Units): Promise<Partial<Record<FamilyId, Uint8Array>>> {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const out: Partial<Record<FamilyId, Uint8Array>> = {};
  for (const f of FAMILIES.filter((x) => x.kind === 'catalogue' && x.rows.length)) {
    const row = f.rows[Math.floor(f.rows.length / 2)];
    const shape = shapeOf(f.id, row.v, units);
    // Keep only the letter of each dimension ("b = 200 mm" → "b"); an equal angle has one leg size, A.
    shape.dims = shape.dims.map((d) => {
      const sym = d.label.split(' = ')[0];
      return { ...d, label: f.id === 'equal' && sym === 'B' ? 'A' : sym };
    });
    const markup = renderToStaticMarkup(<SectionDrawing shape={shape} units={units} centroidLabel="Centroid" label={`${f.name} cross-section`} />)
      .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" `)
      .replace(/(<svg[^>]*>)/, `$1${STYLE}`);
    try {
      out[f.id] = await svgToPng(markup);
    } catch {
      // A browser that can't draw it just gets the workbook without that picture.
    }
  }
  return out;
}

export const PICTURE_SIZE = { w: W, h: H };
