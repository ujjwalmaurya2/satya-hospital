import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { initialDepartments, initialHospitalSettings, initialPathologyTests } from '../data/mockData';
import {
  formatInr,
  OFFICIAL_PATHOLOGY_TESTS,
  PATHOLOGY_CATEGORY_ORDER,
  PATHOLOGY_LAB_INFO,
  pathologyWhatsAppHref,
  sortPathologyCategories,
  sortPathologyTests,
  SPECIAL_HEALTH_PACKAGES,
  TUESDAY_FREE_SUGAR_ANNOUNCEMENT,
} from '../data/pathologyRateList';
import { supabaseService } from '../services/supabaseService';
import { as, createDb, createUser } from './sql/harness';

/**
 * Authoritative 33-entry table verified item-by-item against BOTH attached
 * SATYA PATHOLOGY rate-list PDFs (categorized 8-group sheet + 1-33 master table).
 */
const EXPECTED_33_RATE_LIST = [
  { serial: 1, code: 'HB', name: 'HB (Hemoglobin)', category: 'Hematology & Coagulation', price: 50, formatted: '₹50' },
  { serial: 2, code: 'CBC', name: 'CBC (Complete Blood Count)', category: 'Hematology & Coagulation', price: 300, formatted: '₹300' },
  { serial: 3, code: 'CRP', name: 'CRP (C-Reactive Protein)', category: 'Serology & Infectious Diseases', price: 500, formatted: '₹500' },
  { serial: 4, code: 'LFT', name: 'LFT (Liver Function Test)', category: 'Organ & Hormone Profiles', price: 600, formatted: '₹600' },
  { serial: 5, code: 'KFT', name: 'KFT (Kidney Function Test)', category: 'Organ & Hormone Profiles', price: 700, formatted: '₹700' },
  { serial: 6, code: 'RFT', name: 'RFT (Renal Function Test)', category: 'Organ & Hormone Profiles', price: 800, formatted: '₹800' },
  { serial: 7, code: 'SGOT', name: 'SGOT', category: 'Liver & Kidney Biochemistry', price: 150, formatted: '₹150' },
  { serial: 8, code: 'SGPT', name: 'SGPT', category: 'Liver & Kidney Biochemistry', price: 150, formatted: '₹150' },
  { serial: 9, code: 'BLOOD-GROUP-RH', name: 'Blood Group RH', category: 'Hematology & Coagulation', price: 150, formatted: '₹150' },
  { serial: 10, code: 'FBS-PPBS', name: 'FBS & PPBS (Fasting & Postprandial Blood Sugar)', category: 'Diabetes & Blood Sugar', price: 100, formatted: '₹100' },
  { serial: 11, code: 'THYROID-PROFILE', name: 'Thyroid Profile', category: 'Organ & Hormone Profiles', price: 500, formatted: '₹500' },
  { serial: 12, code: 'IRON-PROFILE', name: 'Iron Profile', category: 'Vitamins & Iron Studies', price: 500, formatted: '₹500' },
  { serial: 13, code: 'LIPID', name: 'Lipid Profile', category: 'Organ & Hormone Profiles', price: 550, formatted: '₹550' },
  { serial: 14, code: 'TIBC-SAT', name: 'TIBC % Saturation', category: 'Vitamins & Iron Studies', price: 800, formatted: '₹800' },
  { serial: 15, code: 'S-CALCIUM', name: 'S. Calcium', category: 'Electrolytes & Minerals', price: 200, formatted: '₹200' },
  { serial: 16, code: 'S-POTASSIUM', name: 'S. Potassium', category: 'Electrolytes & Minerals', price: 200, formatted: '₹200' },
  { serial: 17, code: 'S-SODIUM', name: 'S. Sodium', category: 'Electrolytes & Minerals', price: 200, formatted: '₹200' },
  { serial: 18, code: 'S-ELECTROLYTE', name: 'S. Electrolyte', category: 'Electrolytes & Minerals', price: 600, formatted: '₹600' },
  { serial: 19, code: 'S-CREATININE', name: 'S. Creatinine', category: 'Liver & Kidney Biochemistry', price: 150, formatted: '₹150' },
  { serial: 20, code: 'S-BILIRUBIN', name: 'S. Bilirubin (Total / Direct / Indirect)', category: 'Liver & Kidney Biochemistry', price: 240, formatted: '₹240' },
  { serial: 21, code: 'URIC-ACID', name: 'Uric Acid', category: 'Liver & Kidney Biochemistry', price: 100, formatted: '₹100' },
  { serial: 22, code: 'URINE-CS', name: 'Urine C/S (Culture & Sensitivity)', category: 'Urine Examination', price: 400, formatted: '₹400' },
  { serial: 23, code: 'URINE-RM', name: 'Urine R/M (Routine & Microscopy)', category: 'Urine Examination', price: 100, formatted: '₹100' },
  { serial: 24, code: 'VITAMIN-D', name: 'Vitamin-D', category: 'Vitamins & Iron Studies', price: 1200, formatted: '₹1,200' },
  { serial: 25, code: 'VITAMIN-B12', name: 'Vitamin-B12', category: 'Vitamins & Iron Studies', price: 1200, formatted: '₹1,200' },
  { serial: 26, code: 'HBA1C', name: 'HbA1c', category: 'Diabetes & Blood Sugar', price: 450, formatted: '₹450' },
  { serial: 27, code: 'HBEAG', name: 'HBeAg I & II', category: 'Serology & Infectious Diseases', price: 2000, formatted: '₹2,000' },
  { serial: 28, code: 'HBSAG', name: 'HBsAg', category: 'Serology & Infectious Diseases', price: 500, formatted: '₹500' },
  { serial: 29, code: 'HBV', name: 'HBV', category: 'Serology & Infectious Diseases', price: 1500, formatted: '₹1,500' },
  { serial: 30, code: 'HCV', name: 'HCV', category: 'Serology & Infectious Diseases', price: 500, formatted: '₹500' },
  { serial: 31, code: 'HIV', name: 'HIV I & II', category: 'Serology & Infectious Diseases', price: 600, formatted: '₹600' },
  { serial: 32, code: 'BT-CT', name: 'BT/CT (Bleeding Time / Clotting Time)', category: 'Hematology & Coagulation', price: 100, formatted: '₹100' },
  { serial: 33, code: 'RBS', name: 'RBS (Random Blood Sugar)', category: 'Diabetes & Blood Sugar', price: 50, formatted: '₹50' },
] as const;

describe('Official 33-test pathology rate list (central data + INR formatting)', () => {
  it('contains all 33 unique tests with exact names, categories, and prices matching both PDFs', () => {
    expect(OFFICIAL_PATHOLOGY_TESTS).toHaveLength(33);
    expect(initialPathologyTests).toBe(OFFICIAL_PATHOLOGY_TESTS);

    const seenNames = new Set<string>();
    const seenCodes = new Set<string>();

    EXPECTED_33_RATE_LIST.forEach((expected, index) => {
      const actual = OFFICIAL_PATHOLOGY_TESTS[index];
      expect(actual.serialNumber).toBe(expected.serial);
      expect(actual.testCode).toBe(expected.code);
      expect(actual.name).toBe(expected.name);
      expect(actual.category).toBe(expected.category);
      expect(actual.price).toBe(expected.price);
      expect(formatInr(actual.price)).toBe(expected.formatted);
      expect(actual.isActive).toBe(true);
      expect(actual.isDemo).toBe(false);

      expect(seenNames.has(actual.name)).toBe(false);
      expect(seenCodes.has(actual.testCode)).toBe(false);
      seenNames.add(actual.name);
      seenCodes.add(actual.testCode);
    });
  });

  it('matches all 8 categorized counts from PDF 1 and preserves category ordering', () => {
    expect(PATHOLOGY_CATEGORY_ORDER).toHaveLength(8);
    const countsByCategory = OFFICIAL_PATHOLOGY_TESTS.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {});
    expect(countsByCategory).toEqual({
      'Hematology & Coagulation': 4,
      'Diabetes & Blood Sugar': 3,
      'Organ & Hormone Profiles': 5,
      'Vitamins & Iron Studies': 4,
      'Liver & Kidney Biochemistry': 5,
      'Electrolytes & Minerals': 4,
      'Serology & Infectious Diseases': 6,
      'Urine Examination': 2,
    });
    expect(sortPathologyCategories([...PATHOLOGY_CATEGORY_ORDER].reverse())).toEqual([...PATHOLOGY_CATEGORY_ORDER]);
  });

  it('preserves regular FBS & PPBS price at ₹100 while providing the Tuesday free Hindi announcement', () => {
    const fbs = OFFICIAL_PATHOLOGY_TESTS.find(t => t.testCode === 'FBS-PPBS');
    expect(fbs).toBeDefined();
    expect(fbs?.price).toBe(100);
    expect(TUESDAY_FREE_SUGAR_ANNOUNCEMENT.titleHindi).toContain('प्रत्येक मंगलवार');
    expect(TUESDAY_FREE_SUGAR_ANNOUNCEMENT.titleHindi).toContain('FBS और PPBS');
    expect(TUESDAY_FREE_SUGAR_ANNOUNCEMENT.titleHindi).toContain('मुफ्त');
  });

  it('serves all 33 verified non-demo tests from both fallback services when offline', async () => {
    const fallbackTests = await supabaseService.getPathologyTests();
    expect(fallbackTests).toHaveLength(33);
    expect(fallbackTests.every(t => t.isDemo === false)).toBe(true);

    vi.resetModules();
    vi.doMock('../lib/supabase', () => ({ supabase: null, isSupabaseConfigured: false }));
    const { labService: offlineLabService } = await import('../services/labService');
    const offlineCatalogue = await offlineLabService.catalogue();
    vi.doUnmock('../lib/supabase');

    expect(offlineCatalogue.tests).toHaveLength(33);
    expect(offlineCatalogue.tests.every(t => t.is_demo === false)).toBe(true);
    expect(offlineCatalogue.packages).toEqual([]);
  });
});

describe('SQL migration 20261130000011_pathology_rate_list (PGlite verification)', () => {
  const migrationSql = readFileSync(
    resolve(__dirname, '../../supabase/migrations/20261130000011_pathology_rate_list.sql'),
    'utf8'
  );

  it('upgrades demo catalog to all 33 real non-demo tests cleanly, preserves historical FK links, and is idempotent', async () => {
    const db = await createDb();
    const patientId = 'f0000000-0000-0000-0000-000000000001';
    await createUser(db, patientId, 'patient@example.com', 'patient', 'Test Parent');

    // Create a pre-migration order referencing legacy demo TSH so FK preservation is verified
    const tshId = (await db.query<{ id: string }>(`SELECT id FROM public.pathology_tests WHERE test_code = 'TSH'`)).rows[0].id;
    await as(
      db,
      { role: 'authenticated', sub: patientId },
      `SELECT public.create_lab_order($1::jsonb, 'Aarav', '9876543210', NULL, 'hospital_lab', NULL, 'pre-mig-key')`,
      [JSON.stringify([{ type: 'test', id: tshId }])]
    );

    // Apply migration twice to guarantee idempotency
    await db.exec(migrationSql);
    await db.exec(migrationSql);

    // Legacy DEMO-BASIC package and standalone TSH must be deactivated (not deleted)
    const demoPkg = (await db.query<{ is_active: boolean }>(`SELECT is_active FROM public.pathology_packages WHERE package_code = 'DEMO-BASIC'`)).rows[0];
    expect(demoPkg.is_active).toBe(false);
    const oldTsh = (await db.query<{ is_active: boolean; is_demo: boolean }>(`SELECT is_active, is_demo FROM public.pathology_tests WHERE test_code = 'TSH'`)).rows[0];
    expect(oldTsh).toEqual({ is_active: false, is_demo: true });
    expect((await db.query(`SELECT id FROM public.pathology_tests WHERE test_code = 'URINE-RE'`)).rows).toHaveLength(0);

    // Exactly 33 active official tests exist, all with is_demo = false
    const activeRows = (
      await db.query<{ id: string; test_code: string; name: string; category: string; price: string; is_demo: boolean }>(
        `SELECT id, test_code, name, category, price::text, is_demo FROM public.pathology_tests WHERE is_active = true`
      )
    ).rows;
    expect(activeRows).toHaveLength(33);
    expect(activeRows.every(r => r.is_demo === false)).toBe(true);

    const sorted = sortPathologyTests(activeRows);
    EXPECTED_33_RATE_LIST.forEach((expected, i) => {
      const row = sorted[i];
      expect(row.test_code).toBe(expected.code);
      expect(row.name).toBe(expected.name);
      expect(row.category).toBe(expected.category);
      expect(Number(row.price)).toBe(expected.price);
    });

    // Historical pre-migration order still exists cleanly with original price snapshot
    const preOrder = (await db.query<{ total_paise: number }>(`SELECT total_paise FROM public.pathology_orders WHERE idempotency_key = 'pre-mig-key'`)).rows[0];
    expect(preOrder.total_paise).toBe(35000);

    // New online order after migration uses exact updated INR rates (HB ₹50 + FBS & PPBS ₹100 + Vitamin-D ₹1,200 + HBeAg I & II ₹2,000 = ₹3,350)
    const byCode = Object.fromEntries(activeRows.map(r => [r.test_code, r.id]));
    const newOrderRes = await as<{ o: { total_paise: number; items: { name: string; price_paise: number }[] } }>(
      db,
      { role: 'authenticated', sub: patientId },
      `SELECT public.create_lab_order($1::jsonb, 'Aarav', '9876543210', NULL, 'hospital_lab', NULL, 'post-mig-key') o`,
      [
        JSON.stringify([
          { type: 'test', id: byCode['HB'] },
          { type: 'test', id: byCode['FBS-PPBS'] },
          { type: 'test', id: byCode['VITAMIN-D'] },
          { type: 'test', id: byCode['HBEAG'] },
        ]),
      ]
    );
    expect(newOrderRes.rows[0].o.total_paise).toBe(335000);
  }, 120_000);
});

describe('Satya Pathology brochure details & SQL migration 20261130000012', () => {
  it('stores exact lab identity, registration, address, contacts, team, departments, and 4 special health packages', () => {
    expect(PATHOLOGY_LAB_INFO.fullName).toBe('Satya Pathology (A Unit of Satya Care Foundation)');
    expect(PATHOLOGY_LAB_INFO.registrationNo).toBe('RMEE2341492');
    expect(PATHOLOGY_LAB_INFO.address).toBe('B 130/138/1 Mehendauri Colony, Teliarganj, Prayagraj - 211004');
    expect(PATHOLOGY_LAB_INFO.homeCollectionPhone).toBe('9026890891');
    expect(PATHOLOGY_LAB_INFO.whatsappNumber).toBe('7376484830');
    expect(PATHOLOGY_LAB_INFO.otherContactNumbers).toEqual(['0532-4030111', '7525863035']);
    expect(PATHOLOGY_LAB_INFO.email).toBe('satya.hospital23@gmail.com');
    expect(PATHOLOGY_LAB_INFO.consultantPathologist).toBe('Dr. B. S. Chauhan');
    expect(PATHOLOGY_LAB_INFO.laboratoryTechnologist).toBe('Mr. Krishna Murat');
    expect([...PATHOLOGY_LAB_INFO.departments]).toEqual(['Clinical Bio-Chemistry', 'Clinical Pathology', 'Hematology']);
    expect(pathologyWhatsAppHref()).toContain('https://wa.me/917376484830');

    expect(SPECIAL_HEALTH_PACKAGES.map(p => p.name)).toEqual([
      'Basic Health Checkup Package',
      'Complete Full Body Checkup',
      'Fever Panel Package',
      'Diabetes Care Package',
    ]);
    expect(SPECIAL_HEALTH_PACKAGES.every(p => p.priceNote === 'Call / WhatsApp for Best Price')).toBe(true);

    // Ensure mockData also reflects verified email & consultant pathologist rather than old placeholders
    expect(initialHospitalSettings.email).toBe('satya.hospital23@gmail.com');
    const pathDept = initialDepartments.find(d => d.slug === 'pathology-lab');
    expect(pathDept?.headOfDepartment).toBe('Dr. B. S. Chauhan');
  });

  it('applies brochure profile update migration cleanly and idempotently in Postgres', async () => {
    const brochureSql = readFileSync(
      resolve(__dirname, '../../supabase/migrations/20261130000012_pathology_brochure_details.sql'),
      'utf8'
    );
    const db = await createDb();
    await db.exec(brochureSql);
    await db.exec(brochureSql);

    const dept = (await db.query<{ head_of_department: string }>(`SELECT head_of_department FROM public.departments WHERE slug = 'pathology-lab'`)).rows[0];
    expect(dept.head_of_department).toBe('Dr. B. S. Chauhan');

    const settingsRow = (await db.query<{ email: string }>(`SELECT email FROM public.hospital_settings LIMIT 1`)).rows[0];
    expect(settingsRow.email).toBe('satya.hospital23@gmail.com');

    const galleryRow = (await db.query<{ title: string; image_src: string }>(`SELECT title, image_src FROM public.gallery_items WHERE category = 'pathology' LIMIT 1`)).rows[0];
    expect(galleryRow.title).toBe('Advanced CBC Analyzer & Testing Setup at Satya Pathology');
    expect(galleryRow.image_src).toBe('/images/satya-pathology-facility.jpg');
  }, 120_000);
});
