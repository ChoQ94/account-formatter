# Contributing

Thanks for helping improve `account-formatter`. The most valuable contributions
are **verified bank data**.

## Adding or correcting a bank

All bank data lives in [`src/data/banks.ts`](./src/data/banks.ts). Each entry:

```ts
{
  slug: 'shinhan',        // stable lowercase key
  name: '신한은행',        // Korean name
  nameEn: 'Shinhan Bank', // English name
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
   codes. Codes are unique across the registry (enforced by tests).
2. **Each pattern's `groups` must sum to its `length`** (enforced by tests).
3. **Only assert a grouping when you can back it up.** If `confidence` is `low`,
   leave `patterns: []` — `format()` will return clean digits rather than a
   guess. We would rather show nothing than show a wrong format.
4. **Cite your evidence in the PR.** A real (redacted) example from the bank's
   own app/statement, or an official source, is ideal. Note the account vintage
   if relevant — formats vary by issue date within a single bank.

### Confidence guide

| Confidence | Meaning |
| --- | --- |
| `high` | Single consistent format, corroborated by multiple real examples (e.g. internet banks). |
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
npm run attw        # validate types resolve in ESM + CJS
npm run gen:readme # regenerate the supported-banks table in README
```

After changing public behaviour, add a changeset:

```bash
npx changeset
```
