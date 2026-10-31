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
console.log(`ok — ${vectors.length} phone vectors passed`);
