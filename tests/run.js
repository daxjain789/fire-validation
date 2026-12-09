const assert = require('node:assert');
const { validatePhone } = require('../index.js');
const vectors = require('./phone-vectors.json');

for (const vector of vectors) {
  const result = validatePhone(vector.input);
  assert.strictEqual(
    result.valid,
    vector.valid,
    `${JSON.stringify(vector.input)} expected valid=${vector.valid}, got ${result.valid} (${result.error || ''})`
  );
}
const { indianNationalNumber, formatIndianPhone } = require('../index.js');
assert.strictEqual(indianNationalNumber('+91 98765 43210'), '9876543210');
assert.strictEqual(indianNationalNumber('022 4567 8901'), '2245678901');
assert.strictEqual(indianNationalNumber('+1 415 555 2671'), '');
assert.strictEqual(formatIndianPhone('09876543210'), '+91 98765 43210');
assert.strictEqual(formatIndianPhone('123'), '');
const { indianPhoneDigits } = require('../index.js');
assert.strictEqual(indianPhoneDigits('+91 98765 43210'), '9876543210');
assert.strictEqual(indianPhoneDigits('0091 98765 4321099'), '9876543210');
assert.strictEqual(indianPhoneDigits('919876543210'), '9876543210');
assert.strictEqual(indianPhoneDigits('0987'), '987');
assert.strictEqual(indianPhoneDigits('123456789012345'), '1234567890');
const { isForeignPhone } = require('../index.js');
assert.strictEqual(isForeignPhone('+1 (415) 555-2671'), true);
assert.strictEqual(isForeignPhone('0044 20 7946 0958'), true);
assert.strictEqual(isForeignPhone('+91 98765 43210'), false);
assert.strictEqual(isForeignPhone('0091 98765 43210'), false);
assert.strictEqual(isForeignPhone('098765 43210'), false);
assert.strictEqual(isForeignPhone('+'), false);
console.log(`ok: ${vectors.length} phone vectors and helpers passed`);
