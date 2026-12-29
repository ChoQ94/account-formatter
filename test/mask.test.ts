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

  it('returns the input unchanged when the visible windows cover all digits', () => {
    expect(mask('123', [0, 4])).toBe('123');
    expect(mask('110-123', [10, 0])).toBe('110-123');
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
});
