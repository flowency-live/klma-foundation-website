/**
 * GET /api/export — the signup list as CSV, for whoever runs the mailout.
 *
 * Guarded by a bearer token. If you would rather not have this endpoint at
 * all, delete this file: you can always pull the list with
 *   npx wrangler d1 execute klma-signups --remote --command "SELECT * FROM subscribers"
 *
 * Usage:
 *   curl -H "Authorization: Bearer $EXPORT_TOKEN" https://klma.foundation/api/export -o list.csv
 */

interface Env {
  DB: D1Database;
  /** If unset, the endpoint refuses every request. Fail closed, always. */
  EXPORT_TOKEN?: string;
}

type Row = {
  email: string;
  created_at: string;
  country: string | null;
};

/**
 * Length-independent comparison. Overkill for a holding page, but a timing
 * side-channel on a bearer token is the kind of thing you only regret once.
 */
function safeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let mismatch = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    mismatch |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return mismatch === 0;
}

/** Neutralise formula injection: Excel executes cells that begin with = + - @. */
function csvCell(value: string | null): string {
  const raw = value ?? '';
  const escaped = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${escaped.replace(/"/g, '""')}"`;
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 });
  }

  const expected = env.EXPORT_TOKEN;
  const provided = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';

  if (!expected || !safeEqual(provided, expected)) {
    return new Response('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Bearer' },
    });
  }

  const { results } = await env.DB.prepare(
    `SELECT email, created_at, country FROM subscribers
     WHERE unsubscribed_at IS NULL
     ORDER BY created_at ASC`,
  ).all<Row>();

  const lines = ['email,signed_up_at,country'];
  for (const row of results ?? []) {
    lines.push([csvCell(row.email), csvCell(row.created_at), csvCell(row.country)].join(','));
  }

  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(`﻿${lines.join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="klma-signups-${stamp}.csv"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
};
