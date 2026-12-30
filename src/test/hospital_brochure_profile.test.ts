import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOSPITAL_PROFILE_INFO } from '../data/hospitalProfile';
import { initialDepartments, initialDoctors, initialHospitalSettings } from '../data/mockData';
import { createDb } from './sql/harness';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

describe('Satya Hospital brochure doctors, departments, facilities, and contact profile', () => {
  it('stores all 8 official English-named doctors with verified qualifications and specialties', () => {
    expect(initialDoctors.map(d => d.fullName)).toEqual([
      'Dr. Ajeet Singh',
      'Dr. C. S. Singh',
      'Dr. Deepika Nautiyal',
      'Dr. Shivangini Yadav',
      'Dr. Malvika Singh',
      'Dr. Anil Kumar',
      'Dr. K. Rao',
      'Dr. Swati Singh',
    ]);

    // User requirement: all names must be in English, not Hindi/Devanagari
    for (const doc of initialDoctors) {
      expect(DEVANAGARI_RE.test(doc.fullName)).toBe(false);
      expect(DEVANAGARI_RE.test(doc.qualifications)).toBe(false);
      expect(DEVANAGARI_RE.test(doc.designation)).toBe(false);
      expect(DEVANAGARI_RE.test(doc.department)).toBe(false);
    }

    const ajeet = initialDoctors.find(d => d.fullName === 'Dr. Ajeet Singh');
    expect(ajeet?.qualifications).toContain('SDMH Jaipur');
    expect(ajeet?.qualifications).toContain('DNB (Pediatrics)');
    expect(ajeet?.qualifications).toContain('PGPN');
    expect(ajeet?.qualifications).toContain('MIAP');
    expect(ajeet?.designation).toBe('Consultant Pediatrician & Neonatologist');
    expect(ajeet?.photoUrl).toBe('/images/dr-ajit-singh.jpg');

    const malvika = initialDoctors.find(d => d.fullName === 'Dr. Malvika Singh');
    expect(malvika?.qualifications).toContain('BDS');
    expect(malvika?.qualifications).toContain('MIDA');
    expect(malvika?.designation).toBe('Dental Surgeon');

    const anil = initialDoctors.find(d => d.fullName === 'Dr. Anil Kumar');
    expect(anil?.availableDays).toEqual(['Tuesday', 'Saturday']);
    expect(anil?.qualifications).toContain('Dermatologist');

    const rao = initialDoctors.find(d => d.fullName === 'Dr. K. Rao');
    expect(rao?.qualifications).toContain('MD (Chest)');
    expect(rao?.qualifications).toContain('CCEBDM (Diabetes)');

    const swati = initialDoctors.find(d => d.fullName === 'Dr. Swati Singh');
    expect(swati?.designation).toBe('Clinical Nutritionist');
    expect(swati?.qualifications).toContain('M.Sc. Nutrition Science');
  });

  it('includes all 8 clinical departments plus Pathology Lab without placeholders', () => {
    expect(initialDepartments.map(d => d.name)).toEqual([
      'Pediatrics',
      'Neonatology',
      'Medicine',
      'Gyne & Obs',
      'Dentistry',
      'TB Chest',
      'Dermatology',
      'Clinical Nutrition & Dietetics',
      'Pathology & Diagnostic Laboratory',
    ]);
  });

  it('includes all 12 official facilities, 24x7 emergency banner, and Teliarganj address without placeholders', () => {
    expect([...HOSPITAL_PROFILE_INFO.facilitiesList]).toEqual([
      'OPD',
      'IPD',
      'O.T.',
      'NICU',
      'ICU',
      'PICU',
      'CPAP',
      'BiPAP',
      'LAB',
      'Ventilator',
      'Pharmacy',
      'Dentistry',
    ]);
    expect(HOSPITAL_PROFILE_INFO.emergencyBanner).toContain('24×7 Hour Emergency Services');
    expect(initialHospitalSettings.address).toBe('B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj, Uttar Pradesh 211004');
    expect(initialHospitalSettings.phone).toBe('0532 40 30 111');
    expect(initialHospitalSettings.emergencyPhone).toBe('+91 75258 63035');
    expect(initialHospitalSettings.email).toBe('satya.hospital23@gmail.com');
    expect(initialHospitalSettings.address).not.toMatch(/placeholder/i);
    expect(initialHospitalSettings.phone).not.toMatch(/placeholder/i);
  });

  it('includes all cropped & AI-enhanced hospital photographs on disk', () => {
    for (const file of ['dr-ajit-singh.jpg', 'dr-anil-kumar.jpg', 'dr-k-rao.jpg', 'dr-swati-singh.jpg', 'satya-reception-corridor.jpg', 'satya-nicu-ward.jpg']) {
      expect(existsSync(resolve(__dirname, '../../public/images', file))).toBe(true);
    }
  });

  it('applies SQL migration 20261130000013 cleanly and idempotently in Postgres', async () => {
    const sql = readFileSync(
      resolve(__dirname, '../../supabase/migrations/20261130000013_hospital_brochure_profile.sql'),
      'utf8'
    );
    const db = await createDb();
    await db.exec(sql);
    await db.exec(sql);

    const settings = (
      await db.query<{ address: string; phone: string; emergency_phone: string; email: string }>(
        `SELECT address, phone, emergency_phone, email FROM public.hospital_settings LIMIT 1`
      )
    ).rows[0];
    expect(settings.address).toBe('B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj, Uttar Pradesh 211004');
    expect(settings.phone).toBe('+91 75258 63035');
    expect(settings.emergency_phone).toBe('+91 75258 63035');
    expect(settings.email).toBe('satya.hospital23@gmail.com');

    const sql2 = readFileSync(
      resolve(__dirname, '../../supabase/migrations/20261231000019_sync_doctors_board.sql'),
      'utf8'
    );
    await db.exec(sql2);
    await db.exec(sql2);

    const activeDoctors = (
      await db.query<{ full_name: string; photo_url: string | null }>(
        `SELECT full_name, photo_url FROM public.doctor_profiles WHERE is_active = true ORDER BY created_at ASC, full_name ASC`
      )
    ).rows;
    expect(activeDoctors.map(d => d.full_name)).toEqual([
      'Dr. Ajeet Singh',
      'Dr. C. S. Singh',
      'Dr. Deepika Nautiyal',
      'Dr. Shivangini Yadav',
      'Dr. Malvika Singh',
      'Dr. Anil Kumar',
      'Dr. K. Rao',
      'Dr. Swati Singh',
    ]);
    expect(activeDoctors[0].photo_url).toBe('/images/dr-ajit-singh.jpg');

    const activeDepts = (
      await db.query<{ name: string }>(
        `SELECT name FROM public.departments WHERE is_active = true ORDER BY display_order ASC`
      )
    ).rows;
    expect(activeDepts.map(d => d.name)).toEqual([
      'Pediatrics',
      'Neonatology',
      'Medicine',
      'Gyne & Obs',
      'Dentistry',
      'TB Chest',
      'Dermatology',
      'Clinical Nutrition & Dietetics',
      'Pathology & Diagnostic Laboratory',
    ]);

    const gallery = (
      await db.query<{ title: string; image_src: string | null }>(
        `SELECT title, image_src FROM public.gallery_items WHERE is_active = true`
      )
    ).rows;
    const titles = new Map(gallery.map(g => [g.title, g.image_src]));
    expect(titles.get('Pediatric consultation with Dr. Ajeet Singh')).toBe('/images/dr-ajit-singh.jpg');
    expect(titles.get('NICU & PICU Intensive Care Ward')).toBe('/images/satya-nicu-ward.jpg');
    expect(titles.get('Central reception & outpatient corridor')).toBe('/images/satya-reception-corridor.jpg');
  }, 120_000);
});
