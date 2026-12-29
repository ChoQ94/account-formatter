import { describe, expect, it } from 'vitest';
import { format, selfFormat } from '../src/format.js';

describe('format', () => {
  it('formats with explicit groups', () => {
    expect(format('12345678', { groups: [3, 5] })).toBe('123-45678');
    expect(format('12345678', { groups: [3, 5], separator: ' ' })).toBe('123 45678');
  });

  it('formats by bank when the length matches a pattern', () => {
    expect(format('3333011234567', { bank: 'kakao' })).toBe('3333-01-1234567');
    expect(format('110123456789', { bank: 'shinhan' })).toBe('110-123-456789');
  });

  it('resolves banks by alias and code', () => {
    expect(format('123456789012', { bank: '국민' })).toBe('123456789012'); // 12 digits: no kb pattern
    expect(format('12345678901234', { bank: '004' })).toBe('123456-78-901234');
  });

  it('explicit groups override the bank lookup', () => {
    expect(format('3333011234567', { bank: 'kakao', groups: [4, 9] })).toBe('3333-011234567');
  });

  it('returns clean digits when no pattern matches the length', () => {
    expect(format('123', { bank: 'shinhan' })).toBe('123');
  });

  it('formats current-format banks sourced from Namu Wiki', () => {
    expect(format('100012340000', { bank: 'toss' })).toBe('1000-1234-0000'); // 12 → 4-4-4
    expect(format('12345678901', { bank: 'sc' })).toBe('123-45-678901'); // 11 → 3-2-6
    expect(format('12345678901001', { bank: 'ibk' })).toBe('123-456789-01-001'); // 14 → 3-6-2-3
    expect(format('123456789012', { bank: 'ibk' })).toBe('123-45-6789012'); // 12 → 3-2-7
  });

  it('returns clean digits for unknown banks and unverified (empty-pattern) banks', () => {
    expect(format('1000123456', { bank: 'nope' })).toBe('1000123456'); // unknown
    expect(format('1000123456', { bank: 'kdb' })).toBe('1000123456'); // known, patterns: []
  });

  it('strips existing formatting before regrouping', () => {
    expect(format('3333-01-1234567', { bank: 'kakao' })).toBe('3333-01-1234567');
  });

  it('handles leftover digits past the declared groups', () => {
    expect(format('123456789', { groups: [3, 3] })).toBe('123-456-789');
  });

  it('ignores invalid groups instead of duplicating or dropping digits', () => {
    for (const groups of [
      [-3, 5],
      [3, -1, 4],
      [Number.NaN, 3],
      [3, Number.NaN, 3],
      [2.5, 3],
    ]) {
      expect(format('123456789', { groups }), String(groups)).toBe('123456789');
    }
    // Ignored groups fall through to the bank pattern, like an empty list does.
    expect(format('110123456789', { bank: 'shinhan', groups: [-1] })).toBe('110-123-456789');
  });

  it('skips zero-sized groups', () => {
    expect(format('123456789', { groups: [3, 0, 6] })).toBe('123-456789');
  });

  it('never throws on wrongly-typed options from untyped callers', () => {
    const untyped = format as (value: unknown, options?: unknown) => string;
    expect(untyped('110123456789', null)).toBe('110123456789');
    expect(untyped('110123456789', { bank: 88 })).toBe('110123456789');
    expect(untyped('110123456789', { groups: { length: 2 } })).toBe('110123456789');
    expect(untyped('110123456789', { bank: 'shinhan', separator: null })).toBe('110-123-456789');
  });

  it('groups full-width digits like ASCII ones', () => {
    expect(format('１１０１２３４５６７８９', { bank: 'shinhan' })).toBe('110-123-456789');
  });

  it('returns empty string for empty input', () => {
    expect(format('', { bank: 'kakao' })).toBe('');
    expect(format(null)).toBe('');
  });
});

describe('selfFormat', () => {
  it('groups digits with the given sizes', () => {
    expect(selfFormat('123456789', [3, 2, 4])).toBe('123-45-6789');
  });

  it('puts extra digits into a final trailing group (+@)', () => {
    expect(selfFormat('1234567890', [3, 2, 4])).toBe('123-45-6789-0');
    expect(selfFormat('1234567890123', [3, 2, 4])).toBe('123-45-6789-0123');
  });

  it('stops early when there are too few digits', () => {
    expect(selfFormat('12345', [3, 2, 4])).toBe('123-45');
  });

  it('strips non-digits before grouping', () => {
    expect(selfFormat('123-456-789', [3, 2, 4])).toBe('123-45-6789');
  });

  it('honors a custom separator', () => {
    expect(selfFormat('123456789', [3, 2, 4], ' ')).toBe('123 45 6789');
  });

  it('returns empty string for empty input', () => {
    expect(selfFormat('', [3, 2, 4])).toBe('');
    expect(selfFormat(null, [3, 2, 4])).toBe('');
  });

  it('returns clean digits when groups is empty', () => {
    expect(selfFormat('123456789', [])).toBe('123456789');
  });
});
