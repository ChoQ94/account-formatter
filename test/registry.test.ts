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
});
