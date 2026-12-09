import { AwsClient } from 'npm:aws4fetch@1.0.20';
import { authenticate, serverClient } from '../_shared/auth.ts';
import { corsHeaders, fromDbError, json, requireEnv } from '../_shared/http.ts';

const MAX_BYTES = 10 * 1024 * 1024;
const LINK_SECONDS = 120;
const UUID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
const ID = new RegExp(`^${UUID}$`);
const MEDICAL_KEY = new RegExp(`^patients/${UUID}/r2/${UUID}\\.(pdf|jpg|png)$`);
const LAB_KEY = new RegExp(`^orders/${UUID}/r2/${UUID}\\.pdf$`);

type Bucket = 'medical-records' | 'lab-reports';
type Session = NonNullable<Awaited<ReturnType<typeof authenticate>>>;

function isBucket(value: unknown): value is Bucket {
  return value === 'medical-records' || value === 'lab-reports';
}

function r2Object(bucket: Bucket, key: string) {
  const account = requireEnv('R2_ACCOUNT_ID');
  const bucketName = requireEnv('R2_BUCKET_NAME');
  if (!/^[a-f0-9]{32}$/.test(account) || !/^[a-z0-9-]{3,63}$/.test(bucketName)) {
    throw new Error('Invalid private R2 configuration');
  }
  const r2 = new AwsClient({
    accessKeyId: requireEnv('R2_ACCESS_KEY_ID'),
    secretAccessKey: requireEnv('R2_SECRET_ACCESS_KEY'),
    service: 's3',
    region: 'auto',
    retries: 2,
  });
  return { r2, url: new URL(`https://${account}.r2.cloudflarestorage.com/${bucketName}/${bucket}/${key}`) };
}

// Bound the body even when a client omits Content-Length.
async function readBody(req: Request, limit: number): Promise<Request | null> {
  if (!req.body || Number(req.headers.get('Content-Length')) > limit) return null;
  const reader = req.body.getReader();
  const chunks: ArrayBuffer[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value.slice().buffer);
    }
  } finally {
    reader.releaseLock();
  }
  return new Request(req.url, {
    method: 'POST',
    headers: { 'Content-Type': req.headers.get('Content-Type') ?? '' },
    body: new Blob(chunks),
  });
}

function fileType(bytes: Uint8Array) {
  const head = bytes.subarray(0, 1024);
  if (new TextDecoder('latin1').decode(head).includes('%PDF-')) {
    return { mime: 'application/pdf', extension: 'pdf' };
  }
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    return { mime: 'image/jpeg', extension: 'jpg' };
  }
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, i) => head[i] === byte)) {
    return { mime: 'image/png', extension: 'png' };
  }
  return null;
}

function signedLink(url: string) {
  const response = json({ url });
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

async function openDocument(req: Request, { asUser }: Session) {
  const bounded = await readBody(req, 1024);
  if (!bounded) return json({ error: 'Invalid document request.' }, 400);
  const payload = await bounded.json().catch(() => null);
  const bucket: unknown = payload?.bucket;
  const key: unknown = payload?.key;
  if (!isBucket(bucket) || typeof key !== 'string' || !(bucket === 'lab-reports' ? LAB_KEY : MEDICAL_KEY).test(key)) {
    return json({ error: 'Invalid document request.' }, 400);
  }

  const { data, error } = await asUser.rpc('can_read_r2_document', { p_bucket: bucket, p_storage_key: key });
  if (error) throw new Error('Document authorization failed');
  if (data !== true) return json({ error: 'This document isn’t available to your account.' }, 404);

  const { r2, url } = r2Object(bucket, key);
  url.searchParams.set('X-Amz-Expires', String(LINK_SECONDS));
  const request = await r2.sign(url, { method: 'GET', aws: { signQuery: true } });
  return signedLink(request.url);
}

async function uploadDocument(req: Request, bucket: Bucket, { asUser, userId }: Session) {
  const lab = bucket === 'lab-reports';
  const allowedRoles = lab ? ['pathology', 'reception', 'admin'] : ['doctor', 'reception', 'admin'];
  const { data: role } = await asUser.rpc('get_auth_role');
  if (!allowedRoles.includes(role)) return json({ error: 'You don’t have permission to upload here.' }, 403);

  const bounded = await readBody(req, MAX_BYTES + 64 * 1024);
  if (!bounded) return json({ error: 'Files must be 10 MB or smaller.' }, 413);
  const form = await bounded.formData().catch(() => null);
  const file = form?.get('file');
  const metadata = form?.get('metadata');
  if (!(file instanceof File) || file.size < 1 || typeof metadata !== 'string') {
    return json({ error: 'Choose a document to upload.' }, 400);
  }
  if (file.size > MAX_BYTES) return json({ error: 'Files must be 10 MB or smaller.' }, 413);
  const args = JSON.parse(metadata);
  if (!args || typeof args !== 'object' || Array.isArray(args)) return json({ error: 'Invalid document details.' }, 400);
  const owner = lab ? args.p_order_id : args.p_patient_profile_id;
  if (typeof owner !== 'string' || !ID.test(owner)) return json({ error: 'Invalid document details.' }, 400);

  const bytes = await file.arrayBuffer();
  const type = fileType(new Uint8Array(bytes));
  if (!type || type.mime !== file.type || (lab && type.extension !== 'pdf')) {
    return json({ error: lab ? 'Upload a valid PDF report.' : 'Upload a valid PDF, JPG or PNG file.' }, 422);
  }
  const key = `${lab ? 'orders' : 'patients'}/${owner}/r2/${crypto.randomUUID()}.${type.extension}`;
  const checksum = lab
    ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), byte => byte.toString(16).padStart(2, '0')).join('')
    : null;
  const { r2, url } = r2Object(bucket, key);
  const db = serverClient();

  const upload = await r2.fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': type.mime, 'Cache-Control': 'private, no-store', 'If-None-Match': '*' },
    body: bytes,
  });
  if (!upload.ok) throw new Error('R2 write failed');

  const { error: stageError } = await db.from('private_document_uploads').insert({
    bucket, storage_key: key, uploader_id: userId, file_size: file.size, mime_type: type.mime, checksum,
  });
  if (stageError) {
    await r2.fetch(url, { method: 'DELETE' }).catch(() => undefined);
    throw new Error('Could not stage document');
  }

  const shared = { p_storage_key: key, p_file_name: args.p_file_name, p_file_size: file.size };
  const { error } = lab
    ? await asUser.rpc('register_lab_report', {
      ...shared, p_order_id: owner, p_test_id: args.p_test_id, p_checksum: checksum,
      p_correction_reason: args.p_correction_reason, p_original_file_size: args.p_original_file_size,
    })
    : await asUser.rpc('register_medical_document', {
      ...shared, p_patient_profile_id: owner, p_appointment_id: args.p_appointment_id,
      p_document_type: args.p_document_type, p_title: args.p_title, p_mime_type: type.mime,
      p_record_date: args.p_record_date, p_notes: args.p_notes, p_replaces_id: args.p_replaces_id,
      p_replace_reason: args.p_replace_reason,
    });
  if (!error) return json({ ok: true });

  // A committed registration consumes this row. Never delete its R2 object
  // when the database response was lost or the registration outcome is unclear.
  const { data: unstaged } = await db.from('private_document_uploads').delete()
    .eq('bucket', bucket).eq('storage_key', key).select('storage_key').maybeSingle();
  if (unstaged) {
    try {
      const removed = await r2.fetch(url, { method: 'DELETE' });
      if (!removed.ok) console.error('private-documents: failed to remove unregistered upload');
    } catch {
      console.error('private-documents: failed to remove unregistered upload');
    }
  }
  if (['42501', '23505', '23514', 'P0002'].includes(error.code)) return fromDbError(error);
  if (error.code === '22P02' || error.code === '22007') return json({ error: 'Invalid document details.' }, 400);
  throw new Error('Could not register document');
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  try {
    const session = await authenticate(req);
    if (!session) return json({ error: 'Please sign in.' }, 401);
    const contentType = req.headers.get('Content-Type') ?? '';
    if (contentType.startsWith('application/json')) return await openDocument(req, session);
    const bucket = new URL(req.url).searchParams.get('bucket');
    if (!isBucket(bucket) || !contentType.startsWith('multipart/form-data')) {
      return json({ error: 'Invalid upload request.' }, 400);
    }
    return await uploadDocument(req, bucket, session);
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: 'Invalid document details.' }, 400);
    console.error('private-documents: request failed');
    return json({ error: 'Private document storage is temporarily unavailable. Please try again.' }, 503);
  }
});
