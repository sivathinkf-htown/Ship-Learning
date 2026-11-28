// Section library: standard rolled stiffener sections used in ship structures.
//
// Numbers are copied as printed; centroid distances printed in cm are shown in mm (×10).
// Properties are for the bar alone (no attached plate).

import type { Profile } from '../model/geom';

export type FamilyId = 'bulb' | 'unequal' | 'equal' | 'channel' | 'flat' | 'tbar';

/** What kind of number a field is, so it can be shown in metric or imperial. */
export type Qty = 'mm' | 'kgm' | 'cm2' | 'cm4' | 'cm3' | 'm2m';

export interface Field {
  key: string;
  /** Short column heading. */
  short: string;
  /** Longer label for the property card. */
  label: string;
  qty: Qty;
  /** Plain-English meaning (shown on tap / hover). */
  help?: string;
}

export interface SectionRow {
  id: string;
  /** e.g. "200×10" */
  name: string;
  /** Numbers in metric source units. */
  v: Record<string, number>;
  /** The same numbers as printed in the source (keeps trailing zeros like 85.0). */
  s: Record<string, string>;
}

export interface TableSource {
  /** Who published the table. */
  publisher: string;
  title: string;
  /** Standard the sizes and properties follow. */
  standard: string;
  url: string;
  note?: string;
}

export interface Family {
  id: FamilyId;
  name: string;
  /** Other names people use. */
  aka: string;
  /** One-line description for the catalogue card. */
  short: string;
  whatItIs: string;
  usedFor: string;
  why: string;
  watch: string;
  /** How the 3D models draw this shape, for "See it on the ship". */
  profile?: Profile;
  /** 'catalogue' = rolled standard sizes; 'calculated' = made from plate, any size. */
  kind: 'catalogue' | 'calculated';
  rows: SectionRow[];
  /** Fields shown as table columns (all are on the property card). */
  table: string[];
  fields: Field[];
  /** Field used for the depth filter chips. */
  depthKey?: string;
  source?: TableSource;
  /** How the axes and centroid are measured, for the card. */
  axes?: string;
}

// ---- Unit conversion ----

export type Units = 'metric' | 'imperial';

const UNIT: Record<Qty, { metric: string; imperial: string; k: number }> = {
  mm: { metric: 'mm', imperial: 'in', k: 1 / 25.4 },
  kgm: { metric: 'kg/m', imperial: 'lb/ft', k: 0.671969 },
  cm2: { metric: 'cm²', imperial: 'in²', k: 1 / 6.4516 },
  cm4: { metric: 'cm⁴', imperial: 'in⁴', k: 1 / 41.6231 },
  cm3: { metric: 'cm³', imperial: 'in³', k: 1 / 16.3871 },
  m2m: { metric: 'm²/m', imperial: 'ft²/ft', k: 3.28084 },
};

export const unitOf = (q: Qty, u: Units) => UNIT[q][u];

/** Three significant figures (at least two decimals for small inch sizes). */
export function sig3(x: number): string {
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1000) return Math.round(x).toLocaleString('en-US');
  const dp = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  return x.toFixed(dp);
}

/** Convert a metric value. Imperial gets three significant figures. */
export const toUnits = (x: number, q: Qty, u: Units) => (u === 'metric' ? x : x * UNIT[q].k);

/** Show a table value: metric exactly as printed, imperial converted. */
export function show(row: SectionRow, f: Field, u: Units): string {
  const x = row.v[f.key];
  if (x === undefined || Number.isNaN(x)) return '—';
  if (u === 'metric') return row.s[f.key] ?? sig3(x);
  return sig3(x * UNIT[f.qty].k);
}

/** Show a calculated metric value in the chosen units. */
export const showCalc = (x: number, q: Qty, u: Units) => (Number.isFinite(x) ? sig3(toUnits(x, q, u)) : '—');

// ---- Parsing helpers ----

/** Parse "a,b,c" lines into rows, taking named columns. `cmToMm` keys are ×10 (cm → mm). */
function parse(
  csv: string,
  cols: string[],
  name: (v: Record<string, string>) => string,
  cmToMm: string[] = [],
): SectionRow[] {
  return csv
    .trim()
    .split('\n')
    .map((line) => {
      const cells = line.trim().split(',');
      const s: Record<string, string> = {};
      cols.forEach((c, i) => {
        if (c !== '_') s[c] = cells[i];
      });
      for (const k of cmToMm) {
        const raw = s[k];
        const dec = raw.includes('.') ? raw.split('.')[1].length : 0;
        s[k] = (Number(raw) * 10).toFixed(Math.max(0, dec - 1));
      }
      const v: Record<string, number> = {};
      for (const [k, x] of Object.entries(s)) v[k] = Number(x);
      const n = name(s);
      return { id: n, name: n, v, s };
    });
}

/** Split a size like "200x100x10" into its numbers. */
const dimsOf = (size: string) => size.split('x').map(Number);

// ---- Bulb flats ----
// Corus Special Profiles, "Bulb flats" brochure, Dimensions and properties table (59 sizes).
// Columns: b, t, G, c, d, r, F, U, dx, dy, Ix, Iy, Wx, Wy, ix, iy, H*, J
const BULB_CSV = `
120,6,7.31,17,17.7,5,9.31,0.276,72.0,5.3,133,2.34,18.4,4.42,3.78,0.50,0.242,1.595
120,7,8.25,17,17.7,5,10.5,0.278,70.7,5.6,148,2.70,21.0,4.82,3.75,0.51,0.251,2.100
120,8,9.19,17,17.7,5,11.7,0.280,69.6,6.0,164,3.10,23.6,5.17,3.74,0.51,0.263,2.773
140,6.5,9.21,19,19.7,5.5,11.7,0.319,83.7,5.8,228,3.57,27.3,6.16,4.41,0.55,0.504,2.383
140,7,9.74,19,19.7,5.5,12.4,0.320,83.1,5.9,241,3.80,29.0,6.44,4.41,0.55,0.508,2.708
140,8,10.8,19,19.7,5.5,13.8,0.322,81.8,6.3,266,4.32,32.5,6.86,4.39,0.56,0.528,3.501
140,10,13.0,19,19.7,5.5,16.6,0.326,79.2,7.0,316,5.56,39.9,7.94,4.36,0.58,0.575,5.752
160,7,11.4,22,22.2,6,14.6,0.365,96.6,6.4,373,5.86,38.6,9.16,5.05,0.63,1.12,3.681
160,8,12.7,22,22.2,6,16.2,0.367,94.9,6.8,411,6.55,43.3,9.63,5.04,0.64,1.16,4.600
160,9,14.0,22,22.2,6,17.8,0.369,93.6,7.1,448,7.32,47.9,10.3,5.02,0.64,1.20,5.763
160,11.5,17.3,22,22.2,6,21.8,0.374,91.1,8.1,544,9.62,59.8,11.9,5.00,0.66,1.31,9.936
180,8,14.8,25,25.5,7,18.9,0.411,109,7.4,609,9.90,55.9,13.4,5.68,0.72,2.45,6.352
180,9,16.2,25,25.5,7,20.7,0.413,107,7.7,665,10.93,62.1,14.2,5.67,0.73,2.51,7.686
180,10,17.6,25,25.5,7,22.5,0.415,106,8.1,717,12.05,67.8,14.9,5.65,0.73,2.58,9.328
180,11.5,19.7,25,25.5,7,25.2,0.418,104,8.6,799,13.93,76.8,16.2,5.63,0.74,2.71,12.44
200,8.5,17.8,28,28.8,8,22.6,0.456,122,8.2,902,15.07,74.0,18.4,6.32,0.82,4.67,9.129
200,9,18.5,28,28.8,8,23.6,0.457,121,8.4,941,15.76,77.7,18.8,6.31,0.82,4.72,9.924
200,10,20.1,28,28.8,8,25.6,0.459,119,8.7,1020,17.21,85.0,19.8,6.31,0.82,4.83,11.70
200,11,21.7,28,28.8,8,27.6,0.461,118,9.0,1090,18.77,92.3,20.9,6.28,0.82,4.93,14.00
200,12,23.2,28,28.8,8,29.6,0.463,117,9.4,1160,20.46,99.6,21.8,6.26,0.83,5.09,16.65
220,9,21.0,31,32.1,9,26.8,0.501,136,9.1,1296,22.03,95.3,24.2,6.95,0.91,8.64,13.24
220,10,22.8,31,32.1,9,29.0,0.503,134,9.3,1400,23.89,105,25.7,6.95,0.91,8.80,15.31
220,11,24.5,31,32.1,9,31.2,0.505,132,9.6,1500,25.86,113,26.9,6.93,0.91,8.98,17.81
220,12,26.2,31,32.1,9,33.4,0.507,130,10.0,1590,27.98,122,28.0,6.90,0.92,9.18,20.76
240,9.5,24.4,34,35.4,10,31.2,0.546,148,9.9,1800,31.15,123,31.5,7.60,1.00,14.8,18.16
240,10,25.4,34,35.4,10,32.4,0.547,147,10.0,1860,32.34,126,32.3,7.58,1.00,14.9,19.37
240,11,27.4,34,35.4,10,34.9,0.549,146,10.3,2000,34.81,137,33.8,7.57,1.00,15.3,22.46
240,12,29.3,34,35.4,10,37.3,0.551,144,10.6,2130,37.43,148,35.3,7.56,1.00,15.6,25.73
260,10,28.3,37,38.7,11,36.1,0.593,162,10.7,2477,42.84,153,40.0,8.28,1.09,24.7,25.03
260,11,30.3,37,38.7,11,38.7,0.593,160,11.0,2610,45.90,162,41.7,8.21,1.09,25.0,28.09
260,12,32.4,37,38.7,11,41.3,0.595,158,11.3,2770,49.11,175,43.5,8.19,1.09,25.4,31.68
280,10.5,32.4,40,42.0,12,41.2,0.636,175,11.6,3223,57.55,184,49.6,8.84,1.18,39.0,33.05
280,11,33.5,40,42.0,12,42.6,0.637,174,11.7,3330,59.44,191,50.8,8.84,1.18,39.2,34.80
280,12,35.7,40,42.0,12,45.5,0.639,172,11.9,3550,63.34,206,53.2,8.83,1.18,40.1,39.19
280,13,37.9,40,42.0,12,48.4,0.641,170,12.2,3760,67.42,221,55.3,8.81,1.18,41.0,44.25
300,11,36.7,43,45.3,13,46.7,0.681,189,12.4,4190,75.74,222,61.1,9.47,1.27,59.9,43.25
300,12,39.0,43,45.3,13,49.7,0.683,187,12.6,4460,80.44,239,63.8,9.47,1.27,60.5,47.55
300,13,41.5,43,45.3,13,52.8,0.685,185,12.9,4720,85.33,256,66.1,9.45,1.27,61.8,53.06
320,11.5,41.2,46,48.6,14,52.6,0.727,202,13.3,5370,97.92,266,73.6,10.10,1.36,89.9,56.02
320,12,42.5,46,48.6,14,54.2,0.728,201,13.4,5530,100.8,274,75.2,10.10,1.36,90.3,58.45
320,13,45.0,46,48.6,14,57.4,0.730,199,13.6,5850,106.6,294,78.6,10.10,1.36,91.2,63.86
320,14,47.5,46,48.6,14,60.6,0.732,197,13.9,6170,112.6,313,81.0,10.09,1.36,92.3,70.06
340,12,46.1,49,52.0,15,58.8,0.772,215,14.1,6760,124.6,313,88.4,10.72,1.46,131,71.17
340,13,48.8,49,52.0,15,62.2,0.774,213,14.3,7160,131.5,335,92.0,10.73,1.45,132,77.02
340,14,51.5,49,52.0,15,65.5,0.776,211,14.6,7540,138.6,357,94.9,10.73,1.45,133,83.00
340,15,54.2,49,52.0,15,69.0,0.778,209,14.8,7920,145.9,379,98.6,10.71,1.45,135,91.30
370,12.5,53.1,53.5,56.9,16.5,67.8,0.839,236,15.4,9213,172.3,390,112,11.66,1.59,221,97.66
370,13,54.6,53.5,56.9,16.5,69.6,0.840,235,15.4,9470,176.7,402,115,11.66,1.59,221,100.7
370,14,57.5,53.5,56.9,16.5,73.3,0.842,232,15.6,9980,185.7,428,119,11.67,1.59,223,108.1
370,15,60.5,53.5,56.9,16.5,77.0,0.844,230,15.9,10490,194.8,455,123,11.67,1.59,225,116.6
370,16,63.5,53.5,56.9,16.5,80.7,0.846,228,16.1,10980,204.3,481,127,11.66,1.59,227,126.0
400,13,60.8,58,61.9,18,77.4,0.907,258,16.6,12280,232.4,476,140,12.60,1.73,357,131.0
400,14,63.9,58,61.9,18,81.4,0.908,255,16.8,12930,243.6,507,145,12.60,1.73,359,139.3
400,15,67.0,58,61.9,18,85.4,0.910,252,17.0,13580,255.0,537,150,12.61,1.73,362,148.7
400,16,70.2,58,61.9,18,89.4,0.912,250,17.2,14220,266.6,568,155,12.61,1.73,364,159.6
430,14,70.6,62.5,66.8,19.5,89.7,0.975,277,17.9,16460,313.9,594,175,13.55,1.87,557,176.6
430,15,73.9,62.5,66.8,19.5,94.1,0.976,274,18.1,17260,327.9,628,181,13.54,1.87,562,187.9
430,17,80.6,62.5,66.8,19.5,103.0,0.980,269,18.5,18860,356.7,700,193,13.53,1.86,576,215.6
430,20,90.8,62.5,66.8,19.5,115.0,0.986,263,19.3,21180,402.6,804,209,13.57,1.87,570,252.6
`;

// ---- Unequal angles (BS EN 10056-1) ----
// size, mass, r1, r2, area, Cx, Cy, Ix, Iy, Iu, Iv, rx, ry, ru, rv, tan a, Zx, Zy, J, (3 more)
const UNEQUAL_CSV = `
100x65x7,8.77,10,5,11.2,3.23,1.51,113,37.6,128,22,3.17,1.83,3.39,1.4,0.415,16.6,7.53,1.83,2.93,3.72,4.6
100x65x8,9.94,10,5,12.7,3.27,1.55,127,42.2,144,24.8,3.16,1.83,3.37,1.4,0.413,18.9,8.54,2.71,3.53,4.5,5.55
100x65x10,12.3,10,5,15.6,3.36,1.63,154,51,175,30.1,3.14,1.81,3.35,1.39,0.41,23.2,10.5,5.2,4.43,5.7,6.97
100x75x8,10.6,10,5,13.5,3.1,1.87,133,64.1,162,34.6,3.14,2.18,3.47,1.6,0.547,19.3,11.4,2.88,3.54,5.17,9.19
100x75x10,13,10,5,16.6,3.19,1.95,162,77.6,197,42.2,3.12,2.16,3.45,1.59,0.544,23.8,14,5.53,4.42,6.57,11.5
100x75x12,15.4,10,5,19.7,3.27,2.03,189,90.2,230,49.5,3.1,2.14,3.42,1.59,0.54,28,16.5,9.46,5.26,7.92,13.9
125x75x8,12.2,11,5.5,15.5,4.14,1.68,247,67.6,274,40.9,4,2.09,4.21,1.63,0.36,29.6,11.6,3.31,2.58,3.59,5.96
125x75x10,15,11,5.5,19.1,4.23,1.76,302,82.1,334,49.9,3.97,2.07,4.18,1.61,0.357,36.5,14.3,6.37,3.24,4.58,7.5
125x75x12,17.8,11,5.5,22.7,4.31,1.84,354,95.5,391,58.5,3.95,2.05,4.15,1.61,0.354,43.2,16.9,10.9,3.89,5.56,9.03
150x75x10,17,12,6,21.7,5.31,1.61,501,85.6,531,55.1,4.81,1.99,4.95,1.6,0.261,51.6,14.5,7.23,2.62,3.74,6.84
150x75x12,20.2,12,6,25.7,5.4,1.69,588,99.6,623,64.7,4.78,1.97,4.92,1.59,0.258,61.3,17.1,12.3,3.3,4.79,8.6
150x75x15,24.8,12,6,31.7,5.52,1.81,713,119,753,78.6,4.75,1.94,4.88,1.58,0.253,75.2,21,23.8,3.95,5.83,10.4
150x90x10,18.2,12,6,23.2,5,2.04,533,146,591,88.3,4.8,2.51,5.05,1.95,0.36,53.3,21,7.73,2.66,3.73,6.23
150x90x12,21.6,12,6,27.5,5.08,2.12,627,171,694,104,4.77,2.49,5.02,1.94,0.358,63.3,24.8,13.2,3.21,4.55,7.5
150x90x15,26.6,12,6,33.9,5.21,2.23,761,205,841,126,4.74,2.46,4.98,1.93,0.354,77.7,30.4,25.4,4,5.75,9.43
200x100x10,23,15,7.5,29.2,6.93,2.01,1220,210,1290,135,6.46,2.68,6.65,2.15,0.263,93.2,26.3,9.73,2.1,2.64,3.46
200x100x12,27.3,15,7.5,34.8,7.03,2.1,1440,247,1530,159,6.43,2.67,6.63,2.14,0.262,111,31.3,16.7,2.54,3.22,4.17
200x100x15,33.8,15,7.5,43,7.16,2.22,1760,299,1860,193,6.4,2.64,6.59,2.12,0.26,137,38.5,32.3,3.18,4.08,5.24
200x150x12,32,15,7.5,40.8,6.08,3.61,1650,803,2030,430,6.36,4.44,7.04,3.25,0.552,119,70.5,19.6,2.52,3.43,5.45
200x150x15,39.6,15,7.5,50.5,6.21,3.73,2020,979,2480,526,6.33,4.4,7,3.23,0.551,147,86.9,37.9,3.14,4.35,6.86
200x150x18,47.1,15,7.5,60.1,6.34,3.86,2390,1160,2920,623,6.3,4.38,6.97,3.22,0.549,175,104,64.9,3.58,5,7.85
`;

// ---- Equal angles (BS EN 10056-1) ----
// size, mass, area, C, I, r (gyration), Z
const EQUAL_CSV = `
50x50x6,4.47,5.69,1.45,12.8,1.5,3.61
50x50x8,5.82,7.41,1.52,16.3,1.48,4.68
60x60x6,5.42,6.91,1.69,22.8,1.82,5.29
60x60x8,7.09,9.03,1.77,29.2,1.8,6.89
70x70x6,6.38,8.13,1.83,36.9,2.13,7.27
70x70x8,8.36,10.6,2.01,47.5,2.11,9.52
80x80x6,7.34,9.25,2.17,55.8,2.44,9.57
80x80x8,9.63,12.3,2.26,72.2,2.43,12.6
80x80x10,11.9,15.1,2.34,87.5,2.41,15.4
90x90x7,9.61,12.2,2.45,92.6,2.75,14.1
90x90x8,10.9,13.9,2.5,104,2.74,16.1
90x90x10,13.4,17.1,2.58,127,2.72,19.8
90x90x12,15.9,20.3,2.66,149,2.71,23.5
100x100x8,12.2,15.5,2.74,145,3.06,19.9
100x100x10,15,19.2,2.82,177,3.04,24.6
100x100x12,17.8,22.7,2.9,207,3.02,29.1
100x100x15,21.9,28,3.02,250,2.99,35.8
120x120x8,14.7,18.8,3.24,259,3.71,29.5
120x120x10,18.2,23.2,3.31,313,3.67,36
120x120x12,21.6,27.5,3.4,368,3.65,42.7
120x120x15,26.6,34,3.52,448,3.63,52.8
150x150x10,23,29.3,4.03,624,4.62,56.9
150x150x12,27.3,34.8,4.12,737,4.6,67.7
150x150x15,33.8,43,4.25,898,4.57,83.5
150x150x18,40.1,51.2,4.38,1060,4.55,99.8
200x200x16,48.5,61.8,5.52,2340,6.16,162
200x200x18,54.3,69.1,5.6,2600,6.13,181
200x200x20,59.9,76.3,5.68,2850,6.11,199
200x200x24,71.1,90.6,5.84,3330,6.06,235
`;

// ---- UK parallel flange channels (BS 4-1:2005) ----
// size, mass, D, B, tw, tf, Cy, r, d, B/2T, d/t, Ix, Iy, rx, ry, Zx, Zy, Sx, Sy, u, x, H, J, A, Mcx, Pcy
const CHANNEL_CSV = `
100x50x10,10.2,100,50,5,8.5,1.73,9,65,5.88,13,208,32.3,4,1.58,41.5,9.9,48.9,17.6,0.942,10,0.0005,2.53,13,17.4,46.7
125x65x15,14.8,125,65,5.5,9.5,2.25,12,82,6.84,14.9,483,80,5.07,2.06,77.3,18.8,89.9,33.5,0.942,11.1,0.0019,4.72,18.8,31.9,110
150x75x18,17.9,150,75,5.5,10,2.58,12,106,7.5,19.3,861,131,6.15,2.4,115,26.6,132,47.3,0.946,13.1,0.0047,6.1,22.8,46.9,174
150x90x24,23.9,150,90,6.5,12,3.3,12,102,7.5,15.7,1162,253,6.18,2.89,155,44.4,179,77,0.936,10.8,0.0089,11.8,30.4,63.5,317
180x75x20,20.3,180,75,6,10.5,2.41,12,135,7.14,22.5,1370,146,7.27,2.38,152,28.8,176,52,0.946,15.3,0.0075,7.34,25.9,62.5,195
180x90x26,26.1,180,90,6.5,12.5,3.17,12,131,7.2,20.2,1817,277,7.4,2.89,202,47.4,232,83.5,0.949,12.8,0.0141,13.3,33.2,82.4,347
200x75x23,23.4,200,75,6,12.5,2.48,12,151,6,25.2,1963,170,8.11,2.39,196,33.8,227,60.8,0.956,14.8,0.0107,11.1,29.9,80.6,227
200x90x30,29.7,200,90,7,14,3.12,12,148,6.43,21.1,2523,314,8.16,2.88,252,53.4,291,94.6,0.954,12.9,0.0197,18.3,37.9,103,394
230x75x26,25.7,230,75,6.5,12.5,2.3,12,181,6,27.8,2748,181,9.17,2.35,239,34.8,278,63.2,0.947,17.3,0.0153,11.8,32.7,98.7,241
230x90x32,32.2,230,90,7.5,14,2.92,12,178,6.43,23.7,3518,334,9.27,2.86,306,55,355,99.2,0.95,15.1,0.0279,19.3,41,126,421
260x75x28,27.6,260,75,7,12,2.1,12,212,6.25,30.3,3619,185,10.1,2.3,278,34.4,328,62,0.932,20.5,0.0203,11.7,35.1,116,249
260x90x35,34.8,260,90,8,14,2.74,12,208,6.43,26,4728,353,10.3,2.82,364,56.3,425,102,0.942,17.2,0.0379,20.6,44.4,151,445
300x90x41,41.4,300,90,9,15.5,2.6,12,245,5.81,27.2,7218,404,11.7,2.77,481,63.1,568,114,0.934,18.4,0.0581,28.8,52.7,202,513
300x100x46,45.5,300,100,9,16.5,3.05,15,237,6.06,26.3,8229,568,11.9,3.13,549,81.7,641,148,0.944,17,0.0813,36.8,58,221,681
380x100x54,54,380,100,9.5,17.5,2.79,15,315,5.71,33.2,15034,643,14.8,3.06,791,89.2,933,161,0.932,21.2,0.15,45.7,68.7,322,779
430x100x64,64.4,430,100,11,19,2.62,15,362,5.26,32.9,21939,722,16.3,2.97,1020,97.9,1222,176,0.917,22.5,0.219,63,82.1,422,888
`;

const BULB_ROWS = parse(
  BULB_CSV,
  ['b', 't', 'G', 'c', 'd', 'r', 'A', 'U', 'e', 'ey', 'Ix', 'Iy', 'Zx', 'Zy', '_', '_', '_', 'J'],
  (s) => `${s.b}×${s.t}`,
);

const UNEQUAL_ROWS = parse(
  UNEQUAL_CSV,
  ['size', 'G', 'r1', 'r2', 'A', 'Cx', 'Cy', 'Ix', 'Iy', 'Iu', 'Iv', '_', '_', '_', '_', '_', 'Zx', 'Zy', 'J'],
  (s) => s.size.replace(/x/g, '×'),
  ['Cx', 'Cy'],
).map((r) => {
  const [a, b, t] = dimsOf(r.s.size);
  return { ...r, v: { ...r.v, a, b, t }, s: { ...r.s, a: String(a), b: String(b), t: String(t) } };
});

const EQUAL_ROWS = parse(EQUAL_CSV, ['size', 'G', 'A', 'C', 'I', 'rg', 'Z'], (s) => s.size.replace(/x/g, '×'), ['C', 'rg']).map((r) => {
  const [a, , t] = dimsOf(r.s.size);
  return { ...r, v: { ...r.v, a, t }, s: { ...r.s, a: String(a), t: String(t) } };
});

const CHANNEL_ROWS = parse(
  CHANNEL_CSV,
  ['size', 'G', 'h', 'bf', 'tw', 'tf', 'Cy', 'r', '_', '_', '_', 'Ix', 'Iy', '_', '_', 'Zx', 'Zy', '_', '_', '_', '_', '_', 'J', 'A'],
  // Designation is depth × width × mass, e.g. "300×100×46".
  (s) => s.size.replace(/x/g, '×'),
  ['Cy'],
);

// ---- Families ----

const F = {
  mass: { key: 'G', short: 'Mass', label: 'Mass per length', qty: 'kgm', help: 'Weight of one metre (or foot) of bar.' },
  area: { key: 'A', short: 'Area', label: 'Cross-section area', qty: 'cm2', help: 'How much steel is in the cut face. Carries axial (push/pull) load.' },
} as const satisfies Record<string, Field>;

const I_HELP = 'Second moment of area: how stiff the bar is in bending. Bigger = bends less.';
const Z_HELP = 'Section modulus (I ÷ distance to the far edge): how strong the bar is in bending. Rules check this one.';

export const FAMILIES: Family[] = [
  {
    id: 'bulb',
    name: 'Bulb flat',
    aka: 'HP (Holland profile), bulb plate',
    short: 'Flat bar with a rounded bulb on one edge',
    whatItIs:
      'A flat bar with a rounded bulb rolled along one edge. The bulb puts extra steel far from the plate, which is where it does the most good in bending (like the flange of an I-beam), but with no sharp corners.',
    usedFor:
      'The most common stiffener on many ships: side shell, longitudinal bulkhead, inner hull and deck longitudinals, and frames.',
    why: 'Strong for its weight, easy to weld and paint from both sides, and the round shape sheds water and dirt, which matters in ballast tanks.',
    watch: 'Corrosion often starts on the web just above the weld to the plate and on top of the bulb. Thickness is measured on the web.',
    profile: 'bulb',
    kind: 'catalogue',
    rows: BULB_ROWS,
    depthKey: 'b',
    table: ['b', 't', 'c', 'G', 'A', 'e', 'Ix', 'Zx'],
    fields: [
      { key: 'b', short: 'b', label: 'Height b', qty: 'mm', help: 'Overall height, from the plate edge to the top of the bulb.' },
      { key: 't', short: 't', label: 'Web thickness t', qty: 'mm' },
      { key: 'c', short: 'Bulb c', label: 'Bulb height c', qty: 'mm' },
      { key: 'd', short: 'Bulb d', label: 'Bulb width d', qty: 'mm', help: 'Width across the bulb, including the web.' },
      { key: 'r', short: 'r', label: 'Bulb radius r', qty: 'mm' },
      F.mass,
      F.area,
      { key: 'U', short: 'Surface', label: 'Paint area per length', qty: 'm2m', help: 'Surface to paint per metre (or foot).' },
      { key: 'e', short: 'Centroid', label: 'Centroid from plate edge', qty: 'mm', help: 'Height of the balance point above the edge that is welded to the plate.' },
      { key: 'Ix', short: 'I', label: 'Second moment of area Ix', qty: 'cm4', help: I_HELP },
      { key: 'Zx', short: 'Modulus', label: 'Section modulus Wx (smaller)', qty: 'cm3', help: Z_HELP },
      { key: 'Iy', short: 'Iy', label: 'Second moment of area Iy (sideways)', qty: 'cm4' },
      { key: 'J', short: 'J', label: 'Torsion constant J', qty: 'cm4', help: 'How hard the bar is to twist.' },
    ],
    axes: 'x-x is the bending axis parallel to the plate. Wx is the smaller modulus, at the plate edge.',
    source: {
      publisher: 'Corus Special Profiles (now British Steel)',
      title: 'Bulb flats for plate stiffening: Dimensions and properties',
      standard: 'Sizes and tolerances to BS EN 10067:1997',
      url: 'https://moodle2.units.it/pluginfile.php/550170/mod_resource/content/0/Bulbflat.pdf',
      note: 'All 59 sizes in the table. Other mills (e.g. ArcelorMittal) roll the same EN 10067 sizes.',
    },
  },
  {
    id: 'unequal',
    name: 'Unequal angle',
    aka: 'L-bar, angle bar, L-profile',
    short: 'L shape, one long leg and one short leg',
    whatItIs:
      'An L shape with one long leg and one short leg. On a ship the long leg (the web) is welded to the plate and the short leg (the flange) sits at the free edge.',
    usedFor: 'Longitudinals and frames that need more strength than a bulb flat, e.g. bilge and hopper longitudinals, and deck longitudinals on smaller ships.',
    why: 'The flange gives more bending strength for the steel used. But it is lopsided, so under load it likes to twist over sideways ("trip"). That is why tripping brackets are fitted.',
    watch: 'Water and scale collect in the corner between web and flange, and the thin flange edge wears quickly.',
    profile: 'L',
    kind: 'catalogue',
    rows: UNEQUAL_ROWS,
    depthKey: 'a',
    table: ['a', 'b', 't', 'G', 'A', 'Cx', 'Ix', 'Zx', 'Iv'],
    fields: [
      { key: 'a', short: 'A', label: 'Long leg A', qty: 'mm' },
      { key: 'b', short: 'B', label: 'Short leg B', qty: 'mm' },
      { key: 't', short: 't', label: 'Thickness t', qty: 'mm' },
      { key: 'r1', short: 'r1', label: 'Root radius r1', qty: 'mm' },
      { key: 'r2', short: 'r2', label: 'Toe radius r2', qty: 'mm' },
      F.mass,
      F.area,
      { key: 'Cx', short: 'Cx', label: 'Centroid from back of short leg (Cx)', qty: 'mm', help: 'Distance along the long leg to the balance point.' },
      { key: 'Cy', short: 'Cy', label: 'Centroid from back of long leg (Cy)', qty: 'mm' },
      { key: 'Ix', short: 'Ix', label: 'Second moment of area Ix', qty: 'cm4', help: I_HELP },
      { key: 'Zx', short: 'Zx', label: 'Section modulus Zx', qty: 'cm3', help: Z_HELP },
      { key: 'Iy', short: 'Iy', label: 'Second moment of area Iy', qty: 'cm4' },
      { key: 'Zy', short: 'Zy', label: 'Section modulus Zy', qty: 'cm3' },
      { key: 'Iu', short: 'Iu', label: 'Second moment of area Iu (strongest)', qty: 'cm4' },
      { key: 'Iv', short: 'Iv', label: 'Second moment of area Iv (weakest)', qty: 'cm4', help: 'An angle bends most easily about this tilted axis. It matters for buckling.' },
      { key: 'J', short: 'J', label: 'Torsion constant J', qty: 'cm4', help: 'How hard the bar is to twist.' },
    ],
    axes: 'x-x is parallel to the short leg, y-y parallel to the long leg; u-u and v-v are the tilted principal axes.',
    source: {
      publisher: 'Murray Steel Products',
      title: 'Unequal angles: dimensions and properties',
      standard: 'BS EN 10056-1:1999',
      url: 'https://www.murraysteelproducts.com/offers/structural/unequal-angles',
      note: 'The 21 sizes from 100×65 up to 200×150. The standard has smaller sizes too.',
    },
  },
  {
    id: 'equal',
    name: 'Equal angle',
    aka: 'L-bar, angle bar',
    short: 'L shape, both legs the same',
    whatItIs: 'An L shape with both legs the same length.',
    usedFor:
      'Smaller stiffeners and frames, edge stiffening on brackets and openings, and outfitting steel such as foundations, platforms and pipe supports.',
    why: 'Cheap, easy to buy and easy to cut. For hull longitudinals an unequal angle or bulb flat usually gives more strength for the weight.',
    watch: 'Like all angles, the inside corner traps water and the bar can trip (twist) if it is tall and unsupported.',
    profile: 'L',
    kind: 'catalogue',
    rows: EQUAL_ROWS,
    depthKey: 'a',
    table: ['a', 't', 'G', 'A', 'C', 'I', 'Z'],
    fields: [
      { key: 'a', short: 'A', label: 'Leg A', qty: 'mm' },
      { key: 't', short: 't', label: 'Thickness t', qty: 'mm' },
      F.mass,
      F.area,
      { key: 'C', short: 'C', label: 'Centroid from back of leg (C)', qty: 'mm' },
      { key: 'I', short: 'I', label: 'Second moment of area (x-x = y-y)', qty: 'cm4', help: I_HELP },
      { key: 'Z', short: 'Z', label: 'Section modulus (x-x = y-y)', qty: 'cm3', help: Z_HELP },
      { key: 'rg', short: 'r', label: 'Radius of gyration', qty: 'mm', help: 'Used in column buckling checks: √(I ÷ area).' },
    ],
    axes: 'x-x and y-y are parallel to the legs. Both give the same values for an equal angle.',
    source: {
      publisher: 'Murray Steel Products',
      title: 'Equal angles: dimensions and properties',
      standard: 'BS EN 10056-1:1999',
      url: 'https://www.murraysteelproducts.com/offers/structural/equal-angles',
      note: 'The 29 sizes from 50×50 up to 200×200. Root radii are not listed, so the drawing shows them approximately.',
    },
  },
  {
    id: 'channel',
    name: 'Channel',
    aka: 'PFC (parallel flange channel), C-section, U-section',
    short: '[ shape: a web with two flanges',
    whatItIs: 'A [ shape: a deep web with a flange at each edge, both on the same side.',
    usedFor:
      'Mostly secondary and outfitting steel: machinery and equipment foundations, platforms and walkways, hatch cover and deckhouse stiffening, and framing on small craft.',
    why: 'Strong and stiff with one flat back face to bolt or weld against. Not usual for hull longitudinals: the second flange is hard to weld, paint and inspect inside a tank.',
    watch: 'Water lies in the channel if it is fitted open-side up.',
    kind: 'catalogue',
    rows: CHANNEL_ROWS,
    depthKey: 'h',
    table: ['h', 'bf', 'tw', 'tf', 'G', 'A', 'Ix', 'Zx'],
    fields: [
      { key: 'h', short: 'h', label: 'Depth h', qty: 'mm' },
      { key: 'bf', short: 'b', label: 'Flange width b', qty: 'mm' },
      { key: 'tw', short: 'tw', label: 'Web thickness tw', qty: 'mm' },
      { key: 'tf', short: 'tf', label: 'Flange thickness tf', qty: 'mm' },
      { key: 'r', short: 'r', label: 'Root radius r', qty: 'mm' },
      F.mass,
      F.area,
      { key: 'Cy', short: 'Cy', label: 'Centroid from back of web (Cy)', qty: 'mm' },
      { key: 'Ix', short: 'Ix', label: 'Second moment of area Ix', qty: 'cm4', help: I_HELP },
      { key: 'Zx', short: 'Zx', label: 'Section modulus Zx', qty: 'cm3', help: Z_HELP },
      { key: 'Iy', short: 'Iy', label: 'Second moment of area Iy', qty: 'cm4' },
      { key: 'Zy', short: 'Zy', label: 'Section modulus Zy', qty: 'cm3' },
      { key: 'J', short: 'J', label: 'Torsion constant J', qty: 'cm4', help: 'How hard the bar is to twist.' },
    ],
    axes: 'x-x is the strong axis (bending the web along its depth). Size name = depth × width × mass per metre.',
    source: {
      publisher: 'Murray Steel Products',
      title: 'Parallel flange channels: dimensions and properties',
      standard: 'BS 4-1:2005',
      url: 'https://www.murraysteelproducts.com/offers/structural/parallel-flange-channels',
      note: 'All 16 UK sizes. Other countries use similar channels (e.g. UPE to EN 10365).',
    },
  },
  {
    id: 'flat',
    name: 'Flat bar',
    aka: 'FB, flat',
    short: 'Plain rectangle, cut from plate',
    whatItIs: 'A plain rectangular bar, usually cut in strips from plate, so any height and thickness can be made.',
    usedFor: 'Light stiffeners, face flats on the edges of web frames and girders, buckling stiffeners on webs and brackets, and collar plates.',
    why: 'Simplest and cheapest. But it is weak in bending for its weight, and a tall thin flat bar buckles sideways, so class rules limit its height for a given thickness.',
    watch: 'Thin flat bars lose a large share of their strength to a little corrosion.',
    kind: 'calculated',
    rows: [],
    table: [],
    fields: [],
  },
  {
    id: 'tbar',
    name: 'T-bar',
    aka: 'Built-up T, fabricated T, tee',
    short: 'Web plate + flange plate, welded',
    whatItIs: 'A web plate with a flange plate welded across its free edge, making a T. Built from plate, so any size can be made. Some are cut from rolled I-beams.',
    usedFor: 'Deck and bottom longitudinals on large tankers and bulk carriers, and the face plates of girders and web frames.',
    why: 'Symmetric, so it twists less than an angle, and the flange is far from the plate: the most efficient shape for big bending loads.',
    watch: 'The web-to-flange and web-to-plate welds, and the flange edges.',
    profile: 'T',
    kind: 'calculated',
    rows: [],
    table: [],
    fields: [],
  },
];

export const FAMILY_BY_ID = Object.fromEntries(FAMILIES.map((f) => [f.id, f])) as Record<FamilyId, Family>;

export const fieldOf = (f: Family, key: string) => f.fields.find((x) => x.key === key)!;

// ---- Search across the catalogue ----

const norm = (s: string) => s.toLowerCase().replace(/[×*x]/g, 'x').replace(/\s+/g, '');

export interface SizeHit {
  family: Family;
  row: SectionRow;
}

/** "200x10", "200 × 10", "200" all work. Matches from the start of each size. */
export function findSizes(q: string, limit = 20): SizeHit[] {
  const n = norm(q);
  if (!n || !/\d/.test(n)) return [];
  const out: SizeHit[] = [];
  for (const family of FAMILIES)
    for (const row of family.rows) if (norm(row.name).startsWith(n)) out.push({ family, row });
  return out.slice(0, limit);
}

// ---- Calculated sections (flat bar, T-bar) ----

export const STEEL_DENSITY = 7.85; // t/m³ = g/cm³

export interface TeeProps {
  /** cm² */
  A: number;
  /** kg/m */
  G: number;
  /** mm, centroid above the edge welded to the plate */
  e: number;
  /** cm⁴ */
  I: number;
  /** cm³, at the flange (top) */
  Ztop: number;
  /** cm³, at the plate edge */
  Zplate: number;
}

/** Web hw × tw on the plate, flange bf × tf on top (bf = tf = 0 for a flat bar). All mm. */
export function teeProps(hw: number, tw: number, bf: number, tf: number): TeeProps {
  const A1 = hw * tw;
  const A2 = bf * tf;
  const A = A1 + A2; // mm²
  const H = hw + tf;
  const e = A > 0 ? (A1 * (hw / 2) + A2 * (hw + tf / 2)) / A : 0;
  const I = (tw * hw ** 3) / 12 + A1 * (hw / 2 - e) ** 2 + (bf * tf ** 3) / 12 + A2 * (hw + tf / 2 - e) ** 2; // mm⁴
  return {
    A: A / 100,
    G: (A / 100) * STEEL_DENSITY * 0.1,
    e,
    I: I / 1e4,
    Ztop: H - e > 0 ? I / 1e3 / (H - e) : NaN,
    Zplate: e > 0 ? I / 1e3 / e : NaN,
  };
}
