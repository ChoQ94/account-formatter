export type Confidence = 'high' | 'medium' | 'low';

export type Source = 'official' | 'observed' | 'community';

export interface AccountPattern {
  readonly length: number;
  readonly groups: readonly number[];
}

export interface BankEntry {
  readonly slug: string;
  readonly name: string;
  readonly nameEn: string;
  readonly code: string;
  readonly aliases?: readonly string[];
  readonly patterns: readonly AccountPattern[];
  readonly confidence: Confidence;
  readonly source: Source;
  readonly note?: string;
}

export interface FormatOptions {
  readonly bank?: string;
  readonly separator?: string;
  readonly groups?: readonly number[];
}

export type MaskRange = readonly [start: number, end: number];
