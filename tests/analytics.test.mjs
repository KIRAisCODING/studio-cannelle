import assert from 'node:assert/strict';
import { test } from 'node:test';
import { linkEvent } from '../src/lib/linkEvents.ts';

test('contact links map to their event', () => {
  assert.equal(linkEvent('tel:+910000000000'), 'phone_click');
  assert.equal(linkEvent('mailto:a@example.com?body=hi'), 'email_click');
  for (const href of ['https://wa.me/910000000000', 'https://api.whatsapp.com/send?phone=1', 'whatsapp://send'])
    assert.equal(linkEvent(href), 'whatsapp_click', href);
  assert.equal(linkEvent('https://www.instagram.com/studio'), 'instagram_click');
});

test('other links, and lookalike domains, map to nothing', () => {
  for (const href of ['', '/contact', 'https://example.com', 'https://instagram.com.example.com/x', 'https://wa.me.example.com/1'])
    assert.equal(linkEvent(href), null, href);
});
