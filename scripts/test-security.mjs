import assert from 'node:assert/strict';
import { serializeJsonLd } from '../lib/json-ld.ts';

const payload = {
  '@context': 'https://schema.org',
  name: '</script><script>alert("xss")</script>',
  note: 'line\u2028break\u2029and <!-- comment --> & query',
};

const serialized = serializeJsonLd(payload);
assert.equal(serialized.includes('<'), false, 'JSON-LD must never contain raw <');
assert.equal(serialized.includes('>'), false, 'JSON-LD must never contain raw >');
assert.equal(serialized.includes('&'), false, 'JSON-LD must never contain raw &');
assert.equal(serialized.includes('\u2028'), false, 'JSON-LD must escape U+2028');
assert.equal(serialized.includes('\u2029'), false, 'JSON-LD must escape U+2029');
assert.deepEqual(JSON.parse(serialized), payload, 'Serialized JSON-LD must round-trip cleanly');
console.log('Security tests passed: JSON-LD escapes script-terminating characters and round-trips.');
