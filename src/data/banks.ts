import type { BankEntry } from '../types.js';

/**
 * Korean bank and securities-firm registry. `type` tells the two apart.
 *
 * Data provenance (read before trusting a grouping):
 * - `code`  — 3-digit 금융결제원 (KFTC) standard institution code. Official and
 *   verifiable. Codes and account lengths were checked against KFTC's
 *   「참가기관별 CMS 계좌번호 체계」 dated 2026-12-07
 *   (https://www.cmsedi.or.kr/cms/board/workdata/view/1031).
 * - `name` / `nameEn` — current institution names.
 * - `patterns` — account-number *display* groupings for the **current (현행)**
 *   account format. Korea has no official, published, machine-readable spec for
 *   where dashes go (the KFTC table separates fields such as branch and serial,
 *   which is not always how a bank prints the number), and formats vary by account vintage within a single bank.
 *   These are commonly-observed conventions, tagged with `confidence` + `source`.
 *
 * The current bank groupings below are also cross-referenced against the community-edited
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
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
    type: 'bank',
    name: '케이뱅크',
    nameEn: 'KBank',
    code: '089',
    aliases: ['k뱅크'],
    patterns: [{ length: 12, groups: [3, 3, 6] }],
    confidence: 'high',
    source: 'official',
    note: 'The KFTC table states "포맷 : 3-3-6" for 12-digit accounts. Virtual accounts (10/13/14-digit) not asserted.',
  },
  {
    slug: 'kdb',
    type: 'bank',
    name: 'KDB산업은행',
    nameEn: 'Korea Development Bank',
    code: '002',
    aliases: ['산업', '산업은행'],
    patterns: [],
    confidence: 'low',
    source: 'community',
    note: 'Current accounts are 14-digit, but sources disagree on the grouping (3-8-3 vs 3-4-4-3) — not asserted.',
  },
  {
    slug: 'sc',
    type: 'bank',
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
    type: 'bank',
    name: '한국씨티은행',
    nameEn: 'Citibank Korea',
    code: '027',
    aliases: ['씨티', '씨티은행', 'citibank'],
    patterns: [{ length: 13, groups: [3, 5, 3, 2] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current personal: XXX-ZZZZZ-YYC-ZZ (13-digit). Corporate/legacy 한미 differ.',
  },
  {
    slug: 'suhyup',
    type: 'bank',
    name: '수협은행',
    nameEn: 'Suhyup Bank',
    code: '007',
    aliases: ['수협'],
    patterns: [{ length: 12, groups: [4, 4, 4] }],
    confidence: 'medium',
    source: 'community',
    note: 'Current: YYYZ-ZZZZ-ZZZC (12-digit). Legacy 11-digit (3-2-6) not asserted. 수협중앙회 has had its own code, 030, since 2025-11-10; the 수협 alias means this bank (007).',
  },
  {
    slug: 'epost',
    type: 'bank',
    name: '우체국예금',
    nameEn: 'Korea Post',
    code: '071',
    aliases: ['우체국', 'post'],
    patterns: [{ length: 14, groups: [6, 2, 6] }],
    confidence: 'medium',
    source: 'observed',
    note: '14-digit only: 123456-01-123456. The 13-digit form has two structures and the 12-digit form (2023) has no confirmed grouping — not asserted.',
  },
  // --- securities firms: only lengths confirmed by the firm itself and the KFTC table ---
  {
    slug: 'kis',
    type: 'securities',
    name: '한국투자증권',
    nameEn: 'Korea Investment & Securities',
    code: '243',
    aliases: ['한국투자', 'koreainvestment'],
    patterns: [{ length: 10, groups: [8, 2] }],
    confidence: 'medium',
    source: 'official',
    note: '12345678-01 (10-digit) per the firm. 12- and 14-digit forms not asserted.',
  },
  {
    slug: 'imsec',
    type: 'securities',
    name: 'iM증권',
    nameEn: 'iM Securities',
    code: '262',
    aliases: ['아이엠증권'],
    patterns: [{ length: 10, groups: [4, 4, 2] }],
    confidence: 'medium',
    source: 'official',
    note: '1234-5678-11 (10-digit) per the firm; the last two digits are a product code. Not iM뱅크 (031).',
  },
  {
    slug: 'kbsec',
    type: 'securities',
    name: 'KB증권',
    nameEn: 'KB Securities',
    code: '218',
    patterns: [{ length: 9, groups: [3, 3, 3] }],
    confidence: 'medium',
    source: 'official',
    note: 'XXX-XXX-XXX (9-digit) per the firm. The 11-digit form has two structures — not asserted. Not KB국민은행 (004).',
  },
];
