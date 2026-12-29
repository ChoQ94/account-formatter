/**
 * Regenerate the "Supported banks" table in README.md from the registry, so the
 * docs can never drift from the data. Run: `npm run gen:readme`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BANKS } from '../src/data/banks.js';

const START = '<!-- BANKS:START -->';
const END = '<!-- BANKS:END -->';

const confidenceMark: Record<string, string> = {
  high: '🟢 high',
  medium: '🟡 medium',
  low: '⚪ low',
};

function buildTable(): string {
  const header =
    '| Bank | slug | code | Example grouping | Confidence |\n| --- | --- | --- | --- | --- |';
  const rows = BANKS.map((bank) => {
    const grouping =
      bank.patterns.length > 0
        ? bank.patterns.map((p) => p.groups.join('-')).join(' / ')
        : '— (clean digits)';
    return `| ${bank.name} (${bank.nameEn}) | \`${bank.slug}\` | ${bank.code} | ${grouping} | ${confidenceMark[bank.confidence] ?? bank.confidence} |`;
  });
  return [header, ...rows].join('\n');
}

const readmePath = fileURLToPath(new URL('../README.md', import.meta.url));
const readme = readFileSync(readmePath, 'utf8');

const start = readme.indexOf(START);
const end = readme.indexOf(END);
if (start === -1 || end === -1) {
  throw new Error(`README is missing ${START} / ${END} markers`);
}

const before = readme.slice(0, start + START.length);
const after = readme.slice(end);
const next = `${before}\n\n${buildTable()}\n\n${after}`;

if (next !== readme) {
  writeFileSync(readmePath, next);
  console.log(`Updated supported-banks table (${BANKS.length} banks).`);
} else {
  console.log('Supported-banks table already up to date.');
}
