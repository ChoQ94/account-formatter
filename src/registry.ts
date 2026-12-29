import { BANKS } from './data/banks.js';
import type { BankEntry } from './types.js';

const index = new Map<string, BankEntry>();
for (const bank of BANKS) {
  for (const key of [bank.slug, bank.code, bank.name, bank.nameEn, ...(bank.aliases ?? [])]) {
    index.set(toLookupKey(key), bank);
  }
}

function toLookupKey(key: string): string {
  return key.trim().toLowerCase();
}

export function getBank(key: string): BankEntry | undefined {
  return index.get(toLookupKey(key));
}

export { BANKS };
