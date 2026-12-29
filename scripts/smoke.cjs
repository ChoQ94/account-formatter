/**
 * Load the built package the way consumers do, through the `exports` map in
 * both module systems. Plain JS so it runs on every Node version in `engines`,
 * including those the build tools no longer support. Run after `npm run build`.
 */
const assert = require('node:assert/strict');

function check(api) {
  assert.equal(api.format('3333011234567', { bank: 'kakao' }), '3333-01-1234567');
  assert.equal(api.selfFormat('123456789', [3, 2, 4]), '123-45-6789');
  assert.equal(api.unformat('110-123-456789'), '110123456789');
  assert.equal(api.mask('110-123-456789'), '***-***-**6789');
  assert.ok(api.BANKS.length > 0);
}

async function main() {
  check(require('account-formatter'));
  check(await import('account-formatter'));
  console.log(`CJS and ESM entry points work on Node ${process.version}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
