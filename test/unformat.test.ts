import { describe, expect, it } from 'vitest';
import { unformat } from '../src/unformat.js';

describe('unformat', () => {
  it('strips dashes and spaces', () => {
    expect(unformat('110-123-456789')).toBe('110123456789');
    expect(unformat('  1002 345 678901 ')).toBe('1002345678901');
  });

  it('accepts numbers', () => {
    expect(unformat(110123456789)).toBe('110123456789');
  });

  it('drops every non-digit, including letters and unicode', () => {
    expect(unformat('계좌 110-123')).toBe('110123');
  });

  it('returns empty string for nullish input', () => {
    expect(unformat(null)).toBe('');
    expect(unformat(undefined)).toBe('');
    expect(unformat('')).toBe('');
  });
});
