import { describe, expect, it } from 'vitest';
import { mask } from '../src/mask.js';

describe('mask', () => {
  it('reveals the last 4 digits by default', () => {
    expect(mask('110123456789')).toBe('********6789');
  });

  it('preserves separators in place', () => {
    // 12 digits, end window 4 → only the trailing 6789 is visible inside the last group.
    expect(mask('110-123-456789')).toBe('***-***-**6789');
    // end window 6 lands on the group boundary.
    expect(mask('110-123-456789', [0, 6])).toBe('***-***-456789');
  });

  it('honours a custom end window and char', () => {
    expect(mask('110123456789', [0, 2], '•')).toBe('••••••••••89');
  });

  it('can reveal leading digits too', () => {
    expect(mask('110123456789', [3, 2])).toBe('110*******89');
  });

  it('masks every digit when the default window would reveal the whole number', () => {
    expect(mask('1')).toBe('*');
    expect(mask('1234')).toBe('****');
    expect(mask('12-34')).toBe('**-**');
    expect(mask('12345')).toBe('*2345'); // one digit more than the window: normal masking
  });

  it('masks every digit when an explicit window would reveal the whole number', () => {
    expect(mask('110-123', [10, 0])).toBe('***-***');
    expect(mask('110-123', [3, 3])).toBe('***-***'); // exactly covers
    expect(mask('110-123', [4, 4])).toBe('***-***'); // overlaps
    expect(mask('110-123', [3, 2])).toBe('110-*23'); // one digit short of covering
    expect(mask('110123456789', [0, Number.POSITIVE_INFINITY])).toBe('************');
    expect(mask('1234', [0, 4], '•')).toBe('••••');
  });

  it('counts digits, not characters, when deciding whether the window covers everything', () => {
    expect(mask('1-2-3-4')).toBe('*-*-*-*');
    expect(mask('신한 1234')).toBe('신한 ****');
    expect(mask('１２３４')).toBe('****');
    expect(mask('---')).toBe('---');
  });

  it('masks every digit when both windows are 0', () => {
    expect(mask('1234', [0, 0])).toBe('****');
  });

  it('clamps negative window values to 0', () => {
    expect(mask('1234', [0, -5])).toBe('****');
  });

  it('accepts numbers and nullish input', () => {
    expect(mask(110123456789)).toBe('********6789');
    expect(mask(null)).toBe('');
    expect(mask(undefined)).toBe('');
  });

  it('masks full-width digits instead of leaking them', () => {
    expect(mask('１１０１２３４５６７８９')).toBe('********6789');
    expect(mask('１１０-123-456789')).toBe('***-***-**6789');
  });

  it('rounds fractional windows down so they never reveal an extra digit', () => {
    expect(mask('110123456789', [2.5, 0])).toBe('11**********');
    expect(mask('110123456789', [0, 2.5])).toBe('**********89');
  });

  it('treats a NaN window size as 0', () => {
    expect(mask('1234', [Number.NaN, Number.NaN])).toBe('****');
    expect(mask('1234', [Number.NaN, 20])).toBe('****');
  });

  it('returns empty string for numbers that cannot hold an account number exactly', () => {
    expect(mask(1e21)).toBe('');
  });

  it('does not throw or reveal extra digits on a wrongly-typed window', () => {
    const untyped = mask as (value: unknown, range?: unknown) => string;
    expect(untyped('110123456789', null)).toBe('********6789'); // default window
    expect(untyped('110123456789', 4)).toBe('************'); // not a pair: mask everything
  });

  it('repeats a multi-character mask once per digit', () => {
    expect(mask('110-123', [0, 2], '[]')).toBe('[][][]-[]23');
  });
});
