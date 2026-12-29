import { describe, expect, it } from 'vitest';
import { BANKS, getBank } from '../src/registry.js';

describe('registry', () => {
  it('looks up banks by slug, code, and alias', () => {
    expect(getBank('shinhan')?.code).toBe('088');
    expect(getBank('088')?.slug).toBe('shinhan');
    expect(getBank('국민')?.slug).toBe('kb');
    expect(getBank('KOOKMIN')?.slug).toBe('kb'); // case-insensitive alias
  });

  it('returns undefined for unknown keys', () => {
    expect(getBank('does-not-exist')).toBeUndefined();
  });

  it('exposes all banks', () => {
    expect(BANKS.length).toBeGreaterThan(0);
  });

  it('every code is a unique 3-digit string', () => {
    const codes = BANKS.map((b) => b.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(code).toMatch(/^\d{3}$/);
  });

  it('every slug is unique', () => {
    const slugs = BANKS.map((b) => b.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('asserts a grouping only when confidence is not low', () => {
    for (const bank of BANKS) {
      if (bank.confidence === 'low') {
        expect(bank.patterns).toHaveLength(0);
      }
    }
  });

  it('every declared pattern sums to its length', () => {
    for (const bank of BANKS) {
      for (const p of bank.patterns) {
        const sum = p.groups.reduce((a, b) => a + b, 0);
        expect(sum, `${bank.slug} length ${p.length}`).toBe(p.length);
      }
    }
  });

  it('no lookup key (slug, code, name or alias) points at two institutions', () => {
    const owner = new Map<string, string>();
    for (const bank of BANKS) {
      for (const key of [bank.slug, bank.code, bank.name, bank.nameEn, ...(bank.aliases ?? [])]) {
        const normalized = key.trim().toLowerCase();
        expect(owner.get(normalized) ?? bank.slug, key).toBe(bank.slug);
        owner.set(normalized, bank.slug);
      }
    }
  });

  it('no bank declares two patterns of the same length', () => {
    // format() picks by length alone, so a second one would be silently ignored.
    for (const bank of BANKS) {
      const lengths = bank.patterns.map((p) => p.length);
      expect(new Set(lengths).size, bank.slug).toBe(lengths.length);
    }
  });

  it.each([
    ['신한은행', 'shinhan'],
    ['우리은행', 'woori'],
    ['하나은행', 'hana'],
    ['카카오뱅크', 'kakao'],
    ['토스뱅크', 'toss'],
    ['수협은행', 'suhyup'],
    ['수협', 'suhyup'],
    ['씨티은행', 'citi'],
    ['한국씨티은행', 'citi'],
    ['KB국민은행', 'kb'],
    ['  kb국민은행 ', 'kb'],
  ])('finds %s by name', (name, slug) => {
    expect(getBank(name)?.slug).toBe(slug);
  });

  it('keeps securities firms apart from banks with a similar name', () => {
    expect(getBank('KB')).toMatchObject({ code: '004', type: 'bank' });
    expect(getBank('KB국민은행')).toMatchObject({ code: '004', type: 'bank' });
    expect(getBank('KB증권')).toMatchObject({ code: '218', type: 'securities' });
    expect(getBank('iM증권')).toMatchObject({ code: '262', type: 'securities' });
    // iM뱅크 (031) is not registered, so it must not resolve to iM증권.
    for (const key of ['iM', 'iM뱅크', '아이엠뱅크', '031'])
      expect(getBank(key), key).toBeUndefined();
  });

  it('does not guess a code that lost its leading zero', () => {
    for (const key of ['4', '04', '88', '']) expect(getBank(key), key).toBeUndefined();
  });
});
