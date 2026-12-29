# account-formatter

English | [한국어](./README.ko.md)

> Format, clean, and mask Korean bank and securities account numbers. **Zero dependencies**, **ESM + CJS**, **fully typed**.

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

- **Digits are authoritative.** `unformat` returns exactly the digits you pass in
  as a string (see [Pass strings, not numbers](#pass-strings-not-numbers)).
- **Grouping is cosmetic and best-effort.** `format` applies a known per-bank
  pattern when one is verified, and otherwise returns clean digits — it **never
  guesses** a grouping and **never throws**.
- **Masking is first-class.** `mask` powers privacy-preserving display.

### What you can rely on

- **Exact:** the digits (when passed as a string) and the masking.
- **Checked against an official source:** institution codes and account lengths,
  against the KFTC (금융결제원) table
  [참가기관별 CMS 계좌번호 체계](https://www.cmsedi.or.kr/cms/board/workdata/view/1031)
  dated 2026-12-07.
- **Convention only:** hyphen positions. We found no official standard shared by
  all institutions, so a length without a known grouping returns clean digits.
- **Not provided:** this library does not check that an account exists and does
  not detect the bank from a number.

## API

### `format(value, options?)`

Format an account number for display.

```ts
format('110123456789', { bank: 'shinhan' });        // '110-123-456789'
format('110123456789', { bank: 'shinhan', separator: ' ' }); // '110 123 456789'
format('12345678', { groups: [3, 5] });             // '123-45678'  (explicit)
format('12345678901234', { bank: 'kdb' });          // '12345678901234' (no asserted grouping → clean)
format('1234567890', { bank: '한국투자증권' });       // '12345678-90'
```

| Option | Type | Default | Notes |
| --- | --- | --- | --- |
| `bank` | `string` | – | Slug, name, alias, or 3-digit code of a bank or securities firm. Case and surrounding spaces are ignored. |
| `separator` | `string` | `'-'` | Placed between groups. |
| `groups` | `number[]` | – | Explicit group sizes. **Overrides** `bank`. Ignored unless every size is a non-negative integer. |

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
unformat('１１０-123');       // '110123'  (full-width digits become ASCII)
unformat(null);             // ''
```

#### Pass strings, not numbers

A JavaScript number cannot hold a leading zero (`012…` is already gone before
this library sees it) and rounds above `Number.MAX_SAFE_INTEGER`. Numbers that
are not safe integers return `''`, from all functions, rather than a wrong
account number.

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
| `char` | `string` | `'*'` | Written once per masked digit. |

Fractional window sizes round down and negative ones count as `0`. Only digits
are masked; names or other text in the input stay as they are.

When the window would cover every digit (`start + end >= digit count`), **all
digits are masked** instead, so a short number is never shown in full:

```ts
mask('1234');              // '****'
mask('110-123', [3, 3]);   // '***-***'
```

### Formatting while the user types

`format` with `bank` groups only a complete number, so partial input stays as
clean digits and the separators appear once the length matches. `selfFormat`
groups progressively. Both accept already-formatted input, so you can pass the
field's current value straight back in. Neither tracks the caret, so restore the
caret position yourself when the user edits mid-value.

```ts
format('11012', { bank: 'shinhan' }); // '11012'
selfFormat('11012', [3, 3, 6]);       // '110-12'
selfFormat('110-123', [3, 3, 6]);     // '110-123'
```

### Registry

```ts
import { BANKS } from 'account-formatter';

BANKS; // readonly BankEntry[] — every registered bank and securities firm (see `type`)
```

## Supported institutions

> ⚠️ **Data honesty.** `code` is the official 금융결제원 (KFTC) institution code.
> Groupings are mostly **commonly-observed conventions**, not published specs, and
> vary by account vintage. A grouping is only listed when confidence is medium or
> high; other lengths and low-confidence entries return clean digits. Corrections welcome — see
> [CONTRIBUTING.md](./CONTRIBUTING.md). These tables are generated from the registry
> (`npm run gen:readme`).

<!-- BANKS:START -->

### Banks

| Name | slug | code | Example grouping | Confidence |
| --- | --- | --- | --- | --- |
| 카카오뱅크 (KakaoBank) | `kakao` | 090 | 4-2-7 | 🟢 high |
| 신한은행 (Shinhan Bank) | `shinhan` | 088 | 3-3-6 | 🟡 medium |
| KB국민은행 (KB Kookmin Bank) | `kb` | 004 | 6-2-6 | 🟡 medium |
| 우리은행 (Woori Bank) | `woori` | 020 | 4-3-6 | 🟡 medium |
| 하나은행 (Hana Bank) | `hana` | 081 | 3-6-5 | 🟡 medium |
| NH농협은행 (NongHyup Bank) | `nh` | 011 | 3-4-4-2 | 🟡 medium |
| IBK기업은행 (Industrial Bank of Korea) | `ibk` | 003 | 3-6-2-3 / 3-2-7 | 🟡 medium |
| 토스뱅크 (Toss Bank) | `toss` | 092 | 4-4-4 | 🟡 medium |
| 케이뱅크 (KBank) | `kbank` | 089 | 3-3-6 | 🟢 high |
| KDB산업은행 (Korea Development Bank) | `kdb` | 002 | — (clean digits) | ⚪ low |
| SC제일은행 (Standard Chartered Korea) | `sc` | 023 | 3-2-6 | 🟡 medium |
| 한국씨티은행 (Citibank Korea) | `citi` | 027 | 3-5-3-2 | 🟡 medium |
| 수협은행 (Suhyup Bank) | `suhyup` | 007 | 4-4-4 | 🟡 medium |
| 우체국예금 (Korea Post) | `epost` | 071 | 6-2-6 | 🟡 medium |

### Securities firms

| Name | slug | code | Example grouping | Confidence |
| --- | --- | --- | --- | --- |
| 한국투자증권 (Korea Investment & Securities) | `kis` | 243 | 8-2 | 🟡 medium |
| iM증권 (iM Securities) | `imsec` | 262 | 4-4-2 | 🟡 medium |
| KB증권 (KB Securities) | `kbsec` | 218 | 3-3-3 | 🟡 medium |

<!-- BANKS:END -->

## License

MIT
