import { BANKS } from "./data/banks.js";
import type { BankEntry } from "./types.js";

const index = new Map<string, BankEntry>();
for (const bank of BANKS) {
  index.set(bank.slug, bank);
  index.set(bank.code, bank);
  for (const alias of bank.aliases ?? []) {
    index.set(alias.toLowerCase(), bank);
  }
}

export function getBank(key: string): BankEntry | undefined {
  return index.get(key) ?? index.get(key.toLowerCase());
}

export { BANKS };
