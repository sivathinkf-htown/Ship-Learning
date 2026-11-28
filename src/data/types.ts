// Content model. Every rule must carry a Source so nothing appears on screen

export type ShipTypeId = 'tanker' | 'bulk' | 'container' | 'osv' | 'gas';

export type Construction = 'nonCSR' | 'CSR';

export type PartGroup =
  | 'shell'
  | 'deck'
  | 'hatch'
  | 'innerHull'
  | 'longBhd'
  | 'longitudinals'
  | 'girders'
  | 'webFrames'
  | 'transBhd';

export interface AbsRef {
  /** Item number on the typical transverse section diagram, if it has one. */
  item?: number;
  form: string;
  source: Source;
}

export interface Part {
  id: string;
  name: string;
  group: PartGroup;
  abs?: AbsRef;
  /** Plain-English description of what the part is. */
  whatItIs: string;
  /** What loads it carries / what it connects to. */
  whatItDoes: string;
  /** Everyday engineering comparison. */
  analogy?: string;
  /** 'draft' until a naval architect or surveyor has checked it. */
  status: 'draft' | 'reviewed';
}

export interface Source {
  edition: string;
  paragraph: string;
  table?: string;
  /** Printed page number(s) in the edition, e.g. 14 or "599–600", so you can check your own copy. */
  page?: number | string;
}

export type RuleKind =
  | 'definition'
  | 'wastage-percent'
  | 'csr-net-thickness'
  | 'suspect-area';

export interface Rule {
  id: string;
  title: string;
  kind: RuleKind;
  appliesTo: {
    /** Empty or missing = applies to all parts. */
    partIds?: string[];
    shipTypes?: ShipTypeId[];
    construction?: Construction[];
  };
  value?: number;
  /** Plain-English summary in our own words (never copied rule text). */
  plain: string;
  /** Why the rule exists / why this part behaves this way. */
  why?: string;
  source: Source;
}
