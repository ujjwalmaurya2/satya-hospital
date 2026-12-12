import webPush from 'npm:web-push@3.6.7';
import { authenticate, serverClient } from '../_shared/auth.ts';
import { corsHeaders, json } from '../_shared/http.ts';

declare const EdgeRuntime: { waitUntil(task: Promise<unknown>): void } | undefined;

const destinations = new Set(['/', '/contact', '/book-appointment', '/pathology-lab',
  '/patient/dashboard', '/patient/appointments', '/patient/reports']);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const token = /^[A-Za-z0-9_-]+$/;

function response(body: unknown, status = 200) {
  const result = json(body, status);
  result.headers.set('Cache-Control', 'no-store');
  return result;
}

function pushEndpoint(input: unknown): string | null {
  if (typeof input !== 'string' || input.length > 2048) return null;
  try {
    const url = new URL(input);
    const host = url.hostname;
    const validHost = host === 'fcm.googleapis.com' || host === 'updates.push.services.mozilla.com' ||
      host.endsWith('.push.apple.com') || host.endsWith('.notify.windows.com');
    if (!validHost || url.protocol !== 'https:' || url.username || url.password || url.port || url.hash || url.pathname === '/') return null;
    return url.href;
  } catch { return null; }
}

type PushConfig = { publicKey: string; privateKey: string; subject: string };

async function pushConfig(): Promise<{ config: PushConfig | null; issue: string | null }> {
  const readKey = (name: string) => (Deno.env.get(name)?.trim() ?? '')
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  const publicKey = readKey('VAPID_PUBLIC_KEY');
  const privateKey = readKey('VAPID_PRIVATE_KEY');
  if (publicKey.length !== 87 || !token.test(publicKey)) return { config: null, issue: 'VAPID_PUBLIC_KEY_FORMAT' };
  if (privateKey.length !== 43 || !token.test(privateKey)) return { config: null, issue: 'VAPID_PRIVATE_KEY_FORMAT' };
  const point = atob(publicKey.replaceAll('-', '+').replaceAll('_', '/') + '=');
  if (point.length !== 65 || point.charCodeAt(0) !== 4) return { config: null, issue: 'VAPID_PUBLIC_KEY_FORMAT' };
  const encode = (value: string) => btoa(value).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  const publicJwk = { kty: 'EC', crv: 'P-256', x: encode(point.slice(1, 33)), y: encode(point.slice(33)) };
  const curve = { name: 'ECDSA', namedCurve: 'P-256' };
  try {
    const [verifier, signer] = await Promise.all([
      crypto.subtle.importKey('jwk', publicJwk, curve, false, ['verify']),
      crypto.subtle.importKey('jwk', { ...publicJwk, d: privateKey }, curve, false, ['sign']),
    ]);
    const check = new TextEncoder().encode('Satya Hospital VAPID key check');
    const algorithm = { name: 'ECDSA', hash: 'SHA-256' };
    const signature = await crypto.subtle.sign(algorithm, signer, check);
    if (!await crypto.subtle.verify(algorithm, verifier, signature, check)) {
      return { config: null, issue: 'VAPID_KEYS_INVALID_OR_MISMATCHED' };
    }
  } catch { return { config: null, issue: 'VAPID_KEYS_INVALID_OR_MISMATCHED' }; }
  const contact = Deno.env.get('VAPID_SUBJECT')?.trim() ?? '';
  const subject = /^[^\s@:/]+@[^\s@:/]+$/.test(contact) ? 'mailto:' + contact : contact;
  if (!/^mailto:[^\s@]+@[^\s@]+$/.test(subject)) {
    try {
      const url = new URL(subject);
      if (url.protocol !== 'https:' || url.username || url.password || url.hostname === 'localhost') {
        return { config: null, issue: 'VAPID_SUBJECT_FORMAT' };
      }
    } catch { return { config: null, issue: 'VAPID_SUBJECT_FORMAT' }; }
  }
  return { config: { publicKey, privateKey, subject }, issue: null };
}

async function requestBody(req: Request) {
  if (!req.body || Number(req.headers.get('content-length')) > 4096) return null;
  const reader = req.body.getReader();
  const body = new Uint8Array(4096);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > body.length) {
        await reader.cancel();
        return null;
      }
      body.set(value, length);
      length += value.length;
    }
    const result = JSON.parse(new TextDecoder().decode(body.subarray(0, length)));
    return result && typeof result === 'object' && !Array.isArray(result) ? result : null;
  } catch { return null; }
  finally { reader.releaseLock(); }
}

type Subscription = { endpoint: string; user_id: string; p256dh: string; auth_secret: string };

async function delivery(db: ReturnType<typeof serverClient>, announcementId: string, sub: Subscription, config: PushConfig) {
  let state = 'failed';
  let code: number | null = null;
  // Recheck membership immediately before sending and never use a redirected endpoint.
  const { data, error } = await db.from('patient_push_subscriptions').select('user_id')
    .eq('endpoint', sub.endpoint).eq('user_id', sub.user_id).maybeSingle();
  if (error) state = 'unknown';
  else if (!data) state = 'skipped';
  else if (pushEndpoint(sub.endpoint)) {
    try {
      const request = webPush.generateRequestDetails({
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth_secret },
      }, JSON.stringify({ id: announcementId }), { TTL: 1800, urgency: 'normal', vapidDetails: config });
      const headers = new Headers(request.headers as Record<string, string>);
      headers.delete('Content-Length');
      const result = await fetch(sub.endpoint, {
        method: 'POST', headers, body: new Uint8Array(request.body),
        redirect: 'manual', signal: AbortSignal.timeout(7500),
      });
      code = result.status;
      state = result.ok ? 'accepted' : code === 404 || code === 410 ? 'expired' : 'failed';
      await result.body?.cancel().catch(() => {});
    } catch {
      // A timed-out request may already have reached the provider.
      state = 'unknown';
    }
  }
  const { error: updateError } = await db.from('patient_push_attempts').update({
    state, provider_code: code, updated_at: new Date().toISOString(),
  }).eq('announcement_id', announcementId).eq('endpoint', sub.endpoint).eq('state', 'sending');
  if (updateError) throw new Error('Failed to record push outcome.');
  if (state === 'expired') {
    await db.from('patient_push_subscriptions').delete().eq('endpoint', sub.endpoint)
      .eq('user_id', sub.user_id).eq('p256dh', sub.p256dh).eq('auth_secret', sub.auth_secret);
  }
}

async function dispatch(db: ReturnType<typeof serverClient>, id: string, config: PushConfig) {
  const { data, error } = await db.rpc('claim_patient_push_attempts', { p_id: id });
  if (error) throw new Error('Could not load the next push batch.');
  const results = await Promise.allSettled(((data ?? []) as Subscription[]).map(row => delivery(db, id, row, config)));
  return { batch: results.length, incomplete: results.some(result => result.status === 'rejected') };
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== 'POST') return response({ error: 'Use POST for notification requests.' }, 405);
  try {
    const body = await requestBody(req);
    if (!body) return response({ error: 'Invalid notification request.' }, 400);
    if (body.action === 'work') {
      const workerToken = req.headers.get('X-Patient-Push-Worker') ?? '';
      if (!/^[a-f0-9]{64}$/.test(workerToken)) return response({ error: 'Worker authentication required.' }, 401);
      const db = serverClient();
      const { data: authorized, error: authorizationError } = await db.rpc('authorize_patient_push_worker', { p_token: workerToken });
      if (authorizationError || authorized !== true) return response({ error: 'Worker authentication required.' }, 401);
      const { config, issue } = await pushConfig();
      if (!config) return response({ error: 'Push is not configured.', issue }, 503);
      const { data, error } = await db.rpc('pending_patient_push_announcements');
      if (error) return response({ error: 'Push queue is unavailable.' }, 503);
      const results = await Promise.allSettled((data ?? []).map(({ id }: { id: string }) => dispatch(db, id, config)));
      const incomplete = results.some(result => result.status === 'rejected' || result.value.incomplete);
      return response({ processed: results.length, incomplete }, incomplete ? 503 : 200);
    }
    const session = await authenticate(req);
    if (!session) return response({ error: 'Sign in to use notifications.' }, 401);
    const db = serverClient();
    const { data: profile } = await db.from('profiles').select('role, is_active').eq('id', session.userId).maybeSingle();
    if (!profile?.is_active) return response({ error: 'Notification access is unavailable.' }, 403);
    const { config, issue } = await pushConfig();

    if (['config', 'subscribe', 'unsubscribe'].includes(body.action)) {
      if (profile.role !== 'patient') return response({ error: 'Patient access is required.' }, 403);
      if (body.action === 'config') return response({ publicKey: config?.publicKey ?? null });
      const endpoint = pushEndpoint(body.endpoint);
      if (!endpoint) return response({ error: 'This browser push endpoint is unsupported.' }, 400);
      if (body.action === 'unsubscribe') {
        const { error } = await db.from('patient_push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', session.userId);
        return error ? response({ error: 'Could not remove this device. Try again.' }, 503) : response({ ok: true });
      }
      if (!config) return response({ error: 'Push notifications have not been configured.' }, 503);
      const p256dh = body.keys?.p256dh;
      const secret = body.keys?.auth;
      if (typeof p256dh !== 'string' || typeof secret !== 'string' || p256dh.length !== 87 || secret.length !== 22 ||
          !token.test(p256dh) || !token.test(secret)) return response({ error: 'This browser did not supply a valid push subscription.' }, 400);
      const { error } = await db.rpc('register_patient_push_subscription', {
        p_endpoint: endpoint, p_user: session.userId, p_key: p256dh, p_secret: secret,
      });
      if (error?.code === 'P0001') return response({ error: 'The account reached its device limit. Disable push on an unused device.' }, 429);
      return error ? response({ error: 'Could not register this device. Try again.' }, 503) : response({ ok: true });
    }

    if (profile.role !== 'admin') return response({ error: 'Super Admin access is required.' }, 403);
    if (body.action === 'history') {
      const page = Number.isInteger(body.page) && body.page >= 0 && body.page <= 1000 ? body.page : 0;
      const { data, error } = await db.rpc('patient_push_history', { p_page: page });
      return error ? response({ error: 'Notification history is unavailable. Check the Supabase migration.' }, 503)
        : response({ history: data ?? [], pushConfigured: Boolean(config), pushSetupIssue: issue });
    }
    if (typeof body.id !== 'string' || !uuid.test(body.id)) return response({ error: 'Invalid notification reference.' }, 400);
    if (body.action === 'publish') {
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const text = typeof body.body === 'string' ? body.body.trim() : '';
      if (!title || title.length > 80 || !text || text.length > 300 || !destinations.has(body.destination) ||
          !['inbox', 'push'].includes(body.channel)) return response({ error: 'Check the title, message, audience and destination.' }, 422);
      if (body.channel === 'push' && !config) return response({ error: 'Push is not configured. You can send an in-app announcement.' }, 503);
      const { error } = await db.rpc('publish_patient_announcement', {
        p_id: body.id, p_actor: session.userId, p_title: title, p_body: text, p_destination: body.destination, p_channel: body.channel,
      });
      if (error?.code === 'P0001') return response({ error: 'The hospital limit is three announcements per hour.' }, 429);
      if (error) return response({ error: 'Could not publish this announcement. Refresh history before retrying.' }, 503);
      if (body.channel === 'push' && config) {
        const firstBatch = dispatch(db, body.id, config).catch(() => console.error('Notification batch deferred to the queue.'));
        if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(firstBatch);
        else await firstBatch;
      }
      return response({ id: body.id });
    }
    if (body.action === 'dispatch') {
      if (!config) return response({ error: 'Push is not configured.' }, 503);
      const { data: announcement, error } = await db.from('patient_announcements').select('id')
        .eq('id', body.id).is('recipient_user_id', null).maybeSingle();
      // Prior to the migration the table only contains admin broadcasts.
      if (error && error.code !== '42703') return response({ error: 'Could not load this announcement.' }, 503);
      if (!error && !announcement) return response({ error: 'Announcement not found.' }, 404);
      return response(await dispatch(db, body.id, config));
    }
    return response({ error: 'Unknown notification action.' }, 400);
  } catch {
    return response({ error: 'Notifications are temporarily unavailable.' }, 503);
  }
});
