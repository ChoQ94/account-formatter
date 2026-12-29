# account-formatter

> Format, clean, and mask Korean bank account numbers. **Zero dependencies**, **ESM + CJS**, **fully typed**.

```bash
npm install account-formatter
```

```ts
import { format, unformat, mask } from 'account-formatter';

format('3333011234567', { bank: 'kakao' }); // '3333-01-1234567'
unformat('110-123-456789');                  // '110123456789'
mask('110123456789');                        // '********6789'
```

## Why

Account numbers are everywhere in fintech, but in Korea their **display format is
not standardized** — each bank groups digits differently, and there is no public
checksum. This library keeps the two concerns separate:

- **Digits are authoritative.** `unformat` is always 100% correct.
- **Grouping is cosmetic and best-effort.** `format` applies a known per-bank
  pattern when one is verified, and otherwise returns clean digits — it **never
  guesses** a grouping and **never throws**.
- **Masking is first-class.** `mask` powers privacy-preserving display.

## API

### `format(value, options?)`

Format an account number for display.

```ts
format('110123456789', { bank: 'shinhan' });        // '110-123-456789'
format('110123456789', { bank: 'shinhan', separator: ' ' }); // '110 123 456789'
format('12345678', { groups: [3, 5] });             // '123-45678'  (explicit)
format('1000123456', { bank: 'epost' });            // '1000123456' (no asserted grouping → clean)
```

| Option | Type | Default | Notes |
| --- | --- | --- | --- |
| `bank` | `string` | – | Slug, alias, or 3-digit code. |
| `separator` | `string` | `'-'` | Placed between groups. |
| `groups` | `number[]` | – | Explicit group sizes. **Overrides** `bank`. |

Resolution: `groups` → matching `bank` pattern → clean digits.

### `selfFormat(value, groups, separator?)`

Positional shorthand for `format(value, { groups, separator })` — group digits
with your own sizes. Like `format`, it's cosmetic and never throws: extra digits
spill into a final trailing group, and too few digits stop early.

```ts
selfFormat('123456789', [3, 2, 4]);      // '123-45-6789'   (exact 3-2-4)
selfFormat('1234567890123', [3, 2, 4]);  // '123-45-6789-0123' (leftover → extra group)
selfFormat('12345', [3, 2, 4]);          // '123-45'        (runs out of digits)
selfFormat('123456789', [3, 2, 4], ' '); // '123 45 6789'
```

### `unformat(value)`

Strip every non-digit character, recovering the raw account digits.

```ts
unformat('110-123-456789'); // '110123456789'
unformat(110123456789);     // '110123456789'
unformat(null);             // ''
```

### `mask(value, range?, char?)`

Mask the middle digits, preserving separators in place. The visible window is
given as `[start, end]` — `start` leading digits and `end` trailing digits stay
visible, everything between is masked.

```ts
mask('110123456789');               // '********6789'   (default [0, 4])
mask('110-123-456789');             // '***-***-**6789'
mask('110123456789', [0, 2], '•');  // '••••••••••89'
mask('110123456789', [3, 2]);       // '110*******89'
```

| Argument | Type | Default | Notes |
| --- | --- | --- | --- |
| `range` | `[start, end]` | `[0, 4]` | Leading / trailing digits kept visible. |
| `char` | `string` | `'*'` | Mask character. |

### Registry

```ts
import { BANKS } from 'account-formatter';

BANKS; // readonly BankEntry[] — every registered bank
```

## Supported banks

> ⚠️ **Data honesty.** `code` is the official 금융결제원 (KFTC) institution code.
> Groupings are **commonly-observed conventions**, not bank-published specs, and
> vary by account vintage. A grouping is only listed when confidence is medium or
> high; low-confidence banks return clean digits. Corrections welcome — see
> [CONTRIBUTING.md](./CONTRIBUTING.md). This table is generated from the registry
> (`npm run gen:readme`).

<!-- BANKS:START -->

| Bank | slug | code | Example grouping | Confidence |
| --- | --- | --- | --- | --- |
| 카카오뱅크 (KakaoBank) | `kakao` | 090 | 4-2-7 | 🟢 high |
| 신한은행 (Shinhan Bank) | `shinhan` | 088 | 3-3-6 | 🟡 medium |
| KB국민은행 (KB Kookmin Bank) | `kb` | 004 | 6-2-6 | 🟡 medium |
| 우리은행 (Woori Bank) | `woori` | 020 | 4-3-6 | 🟡 medium |
| 하나은행 (Hana Bank) | `hana` | 081 | 3-6-5 | 🟡 medium |
| NH농협은행 (NongHyup Bank) | `nh` | 011 | 3-4-4-2 | 🟡 medium |
| IBK기업은행 (Industrial Bank of Korea) | `ibk` | 003 | 3-6-2-3 / 3-2-7 | 🟡 medium |
| 토스뱅크 (Toss Bank) | `toss` | 092 | 4-4-4 | 🟡 medium |
| 케이뱅크 (KBank) | `kbank` | 089 | 3-3-6 | 🟡 medium |
| KDB산업은행 (Korea Development Bank) | `kdb` | 002 | 3-4-4-3 | 🟡 medium |
| SC제일은행 (Standard Chartered Korea) | `sc` | 023 | 3-2-6 | 🟡 medium |
| 한국씨티은행 (Citibank Korea) | `citi` | 027 | 3-5-3-2 | 🟡 medium |
| 수협은행 (Suhyup Bank) | `suhyup` | 007 | 4-4-4 | 🟡 medium |
| 우체국예금 (Korea Post) | `epost` | 071 | — (clean digits) | ⚪ low |

<!-- BANKS:END -->

## License

MIT
