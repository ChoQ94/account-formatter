/**
 * Regenerate the supported-institution tables in README.md and README.ko.md from the registry, so the
 * docs can never drift from the data. Run: `npm run gen:readme`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BANKS } from '../src/data/banks.js';
import type { InstitutionType } from '../src/types.js';

const START = '<!-- BANKS:START -->';
const END = '<!-- BANKS:END -->';

const confidenceMark: Record<string, string> = {
  high: '🟢 high',
  medium: '🟡 medium',
  low: '⚪ low',
};

function buildTable(type: InstitutionType): string {
  const header =
    '| Name | slug | code | Example grouping | Confidence |\n| --- | --- | --- | --- | --- |';
  const rows = BANKS.filter((bank) => bank.type === type).map((bank) => {
    const grouping =
      bank.patterns.length > 0
        ? bank.patterns.map((p) => p.groups.join('-')).join(' / ')
        : '— (clean digits)';
    return `| ${bank.name} (${bank.nameEn}) | \`${bank.slug}\` | ${bank.code} | ${grouping} | ${confidenceMark[bank.confidence] ?? bank.confidence} |`;
  });
  return [header, ...rows].join('\n');
}

const targets = [
  { file: 'README.md', bank: 'Banks', securities: 'Securities firms' },
  { file: 'README.ko.md', bank: '은행', securities: '증권사' },
];

for (const { file, bank, securities } of targets) {
  const readmePath = fileURLToPath(new URL(`../${file}`, import.meta.url));
  const readme = readFileSync(readmePath, 'utf8');

  const start = readme.indexOf(START);
  const end = readme.indexOf(END);
  if (start === -1 || end === -1) {
    throw new Error(`${file} is missing ${START} / ${END} markers`);
  }

  const before = readme.slice(0, start + START.length);
  const after = readme.slice(end);
  const next = `${before}\n\n### ${bank}\n\n${buildTable('bank')}\n\n### ${securities}\n\n${buildTable('securities')}\n\n${after}`;

  if (next !== readme) {
    writeFileSync(readmePath, next);
    console.log(`${file}: updated supported-institution tables (${BANKS.length} entries).`);
  } else {
    console.log(`${file}: supported-institution tables already up to date.`);
  }
}
