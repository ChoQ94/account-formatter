import { normalize } from './normalize.js';

/**
 * Strip every non-digit character, returning only the account digits.
 *
 * This is the authoritative operation: digits are digits regardless of how a
 * bank chooses to display them. Removing display formatting recovers the raw
 * account number.
 *
 * Full-width digits (`１２３`, common with Korean/Japanese IMEs) become ASCII.
 * Pass strings when you can: a JS number has no leading zeros, and one that is
 * not a safe integer has already lost digits, so it returns `''`.
 *
 * @example
 * unformat('110-123-456789') // '110123456789'
 * unformat('3333-01-1234567') // '3333011234567'
 * unformat('  1002 345 678901 ') // '1002345678901'
 */
export function unformat(value: string | number | null | undefined): string {
  return normalize(value).replace(/\D/g, '');
}
