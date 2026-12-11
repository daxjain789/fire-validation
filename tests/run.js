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

const gstin = require('./gstin-vectors.json');
const gst = require('../index.js');
for (const vector of gstin) {
  const r = gst.validateGstin(vector.input);
  assert.strictEqual(r.valid, vector.valid, `GSTIN ${JSON.stringify(vector.input)} expected valid=${vector.valid} (${r.error || ''})`);
}
assert.strictEqual(gst.validateGstin(' 27aapfu0939f1zv ').value, '27AAPFU0939F1ZV');
assert.strictEqual(gst.validateGstin('', { required: true }).valid, false);
assert.strictEqual(gst.validatePan('abcde1234f').value, 'ABCDE1234F');
assert.strictEqual(gst.validatePan('ABCD1234F').valid, false);
assert.strictEqual(gst.panFromGstin('27AAPFU0939F1ZV'), 'AAPFU0939F');
assert.strictEqual(gst.gstStateCode('Maharashtra'), '27');
assert.strictEqual(gst.gstStateCode('tamil  nadu'), '33');
assert.strictEqual(gst.gstStateCode('Jammu & Kashmir'), '01');
assert.strictEqual(gst.gstStateCode('Orissa'), '21');
assert.strictEqual(gst.gstStateCode('7'), '07');
assert.strictEqual(gst.gstStateCode('Atlantis'), '');
assert.strictEqual(gst.gstStateName('29'), 'Karnataka');
assert.strictEqual(gst.gstSupplyType('27AAPFU0939F1ZV', 'Maharashtra'), 'intra');
assert.strictEqual(gst.gstSupplyType('27', '29AAGCB7383J1Z4'), 'inter');
assert.strictEqual(gst.gstSupplyType('27', ''), '');
const rules = require('../rules.json');
assert.deepStrictEqual(rules.gstStates, gst.GST_STATES, 'rules.json gstStates must match index.js');
console.log(`ok: ${gstin.length} GSTIN vectors and GST helpers passed`);

// Bank and address rules (v1.3.0)
assert.strictEqual(gst.validateIfsc(' hdfc0001234 ').value, 'HDFC0001234');
assert.strictEqual(gst.validateIfsc('SBIN0ABC123').valid, true);
assert.strictEqual(gst.validateIfsc('HDFC1001234').valid, false);
assert.strictEqual(gst.validateIfsc('HDF0001234').valid, false);
assert.strictEqual(gst.validateIfsc('').valid, true);
assert.strictEqual(gst.validateIfsc('', { required: true }).valid, false);
assert.strictEqual(gst.validateBankAccount('5010 0123-4567 89').value, '50100123456789');
assert.strictEqual(gst.validateBankAccount('12345678').valid, false);
assert.strictEqual(gst.validateBankAccount('1234567890123456789').valid, false);
assert.strictEqual(gst.validateBankAccount('12345678A9').valid, false);
assert.strictEqual(gst.validatePincode('395 007').value, '395007');
assert.strictEqual(gst.validatePincode('095007').valid, false);
assert.strictEqual(gst.validatePincode('39500').valid, false);
console.log('ok: IFSC, bank account and PIN code rules passed');
