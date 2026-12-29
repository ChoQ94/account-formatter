import type { BankEntry } from '../types.js';

/**
 * Korean bank registry.
 *
 * Data provenance (read before trusting a grouping):
 * - `code`  — 3-digit 금융결제원 (KFTC) standard institution code. Official and
 *   verifiable. Stable across the industry.
 * - `name` / `nameEn` — current institution names.
 * - `patterns` — account-number *display* groupings for the **current (현행)**
 *   account format. Korea has no official, published, machine-readable spec for
 *   where dashes go, and formats vary by account vintage within a single bank.
 *   These are commonly-observed conventions, tagged with `confidence` + `source`.
 *
 * The current groupings below are cross-referenced against the community-edited
 * Namu Wiki "계좌번호" article (https://namu.wiki/w/계좌번호, as of 2024-12-31),
 * which catalogs each institution's current and legacy formats. Namu Wiki is a
 * `community` source — useful corroboration, not an authority — so groupings
 * sourced from it are tagged `source: 'community'` at `confidence: 'medium'`.
 *
 * Policy (enforced by tests): a grouping is only asserted when `confidence` is
 * `medium` or `high`. `low`-confidence banks ship with an empty `patterns` list
 * so that `format()` returns clean digits instead of a possibly-wrong grouping.
 * Only the **current** format is asserted — legacy (구계좌) groupings of merged
 * or pre-modernization accounts are intentionally not asserted (they fall back
 * to clean digits).
 *
 * Corrections welcome — see CONTRIBUTING.md for how to verify and add a bank.
 */
export const BANKS: readonly BankEntry[] = [
  {
    slug: 'kakao',
    name: '카카오뱅크',
    nameEn: 'KakaoBank',
    code: '090',
    aliases: ['kakaobank', '카카오'],
    patterns: [{ length: 13, groups: [4, 2, 7] }],
    confidence: 'high',
    source: 'observed',
    note: 'Very consistent (internet bank), e.g. 3333-01-1234567.',
  },
  {
    slug: 'shinhan',
    name: '신한은행',
    nameEn: 'Shinhan Bank',
    code: '088',
    aliases: ['신한'],
    patterns: [{ length: 12, groups: [3, 3, 6] }],
    confidence: 'medium',
    source: 'observed',
    note: 'Current: 110-123-456789 (12-digit). Legacy 조흥/구신한 11-digit (3-2-6) not asserted.',
  },
  {
    slug: 'kb',
    name: 'KB국민은행',
    nameEn: 'KB Kookmin Bank',
    code: '004',
    aliases: ['kookmin', '국민', '국민은행'],
    patterns: [{ length: 14, groups: [6, 2, 6] }],
    confidence: 'medium',
    source: 'observed',
    note: 'Current: 123456-78-901234 (14-digit). Legacy 주택은행/구국민 ranges differ.',
  },
  {
    slug: 'woori',
    name: '우리은행',
    nameEn: 'Woori Bank',
    code: '020',
    aliases: ['우리'],
    patterns: [{ length: 13, groups: [4, 3, 6] }],
    confidence: 'medium',
    source: 'observed',
    note: 'Current: 1002-123-456789 (13-digit). Merged-bank (상업/한일/평화) legacy ranges differ.',
  },
  {
    slug: 'hana',
    name: '하나은행',
    nameEn: 'Hana Bank',
    code: '081',
    aliases: ['keb', '하나', 'keb하나'],
    patterns: [{ length: 14, groups: [3, 6, 5] }],
    confidence: 'medium',
    source: 'observed',
    note: 'Current: 123-456789-12345 (14-digit). Legacy 외환/서울 ranges differ.',
  },
  {
    slug: 'nh',
    name: 'NH농협은행',
    nameEn: 'NongHyup Bank',
    code: '011',
    aliases: ['nonghyup', '농협', '농협은행'],
    patterns: [{ length: 13, groups: [3, 4, 4, 2] }],
    confidence: 'medium',
    source: 'observed',
    note: 'Current: 302-1234-5678-91 (13-digit). 단위농협 / legacy ranges differ.',
  },
  // --- current format sourced from Namu Wiki (community), medium confidence ---
  {
    slug: 'ibk',
    name: 'IBK기업은행',
    nameEn: 'Industrial Bank of Korea',
    code: '003',
    aliases: ['기업', '기업은행'],
    patterns: [
      { length: 14, groups: [3, 6, 2, 3] },
      { length: 12, groups: [3, 2, 7] },
    ],
    confidence: 'medium',
    source: 'community',
    note: 'Current: 123-456789-01-001 (14-digit) and XXX-YY-ZZZZZZC (12-digit).',
  },
  {
    slug: 'toss',
    name: '토스뱅크',
    nameEn: 'Toss Bank',
    code: '092',
    aliases: ['tossbank', '토스'],
    patterns: [{ length: 12, groups: [4, 4, 4] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current: 1000-0000-0000 style (12-digit, YYYZ-ZZZZ-ZZZC).',
  },
  {
    slug: 'kbank',
    name: '케이뱅크',
    nameEn: 'KBank',
    code: '089',
    aliases: ['k뱅크', '케이뱅크'],
    patterns: [{ length: 12, groups: [3, 3, 6] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current: YYY-YNN-NNZZZZ (12-digit). Other product types differ.',
  },
  {
    slug: 'kdb',
    name: 'KDB산업은행',
    nameEn: 'Korea Development Bank',
    code: '002',
    aliases: ['산업', '산업은행'],
    patterns: [{ length: 14, groups: [3, 4, 4, 3] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current: YYY-ZZZZ-ZZZC-XXX (14-digit). Legacy 11-digit (3-2-6) differs.',
  },
  {
    slug: 'sc',
    name: 'SC제일은행',
    nameEn: 'Standard Chartered Korea',
    code: '023',
    aliases: ['제일', 'standardchartered'],
    patterns: [{ length: 11, groups: [3, 2, 6] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current: XXX-YY-ZZZZZC (11-digit). Virtual accounts are 14-digit.',
  },
  {
    slug: 'citi',
    name: '한국씨티은행',
    nameEn: 'Citibank Korea',
    code: '027',
    aliases: ['씨티', 'citibank'],
    patterns: [{ length: 13, groups: [3, 5, 3, 2] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current personal: XXX-ZZZZZ-YYC-ZZ (13-digit). Corporate/legacy 한미 differ.',
  },
  {
    slug: 'suhyup',
    name: '수협은행',
    nameEn: 'Suhyup Bank',
    code: '007',
    aliases: ['수협'],
    patterns: [{ length: 12, groups: [4, 4, 4] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current: YYYZ-ZZZZ-ZZZC (12-digit). Legacy 11-digit (3-2-5-1) differs.',
  },
  // --- known bank + official code, grouping intentionally not asserted ---
  {
    slug: 'epost',
    name: '우체국예금',
    nameEn: 'Korea Post',
    code: '071',
    aliases: ['우체국', 'post'],
    patterns: [],
    confidence: 'low',
    source: 'community',
    note: 'Multiple competing current formats (14/13/12-digit) since the 2023 migration — no single grouping asserted.',
  },
];
