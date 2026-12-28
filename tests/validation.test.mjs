import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readEnquiry, validateEnquiry } from '../src/lib/validation.ts';

const SERVICES = ['Branding', 'Content'];
const good = { name: 'Asha', email: 'asha@example.com', service: 'Branding', message: 'We need a new identity.' };
const check = (input) => validateEnquiry(readEnquiry(input), SERVICES);

test('a complete enquiry passes, with or without a phone number', () => {
  assert.deepEqual(check(good), {});
  assert.deepEqual(check({ ...good, contact: '+91 98765 43210' }), {});
});

test('every required field is reported when empty or of the wrong type', () => {
  for (const input of [{}, null, 'text', { name: 1, email: [], service: {}, message: true }])
    assert.deepEqual(Object.keys(check(input)), ['name', 'email', 'service', 'message']);
});

test('spaces do not count as content', () => {
  assert.ok(check({ ...good, name: '   ' }).name);
  assert.ok(check({ ...good, message: '          ' }).message);
});

test('bad values are refused', () => {
  for (const email of ['a', 'a@b', 'a b@c.co', 'a@@c.co']) assert.ok(check({ ...good, email }).email, email);
  assert.ok(check({ ...good, service: 'Anything' }).service);
  assert.ok(check({ ...good, message: 'x'.repeat(2001) }).message);
  assert.ok(check({ ...good, name: 'x'.repeat(81) }).name);
  for (const contact of ['abc', '12345', '<script>']) assert.ok(check({ ...good, contact }).contact, contact);
});
