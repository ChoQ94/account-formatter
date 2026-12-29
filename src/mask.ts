import { normalize } from './normalize.js';
import type { MaskRange } from './types.js';

const DIGIT = /\d/;
const DEFAULT_RANGE: MaskRange = [0, 4];

/**
 * Hide the middle digits, leaving separators and any other text in place.
 *
 * If the visible window would cover every digit (`start + end >= digit count`),
 * all digits are masked instead, so a short number is never shown in full.
 *
 * @example
 * mask('110123456789') // '********6789'
 * mask('110-123-456789') // '***-***-**6789'
 * mask('110123456789', [0, 2], '•') // '••••••••••89'
 * mask('110123456789', [3, 2]) // '110*******89'
 * mask('1234') // '****'  (window covers everything → fully masked)
 */
export function mask(
  value: string | number | null | undefined,
  range: MaskRange = DEFAULT_RANGE,
  char: string = '*',
): string {
  const source = normalize(value);
  const window = range ?? DEFAULT_RANGE;
  const keepStart = toDigitCount(window[0]);
  const keepEnd = toDigitCount(window[1]);

  const digitTotal = countDigits(source);
  const coversAll = keepStart + keepEnd >= digitTotal;
  let seen = 0;
  let out = '';
  for (const ch of source) {
    if (DIGIT.test(ch)) {
      const fromStart = seen;
      const fromEnd = digitTotal - seen;
      const visible = !coversAll && (fromStart < keepStart || fromEnd <= keepEnd);
      out += visible ? ch : char;
      seen += 1;
    } else {
      out += ch;
    }
  }
  return out;
}

/** Round down so a fraction never reveals an extra digit; negative and NaN become 0. */
function toDigitCount(size: number): number {
  return Math.max(0, Math.floor(size) || 0);
}

function countDigits(s: string): number {
  let n = 0;
  for (const ch of s) {
    if (DIGIT.test(ch)) n += 1;
  }
  return n;
}
