const FULL_WIDTH_DIGIT = /[０-９]/g;
const FULL_WIDTH_OFFSET = 0xfee0;

/**
 * Turn any accepted input into a string whose digits are all ASCII. Shared by
 * `unformat` and `mask` so both agree on what counts as a digit.
 *
 * A number that is not a safe integer has already lost digits (or prints as
 * `1e+21`), so it becomes `''` rather than a wrong account number.
 */
export function normalize(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' && !Number.isSafeInteger(value)) return '';
  return String(value).replace(FULL_WIDTH_DIGIT, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - FULL_WIDTH_OFFSET),
  );
}
