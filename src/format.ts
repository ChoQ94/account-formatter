import { getBank } from './registry.js';
import type { FormatOptions } from './types.js';
import { unformat } from './unformat.js';

const DEFAULT_SEPARATOR = '-';

function applyGroups(digits: string, groups: readonly number[], separator: string): string {
  const parts: string[] = [];
  let i = 0;
  for (const size of groups) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + size));
    i += size;
  }
  if (i < digits.length) parts.push(digits.slice(i));
  return parts.filter((p) => p.length > 0).join(separator);
}

/** `slice` would repeat or drop digits for a negative, fractional or NaN size. */
function isUsableGroups(groups: unknown): groups is readonly number[] {
  return (
    Array.isArray(groups) &&
    groups.length > 0 &&
    groups.every((size) => Number.isInteger(size) && size >= 0)
  );
}

/**
 * Format an account number for display. Cosmetic only: uses `groups`, else a
 * known `bank` pattern of the same length, else returns clean digits. It never
 * guesses a grouping and never throws on a bad option.
 *
 * @example
 * format('3333011234567', { bank: 'kakao' }) // '3333-01-1234567'
 * format('12345678', { groups: [3, 5] }) // '123-45678'
 * format('1000123456', { bank: 'unknown' }) // '1000123456'
 */
export function format(
  value: string | number | null | undefined,
  options: FormatOptions = {},
): string {
  // Untyped JS callers can pass null here, which default values do not cover.
  const { bank, groups } = options ?? {};
  const separator = options?.separator ?? DEFAULT_SEPARATOR;
  const digits = unformat(value);
  if (digits.length === 0) return '';

  if (isUsableGroups(groups)) {
    return applyGroups(digits, groups, separator);
  }

  if (typeof bank === 'string') {
    const entry = getBank(bank);
    const pattern = entry?.patterns.find((p) => p.length === digits.length);
    if (pattern) {
      return applyGroups(digits, pattern.groups, separator);
    }
  }

  return digits;
}

/**
 * Shorthand for `format(value, { groups, separator })`.
 *
 * @example
 * selfFormat('123456789', [3, 2, 4]) // '123-45-6789'  (9 digits: exact 3-2-4)
 * selfFormat('1234567890123', [3, 2, 4]) // '123-45-6789-0123'  (leftover → extra group)
 * selfFormat('12345', [3, 2, 4]) // '123-45'  (runs out of digits)
 * selfFormat('123456789', [3, 2, 4], ' ') // '123 45 6789'
 */
export function selfFormat(
  value: string | number | null | undefined,
  groups: readonly number[],
  separator: string = DEFAULT_SEPARATOR,
): string {
  return format(value, { groups, separator });
}
