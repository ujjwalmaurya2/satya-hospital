-- ============================================================================
-- SATYA HOSPITAL & PATHOLOGY — HOSPITAL BROCHURE DOCTORS, DEPARTMENTS & PROFILE
-- Migration: 20261130000013_hospital_brochure_profile.sql
-- Depends on: 20261022000001_satya_hospital_schema.sql,
--             20261023000002_gallery_and_testimonials.sql,
--             20261130000012_pathology_brochure_details.sql
--
-- Purpose:
--   Synchronises verified details from the official Satya Hospital brochure and
--   English doctor nameplates:
--     1. Updates placeholder Civil Lines address/phones to verified Teliarganj details:
--        B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj, Uttar Pradesh 211004 · +91 75258 63035
--     2. Replaces unverified placeholder departments with the 7 brochure specialties
--        (Medicine, Pediatrics, Neonatology, Gyne & Obs, TB Chest, Dermatology, Dentistry)
--        plus Pathology & Diagnostic Laboratory.
--     3. Adds optional photo_url column on doctor_profiles and upserts the 5 verified
--        English-named doctors (Dr. Ajit Singh with photo, Dr. C. S. Singh,
--        Dr. Deepika Nautiyal, Dr. Shivagni Yadav, Dr. Malvika Singh), deactivating
--        unverified placeholder doctor profiles without deleting referenced rows.
--     4. Updates gallery_items with the enhanced Pediatric Consultation (Dr. Ajit Singh),
--        Reception & Corridor, and NICU & PICU Intensive Care Ward photographs.
--
-- Idempotent: safe to run multiple times.
-- ============================================================================

-- 1. Support optional doctor portrait URLs
ALTER TABLE public.doctor_profiles
  ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- 2. Replace placeholder address, phones, and notice in hospital_settings
UPDATE public.hospital_settings
   SET address = CASE
         WHEN address ILIKE '%Civil Lines%' OR address ILIKE '%Placeholder%' OR address ILIKE '%B130/138/1%'
           THEN 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj, Uttar Pradesh 211004'
         ELSE address
       END,
       phone = CASE
         WHEN phone ILIKE '%532 2900000%' OR phone ILIKE '%Placeholder%'
           THEN '+91 75258 63035'
         ELSE phone
       END,
       emergency_phone = CASE
         WHEN emergency_phone ILIKE '%98380 00000%' OR emergency_phone ILIKE '%Placeholder%'
           THEN '+91 75258 63035'
         ELSE emergency_phone
       END,
       email = CASE
         WHEN email = 'contact@satyahospital.com' THEN 'satya.hospital23@gmail.com'
         ELSE email
       END,
       notice_banner = CASE
         WHEN notice_banner ILIKE 'OPD timings:%' OR notice_banner ILIKE 'Pediatric & OPD Timings:%'
           THEN '24x7 Hour Emergency Services available. OPD timings: 09:30 AM onwards (Mon-Sat); same-day online booking closes at 09:00 AM.'
         ELSE notice_banner
       END,
       updated_at = NOW();

-- 3. Migrate/deactivate unverified placeholder departments and upsert brochure specialties
UPDATE public.departments
   SET is_active = false
 WHERE slug IN ('general-surgery', 'orthopaedics')
    OR name IN ('General & Laparoscopic Surgery', 'Orthopaedics & Joint Care');

DO $$ BEGIN
  -- Legacy 'general-medicine' -> 'medicine'
  IF EXISTS (SELECT 1 FROM public.departments WHERE slug = 'general-medicine')
     AND NOT EXISTS (SELECT 1 FROM public.departments WHERE slug = 'medicine') THEN
    UPDATE public.departments SET slug = 'medicine', name = 'Medicine' WHERE slug = 'general-medicine';
  END IF;
  -- Legacy 'paediatrics' -> 'pediatrics'
  IF EXISTS (SELECT 1 FROM public.departments WHERE slug = 'paediatrics')
     AND NOT EXISTS (SELECT 1 FROM public.departments WHERE slug = 'pediatrics') THEN
    UPDATE public.departments SET slug = 'pediatrics', name = 'Pediatrics' WHERE slug = 'paediatrics';
  END IF;
  -- Legacy 'obstetrics-gynaecology' -> 'gyne-obs'
  IF EXISTS (SELECT 1 FROM public.departments WHERE slug = 'obstetrics-gynaecology')
     AND NOT EXISTS (SELECT 1 FROM public.departments WHERE slug = 'gyne-obs') THEN
    UPDATE public.departments SET slug = 'gyne-obs', name = 'Gyne & Obs' WHERE slug = 'obstetrics-gynaecology';
  END IF;
END $$;

INSERT INTO public.departments (name, slug, description, head_of_department, icon_name, is_active, display_order)
VALUES
  ('Pediatrics', 'pediatrics', 'Comprehensive infant, child, and adolescent healthcare, vaccination programs, growth monitoring, and PICU/OPD support.', 'Dr. Ajit Singh (M.B.B.S., DNB Pediatrics SDMH Jaipur, PGPN, MIAP)', 'Baby', true, 1),
  ('Neonatology', 'neonatology', 'Dedicated newborn and neonatal intensive care (NICU), phototherapy, CPAP/BiPAP, and ventilator-supported infant stabilisation.', 'Dr. Ajit Singh (Consultant Pediatrician & Neonatologist)', 'HeartPulse', true, 2),
  ('Medicine', 'medicine', 'General physician consultations, fever and infectious disease care, chronic illness management, and adult ICU/IPD admissions.', 'Dr. C. S. Singh (MBBS, MD)', 'Stethoscope', true, 3),
  ('Gyne & Obs', 'gyne-obs', 'Antenatal care, maternity and women’s health consultations, obstetric evaluation, and gynecological procedures with OT support.', 'Dr. Deepika Nautiyal (MBBS, DNB Gyne.) & Dr. Shivagni Yadav (MBBS, DGO)', 'Activity', true, 4),
  ('Dentistry', 'dentistry', 'Comprehensive oral and dental care including routine checkups, restorative dentistry, orthodontic guidance, and minor dental procedures.', 'Dr. Malvika Singh (B.D.S., M.I.D.A., Dental Surgeon)', 'Smile', true, 5),
  ('TB Chest', 'tb-chest', 'Respiratory, pulmonary, tuberculosis, and critical airway evaluation supported by CPAP, BiPAP, and ventilator care.', NULL, 'Wind', true, 6),
  ('Dermatology', 'dermatology', 'Outpatient skin, hair, and allergy consultations for pediatric and adult dermatological conditions.', NULL, 'Sparkles', true, 7),
  ('Pathology & Diagnostic Laboratory', 'pathology-lab', '24x7 Clinical Bio-Chemistry, Clinical Pathology, and Hematology diagnostic unit (Reg. No. RMEE2341492) with Advanced CBC Analyzer and FREE Home Sample Collection (9026890891).', 'Dr. B. S. Chauhan', 'Microscope', true, 8)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  head_of_department = EXCLUDED.head_of_department,
  icon_name = EXCLUDED.icon_name,
  is_active = EXCLUDED.is_active,
  display_order = EXCLUDED.display_order;

-- 4. Deactivate placeholder doctors and upsert the 5 verified English-named consultants
UPDATE public.doctor_profiles
   SET is_active = false
 WHERE full_name IN ('Dr. V. K. Sharma', 'Dr. R. Mishra', 'Dr. S. K. Gupta', 'Dr. P. Verma', 'Dr. A. P. Singh');

DO $$
DECLARE
  v_doc RECORD;
BEGIN
  FOR v_doc IN
    SELECT * FROM (VALUES
      (1, 'Dr. Ajit Singh', 'M.B.B.S., DNB (Pediatrics) SDMH Jaipur, PGPN, MIAP', 'Pediatrics & Neonatology', 'Consultant Pediatrician & Neonatologist', 'Pediatric Consultation Suite', '09:30 AM - 02:00 PM', '/images/dr-ajit-singh.jpg'),
      (2, 'Dr. C. S. Singh', 'MBBS, MD', 'Medicine', 'General Physician', 'Medicine Consultation Suite', '09:30 AM - 02:00 PM', NULL),
      (3, 'Dr. Deepika Nautiyal', 'MBBS, DNB (Gyne.)', 'Gyne & Obs', 'Gynecologist & Obstetrician', 'Gynecology Consultation Suite', '09:30 AM - 02:00 PM', NULL),
      (4, 'Dr. Shivagni Yadav', 'MBBS, DGO', 'Gyne & Obs', 'Gynecologist & Obstetrician', 'Gynecology Consultation Suite', '09:30 AM - 02:00 PM', NULL),
      (5, 'Dr. Malvika Singh', 'B.D.S., M.I.D.A.', 'Dentistry', 'Dental Surgeon', 'Dental Care Suite', '09:30 AM - 02:00 PM', NULL)
    ) AS t(sort_order, full_name, qualifications, department, designation, consultation_room, opd_timings, photo_url)
  LOOP
    IF EXISTS (SELECT 1 FROM public.doctor_profiles WHERE full_name = v_doc.full_name) THEN
      UPDATE public.doctor_profiles
         SET qualifications = v_doc.qualifications,
             department = v_doc.department,
             designation = v_doc.designation,
             consultation_room = v_doc.consultation_room,
             available_days = ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
             opd_timings = v_doc.opd_timings,
             photo_url = COALESCE(v_doc.photo_url, photo_url),
             created_at = TIMESTAMPTZ '2026-11-30 00:00:00+05:30' + (v_doc.sort_order * interval '1 minute'),
             is_active = true
       WHERE full_name = v_doc.full_name;
    ELSE
      INSERT INTO public.doctor_profiles (
        full_name, qualifications, department, designation, consultation_room, available_days, opd_timings, photo_url, created_at, is_active
      )
      VALUES (
        v_doc.full_name,
        v_doc.qualifications,
        v_doc.department,
        v_doc.designation,
        v_doc.consultation_room,
        ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        v_doc.opd_timings,
        v_doc.photo_url,
        TIMESTAMPTZ '2026-11-30 00:00:00+05:30' + (v_doc.sort_order * interval '1 minute'),
        true
      );
    END IF;
  END LOOP;
END $$;

-- 5. Update gallery items with Teliarganj campus info and real brochure photos
UPDATE public.gallery_items
   SET room_info = 'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj',
       description = 'Exterior of Satya Hospital & Pathology: multi-storey hospital facility offering 24x7 emergency services, OPD & IPD care, NICU/PICU, ICU, O.T., Dentistry, and Pathology Laboratory.',
       equipment = ARRAY['24x7 Emergency & Ambulance Drop-off', 'Step-free Ramp Access', 'OPD, IPD & Critical Care Campus'],
       updated_at = NOW()
 WHERE category = 'campus'
   AND room_info ILIKE '%Civil Lines%';

UPDATE public.gallery_items
   SET title = 'Pediatric consultation with Dr. Ajit Singh',
       category_label = 'Pediatrics & Neonatology',
       room_info = 'Pediatric Consultation Suite',
       description = 'Dr. Ajit Singh (M.B.B.S., DNB Pediatrics SDMH Jaipur, PGPN, MIAP) — Consultant Pediatrician & Neonatologist — making young children feel comfortable during outpatient visits.',
       equipment = ARRAY['Child-friendly consultation approach', 'Growth, development & immunisation care', 'Direct PICU & NICU support'],
       image_src = '/images/dr-ajit-singh.jpg',
       updated_at = NOW()
 WHERE title IN ('Pediatric Consultation Chamber', 'Pediatric consultation with Dr. Ajit Singh');

INSERT INTO public.gallery_items (title, category, category_label, room_info, description, equipment, image_src, gradient, accent_color, is_active, display_order)
SELECT
  'NICU & PICU Intensive Care Ward',
  'daycare',
  'NICU, PICU & ICU',
  '24x7 Intensive Care Wing',
  'Multi-bed neonatal and pediatric intensive care unit with radiant warmers, phototherapy lamps, CPAP/BiPAP, ventilator readiness, and round-the-clock monitoring.',
  ARRAY['NICU & PICU Radiant Warmers', 'CPAP, BiPAP & Ventilator Support', '24x7 Continuous Vital Monitoring'],
  '/images/satya-nicu-ward.jpg',
  'from-[#3DA9DF]/15 to-[#EBF6FC]',
  '#3DA9DF',
  true,
  4
WHERE NOT EXISTS (
  SELECT 1 FROM public.gallery_items WHERE title = 'NICU & PICU Intensive Care Ward'
);

INSERT INTO public.gallery_items (title, category, category_label, room_info, description, equipment, image_src, gradient, accent_color, is_active, display_order)
SELECT
  'Central reception & outpatient corridor',
  'reception',
  'Reception & waiting',
  'B113, Bishanpur, Mehdauri Colony, Rasulabad, Teliarganj, Prayagraj',
  'Main hospital reception counter, outpatient consultation corridor, staircase access and patient registration desk for unified daily OPD tokens.',
  ARRAY['Unified queue terminal', '24x7 emergency enquiry desk', 'Ground-floor reception & pharmacy access'],
  '/images/satya-reception-corridor.jpg',
  'from-[#F3F8EC] to-[#EBF6FC]',
  '#91BB40',
  true,
  5
WHERE NOT EXISTS (
  SELECT 1 FROM public.gallery_items WHERE title = 'Central reception & outpatient corridor'
);
