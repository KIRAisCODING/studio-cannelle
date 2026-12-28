import { NextResponse, type NextRequest } from 'next/server';
import { SERVICE_OPTIONS } from '../../../data/content';
import { deliverEnquiry } from '../../../lib/delivery';
import { readEnquiry, validateEnquiry } from '../../../lib/validation';

const SERVICES = SERVICE_OPTIONS.map((o) => o.value);
const MAX_BYTES = 16_000;

/* A light brake on floods. Held in memory, so it is per server instance: add the host's own
   rate limiting in production. */
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 8;
const seen = new Map<string, number[]>();

const limited = (ip: string) => {
  const now = Date.now();
  const hits = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  seen.set(ip, hits);
  if (seen.size > 5000) seen.clear();
  return hits.length > MAX_PER_WINDOW;
};

const reply = (status: number, body: object) => NextResponse.json(body, { status });

export async function POST(request: NextRequest) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    return reply(415, { ok: false, code: 'bad_request' });

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return reply(413, { ok: false, code: 'bad_request' });
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, code: 'bad_request' });
  }

  const enquiry = readEnquiry(data);
  const errors = validateEnquiry(enquiry, SERVICES);
  if (Object.keys(errors).length) return reply(422, { ok: false, code: 'invalid', errors });
  /* The hidden field: only a script fills it. Refused rather than pretending to accept. */
  if (data?.company) return reply(400, { ok: false, code: 'bad_request' });
  if (limited(request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'))
    return reply(429, { ok: false, code: 'slow_down' });

  const result = await deliverEnquiry(enquiry);
  if (result === 'not_configured') return reply(503, { ok: false, code: 'not_configured' });
  if (result === 'failed') return reply(502, { ok: false, code: 'delivery_failed' });

  const response = reply(200, { ok: true });
  /* Lets the thank-you page tell a real submission from a typed-in address. */
  response.cookies.set('sc_sent', '1', {
    maxAge: 600,
    httpOnly: true,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
    path: '/thank-you',
  });
  return response;
}
