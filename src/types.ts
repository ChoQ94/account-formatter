export type Confidence = 'high' | 'medium' | 'low';

export type Source = 'official' | 'observed' | 'community';

export type InstitutionType = 'bank' | 'securities';

export interface AccountPattern {
  readonly length: number;
  readonly groups: readonly number[];
}

/** A registered bank or securities firm; see `type`. */
export interface BankEntry {
  readonly slug: string;
  readonly type: InstitutionType;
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
  /**
   * Slug, name, alias, or 3-digit code of a bank or securities firm. Case and
   * surrounding spaces are ignored; unknown values fall back to clean digits.
   */
  readonly bank?: string;
  /** Placed between groups. Default `'-'`. */
  readonly separator?: string;
  /** Explicit group sizes; overrides `bank`. Ignored unless all are non-negative integers. */
  readonly groups?: readonly number[];
}

/** How many leading / trailing digits stay visible. Fractions round down; negatives count as 0. If both together cover every digit, all are masked. */
export type MaskRange = readonly [start: number, end: number];
