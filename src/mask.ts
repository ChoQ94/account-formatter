import type { MaskRange } from './types.js';

const DIGIT = /\d/;
const DEFAULT_RANGE: MaskRange = [0, 4];

/**
 * @example
 * mask('110123456789') // '********6789'
 * mask('110-123-456789') // '***-***-**6789'
 * mask('110123456789', [0, 2], '•') // '••••••••••89'
 * mask('110123456789', [3, 2]) // '110*******89'
 */
export function mask(
  value: string | number | null | undefined,
  range: MaskRange = DEFAULT_RANGE,
  char: string = '*',
): string {
  if (value === null || value === undefined) return '';

  const source = String(value);
  const keepStart = Math.max(0, range[0]);
  const keepEnd = Math.max(0, range[1]);

  const digitTotal = countDigits(source);
  let seen = 0;
  let out = '';
  for (const ch of source) {
    if (DIGIT.test(ch)) {
      const fromStart = seen;
      const fromEnd = digitTotal - seen;
      const visible = fromStart < keepStart || fromEnd <= keepEnd;
      out += visible ? ch : char;
      seen += 1;
    } else {
      out += ch;
    }
  }
  return out;
}

function countDigits(s: string): number {
  let n = 0;
  for (const ch of s) {
    if (DIGIT.test(ch)) n += 1;
  }
  return n;
}
