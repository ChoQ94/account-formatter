# account-formatter

## 0.1.0

### Minor Changes

- d775d89: Initial release.

  - `format(value, { bank?, separator?, groups? })` — cosmetic, never throws, never guesses a grouping. Invalid `groups` are ignored.
  - `selfFormat(value, groups, separator?)` — positional shorthand for explicit-group formatting; leftover digits spill into a final group.
  - `unformat(value)` — authoritative digit extraction. Full-width digits become ASCII; numbers that are not safe integers return `''`.
  - `mask(value, [start, end]?, char?)` — privacy masking that preserves separators. If the visible window would cover every digit, all digits are masked.
  - `BANKS` — read-only registry array of banks and securities firms, told apart by `type`.
  - 14 banks and 3 securities firms (한국투자증권, iM증권, KB증권), found by slug, name, alias or 3-digit code; case and surrounding spaces are ignored. Codes and account lengths were checked against the 금융결제원 table dated 2026-12-07 (https://www.cmsedi.or.kr/cms/board/workdata/view/1031). Groupings are tagged with a confidence, and only known ones are applied: KDB산업은행 and unlisted lengths return clean digits.

  Zero runtime dependencies. Dual ESM + CJS build with full type declarations.
