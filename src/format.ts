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

export function format(
  value: string | number | null | undefined,
  options: FormatOptions = {},
): string {
  const { bank, separator = DEFAULT_SEPARATOR, groups } = options;
  const digits = unformat(value);
  if (digits.length === 0) return '';

  if (groups && groups.length > 0) {
    return applyGroups(digits, groups, separator);
  }

  if (bank) {
    const entry = getBank(bank);
    const pattern = entry?.patterns.find((p) => p.length === digits.length);
    if (pattern) {
      return applyGroups(digits, pattern.groups, separator);
    }
  }

  return digits;
}

/**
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
