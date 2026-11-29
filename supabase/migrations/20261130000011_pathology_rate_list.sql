-- ============================================================================
-- SATYA HOSPITAL & PATHOLOGY — OFFICIAL 33-TEST PATHOLOGY RATE LIST
-- Migration: 20261130000011_pathology_rate_list.sql
-- Depends on: complete_satya_hospital_setup.sql, 20261027000006_pathology_orders.sql
--
-- Purpose:
--   Replaces the 7 initial placeholder demo tests and the unapproved DEMO-BASIC
--   package with the verified 33 diagnostic & pathology tests and exact INR rates
--   from the official Satya Pathology rate lists.
--
-- Notes:
--   - Old placeholder rows referenced by past demo orders (like TSH or DEMO-BASIC)
--     are deactivated rather than deleted to preserve foreign-key integrity.
--   - Specimen types, fasting flags, and turnaround hours are cleared to unverified
--     defaults until confirmed by pathology staff via Catalogue & prices.
--   - All 33 official tests are marked is_demo = false and is_active = true.
--   - Safe to run multiple times (idempotent).
-- ============================================================================

-- 1. Retire unapproved demo package and standalone TSH placeholder
UPDATE public.pathology_packages
   SET is_active = false,
       updated_at = NOW()
 WHERE package_code = 'DEMO-BASIC';

UPDATE public.pathology_tests
   SET is_active = false,
       is_demo = true,
       updated_at = NOW()
 WHERE test_code = 'TSH';

-- 2. Migrate legacy URINE-RE test_code to URINE-RM cleanly without breaking FK links
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM public.pathology_tests WHERE test_code = 'URINE-RE') THEN
    IF NOT EXISTS (SELECT 1 FROM public.pathology_tests WHERE test_code = 'URINE-RM') THEN
      UPDATE public.pathology_tests
         SET test_code = 'URINE-RM',
             updated_at = NOW()
       WHERE test_code = 'URINE-RE';
    ELSE
      UPDATE public.pathology_tests
         SET is_active = false,
             is_demo = true,
             updated_at = NOW()
       WHERE test_code = 'URINE-RE';
    END IF;
  END IF;
END $$;

-- 3. Upsert all 33 authoritative tests from the official Satya Pathology rate lists
INSERT INTO public.pathology_tests (
  test_code,
  name,
  category,
  specimen_type,
  fasting_required,
  turnaround_hours,
  price,
  is_active,
  is_demo
)
VALUES
  ('HB', 'HB (Hemoglobin)', 'Hematology & Coagulation', NULL, false, NULL, 50.00, true, false),
  ('CBC', 'CBC (Complete Blood Count)', 'Hematology & Coagulation', NULL, false, NULL, 300.00, true, false),
  ('CRP', 'CRP (C-Reactive Protein)', 'Serology & Infectious Diseases', NULL, false, NULL, 500.00, true, false),
  ('LFT', 'LFT (Liver Function Test)', 'Organ & Hormone Profiles', NULL, false, NULL, 600.00, true, false),
  ('KFT', 'KFT (Kidney Function Test)', 'Organ & Hormone Profiles', NULL, false, NULL, 700.00, true, false),
  ('RFT', 'RFT (Renal Function Test)', 'Organ & Hormone Profiles', NULL, false, NULL, 800.00, true, false),
  ('SGOT', 'SGOT', 'Liver & Kidney Biochemistry', NULL, false, NULL, 150.00, true, false),
  ('SGPT', 'SGPT', 'Liver & Kidney Biochemistry', NULL, false, NULL, 150.00, true, false),
  ('BLOOD-GROUP-RH', 'Blood Group RH', 'Hematology & Coagulation', NULL, false, NULL, 150.00, true, false),
  ('FBS-PPBS', 'FBS & PPBS (Fasting & Postprandial Blood Sugar)', 'Diabetes & Blood Sugar', NULL, false, NULL, 100.00, true, false),
  ('THYROID-PROFILE', 'Thyroid Profile', 'Organ & Hormone Profiles', NULL, false, NULL, 500.00, true, false),
  ('IRON-PROFILE', 'Iron Profile', 'Vitamins & Iron Studies', NULL, false, NULL, 500.00, true, false),
  ('LIPID', 'Lipid Profile', 'Organ & Hormone Profiles', NULL, false, NULL, 550.00, true, false),
  ('TIBC-SAT', 'TIBC % Saturation', 'Vitamins & Iron Studies', NULL, false, NULL, 800.00, true, false),
  ('S-CALCIUM', 'S. Calcium', 'Electrolytes & Minerals', NULL, false, NULL, 200.00, true, false),
  ('S-POTASSIUM', 'S. Potassium', 'Electrolytes & Minerals', NULL, false, NULL, 200.00, true, false),
  ('S-SODIUM', 'S. Sodium', 'Electrolytes & Minerals', NULL, false, NULL, 200.00, true, false),
  ('S-ELECTROLYTE', 'S. Electrolyte', 'Electrolytes & Minerals', NULL, false, NULL, 600.00, true, false),
  ('S-CREATININE', 'S. Creatinine', 'Liver & Kidney Biochemistry', NULL, false, NULL, 150.00, true, false),
  ('S-BILIRUBIN', 'S. Bilirubin (Total / Direct / Indirect)', 'Liver & Kidney Biochemistry', NULL, false, NULL, 240.00, true, false),
  ('URIC-ACID', 'Uric Acid', 'Liver & Kidney Biochemistry', NULL, false, NULL, 100.00, true, false),
  ('URINE-CS', 'Urine C/S (Culture & Sensitivity)', 'Urine Examination', NULL, false, NULL, 400.00, true, false),
  ('URINE-RM', 'Urine R/M (Routine & Microscopy)', 'Urine Examination', NULL, false, NULL, 100.00, true, false),
  ('VITAMIN-D', 'Vitamin-D', 'Vitamins & Iron Studies', NULL, false, NULL, 1200.00, true, false),
  ('VITAMIN-B12', 'Vitamin-B12', 'Vitamins & Iron Studies', NULL, false, NULL, 1200.00, true, false),
  ('HBA1C', 'HbA1c', 'Diabetes & Blood Sugar', NULL, false, NULL, 450.00, true, false),
  ('HBEAG', 'HBeAg I & II', 'Serology & Infectious Diseases', NULL, false, NULL, 2000.00, true, false),
  ('HBSAG', 'HBsAg', 'Serology & Infectious Diseases', NULL, false, NULL, 500.00, true, false),
  ('HBV', 'HBV', 'Serology & Infectious Diseases', NULL, false, NULL, 1500.00, true, false),
  ('HCV', 'HCV', 'Serology & Infectious Diseases', NULL, false, NULL, 500.00, true, false),
  ('HIV', 'HIV I & II', 'Serology & Infectious Diseases', NULL, false, NULL, 600.00, true, false),
  ('BT-CT', 'BT/CT (Bleeding Time / Clotting Time)', 'Hematology & Coagulation', NULL, false, NULL, 100.00, true, false),
  ('RBS', 'RBS (Random Blood Sugar)', 'Diabetes & Blood Sugar', NULL, false, NULL, 50.00, true, false)
ON CONFLICT (test_code) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  specimen_type = EXCLUDED.specimen_type,
  fasting_required = EXCLUDED.fasting_required,
  turnaround_hours = EXCLUDED.turnaround_hours,
  price = EXCLUDED.price,
  is_active = EXCLUDED.is_active,
  is_demo = EXCLUDED.is_demo,
  updated_at = NOW();
