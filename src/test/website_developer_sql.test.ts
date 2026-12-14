import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { as, createDb, createUser } from './sql/harness';

const IDS = {
  admin: 'da000000-0000-4000-8000-000000000001',
  developer: 'da000000-0000-4000-8000-000000000002',
  reception: 'da000000-0000-4000-8000-000000000003',
  patient: 'da000000-0000-4000-8000-000000000004',
  inactive: 'da000000-0000-4000-8000-000000000005',
  testimonial: 'da000000-0000-4000-8000-000000000006',
  photo: 'da000000-0000-4000-8000-000000000007',
};
const caller = (k: keyof typeof IDS) => ({ role: 'authenticated' as const, sub: IDS[k] });
const anon = { role: 'anon' as const };
let db: PGlite;

const migration = readFileSync(resolve(__dirname, '../../supabase/migrations/20261214000017_website_developer_panel.sql'), 'utf8');
const galleryPath = IDS.photo + '.webp';

beforeAll(async () => {
  db = await createDb();
  await db.exec(
    'CREATE SCHEMA storage; CREATE TABLE storage.buckets (id text PRIMARY KEY, name text, public boolean, file_size_limit integer, allowed_mime_types text[]); ' +
    'CREATE TABLE storage.objects (bucket_id text, name text, PRIMARY KEY (bucket_id, name)); ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY; ' +
    'GRANT USAGE ON SCHEMA storage TO anon, authenticated; GRANT SELECT, INSERT ON storage.objects TO anon, authenticated;'
  );
  await db.exec(migration);
  await db.exec(migration);
  for (const role of ['admin', 'developer', 'reception', 'patient', 'inactive'] as const) {
    await createUser(db, IDS[role], role + '@website.test', role === 'admin' || role === 'reception' ? role : 'patient');
  }
  await as(db, caller('admin'), "SELECT public.set_user_role('developer@website.test', 'developer', true)");
  await as(db, caller('admin'), "SELECT public.set_user_role('inactive@website.test', 'developer', false)");
}, 120_000);

afterAll(async () => { await db?.close(); });

describe('Website Developer Panel migration', () => {
  it('allows web editors and keeps unauthorised accounts out of settings and uploads', async () => {
    for (const role of ['developer', 'admin'] as const) {
      expect((await as(db, caller(role), 'SELECT public.can_manage_website() allowed')).rows).toEqual([{ allowed: true }]);
    }
    for (const identity of [anon, caller('patient'), caller('reception'), caller('inactive')]) {
      await expect(as(db, identity, "SELECT public.save_website_price('opd', NULL, 500, NULL)")).rejects.toThrow(/permission denied|Developer access/);
      await expect(as(db, identity, "INSERT INTO storage.objects VALUES ('website-gallery', $1)", [galleryPath])).rejects.toThrow(/row-level security/);
    }
    await expect(as(db, caller('developer'), "INSERT INTO storage.objects VALUES ('private-medical', $1)", [galleryPath])).rejects.toThrow(/row-level security/);
    await expect(as(db, caller('developer'), "SELECT public.set_user_role('developer@website.test', 'admin', true)")).rejects.toThrow(/Super Admin/);
    expect((await as(db, caller('developer'), 'SELECT id FROM public.patient_profiles')).rows).toHaveLength(0);
    expect((await as(db, caller('developer'), 'SELECT id FROM public.appointments')).rows).toHaveLength(0);
  });

  it('publishes contact and page copy without overwriting booking settings', async () => {
    const original = (await db.query<{ id: string; version: string; is_online_payment_enabled: boolean }>(
      'SELECT id, updated_at::text AS version, is_online_payment_enabled FROM public.hospital_settings ORDER BY updated_at DESC LIMIT 1'
    )).rows[0];
    const values = {
      hospitalName: 'Satya Hospital', address: 'B113, Rasulabad, Prayagraj', phone: '+91 98765 43210',
      emergencyPhone: '+91 98765 43211', email: 'hello@website.test', noticeBanner: 'OPD update',
      copy: { homeTitle: 'Care for every generation', servicesIntro: 'Consult the hospital team.' },
    };
    await expect(as(db, caller('developer'), 'SELECT public.save_website_information($1, $2, $3)', [
      original.id, original.version, { ...values, phone: '+-----' },
    ])).rejects.toThrow(/contact details/);
    await as(db, caller('developer'), 'SELECT public.save_website_information($1, $2, $3)', [original.id, original.version, values]);
    const published = (await as(db, anon, 'SELECT hospital_name, phone, website_copy, is_online_payment_enabled FROM public.hospital_settings WHERE id = $1', [original.id])).rows[0];
    expect(published).toEqual({ hospital_name: values.hospitalName, phone: values.phone, website_copy: values.copy, is_online_payment_enabled: original.is_online_payment_enabled });
    await expect(as(db, caller('developer'), 'SELECT public.save_website_information($1, $2, $3)', [original.id, original.version, values])).rejects.toThrow(/Settings changed/);
  });

  it('updates authoritative OPD, test and package prices and rejects stale or invalid edits', async () => {
    const settings = (await db.query<{ id: string; consultation_fee: string | null }>('SELECT id, consultation_fee FROM public.hospital_settings ORDER BY updated_at DESC LIMIT 1')).rows[0];
    await as(db, caller('developer'), "SELECT public.save_website_price('opd', $1, 500, $2)", [settings.id, settings.consultation_fee]);
    expect((await db.query<{ consultation_fee: string }>('SELECT consultation_fee FROM public.hospital_settings WHERE id = $1', [settings.id])).rows[0].consultation_fee).toBe('500.00');
    for (const [kind, table] of [['test', 'pathology_tests'], ['package', 'pathology_packages']]) {
      const row = (await db.query<{ id: string; price: string }>('SELECT id, price FROM public.' + table + ' LIMIT 1')).rows[0];
      await db.query('UPDATE public.' + table + ' SET is_demo = false WHERE id = $1', [row.id]);
      await as(db, caller('developer'), 'SELECT public.save_website_price($1, $2, 235.50, $3)', [kind, row.id, row.price]);
      expect((await db.query<{ price: string }>('SELECT price FROM public.' + table + ' WHERE id = $1', [row.id])).rows[0].price).toBe('235.50');
      await expect(as(db, caller('developer'), 'SELECT public.save_website_price($1, $2, 710, $3)', [kind, row.id, row.price])).rejects.toThrow(/price changed/);
      await expect(as(db, caller('developer'), 'SELECT public.save_website_price($1, $2, -1, 235.50)', [kind, row.id])).rejects.toThrow(/rupee amount/);
    }
  });

  it('keeps drafts out of public lists and shows only published media and testimonials', async () => {
    const review = {
      patient_name: 'Test reviewer', locality: 'Civil Lines', department: 'Medicine',
      service_type: 'OPD', comment: 'An example testimonial for the test.', is_approved: false,
    };
    const photo = { title: 'Tour photo', image_alt: 'A clean waiting area', category: 'reception', room_info: '', description: '', is_active: false };
    await as(db, caller('developer'), "INSERT INTO storage.objects VALUES ('website-gallery', $1)", [galleryPath]);
    await as(db, caller('developer'), 'SELECT public.save_website_gallery_item($1, $2, $3)', [IDS.photo, galleryPath, photo]);
    await as(db, caller('developer'), 'SELECT public.save_website_testimonial($1, $2)', [IDS.testimonial, review]);
    const visible = async (table: string, id: string, identity: typeof anon | ReturnType<typeof caller>) => (await as(db, identity, 'SELECT id FROM public.' + table + ' WHERE id = $1', [id])).rows.length;
    expect(await visible('gallery_items', IDS.photo, anon)).toBe(0);
    expect(await visible('testimonials', IDS.testimonial, anon)).toBe(0);
    expect(await visible('gallery_items', IDS.photo, caller('developer'))).toBe(1);
    expect(await visible('testimonials', IDS.testimonial, caller('developer'))).toBe(1);
    await as(db, caller('developer'), 'SELECT public.save_website_gallery_item($1, $2, $3)', [IDS.photo, galleryPath, { ...photo, is_active: true }]);
    await as(db, caller('developer'), 'SELECT public.save_website_testimonial($1, $2)', [IDS.testimonial, { ...review, is_approved: true }]);
    expect(await visible('gallery_items', IDS.photo, anon)).toBe(1);
    expect(await visible('testimonials', IDS.testimonial, anon)).toBe(1);
    expect((await db.query("SELECT id FROM public.audit_logs WHERE action_type LIKE 'website.%'")).rows.length).toBeGreaterThanOrEqual(8);
  });
});
