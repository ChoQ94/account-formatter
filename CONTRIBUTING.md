# Contributing

Thanks for helping improve `account-formatter`. The most valuable contributions
are **verified bank and securities-firm data**.

## Adding or correcting an institution

All data, for banks and securities firms alike, lives in [`src/data/banks.ts`](./src/data/banks.ts). Each entry:

```ts
{
  slug: 'shinhan',        // stable lowercase key
  type: 'bank',           // 'bank' | 'securities'
  name: '신한은행',        // Korean name (also a lookup key)
  nameEn: 'Shinhan Bank', // English name (also a lookup key)
  code: '088',            // 3-digit 금융결제원 institution code (official)
  aliases: ['신한'],       // optional extra lookup keys
  patterns: [             // display groupings, by digit length
    { length: 12, groups: [3, 3, 6] },
  ],
  confidence: 'medium',   // 'high' | 'medium' | 'low'
  source: 'observed',     // 'official' | 'observed' | 'community'
  note: '…',              // optional caveats
}
```

### Rules

1. **`code` must be the official 3-digit 금융결제원 (KFTC) code.** Do not invent
   codes. Check the code and the account length against the KFTC table
   [참가기관별 CMS 계좌번호 체계](https://www.cmsedi.or.kr/cms/board/workdata/view/1031). Its hyphens mark
   fields (branch, subject, serial), not always how the number is displayed.
   No slug, code, name or alias may point at two entries (enforced by tests).
2. **Each pattern's `groups` must sum to its `length`**, and an entry may have
   only one pattern per length (enforced by tests). Update the expected table in
   [`test/banks.test.ts`](./test/banks.test.ts) too.
3. **Only assert a grouping when you can back it up.** If `confidence` is `low`,
   leave `patterns: []` — `format()` will return clean digits rather than a
   guess. We would rather show nothing than show a wrong format.
4. **Cite your evidence in the PR.** A real (redacted) example from the bank's
   own app/statement, or an official source, is ideal. Note the account vintage
   if relevant — formats vary by issue date within a single bank.

### Confidence guide

| Confidence | Meaning |
| --- | --- |
| `high` | Single consistent format, corroborated by multiple real examples or stated by an official source. |
| `medium` | Common format, but known older/edge ranges differ. |
| `low` | Unverified. Ship `patterns: []`. |

## Local development

```bash
npm install
npm run check      # biome lint + format (auto-fix)
npm run typecheck  # tsc --noEmit, strict
npm test           # vitest
npm run coverage   # with thresholds
npm run build      # tsdown → dist (ESM + CJS + d.ts)
npm run publint    # validate exports map
npm run smoke      # load the built package as CJS and ESM
npm run attw       # validate types resolve in ESM + CJS
npm run gen:readme # regenerate the supported-institution tables in both READMEs
```

After changing public behaviour, add a changeset:

```bash
npx changeset
```
