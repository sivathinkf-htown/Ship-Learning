import { strToU8, zipSync } from 'fflate';

// Export a table exactly as it is on screen: CSV, Excel (.xlsx) or print.

export interface ExportTable {
  title: string;
  /** One line under the title: which view, which ships, which construction. */
  note: string;
  head: string[];
  /** A string[] is a row; { section } is a section heading row. */
  rows: (string[] | { section: string })[];
}

const isSection = (r: ExportTable['rows'][number]): r is { section: string } => !Array.isArray(r);

function save(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function downloadCsv(t: ExportTable, file: string) {
  const lines = [t.head.map(csvCell).join(',')];
  for (const r of t.rows) lines.push(isSection(r) ? csvCell(r.section) : r.map(csvCell).join(','));
  // The byte-order mark makes Excel read the file as UTF-8 (dashes and symbols stay right).
  save(`${file}.csv`, '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colName = (i: number) => {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};

/** One worksheet: rows of text or numbers, with optional bold rows, column widths and a frozen header. */
export interface Sheet {
  name: string;
  rows: (string | number | null)[][];
  /** Row indexes (0-based) to show in bold; the first one listed as `title` is bigger. */
  bold?: number[];
  title?: number;
  /** Freeze everything above this row index (0-based), so headings stay on screen. */
  freezeAbove?: number;
  widths?: number[];
  /** Pictures placed on the sheet, top-left corner at a cell (0-based), size in screen pixels. */
  images?: { png: Uint8Array; col: number; row: number; w: number; h: number; name: string }[];
}

/** A plain .xlsx with one or more sheets. Numbers stay numbers, so they can be sorted and used in formulas. */
export function downloadWorkbook(sheets: Sheet[], file: string) {
  const sheetXml = (sh: Sheet) => {
    const rows = sh.rows
      .map((row, r) => {
        const style = r === sh.title ? 2 : sh.bold?.includes(r) ? 1 : 0;
        const cells = row
          .map((v, c) => {
            if (v === null || v === '') return '';
            const ref = `${colName(c)}${r + 1}`;
            const s = style ? ` s="${style}"` : '';
            return typeof v === 'number' && Number.isFinite(v)
              ? `<c r="${ref}"${s}><v>${v}</v></c>`
              : `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${xml(String(v))}</t></is></c>`;
          })
          .join('');
        return `<row r="${r + 1}">${cells}</row>`;
      })
      .join('');
    const width = Math.max(1, ...sh.rows.map((r) => r.length));
    const cols = Array.from({ length: width }, (_, c) => {
      const w = sh.widths?.[c] ?? (c === 0 ? 30 : 14);
      return `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`;
    }).join('');
    const pane = sh.freezeAbove
      ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${sh.freezeAbove}" topLeftCell="A${sh.freezeAbove + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      : '';
    return (
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${pane}<cols>${cols}</cols><sheetData>${rows}</sheetData>` +
      (sh.images?.length ? `<drawing r:id="rId1"/>` : '') +
      `</worksheet>`
    );
  };
  // Pictures: one drawing part per sheet that has any, pointing at PNG files in xl/media.
  const EMU = 9525; // per screen pixel
  const drawingXml = (imgs: NonNullable<Sheet['images']>) =>
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    imgs
      .map(
        (im, i) =>
          `<xdr:oneCellAnchor><xdr:from><xdr:col>${im.col}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${im.row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>` +
          `<xdr:ext cx="${im.w * EMU}" cy="${im.h * EMU}"/>` +
          `<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${i + 2}" name="Picture ${i + 1}" descr="${xml(im.name)}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>` +
          `<xdr:blipFill><a:blip r:embed="rId${i + 1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>` +
          `<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${im.w * EMU}" cy="${im.h * EMU}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`,
      )
      .join('') +
    `</xdr:wsDr>`;
  const styles =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts>` +
    `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
    `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>` +
    `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
    `</styleSheet>`;
  const name = (s: string) => xml(s.slice(0, 31).replace(/[\\/?*[\]:]/g, ' '));
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') +
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    ),
    '_rels/.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    'xl/workbook.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>` +
        sheets.map((sh, i) => `<sheet name="${name(sh.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') +
        `</sheets></workbook>`,
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ),
    'xl/styles.xml': strToU8(styles),
  };
  sheets.forEach((sh, i) => (files[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(sheetXml(sh))));
  let media = 0;
  const drawingOverrides: string[] = [];
  sheets.forEach((sh, i) => {
    if (!sh.images?.length) return;
    const d = i + 1;
    files[`xl/worksheets/_rels/sheet${d}.xml.rels`] = strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${d}.xml"/></Relationships>`,
    );
    files[`xl/drawings/drawing${d}.xml`] = strToU8(drawingXml(sh.images));
    const rels = sh.images.map((im, k) => {
      media++;
      files[`xl/media/image${media}.png`] = im.png;
      return `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${media}.png"/>`;
    });
    files[`xl/drawings/_rels/drawing${d}.xml.rels`] = strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`,
    );
    drawingOverrides.push(`<Override PartName="/xl/drawings/drawing${d}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`);
  });
  if (media)
    files['[Content_Types].xml'] = strToU8(
      new TextDecoder()
        .decode(files['[Content_Types].xml'])
        .replace('<Default Extension="xml"', '<Default Extension="png" ContentType="image/png"/><Default Extension="xml"')
        .replace('</Types>', `${drawingOverrides.join('')}</Types>`),
    );
  save(`${file}.xlsx`, zipSync(files) as BlobPart, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

/** A table as on screen: title, note, bold header, bold section rows, frozen header. */
export function downloadXlsx(t: ExportTable, file: string) {
  const rows: (string | null)[][] = [[t.title], [t.note], [], t.head];
  const bold = [3];
  for (const r of t.rows) {
    if (isSection(r)) bold.push(rows.length);
    rows.push(isSection(r) ? [r.section] : r);
  }
  downloadWorkbook([{ name: t.title, rows, bold, title: 0, freezeAbove: 4, widths: t.head.map((_, c) => (c === 0 ? 34 : 16)) }], file);
}

/**
 * Print only this table: a print-only copy goes straight under <body>, everything else is hidden while printing.
 */
export function printTable(t: ExportTable) {
  const box = document.createElement('div');
  box.className = 'print-only-table';
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  box.innerHTML =
    `<h1>${esc(t.title)}</h1><p>${esc(t.note)}</p><table><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>` +
    t.rows
      .map((r) =>
        isSection(r)
          ? `<tr class="sec"><th colspan="${t.head.length}">${esc(r.section)}</th></tr>`
          : `<tr>${r.map((v, i) => (i === 0 ? `<th>${esc(v)}</th>` : `<td>${esc(v).split(' | ').join('<br>')}</td>`)).join('')}</tr>`,
      )
      .join('') +
    `</tbody></table>`;
  document.body.appendChild(box);
  document.body.classList.add('printing-table');
  let done = false;
  const clean = () => {
    if (done) return;
    done = true;
    box.remove();
    document.body.classList.remove('printing-table');
    window.removeEventListener('afterprint', clean);
  };
  window.addEventListener('afterprint', clean);
  window.print();
  // Phones may not send afterprint; tidy up once the print sheet has had time to read the page.
  setTimeout(clean, 60000);
}
