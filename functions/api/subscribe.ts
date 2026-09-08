/**
 * POST /api/subscribe — the only server-side code on this site.
 *
 * Stores a signup in D1 and, if AWS credentials are configured, publishes a
 * notification to an SNS topic so someone gets an email. SNS is strictly
 * optional: if it is not configured, or if it fails, the signup is still
 * saved. The list in D1 is the asset — the email is just a nudge.
 *
 * See DEPLOY.md for the bindings and secrets this expects.
 */

interface Env {
  /** D1 binding. Required. */
  DB: D1Database;

  /** Salt for hashing IP addresses. Required — see DEPLOY.md. */
  IP_HASH_SALT: string;

  /** All four are required together for SNS notifications, or omit all four. */
  AWS_REGION?: string;
  AWS_ACCESS_KEY_ID?: string;
  AWS_SECRET_ACCESS_KEY?: string;
  SNS_TOPIC_ARN?: string;
}

/** RFC 5322 is a nightmare; this is the pragmatic subset everyone actually uses. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MAX_EMAIL_LENGTH = 254; // RFC 3696 erratum 1690
const RATE_LIMIT_PER_HOUR = 5;
const MIN_FILL_TIME_MS = 2000;

type Body = {
  email?: unknown;
  website?: unknown;
  elapsedMs?: unknown;
};

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Single catch-all handler. Pages routes every method here, so non-POST gets
 * an honest 405 rather than falling through to the SPA shell — which would
 * return HTML with a 200 and make a broken form look like it worked.
 */
export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, waitUntil } = context;

  if (request.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return json({ error: 'invalid_body' }, 400);
  }

  // --- Bot checks. Both are silent successes: never tell a bot why it failed.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return json({ ok: true }, 200);
  }
  if (typeof body.elapsedMs === 'number' && body.elapsedMs < MIN_FILL_TIME_MS) {
    return json({ ok: true }, 200);
  }

  // --- Validation
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return json({ error: 'invalid_email' }, 400);
  }

  if (!env.DB) {
    console.error('D1 binding "DB" is missing — check wrangler.toml and the Pages project.');
    return json({ error: 'server_error' }, 500);
  }
  if (!env.IP_HASH_SALT) {
    console.error('IP_HASH_SALT is not set — refusing to store un-salted IP hashes.');
    return json({ error: 'server_error' }, 500);
  }

  // We never store the raw IP. A salted hash is enough to rate-limit and to
  // spot abuse, and it keeps the list clean under UK GDPR.
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const ipHash = await sha256Hex(`${env.IP_HASH_SALT}:${ip}`);

  try {
    // --- Rate limit by IP hash over the last hour.
    const recent = await env.DB.prepare(
      `SELECT COUNT(*) AS count FROM signup_attempts
       WHERE ip_hash = ?1 AND created_at > datetime('now', '-1 hour')`,
    )
      .bind(ipHash)
      .first<{ count: number }>();

    if ((recent?.count ?? 0) >= RATE_LIMIT_PER_HOUR) {
      return json({ error: 'rate_limited' }, 429);
    }

    const country = request.headers.get('CF-IPCountry');
    const referrer = request.headers.get('Referer');
    const userAgent = request.headers.get('User-Agent');

    // ON CONFLICT DO NOTHING: a repeat signup is a success from the visitor's
    // point of view, and we must not reveal who is already on the list.
    const insert = env.DB.prepare(
      `INSERT INTO subscribers (email, ip_hash, country, referrer, user_agent)
       VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT (email) DO NOTHING`,
    ).bind(
      email,
      ipHash,
      country,
      referrer?.slice(0, 500) ?? null,
      userAgent?.slice(0, 500) ?? null,
    );

    const attempt = env.DB.prepare(`INSERT INTO signup_attempts (ip_hash) VALUES (?1)`).bind(
      ipHash,
    );

    const [insertResult] = await env.DB.batch([insert, attempt]);
    const isNew = (insertResult.meta?.changes ?? 0) > 0;

    if (isNew) {
      waitUntil(notify(env, email, country));
    }

    return json({ ok: true }, 200);
  } catch (error) {
    console.error('subscribe failed', error);
    return json({ error: 'server_error' }, 500);
  }
};

// ---------------------------------------------------------------------------
// SNS notification (optional)
// ---------------------------------------------------------------------------

async function notify(env: Env, email: string, country: string | null): Promise<void> {
  const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, SNS_TOPIC_ARN } = env;

  if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !SNS_TOPIC_ARN) {
    return; // Not configured. This is a supported state, not an error.
  }

  try {
    const message = [
      'New KLMA Foundation signup',
      '',
      `Email:   ${email}`,
      `Country: ${country ?? 'unknown'}`,
      `Time:    ${new Date().toISOString()}`,
    ].join('\n');

    const params = new URLSearchParams({
      Action: 'Publish',
      Version: '2010-03-31',
      TopicArn: SNS_TOPIC_ARN,
      Subject: 'KLMA Foundation — new signup',
      Message: message,
    });

    const response = await signedSnsRequest({
      region: AWS_REGION,
      accessKeyId: AWS_ACCESS_KEY_ID,
      secretAccessKey: AWS_SECRET_ACCESS_KEY,
      body: params.toString(),
    });

    if (!response.ok) {
      console.error('SNS publish failed', response.status, await response.text());
    }
  } catch (error) {
    // Never let a notification failure affect the visitor. The row is saved.
    console.error('SNS publish threw', error);
  }
}

type SnsRequest = {
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  body: string;
};

/**
 * Minimal AWS Signature Version 4 for a single SNS Publish call.
 *
 * Written by hand because the AWS SDK is far too heavy for a Worker that
 * makes one request. If you ever need a second AWS call, replace this with
 * `aws4fetch` rather than extending it.
 * Reference: docs.aws.amazon.com/IAM/latest/UserGuide/create-signed-request.html
 */
async function signedSnsRequest({ region, accessKeyId, secretAccessKey, body }: SnsRequest) {
  const service = 'sns';
  const host = `sns.${region}.amazonaws.com`;
  const endpoint = `https://${host}/`;
  const contentType = 'application/x-www-form-urlencoded; charset=utf-8';

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ''); // 20260908T151500Z
  const dateStamp = amzDate.slice(0, 8);

  const payloadHash = await sha256Hex(body);
  const signedHeaders = 'content-type;host;x-amz-date';

  const canonicalRequest = [
    'POST',
    '/',
    '',
    `content-type:${contentType}`,
    `host:${host}`,
    `x-amz-date:${amzDate}`,
    '',
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join('\n');

  const signingKey = await deriveSigningKey(secretAccessKey, dateStamp, region, service);
  const signature = toHex(await hmac(signingKey, stringToSign));

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'X-Amz-Date': amzDate,
      Authorization: authorization,
    },
    body,
  });
}

async function hmac(key: ArrayBuffer | Uint8Array, message: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
}

async function deriveSigningKey(
  secretAccessKey: string,
  dateStamp: string,
  region: string,
  service: string,
): Promise<ArrayBuffer> {
  const kDate = await hmac(new TextEncoder().encode(`AWS4${secretAccessKey}`), dateStamp);
  const kRegion = await hmac(kDate, region);
  const kService = await hmac(kRegion, service);
  return hmac(kService, 'aws4_request');
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
