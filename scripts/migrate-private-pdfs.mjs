import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { AwsClient } from 'aws4fetch';

const sources = [
  { table: 'medical_documents', bucket: 'medical-records', owner: 'patient_profile_id', prefix: 'patients' },
  { table: 'pathology_reports', bucket: 'lab-reports', owner: 'order_id', prefix: 'orders' },
];
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const maxBytes = 10 * 1024 * 1024;
const pageSize = 100;

function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} in the local migration environment.`);
  return value;
}

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function destination() {
  const account = env('R2_ACCOUNT_ID');
  const bucket = env('R2_BUCKET_NAME');
  if (!/^[a-f0-9]{32}$/.test(account) || !/^[a-z0-9-]{3,63}$/.test(bucket)) {
    throw new Error('Check R2_ACCOUNT_ID and R2_BUCKET_NAME.');
  }
  return {
    base: `https://${account}.r2.cloudflarestorage.com/${bucket}`,
    client: new AwsClient({
      service: 's3',
      region: 'auto',
      accessKeyId: env('R2_ACCESS_KEY_ID'),
      secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
    }),
  };
}

function legacyPdfs(query, source) {
  const legacy = query.not('storage_key', 'like', `${source.prefix}/%/r2/%`);
  return source.table === 'medical_documents'
    ? legacy.eq('mime_type', 'application/pdf')
    : legacy.ilike('file_name', '%.pdf');
}

async function copyPdf(db, r2, source, row) {
  const owner = row[source.owner];
  if (!uuid.test(row.id) || !uuid.test(owner)) return 'invalid metadata';
  const key = `${source.prefix}/${owner}/r2/${row.id}.pdf`;
  const { data, error } = await db.storage.from(source.bucket).download(row.storage_key);
  if (error || !data) return 'source unavailable';
  if (data.size < 1 || data.size > maxBytes) return 'invalid source size';
  const bytes = Buffer.from(await data.arrayBuffer());
  if (!bytes.subarray(0, 1024).includes('%PDF-')) return 'invalid source PDF';
  const digest = sha256(bytes);
  if (row.checksum && row.checksum.toLowerCase() !== digest) return 'source checksum mismatch';

  const url = `${r2.base}/${source.bucket}/${key}`;
  const copied = await r2.client.fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/pdf', 'Cache-Control': 'private, no-store', 'If-None-Match': '*' },
    body: bytes,
  });
  if (!copied.ok && copied.status !== 412) return 'R2 write failed';

  // A retry can reuse the same object only if its content matches the source.
  const check = await r2.client.fetch(url);
  if (!check.ok || Number(check.headers.get('Content-Length')) !== bytes.length
      || sha256(Buffer.from(await check.arrayBuffer())) !== digest) return 'R2 copy verification failed';

  // Keep the old blob. Update only the row we copied, provided it still points
  // at the same legacy key.
  const { data: updated, error: updateError } = await db.from(source.table).update({ storage_key: key })
    .eq('id', row.id).eq('storage_key', row.storage_key).select('id').maybeSingle();
  if (updateError || !updated) return 'metadata update failed or row changed';
  return null;
}

async function main() {
  const flags = process.argv.slice(2);
  if (flags.includes('--help')) {
    console.log('Usage: node --env-file=supabase/.env.r2-migration.local scripts/migrate-private-pdfs.mjs [--apply]');
    return;
  }
  if (flags.length > 1 || (flags.length && flags[0] !== '--apply')) throw new Error('Use --help for usage.');
  const apply = flags[0] === '--apply';
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
  const r2 = apply ? destination() : null;

  for (const source of sources) {
    if (!apply) {
      const { count, error } = await legacyPdfs(db.from(source.table).select('id', { count: 'exact', head: true }), source);
      if (error) throw new Error(`Could not count PDFs in ${source.table}. Check the connection and service role.`);
      console.log(`${source.table}: ${count} legacy PDFs eligible (dry run).`);
      continue;
    }

    let cursor;
    let moved = 0;
    const failures = new Map();
    while (true) {
      const checksum = source.table === 'pathology_reports' ? ', checksum' : '';
      let query = legacyPdfs(db.from(source.table).select(`id, storage_key, ${source.owner}${checksum}`), source)
        .order('id').limit(pageSize);
      if (cursor) query = query.gt('id', cursor);
      const { data: rows, error } = await query;
      if (error) throw new Error(`Could not list legacy PDFs in ${source.table}. Previous successful copies remain valid.`);
      if (!rows.length) break;
      cursor = rows.at(-1).id;
      for (const row of rows) {
        const failure = await copyPdf(db, r2, source, row).catch(() => 'transfer interrupted');
        if (failure) failures.set(failure, (failures.get(failure) ?? 0) + 1);
        else moved++;
      }
    }
    console.log(`${source.table}: ${moved} PDFs copied, verified and relinked.`);
    for (const [reason, count] of failures) console.error(`  ${count} skipped (${reason}).`);
    if (failures.size) process.exitCode = 1;
  }
}

try {
  await main();
} catch (error) {
  // Do not print SDK responses, file names, storage keys, or signed URLs.
  console.error(error instanceof Error && /^(Set |Check R2|Use --help|Could not )/.test(error.message)
    ? error.message
    : 'Migration stopped. Check the Supabase and R2 connection settings.');
  process.exitCode = 1;
}
