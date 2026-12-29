import assert from 'node:assert/strict';
import { test } from 'node:test';
import { campaignUrl } from '../src/lib/campaignUrl.ts';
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

test('only campaign tags survive in the address sent to Analytics', () => {
  const at = (search) => campaignUrl('https://example.com', '/work', search);
  assert.equal(at(''), 'https://example.com/work');
  assert.equal(at('?email=a@example.com&gclid=1&utm_secret=2&UTM_SOURCE=x'), 'https://example.com/work');
  assert.equal(
    at('?q=private&utm_source=news&utm_medium=email&utm_campaign=spring+sale&name=A'),
    'https://example.com/work?utm_source=news&utm_medium=email&utm_campaign=spring+sale'
  );
});
