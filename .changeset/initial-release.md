---
"account-formatter": minor
---

Initial release.

- `format(value, { bank?, separator?, groups? })` — cosmetic, never throws, never guesses a grouping.
- `selfFormat(value, groups, separator?)` — positional shorthand for explicit-group formatting; leftover digits spill into a final group.
- `unformat(value)` — authoritative digit extraction.
- `mask(value, [start, end]?, char?)` — privacy masking that preserves separators.
- `BANKS` — read-only bank registry array.
- Korea bank registry with official 금융결제원 institution codes and confidence-tagged **current (현행)** display groupings, cross-referenced against the Namu Wiki "계좌번호" article (2024-12-31). 13 banks ship an asserted current grouping; 우체국(epost) stays unasserted (multiple competing current formats).

Zero runtime dependencies. Dual ESM + CJS build with full type declarations.
