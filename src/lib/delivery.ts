import type { Enquiry } from './validation';

/*
 * Where an accepted enquiry goes. Server only: the keys never reach the browser.
 * Configure ENQUIRY_WEBHOOK_URL, or RESEND_API_KEY with ENQUIRY_TO and ENQUIRY_FROM.
 */

export type Delivery = 'sent' | 'not_configured' | 'failed';

const env = (k: string) => (process.env[k] ?? '').trim();

const summary = (e: Enquiry) =>
  `Name: ${e.name}\nEmail: ${e.email}\nService: ${e.service}\nWhatsApp: ${e.contact || '-'}\n\n${e.message}`;

export async function deliverEnquiry(e: Enquiry): Promise<Delivery> {
  const webhook = env('ENQUIRY_WEBHOOK_URL');
  const key = env('RESEND_API_KEY');
  const to = env('ENQUIRY_TO');
  const from = env('ENQUIRY_FROM');

  let url: string;
  let headers: Record<string, string> = { 'content-type': 'application/json' };
  let body: unknown;
  if (webhook) {
    url = webhook;
    body = { ...e, receivedAt: new Date().toISOString() };
  } else if (key && to && from) {
    url = 'https://api.resend.com/emails';
    headers = { ...headers, authorization: `Bearer ${key}` };
    /* The name goes in the subject line, so strip anything that could break it. */
    const name = e.name.replace(/[\r\n]+/g, ' ');
    body = { from, to: [to], reply_to: e.email, subject: `Enquiry: ${name} (${e.service})`, text: summary(e) };
  } else return 'not_configured';

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return 'sent';
    console.error(`Enquiry delivery failed with status ${res.status}`);
  } catch (error) {
    console.error('Enquiry delivery failed:', (error as Error).name);
  }
  return 'failed';
}
