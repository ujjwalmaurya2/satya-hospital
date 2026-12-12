import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { as, createDb, createUser, type Caller } from './sql/harness';

const admin = { role: 'authenticated', sub: '00000000-0000-4000-8000-000000000801' } as const;
const patient = { role: 'authenticated', sub: '00000000-0000-4000-8000-000000000802' } as const;
const other = { role: 'authenticated', sub: '00000000-0000-4000-8000-000000000803' } as const;
const lab = { role: 'authenticated', sub: '00000000-0000-4000-8000-000000000804' } as const;
const service = { role: 'service_role' } as const;
const id = '00000000-0000-4000-8000-000000000811';
const endpoint = 'https://fcm.googleapis.com/fcm/send/local-test';
const script = readFileSync(resolve('supabase/migrations/20261212000015_staff_settings_and_patient_notifications.sql'), 'utf8');
const backgroundPush = readFileSync(resolve('supabase/migrations/20261213000016_patient_document_and_background_push.sql'), 'utf8');
let db: Awaited<ReturnType<typeof createDb>>;
const run = (caller: Caller, sql: string, args: unknown[] = []) => as(db, caller, sql, args);

beforeAll(async () => {
  db = await createDb();
  await db.exec(script);
  await db.exec(script);
  await db.exec(backgroundPush);
  await db.exec(backgroundPush);
  await createUser(db, admin.sub, 'admin@example.test', 'admin');
  await createUser(db, patient.sub, 'first@example.test');
  await createUser(db, other.sub, 'second@example.test');
  await createUser(db, lab.sub, 'lab@example.test', 'pathology');
}, 180_000);
afterAll(async () => { await db?.close(); });

it('limits publishing to the service boundary and validates the initiating admin', async () => {
  const sql = 'SELECT public.publish_patient_announcement($1,$2,$3,$4,$5,$6)';
  const args = [id, admin.sub, 'Holiday hours', 'Reception opens at 10.', '/contact', 'push'];
  await expect(run(patient, sql, args)).rejects.toThrow(/permission denied/i);
  await expect(run(service, sql, [id, patient.sub, ...args.slice(2)])).rejects.toThrow(/Super Admin/);
  await run(service, 'SELECT public.register_patient_push_subscription($1,$2,$3,$4)', [endpoint, patient.sub, 'a'.repeat(87), 'b'.repeat(22)]);
  await expect(run(patient, 'SELECT endpoint FROM public.patient_push_subscriptions')).rejects.toThrow(/permission denied/i);
  await run(service, sql, args);
  await run(service, sql, args);
  const audit = await db.query("SELECT id FROM public.audit_logs WHERE action_type = 'announcement.published'");
  expect(audit.rows).toHaveLength(1);
  await expect(run(service, sql, [id, admin.sub, 'Different', ...args.slice(3)])).rejects.toThrow(/already used/);
});

it('keeps push attempts private, claims once and scopes inbox read receipts to the patient', async () => {
  const claim = 'SELECT * FROM public.claim_patient_push_attempts($1)';
  await expect(run(lab, claim, [id])).rejects.toThrow(/permission denied/i);
  expect((await run(service, claim, [id])).rows).toHaveLength(1);
  expect((await run(service, claim, [id])).rows).toHaveLength(0);
  expect((await run(patient, 'SELECT id FROM public.patient_announcements')).rows).toHaveLength(1);
  expect((await run(lab, 'SELECT id FROM public.patient_announcements')).rows).toHaveLength(0);
  await expect(run(patient, 'SELECT created_by_name FROM public.patient_announcements')).rejects.toThrow(/permission denied/i);
  await run(patient, 'SELECT public.mark_patient_announcement_read($1)', [id]);
  await run(patient, 'SELECT public.mark_patient_announcement_read($1)', [id]);
  expect((await run(patient, 'SELECT read_at FROM public.patient_announcement_reads')).rows).toHaveLength(1);
  expect((await run(other, 'SELECT read_at FROM public.patient_announcement_reads')).rows).toHaveLength(0);
  await expect(run(lab, 'SELECT public.mark_patient_announcement_read($1)', [id])).rejects.toThrow(/Patient access/);
  expect((await run(service, 'SELECT queued, sending FROM public.patient_push_history(0)')).rows).toEqual([{ queued: 0, sending: 1 }]);
});

it('saves validated hospital settings and audits the change only for Super Admin', async () => {
  const settings = {
    opdStartTime: '09:30', onlineCutoffTime: '09:00', maxDailyCapacity: 42, maxAdvanceBookingDays: 15,
    consultationFee: 500, operatingDays: ['Monday'], holidays: ['2026-12-25'],
    isOnlinePaymentEnabled: false, isPolicyApprovedByHospital: false, emergencyPhone: '+91 1234567890', noticeBanner: 'Test notice',
  };
  const sql = 'SELECT public.save_staff_hospital_settings($1::jsonb)';
  await expect(run(lab, sql, [settings])).rejects.toThrow(/Super Admin/);
  await expect(run(admin, sql, [{ ...settings, onlineCutoffTime: '10:00' }])).rejects.toThrow(/Check the timings/);
  await expect(run(admin, sql, [{ ...settings, isOnlinePaymentEnabled: true }])).rejects.toThrow(/approved policy/);
  await run(admin, sql, [settings]);
  expect((await db.query('SELECT max_daily_capacity, notice_banner FROM public.hospital_settings')).rows)
    .toEqual([{ max_daily_capacity: 42, notice_banner: 'Test notice' }]);
});

it('saves package price and included tests together without writing invalid edits', async () => {
  const test = (await db.query<{ id: string }>('SELECT id FROM public.pathology_tests LIMIT 1')).rows[0].id;
  const sql = 'SELECT public.save_staff_lab_package($1,$2::jsonb,$3::uuid[]) id';
  const pkg = { package_code: 'CHECK-TEST', name: 'Test package', price: 100, is_active: true, is_demo: true };
  await expect(run(patient, sql, [null, pkg, '{' + test + '}'])).rejects.toThrow(/Pathology staff/);
  const created = await run(lab, sql, [null, pkg, '{' + test + ',' + test + '}']);
  const key = created.rows[0].id;
  await expect(run(lab, sql, [key, { ...pkg, price: 999 }, '{' + id + '}'])).rejects.toThrow(/included tests/);
  expect((await db.query('SELECT name, price::int, (SELECT count(*)::int FROM public.pathology_package_tests WHERE package_id = $1) tests FROM public.pathology_packages WHERE id = $1', [key])).rows)
    .toEqual([{ name: 'Test package', price: 100, tests: 1 }]);
});

it('queues verified prescriptions and released reports only for the patient who can read them', async () => {
  const profile = (await db.query<{ id: string }>(`INSERT INTO public.patient_profiles (profile_id, full_name, phone, gender)
    VALUES ($1,'Synthetic patient','9000000000','female') RETURNING id`, [patient.sub])).rows[0].id;
  const rx = '00000000-0000-4000-8000-000000000821';
  const report = '00000000-0000-4000-8000-000000000822';
  const otherEndpoint = 'https://fcm.googleapis.com/fcm/send/other-test-device';
  await run(service, 'SELECT public.register_patient_push_subscription($1,$2,$3,$4)', [otherEndpoint, other.sub, 'c'.repeat(87), 'd'.repeat(22)]);
  await db.query(`INSERT INTO public.medical_documents
    (id, patient_profile_id, document_type, title, file_name, file_size, storage_key, uploader_id, uploader_role)
    VALUES ($1,$2,'prescription','Synthetic prescription','fixture.pdf',100,'fixture-rx',$3,'admin')`, [rx, profile, admin.sub]);
  await db.query(`INSERT INTO public.pathology_reports
    (id, report_code, patient_profile_id, lab_accession_number, test_name, storage_key, file_name, file_size, uploaded_by)
    VALUES ($1,'fixture-report',$2,'fixture-accession','Synthetic report','fixture-report','fixture.pdf',100,$3)`, [report, profile, lab.sub]);
  const inbox = 'SELECT id,title,destination FROM public.patient_announcements ORDER BY destination';
  expect((await run(patient, inbox)).rows).toHaveLength(1);

  await db.query("UPDATE public.medical_documents SET verification_status = 'verified' WHERE id = $1", [rx]);
  await db.query("UPDATE public.medical_documents SET verification_status = 'verified' WHERE id = $1", [rx]);
  await db.query("UPDATE public.pathology_reports SET verified_at = now() WHERE id = $1", [report]);
  expect((await run(patient, inbox)).rows).toHaveLength(2);
  await db.query("UPDATE public.pathology_reports SET status = 'published', published_at = now() WHERE id = $1", [report]);
  await db.query("UPDATE public.pathology_reports SET status = 'published' WHERE id = $1", [report]);

  const notices = (await run(patient, inbox)).rows.filter(row => row.id !== id);
  expect(notices.map(({ title, destination }) => ({ title, destination }))).toEqual([
    { title: 'New prescription', destination: '/patient/prescriptions' },
    { title: 'New lab report', destination: '/patient/reports' },
  ]);
  expect((await run(other, inbox)).rows).toHaveLength(1);
  expect((await run(service, 'SELECT id FROM public.patient_push_history(0)')).rows).toEqual([{ id }]);
  await run(other, 'SELECT public.mark_patient_announcement_read($1)', [notices[0].id]);
  expect((await run(other, 'SELECT read_at FROM public.patient_announcement_reads')).rows).toHaveLength(0);
  const pending = 'SELECT id FROM public.pending_patient_push_announcements()';
  await expect(run(patient, pending)).rejects.toThrow(/permission denied/i);
  expect((await run(service, pending)).rows).toHaveLength(2);
  for (const notice of notices) {
    const claim = 'SELECT endpoint,user_id FROM public.claim_patient_push_attempts($1)';
    expect((await run(service, claim, [notice.id])).rows).toEqual([{ endpoint, user_id: patient.sub }]);
    expect((await run(service, claim, [notice.id])).rows).toHaveLength(0);
  }
});
