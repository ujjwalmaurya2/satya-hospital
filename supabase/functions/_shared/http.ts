// Shared HTTP helpers for the Satya Edge Functions (Deno runtime).

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.satyahospital.org.in',
  'https://satyahospital.org.in',
];

function allowedOrigins(): string[] {
  const configured = (Deno.env.get('ALLOWED_ORIGIN') ?? '')
    .split(',')
    .map(origin => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS;
}

export function resolveCorsOrigin(req?: Request): string {
  const list = allowedOrigins();
  const origin = req?.headers.get('origin')?.trim().replace(/\/+$/, '');
  if (origin && list.includes(origin)) return origin;
  return list[0];
}

export function buildCorsHeaders(req?: Request): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': resolveCorsOrigin(req),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

/** Static fallback headers for functions that do not pass the Request object. */
export const corsHeaders: Record<string, string> = buildCorsHeaders();

export function preflight(req: Request): Response {
  return new Response('ok', { headers: buildCorsHeaders(req) });
}

export function json(body: unknown, status = 200, req?: Request): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...buildCorsHeaders(req), 'Content-Type': 'application/json' },
  });
}

export function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing server configuration: ${name}`);
  return value;
}

/** Map a Postgres/PostgREST error to a safe user-facing message and HTTP status. */
export function fromDbError(error: { message?: string; code?: string } | null, req?: Request): Response {
  const code = error?.code;
  const status = code === '42501' ? 401 : code === '0A000' ? 409 : code === '23505' ? 409 : code === '23514' ? 422 : 400;
  return json({ error: error?.message || 'Request could not be completed.' }, status, req);
}
