import { describe, expect, it } from 'vitest';
import { format } from '../src/format.js';
import { BANKS } from '../src/registry.js';

const DIGITS = '12345678901234567890';

/**
 * Expected output per institution, written out by hand rather than derived from the
 * registry, so an accidental edit to the data fails here.
 */
const EXPECTED: Record<string, { code: string; formatted: string[] }> = {
  kakao: { code: '090', formatted: ['1234-56-7890123'] },
  shinhan: { code: '088', formatted: ['123-456-789012'] },
  kb: { code: '004', formatted: ['123456-78-901234'] },
  woori: { code: '020', formatted: ['1234-567-890123'] },
  hana: { code: '081', formatted: ['123-456789-01234'] },
  nh: { code: '011', formatted: ['123-4567-8901-23'] },
  ibk: { code: '003', formatted: ['123-456789-01-234', '123-45-6789012'] },
  toss: { code: '092', formatted: ['1234-5678-9012'] },
  kbank: { code: '089', formatted: ['123-456-789012'] },
  kdb: { code: '002', formatted: [] },
  sc: { code: '023', formatted: ['123-45-678901'] },
  citi: { code: '027', formatted: ['123-45678-901-23'] },
  suhyup: { code: '007', formatted: ['1234-5678-9012'] },
  epost: { code: '071', formatted: ['123456-78-901234'] },
  kis: { code: '243', formatted: ['12345678-90'] },
  imsec: { code: '262', formatted: ['1234-5678-90'] },
  kbsec: { code: '218', formatted: ['123-456-789'] },
};

const digitCount = (s: string) => s.replace(/\D/g, '').length;

it('the table covers exactly the registered institutions', () => {
  expect(Object.keys(EXPECTED).sort()).toEqual(BANKS.map((b) => b.slug).sort());
});

describe.each(BANKS.map((bank) => [bank.slug, bank] as const))('%s', (slug, bank) => {
  const { code, formatted } = EXPECTED[slug] ?? { code: '', formatted: [] };
  const names = [slug, code, bank.name, bank.nameEn, ...(bank.aliases ?? [])];
  const keys = names.flatMap((name) => [name, name.toUpperCase(), ` ${name}\n`]);

  it('formats every registered pattern, through every lookup key', () => {
    expect(bank.patterns).toHaveLength(formatted.length);
    for (const expected of formatted) {
      const input = DIGITS.slice(0, digitCount(expected));
      for (const key of keys) expect(format(input, { bank: key }), key).toBe(expected);
    }
  });

  it('returns clean digits for every other length', () => {
    const known = formatted.map(digitCount);
    for (let length = 1; length <= DIGITS.length; length++) {
      if (known.includes(length)) continue;
      const input = DIGITS.slice(0, length);
      expect(format(input, { bank: code }), `${length} digits`).toBe(input);
    }
  });
});
