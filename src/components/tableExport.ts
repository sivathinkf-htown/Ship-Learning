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

/** A small, plain .xlsx: title, note, bold header, bold section rows, frozen header. */
export function downloadXlsx(t: ExportTable, file: string) {
  const cell = (r: number, c: number, v: string, style = 0) =>
    `<c r="${colName(c)}${r}" t="inlineStr"${style ? ` s="${style}"` : ''}><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
  const out: string[] = [];
  let r = 1;
  out.push(`<row r="${r}">${cell(r, 0, t.title, 2)}</row>`);
  r++;
  out.push(`<row r="${r}">${cell(r, 0, t.note)}</row>`);
  r += 2;
  const headRow = r;
  out.push(`<row r="${r}">${t.head.map((h, c) => cell(r, c, h, 1)).join('')}</row>`);
  for (const row of t.rows) {
    r++;
    out.push(`<row r="${r}">${isSection(row) ? cell(r, 0, row.section, 1) : row.map((v, c) => cell(r, c, v)).join('')}</row>`);
  }
  const cols = t.head
    .map((_, c) => `<col min="${c + 1}" max="${c + 1}" width="${c === 0 ? 34 : 16}" customWidth="1"/>`)
    .join('');
  const sheet =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${headRow}" topLeftCell="A${headRow + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${cols}</cols><sheetData>${out.join('')}</sheetData></worksheet>`;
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
  const sheetName = xml(t.title.slice(0, 31).replace(/[\\/?*[\]:]/g, ' '));
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    ),
    '_rels/.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    'xl/workbook.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${sheetName}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ),
    'xl/worksheets/sheet1.xml': strToU8(sheet),
    'xl/styles.xml': strToU8(styles),
  };
  save(`${file}.xlsx`, zipSync(files) as BlobPart, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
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
